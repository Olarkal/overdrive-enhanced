import assert from 'node:assert/strict';
import test from 'node:test';
import {sourceStatusError} from './source-status.js';
import {describeVikingCapture} from './viking-capture.js';

test('status messages expose the response status without leaking URL tokens',()=>{
  for(const status of [401,403,404,410,429,503]){
    const error=sourceStatusError({status,url:'https://example.test/private?token=secret'});
    assert.match(error.message,new RegExp('HTTP '+status));
    assert.ok(!error.message.includes('secret'));
  }
});

test('Vikingfile overload pages without metadata report the real problem',async()=>{
  const release={url:'https://vikingfile.com/f/Ab01234567'};
  await assert.rejects(describeVikingCapture({request:async()=>({ok:true,status:200,
    text:async()=>'<main>Error: server overloaded</main>'})},release),/server overload/);
  const data=await describeVikingCapture({request:async()=>({ok:true,status:200,
    text:async()=>'<div hidden>server overloaded</div><span id="filename">fixture.zip</span><span id="size">4 MB</span>'})},release);
  assert.equal(data.filename,'fixture.zip');
});
