import {randomUUID} from 'node:crypto';
import {query,transaction} from '../db/pool.js';
import type {GeminiRepository,GeminiResult,GeminiSettings} from '../models/gemini.model.js';
import {assert} from '../utils/errors.js';
const columns='enabled,model,key_ciphertext AS "keyCiphertext",system_prompt AS "systemPrompt",temperature,max_output_tokens AS "maxOutputTokens",daily_limit AS "dailyLimit",user_daily_limit AS "userDailyLimit"';
const today="date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'";
export class PostgresGeminiRepository implements GeminiRepository {
 async read(){const r=await query<GeminiSettings>('SELECT '+columns+' FROM gemini_settings WHERE id=1');assert(r.rows[0],'Gemini 配置尚未初始化',503);return r.rows[0];}
 async save(s:Omit<GeminiSettings,'keyCiphertext'>,keyCiphertext:string|null|undefined,actorId:string){
  await transaction(async db=>{
   const old=(await db.query<GeminiSettings>('SELECT '+columns+' FROM gemini_settings WHERE id=1 FOR UPDATE')).rows[0];
   assert(old,'Gemini 配置尚未初始化',503);
   const key=keyCiphertext===undefined?old.keyCiphertext:keyCiphertext;
   assert(!s.enabled||(key&&s.model),'启用前需要 API Key 和模型',400);
   await db.query(`UPDATE gemini_settings SET enabled=$1,model=$2,key_ciphertext=$3,system_prompt=$4,temperature=$5,
    max_output_tokens=$6,daily_limit=$7,user_daily_limit=$8,updated_at=now(),updated_by=$9 WHERE id=1`,
    [s.enabled,s.model,key,s.systemPrompt,s.temperature,s.maxOutputTokens,s.dailyLimit,s.userDailyLimit,actorId]);
   await db.query("INSERT INTO platform_admin_audit(actor_id,action,target_type,metadata) VALUES($1,'gemini.settingsUpdated','gemini',$2)",[actorId,JSON.stringify({model:s.model,enabled:s.enabled,keyChanged:keyCiphertext!==undefined})]);
  });
 }
 async reserve(actorId:string,kind:'test'|'refine'){
  return transaction(async db=>{
   const settings=(await db.query<GeminiSettings>('SELECT '+columns+' FROM gemini_settings WHERE id=1 FOR UPDATE')).rows[0];
   assert(settings,'Gemini 配置尚未初始化',503);
   assert(kind==='test'||settings.enabled,'Gemini Refine 尚未启用',503);
   assert(settings.model&&settings.keyCiphertext,'请先保存 Gemini API Key 与 Model',503);
   const count=(await db.query<{total:number;own:number}>(`SELECT count(*)::int AS total,count(*) FILTER(WHERE actor_id=$1)::int AS own FROM gemini_usage WHERE created_at >= ${today}`,[actorId])).rows[0];
   assert(count.total<settings.dailyLimit,'Gemini 平台今日调用额度已用完',429);
   assert(count.own<settings.userDailyLimit,'Gemini 当前账号今日调用额度已用完',429);
   const id=randomUUID();
   await db.query("INSERT INTO gemini_usage(id,actor_id,kind,model,status) VALUES($1,$2,$3,$4,'started')",[id,actorId,kind,settings.model]);
   return {id,settings};
  });
 }
 async finish(id:string,r:GeminiResult|null,errorCode:string|null){
  await query('UPDATE gemini_usage SET status=$2,input_tokens=$3,output_tokens=$4,total_tokens=$5,latency_ms=$6,error_code=$7 WHERE id=$1',[id,r?'success':'failed',r?.inputTokens??null,r?.outputTokens??null,r?.totalTokens??null,r?.latencyMs??null,errorCode]);
 }
 async usage(){
  return (await query<{requests:number;successes:number;failures:number;tokens:number}>(`SELECT count(*)::int AS requests,count(*) FILTER(WHERE status='success')::int AS successes,count(*) FILTER(WHERE status='failed')::int AS failures,coalesce(sum(total_tokens),0)::float8 AS tokens FROM gemini_usage WHERE created_at >= ${today}`)).rows[0];
 }
}
