import {useCallback,useEffect,useRef,useState} from 'react';
import {authRequest,gql,getWork,type AppData,type Org,type User} from '../lib/api';
import {RequestEpoch} from './request-epoch';

type Capabilities={platformAdmin:boolean;adminCapabilities:string[]};
const denied:Capabilities={platformAdmin:false,adminCapabilities:[]};
export function useSession(){
 const [user,setUser]=useState<User|null>(null);
 const [orgs,setOrgs]=useState<Org[]>([]);
 const [orgId,setOrgId]=useState('');
 const [booting,setBooting]=useState(true);
 const [capability,setCapability]=useState<{userId:string;value:Capabilities}|null>(null);
 const sessionEpoch=useRef(new RequestEpoch());
 const identity=useRef('');
 const onAuth=useCallback((u:User,list:Org[])=>{
  sessionEpoch.current.invalidate();identity.current=u.id;
  setCapability(null);setUser(u);setOrgs(list);setOrgId(list[0]?.id??'');setBooting(false);
 },[]);
 useEffect(()=>{
  const epoch=sessionEpoch.current,token=epoch.begin();
  void authRequest('me').then(r=>{
   if(!epoch.owns(token))return;
   identity.current=r.user?.id??'';setUser(r.user);setOrgs(r.organizations);setOrgId(r.organizations[0]?.id??'');
  }).catch(()=>{}).finally(()=>{if(epoch.owns(token))setBooting(false);});
  return ()=>epoch.invalidate();
 },[]);
 useEffect(()=>{
  if(!user?.id)return;
  const userId=user.id;let active=true;
  setCapability(null);
  void gql<{viewerCapabilities:Capabilities}>('query{viewerCapabilities{platformAdmin adminCapabilities}}')
   .then(r=>{if(active&&identity.current===userId)setCapability({userId,value:r.viewerCapabilities});})
   .catch(()=>{if(active&&identity.current===userId)setCapability({userId,value:denied});});
  const ping=()=>{if(active&&identity.current===userId&&document.visibilityState==='visible')void gql('mutation{recordMyPresence}').catch(()=>{});};
  ping();const interval=window.setInterval(ping,60000);
  document.addEventListener('visibilitychange',ping);
  return ()=>{active=false;window.clearInterval(interval);document.removeEventListener('visibilitychange',ping);};
 },[user?.id]);
 async function logout(){
  await authRequest('logout',{});
  sessionEpoch.current.invalidate();identity.current='';
  setUser(null);setOrgs([]);setOrgId('');setCapability(null);
 }
 async function addOrg(name:string){
  const id=identity.current;if(!id)return false;
  const r=await gql<{createOrganization:Org}>(`mutation($name:String!){createOrganization(name:$name){id name slug role createdAt}}`,{name});
  if(identity.current!==id)return false;
  setOrgs(prev=>[...prev,r.createOrganization]);setOrgId(r.createOrganization.id);return true;
 }
 const access=user&&capability?.userId===user.id?capability.value:denied;
 return {user,setUser,orgs,orgId,setOrgId,booting,...access,onAuth,logout,addOrg};
}
export function usePlatformHealth(){
 const [demo,setDemo]=useState<boolean|null>(null);
 const [databaseStatus,setDatabaseStatus]=useState<'checking'|'connected'|'unavailable'>('checking');
 useEffect(()=>{
  const abort=new AbortController();
  void fetch('/healthz',{cache:'no-store',signal:abort.signal}).then(async r=>{
   if(!r.ok)throw Error('Health check failed');const status=await r.json();
   if(status.ok!==true)throw Error('Database unavailable');
   if(!abort.signal.aborted){setDemo(status.mode==='demo');setDatabaseStatus('connected');}
  }).catch(()=>{if(!abort.signal.aborted)setDatabaseStatus('unavailable');});
  return ()=>abort.abort();
 },[]);
 return {demo,databaseStatus};
}
type WorkspaceState={key:string;data:AppData|null;loading:boolean;error:string};
export function useWorkspaceData(userId:string,orgId:string){
 const key=userId&&orgId?userId+':'+orgId:'';
 const [state,setState]=useState<WorkspaceState>({key:'',data:null,loading:false,error:''});
 const epoch=useRef(new RequestEpoch());
 const activeKey=useRef('');
 const refresh=useCallback(async(silent=false)=>{
  if(!key||activeKey.current!==key)return;
  const token=epoch.current.begin();
  if(!silent)setState(prev=>({key,data:prev.key===key?prev.data:null,loading:true,error:''}));
  try{
   const fresh=await getWork(orgId);
   if(epoch.current.owns(token)&&activeKey.current===key)setState({key,data:fresh,loading:false,error:''});
  }catch(e){
   if(epoch.current.owns(token)&&activeKey.current===key)setState(prev=>({key,data:prev.key===key?prev.data:null,loading:false,error:silent&&prev.key===key?prev.error:e instanceof Error?e.message:'读取失败'}));
  }
 },[key,orgId]);
 useEffect(()=>{
  activeKey.current=key;epoch.current.invalidate();
  setState({key,data:null,loading:Boolean(key),error:''});
  if(key)void refresh();
  const timer=key?window.setInterval(()=>{if(!document.hidden)void refresh(true);},8000):undefined;
  return ()=>{if(timer!==undefined)window.clearInterval(timer);activeKey.current='';epoch.current.invalidate();};
 },[key,refresh]);
 const current=state.key===key?state:{key,data:null,loading:Boolean(key),error:''};
 return {...current,refresh};
}
