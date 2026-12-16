"""Blender background export of one explicitly approved review collection."""
import argparse,sys
from pathlib import Path
import bpy

p=argparse.ArgumentParser(description=__doc__)
p.add_argument("--collection",default="CHARACTER_REVIEW")
p.add_argument("--output",required=True)
p.add_argument("--fbx",help="Optional baked FBX into a clean scene (no DNA import)")
p.add_argument("--mode",choices=("ACTIONS","NLA_TRACKS"),default="NLA_TRACKS")
args=p.parse_args(sys.argv[sys.argv.index("--")+1:])
destination=Path(args.output).resolve()
if destination.suffix.casefold()!=".glb" or destination.exists():
    raise SystemExit("Use a new private .glb path; source and prior output will not be overwritten")
destination.parent.mkdir(parents=True,exist_ok=True)
if args.fbx:
    f=Path(args.fbx).resolve(strict=True)
    if f.suffix.casefold()!=".fbx":
        raise SystemExit("Expected baked FBX")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=str(f),use_anim=True,automatic_bone_orientation=False)
    coll=bpy.data.collections.new(args.collection)
    bpy.context.scene.collection.children.link(coll)
    for obj in tuple(bpy.context.scene.objects):
        if obj.type in {"MESH","ARMATURE","EMPTY"}:coll.objects.link(obj)
coll=bpy.data.collections.get(args.collection)
if coll is None:
    raise SystemExit(f"Missing explicit review collection: {args.collection}")
objs={o for o in coll.all_objects if o.type in {"MESH","ARMATURE","EMPTY"}}
if not objs or not any(o.type=="MESH" for o in objs):
    raise SystemExit("No review meshes")
for o in objs:
    if o.parent and o.parent not in objs:
        raise SystemExit(f"Parent outside approved review collection: {o.name}")
    if not o.visible_get():
        raise SystemExit(f"Review object is hidden or excluded: {o.name}")
    for m in o.modifiers:
        if m.type=="ARMATURE" and m.object not in objs:
            raise SystemExit(f"Armature outside review collection: {o.name}")
for o in bpy.context.view_layer.objects:
    o.select_set(o in objs)
res=bpy.ops.export_scene.gltf(filepath=str(destination),export_format="GLB",
    use_selection=True,export_animations=True,export_animation_mode=args.mode,
    export_force_sampling=True,export_skins=True,export_morph=True)
if res!={'FINISHED'} or not destination.is_file():
    raise SystemExit("Blender export failed")
print(f"Exported private QA asset: {destination.name} ({destination.stat().st_size} bytes)")
