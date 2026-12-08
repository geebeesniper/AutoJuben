import {useEffect,useState} from 'react';
import {gql} from '../../lib/api';
type Settings={selected:boolean;model:string;keyConfigured:boolean;testedAt:string|null;baseUrl:string};
const fields='selected model keyConfigured testedAt baseUrl';
export function ArkSettings(){
 const [s,setS]=useState<Settings|null>(null),[key,setKey]=useState(''),[clear,setClear]=useState(false),[busy,setBusy]=useState(false),[dirty,setDirty]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
 async function load(){setBusy(true);setError('');try{const r=await gql<{adminArkSettings:Settings}>('query{adminArkSettings{'+fields+'}}');setS(r.adminArkSettings);setDirty(false);setKey('');setClear(false);}catch(e){setError(e instanceof Error?e.message:'读取配置失败');}finally{setBusy(false);}}
 useEffect(()=>{void load();},[]);
 async function save(){if(!s)return;setBusy(true);setError('');setMessage('');try{const r=await gql<{adminSaveArkSettings:Settings}>('mutation($input:ArkSettingsInput!){adminSaveArkSettings(input:$input){'+fields+'}}',{input:{selected:s.selected,model:s.model,apiKey:key||null,clearKey:clear}});setS(r.adminSaveArkSettings);setKey('');setClear(false);setDirty(false);setMessage('方舟配置已保存');}catch(e){setError(e instanceof Error?e.message:'保存失败');}finally{setBusy(false);}}
 async function test(){setBusy(true);setError('');setMessage('');try{const r=await gql<{adminTestArk:{ok:boolean;message:string}}>('mutation{adminTestArk{ok message}}');if(!r.adminTestArk.ok)throw Error(r.adminTestArk.message);const fresh=await gql<{adminArkSettings:Settings}>('query{adminArkSettings{'+fields+'}}');setS(fresh.adminArkSettings);setMessage(r.adminTestArk.message);}catch(e){setError(e instanceof Error?e.message:'连接测试失败');}finally{setBusy(false);}}
 return <section className="panel portal-card"><div className="portal-card-heading"><h2>Volcengine Ark · Seedance</h2><button className="btn btn-ghost" disabled={busy} onClick={()=>void load()}>Refresh</button></div><p className="portal-help">火山方舟中国区官方 API，独立于 151 与 Gemini。先保存 Key 和模型，Test 成功后选择为视频供应商；连接测试不创建视频。</p>{error&&<div className="notice danger" role="alert">{error}</div>}{message&&<p role="status">{message}</p>}
 {s&&<><p>{s.baseUrl} · {s.selected?'当前视频供应商':'未选择（151 为默认）'}</p><fieldset disabled={busy} style={{border:0,padding:0,minWidth:0}}>
 <label className="field"><span>Ark API Key · {s.keyConfigured?'已保存':'未配置'}</span><input type="password" autoComplete="new-password" value={key} disabled={clear} onChange={e=>{setKey(e.target.value);setS({...s,selected:false,testedAt:null});setDirty(true);}} placeholder="留空保留密钥"/></label>
 <label><input type="checkbox" checked={clear} onChange={e=>{setClear(e.target.checked);setKey('');setS({...s,selected:false,testedAt:null});setDirty(true);}}/> 清除 Key</label>
 <label className="field"><span>Seedance Model ID / Endpoint ID</span><input value={s.model} maxLength={80} onChange={e=>{setS({...s,model:e.target.value,selected:false,testedAt:null});setDirty(true);}} placeholder="复制方舟控制台 Seedance 2.0/2.5 ID"/></label>
 <p>上次连接测试：{s.testedAt?new Date(s.testedAt).toLocaleString():'尚未通过'}</p>
 <label><input type="checkbox" checked={s.selected} disabled={!s.testedAt||!s.keyConfigured||!!key||clear} onChange={e=>{setS({...s,selected:e.target.checked});setDirty(true);}}/> 选择方舟作为视频供应商</label></fieldset>
 <div className="portal-btn-row"><button className="btn btn-primary" disabled={busy||!dirty} onClick={()=>void save()}>Save Ark Settings</button><button className="btn btn-ghost" disabled={busy||dirty||!s.keyConfigured||!s.model} onClick={()=>void test()}>Test Ark API</button></div>
 <p className="portal-help">测试通过不代表模型已开通或余额充足。当前支持 4–15 秒、480p/720p、9:16/16:9、文字/图片与图片+音频参考。视频编辑/延长暂未开放；MOCK 仍禁止真实生成。视频 URL 约 24 小时有效，请及时下载。</p></>}
 </section>;
}
