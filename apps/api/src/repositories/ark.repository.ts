import {query,transaction,type DbClient} from '../db/pool.js';
import {assert} from '../utils/errors.js';
export type ArkSettings={selected:boolean;model:string;keyCiphertext:string|null;testedAt:Date|null};
const sql='SELECT selected,model,key_ciphertext AS "keyCiphertext",tested_at AS "testedAt" FROM ark_video_settings WHERE id=1';
export interface ArkRepository {read():Promise<ArkSettings>;save(selected:boolean,model:string,key:string|null|undefined,actorId:string):Promise<void>;markTested(snapshot:ArkSettings,actorId:string):Promise<boolean>}
export class PostgresArkRepository implements ArkRepository {
 async read(){const r=(await query<ArkSettings>(sql)).rows[0];assert(r,'方舟配置尚未初始化',503);return r;}
 async locked(db:DbClient){const r=(await db.query<ArkSettings>(sql+' FOR UPDATE')).rows[0];assert(r,'方舟配置尚未初始化',503);return r;}
 async save(selected:boolean,model:string,key:string|null|undefined,actorId:string){
  await transaction(async db=>{
   const old=await this.locked(db),next=key===undefined?old.keyCiphertext:key,changed=model!==old.model||key!==undefined;
   const active=(await db.query("SELECT 1 FROM video_jobs WHERE video_provider='ark' AND status IN ('queued','submitting','pending','polling','submission_unknown') LIMIT 1")).rows[0];
   assert(!active||!changed,'有未完成方舟任务，不能修改其模型或凭据',409);
   assert(!selected||(next&&model&&!changed&&old.testedAt),'先保存配置并通过连接测试，再选择方舟',409);
   await db.query('UPDATE ark_video_settings SET selected=$1,model=$2,key_ciphertext=$3,tested_at=CASE WHEN $4 THEN NULL ELSE tested_at END,updated_by=$5,updated_at=now() WHERE id=1',[selected,model,next,changed,actorId]);
   await db.query("INSERT INTO platform_admin_audit(actor_id,action,target_type,metadata) VALUES($1,'ark.settingsUpdated','ark',$2)",[actorId,JSON.stringify({model,selected,keyChanged:key!==undefined})]);
  });
 }
 async markTested(snapshot:ArkSettings,actorId:string){
  return transaction(async db=>{
   const old=await this.locked(db);if(old.model!==snapshot.model||old.keyCiphertext!==snapshot.keyCiphertext)return false;
   await db.query('UPDATE ark_video_settings SET tested_at=now() WHERE id=1');
   await db.query("INSERT INTO platform_admin_audit(actor_id,action,target_type,metadata) VALUES($1,'ark.connectionTest','ark',$2)",[actorId,JSON.stringify({model:old.model})]);return true;
  });
 }
}
export const arkRepository=new PostgresArkRepository();
