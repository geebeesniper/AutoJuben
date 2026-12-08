import type {GeminiSettings,GeminiResult,TextRefinementProvider,GeminiModel} from '../models/gemini.model.js';
import {AppError,assert} from '../utils/errors.js';
export const validGeminiModel=(model:string)=>/^gemini-[a-z0-9][a-z0-9.-]{0,111}$/.test(model);
const tokens=(v:unknown):number|null=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=2147483647?v:null;
export class GeminiProvider implements TextRefinementProvider {
 constructor(private readonly request:typeof fetch=fetch){}
 async listModels(key:string):Promise<GeminiModel[]>{
  const out:GeminiModel[]=[];let pageToken='';
  for(let page=0;page<5;page++){
   const url=new URL('https://generativelanguage.googleapis.com/v1beta/models');url.searchParams.set('pageSize','100');if(pageToken)url.searchParams.set('pageToken',pageToken);
   let r:Response;try{r=await this.request(url.toString(),{headers:{'x-goog-api-key':key},redirect:'error',signal:AbortSignal.timeout(5000)});}catch{throw new AppError(502,'Gemini 模型查询失败');}
   if(!r.ok)throw new AppError(502,'Gemini 模型查询 HTTP '+r.status);
   const data=await r.json() as {models?:{name?:string;displayName?:string;supportedGenerationMethods?:string[];inputTokenLimit?:number;outputTokenLimit?:number}[];nextPageToken?:string};
   assert(Array.isArray(data.models),'Gemini 模型列表格式无效',502);
   for(const m of data.models){const id=m.name?.replace(/^models\//,'')??'';if(validGeminiModel(id)&&m.supportedGenerationMethods?.includes('generateContent'))out.push({id,displayName:m.displayName??id,inputTokenLimit:tokens(m.inputTokenLimit),outputTokenLimit:tokens(m.outputTokenLimit)});}
   if(!data.nextPageToken)break;pageToken=data.nextPageToken;
  }
  return [...new Map(out.map(x=>[x.id,x])).values()];
 }
 async generate(s:GeminiSettings,key:string,prompt:string):Promise<GeminiResult>{
  assert(validGeminiModel(s.model),'Gemini Model 格式无效');
  const start=performance.now();
  let response:Response;
  try{
   response=await this.request('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(s.model)+':generateContent',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(25000),
    headers:{'Content-Type':'application/json','x-goog-api-key':key},
    body:JSON.stringify({systemInstruction:{parts:[{text:s.systemPrompt}]},contents:[{role:'user',parts:[{text:prompt}]}],
     generationConfig:{temperature:s.temperature,maxOutputTokens:s.maxOutputTokens,candidateCount:1}})
   });
  }catch{throw new AppError(502,'Gemini 网络连接失败或超时','GEMINI_NETWORK');}
  if(!response.ok){
   const status=response.status;
   throw new AppError(502,status===401||status===403?'Gemini Key 无效或权限不足':status===429?'Gemini 上游额度或频率限制':status===404?'Gemini 模型不存在或不可用':`Gemini 请求失败 (HTTP ${status})`,'GEMINI_HTTP_'+status);
  }
  let data:{candidates?:{finishReason?:string;content?:{parts?:{text?:string;thought?:boolean}[]}}[];usageMetadata?:{promptTokenCount?:number;candidatesTokenCount?:number;totalTokenCount?:number}};
  try{data=await response.json();}catch{throw new AppError(502,'Gemini 返回格式无效','GEMINI_FORMAT');}
  const candidate=data?.candidates?.[0];
  const text=candidate?.content?.parts?.filter(p=>!p.thought&&typeof p.text==='string').map(p=>p.text).join('').trim()??'';
  assert(candidate?.finishReason==='STOP'&&text&&text.length<=5000,'Gemini 未返回完整可用的文本，请检查模型与输出限制',502);
  return {text,model:s.model,inputTokens:tokens(data.usageMetadata?.promptTokenCount),outputTokens:tokens(data.usageMetadata?.candidatesTokenCount),totalTokens:tokens(data.usageMetadata?.totalTokenCount),latencyMs:Math.round(performance.now()-start)};
 }
}
