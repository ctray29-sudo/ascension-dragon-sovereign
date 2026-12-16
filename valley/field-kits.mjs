// Original shapes for the two field pawns. The shoulder pieces share their arm pivots.
function panel(T,rows,width,fn){
 const p=[],uv=[],faces=[];
 for(let y=0;y<=rows;y++)for(let x=0;x<=width;x++){
  p.push(...fn(y/rows,x/width));uv.push(x/width,1-y/rows);
  if(x&&y){const i=y*(width+1)+x,j=i-width-1;faces.push(j-1,j,i-1,j,i,i-1);}
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces);geo.computeVertexNormals();
 return geo;
}
const PI=Math.PI;
export function buildFieldKit(T,rig,arms,elbows,kind){
 const guard=kind==='vanguard',pieces=[];
 const materials={
  shell:new T.MeshStandardMaterial({color:guard?0x687781:0x3e5946,roughness:guard?.49:.88,metalness:guard?.4:0,side:T.DoubleSide}),
  trim:new T.MeshStandardMaterial({color:guard?0xb5a178:0xae9565,roughness:.61,metalness:.25,side:T.DoubleSide}),
  cloth:new T.MeshStandardMaterial({color:guard?0x273d58:0x433028,roughness:.92,side:T.DoubleSide})
 };
 const add=(parent,geo,mat)=>{const mesh=new T.Mesh(geo,mat);parent.add(mesh);pieces.push(mesh);return mesh;};
 function chest(t,u){
  const spread=(guard?.21:.163)+Math.sin(t*PI)*.025-.041*t;
  const z=-(guard?.162:.145)-.026*Math.cos(u*PI/2)*Math.sin(t*PI)-.004*Math.cos(27*t);
  return [u*spread,1.359-.41*t,z];
 }
 add(rig,panel(T,15,18,(t,u)=>chest(t,u*2-1)),materials.shell);
 for(const side of [-1,1]){
  add(rig,panel(T,13,2,(t,u)=>{
   const [x,y,z]=chest(t,side*(.17+.54*t)+(u-.5)*.055);
   return [x,y,z-.006];
  }),materials.trim);
  for(let j=0;j<(guard?2:1);j++){
   add(arms[side===-1?0:1],panel(T,4,12,(t,u)=>{
    const a=(u-.5)*PI*1.5,r=(guard?.115:.09)-j*.012-t*.022;
    return [side*r*Math.cos(a),.084-.053*j-.079*t+.019*Math.cos(a),r*Math.sin(a)*1.22];
   }),j?materials.trim:materials.shell);
  }
 }
 const banner=new T.Group();banner.position.set(guard?0:.067,1.003,-.146);rig.add(banner);
 add(banner,panel(T,12,12,(t,u)=>{
  const a=u*2-1,w=(guard?.117:.115)*(1-.14*t);
  return [a*w+(guard?0:.07*t),-(guard?.415:.28)*t+(guard?.09:.11)*Math.abs(a)*t,-.018-.037*t-.017*Math.cos(a*8)*(t+.5)];
 }),materials.cloth);
 if(guard){
  const shield=new T.Group();shield.position.set(-.093,-.17,-.06);shield.rotation.z=-.12;elbows[0].add(shield);
  const outline=[[-.222,.235],[-.207,-.025],[-.119,-.224],[0,-.30],[.119,-.224],[.207,-.025],[.222,.235],[0,.292]];
  const shieldFace=(scale,depth)=>{
   const points=[0,0,depth-.05],faces=[];
   for(const [x,y] of outline)points.push(x*scale,y*scale,depth+.053*Math.abs(x/.222));
   for(let i=1;i<=outline.length;i++)faces.push(0,i,i===outline.length?1:i+1);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
   g.setIndex(faces);g.computeVertexNormals();return g;
  };
  add(shield,shieldFace(1,-.025),materials.trim);
  add(shield,shieldFace(.88,-.042),materials.cloth);
  const seal=add(shield,new T.OctahedronGeometry(.075),materials.shell);
  seal.scale.set(.83,.91,.41);seal.position.z=-.116;
 }else{
  add(rig,panel(T,12,2,(t,u)=>{
   const [x,y,z]=chest(t,.59-1.19*t+(u-.5)*.155);
   return [x,y,z-.017];
  }),materials.cloth);
 }
 return {pieces,materials,pose(speed,time,action){
  banner.rotation.x=-.13*speed+.037*Math.sin(time*7)*speed-.052*action;
 }};
}
