"""Select real leaf islands before Blender's bark simplification.
Keep complete islands/UVs; use deterministic spatially balanced sampling.
"""
from pathlib import Path
import sys,json
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
p=Path(sys.argv[1]);out=Path(sys.argv[2])
d=json.loads(p.read_text());data=(p.parent/d['buffers'][0]['uri']).read_bytes()
packed=bytearray()
def read(i):
 a=d['accessors'][i];v=d['bufferViews'][a['bufferView']]
 dt={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]
 count={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
 item=np.dtype(dt).itemsize
 return np.ndarray((a['count'],count),dtype=dt,buffer=data,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',item*count),item))
old_access=d['accessors'];old_view=d['bufferViews']
new_access=[];new_view=[]
def pack(i,v,target):
 a=dict(old_access[i])
 if target==34963:v=np.asarray(v,dtype='<u4');a['componentType']=5125
 v=np.ascontiguousarray(v)
 packed.extend(b'\x00'*(-len(packed)%4))
 b=v.tobytes();new_view.append(dict(buffer=0,byteOffset=len(packed),byteLength=len(b),target=target))
 packed.extend(b)
 a.update(bufferView=len(new_view)-1,byteOffset=0,count=len(v))
 if 'min' in a:a['min']=v.min(axis=0).tolist()
 if 'max' in a:a['max']=v.max(axis=0).tolist()
 new_access.append(a);return len(new_access)-1
for mesh in d['meshes']:
 for prim in mesh['primitives']:
  pos=read(prim['attributes']['POSITION'])
  faces=read(prim['indices']).reshape(-1,3)
  is_leaf=d['materials'][prim['material']].get('alphaMode')=='BLEND'
  if is_leaf:
   aa=faces[:,[0,1,2]].ravel();bb=faces[:,[1,2,0]].ravel()
   _,labels=connected_components(coo_matrix((np.ones(len(aa),dtype=np.int8),(aa,bb)),shape=(len(pos),len(pos))).tocsr(),directed=False)
   counts=np.bincount(labels[faces[:,0]])
   first=np.full(len(counts),len(pos));np.minimum.at(first,labels,np.arange(len(pos)))
   ids=np.flatnonzero(counts)
   total=len(faces); grid=np.floor(pos[first[ids]]*2.25).astype(int)
   rng=np.random.default_rng(709)
   order=np.lexsort((rng.random(len(ids)),grid[:,2],grid[:,1],grid[:,0]))
   sorted_grid=grid[order]
   edge=np.r_[True,np.any(sorted_grid[1:]!=sorted_grid[:-1],axis=1)]
   prime=ids[order[edge]];extras=np.setdiff1d(ids,prime)
   candidates=np.r_[rng.permutation(prime),rng.permutation(extras)]
   upto=np.searchsorted(np.cumsum(counts[candidates]),30000,side='right')
   chosen=candidates[:upto];mask=np.isin(labels[faces[:,0]],chosen)
   faces=faces[mask]
   print('Canopy',total,'->',len(faces),'triangles; islands',len(ids),'->',len(chosen),flush=True)
   if not len(faces):raise ValueError('No usable complete leaf islands')
  used=np.unique(faces);idx=np.searchsorted(used,faces).reshape(-1,1)
  attrs={}
  for k,i in prim['attributes'].items():
   v=read(i)[used]
   if is_leaf and k=='POSITION':
    group=labels[used];pivot=pos[first[group]]
    # Match the original leafy silhouette with fewer, slightly larger clumps.
    v=pivot+(v-pivot)*3.6
   attrs[k]=pack(i,v,34962)
  prim['attributes']=attrs
  prim['indices']=pack(prim['indices'],idx,34963)
d['accessors']=new_access;d['bufferViews']=new_view
d['buffers']=[{'uri':out.with_suffix('.bin').name,'byteLength':len(packed)}]
out.with_suffix('.bin').write_bytes(packed);out.write_text(json.dumps(d,separators=(',',':')))
