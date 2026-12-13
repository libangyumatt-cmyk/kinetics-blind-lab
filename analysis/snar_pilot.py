import numpy as np,pandas as pd
from scipy.integrate import solve_ivp
from scipy.optimize import least_squares
import json
from pathlib import Path
def data(w,s):
 d=pd.read_excel('data/'+w+'.xlsx',sheet_name='Addition '+str(s)).dropna()
 assert list(d.columns)==['Time (min)','ArOPh','Product','Amine','Phenol']
 t,a,p,b,h=d.to_numpy(float).T
 assert np.all(np.diff(t)>0)
 return (t-t[0], a,p,b,h)
def predict(run,param):
 t,a,p,b,h=run
 def f(_,y):
  a_now=max(a[0]-y[0],0)
  b_now=max(b[0]-y[0],0)
  bscale=b_now/100
  return [a_now*bscale*(param[0]+(param[1]*bscale if len(param)==2 else 0))]
 res=solve_ivp(f,(0,t[-1]),[0.],t_eval=t,rtol=1e-8,atol=1e-10)
 assert res.success
 return a[0]-res.y[0]
runs=[data('C1_E1',s) for s in (1,2,3,4)]
fit=[least_squares(lambda p:np.concatenate([(predict(x,p)-x[1])[1:]/np.sqrt(len(x[0])-1) for x in runs[:2]]), [0.01]*i,bounds=(0,np.inf),ftol=1e-11,gtol=1e-11,xtol=1e-11).x for i in (1,2)]
out=[]
for i,x in enumerate(runs,1):
 t,a,p,b,h=x
 preds=[predict(x,k) for k in fit]
 rmse=[np.mean((y[1:]-a[1:])**2)**.5 for y in preds]
 s={'stage':i,'n':len(t)-1,'time0_min':float(t[0]),'start_mM':{'aroph':float(a[0]),'amine':float(b[0]),'phenol':float(h[0])},'rmse_mM':rmse,'last':[float(t[-1]),float(a[-1]),*[float(y[-1]) for y in preds]]}
 ii=np.unique(np.rint(np.linspace(0,len(t)-1,41)).astype(int))
 s['points']=[[round(float(z),4) for z in xyz] for xyz in zip(t[ii],a[ii],preds[0][ii],preds[1][ii])]
 print({k:v for k,v in s.items() if k!='points'})
 out.append(s)
print(fit)
Path('pilot.json').write_text(json.dumps({'source':'Dalland et al. 2026, DOI 10.1039/D6RE00214E, C1_E1.xlsx','fit_stages':[1,2],'held_out_stages':[3,4],'params':[k.tolist() for k in fit],'stages':out},ensure_ascii=False,indent=2))
