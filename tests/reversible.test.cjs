'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const K=require('../dist/reversible-core.js');
const near=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol,[a,b,tol].join(', '));
function integrate(h,t,extra){
  let X=[.5,.5+extra,0];
  const steps=Math.ceil(t/.003), dt=t/steps;
  const d=([a,b])=>[-h.k*a+h.k*b-(h.model===1?h.q*a:0),h.k*a-h.k*b-(h.model===0?h.q*b:0),h.q*(h.model===0?b:a)];
  const plus=(x,s,g)=>x.map((a,i)=>a+s*g[i]);
  for(let i=0;i<steps;i++){
    const p=d(X),q=d(plus(X,dt/2,p)),r=d(plus(X,dt/2,q)),s=d(plus(X,dt,r));
    X=X.map((a,i)=>a+dt*(p[i]+2*q[i]+2*r[i]+s[i])/6);
  }
  near(X.reduce((a,b)=>a+b,0),1+extra);
  return X[2];
}
test('closed-form paired readings match an independent ODE integration',()=>{
  for(const h of K.cases)for(const t of K.times){
    const c=integrate(h,t,0), spiked=integrate(h,t,K.dose);
    near(K.control(h,t),c,5e-9);
    near(K.expected(h,t),spiked-c,5e-9);
  }
});
test('mirrored controls, different initial slopes, indistinguishable endpoints',()=>{
  const eps=1e-6;
  for(let i=0;i<3;i++){
    const a=K.cases[i],b=K.cases[i+3];
    near(K.expected(a,eps)/eps,K.dose*a.q,1e-6);
    near(K.expected(b,eps)/eps,0,1e-6);
    for(const t of K.times)near(K.control(a,t),K.control(b,t));
    for(const h of [a,b])near(K.expected(h,300),K.dose);
    const gap=t=>K.expected(a,t)-K.expected(b,t);
    assert.ok(gap(1.2)>gap(.08)&&gap(1.2)>gap(28));
  }
});
test('evidence depends on timing, and replicate likelihood uses the same rate case',()=>{
  const a=K.cases[1],b=K.cases[4];
  for(const h of [a,b]){
    const means=t=>({t,delta:K.expected(h,t)});
    assert.equal(K.infer([means(28)]).support,2);
    assert.equal(K.infer([means(1.2),means(1.2)]).support,h.model);
  }
  const rows=[{t:.35,delta:.080},{t:1.2,delta:.13}];
  const sum=model=>K.cases.filter(h=>h.model===model).map(h=>rows.reduce((p,r)=>p*Math.exp(-.5*((r.delta-K.expected(h,r.t))/K.pairSD)**2),1)).reduce((a,b)=>a+b,0);
  near(K.infer(rows).p,sum(0)/(sum(0)+sum(1)));
  assert.equal(K.infer([]).p,.5);
});
test('worked prediction breaks a 0.400 pulse into remaining A, B and formed C',()=>{
  for(const h of [...K.cases,{model:0,k:.50,q:1},{model:1,k:.50,q:1}]){
    const start=K.pulseBalance(h,0);
    near(start.a,0); near(start.b,K.dose); near(start.c,0);
    const eps=.000001, delta=K.pulseBalance(h,eps);
    near(delta.a/eps,K.dose*h.k,1e-6);
    for(const t of [.10,.75,2.5,40]){
      const v=K.pulseBalance(h,t);
      near(v.c,K.expected(h,t));
      near(v.a+v.b+v.c,K.dose);
      assert.ok(v.a>=0&&v.b>=0&&v.c>=0);
    }
  }
  const values=[0,1].map(model=>K.pulseBalance({k:.50,q:1,model},.75));
  assert.ok(values[0].c>values[1].c);
});
