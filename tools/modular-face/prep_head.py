"""Extract a neutral adult face for intake without running the CharMorph add-on."""
import bpy,bmesh
from pathlib import Path
import sys
name,path=sys.argv[-2:]
out=Path(path).resolve()
d=Path(bpy.data.filepath).parent
o=next(o for o in bpy.context.scene.objects if o.type=='MESH')
m=o.data
if name=='reom':
 import numpy as np
 from mathutils import Vector
 f=np.load('source/reom-adult-female.npy',allow_pickle=False)
 assert f.shape==(len(m.vertices),3) and float(np.max(np.abs(f)))<.3
 for v,delta in zip(m.vertices,f):v.co+=Vector(delta)
lo=min(v.co.z for v in m.vertices);hi=max(v.co.z for v in m.vertices)
ids=[p.material_index for p in m.polygons]
m.materials.clear()
def mk(name,tex=None,color=(.45,.25,.17),rough=.57):
 a=bpy.data.materials.new(name);a.use_nodes=True
 b=a.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough
 if tex:
  t=a.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(tex),check_existing=True)
  a.node_tree.links.new(t.outputs['Color'],b.inputs['Base Color'])
 m.materials.append(a)
if name=='antonia':
 slots=['cornea','iris','head','head','mouth','nails','nails','pupil','sclera','arms','body','head','legs','mouth','mouth','lashes']
 textures={'iris':'eyes.png','sclera':'eyes.png','head':'head_albedo.png','mouth':'mouth.png'}
 for n in slots:mk(n,d/'textures'/textures[n] if n in textures else None, (.022,.014,.011) if n in ['pupil','lashes'] else (.49,.30,.24),.35 if n in ('iris','sclera') else .57)
 delete_material={0}
else:
 slots=['sclera','iris','pupil','face','torso','arms','legs','mouth','tongue','gums','teeth']
 textures={'sclera':'EyeSclera_BaseColor.jpg','iris':'Iris_BaseColor_Edit.jpg','face':'LightSkin_Face_BaseColor.jpg'}
 for n in slots:mk(n,d/'textures'/'4K'/textures[n] if n in textures else None,(.02,.01,.009) if n=='pupil' else (.55,.32,.26),.33 if n in ('iris','sclera') else .57)
 delete_material=set()
for p,k in zip(m.polygons,ids):p.material_index=min(k,len(slots)-1)
bm=bmesh.new();bm.from_mesh(m)
cut=lo+(hi-lo)*.841
gone=[f for f in bm.faces if f.material_index in delete_material or all(v.co.z<cut for v in f.verts)]
bmesh.ops.delete(bm,geom=gone,context='FACES')
bm.to_mesh(m);bm.free()
m.update()
for x in bpy.context.selected_objects:x.select_set(False)
o.select_set(True)
bpy.context.view_layer.objects.active=o
print('HEAD_SCREEN',name,'height',lo,hi,'head polygons',len(m.polygons),flush=True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,export_animations=False,export_morph=False)
