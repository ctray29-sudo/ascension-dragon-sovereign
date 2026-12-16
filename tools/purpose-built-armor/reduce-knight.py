"""Isolated mesh-budget test; preserve the rig and clips without touching the original."""
from pathlib import Path
import sys,bpy
src,dst=map(Path,sys.argv[sys.argv.index('--')+1:])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(src.resolve()))
actor=next(o for o in bpy.context.scene.objects if o.type=='MESH')
assert any(m.type=='ARMATURE' for m in actor.modifiers)
assert len(bpy.data.actions)==2
base=len(actor.data.polygons)
bpy.context.view_layer.objects.active=actor
mod=actor.modifiers.new('Mobile geometry screen','DECIMATE');mod.ratio=.26
bpy.ops.object.modifier_apply(modifier=mod.name)
count=len(actor.data.polygons)
assert count<base*.30 and count>50000
assert any(m.type=='ARMATURE' for m in actor.modifiers)
print('Budget study:',base,count,'rig preserved',flush=True)
bpy.ops.export_scene.gltf(filepath=str(dst.resolve()),export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS')
