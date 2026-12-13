'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const R=require('../dist/reversible-core.js');
global.ReversibleLab=R;
const M=require('../dist/stress-core.js');
const near=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<t,a+' ≠ '+b);
test('one-path predictions reuse level-seven kinetics and exchange pulse labels correctly',()=>{
  for(const [i,h] of M.hypotheses.entries())for(const t of [...M.times,0,300]){
    const r=R.cases[i];
    near(M.expected(h,t,'B'),R.expected(r,t));
    near(M.expected(h,t,'A'),R.expected({...r,model:1-r.model},t));
  }
});
test('hidden dual paths: analytic prediction agrees with independently integrated transition matrix',()=>{
  const truth=M.truth;
  for(const pulse of ['A','B']){
    const t=M.testT, n=20000, dt=t/n;
    let a=pulse==='A'?M.dose:0,b=pulse==='B'?M.dose:0;
    for(let i=0;i<n;i++){
      const da=truth.k*b-(truth.k+truth.a)*a, db=truth.k*a-(truth.k+truth.b)*b;
      a+=dt*da; b+=dt*db;
    }
    near(M.expected(truth,t,pulse),M.dose-a-b,2e-6);
  }
});
test('candidates can be overwhelmingly favored relatively but neither predicts held-out data',()=>{
  const reads=[M.train(.8,0),M.train(1.6,1)], validation=M.heldOut();
  assert.ok(M.fitted(reads).p>.99);
  let combinations=M.times.map(t=>[M.train(t,0)]);
  combinations=combinations.concat(combinations.flatMap(rows=>M.times.map(t=>[...rows,M.train(t,1)])));
  for(const design of combinations){
    const [a,b]=M.forecast(design);
    assert.ok(b.low>validation.mean && a.high<validation.mean);
  }
});
