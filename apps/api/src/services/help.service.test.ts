import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HelpDeskService} from './portal.service.js';
import type {HelpReader,HelpWriter} from '../models/help.model.js';
const user={id:'customer-a',name:'Customer',email:'a@example.invalid'};
const threadId='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
function setup(){
 const calls:string[]=[];
 const repository:HelpReader & HelpWriter={
  async publishedHelpArticles(category,search,locale){calls.push('articles:'+category+':'+search+':'+locale);return [];},
  async myHelpThreads(id){calls.push('threads:'+id);return [];},
  async myHelpMessages(id,thread){calls.push('messages:'+id+':'+thread);return null;},
  async openHelpTicket(id,category,subject,content){calls.push(['open',id,category,subject,content].join(':'));return threadId;},
  async replyHelpTicket(id,thread,content){calls.push(['reply',id,thread,content].join(':'));return false;}
 };
 return {service:new HelpDeskService(repository),calls};
}
test('Help Desk binds queries and writes to the authenticated customer',async()=>{
 const {service,calls}=setup();await service.myHelpThreads(null,{category:'',status:'',limit:20},{user});
 await service.openHelpTicket(null,{category:'technical',subject:'  Bug report  ',content:'  Details  '},{user});
 assert.deepEqual(calls,['threads:customer-a','open:customer-a:technical:Bug report:Details']);
});
test('Help Desk rejects unauthenticated and unauthorized requests',async()=>{
 const {service,calls}=setup();
 await assert.rejects(service.myHelpThreads(null,{category:'',status:'',limit:20},{user:null}));
 await assert.rejects(service.myHelpMessages(null,{threadId,limit:10},{user}));
 await assert.rejects(service.replyHelpTicket(null,{threadId,content:'Reply'},{user}));
 assert.deepEqual(calls,['messages:customer-a:'+threadId,'reply:customer-a:'+threadId+':Reply']);
});
test('Help Center rejects arbitrary language and accepts whitelisted locale',async()=>{
 const {service,calls}=setup();await assert.rejects(service.helpArticles(null,{category:'',search:'',locale:'bad',limit:20},{user:null}));
 await service.helpArticles(null,{category:'api',search:' test ',locale:'en',limit:20},{user:null});
 assert.deepEqual(calls,['articles:api:test:en']);
});
