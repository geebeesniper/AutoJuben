import {FolderKanban,LayoutDashboard,ListVideo,Settings,Sparkles,Users,ServerCog,History,CreditCard,Receipt,ShoppingBag,UserRound,BookOpenCheck,LifeBuoy,UsersRound,Landmark,CloudCog,MessageSquareText,BookOpen,ScanSearch,ShieldCheck} from 'lucide-react';
export type Screen='adminOverview'|'overview'|'studio'|'projects'|'jobs'|'team'|'settings'|'launcher'|'account'|'history'|'billing'|'purchases'|'shop'|'helpCenter'|'helpDesk'|'adminUsers'|'adminOrders'|'adminPayments'|'adminApi'|'adminStaff'|'adminLedger'|'adminInvestigations'|'adminInbox';
export type Section='workspace'|'customer'|'manage'|'platform';
export const nav:{id:Screen;label:string;icon:React.ReactNode;section:Section}[]=[
  {id:'adminOverview',label:'运营总览',icon:<LayoutDashboard size={19}/>,section:'platform'},
  {id:'overview',label:'概览面板',icon:<LayoutDashboard size={19}/>,section:'workspace'},
  {id:'studio',label:'视频创作台',icon:<Sparkles size={19}/>,section:'workspace'},
  {id:'projects',label:'我的项目',icon:<FolderKanban size={19}/>,section:'workspace'},
  {id:'jobs',label:'生成任务',icon:<ListVideo size={19}/>,section:'workspace'},
  {id:'shop',label:'购买积分',icon:<ShoppingBag size={19}/>,section:'customer'},
  {id:'billing',label:'信用卡管理',icon:<CreditCard size={19}/>,section:'customer'},
  {id:'purchases',label:'购买记录',icon:<Receipt size={19}/>,section:'customer'},
  {id:'history',label:'历史活动',icon:<History size={19}/>,section:'customer'},
  {id:'account',label:'我的账户',icon:<UserRound size={19}/>,section:'customer'},
  {id:'helpCenter',label:'帮助中心',icon:<BookOpenCheck size={19}/>,section:'customer'},
  {id:'helpDesk',label:'联系客服',icon:<LifeBuoy size={19}/>,section:'customer'},
  {id:'launcher',label:'运行与部署',icon:<ServerCog size={19}/>,section:'manage'},
  {id:'team',label:'团队成员',icon:<Users size={19}/>,section:'manage'},
  {id:'settings',label:'工作区 API',icon:<Settings size={19}/>,section:'manage'},
  {id:'adminUsers',label:'用户管理',icon:<UsersRound size={19}/>,section:'platform'},
  {id:'adminStaff',label:'管理员团队',icon:<ShieldCheck size={19}/>,section:'platform'},
  {id:'adminLedger',label:'账目流水',icon:<BookOpen size={19}/>,section:'platform'},
  {id:'adminInvestigations',label:'大数据排查',icon:<ScanSearch size={19}/>,section:'platform'},
  {id:'adminInbox',label:'消息中心',icon:<MessageSquareText size={19}/>,section:'platform'},
  {id:'adminOrders',label:'交易记录',icon:<Receipt size={19}/>,section:'platform'},
  {id:'adminPayments',label:'支付网关',icon:<Landmark size={19}/>,section:'platform'},
  {id:'adminApi',label:'平台 API 设置',icon:<CloudCog size={19}/>,section:'platform'}
];
export const portalScreens=['account','history','billing','purchases','shop','helpCenter','helpDesk'] as const;
export const adminScreens=['adminOverview','adminUsers','adminStaff','adminLedger','adminInvestigations','adminInbox','adminOrders','adminPayments','adminApi'] as const;
export const adminScreenCapability:Partial<Record<Screen,string>>={adminOverview:'investigation',adminUsers:'users',adminStaff:'staff',adminLedger:'ledger',adminInvestigations:'investigation',adminInbox:'messaging',adminOrders:'billing',adminPayments:'billing',adminApi:'operations'};
export function initialPage():Screen {const tab=new URLSearchParams(window.location.search).get('tab') as Screen;
 return nav.some(x=>x.id===tab)?tab:window.location.pathname==='/admin'?'adminOverview':'overview';}
