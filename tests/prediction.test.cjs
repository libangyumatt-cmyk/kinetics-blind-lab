'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const L=require('../dist/prediction-core.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,a+' ≠ '+b);
test('each supported half-life halves A and conserves A+B',()=>{
  for(const half of L.halfTimes){
    const k=L.toRate(half);
    near(L.split(k,0,half).a,.5);
    for(const t of L.sampleTimes){
      const {a,b,d}=L.split(k,0,t);
      near(a+b+d,1); near(d,0);
    }
  }
});
test('working exercise represents equal A curves and unequal B products',()=>{
  const [I,II]=L.answer();
  near(I.a,Math.exp(-1.2)); near(I.a,II.a);
  near(I.used+I.a,1);
  near(I.b/I.used,.75); near(II.b/II.used,.25);
  near(I.b+I.d,I.used); near(II.b+II.d,II.used);
  assert.equal(I.b.toFixed(3),'0.524');
  assert.equal(II.b.toFixed(3),'0.175');
});
