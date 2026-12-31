import test from 'node:test';
import assert from 'node:assert/strict';
import {publicSnapshot,PROTOCOL} from '../protocol.js';

const snapshot=job=>publicSnapshot({protocol:PROTOCOL,jobs:[{id:'a',title:'Game',...job}]}).jobs[0];

test('a failed download says why, without links or console folders',()=>{
  const job=snapshot({state:'failed',error:'fs.mkdir /data/downloads/files: Permission denied at https://host.example/f/secret?token=1'});
  assert.equal(job.error,'fs.mkdir a console folder: Permission denied at the link');
});

test('a failed capture says why',()=>{
  assert.equal(snapshot({state:'awaiting-browser',captureState:'failed',captureError:'Expired.'}).captureError,'Expired.');
});

test('a running download carries no old reason',()=>{
  const job=snapshot({state:'downloading',error:'Old.',captureError:'Old.'});
  assert.equal('error' in job,false);assert.equal('captureError' in job,false);
});

test('dispatcher forwards redacted queue errors to paired clients',async()=>{
  const {createDispatcher}=await import('../service/dispatcher.js');
  const dispatcher=createDispatcher({queue:{snapshot:()=>[
    {id:'one',title:'Fixture',state:'failed',error:'HTTP 503 https://example.test/secret?token=x'},
    {id:'two',title:'Fixture',state:'awaiting-browser',captureState:'failed',captureError:'HTTP 403 /data/private'}
  ]},listGames:()=>[],getGame:()=>null,storageRoots:()=>[],freeBytes:()=>0,
    driveName:()=>'',version:'test',journal:new Map(),diagnostics:{emit(){},error(){}}});
  const jobs=dispatcher.snapshot().jobs;
  assert.equal(jobs[0].error,'HTTP 503 the link');
  assert.equal(jobs[1].captureError,'HTTP 403 a console folder');
});
