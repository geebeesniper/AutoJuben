import {useEffect,useState} from 'react';
import {Search,X,Clock3,UserRound} from 'lucide-react';
import {formatDate,gql,type User} from '../../lib/api';
import {useI18n} from '../../i18n';
import {type AdminUser,type InvestigationEvent,validDateEnd,Head} from './shared';
export function AdminUsers({current,onNotify}:{current:User;onNotify:(m:string,ok?:boolean)=>void}){
 const {t}=useI18n();
 const [selected,setSelected]=useState<AdminUser|null>(null),[timeline,setTimeline]=useState<InvestigationEvent[]>([]),[historyBusy,setHistoryBusy]=useState(false),[historyFrom,setHistoryFrom]=useState(''),[historyTo,setHistoryTo]=useState('');
 const [users,setUsers]=useState<AdminUser[]>([]),[text,setText]=useState(''),[loading,setLoading]=useState(false),[pending,setPending]=useState('');
 async function search(){setLoading(true);try{setUsers((await gql<{adminSearchUsers:AdminUser[]}>(`query($search:String!){adminSearchUsers(search:$search,limit:80){id name email disabled orgCount orders createdAt}}`,{search:text})).adminSearchUsers);}catch(e){onNotify(e instanceof Error?e.message:'无法搜索用户');}finally{setLoading(false);}}
 useEffect(()=>{void search();},[]);
 async function disable(u:AdminUser){if(pending!==u.id){setPending(u.id);return;}
  try{await gql(`mutation($id:ID!,$disabled:Boolean!){adminSetUserDisabled(userId:$id,disabled:$disabled)}`,{id:u.id,disabled:!u.disabled});setPending('');onNotify(u.disabled?'用户已恢复':'用户已禁用',true);await search();}catch(e){onNotify(e instanceof Error?e.message:'操作失败');}}
 async function loadHistory(user:AdminUser) {
   setSelected(user);setHistoryBusy(true);
   try {
    const r=await gql<{adminUserTimeline:InvestigationEvent[]}>('query($userId:ID!,$from:String!,$to:String!){adminUserTimeline(userId:$userId,from:$from,to:$to,limit:100){eventType eventId orgId orgName userId userEmail createdAt status summary}}',{userId:user.id,from:historyFrom,to:validDateEnd(historyTo)});
    setTimeline(r.adminUserTimeline);
   }catch(e){onNotify(e instanceof Error?e.message:'用户历史读取失败');}finally{setHistoryBusy(false);}
 }
 return <><Head tag="ADMIN / USER DIRECTORY" title="用户搜索与管理" body="按邮箱、姓名查找用户，检查工作区与订单数量，并管理账户访问。"/><section className="panel portal-card"><form className="portal-search-bar" onSubmit={e=>{e.preventDefault();void search();}}><Search size={19}/><input placeholder="搜索邮箱或姓名" value={text} onChange={e=>setText(e.target.value)} maxLength={100}/><button className="btn btn-primary" disabled={loading} type="submit">{loading?'搜索中…':'搜索用户'}</button></form><div className="portal-scroll"><table className="portal-table"><thead><tr><th>用户</th><th>工作区</th><th>购买次数</th><th>状态</th><th>管理</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td><b>{u.name}</b><small>{u.email}</small><small className="portal-mono">{u.id.slice(0,8)} · {formatDate(u.createdAt)}</small></td><td>{u.orgCount}</td><td>{u.orders}</td><td><span className={`portal-status ${u.disabled?'failed':'paid'}`}>{u.disabled?'已禁用':'正常'}</span></td><td><div className="portal-table-actions"><button type="button" className="btn btn-ghost" onClick={()=>void loadHistory(u)}><Clock3 size={14}/>{t('adminUserHistory')}</button>{u.id===current.id?<span className="portal-muted">当前账户</span>:<div className="portal-table-actions"><button className={`btn ${pending===u.id?'btn-primary':'btn-ghost'}`} onClick={()=>void disable(u)}>{pending===u.id?(u.disabled?'确认恢复':'确认禁用'):(u.disabled?'恢复账户':'禁用账户')}</button>{pending===u.id&&<button className="icon-btn" onClick={()=>setPending('')} title="取消"><X size={17}/></button>}</div>}</div></td></tr>)}</tbody></table></div>{!users.length&&<p className="portal-empty">未找到匹配用户。</p>}</section><p className="portal-help">停用账户会立即删除该用户的服务端会话；历史订单、数据与审计记录不会被删除。</p>
 {selected&&<section className="panel portal-card admin-detail-panel">
  <div className="portal-card-heading"><UserRound size={20}/><h2>{t('adminUserHistory')} · {selected.name}</h2><button className="icon-btn" onClick={()=>setSelected(null)} aria-label="Close"><X size={18}/></button></div>
  <p className="portal-help">{selected.email} · {selected.id}</p>
  <div className="admin-filter-bar"><label>{t('adminFrom')}<input type="date" value={historyFrom} onChange={e=>setHistoryFrom(e.target.value)}/></label>
   <label>{t('adminTo')}<input type="date" value={historyTo} onChange={e=>setHistoryTo(e.target.value)}/></label>
   <button className="btn btn-primary" disabled={historyBusy} onClick={()=>void loadHistory(selected)}><Search size={15}/>{t('adminReload')}</button></div>
  <div className="portal-scroll"><table className="portal-table"><thead><tr><th>{t('created')}</th><th>{t('adminEventType')}</th><th>{t('adminWorkspace')}</th><th>{t('adminStatus')}</th><th>{t('details')}</th></tr></thead>
   <tbody>{timeline.map(ev=><tr key={ev.eventType+ev.eventId}><td>{formatDate(ev.createdAt)}</td><td><code>{ev.eventType}</code></td><td>{ev.orgName??'—'}</td><td>{ev.status}</td><td>{ev.summary}</td></tr>)}</tbody></table></div>
  {!timeline.length&&<p className="portal-help">{historyBusy?'加载中…':t('adminNoRecords')}</p>}
 </section>}</>;
}
