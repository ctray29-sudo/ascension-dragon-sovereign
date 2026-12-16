"""Static GLB scene budget estimate; not a device benchmark or visual approval."""
import json, struct, argparse
from pathlib import Path

def estimate(d):
    meshes=d.get("meshes",[]); nodes=d.get("nodes",[]); acc=d.get("accessors",[])
    mats=d.get("materials",[]); warnings=[]; totals=dict(triangles=0,primitives=0,masked=0,blended=0,morph_position_bytes=0)
    def visit(i, stack):
        if i in stack: raise ValueError("Cyclic scene graph")
        n=nodes[i]
        if "EXT_mesh_gpu_instancing" in n.get("extensions",{}):
            raise ValueError("Instancing unsupported by estimator")
        if "mesh" in n:
            for p in meshes[n["mesh"]]["primitives"]:
                totals["primitives"]+=1
                mode=p.get("mode",4)
                count=acc[p.get("indices",p["attributes"]["POSITION"])]["count"]
                if mode==4: totals["triangles"]+=count//3
                elif mode in (5,6): totals["triangles"]+=max(0,count-2)
                else: warnings.append("Non-triangle primitive")
                mat=mats[p["material"]] if "material" in p else {}
                alpha=mat.get("alphaMode","OPAQUE")
                if alpha=="MASK": totals["masked"]+=1
                if alpha=="BLEND": totals["blended"]+=1
                for t in p.get("targets",[]):
                    if "POSITION" in t: totals["morph_position_bytes"]+=12*acc[t["POSITION"]]["count"]
        for child in n.get("children",[]): visit(child,stack|{i})
    scenes=d.get("scenes",[])
    if not scenes: raise ValueError("No scene")
    for i in scenes[d.get("scene",0)].get("nodes",[]): visit(i,set())
    return dict(**totals,warnings=sorted(set(warnings)),note="Primitive count is a baseline, not measured draw calls; morph bytes estimate expanded float32 POSITION only.")

def read(path):
    raw=Path(path).read_bytes()
    if len(raw)<20 or struct.unpack_from("<4sII",raw)!=(b"glTF",2,len(raw)): raise ValueError("Invalid GLB header")
    size,kind=struct.unpack_from("<I4s",raw,12)
    if kind!=b"JSON" or size%4 or 20+size>len(raw): raise ValueError("Invalid JSON chunk")
    return json.loads(raw[20:20+size]),len(raw)

def selftest():
    d={"scenes":[{"nodes":[0,1]}],"nodes":[{"mesh":0},{"mesh":0}],"meshes":[{"primitives":[{"attributes":{"POSITION":0},"indices":1,"material":0,"targets":[{"POSITION":0}]}]}],"accessors":[{"count":4},{"count":6}],"materials":[{"alphaMode":"MASK"}]}
    r=estimate(d)
    assert (r["triangles"],r["primitives"],r["masked"],r["morph_position_bytes"])==(4,2,2,96),r
    d["nodes"][0]["children"]=[0]
    try: estimate(d)
    except ValueError: pass
    else: raise AssertionError("Cycle not rejected")
    print("Synthetic tests passed")

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("glb",nargs="?");p.add_argument("--selftest",action="store_true");a=p.parse_args()
    if a.selftest: selftest()
    else:
        if not a.glb: p.error("GLB required")
        d,size=read(a.glb);r=estimate(d);r["file_bytes"]=size
        r["provisional_budget_flags"]=[k for k,v,limit in [("triangles",r["triangles"],150000),("primitives",r["primitives"],100),("file_bytes",size,10*1024**2)] if v>limit]
        print(json.dumps(r,indent=2))
