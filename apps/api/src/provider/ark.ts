import {assert} from '../utils/errors.js';
import {ProviderError,type VideoGenerationProvider,type VideoRequest,type VideoPollResult,type VideoSubmission} from '../models/video-provider.model.js';
export const ARK_ORIGIN='https://ark.cn-beijing.volces.com';
export const ARK_TASKS='/api/v3/contents/generations/tasks';
export const arkModelId=(m:string)=>/^(?:doubao-seedance-2-[05](?:-[a-z0-9]+)*|ep-[a-zA-Z0-9-]+)$/.test(m)&&m.length<=80;
export function validateArkInput(input:VideoRequest){
 assert(arkModelId(input.model),'仅支持 Seedance 2.0/2.5 模型或相应 Endpoint ID');
 assert(['480p','720p'].includes(input.resolution),'当前方舟支持 480p、720p');
 assert(['9:16','16:9'].includes(input.ratio)&&Number.isInteger(input.duration)&&input.duration>=4&&input.duration<=15,'方舟当前支持 4–15 秒、9:16 或 16:9');
 assert(input.image_urls.length<=9&&input.audio_urls.length<=3&&input.image_urls.length+input.audio_urls.length<=12,'参考素材数量超限');
 assert(input.video_urls.length===0,'当前仅支持文字及图片/音频参考生视频；视频编辑/延长暂不开放');
 assert(!input.audio_urls.length||input.image_urls.length>0,'音频参考需同时提供图片');
}
export function arkPayload(input:VideoRequest){
 validateArkInput(input);
 const content=[{type:'text',text:input.prompt},...input.image_urls.map(url=>({type:'image_url',image_url:{url},role:'reference_image'})),...input.audio_urls.map(url=>({type:'audio_url',audio_url:{url},role:'reference_audio'}))];
 return {model:input.model,content,resolution:input.resolution,ratio:input.ratio,duration:input.duration,generate_audio:true,watermark:false};
}
type ArkResponse={id?:unknown;status?:unknown;items?:unknown;content?:{video_url?:unknown}};
export class ArkVideoProvider implements VideoGenerationProvider {
 constructor(private readonly request:typeof fetch=fetch){}
 private async send(path:string,key:string,body?:unknown):Promise<ArkResponse>{
  assert(key,'方舟 API Key 未配置',503);
  let response:Response;
  try{response=await this.request(ARK_ORIGIN+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(20000),...(body?{body:JSON.stringify(body)}:{})});}
  catch{throw new ProviderError('方舟网络连接失败或超时',0,Boolean(body));}
  if(!response.ok)throw new ProviderError('方舟 API HTTP '+response.status,response.status,Boolean(body)&&(response.status>=500||response.status===408));
  let result:unknown;try{result=await response.json();}catch{throw new ProviderError('方舟返回格式无效',response.status,Boolean(body));}
  if(!result||typeof result!=='object'||Array.isArray(result))throw new ProviderError('方舟返回格式无效',response.status,Boolean(body));
  return result as ArkResponse;
 }
 async test(key:string){
  const result=await this.send(ARK_TASKS+'?page_num=1&page_size=1',key);
  if(!Array.isArray(result.items))throw new ProviderError('方舟任务列表格式不正确',200);
  return {ok:true,message:'方舟任务列表鉴权成功；未创建视频。模型权限、余额及实际生成仍需单独验证。'};
 }
 async submit(input:VideoRequest,key:string):Promise<VideoSubmission>{
  const result=await this.send(ARK_TASKS,key,arkPayload(input));
  if(typeof result.id!=='string'||!/^cgt-[a-zA-Z0-9-]+$/.test(result.id)||result.id.length>160)throw new ProviderError('方舟未返回有效任务 ID，需人工核实',200,true);
  return {taskId:result.id,requiredCredits:null,billingStatus:null};
 }
 async poll(taskId:string,key:string):Promise<VideoPollResult>{
  assert(/^cgt-[a-zA-Z0-9-]+$/.test(taskId)&&taskId.length<=160,'无效方舟任务 ID');
  const r=await this.send(ARK_TASKS+'/'+encodeURIComponent(taskId),key);
  const status=String(r.status??'');let videoUrl:string|null=null;
  if(status==='succeeded'&&typeof r.content?.video_url==='string'){
   try{const u=new URL(r.content.video_url);if(u.protocol==='https:'&&!u.username&&!u.password)videoUrl=u.toString();}catch{}
  }
  if(status==='succeeded'&&!videoUrl)throw new ProviderError('方舟任务成功但尚无有效 HTTPS 视频地址',200);
  const failed=['failed','expired','cancelled'].includes(status);
  if(!failed&&!['queued','running','succeeded'].includes(status))throw new ProviderError('未知方舟任务状态',200);
  const normalized=failed?'failed':status==='succeeded'?'success':status==='queued'?'pending':'polling';
  return {status:normalized,progress:normalized==='success'?100:0,videoUrl,billingStatus:null,errorCode:failed?'ARK_'+status.toUpperCase():null,errorMessage:failed?'方舟任务 '+status:null};
 }
}
