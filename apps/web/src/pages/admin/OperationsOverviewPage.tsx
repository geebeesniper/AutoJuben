import {useEffect,useState} from 'react';
import {AlertTriangle} from 'lucide-react';
import {gql} from '../../lib/api';
import {useI18n} from '../../i18n';
import {TrendDateFilter,TrendLineCharts,useTrendDates,type TrendBucket,type Metric} from '../../components/OperationsTrends';
import {Head} from './shared';
export function OperationsOverviewPage({onNavigate}:{onNavigate?:(screen:string)=>void}){
 const {t}=useI18n(),dates=useTrendDates();
 const [rows,setRows]=useState<TrendBucket[]>([]),[canRevenue,setCanRevenue]=useState(false),[hasPresence,setHasPresence]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{
  let active=true;
  async function load(){
   if(!active||document.visibilityState!=='visible')return;
   setBusy(true);
   try{
    const result=await gql<{adminOverview:{canRevenue:boolean;hasPresence:boolean;buckets:TrendBucket[]}}>(
     'query($from:String!,$to:String!,$timezone:String!,$unit:String!){adminOverview(from:$from,to:$to,timezone:$timezone,unit:$unit){canRevenue hasPresence buckets{key revenueCents alerts errors online peak}}}',
     {from:dates.range.from,to:dates.range.to,timezone:dates.range.timezone,unit:dates.range.unit}
    );
    if(active){setRows(result.adminOverview.buckets);setCanRevenue(result.adminOverview.canRevenue);setHasPresence(result.adminOverview.hasPresence);setError('');}
   }catch(e){if(active){setRows([]);setError(e instanceof Error?e.message:t('opsUnavailable'));}}
   finally{if(active)setBusy(false);}
  }
  void load();
  const interval=window.setInterval(()=>void load(),120000);
  return ()=>{active=false;window.clearInterval(interval);};
 },[dates.range.from,dates.range.to,dates.range.timezone,dates.range.unit,dates.refreshTick]);
 function detail(metric:Metric){
  if(!onNavigate)return;
  onNavigate(metric==='revenue'?'adminLedger':'adminInvestigations');
 }
 return <>
  <Head tag="PLATFORM / OPERATIONS" title={t('adminCommandCenter')} body={t('adminOverviewDesc')}/>
  <TrendDateFilter dates={dates} onRefresh={dates.refresh} busy={busy}/>
  <p className="ops-overview-note">{t('opsActual')}</p>
  {error&&<div className="notice danger" role="alert"><AlertTriangle size={16}/>{error}</div>}
  <TrendLineCharts range={dates.range} rows={rows} source="live" loading={busy} error={error}
    canRevenue={canRevenue} hasPresence={hasPresence} onOpen={onNavigate?detail:undefined}/>
 </>;
}
