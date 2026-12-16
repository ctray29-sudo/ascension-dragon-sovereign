import bpy
s=bpy.context.scene
print('MESHES',[(o.name,len(o.data.vertices),o.hide_render,[m.type for m in o.modifiers],[m.name for m in o.data.materials]) for o in s.objects if o.type=='MESH' and not o.name.startswith('WGT')])
print('ACTIONS', [(a.name,tuple(a.frame_range)) for a in bpy.data.actions])
for o in s.objects:
 if o.type=='ARMATURE': print('RIG',o.name,[b.name for b in o.data.bones if b.use_deform][:110])
