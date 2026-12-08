import type {Context} from '../models/context.js';
import type {GeminiRepository,GeminiResult,GeminiSettingsInput,TextRefinementProvider} from '../models/gemini.model.js';
import {assert,AppError} from '../utils/errors.js';
import {validGeminiModel,GeminiProvider} from '../provider/gemini.js';
import {PostgresGeminiRepository} from '../repositories/gemini.repository.js';
import {encryptSecret,decryptSecret} from '../auth/security.js';
import {platformRole,adminRolePermissions} from './admin.service.js';
import {requireMembership} from '../auth/sessions.js';
type Authorizer=(ctx:Context)=>Promise<string>;
type MemberAuthorizer=(ctx:Context,orgId:string)=>Promise<string>;
export class GeminiService {
 constructor(private readonly repository:GeminiRepository,private readonly provider:TextRefinementProvider,
 private readonly authorizeAdmin:Authorizer,private readonly authorizeMember:MemberAuthorizer,
 private readonly encrypt:(v:string)=>string,private readonly decrypt:(v:string)=>string){}
 private async view(){
  const {keyCiphertext,...settings}=await this.repository.read();
  return {...settings,keyConfigured:Boolean(keyCiphertext),usage:await this.repository.usage()};
 }
 async settings(ctx:Context){await this.authorizeAdmin(ctx);return this.view();}
 async save(ctx:Context,input:GeminiSettingsInput){
  const actor=await this.authorizeAdmin(ctx);
  const model=input.model.trim(),systemPrompt=input.systemPrompt.trim();
  assert((!model&&!input.enabled)||validGeminiModel(model),'请输入有效 Gemini 模型 ID（gemini-...）');
  assert(systemPrompt.length>=10&&systemPrompt.length<=4000,'System Prompt 需 10–4000 字符');
  assert(Number.isFinite(input.temperature)&&input.temperature>=0&&input.temperature<=2,'Temperature 需 0–2');
  assert(Number.isInteger(input.maxOutputTokens)&&input.maxOutputTokens>=128&&input.maxOutputTokens<=4096,'Token 上限需 128–4096');
  assert(Number.isInteger(input.dailyLimit)&&input.dailyLimit>=1&&input.dailyLimit<=1000,'平台每日上限需 1–1000');
  assert(Number.isInteger(input.userDailyLimit)&&input.userDailyLimit>=1&&input.userDailyLimit<=100&&input.userDailyLimit<=input.dailyLimit,'账号每日上限需 1–100 且不得超过平台上限');
  const key=input.apiKey?.trim()??'';
  assert(!key||(!input.clearKey&&key.length>=10&&key.length<=512&&!/\s/.test(key)),'API Key 格式无效或清除选项冲突');
  await this.repository.save({enabled:input.enabled,model,systemPrompt,temperature:input.temperature,maxOutputTokens:input.maxOutputTokens,dailyLimit:input.dailyLimit,userDailyLimit:input.userDailyLimit},input.clearKey?null:key?this.encrypt(key):undefined,actor);
  return this.view();
 }
 private async run(actor:string,kind:'test'|'refine',prompt:string):Promise<GeminiResult>{
  const {id,settings}=await this.repository.reserve(actor,kind);
  let result:GeminiResult;
  try{assert(settings.keyCiphertext,'Gemini Key 未配置',503);result=await this.provider.generate(settings,this.decrypt(settings.keyCiphertext),prompt);}
  catch(e){await this.repository.finish(id,null,e instanceof AppError?e.code:'GEMINI_INTERNAL');throw e instanceof AppError?e:new AppError(502,'Gemini 请求失败','GEMINI_INTERNAL');}
  await this.repository.finish(id,result,null);return result;
 }
 async models(ctx:Context){await this.authorizeAdmin(ctx);const s=await this.repository.read();assert(s.keyCiphertext,'请先保存 Gemini API Key',400);try{return await this.provider.listModels(this.decrypt(s.keyCiphertext));}catch(e){throw e instanceof AppError?e:new AppError(502,'Gemini 模型查询失败');}}
 async test(ctx:Context){
  const actor=await this.authorizeAdmin(ctx);
  return this.run(actor,'test','Refine this sample video brief: a red paper boat floating on a quiet pond at sunrise.');
 }
 async refine(ctx:Context,orgId:string,prompt:string){
  const actor=await this.authorizeMember(ctx,orgId);
  const input=prompt.trim();assert(input.length>=5&&input.length<=5000,'创作描述需 5–5000 字符');
  return this.run(actor,'refine',input);
 }
}
const admin:Authorizer=async ctx=>{
 assert(ctx.user,'请先登录',401);
 const role=await platformRole(ctx.user);
 assert(role&&adminRolePermissions(role).includes('secrets'),'无 Gemini 配置权限',403);
 return ctx.user.id;
};
const member:MemberAuthorizer=async(ctx,orgId)=>{
 assert(ctx.user,'请先登录',401);await requireMembership(ctx.user,orgId,['owner','admin','editor']);return ctx.user.id;
};
export const geminiService=new GeminiService(new PostgresGeminiRepository(),new GeminiProvider(),admin,member,encryptSecret,decryptSecret);
