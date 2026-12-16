"""Produce a synthetic body + facial morph fixture for fallback QA."""
import sys,math
from pathlib import Path
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
coll=bpy.data.collections.new("CHARACTER_REVIEW")
bpy.context.scene.collection.children.link(coll)
arm=bpy.data.armatures.new("FixtureSkeleton")
rig=bpy.data.objects.new("FixtureRig",arm)
coll.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
for name,a,b in (("Root",(0,0,0),(0,0,1)),("Head",(0,0,1),(0,0,1.5))):
    bone=arm.edit_bones.new(name)
    bone.head=a;bone.tail=b
    if name=="Head":bone.parent=arm.edit_bones["Root"]
bpy.ops.object.mode_set(mode="OBJECT")
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,1))
obj=bpy.context.object
coll.objects.link(obj)
obj.parent=rig
g=obj.vertex_groups.new(name="Head");g.add(list(range(8)),1.0,"REPLACE")
m=obj.modifiers.new("Skin","ARMATURE");m.object=rig
obj.shape_key_add(name="Basis")
blink=obj.shape_key_add(name="Blink")
blink.data[0].co.x+=.15
def nla(owner, name):
    a=owner.animation_data.action
    a.name=name
    owner.animation_data.action=None
    track=owner.animation_data.nla_tracks.new()
    track.name=name
    strip=track.strips.new(name,1,a)
    strip.name=name
# Distinct named body clips, and a facial shape-key clip.
head=rig.pose.bones["Head"]
head.rotation_mode="XYZ"
for name,amount in (("Idle",.08),("Walk",.4),("Turn",.7)):
    for frame,x in ((1,0),(12,amount),(24,0)):
        head.rotation_euler[1]=x
        head.keyframe_insert(data_path="rotation_euler",frame=frame)
    nla(rig,name)
for frame,value in ((1,0),(8,1),(16,0)):
    blink.value=value
    blink.keyframe_insert(data_path="value",frame=frame)
nla(obj.data.shape_keys,"Face")
bpy.context.scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(Path(sys.argv[-1]).resolve()))
