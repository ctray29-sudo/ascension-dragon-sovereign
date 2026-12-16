"""Compress the licensed tree while retaining the sampled canopy and original material maps."""
import bpy,sys
from pathlib import Path
src,dst=(str(Path(a).resolve()) for a in sys.argv[sys.argv.index('--')+1:])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
for o in list(bpy.context.scene.objects):
 if o.type!='MESH':continue
 bpy.context.view_layer.objects.active=o
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
for o in list(bpy.context.scene.objects):
 if o.type!='MESH':continue
 mat=next((m for m in o.data.materials if m and any(f.material_index==list(o.data.materials).index(m) for f in o.data.polygons)),None)
 label=mat.name if mat else o.name
 o.data.calc_loop_triangles();before=len(o.data.loop_triangles)
 bpy.context.view_layer.objects.active=o
 mod=o.modifiers.new('Web bark detail','DECIMATE');mod.ratio=min(1,(9900 if 'leaves' in label else 3900 if 'branches' in label else 1800)/before)
 bpy.ops.object.modifier_apply(modifier=mod.name)
 o.data.calc_loop_triangles()
 print(label,before,'->',len(o.data.loop_triangles),flush=True)
bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',export_animations=False)
assert Path(dst).stat().st_size<9000000
