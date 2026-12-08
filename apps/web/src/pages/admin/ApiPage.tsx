import {useEffect,useState} from 'react';
import {Activity,CloudCog,KeyRound,RefreshCw,Save,ShieldAlert,X,ServerCog} from 'lucide-react';
import {ArkSettings} from './ArkSettings';
import {GeminiSettings} from './GeminiSettings';
import {gql} from '../../lib/api';
import {type RoleInfo,type ProviderRoutes,defaultRoutes,type ApiInfo,Head} from './shared';
export function ApiPage({onNotify}:{onNotify:(m:string,ok?:boolean)=>void}){
 const [info,setInfo]=useState<ApiInfo|null>(null),[role,setRole]=useState<RoleInfo|null>(null);
 const [routes,setRoutes]=useState<ProviderRoutes>(defaultRoutes),[key,setKey]=useState(''),[baseUrl,setBaseUrl]=useState('');
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(''),[show,setShow]=useState(false),[error,setError]=useState('');
 const [testResult,setTestResult]=useState<{ok:boolean;message:string;time:string}|null>(null);
 const canEdit=role?.capabilities.includes('secrets')??false;
 const routeFields:{field:keyof Omit<ProviderRoutes,'authMode'>;method:string;label:string}[]=[
   {field:'pricingPath',method:'GET',label:'Pricing · 价格查询'},
   {field:'settingsPath',method:'GET',label:'Public Settings · 模型列表'},
   {field:'submitPath',method:'POST',label:'Generate Video · 提交任务'},
   {field:'taskPath',method:'GET',label:'Task Status · 进度轮询'},
   {field:'videoLinkPath',method:'GET',label:'Video Link · 视频结果'}
 ];
 const dirty=!!info&&JSON.stringify(info.routes)!==JSON.stringify(routes);
 async function load(){
  setLoading(true);
  try{
   const r=await gql<{adminApiSettings:ApiInfo;adminMyRole:RoleInfo}>(`query{adminApiSettings{baseUrl mock globalKeyConfigured endpointEditableInVercel routes{pricingPath settingsPath submitPath taskPath videoLinkPath authMode}} adminMyRole{role capabilities}}`);
   setInfo(r.adminApiSettings);setRole(r.adminMyRole);setRoutes(r.adminApiSettings.routes);setBaseUrl(r.adminApiSettings.baseUrl);setError('');
  }catch(e){setError(e instanceof Error?e.message:'API 集成配置读取失败');}
  finally{setLoading(false);}
 }
 useEffect(()=>{void load();},[]);
 async function saveKey(){
  if(!canEdit)return;
  setBusy('key');
  try{await gql(`mutation($key:String!){adminSaveGlobalVideoKey(key:$key){globalKeyConfigured}}`,{key});
   setKey('');onNotify('全平台默认 API 密钥已加密保存',true);await load();
  }catch(e){setError(e instanceof Error?e.message:'API Key 保存失败');}
  finally{setBusy('');}
 }
 async function saveBaseUrl(){
  if(!canEdit||!baseUrl.trim())return;
  setBusy('origin');
  try{
   await gql(`mutation($baseUrl:String!){adminSaveGlobalProviderBaseUrl(baseUrl:$baseUrl){baseUrl}}`,{baseUrl:baseUrl.trim()});
   onNotify('基础地址已保存到数据库，并记录变更审计',true);await load();
  }catch(e){setError(e instanceof Error?e.message:'基础地址保存失败');}
  finally{setBusy('');}
 }
 async function saveRoutes(){
  if(!canEdit||!dirty)return;
  setBusy('routes');
  try{
   await gql(`mutation($input:ProviderApiRoutesInput!){adminSaveGlobalApiRoutes(input:$input){routes{pricingPath settingsPath submitPath taskPath videoLinkPath authMode}}}`,{input:routes});
   onNotify('接口定义已保存到平台数据库并记录审计',true);await load();
  }catch(e){setError(e instanceof Error?e.message:'接口定义保存失败');}
  finally{setBusy('');}
 }
 async function test(){
  setBusy('test');
  try{
   const r=await gql<{adminTestVideoApi:{ok:boolean;message:string}}>(`query{adminTestVideoApi{ok message}}`);
   onNotify(r.adminTestVideoApi.message,r.adminTestVideoApi.ok);
   setTestResult({ok:r.adminTestVideoApi.ok,message:r.adminTestVideoApi.message,time:new Date().toLocaleString()});
   if(!r.adminTestVideoApi.ok)setError(r.adminTestVideoApi.message);
   else setError('');
  }catch(e){setError(e instanceof Error?e.message:'连接测试失败');}
  finally{setBusy('');}
 }
 return <><Head tag="ADMIN / API INTEGRATIONS" title="API 集成中心" body="全局默认上游 API 设置。修改会实际影响未设置独立接口的工作区；工作区专属配置优先。"/>
  {error&&<div className="notice danger" role="alert"><ShieldAlert size={17}/>{error}</div>}
  {canEdit&&<><GeminiSettings/><ArkSettings/></>}
  <section className="panel portal-card">
   <div className="portal-card-heading"><CloudCog size={22}/><h2>上游视频服务 · 全局配置</h2><button className="btn btn-ghost" disabled={loading||!!busy} onClick={()=>void load()}><RefreshCw size={15}/>刷新</button></div>
   <div className="admin-api-status-grid">
    <div><small>运行模式</small><b>{!info?'尚未连接':info.mock?'MOCK — 不请求真实 API':info.globalKeyConfigured?'LIVE 已启用 · 待连接测试':'LIVE 已启用 · 缺少默认密钥'}</b></div>
    <div><small>默认凭据</small><b>{info?.globalKeyConfigured?'已配置（不显示明文）':'未配置'}</b></div>
    <div><small>管理员权限</small><b>{role?.role??'读取中'} · {canEdit?'可编辑':'只读'}</b></div>
   </div>
   <div className="admin-api-routes"><label className="admin-api-origin"><span><b>上游 API Base URL</b><small>HOST</small></span>
    <input type="url" value={baseUrl} spellCheck={false} autoComplete="off" disabled={!canEdit||loading||!!busy}
      onChange={e=>setBaseUrl(e.target.value)} placeholder="https://video-provider.example.com" />
   </label></div>
   <p className="portal-help">基础地址支持后台修改并写入数据库，但只允许 HTTPS 且必须在服务器 VIDEO_API_ALLOWED_ORIGINS 预批准；默认由 VIDEO_API_BASE_URL 指定。不允许任意地址携带卡密访问内网。更改期间必须没有正在生成或状态未知的视频任务。</p>
   <div className="portal-btn-row">
     <button className="btn btn-ghost" type="button" disabled={!info||baseUrl===info.baseUrl||!!busy} onClick={()=>setBaseUrl(info?.baseUrl??'')}>取消基础地址修改</button>
     <button className="btn btn-primary" type="button" disabled={!canEdit||!info||!baseUrl.trim()||baseUrl===info.baseUrl||!!busy} onClick={()=>void saveBaseUrl()}><Save size={15}/>{busy==='origin'?'保存中…':'保存基础地址'}</button>
   </div>
   <div className="portal-divider"/>
   <div className="portal-card-heading"><ServerCog size={20}/><h2>接口定义 · 151 API</h2><span className="portal-status pending">{dirty?'有未保存修改':'与数据库一致'}</span></div>
   <div className="admin-api-routes">
    {routeFields.map(({field,method,label})=><label key={field}>
      <span><b>{label}</b><small>{method}</small></span>
      <input value={routes[field]} maxLength={160} spellCheck={false} autoComplete="off"
       disabled={!canEdit||loading||!!busy||!info}
       onChange={e=>setRoutes(p=>({...p,[field]:e.target.value}))}/>
    </label>)}
    <label><span><b>认证模式 Authentication</b><small>HEADER</small></span><select value={routes.authMode} disabled={!canEdit||loading||!!busy||!info}
       onChange={e=>setRoutes(p=>({...p,authMode:e.target.value as ProviderRoutes['authMode']}))}>
       <option value="license_key">X-License-Key</option><option value="bearer">Authorization: Bearer</option>
    </select></label>
   </div>
   <p className="portal-help">路径格式必须是 /api/…；Task Status 和 Video Link 必须包含 {'{task_id}'}。为防止丢失任务，平台仍有待处理/状态未知的视频时禁止修改全局接口。此处不执行视频 POST，也不自动扣费。</p>
   <div className="portal-btn-row">
    <button className="btn btn-ghost" disabled={!canEdit||!!busy||loading} onClick={()=>setRoutes({...defaultRoutes})}>恢复 151 默认路径（未保存）</button>
    <button className="btn btn-ghost" disabled={!dirty||!!busy} onClick={()=>setRoutes(info?{...info.routes}:{...defaultRoutes})}>取消修改</button>
    <button className="btn btn-primary" disabled={!canEdit||!dirty||!!busy||loading} onClick={()=>void saveRoutes()}><Save size={15}/>{busy==='routes'?'保存中…':'保存接口配置'}</button>
   </div>
  </section>
  <div className="portal-two-columns">
   <section className="panel portal-card">
    <div className="portal-card-heading"><KeyRound size={20}/><h2>全平台默认 API Key</h2></div>
    <p className="portal-help">密钥由服务器加密保存；仅 Super Admin 可写入。工作区有自己的 API Key 时优先使用工作区密钥。</p>
    <label className="field"><span>默认密钥（仅输入新值）</span><div className="portal-input-suffix"><input type={show?'text':'password'} value={key} maxLength={1024} autoComplete="new-password" disabled={!canEdit||!!busy}
     onChange={e=>setKey(e.target.value)} placeholder={info?.globalKeyConfigured?'已配置，输入新值以替换':'尚未配置'}/><button type="button" className="icon-btn" aria-label="显示或隐藏新密钥" onClick={()=>setShow(v=>!v)}>{show?'隐藏':'显示'}</button></div></label>
    <div className="portal-btn-row"><button className="btn btn-primary" disabled={!canEdit||!!busy||loading||!key.trim()} onClick={()=>void saveKey()}><Save size={15}/>保存密钥</button></div>
    <p className="portal-help">不显示现有密钥，也不会把密钥写入浏览器 Local Storage、源码或审计记录。</p>
   </section>
   <section className="panel portal-card">
    <div className="portal-card-heading"><Activity size={20}/><h2>连接诊断 · Read-only</h2></div>
    <p className="portal-help">测试时调用服务器实际的 Pricing GET 和 Public Settings GET，使用已保存的路径与鉴权方式。不创建视频任务、不触发收费。</p>
    {info?.mock&&<div className="notice"><ShieldAlert size={16}/>MOCK_VIDEO_PROVIDER=true；真实测试不可执行。必须在 Vercel 改成 LIVE 才能发起真实请求。</div>}
    {info?.baseUrl.startsWith('http://')&&!info.mock&&<div className="notice danger"><ShieldAlert size={16}/>当前基础地址使用 HTTP。除非服务器明确允许，否则不会发送任何 API 密钥。</div>}
    <div className="portal-btn-row"><button className="btn btn-primary" disabled={!!busy||loading||!info||dirty||baseUrl!==info.baseUrl||info.mock||!info.globalKeyConfigured} onClick={()=>void test()}><Activity size={16}/>{busy==='test'?'测试中…':'测试实际 API 连接'}</button></div>
    {testResult&&<div className={testResult.ok?'notice success':'notice danger'} role="status"><b>{testResult.ok?'PASS':'FAIL'} · {testResult.time}</b><p>{testResult.message}</p></div>}
   </section>
  </div>
 </>;
}

