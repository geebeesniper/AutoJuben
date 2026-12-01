import {useState} from 'react';
import {ArrowUpRight,CircleAlert,Download,X} from 'lucide-react';
import {gql,formatDate,type Org,type VideoJob} from '../lib/api';
import {Status} from './Status';
export function JobDetails({j,org,onClose,onResolved,onNotify}:{j:VideoJob;org:Org;onClose:()=>void;onResolved:()=>void;onNotify:(s:string,ok?:boolean)=>void}){
  const [providerTaskId,setProviderTaskId]=useState('');
  const [busy,setBusy]=useState(false);
  async function reconcile(confirmedNotSubmitted:boolean) {
    if(confirmedNotSubmitted&&!window.confirm('只有在确认上游没有受理任务时，才能标记失败。确认继续？'))return;
    setBusy(true);try{await gql(`mutation($orgId:ID!,$id:ID!,$providerTaskId:String,$confirmedNotSubmitted:Boolean){resolveSubmission(orgId:$orgId,id:$id,providerTaskId:$providerTaskId,confirmedNotSubmitted:$confirmedNotSubmitted){id status}}`,{orgId:org.id,id:j.id,providerTaskId:confirmedNotSubmitted?null:providerTaskId,confirmedNotSubmitted});onNotify('任务状态已人工核实',true);onResolved();}catch(e){onNotify(e instanceof Error?e.message:'核实失败');}finally{setBusy(false);}
  }
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal job-modal" onMouseDown={e=>e.stopPropagation()}><div className="modal-title"><div><div className="section-kicker">VIDEO JOB / {j.id.slice(0,8)}</div><h2>任务详情</h2></div><button className="icon-btn" onClick={onClose} aria-label="关闭"><X size={21}/></button></div>
    <div className="job-modal-row"><Status value={j.status}/><span>{formatDate(j.createdAt)}</span></div>
    <div className="job-progress"><div style={{width:`${j.progress}%`}}/></div><p className="small-note">生成进度 {j.progress}% · {j.model} · {j.resolution} · {j.duration} 秒</p>
    <h3>视频描述</h3><p className="prompt-detail">{j.prompt}</p>
    <div className="job-properties"><div><small>任务编号</small><code>{j.id}</code></div><div><small>上游任务编号</small><code>{j.providerTaskId??'等待提交'}</code></div><div><small>费用积分</small><b>{j.requiredCredits??'未获取'}</b></div><div><small>计费状态</small><b>{j.billingStatus??'—'}</b></div></div>
    {j.errorMessage&&<div className={`notice ${j.status==='failed'||j.status==='submission_unknown'?'danger':'warning'} inline`}><CircleAlert size={18}/><span>{j.errorMessage}</span></div>}
    {j.videoUrl?<div className="video-result"><h3>生成的视频</h3><video src={j.videoUrl} controls preload="metadata"/><a className="btn btn-primary" href={j.videoUrl} target="_blank" rel="noopener noreferrer"><Download size={16}/> 打开 / 下载视频 <ArrowUpRight size={15}/></a></div>:j.status==='success'&&j.isDemo?<div className="demo-tip">这是模拟任务，未调用真实模型，因此不包含 MP4 文件。</div>:null}
    {j.status==='submission_unknown'&&<><p className="small-note">为了避免重复计费，此状态不会自动重新提交。请联系服务商确认对应 client_task_id：{j.clientTaskId}</p>{['owner','admin'].includes(org.role)&&<div className="reconcile-box"><b>管理员人工核实</b><p>如果找到上游 task_id，可以恢复轮询；如果明确确认未受理，可标记失败并释放本系统的活动任务配额（不会修改上游积分）。</p><input value={providerTaskId} onChange={e=>setProviderTaskId(e.target.value)} placeholder="上游 provider task_id"/><div className="reconcile-actions"><button disabled={busy||providerTaskId.trim().length<5} className="btn btn-primary" onClick={()=>void reconcile(false)}>继续查询任务</button><button disabled={busy} className="btn btn-ghost" onClick={()=>void reconcile(true)}>确认未受理</button></div></div>}</>}
  </div></div>;
}
