import {useEffect,useState} from 'react';
import {Plus,Search,ShieldCheck,MessageSquareText,Send} from 'lucide-react';
import {formatDate,gql} from '../../lib/api';
import {useI18n} from '../../i18n';
import {type InboxThread,type InboxMessage,Head} from './shared';
export function InboxPage({onNotify}:{onNotify:(s:string,ok?:boolean)=>void}){
 const {t}=useI18n();
 const [threads,setThreads]=useState<InboxThread[]>([]),[selected,setSelected]=useState<InboxThread|null>(null),[messages,setMessages]=useState<InboxMessage[]>([]);
 const [search,setSearch]=useState(''),[status,setStatus]=useState(''),[category,setCategory]=useState(''),[channel,setChannel]=useState<'internal'|'customer'>('internal'),[busy,setBusy]=useState(false);
 const [draft,setDraft]=useState(''),[subject,setSubject]=useState(''),[customerId,setCustomerId]=useState(''),[priority,setPriority]=useState('normal'),[adding,setAdding]=useState(false);
 async function load(){
  setBusy(true);
  try{const r=await gql<{adminInbox:InboxThread[]}>('query($search:String!,$status:String!,$category:String!,$channel:String!){adminInbox(search:$search,status:$status,category:$category,channel:$channel,limit:80){id channel subject category status priority customerId customerEmail assignedAdminId assignedAdmin createdAt updatedAt messageCount}}',{search,status,category,channel});
   setThreads(r.adminInbox);
  }catch(e){onNotify(e instanceof Error?e.message:'站内消息读取失败');}finally{setBusy(false);}
 }
 async function open(thread:InboxThread){
  setSelected(thread);setBusy(true);
  try{const r=await gql<{adminMessages:InboxMessage[]}>('query($threadId:ID!){adminMessages(threadId:$threadId,limit:100){id threadId senderId senderName senderEmail content internal createdAt}}',{threadId:thread.id});
   setMessages(r.adminMessages);
  }catch(e){onNotify(e instanceof Error?e.message:'消息查询失败');}finally{setBusy(false);}
 }
 useEffect(()=>{setSelected(null);setMessages([]);void load();},[channel]);
 async function create(){
  if(subject.trim().length<3)return;
  setBusy(true);
  try{
   const r=await gql<{adminCreateThread:string}>('mutation($subject:String!,$category:String!,$priority:String!,$customerId:ID,$channel:String!){adminCreateThread(subject:$subject,category:$category,priority:$priority,customerId:$customerId,channel:$channel)}',
   {subject:subject.trim(),category:category||(channel==='internal'?'internal':'general'),priority,customerId:channel==='customer'?(customerId||null):null,channel});
   setSubject('');setAdding(false);onNotify('内部会话已创建',true);
   const latest=await gql<{adminInbox:InboxThread[]}>('query($channel:String!){adminInbox(channel:$channel,limit:80){id channel subject category status priority customerId customerEmail assignedAdminId assignedAdmin createdAt updatedAt messageCount}}',{channel});
   setThreads(latest.adminInbox);const found=latest.adminInbox.find(x=>x.id===r.adminCreateThread);if(found)await open(found);
  }catch(e){onNotify(e instanceof Error?e.message:'创建失败');}finally{setBusy(false);}
 }
 async function send(){
  if(!selected||!draft.trim())return;
  setBusy(true);
  try{await gql('mutation($threadId:ID!,$content:String!){adminSendMessage(threadId:$threadId,content:$content)}',{threadId:selected.id,content:draft});
   setDraft('');await open(selected);await load();
  }catch(e){onNotify(e instanceof Error?e.message:'发送失败');}finally{setBusy(false);}
 }
 async function update(next:string){
  if(!selected)return;
  setBusy(true);
  try{await gql('mutation($threadId:ID!,$status:String!,$priority:String!){adminUpdateThread(threadId:$threadId,status:$status,priority:$priority)}',{threadId:selected.id,status:next,priority:selected.priority});
   setSelected({...selected,status:next});await load();
  }catch(e){onNotify(e instanceof Error?e.message:'状态修改失败');}finally{setBusy(false);}
 }
 return <><Head tag="COLLABORATION / MESSENGER" title={t('adminInbox')} body={channel==='internal'?t('helpAdminInternal'):t('helpAdminCustomer')}/>
 <section className="panel portal-card">
  <div className="admin-messenger-channels"><button type="button" className={channel==='internal'?'selected':''} onClick={()=>{setChannel('internal');setSelected(null);setMessages([]);setCategory('');setAdding(false);setThreads([]);}}>{t('helpAdminInternal')}</button><button type="button" className={channel==='customer'?'selected':''} onClick={()=>{setChannel('customer');setSelected(null);setMessages([]);setCategory('');setAdding(false);setThreads([]);}}>{t('helpAdminCustomer')}</button></div>
  <div className="portal-card-heading"><MessageSquareText size={20}/><h2>{channel==='internal'?t('helpAdminInternal'):t('helpAdminCustomer')}</h2><button className="btn btn-primary" onClick={()=>setAdding(x=>!x)}><Plus size={15}/>{t('adminNewThread')}</button></div>
  {adding&&<div className="admin-filter-bar">
   <label>{t('adminSubject')}<input value={subject} maxLength={200} onChange={e=>setSubject(e.target.value)}/></label>
   <label>{t('adminCategory')}<select value={category||(channel==='internal'?'internal':'general')} onChange={e=>setCategory(e.target.value)}>{(channel==='internal'?['internal','support','billing','technical','compliance']:['general','generation','technical','billing','account']).map(x=><option key={x}>{x}</option>)}</select></label>
   <label>{t('adminPriority')}<select value={priority} onChange={e=>setPriority(e.target.value)}>{['low','normal','high','urgent'].map(x=><option key={x}>{x}</option>)}</select></label>
   {channel==='customer'&&<label>Customer UUID<input value={customerId} onChange={e=>setCustomerId(e.target.value)} placeholder="Existing user UUID"/></label>}
   <button className="btn btn-primary" disabled={busy||subject.trim().length<3||(channel==='customer'&&!customerId.trim())} onClick={()=>void create()}>{t('adminCreate')}</button>
  </div>}
  <form className="admin-filter-bar" onSubmit={e=>{e.preventDefault();void load();}}>
   <label>{t('adminSearch')}<input value={search} onChange={e=>setSearch(e.target.value)}/></label>
   <label>{t('adminStatus')}<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">{t('adminAll')}</option>{['open','pending','resolved','closed'].map(x=><option key={x}>{x}</option>)}</select></label>
   <button className="btn btn-ghost" disabled={busy} type="submit"><Search size={15}/>{t('adminReload')}</button>
  </form>
  <div className="admin-messenger-layout"><div className="admin-thread-list">
   {threads.map(x=><button type="button" key={x.id} className={'admin-thread '+(selected?.id===x.id?'selected':'')} onClick={()=>void open(x)}>
    <span className="admin-thread-title"><b>{x.subject}</b><small>{x.messageCount}</small></span><span>{x.category} · {x.priority}</span><small>{formatDate(x.updatedAt)} · {x.status}</small></button>)}
   {!threads.length&&<p className="portal-empty">{t('adminNoRecords')}</p>}
  </div><div className="admin-chat-pane">
   {selected?<><div className="admin-chat-head"><strong>{selected.subject}</strong><div><span className="portal-status checkout">{selected.priority}</span>
    <select value={selected.status} onChange={e=>void update(e.target.value)} disabled={busy}>{['open','pending','resolved','closed'].map(x=><option key={x} value={x}>{x}</option>)}</select></div></div>
   <div className="admin-chat-messages">{messages.map(x=><article key={x.id} className="admin-chat-bubble"><div><strong>{x.senderName}</strong><small>{formatDate(x.createdAt)}</small></div><p>{x.content}</p></article>)}
    {!messages.length&&<p className="portal-help">{t('adminNoRecords')}</p>}</div>
   <div className="admin-chat-compose"><textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder={t('adminCompose')} maxLength={8000} rows={3}/>
    <button className="btn btn-primary" disabled={busy||!draft.trim()||selected.status==='closed'} onClick={()=>void send()}><Send size={16}/>{t('adminReply')}</button></div></>
   :<p className="portal-empty">{t('adminNoSelection')}</p>}
  </div></div>
  <p className="portal-help"><ShieldCheck size={14}/> {channel==='internal'?t('adminInternalOnly'):t('helpAdminCustomer')}</p>
 </section></>;
}

