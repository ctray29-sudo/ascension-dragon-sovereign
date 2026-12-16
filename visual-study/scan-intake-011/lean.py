from pathlib import Path
import bpy
p=Path.cwd()/'candidates'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=str(p/'attractor.fbx'))
for ob in bpy.context.scene.objects:
 if ob.type=='ARMATURE':
  print('BONES',len(ob.data.bones))
 if ob.type=='MESH':
  ob.data.calc_loop_triangles()
  print('MESH',ob.name,len(ob.data.loop_triangles),[m.name for m in ob.data.materials])
  print('KEYS',[x.name for x in ob.data.shape_keys.key_blocks] if ob.data.shape_keys else [])
for image in bpy.data.images:
 print('IMAGE',image.name, image.size[:], bool(image.packed_file))
 if not image.packed_file and image.size[0]==0:
  image.filepath=str(p/'attractor.png')
  image.reload()
  image.pack()
bpy.ops.export_scene.gltf(filepath=str(p/'attractor-lean.glb'),export_format='GLB',export_morph_normal=False)
