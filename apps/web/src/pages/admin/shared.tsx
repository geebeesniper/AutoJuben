export type Area='adminOverview'|'adminUsers'|'adminOrders'|'adminPayments'|'adminApi'|'adminStaff'|'adminLedger'|'adminInvestigations'|'adminInbox';
export type AdminUser={id:string;name:string;email:string;disabled:boolean;orgCount:number;orders:number;createdAt:string};
export type InvestigationEvent={eventType:string;eventId:string;orgId:string|null;orgName:string|null;userId:string|null;userEmail:string|null;createdAt:string;status:string;summary:string};
export type StaffMember={userId:string;name:string;email:string;role:string;active:boolean;updatedAt:string};
export type LedgerEntry={id:string;orgId:string;orgName:string;delta:number;sourceType:string;sourceId:string;createdAt:string};
export type InboxThread={id:string;subject:string;channel:'internal'|'customer';category:string;status:string;priority:string;customerId:string|null;customerEmail:string|null;assignedAdminId:string|null;assignedAdmin:string|null;createdAt:string;updatedAt:string;messageCount:number};
export type InboxMessage={id:string;threadId:string;senderId:string;senderName:string;senderEmail:string;content:string;internal:boolean;createdAt:string};
export type RoleInfo={role:string;capabilities:string[]};
export type Order={id:string;userName:string;email:string;orgId:string;orgName:string;productName:string;credits:number;amountCents:number;currency:string;status:string;refundedAmountCents:number;refundedCredits:number;stripeSessionId:string|null;createdAt:string;paidAt:string|null};
export type Product={id:string;sku:string;name:string;description:string;credits:number;amountCents:number;currency:string;active:boolean};
export type Tariff={model:string;resolution:string;credits:number;active:boolean};
export type Gateway={paymentsEnabled:boolean;usageBillingEnabled:boolean;stripeSecretConfigured:boolean;webhookSecretConfigured:boolean;portalConfigured:boolean;stripeMode:string;webhookUrl:string};
export type ProviderRoutes={pricingPath:string;settingsPath:string;submitPath:string;taskPath:string;videoLinkPath:string;authMode:'license_key'|'bearer'};
export const defaultRoutes:ProviderRoutes={pricingPath:'/api/pricing',settingsPath:'/api/public-settings',submitPath:'/api/generate-video',taskPath:'/api/task/{task_id}',videoLinkPath:'/api/task/{task_id}/video-link',authMode:'license_key'};
export type ApiInfo={baseUrl:string;mock:boolean;globalKeyConfigured:boolean;endpointEditableInVercel:boolean;routes:ProviderRoutes};
export const money=(n:number)=>'$'+(n/100).toFixed(2);

export const validDateEnd=(s:string)=>s?new Date(Date.parse(s)+86400000).toISOString():'';
export const roles=[['operations_manager','adminOperations'],['finance_manager','adminFinance'],['support_lead','adminSupport'],['analyst','adminAnalyst'],['auditor','adminAuditor']] as const;
export function csvDownload(filename:string,headers:string[],records:(string|number|null|undefined)[][]){
 const csv=[headers,...records].map(row=>row.map(v=>{
  const value=String(v??'');
  const safe=/^[=+\-@\t\r]/.test(value)?"'"+value:value;
  return '"'+safe.replaceAll('"','""')+'"';
 }).join(',')).join('\r\n');
 const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);
}

export const Head=({tag,title,body}:{tag:string;title:string;body:string})=><div className="page-heading"><div><div className="section-kicker">{tag}</div><h1>{title}</h1><p>{body}</p></div></div>;
