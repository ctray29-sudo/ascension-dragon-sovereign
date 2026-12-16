// Original, reusable combat geometry. Four small draw groups only during a hit.
export const IMPACT_SECONDS=.56;
export function createImpact(T){
 const root=new T.Group(), chips=new T.Object3D();
 root.visible=false;
 function surface(geometry,color){
  const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:0,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false});
  const mesh=new T.Mesh(geometry,mat);mesh.renderOrder=4;root.add(mesh);return mesh;
 }
 function crescent(r,width,offset){
  const positions=[],indices=[];
  for(let i=0;i<=32;i++){
   const t=i/32,a=-1.35+t*2.62+offset,span=Math.sin(Math.PI*t)**.7*width;
   for(const edge of [-1,1]){
    const radius=r+span*edge;
    positions.push(Math.cos(a)*radius,.35*(t-.5),Math.sin(a)*radius);
   }
   if(i){const j=i*2;indices.push(j-2,j-1,j,j-1,j+1,j);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);
  return geo;
 }
 const wave=surface(new T.RingGeometry(.82,1,40).rotateX(-Math.PI/2),0x77ddff);
 const outer=surface(crescent(1.22,.25,0),0xff7425);
 const inner=surface(crescent(1.18,.09,-.18),0xffe682);
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(.12,0),new T.MeshBasicMaterial({
  color:0xd7f7ff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending
 }),14);
 sparks.frustumCulled=false;sparks.renderOrder=5;root.add(sparks);
 function update(kind,t,target,yaw,quality,quiet){
  root.visible=!!kind&&t>=0&&t<1&&!quiet;
  if(!root.visible)return false;
  const guard=kind==='guardbreak',fade=(1-t)**1.5;
  root.position.copy(target);root.rotation.y=yaw;
  wave.visible=guard;outer.visible=inner.visible=!guard;
  if(guard){
   wave.position.y=.38;wave.scale.set(1.03+2.5*t,1,1.03+2.5*t);
   wave.material.opacity=.89*fade;
  }else{
   outer.position.y=1.17;inner.position.y=1.22;
   outer.rotation.set(.32,.9-t*3.4,.22);inner.rotation.set(.32,1.07-t*3.4,.22);
   outer.scale.setScalar(1+.99*t);inner.scale.setScalar(1+.99*t);
   outer.material.opacity=.88*fade;inner.material.opacity=.94*fade;
  }
  sparks.count=quality===0?7:14;
  sparks.material.color.setHex(guard?0xa6efff:0xffbf64);
  sparks.material.opacity=fade;
  for(let i=0;i<sparks.count;i++){
   const theta=i*2.39996,travel=(.42+t*(1.5+(i%5)*.21)),y=(guard?.43:1.15)+t*(.42+(i%7)*.25)-t*t*.62;
   chips.position.set(Math.cos(theta)*travel,y,Math.sin(theta)*travel);
   chips.rotation.set(theta+t*3,i,t*4);
   chips.scale.set((1-t)*.65+.2,guard?1.5:1.05,.56);
   chips.updateMatrix();sparks.setMatrixAt(i,chips.matrix);
  }
  sparks.instanceMatrix.needsUpdate=true;
  return true;
 }
 return {root,update};
}
