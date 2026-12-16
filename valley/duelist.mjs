// Original fitted scale-coat, kept on the existing animated Dragonbound rig.
export function buildDuelist(T,rig,arms,materials){
 const {leather,lining,bronze}=materials;
 const meshes=[];
 function add(parent,geometry,material){
  const mesh=new T.Mesh(geometry,material);parent.add(mesh);meshes.push(mesh);return mesh;
 }
 function grid(rows,segments,fn){
  const points=[],uv=[],faces=[];
  for(let r=0;r<=rows;r++)for(let i=0;i<=segments;i++){
   points.push(...fn(r/rows,i/segments));uv.push(i/segments,r/rows);
   if(r&&i){const j=r*(segments+1)+i,k=j-segments-1;faces.push(k-1,k,j-1,k,j,j-1);}
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();
  return g;
 }
 const torso=(t,u)=>{
  const w=.135+.036*Math.sin(Math.PI*t)-.024*Math.exp(-((t-.68)**2)/.04);
  return [w*u,1.335-.386*t,-.139-.025*(1-u*u)*Math.sin(Math.PI*t)-.004*Math.sin(t*29)];
 };
 add(rig,grid(16,16,(t,u)=>torso(t,u*2-1)),leather);
 for(const side of [-1,1]){
  const trim=grid(14,2,(t,u)=>{
   const v=side*(.13+.47*t+.09*Math.sin(t*Math.PI)+(u-.5)*.049);
   const [x,y,z]=torso(t,v);return [x,y,z-.009];
  });
  add(rig,trim,bronze);
 }
 const waistBand=grid(1,24,(t,u)=>{
  const a=u*Math.PI*2;return [.174*Math.cos(a),.974+.041*t,.129*Math.sin(a)];
 });
 add(rig,waistBand,lining);
 const hipFlaps=[];
 for(const side of [-1,1]){
  const flap=new T.Group();flap.position.set(side*.12,.981,.005);rig.add(flap);
  const shell=grid(10,12,(t,u)=>{
   const a=(u-.5)*2.65-.10*side;
   const x=side*(.015+.046*t)+.104*Math.cos(a)*side;
   return [x,-.3*t+.057*t*Math.abs(Math.sin(a)),.145*Math.sin(a)*(1+.16*t)];
  });
  add(flap,shell,leather);hipFlaps.push(flap);
  const seam=grid(2,12,(t,u)=>{
   const a=(u-.5)*2.65-.10*side, w=.97-.085*t;
   return [side*(.015+.046*w)+.108*Math.cos(a)*side,-.30*w+.057*w*Math.abs(Math.sin(a)),.149*Math.sin(a)*(1+.16*w)];
  });
  add(flap,seam,bronze);
 }
 const armShell=(tier,t,u)=>{
  const a=(u-.5)*Math.PI*1.16;
  const r=.105-.012*tier-.015*t;
  return [r*Math.cos(a),.061-tier*.046-t*.043+.05*Math.cos(a),r*Math.sin(a)*1.2];
 };
 for(let tier=0;tier<3;tier++){
  const plate=add(arms[1],grid(3,14,(t,u)=>armShell(tier,t,u)),tier===1?bronze:leather);
  plate.rotation.y=.08;
 }
 for(const x of [-.038,.038]){
  const rivet=add(rig,new T.SphereGeometry(.013,8,6),bronze);
  rivet.position.set(x,.997,-.144);rivet.scale.z=.47;
 }
 function animate(speed,time,gesture,roll){
  hipFlaps.forEach((flap,i)=>{
   flap.rotation.x=roll>0?-.18:-.12*speed+.06*Math.sin(time*7+i*Math.PI)*speed-.05*gesture;
   flap.rotation.z=(i===0?-1:1)*(.045+.065*speed);
  });
 }
 return {meshes,hipFlaps,animate};
}
