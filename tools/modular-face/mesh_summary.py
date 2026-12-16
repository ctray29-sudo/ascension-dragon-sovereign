import bpy,collections
for o in bpy.context.scene.objects:
 if o.type=='MESH':
  print("MESH_STATS",o.name,collections.Counter(p.material_index for p in o.data.polygons),[(l.name) for l in o.data.uv_layers])
