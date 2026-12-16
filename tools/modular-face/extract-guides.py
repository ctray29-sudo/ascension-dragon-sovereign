"""Extract only original static groom data from the licensed Bystedt demo."""
import bpy,json,sys
from mathutils import Vector
from pathlib import Path
dest=Path(sys.argv[sys.argv.index('--')+1])
names=['long hair main','long hair strands']
o=bpy.data.objects['long hair growth mesh']
def bbox(o):
 p=[o.matrix_world@Vector(x) for x in o.bound_box];return [[min(v[i] for v in p) for i in range(3)],[max(v[i] for v in p) for i in range(3)]]
head=bpy.data.objects['head']
print('head',bbox(head),'growth',bbox(o), 'head Xform',head.matrix_world)
data={}
for n in names:
 o=bpy.data.objects[n];geo=o.data; pos=geo.attributes['position'].data
 data[n]=[[list(o.matrix_world@pos[i].vector) for i in range(c.first_point_index,c.first_point_index+c.points_length)] for c in geo.curves]
 print(n,len(data[n]), 'first',data[n][0][:3],bbox(o),o.matrix_world)
scalp=bpy.data.objects['long hair growth mesh']
scalp.data.calc_loop_triangles()
verts=[list(scalp.matrix_world@v.co) for v in scalp.data.vertices]
triangles=[list(t.vertices) for t in scalp.data.loop_triangles]
print('growth topology',len(verts),len(triangles))
dest.write_text(json.dumps({'cap':{'points':verts,'triangles':triangles},'head':bbox(head),'growth':bbox(bpy.data.objects['long hair growth mesh']),'guides':data}))
