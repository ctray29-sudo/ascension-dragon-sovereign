"""Audit animation and packaging structure. Passing is not visual approval."""
import argparse, hashlib, json, struct
from pathlib import Path

def read_glb(path):
    raw = Path(path).read_bytes()
    if len(raw) < 20 or struct.unpack_from("<4sII",raw) != (b"glTF",2,len(raw)):
        raise ValueError("Not a complete glTF 2 binary")
    off, chunks = 12, {}
    while off < len(raw):
        length, kind = struct.unpack_from("<I4s",raw,off)
        off += 8
        if length % 4 or off+length > len(raw) or kind in chunks:
            raise ValueError("Invalid GLB chunk")
        chunks[kind] = raw[off:off+length]
        off += length
    return raw,json.loads(chunks[b"JSON"]),len(chunks.get(b"BIN\0",b""))

def audit(path, body_names=(), face_clip=None, face_bones=()):
    raw,d,bin_size = read_glb(path)
    nodes=d.get("nodes",[])
    meshes=d.get("meshes",[])
    skins=d.get("skins",[])
    mats=d.get("materials",[])
    errors=[]
    for b in d.get("buffers",[]):
        if "uri" in b or b["byteLength"] > bin_size:
            errors.append("Expected embedded buffer entirely within the GLB BIN chunk")
    for b in d.get("bufferViews",[]):
        if b.get("buffer",0)!=0 or b.get("byteOffset",0)+b["byteLength"]>bin_size:
            errors.append("Buffer view is outside the embedded BIN chunk")
    for im in d.get("images",[]):
        if "uri" in im or "bufferView" not in im:
            errors.append("Expected embedded image data, not external textures")
    skinned=[o for o in nodes if "skin" in o and "mesh" in o]
    if not skinned:
        errors.append("No skinned mesh nodes")
    for o in skinned:
        for prim in meshes[o["mesh"]]["primitives"]:
            if not {"JOINTS_0","WEIGHTS_0"}.issubset(prim["attributes"]):
                errors.append("Skinned primitive lacks joint or weight data")
    joints={j for skin in skins for j in skin["joints"]}
    bone_names={i:nodes[i].get("name","").casefold() for i in joints}
    expected={n.casefold() for n in face_bones}
    clips={}
    for idx,a in enumerate(d.get("animations",[])):
        channels=[c["target"] for c in a["channels"]]
        name=a.get("name",f"clip_{idx}")
        clips[name.casefold()]={
            "name":name,"channels":len(channels),
            "joint_channels":sum(c.get("node") in joints and c["path"]!="weights" for c in channels),
            "morph_channels":sum(c["path"]=="weights" for c in channels),
            "matched_facial_joints":sorted({bone_names.get(c.get("node")) for c in channels
                if c["path"]!="weights" and bone_names.get(c.get("node")) in expected})
        }
    for n in body_names:
        if not clips.get(n.casefold(),{}).get("joint_channels",0):
            errors.append(f"Missing named skeletal animation: {n}")
    if face_clip:
        f=clips.get(face_clip.casefold(),{})
        if not (f.get("morph_channels") or (expected and len(f.get("matched_facial_joints",[]))==len(expected))):
            errors.append(f"Missing verified morph or named facial-joint channels in {face_clip}")
    return dict(file=Path(path).name,bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),
                meshes=len(meshes),skins=len(skins),skinned_nodes=len(skinned),joints=len(joints),
                morph_targets=sum(len(p.get("targets",[])) for m in meshes for p in m["primitives"]),
                materials=len(mats),normal_mapped_materials=sum("normalTexture" in m for m in mats),
                clips=list(clips.values()),errors=sorted(set(errors)))

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("glb");p.add_argument("--body",action="append",default=[])
    p.add_argument("--face");p.add_argument("--face-bone",action="append",default=[])
    a=p.parse_args()
    result=audit(a.glb,a.body,a.face,a.face_bone)
    print(json.dumps(result,indent=2))
    return bool(result["errors"])

if __name__=="__main__":
    raise SystemExit(main())
