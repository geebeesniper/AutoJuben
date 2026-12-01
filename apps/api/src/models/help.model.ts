export type HelpLocale='zh'|'en'|'es';
export interface HelpArticleRow {id:string;slug:string;category:string;title:string;answer:string}
export interface HelpThreadRow {id:string;subject:string;category:string;status:string;priority:string;createdAt:Date;updatedAt:Date;assignedAdminId:string|null;messageCount:number}
export interface HelpMessageRow {id:string;threadId:string;senderName:string;content:string;mine:boolean;createdAt:Date}
export interface HelpReader {
 publishedHelpArticles(category:string,search:string,locale:HelpLocale,limit:number):Promise<HelpArticleRow[]>;
 myHelpThreads(userId:string,category:string,status:string,limit:number):Promise<HelpThreadRow[]>;
 myHelpMessages(userId:string,threadId:string,limit:number):Promise<HelpMessageRow[]|null>;
}
export interface HelpWriter {
 openHelpTicket(userId:string,category:string,subject:string,content:string):Promise<string|undefined>;
 replyHelpTicket(userId:string,threadId:string,content:string):Promise<boolean>;
}
