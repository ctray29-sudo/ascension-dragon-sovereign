"""Build a head-only interoperability fixture from plain CC0 OBJ and sparse target data."""
from pathlib import Path
import gzip
import bpy
from mathutils import Vector
root=Path.cwd()
vertices=[]
facets={}
group=''
for line in (root/'data/base.obj').read_text().splitlines():
 chunks=line.split()
 if not chunks: continue
 if chunks[0]=='v': vertices.append(tuple(map(float,chunks[1:4])))
 elif chunks[0]=='g': group=chunks[1]
 elif chunks[0]=='f':
  face=tuple(int(x.split('/')[0])-1 for x in chunks[1:])
  facets.setdefault(group,[]).append(face)
def read_target(file):
 opener=gzip.open if file.suffix=='.gz' else open
 with opener(file,'rt') as f:
  return {int(n):tuple(map(float,xyz)) for row in f if (s:=row.split()) and (n:=s[0]).isdigit() and len(xyz:=s[1:])==3}
def xyz(n, target=None):
 x,y,z=vertices[n]
 a,b,c=phenotype.get(n,(0,0,0))
 d,e,f=target.get(n,(0,0,0)) if target else (0,0,0)
 return ((x+a+d)*.1,-(z+c+f)*.1,(y+b+e)*.1)
phenotype=read_target(root/'data/adult.target.gz')
bpy.ops.wm.read_factory_settings(use_empty=True)
stats={}
for group,name,color in [('body','Face',(0.48,.28,.22,1)),('helper-l-eye','EyeLeft',(.63,.53,.46,1)),('helper-r-eye','EyeRight',(.63,.53,.46,1))]:
 faces=[f for f in facets[group] if group!='body' or all(vertices[i][1]>6.04 for i in f)]
 assert faces
 ids=sorted({i for f in faces for i in f}); remap={v:i for i,v in enumerate(ids)}
 m=bpy.data.meshes.new(name);m.from_pydata([xyz(i) for i in ids],[],[tuple(remap[i] for i in f) for f in faces]);m.update()
 o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
 material=bpy.data.materials.new(name);material.diffuse_color=color;m.materials.append(material)
 for p in m.polygons:p.use_smooth=True
 stats[name]=[len(ids),len(faces)]
 if group=='body':
  o.shape_key_add(name='Basis')
  for label in ('eyeBlinkLeft','eyeBlinkRight','jawOpen'):
   t=read_target(root/f'data/{label}.target')
   k=o.shape_key_add(name=label)
   for i in ids:k.data[remap[i]].co=Vector(xyz(i,t))
   n=sum(i in t and any(t[i]) for i in ids)
   assert n>100,(label,n)
   stats[label]=n
print('FIXTURE',stats)
bpy.ops.export_scene.gltf(filepath=str(root/'candidates/anny-head.glb'),export_format='GLB',export_morph_normal=False)
