// A fixed lane: the target is sampled once, not tracked during the warning.
export const SWEEP_RANGE=7.4;
export const SWEEP_HALF_ANGLE=Math.PI/4;
export const SWEEP_WARNING=1.24;
export function lockSweep(x,z,targetX,targetZ) {
 return {x,z,angle:Math.atan2(targetZ-z,targetX-x)};
}
export function inSweep(sweep,x,z) {
 const dx=x-sweep.x,dz=z-sweep.z,dist=Math.hypot(dx,dz);
 return dist<=SWEEP_RANGE && dx*Math.cos(sweep.angle)+dz*Math.sin(sweep.angle)>=dist*Math.cos(SWEEP_HALF_ANGLE)-1e-9;
}
export function sidestep(sweep,x,z,side=1) {
 const dx=x-sweep.x,dz=z-sweep.z,dist=Math.hypot(dx,dz);
 const cross=Math.cos(sweep.angle)*dz-Math.sin(sweep.angle)*dx;
 const turn=Math.abs(cross)<.08?side:Math.sign(cross);
 const angle=sweep.angle+turn*(SWEEP_HALF_ANGLE+.18), radius=Math.max(1.35,Math.min(dist,SWEEP_RANGE));
 return [sweep.x+Math.cos(angle)*radius,sweep.z+Math.sin(angle)*radius];
}
export function sweepGeometry(T,height) {
 const petals=20,bands=4,pos=new Float32Array((petals+1)*(bands+1)*3),indices=[];
 for(let b=0;b<bands;b++)for(let i=0;i<petals;i++){
  const p=b*(petals+1)+i,q=p+petals+1;
  indices.push(p,q,p+1,p+1,q,q+1);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(pos,3));geometry.setIndex(indices);
 const material=new T.MeshBasicMaterial({color:0xd35bfa,transparent:true,opacity:.43,side:T.DoubleSide,depthWrite:false});
 const mesh=new T.Mesh(geometry,material);mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=2;
 function setLane(sweep) {
  let j=0;
  for(let b=0;b<=bands;b++)for(let i=0;i<=petals;i++){
   const a=sweep.angle+SWEEP_HALF_ANGLE*(2*i/petals-1),r=SWEEP_RANGE*b/bands;
   const x=sweep.x+Math.cos(a)*r,z=sweep.z+Math.sin(a)*r;
   pos[j++]=x;pos[j++]=height(x,z)+.077;pos[j++]=z;
  }
  geometry.attributes.position.needsUpdate=true;
 }
 return {mesh,setLane};
}
