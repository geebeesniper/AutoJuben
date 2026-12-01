import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ProjectService} from './project.service.js';
import type {ProjectReader,ProjectWriter,ProjectRow} from '../models/project.model.js';
const user={id:'u1',name:'User',email:'user@example.invalid'};
const row:ProjectRow={id:'p1',org_id:'org-a',name:'Title',description:'',created_at:new Date(0)};
function setup(role='owner'){
 const calls:string[]=[];
 const repository:ProjectReader & ProjectWriter={
  async listProjects(org){calls.push('list:'+org);return [row];},
  async insertProject(org,name){calls.push('insert:'+org+':'+name);return {...row,name};},
  async modifyProject(org,id,name){calls.push('update:'+org+':'+id);return id===row.id?{...row,name}:undefined;},
  async removeProject(org,id){calls.push('remove:'+org+':'+id);return id===row.id;}
 };
 const service=new ProjectService(repository,async (u,org,roles)=>{
  if(!u||org!=='org-a'||(roles&&!roles.includes(role)))throw Error('denied');
  return role;
 },{async appendAudit(org,uid,action){calls.push('audit:'+org+':'+uid+':'+action);}});
 return {service,calls};
}
test('project creation trims name, preserves tenant and audits once',async()=>{
 const {service,calls}=setup();const created=await service.create(user,'org-a','  Title  ','');
 assert.equal(created.name,'Title');assert.deepEqual(calls,['insert:org-a:Title','audit:org-a:u1:project.created']);
});
test('cross-tenant and viewer writes fail before persistence',async()=>{
 const {service,calls}=setup('viewer');
 await assert.rejects(service.list(user,'org-b'),/denied/);
 await assert.rejects(service.create(user,'org-a','Title',''),/denied/);
 await assert.rejects(service.remove(user,'org-a','p1'),/denied/);
 assert.deepEqual(calls,[]);
});
test('invalid name and missing project do not audit successful mutations',async()=>{
 const {service,calls}=setup();
 await assert.rejects(service.create(user,'org-a','  ',''));
 await assert.rejects(service.update(user,'org-a','missing','Title',''));
 assert.deepEqual(calls,['update:org-a:missing']);
});
test('editor can read and update but not delete; audit occurs only on successful update',async()=>{
 const {service,calls}=setup('editor');assert.equal((await service.list(user,'org-a'))[0].id,'p1');
 await service.update(user,'org-a','p1','Changed','');await assert.rejects(service.remove(user,'org-a','p1'),/denied/);
 assert.deepEqual(calls,['list:org-a','update:org-a:p1','audit:org-a:u1:project.updated']);
});
