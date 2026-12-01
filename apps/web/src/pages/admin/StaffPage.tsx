import {useEffect,useState} from 'react';
import {RefreshCw,Save,ShieldCheck} from 'lucide-react';
import {formatDate,gql,type User} from '../../lib/api';
import {useI18n} from '../../i18n';
import {type StaffMember,type RoleInfo,roles,Head} from './shared';
export function StaffPage({onNotify}:{onNotify:(s:string,ok?:boolean)=>void}){
 const {t}=useI18n();
 const [items,setItems]=useState<StaffMember[]>([]),[roleInfo,setRoleInfo]=useState<RoleInfo|null>(null);
 const [userId,setUserId]=useState(''),[role,setRole]=useState('analyst'),[active,setActive]=useState(true),[busy,setBusy]=useState(false);
 async function load(){
  setBusy(true);
  try{const r=await gql<{adminStaff:StaffMember[];adminMyRole:RoleInfo}>('query{adminStaff{userId name email role active updatedAt} adminMyRole{role capabilities}}');
   setItems(r.adminStaff);setRoleInfo(r.adminMyRole);
  }catch(e){onNotify(e instanceof Error?e.message:'管理员团队读取失败');}
  finally{setBusy(false);}
 }
 useEffect(()=>{void load();},[]);
 async function save(){
  setBusy(true);
  try{await gql('mutation($userId:ID!,$role:String!,$active:Boolean!){adminSetStaffRole(userId:$userId,role:$role,active:$active)}',{userId,role,active});
   onNotify('管理员权限已保存并记录审计',true);setUserId('');await load();
  }catch(e){onNotify(e instanceof Error?e.message:'权限保存失败');}finally{setBusy(false);}
 }
 return <><Head tag="GOVERNANCE / RBAC" title={t('adminStaff')} body={t('adminTeamDesc')}/>
 <section className="panel portal-card">
  <div className="portal-card-heading"><ShieldCheck size={20}/><h2>{t('adminRole')} · {roleInfo?.role??'—'}</h2><button className="btn btn-ghost" disabled={busy} onClick={()=>void load()}><RefreshCw size={15}/>{t('adminRefresh')}</button></div>
  <div className="admin-role-summary">{roles.map(([id,label])=><span key={id}>{t(label)} · {id}</span>)}</div>
  <div className="portal-scroll"><table className="portal-table"><thead><tr><th>{t('name')}</th><th>Email</th><th>{t('adminRole')}</th><th>{t('status')}</th><th>{t('lastActive')}</th><th>{t('action')}</th></tr></thead>
   <tbody>{items.map(item=><tr key={item.userId}><td>{item.name}<small className="portal-mono">{item.userId}</small></td><td>{item.email}</td><td><b>{t(roles.find(r=>r[0]===item.role)?.[1]??item.role)}</b></td><td><span className={'portal-status '+(item.active?'paid':'failed')}>{item.active?t('adminActive'):t('adminInactive')}</span></td><td>{formatDate(item.updatedAt)}</td><td><button className="btn btn-ghost" onClick={()=>{setUserId(item.userId);setRole(item.role);setActive(item.active);}}>{t('details')}</button></td></tr>)}</tbody>
  </table></div>
 </section>
 <section className="panel portal-card admin-detail-panel"><h2>{t('adminSaveRole')}</h2>
  <p className="portal-help">管理员必须先注册，再通过用户 UUID 分配权限。超级管理员只从服务器环境变量指定。</p>
  <div className="admin-filter-bar"><label>User UUID<input value={userId} onChange={e=>setUserId(e.target.value)} placeholder="Registered user UUID"/></label>
  <label>{t('adminRole')}<select value={role} onChange={e=>setRole(e.target.value)}>{roles.filter(([id])=>roleInfo?.role==='super_admin'||['support_lead','analyst','auditor'].includes(id)).map(([id,label])=><option key={id} value={id}>{t(label)}</option>)}</select></label>
  <label>{t('adminActive')}<select value={active?'yes':'no'} onChange={e=>setActive(e.target.value==='yes')}><option value="yes">{t('adminActive')}</option><option value="no">{t('adminInactive')}</option></select></label>
  <button className="btn btn-primary" disabled={busy||!/^[\da-f-]{36}$/i.test(userId)} onClick={()=>void save()}><Save size={15}/>{t('adminSaveRole')}</button></div>
 </section></>;
}


