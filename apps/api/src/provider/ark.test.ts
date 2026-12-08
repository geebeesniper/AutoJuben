import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArkVideoProvider,arkPayload,ARK_ORIGIN,ARK_TASKS} from './ark.js';
import {ProviderError} from '../models/video-provider.model.js';
const input={model:'doubao-seedance-2-0-260128',prompt:'a cat walking',duration:5,ratio:'16:9',resolution:'720p',image_urls:['https://example.invalid/a.png'],audio_urls:['https://example.invalid/a.mp3'],video_urls:[]};
test('Ark official multimodal request',()=>{
 const p=arkPayload(input);assert.deepEqual(p.content,[{type:'text',text:input.prompt},{type:'image_url',image_url:{url:input.image_urls[0]},role:'reference_image'},{type:'audio_url',audio_url:{url:input.audio_urls[0]},role:'reference_audio'}]);assert.equal('client_task_id' in p,false);
 assert.throws(()=>arkPayload({...input,resolution:'4k'}));assert.throws(()=>arkPayload({...input,image_urls:[]}));assert.throws(()=>arkPayload({...input,video_urls:['https://example.invalid/a.mp4']}));
});
test('Ark list test never submits; submit and poll map official response',async()=>{
 const seen:string[]=[];
 const provider=new ArkVideoProvider(async(url,opts)=>{
  seen.push(String(opts?.method)+' '+String(url));assert.equal(new Headers(opts?.headers).get('Authorization'),'Bearer private-key');assert.equal(opts?.redirect,'error');
  if(String(url).includes('?'))return Response.json({items:[],total:0});
  if(opts?.method==='POST'){assert.equal(JSON.parse(String(opts.body)).model,input.model);return Response.json({id:'cgt-123-abc'});}
  return Response.json({id:'cgt-123-abc',status:'succeeded',content:{video_url:'https://example.invalid/video.mp4'}});
 });
 assert.equal((await provider.test('private-key')).ok,true);
 const s=await provider.submit(input,'private-key');assert.equal(s.taskId,'cgt-123-abc');
 const p=await provider.poll(s.taskId,'private-key');assert.equal(p.status,'success');assert.equal(p.progress,100);
 assert.deepEqual(seen,['GET '+ARK_ORIGIN+ARK_TASKS+'?page_num=1&page_size=1','POST '+ARK_ORIGIN+ARK_TASKS,'GET '+ARK_ORIGIN+ARK_TASKS+'/cgt-123-abc']);
});
test('Ark terminal states and ambiguous submissions preserve worker semantics',async()=>{
 for(const status of ['failed','expired','cancelled']){const p=new ArkVideoProvider(async()=>Response.json({status}));assert.equal((await p.poll('cgt-123','secret')).status,'failed');}
 const p=new ArkVideoProvider(async()=>new Response('private-key',{status:503}));await assert.rejects(p.submit(input,'private-key'),e=>e instanceof ProviderError&&e.ambiguous&&!e.message.includes('private-key'));
 const missing=new ArkVideoProvider(async()=>Response.json({status:'succeeded'}));await assert.rejects(missing.poll('cgt-123','key'));
});
