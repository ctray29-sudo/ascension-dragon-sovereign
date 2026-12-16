// Original basalt amphitheater. All large silhouettes are outside the walkable bounds.
export const CRUCIBLE_Z=-28;
export function arenaMask(x,z,cx){
 const d=Math.hypot((x-cx)*.76,(z-CRUCIBLE_Z)*1.08);
 const t=Math.max(0,Math.min(1,(d-4.7)/4.1));
 return 1-t*t*(3-2*t);
}
export function buildCrucible(T,height,cx){
 const root=new T.Group(),columns=[],coal=[],trim=[];
 const hues=[0x655365,0x534858,0x3e3b50,0x614d52,0x4a4355];
 function add(geo,mat,pieces){
  const batch=new T.InstancedMesh(geo,mat,pieces.length),dummy=new T.Object3D();
  pieces.forEach(([x,z,w,h,d,angle,lean,y,color],i)=>{
   dummy.position.set(x,y,z);dummy.rotation.set(.03*Math.cos(i),angle,lean);dummy.scale.set(w,h,d);
   dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);batch.setColorAt(i,new T.Color(color));
  });
  batch.computeBoundingSphere();root.add(batch);
 }
 // Layered jagged palisade, then a lower ring of glass seams.
 for(let i=0;i<31;i++){
  const offset=(i-15)*.96, x=cx+offset,z=-34.2-.16*Math.abs(offset)-1.3*Math.sin(i*.71)**2;
  const h=1.6+2.4*Math.sin(i*.83)**2+1.85*Math.sin(i*.21+.6)**2;
  const base=height(x,z);
  columns.push([x,z,.87+(i%3)*.19,h,.95,i*.69,.055*Math.sin(i),base+h*.45,hues[i%hues.length]]);
  if(i%4!==0){
   const seam=.44+h*.18;
   coal.push([x,z+.49,.033,seam,.075,i*.05,-.15,base+h*.52,i%3===0?0xe88942:0xaf6643]);
  }
  if(i%3===0)trim.push([x+.28,z-.18,.38,.55,.39,i*.7,.19,base+h*.9,0x69718b]);
 }
 // Foothills to each side of the rock wall, outside the 13m lateral player bound.
 for(const side of [-1,1])for(let i=0;i<8;i++){
  const x=side*(14.2+i*.35),z=-30-i*.75,h=2.2+1.2*Math.sin(i*1.3)**2;
  columns.push([x,z,1.24,h,1.4,i*.41,side*.15,height(x,z)+h*.34,hues[i%hues.length]]);
 }
 add(new T.CylinderGeometry(.32,.66,1,6),new T.MeshLambertMaterial(),columns);
 add(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),coal);
 add(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({roughness:.58,metalness:.23}),trim);
 // Two thin layered ground strips, built once. Amber denotes old, inert glass, not a hazard.
 const dark=[],warm=[];
 function rail(points,width,target,raise){
  for(let i=1;i<points.length;i++){
   const [x0,z0]=points[i-1],[x1,z1]=points[i],l=Math.hypot(x1-x0,z1-z0),nx=(z1-z0)*width/l,nz=(x0-x1)*width/l;
   for(const [x,z,d] of [[x0,z0,-1],[x0,z0,1],[x1,z1,1],[x0,z0,-1],[x1,z1,1],[x1,z1,-1]]){
    const px=x+nx*d,pz=z+nz*d;target.push(px,height(px,pz)+raise,pz);
   }
  }
 }
 for(let i=0;i<13;i++){
  const theta=(i/13)*Math.PI*2+.08*Math.sin(i*17),line=[];
  for(let j=0;j<8;j++){
   const r=2.5+j*.48+.1*Math.sin(i+j*2),a=theta+.047*Math.sin(j*3+i);
   line.push([cx+r*Math.cos(a),CRUCIBLE_Z+r*Math.sin(a)]);
  }
  rail(line,.085,dark,.044);
  if(i%3!==1)rail(line.slice(1,6),.019,warm,.056);
 }
 for(const [vertices,color] of [[dark,0x231f26],[warm,0xbe744d]]){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  root.add(new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide})));
 }
 return root;
}
