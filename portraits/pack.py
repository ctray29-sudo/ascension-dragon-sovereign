import numpy as np, gzip,struct
from pathlib import Path
out=Path('/workspace/delivery/portraits')
def obj(name):
 v=[];uv=[];faces=[]
 for s in open(name+'.obj'):
  t=s.split()
  if not t:continue
  if t[0]=='v':v.append(t[1:4])
  if t[0]=='vt':uv.append(t[1:3])
  if t[0]=='g' and name=='base' and t[1]!='body':break
  if t[0]=='f':faces.append([tuple(int(i)-1 for i in a.split('/')[:2]) for a in t[1:]])
 return np.array(v,float),np.array(uv,float),faces
base,uv,faces=obj('base')
for sex,hair in [('female','ponytail01'),('male','short02')]:
 a=base.copy()
 for r in gzip.open('caucasian-'+sex+'-young.target.gz','rt'):
  i,*v=r.split();a[int(i)]+=np.array(v,float)
 def fit(name):
  b,u,f=obj(name);scale=np.ones(3);rows=[]
  for line in open(name+'.mhclo'):
   t=line.split()
   if not t:continue
   if t[0].endswith('_scale'):
    j='xyz'.index(t[0][0]);scale[j]=abs(a[int(t[1]),j]-a[int(t[2]),j])/float(t[3])
   if len(t)==1 and t[0].isdigit():rows.append([int(t[0]),0,0,1,0,0,0,0,0])
   if len(t)==9 and t[0].isdigit():rows.append(list(map(float,t)))
  w=np.array(rows);assert len(w)==len(b),(name,len(w),len(b))
  return (a[w[:,:3].astype(int)]*w[:,3:6,None]).sum(1)+scale*w[:,6:9],u,f
 eye=fit('high-poly')
 origin=eye[0].mean(0)-[0,0,.66]
 with open(out/(sex+'.bin'),'wb') as stream:
  for name,(b,u,f) in zip(['skin','eyes','brows','lashes','hair'],[(a,uv,faces),eye,fit('eyebrow003'),fit('eyelashes01'),fit(hair)]):
   p=b-origin
   ids={};idx=[]
   for poly in f:
    if name=='skin' and min(p[i,1] for i,j in poly)<-1.94:continue
    q=[ids.setdefault(pair,len(ids)) for pair in poly]
    for i in range(2,len(q)):idx.extend([q[0],q[i-1],q[i]])
   vi,ti=np.array(list(ids)).T
   print(sex,name,len(idx)//3,np.round(p[vi].min(0),2),np.round(p[vi].max(0),2))
   stream.write(struct.pack('<II',len(vi),len(idx)))
   for ar,dtype in [(p[vi],'<f4'),(u[ti],'<f4'),(vi,'<u2'),(idx,'<u2')]:stream.write(np.asarray(ar,dtype=dtype).tobytes())
   stream.write(bytes(-stream.tell()%4))
