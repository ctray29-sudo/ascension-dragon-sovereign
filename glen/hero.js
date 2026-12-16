import * as T from '../valley/three.js'
const V=T.Vector3, Q=T.Quaternion
const {PI,sin,cos}=Math
const gold=new T.MeshStandardMaterial({color:0xffce72,roughness:.32,metalness:.34})
const stone=new T.MeshStandardMaterial({color:0x35fbff,emissive:0x075466,roughness:.12})
const enamel=new T.MeshStandardMaterial({color:0x152037,roughness:.31,metalness:.23})

function ornaments(bones,origin){
 const offset=(i,x,y,z)=>new V(x,y,z).sub(origin[i])
 function jewel(i,x,y,z,r){
  const m=new T.Mesh(new T.OctahedronGeometry(r),stone)
  m.scale.y=1.8;m.position.copy(offset(i,x,y,z));bones[i].add(m)
 }
 function arc(i,points,r){
  const curve=new T.CatmullRomCurve3(points.map(p=>offset(i,...p)))
  bones[i].add(new T.Mesh(new T.TubeGeometry(curve,points.length*3,r,6),gold))
 }
 for(const s of [-1,1]){
  arc(7,[[0,7.11,1.36],[.19*s,7.22,1.34],[.45*s,7.31,1.2],[.68*s,7.42,.84],[.76*s,7.44,.43]],.022)
  arc(7,[[0,7.2,1.34],[.34*s,7.43,1.19],[.48*s,7.58,1.01],[.42*s,7.3,1.23]],.018)
  arc(7,[[.73*s,6.52,.39],[.78*s,6.32,.42],[.75*s,6.14,.43]],.015)
  jewel(7,.75*s,6.13,.43,.064)
  const i=s>0?8:14
  for(let k=0;k<3;k++){
   const cap=new T.Mesh(new T.SphereGeometry(1,24,10,0,2*PI,0,1.36),enamel)
   cap.scale.set(.61-k*.045,.49,.69-k*.03);cap.position.set(s*.12, .025+k*.105,0)
   bones[i].add(cap)
   const rim=new T.Mesh(new T.TorusGeometry(1,.037,6,32),gold)
   rim.scale.set(cap.scale.x*.98,cap.scale.z*.98,.6);rim.position.copy(cap.position);rim.position.y+=.105
   rim.rotation.x=PI/2;bones[i].add(rim)
  }
  for(let d=0;d<2;d++){
   arc(5,[[0,4.14-d*.17,1.52],[s*.48,4.41-d*.12,1.21],[s*1.02,4.75,.89],[s*1.42,4.86,.47]],.022)
  }
 }
 jewel(7,0,7.15,1.377,.066);jewel(5,0,3.94,1.58,.132)
}
export async function createHero(texture){
 const [rig,data,...maps]=await Promise.all([
  fetch('./rig.json').then(r=>r.json()),fetch('./sovereign.bin').then(r=>r.arrayBuffer()),
  ...['young_lightskinned_female_diffuse','bluegreen_eye','eyebrow003','eyelashes01'].map(p=>texture('../portraits/'+p+'.webp')),texture('./hair.webp'),texture('./boots.webp'),texture('./gown.webp')
 ])
 const figure=new T.Group(),body=new T.Group()
 figure.add(body);body.scale.setScalar(.108)
 const origin=rig.bones.map(b=>new V(...b[2]))
 const bones=rig.bones.map(([name])=>Object.assign(new T.Bone(),{name}))
 rig.bones.forEach(([,parent],i)=>{
  bones[i].position.copy(origin[i])
  if(parent>=0)bones[i].position.sub(origin[parent])
  ;(bones[parent]||body).add(bones[i])
 })
 maps[6].wrapS=T.RepeatWrapping
 const suit=new T.MeshStandardMaterial({map:maps[6],side:T.DoubleSide,roughness:.58})
 suit.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vMapUv=vec2(0.5+atan(position.x,position.z-.38)*.31831,clamp((position.y+8.2)/13.87,.001,.999));`)
 }
 const mat={
  face:new T.MeshStandardMaterial({map:maps[0],roughness:.74}),
  gown:suit,boots:new T.MeshStandardMaterial({map:maps[5],roughness:.6}),
  eyes:new T.MeshStandardMaterial({map:maps[1],alphaTest:.5,roughness:.18}),
 }
 for(const [i,name] of ['brows','lashes','hair'].entries()){
  mat[name]=new T.MeshStandardMaterial({map:maps[i+2],alphaTest:.38,side:T.DoubleSide,roughness:.59})
 }
 const skeleton=new T.Skeleton(bones)
 let off=0
 function read(type,n){
  const array=new type(data,off,n);off+=array.byteLength;return array
 }
 for(const [name,n,m] of rig.parts){
  const geo=new T.BufferGeometry()
  for(const [attr,size] of [['position',3],['normal',3],['uv',2],['skinWeight',4],['skinIndex',4]]){
   geo.setAttribute(attr,new T.BufferAttribute(read(attr==='skinIndex'?Uint8Array:Float32Array,n*size),size))
  }
  geo.setIndex(new T.BufferAttribute(read(Uint16Array,m),1));off=(off+3)&~3
  const part=new T.SkinnedMesh(geo,mat[name])
  part.name=name;part.frustumCulled=false
  body.add(part)
  part.bind(skeleton,new T.Matrix4())
 }
 if(off!==data.byteLength)throw Error('Rig payload mismatch')
 ornaments(bones,origin)
 // Inverses are in the authored decimetre bind space, before scene scaling.
 bones.forEach((b,i)=>skeleton.boneInverses[i].makeTranslation(...origin[i].clone().negate().toArray()))
 let phase=0,blend=0
 const rest=i=>origin[i+1].clone().sub(origin[i]).normalize()
 const align=(i,x,y,z)=>new Q().setFromUnitVectors(rest(i),new V(x,y,z).normalize())
 const limbs=[8,14].map((i,n)=>{
  const s=n?-1:1
  const arm=align(i,s*.18,-1,-.05),forearm=align(i+1,s*.12,-1,.32)
  const thigh=align(i+3,s*.015,-1,.09),shin=align(i+4,s*.03,-1,-.09)
  return {i,s,arm,forearm,thigh,shin}
 })
 const X=new V(1,0,0),turn=a=>new Q().setFromAxisAngle(X,a)
 function pose(dt,motion,t){
  blend=T.MathUtils.damp(blend,motion,12,dt)
  phase+=dt*blend*9
  const lift=Math.abs(sin(phase))*blend
  body.position.y=.916+.043*lift
  bones[0].rotation.y=.08*sin(phase)*blend
  bones[4].rotation.set(.009*sin(t*2),-.16*sin(phase)*blend,.014*sin(t))
  bones[7].rotation.set(.026*sin(t*1.6),.09*cos(t*.63)+.07*sin(phase)*blend,.02*cos(t*.7))
  for(const {i,s,arm,forearm,thigh,shin} of limbs){
   const step=s*sin(phase)*blend,knee=max0(-s*cos(phase))*blend*.77
   const upper=turn(.38*step+.025*sin(t*2)).multiply(arm)
   const lower=turn(.38*step-.18*blend).multiply(forearm)
   bones[i].quaternion.copy(upper)
   bones[i+1].quaternion.copy(upper.invert().multiply(lower))
   const hip=turn(-.54*step-.42*knee).multiply(thigh)
   const calf=turn(-.54*step+.66*knee).multiply(shin)
   bones[i+3].quaternion.copy(hip)
   bones[i+4].quaternion.copy(hip.invert().multiply(calf))
   bones[i+5].quaternion.copy(calf.invert().multiply(turn(.55*knee)))
  }
 }
 function max0(v){return Math.max(0,v)}
 pose(0,0,0)
 return {figure,pose}
}
