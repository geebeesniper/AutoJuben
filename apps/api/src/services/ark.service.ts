import type {Context} from '../models/context.js';
import type {ArkRepository,ArkSettings} from '../repositories/ark.repository.js';
import {arkRepository} from '../repositories/ark.repository.js';
import {ARK_ORIGIN,ArkVideoProvider,arkModelId} from '../provider/ark.js';
import {encryptSecret,decryptSecret} from '../auth/security.js';
import {platformRole,adminRolePermissions} from './admin.service.js';
import {assert,AppError} from '../utils/errors.js';
type Input={selected:boolean;model:string;apiKey?:string|null;clearKey?:boolean|null};
export class ArkSettingsService {
 constructor(private readonly repo:ArkRepository,private readonly provider:Pick<ArkVideoProvider,'test'>,private readonly authorize:(ctx:Context)=>Promise<string>,private readonly encrypt:(s:string)=>string,private readonly decrypt:(s:string)=>string){}
 private view(s:ArkSettings){return {selected:s.selected,model:s.model,keyConfigured:Boolean(s.keyCiphertext),testedAt:s.testedAt?.toISOString()??null,baseUrl:ARK_ORIGIN};}
 async settings(ctx:Context){await this.authorize(ctx);return this.view(await this.repo.read());}
 async save(ctx:Context,input:Input){
  const actor=await this.authorize(ctx),model=input.model.trim(),key=input.apiKey?.trim()??'';
  assert(!model||arkModelId(model),'请输入 Seedance 2.0/2.5 Model ID 或对应 Endpoint ID');
  assert(!key||(!input.clearKey&&key.length>=10&&key.length<=512&&!/\s/.test(key)),'API Key 格式无效');
  await this.repo.save(input.selected,model,input.clearKey?null:key?this.encrypt(key):undefined,actor);return this.view(await this.repo.read());
 }
 async test(ctx:Context){
  const actor=await this.authorize(ctx),s=await this.repo.read();assert(s.keyCiphertext&&s.model,'请先保存方舟 Key 和 Model ID');
  let result;try{result=await this.provider.test(this.decrypt(s.keyCiphertext));}catch(e){throw new AppError(502,e instanceof Error&&/^方舟/.test(e.message)?e.message:'方舟连接测试失败');}
  assert(await this.repo.markTested(s,actor),'测试期间配置已改变，请重试',409);return result;
 }
}
export const arkService=new ArkSettingsService(arkRepository,new ArkVideoProvider(),async ctx=>{
 assert(ctx.user,'请先登录',401);const role=await platformRole(ctx.user);assert(role&&adminRolePermissions(role).includes('secrets'),'无方舟配置权限',403);return ctx.user.id;
},encryptSecret,decryptSecret);
