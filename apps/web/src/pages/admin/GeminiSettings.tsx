import {useEffect,useState} from 'react';
import {gql} from '../../lib/api';
type Settings={enabled:boolean;model:string;keyConfigured:boolean;systemPrompt:string;temperature:number;maxOutputTokens:number;dailyLimit:number;userDailyLimit:number;usage:{requests:number;successes:number;failures:number;tokens:number}};
type Result={text:string;model:string;inputTokens:number|null;outputTokens:number|null;totalTokens:number|null;latencyMs:number};
const fields='enabled model keyConfigured systemPrompt temperature maxOutputTokens dailyLimit userDailyLimit usage{requests successes failures tokens}';
export function GeminiSettings(){
 const [models,setModels]=useState<{id:string;displayName:string;outputTokenLimit:number|null}[]>([]);
 const [s,setS]=useState<Settings|null>(null),[key,setKey]=useState(''),[clearKey,setClearKey]=useState(false),[busy,setBusy]=useState(''),[error,setError]=useState(''),[result,setResult]=useState<Result|null>(null),[notice,setNotice]=useState(''),[dirty,setDirty]=useState(false);
 async function load(){
  setBusy('load');setError('');
  try{const r=await gql<{adminGeminiSettings:Settings}>('query{adminGeminiSettings{'+fields+'}}');setS(r.adminGeminiSettings);setDirty(false);setKey('');setClearKey(false);}
  catch(e){setError(e instanceof Error?e.message:'读取 Gemini 配置失败');}finally{setBusy('');}
 }
 useEffect(()=>{void load();},[]);
 function edit<K extends keyof Settings>(name:K,value:Settings[K]){setS(p=>p?{...p,[name]:value}:p);setDirty(true);setResult(null);setNotice('');}
 async function save(){
  if(!s)return;setBusy('save');setError('');setNotice('');setResult(null);
  try{
   const {keyConfigured,usage,...settings}=s;
   const r=await gql<{adminSaveGeminiSettings:Settings}>('mutation($input:GeminiSettingsInput!){adminSaveGeminiSettings(input:$input){'+fields+'}}',{input:{...settings,apiKey:key||null,clearKey}});
   setS(r.adminSaveGeminiSettings);setKey('');setClearKey(false);setDirty(false);setNotice('已加密保存到数据库');
  }catch(e){setError(e instanceof Error?e.message:'保存失败');}finally{setBusy('');}
 }
 async function discover(){setBusy('models');setError('');try{const r=await gql<{adminGeminiModels:{id:string;displayName:string;outputTokenLimit:number|null}[]}>('query{adminGeminiModels{id displayName outputTokenLimit}}');setModels(r.adminGeminiModels);setNotice('已获取支持 generateContent 的模型；仍需实际 Test 确认可用性');}catch(e){setError(e instanceof Error?e.message:'模型查询失败');}finally{setBusy('');}}
 async function test(){
  setBusy('test');setError('');setNotice('');setResult(null);
  try{const r=await gql<{adminTestGemini:Result}>('mutation{adminTestGemini{text model inputTokens outputTokens totalTokens latencyMs}}');setResult(r.adminTestGemini);setNotice('真实 Gemini generateContent 调用成功');
   const fresh=await gql<{adminGeminiSettings:Settings}>('query{adminGeminiSettings{'+fields+'}}');setS(fresh.adminGeminiSettings);
  }catch(e){setError(e instanceof Error?e.message:'测试失败');}finally{setBusy('');}
 }
 return <section className="panel portal-card">
 <div className="portal-card-heading"><h2>Gemini API · AI Requirement Refinement</h2><button className="btn btn-ghost" disabled={!!busy} onClick={()=>void load()}>Refresh</button></div>
 <p className="portal-help">独立于视频生成 API；使用 Google 官方 HTTPS 接口。先保存 Key 与模型，再执行真实生成测试。</p>
 {error&&<div className="notice danger" role="alert">{error}</div>}{notice&&<p role="status">{notice}</p>}
 {s&&<><fieldset disabled={!!busy} style={{border:0,padding:0,minWidth:0}}>
 <label className="field"><span>Gemini API Key · {s.keyConfigured?'已配置':'未配置'}</span><input type="password" autoComplete="new-password" value={key} disabled={clearKey} onChange={e=>{setKey(e.target.value);setDirty(true);setResult(null);}} placeholder="留空保留已保存密钥"/></label>
 <label><input type="checkbox" checked={clearKey} onChange={e=>{setClearKey(e.target.checked);setKey('');setDirty(true);setResult(null);}}/> 清除已保存密钥</label>
 <label className="field"><span>Model ID</span><input list="gemini-models" value={s.model} maxLength={120} onChange={e=>edit('model',e.target.value)} placeholder="先保存 Key，再获取 Model List"/><datalist id="gemini-models">{models.map(m=><option key={m.id} value={m.id}>{m.displayName}</option>)}</datalist></label><button type="button" className="btn btn-ghost" disabled={!!busy||dirty||!s.keyConfigured} onClick={()=>void discover()}>Load Gemini Models</button>
 <label className="field"><span>System Prompt</span><textarea rows={5} maxLength={4000} value={s.systemPrompt} onChange={e=>edit('systemPrompt',e.target.value)}/></label>
 <label className="field"><span>Temperature (0–2)</span><input type="number" min={0} max={2} step={0.1} value={s.temperature} onChange={e=>edit('temperature',Number(e.target.value))}/></label>
 <label className="field"><span>Max output tokens</span><input type="number" min={128} max={4096} value={s.maxOutputTokens} onChange={e=>edit('maxOutputTokens',Number(e.target.value))}/></label>
 <label className="field"><span>平台每日调用上限 (UTC)</span><input type="number" min={1} max={1000} value={s.dailyLimit} onChange={e=>edit('dailyLimit',Number(e.target.value))}/></label>
 <label className="field"><span>每账号每日调用上限 (UTC)</span><input type="number" min={1} max={100} value={s.userDailyLimit} onChange={e=>edit('userDailyLimit',Number(e.target.value))}/></label>
 <label><input type="checkbox" checked={s.enabled} onChange={e=>edit('enabled',e.target.checked)}/> Enable customer Refine</label>
 </fieldset><div className="portal-btn-row"><button className="btn btn-primary" disabled={!!busy||!dirty} onClick={()=>void save()}>Save Gemini Settings</button><button className="btn btn-ghost" disabled={!!busy||dirty||!s.keyConfigured||!s.model} onClick={()=>void test()}>{busy==='test'?'Testing…':'Test Gemini API'}</button></div>
 <p className="portal-help">今日调用 {s.usage.requests}/{s.dailyLimit} · 成功 {s.usage.successes} · 失败 {s.usage.failures} · 已记录 tokens {s.usage.tokens}。测试与失败请求均占调用额度；Google 可能收费。</p>
 {result&&<div className="notice" role="status"><div><b>PASS · {result.model} · {result.latencyMs} ms</b><p>{result.text}</p><small>Input {result.inputTokens??'—'} · Output {result.outputTokens??'—'} · Total {result.totalTokens??'—'}</small></div></div>}</>}
 </section>;
}
