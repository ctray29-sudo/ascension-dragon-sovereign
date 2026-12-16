"""Reduce the Poly Haven scan for web use, preserving UVs and materials."""
import bpy, os, sys
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
src,dst=[str(Path(x).resolve()) for x in args[:2]]
budget=int(args[2]) if len(args)>2 else 40000
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
for o in list(bpy.context.scene.objects):
    if o.type!='MESH': continue
    bpy.context.view_layer.objects.active=o
    mesh=o.data
    mesh.calc_loop_triangles()
    before=len(mesh.loop_triangles)
    if before>budget:
        mod=o.modifiers.new('Web silhouette budget','DECIMATE')
        mod.ratio=budget/before
        bpy.ops.object.modifier_apply(modifier=mod.name)
    o.data.calc_loop_triangles()
    print("Mesh",o.name,before,"->",len(o.data.loop_triangles),flush=True)
bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',export_animations=False)
assert os.path.getsize(dst)<9000000
