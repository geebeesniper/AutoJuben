import {lazy,Suspense,useState} from 'react';
import {Activity,CheckCircle2,ChevronDown,Clapperboard,Cloud,LogOut,Menu,Plus,RefreshCw,X,Clock3,CircleAlert} from 'lucide-react';
import {AuthPage} from './pages/Auth';
import {LanguageProvider,LanguageSelect,useI18n} from './i18n';
import {DashboardPage} from './pages/Dashboard';
import {JobTable} from './components/JobTable';
import {JobDetails} from './components/JobDetails';
import {nav,portalScreens,adminScreens,adminScreenCapability,initialPage,type Screen,type Section} from './app/navigation';
import {useSession,usePlatformHealth,useWorkspaceData} from './app/session';
import type {Org,User,VideoJob} from './lib/api';
import './pages/portal.css';
const Studio=lazy(()=>import('./pages/Studio').then(m=>({default:m.Studio})));
const ProjectsPage=lazy(()=>import('./pages/Projects').then(m=>({default:m.ProjectsPage})));
const TeamPage=lazy(()=>import('./pages/Team').then(m=>({default:m.TeamPage})));
const SettingsPage=lazy(()=>import('./pages/Settings').then(m=>({default:m.SettingsPage})));
const LauncherPage=lazy(()=>import('./pages/Launcher').then(m=>({default:m.LauncherPage})));
const PortalPage=lazy(()=>import('./pages/Portal').then(m=>({default:m.PortalPage})));
const AdminPage=lazy(()=>import('./pages/Admin').then(m=>({default:m.AdminPage})));
function MainApp() {
  const {t}=useI18n();
  const {user,setUser,orgs,orgId,setOrgId,booting,platformAdmin,adminCapabilities,onAuth,logout,addOrg}=useSession();
  const [page,setPage]=useState<Screen>(initialPage);
  const [toast,setToast]=useState<{text:string;ok:boolean}|null>(null);
  const [openJob,setOpenJob]=useState<VideoJob|null>(null);
  const [mobile,setMobile]=useState(false);
  const {demo,databaseStatus}=usePlatformHealth();
  const {data,loading,error,refresh}=useWorkspaceData(user?.id??'',orgId);
  const org=orgs.find(o=>o.id===orgId)??orgs[0]??null;
  const notify=(text:string,ok=false)=>setToast({text,ok});
  function handleAuth(u:User,list:Org[]){onAuth(u,list);setPage(initialPage());}
  async function handleLogout(){setOpenJob(null);setToast(null);try{await logout();}catch(e){notify(e instanceof Error?e.message:'注销请求失败');}}
  async function handleAddOrg(){const name=window.prompt('请输入新工作区名称：');if(!name?.trim())return;try{if(await addOrg(name.trim())){setOpenJob(null);setPage('overview');notify('工作区已建立',true);}}catch(e){notify(e instanceof Error?e.message:'创建工作区失败');}}
  function navigate(p:string){setPage(p as Screen);setMobile(false);window.history.replaceState({},'',`${adminScreens.includes(p as typeof adminScreens[number])?'/admin':'/app'}?tab=${p}`);window.scrollTo({top:0,behavior:'smooth'});}
  if(booting)return <div className="boot-screen"><span className="logo-mark"><Clapperboard size={26}/></span><p>AutoJuben Cloud · {t('loading')}</p></div>;
  if(!user||new URLSearchParams(window.location.search).get('auth')==='reset'||window.location.hash.includes('type=recovery'))return <AuthPage onAuth={handleAuth}/>;
  return <div className="app-shell"><aside className={`sidebar ${mobile?'show':''}`}><div className="sidebar-brand"><span className="logo-mark"><Clapperboard size={24}/></span><div><b>AUTOJUBEN</b><small>CREATIVE CLOUD</small></div><button className="mobile-close" onClick={()=>setMobile(false)}><X size={20}/></button></div>
    <div className="workspace-picker"><span>{t('currentWorkspace')}</span><div className="workspace-picker-row"><div className="workspace-square">{org?.name?.slice(0,1).toUpperCase()??'A'}</div><select value={org?.id??''} onChange={e=>{setOpenJob(null);setOrgId(e.target.value);}} aria-label="切换工作区">{orgs.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select><ChevronDown size={14}/></div></div>
    <div className="nav-scroll">{(['workspace','customer','manage','platform'] as Section[]).filter(section=>section!=='platform'||platformAdmin).map(section=><div key={section}>
        <div className="nav-label manage-label">{t(({workspace:'workspace',customer:'customerArea',manage:'management',platform:'platformArea'} as const)[section])}</div>
        {nav.filter(n=>n.section===section).filter(n=>n.section!=='manage'||['owner','admin'].includes(org?.role??'')).filter(n=>n.section!=='platform'||adminCapabilities.includes(adminScreenCapability[n.id]??'')).map(n=><button key={n.id} className={`nav-link ${page===n.id?'active':''}`} onClick={()=>navigate(n.id)}>{n.icon}<span>{t('nav_'+n.id)}</span>{page===n.id&&<span className="nav-active-dot"/>}</button>)}
      </div>)}
      <button className="nav-link create-workspace" onClick={()=>void handleAddOrg()}><Plus size={18}/><span>{t('createWorkspace')}</span></button>
    </div>
    <div className="sidebar-bottom"><div className="sidebar-info"><span className="sidebar-glow"/><Cloud size={18}/><div><b>Cloud Workspace</b><small>{databaseStatus==='connected'?'PostgreSQL connected':databaseStatus==='unavailable'?'Database unavailable':'Checking database…'}</small></div><CheckCircle2 size={16}/></div>
      <div className="sidebar-user"><div className="avatar">{user.name.slice(0,1).toUpperCase()}</div><div className="sidebar-user-details"><b>{user.name}</b><small>{org?.role??'—'}</small></div><button title={t('logout')} onClick={()=>void handleLogout()} className="icon-btn"><LogOut size={18}/></button></div></div>
  </aside>
    {mobile&&<div className="mobile-overlay" onClick={()=>setMobile(false)}/>}
    <main className="app-main"><header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-btn" onClick={()=>setMobile(true)} aria-label="打开菜单"><Menu size={22}/></button><span className="breadcrumb">Workspace</span><span className="slash">/</span><b>{t('nav_'+page)}</b></div><div className="topbar-right"><LanguageSelect compact/>{demo===true&&<span className="demo-badge"><span/> VIDEO PROVIDER MOCK</span>}<button className="icon-btn refresh-top" title="刷新工作区数据" onClick={()=>void refresh()}><RefreshCw size={18} className={loading?'spin':''}/></button><span className="topbar-divider"/><div className="avatar top-avatar">{user.name.slice(0,1).toUpperCase()}</div></div></header>
    <div className="page-content"><Suspense fallback={<div className="loading-panel"><Activity size={30} className="spin"/></div>}>{error&&<div className="notice danger"><CircleAlert size={17}/><span>{error}</span><button onClick={()=>void refresh()}>重试</button></div>}
      {org&&(data||portalScreens.some(x=>x===page)||adminScreens.some(x=>x===page))?<>
        {data&&page==='overview'&&<DashboardPage org={org} data={data} onNavigate={navigate} onSelect={setOpenJob}/>}
        {data&&page==='studio'&&<Studio org={org} projects={data.projects} onNotify={notify} onCreated={j=>{notify('视频任务创建成功，后台正在处理',true);void refresh();setOpenJob(j);}}/>}
        {data&&page==='projects'&&<ProjectsPage org={org} projects={data.projects} onNotify={notify} onChanged={()=>void refresh()} onGoStudio={()=>navigate('studio')}/>}
        {data&&page==='jobs'&&<><div className="page-heading"><div><div className="section-kicker">GENERATION QUEUE</div><h1>生成任务</h1><p>实时查看视频制作进度、结果与异常。</p></div><button className="btn btn-primary" onClick={()=>navigate('studio')}><Plus size={16}/> 新建视频</button></div><div className="panel"><JobTable jobs={data.jobs} projects={data.projects} onSelect={setOpenJob}/></div><p className="small-note list-note"><Clock3 size={14}/> 任务列表自动更新；长时间的视频任务由 Supabase Cron 定时触发轮询，不需要一直打开此页面。</p></>}
        {data&&page==='team'&&<TeamPage org={org} members={data.members} currentUserId={user.id} onNotify={notify} onChanged={()=>void refresh()}/>}
        {page==='settings'&&<SettingsPage org={org} onNotify={notify}/>}
        {page==='launcher'&&<LauncherPage org={org} onNotify={notify}/>}
        {portalScreens.some(x=>x===page)&&<PortalPage section={page as typeof portalScreens[number]} org={org} user={user} onUpdate={setUser} onNotify={notify}/>}
        {platformAdmin&&adminScreens.some(x=>x===page)&&adminCapabilities.includes(adminScreenCapability[page]??'')&&<AdminPage section={page as typeof adminScreens[number]} user={user} onNotify={notify} onNavigate={navigate}/>}
        {adminScreens.some(x=>x===page)&&(!platformAdmin||!adminCapabilities.includes(adminScreenCapability[page]??''))&&<div className="notice danger">{t('adminPermissionDenied')}</div>}
      </>:!loading&&!error?<div className="loading-panel"><Activity size={30} className="spin"/><p>正在加载你的工作区…</p></div>:null}</Suspense></div>
    <footer className="app-footer"><span>© AutoJuben Cloud · TypeScript / GraphQL</span><span>{t('workspace')} · v0.6.5</span></footer>
    </main>{openJob&&org&&openJob.orgId===org.id&&<JobDetails j={data?.jobs.find(x=>x.id===openJob.id)??openJob} org={org} onClose={()=>setOpenJob(null)} onResolved={()=>void refresh()} onNotify={notify}/>} {toast&&<div className={`toast ${toast.ok?'toast-ok':'toast-err'}`} role="status"><span>{toast.ok?<CheckCircle2 size={17}/>:<CircleAlert size={17}/>}</span>{toast.text}<button onClick={()=>setToast(null)} aria-label="关闭提醒"><X size={15}/></button></div>}
  </div>;
}

export default function App(){
 return <LanguageProvider><MainApp/></LanguageProvider>;
}
