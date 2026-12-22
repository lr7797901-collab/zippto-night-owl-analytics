import pandas as pd, numpy as np, json
from pathlib import Path
x=pd.read_parquet('results/explore.parquet')
out={}
for bi,scope in enumerate([x,x[x.hour<4],x[x.hour>=4],x[x.hour.between(4,5)],x[x.hour.between(6,21)],x[x.hour>=22]]):
 for mask in range(8):
    keys=[k for i,k in enumerate(['city','week','arm']) if mask&(1<<i)]
    for key,g in (scope.groupby(keys) if keys else [((),scope)]):
        if not len(g):continue
        f=dict(zip(keys,key))
        code=','.join(map(str,[['','Bengaluru','Mumbai','Gurugram','Hyderabad'].index(f.get('city','')),bi,f.get('week',0),['','control','free_delivery'].index(f.get('arm',''))]))
        out[code]=[len(g),g.gmv.sum(),g.gmv.mean(),g.cm.mean(),100*g.buyer.value_counts().ge(2).mean(),g.ontime.mean()*100,g.cm.sum(),g.refund.sum()/g.gmv.sum()*100]
Path('qa_reference.json').write_text(json.dumps(out))
