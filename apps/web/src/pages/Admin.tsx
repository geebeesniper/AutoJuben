import type { User } from '../lib/api';
import { ApiMetricsPanel } from '../components/ApiMetricsPanel';
import type { Area } from './admin/shared';
import {OperationsOverviewPage} from './admin/OperationsOverviewPage';
import {AdminUsers} from './admin/AdminUsers';
import {AdminOrders} from './admin/AdminOrders';
import {GatewayPage} from './admin/GatewayPage';
import {ApiPage} from './admin/ApiPage';
import {StaffPage} from './admin/StaffPage';
import {LedgerPage} from './admin/LedgerPage';
import {InvestigationsPage} from './admin/InvestigationsPage';
import {InboxPage} from './admin/InboxPage';
export function AdminPage({section,user,onNotify,onNavigate}:{section:Area;user:User;onNotify:(m:string,ok?:boolean)=>void;onNavigate?:(screen:string)=>void}){
 if(section==='adminOverview')return <OperationsOverviewPage onNavigate={onNavigate}/>;
 if(section==='adminUsers')return <AdminUsers current={user} onNotify={onNotify}/>;
 if(section==='adminStaff')return <StaffPage onNotify={onNotify}/>;
 if(section==='adminLedger')return <LedgerPage onNotify={onNotify}/>;
 if(section==='adminInvestigations')return <InvestigationsPage onNotify={onNotify}/>;
 if(section==='adminInbox')return <InboxPage onNotify={onNotify}/>;
 if(section==='adminOrders')return <AdminOrders onNotify={onNotify}/>;
 if(section==='adminPayments')return <GatewayPage onNotify={onNotify}/>;
 return <><ApiPage onNotify={onNotify}/><ApiMetricsPanel/></>;
}
