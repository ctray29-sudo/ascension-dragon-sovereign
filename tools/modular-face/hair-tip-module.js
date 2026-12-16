import * as T from './three.js';
const v=()=>new T.Vector3();
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const smooth=x=>{const t=clamp(x,0,1);return t*t*(3-2*t);};
// Lag yaw through a smooth scripted stop; motion is deterministic for frame-by-frame QA.
export function sway(t){
 const heading=p=>1.08*smooth((p-.10)/.49);
 return clamp(3.2*(heading(t-.12)-heading(t))+.16*Math.sin(2*Math.PI*t)*Math.sin(Math.PI*t),-1,1);
}
export function attachTipTarget(mesh,head){
 const g=mesh.geometry;
 if(!g.morphTargetsRelative)throw Error('Needs relative morph positions');
 const n=g.attributes.position.count,neutral=[],field=new Float32Array(n);
 const stand=head.getWorldPosition(v());
 const inv=mesh.matrixWorld.clone().invert();
 const side=new T.Vector3(1,0,0).transformDirection(inv);
 const fwd=new T.Vector3(0,0,1).transformDirection(inv);
 for(let i=0;i<n;i++)neutral.push(mesh.getVertexPosition(i,v()).applyMatrix4(mesh.matrixWorld));
 const ymin=Math.min(...neutral.map(p=>p.y));
 // Weight lower rear locks, not the brow/eyelash cards sharing the material.
 const fadeTop=stand.y-.102;
 const span=fadeTop-ymin;
 if(span<.065)throw Error('Unexpected hair extent');
 const pDelta=new Float32Array(n*3);
 for(let i=0;i<n;i++){
  const p=neutral[i], depth=smooth((stand.z+.013-p.z)/.052);
  const yWeight=smooth((fadeTop-p.y)/span);
  const w=yWeight*depth;
  field[i]=w;
  const delta=v().addScaledVector(side,.044*w).addScaledVector(fwd,.009*w);
  pDelta.set(delta.toArray(),i*3);
 }
 for(const [key, list] of Object.entries(g.morphAttributes)){
  const a=new T.Float32BufferAttribute(key==='position'?pDelta:new Float32Array(n*list[0].itemSize),list[0].itemSize);
  a.name='Nova_Tip_Sway';list.push(a);
 }
 mesh.morphTargetInfluences.push(0);
 const index=mesh.morphTargetInfluences.length-1;
 mesh.morphTargetDictionary.Nova_Tip_Sway=index;
 return {index,field,fadeTop,span,ymin};
}
