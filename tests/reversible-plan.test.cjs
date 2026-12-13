'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const P=require('../dist/reversible-plan.js');
const K=require('../dist/reversible-core.js');
test('plan locks pre-sample decisions without touching the inference engine',()=>{
  const p=P.lock(K.times,{first:1.2,second:.08,low:.06,high:.28,note:'  Try earlier if needed.  '});
  assert.ok(Object.isFrozen(p));
  assert.equal(p.note,'Try earlier if needed.');
  assert.equal(P.inside(p,.06),true);
  assert.equal(P.inside(p,.29),false);
  const r=K.sample({h:K.cases[0],noise:()=>0},p.first);
  assert.equal(P.timing(p,[r]),'stopped');
  assert.equal(P.timing(p,[r,{t:p.second}]),'kept');
  assert.equal(P.timing(p,[r,{t:3.8}]),'changed');
});
test('plans can repeat a time and reject unavailable times or invalid forecasts',()=>{
  const request={first:.35,second:.35,low:0,high:.4};
  assert.deepEqual(P.lock(K.times,request),{...request,note:''});
  assert.throws(()=>P.lock(K.times,{...request,first:0}),RangeError);
  assert.throws(()=>P.lock(K.times,{...request,low:.5}),RangeError);
  assert.throws(()=>P.lock(K.times,{...request,high:Infinity}),RangeError);
  assert.equal(P.bandPosition(-2),0);
  assert.equal(P.bandPosition(2),100);
});
