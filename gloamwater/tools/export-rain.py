"""Prepare a web-safe derivative of Blender Studio's CC-BY Rain v3.3.
Run in background mode with autoexec disabled. No source scripts are run.
"""
import bpy, sys
from pathlib import Path
src=Path(bpy.data.filepath).parent/'textures'
dst=str(Path(sys.argv[-1]).resolve())
s=bpy.context.scene
rig=bpy.data.objects['RIG-rain']
rig.animation_data_clear()
rig.data.pose_position='REST'
for p in rig.pose.bones:
 for c in list(p.constraints): p.constraints.remove(c)
 p.matrix_basis.identity()

def material(name, color, rough=.64, image=None, metal=0):
 m=bpy.data.materials.new(name); m.use_nodes=True
 n=m.node_tree.nodes; l=m.node_tree.links; p=n.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*color,1)
 p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 if image:
  t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(src/image),check_existing=True)
  w,h=t.image.size
  if max(w,h)>1024:t.image.scale(round(w*1024/max(w,h)),round(h*1024/max(w,h)))
  t.image.pack()
  l.new(t.outputs['Color'],p.inputs['Base Color'])
 return m

skin=material('Rain · face',(.72,.39,.28),.71,'TEX-rain_body_diffuse.1003.png')
torso=material('Rain · body',(.72,.39,.28),.71,'TEX-rain_body_diffuse.1001.png')
hands=material('Rain · hands',(.72,.39,.28),.71,'TEX-rain_hands_diffuse.png')
eyes=material('Rain · iris',(.38,.51,.41),.42,'TEX-rain_eyes.png')
hair=material('Rain · chestnut',(.076,.024,.011),.58)
brows=material('Rain · lash',(.034,.014,.012),.77)
burgundy=material('Silk · wine',(.26,.026,.068),.43)
green=material('Leather · deep teal',(.026,.10,.097),.58)
hide=material('Leather · dark',(.043,.022,.015),.65)
gold=material('Metal · old gold',(.48,.26,.072),.35,None,.74)

keep={'eyebrows':brows,'eyelashes':brows,'head':skin,'body':hands,'eyes':eyes,'scarf':burgundy,'shoes':hide,'top':green,'jeans':hide,'hair_main':hair,'hair_ponytail':hair,'hair_strand':hair,'hairband':gold}
visible=[]
for o in list(s.objects):
 if not o.name.startswith('GEO-rain-') or o.type!='MESH':continue
 label=o.name.removeprefix('GEO-rain-')
 if label not in keep:continue
 # Bake mask/mirror/solidify into the rest mesh while keeping original armature weights.
 ar=next(m for m in o.modifiers if m.type=='ARMATURE')
 for m in o.modifiers:
  m.show_viewport=m.type in ('MASK','MIRROR','VERTEX_WEIGHT_MIX','SOLIDIFY')
 bpy.context.view_layer.update()
 ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
 baked=bpy.data.meshes.new_from_object(ev,preserve_all_data_layers=True,depsgraph=bpy.context.evaluated_depsgraph_get())
 counts=len(o.vertex_groups)
 assert len(baked.vertices)>0 and counts and any(v.groups for v in baked.vertices),o.name
 o.data=baked
 for m in list(o.modifiers):
  if m!=ar:o.modifiers.remove(m)
 ar.show_viewport=True
 slots=([hide,gold,hide,burgundy] if label=='shoes' else [torso,hands,skin] if label in ('body','head') else [keep[label]])
 ids=[p.material_index for p in baked.polygons]
 baked.materials.clear()
 for m in slots:baked.materials.append(m)
 for p,i in zip(baked.polygons,ids):
  p.material_index=min(i,len(slots)-1)
 uv=baked.uv_layers.active
 if uv and label in ('head','body'):
  import math
  for f in baked.polygons:
   ref=uv.data[f.loop_indices[0]].uv
   x,y=math.floor(ref.x+1e-5),math.floor(ref.y+1e-5)
   f.material_index=min(max(x+10*y,0),2)
   for i in f.loop_indices:uv.data[i].uv.x-=x;uv.data[i].uv.y-=y
 o.hide_set(False);o.hide_viewport=False;visible.append(o)
 print('WEB',label,len(baked.vertices),flush=True)
for o in list(bpy.context.view_layer.objects):
 o.select_set(False)
for o in [rig]+visible:
 o.hide_set(False);o.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',use_selection=True,export_animations=False,export_morph=False,export_def_bones=True)
assert Path(dst).stat().st_size<9000000
