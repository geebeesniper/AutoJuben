import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GeminiProvider} from '../provider/gemini.js';
import {GeminiService} from './gemini.service.js';
import type {GeminiSettings,GeminiRepository} from '../models/gemini.model.js';
const settings:GeminiSettings={enabled:true,model:'gemini-test',keyCiphertext:'cipher',systemPrompt:'Refine video prompts.',temperature:0.7,maxOutputTokens:2048,dailyLimit:100,userDailyLimit:10};
const user={id:'u',name:'Test',email:'test@example.invalid'};
test('Gemini request uses fixed HTTPS host and header secret; excludes thought text',async()=>{
 const provider=new GeminiProvider(async (url,opts)=>{
  assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/models/gemini-test:generateContent');
  assert.equal(new Headers(opts?.headers).get('x-goog-api-key'),'private-key');
  assert.equal(opts?.redirect,'error');
  return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{thought:true,text:'internal'},{text:'refined'}]}}],usageMetadata:{totalTokenCount:12}});
 });
 const r=await provider.generate(settings,'private-key','video brief');assert.equal(r.text,'refined');assert.equal(r.totalTokens,12);
});
test('Gemini errors do not expose upstream response or credentials',async()=>{
 const provider=new GeminiProvider(async()=>new Response('private-key',{status:403}));
 await assert.rejects(provider.generate(settings,'private-key','brief'),e=>e instanceof Error&&!e.message.includes('private-key'));
});
test('Gemini rejects blocked or incomplete output',async()=>{
 const provider=new GeminiProvider(async()=>Response.json({candidates:[{finishReason:'MAX_TOKENS',content:{parts:[{text:'partial'}]}}]}));
 await assert.rejects(provider.generate(settings,'private-key','brief'));
});
test('Gemini authorizes before reservation, hides key and preserves original prompt',async()=>{
 const events:string[]=[];
 const repository:GeminiRepository={read:async()=>settings,save:async()=>{},reserve:async()=>{events.push('reserve');return {id:'1',settings};},finish:async()=>{events.push('finish');},usage:async()=>({requests:0,successes:0,failures:0,tokens:0})};
 const provider={listModels:async()=>[],generate:async(_s:GeminiSettings,key:string,prompt:string)=>{assert.equal(key,'plain');assert.equal(prompt,'my video');return {text:'optimized',model:'gemini-test',inputTokens:1,outputTokens:2,totalTokens:3,latencyMs:4};}};
 const authorize=async(ctx:{user:typeof user|null})=>{if(!ctx.user)throw Error('denied');return ctx.user.id;};
 const service=new GeminiService(repository,provider,authorize,authorize,v=>v,()=> 'plain');
 await assert.rejects(service.refine({user:null},'org','my video'));assert.deepEqual(events,[]);
 const view=await service.settings({user});assert.equal('keyCiphertext' in view,false);
 const r=await service.refine({user},'org','my video');assert.equal(r.text,'optimized');assert.deepEqual(events,['reserve','finish']);
});

test('Gemini discovery paginates and filters generateContent models',async()=>{
 let calls=0;const provider=new GeminiProvider(async(url,opts)=>{calls++;assert.equal(new Headers(opts?.headers).get('x-goog-api-key'),'secret');assert.equal(opts?.redirect,'error');
 if(calls===1)return Response.json({models:[{name:'models/gemini-text',supportedGenerationMethods:['generateContent']},{name:'models/gemini-embed',supportedGenerationMethods:['embedContent']}],nextPageToken:'next'});
 assert.equal(new URL(String(url)).searchParams.get('pageToken'),'next');return Response.json({models:[{name:'models/gemini-second',supportedGenerationMethods:['generateContent']}]});});
 assert.deepEqual((await provider.listModels('secret')).map(m=>m.id),['gemini-text','gemini-second']);assert.equal(calls,2);
});
