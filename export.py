import pandas as pd, numpy as np, json, gzip,base64
from pathlib import Path
d=pd.read_parquet('results/explore.parquet')
stores=sorted(d.store_id.unique())
a=np.column_stack([d.store_id.map(stores.index),d.week,d.hour,d.arm.eq('free_delivery'),d.buyer,d.gmv*100,2300/d.fixed.replace(0,np.inf),d.ontime,d.refund*100,d.variable*10000]).round().astype('<i4')
payload=base64.b64encode(gzip.compress(a.tobytes(),compresslevel=5)).decode()
def read(k):return pd.read_csv('results/'+k+'.csv').to_dict('records')
data=dict(stores=stores,city=[d.loc[d.store_id==i,'city'].iloc[0] for i in stores],rows=payload,e=read('experiment'),sc=read('scenario'),fc=read('forecast'))
Path('data.js').write_text('const D='+json.dumps(data)+';',encoding="utf8")
data['bridge']=read('bridge')
data['answers']=[[l.split('|')[2].strip(),l.split('|')[3].strip().strip(chr(96))] for l in Path('results/answers.md').read_text(encoding='utf8').splitlines()[4:]]
Path('data.js').write_text('const D='+json.dumps(data)+';',encoding="utf8")
