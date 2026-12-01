import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RequestEpoch} from '../src/app/request-epoch.ts';
test('a newer workspace request owns the result instead of an older request',()=>{
 const epoch=new RequestEpoch(),old=epoch.begin(),latest=epoch.begin();
 assert.equal(epoch.owns(old),false);assert.equal(epoch.owns(latest),true);
});
test('logout or workspace change invalidates in-flight responses',()=>{
 const epoch=new RequestEpoch(),pending=epoch.begin();
 epoch.invalidate();assert.equal(epoch.owns(pending),false);
 const next=epoch.begin();assert.equal(epoch.owns(next),true);
});
