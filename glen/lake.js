import * as T from '../valley/three.js'
import {createHero} from './hero.js'
const {sin,cos,min,max,PI,abs,hypot}=Math
const {clamp,damp,smoothstep}=T.MathUtils
const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
const context=canvas.getContext('webgl2',{antialias:false,alpha:false})
if(!context)throw Error('WebGL2 unavailable')
const renderer=new T.WebGLRenderer({canvas,context})
const camera=new T.PerspectiveCamera(43,1,.04,160),scene=new T.Scene()
const loader=new T.TextureLoader()
async function texture(file){
 const map=await loader.loadAsync(file);map.colorSpace=T.SRGBColorSpace;return map
}
const [{figure,pose},sky,soil,trail]=await Promise.all([
 createHero(texture),texture('./horizon.webp'),texture('../valley/aerial_grass_rock.webp'),texture('../valley/rocky_trail.webp')
])
scene.add(figure)
function mesh(geometry,material){
 const obj=new T.Mesh(geometry,material);scene.add(obj);return obj
}
const hemi=new T.HemisphereLight(0xfff1de,0xe5c6cf,1.48)
scene.add(hemi)
function light(color,power,x,y,z){
 const sun=new T.DirectionalLight(color,power);sun.position.set(x,y,z);scene.add(sun)
}
light(0xffddb2,2.05,4,5,4)
light(0xffdc96,3,-5,3,-5)
light(0xa6d6ff,.89,-4,2,1)
const tick={value:0}
const skyUV=`
uniform sampler2D horizon;
varying vec3 world;
vec2 skyUV(vec3 d){
 float angle=atan(d.x,-d.z);
 float u=.5+.5*sin(angle+.22);
 return vec2(u,.49+atan(d.y,length(d.xz))*.55);
}`
const vert=`varying vec3 world;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 world=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const backdrop=mesh(new T.SphereGeometry(105,30,18),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,vertexShader:vert,uniforms:{horizon:{value:sky}},
 fragmentShader:skyUV+`
 void main(){
 vec2 uv=skyUV(world-cameraPosition);
 gl_FragColor=texture2D(horizon,uv);
 #include <colorspace_fragment>
 }`
}))
backdrop.renderOrder=-1
const lake=mesh(new T.PlaneGeometry(155,155).rotateX(-PI/2),new T.ShaderMaterial({
 vertexShader:vert,uniforms:{horizon:{value:sky},time:tick},
 fragmentShader:skyUV+`
 uniform float time;
 void main(){
 vec3 ray=normalize(world-cameraPosition);
 vec2 p=world.xz;
 float n=sin(p.y*21.+sin(p.x*4.+time)*1.9+time*1.5)+.6*cos(dot(p,vec2(4.,32.))-time*2.+sin(8.*p.x));
 vec2 offset=vec2(.003*n,.009*n)*smoothstep(.01,.25,-ray.y);
 vec3 image=texture2D(horizon,skyUV(ray)+offset).rgb;
 float sparkle=pow(max(0.,n*.63),12.)*.42;
 vec3 water=mix(image,vec3(.007,.25,.26),smoothstep(.03,.45,-ray.y)*.53);
 gl_FragColor=vec4(water+sparkle,1.);
 #include <colorspace_fragment>
 }`
}))
lake.position.y=-.43
scene.fog=new T.FogExp2(0xe4d6c8,.021)
let seed=298
function rand(){seed=Math.imul(48271,seed)>>>0;return seed/4294967296}
const path=z=>1.3*sin(z*.51)
const bank=(x,z)=>hypot(x*.86,z*.72)+sin(z*.64)*1.12+.49*cos(x*.72)
const ground=(x,z)=>.18*cos(z*.46)+.14*sin(.75*x+.32*z)+.039*sin(x*2-z)*sin(z*.9)-max(0,bank(x,z)-7.6)*.57
const geo=new T.PlaneGeometry(28,32,130,140).rotateX(-PI/2)
const p=geo.attributes.position,colors=[],mixes=[]
for(let i=0;i<p.count;i++){
 const x=p.getX(i),z=p.getZ(i),y=ground(x,z)
 p.setY(i,y,z)
 const light=.79+.15*sin(x*3+z*1.51)+.045*cos(x*5-z*4)+.07*rand()
 colors.push(light,light*.99,light*.75)
 mixes.push(smoothstep(abs(x-path(z))+rand()*.42,.56,1.6))
}
geo.computeVertexNormals()
geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
geo.setAttribute('field',new T.Float32BufferAttribute(mixes,1))
for(const m of [soil,trail]){m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=2}
const terrain=new T.MeshLambertMaterial({map:soil,vertexColors:true})
terrain.onBeforeCompile=s=>{
 s.uniforms.trail={value:trail}
 s.vertexShader='attribute float field;varying float blend;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nblend=field;')
 s.fragmentShader='uniform sampler2D trail;varying float blend;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 vec2 st=vMapUv*vec2(7.,8.);
 diffuseColor*=mix(texture2D(trail,st),texture2D(map,st*.68)*vec4(.67,1.,.92,1.),blend);`)
}
mesh(geo,terrain)
function painted(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m
}
const shade=painted(128,128,g=>{
 const a=g.createRadialGradient(64,64,0,64,64,64)
 a.addColorStop(0,'#150f23e0');a.addColorStop(.44,'#140e1880');a.addColorStop(1,'#120c1900')
 g.fillStyle=a;g.fillRect(0,0,128,128)
})
const shadow=mesh(new T.PlaneGeometry(1.6,1.6,8,8).rotateX(-PI/2),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
function scatter(geometry,mat,items){
 const m=new T.InstancedMesh(geometry,mat,items.length)
 const tr=new T.Object3D()
 items.forEach(([x,y,z,w,h,d,angle,color],i)=>{
  tr.position.set(x,y,z);tr.scale.set(w,h,d);tr.rotation.y=angle
  tr.updateMatrix();m.setMatrixAt(i,tr.matrix)
  if(color)m.setColorAt(i,new T.Color(color))
 })
 scene.add(m);return m
}
function plants(flower){
 const map=painted(256,256,g=>{
  for(let i=0;i<(flower?24:165);i++){
   const x=22+rand()*211,y=20+rand()*154,lean=rand()*70-35
   g.fillStyle=['#bfc769','#587738','#779442','#e3cb77'][i%4]
   g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x+lean*.2,y+32,x+lean,y)
   g.quadraticCurveTo(x+lean*.2+4,y+42,x+7,256);g.fill()
   if(!flower)continue
   for(let j=0;j<7;j++){
    g.fillStyle=['#9875dc','#5948a6','#b997ff','#ebceff'][j%4]
    g.beginPath();g.ellipse(x+lean+rand()*9-4,y-3*j,5-j*.29,4,0,0,2*PI);g.fill()
   }
  }
 })
 const items=[]
 for(let i=0;i<(flower?1450:4800);i++){
  const x=rand()*20-10,z=rand()*23-11.5
  if(bank(x,z)>8.35||abs(x-path(z))<.67+rand()*.61)continue
  if(flower&&sin(1.5*x-z)+cos(x+z*2)<.25)continue
  const h=(flower?.34:.18)+rand()*.32
  items.push([x,ground(x,z)+h*.37,z,h*1.38,h,1,i,'#fff6eb'])
 }
 scatter(new T.PlaneGeometry(),new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.48}),items)
}
plants(false);plants(true)
const rocks=[]
for(let i=0;i<380;i++){
 const a=rand()*PI*2,r=7.8+rand()*5,x=sin(a)*r*1.15,z=cos(a)*r*1.35
 const w=.1+rand()**3*1.2
 rocks.push([x,-.54,z,w,w*(.32+rand()*.7),w*.82,a,0xafabad])
}
scatter(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({map:trail}),rocks)
// Golden pollen across the meadow.
const seeds=new T.BufferGeometry()
seeds.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:155},()=>[rand()*21-10,rand()*3,rand()*20-10]).flat(),3))
const pollen=new T.Points(seeds,new T.PointsMaterial({color:0xffe798,size:.016,transparent:true,opacity:.73,depthWrite:false}))
scene.add(pollen)
const pad=$('pad'),stick=pad.firstElementChild,keys=new Set(),pointers=new Map()
let finger=null,dx=0,dy=0,yaw=0,elevation=.018,distance=2.05,requested=2.05,azimuth=.34
const span=()=>{const [a,b]=[...pointers.values()];return hypot(a.x-b.x,a.y-b.y)}
function zoom(amount){requested=clamp(amount,.68,5.5)}
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(requested*Math.exp(e.deltaY*.001))},{passive:false})
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
}
canvas.onpointermove=e=>{
 const a=pointers.get(e.pointerId)
 if(!a)return
 const n=pointers.size>1?span():0
 if(pointers.size===1){
  yaw-=(e.clientX-a.x)*.006
  elevation=clamp(elevation+(e.clientY-a.y)*.004,-.15,.88)
 }
 a.x=e.clientX;a.y=e.clientY
 if(n>0)zoom(requested*n/max(1,span()))
}
canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
function move(e){
 if(finger!==e.pointerId)return
 const r=pad.getBoundingClientRect(),radius=r.width*.32
 dx=(e.clientX-r.left-r.width*.5)/radius;dy=(e.clientY-r.top-r.height*.5)/radius
 const m=max(1,hypot(dx,dy));dx/=m;dy/=m
 stick.style.transform='translate('+dx*radius+'px,'+dy*radius+'px)'
}
pad.onpointerdown=e=>{if(finger===null){finger=e.pointerId;pad.setPointerCapture(finger);move(e)}}
pad.onpointermove=move
function clear(){finger=null;dx=dy=0;stick.style.transform=''}
pad.onlostpointercapture=clear
onkeydown=e=>{
 keys.add(e.code)
 if(e.code==='KeyF')$('stats').hidden=!$('stats').hidden
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();pointers.clear();clear()}
$('stats').hidden=!new URLSearchParams(location.search).has('stats')
let scale=1,resize=true
window.onresize=()=>resize=true
let last=0,elapsed=0,frames=0,seconds=0,speed=0,fast=0
const target=new T.Vector3(),side=new T.Vector3()
figure.position.z=2.8
const pos=figure.position
function frame(now){
 requestAnimationFrame(frame)
 const ms=last?now-last:0,dt=min(.065,ms*.001)
 last=now;seconds+=dt
 if(resize){
  const density=min(devicePixelRatio,1.45,Math.sqrt(1800000/(innerWidth*innerHeight)))*scale
  renderer.setSize(Math.floor(innerWidth*density),Math.floor(innerHeight*density),false)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();resize=false
 }
 const x=dx+keys.has('KeyD')-keys.has('KeyA'),z=dy+keys.has('KeyS')-keys.has('KeyW')
 const amount=min(1,hypot(x,z))
 if(amount>.08){
  const dir=yaw+Math.atan2(x,z)
  azimuth+=Math.atan2(sin(dir-azimuth),cos(dir-azimuth))*min(1,dt*12)
 }
 speed=damp(speed,amount>.08?amount:0,10,dt)
 const px=pos.x+sin(azimuth)*speed*2.05*dt,pz=pos.z+cos(azimuth)*speed*2.05*dt
 if(bank(px,pz)<7.82){pos.x=px;pos.z=pz}
 pos.y=ground(pos.x,pos.z)
 figure.rotation.y=azimuth
 pose(dt,speed,seconds)
 distance=damp(distance,max(requested,speed*3.6),5,dt)
 const close=1-smoothstep(distance,.75,3.1)
 target.set(pos.x,pos.y+.97+.66*close,pos.z)
 side.set(cos(yaw),0,-sin(yaw)).multiplyScalar(min(.16,camera.aspect*.12)*distance)
 target.add(side)
 camera.position.set(sin(yaw)*cos(elevation),sin(elevation),cos(yaw)*cos(elevation)).multiplyScalar(distance).add(target)
 camera.position.y=max(camera.position.y,ground(camera.position.x,camera.position.z)+.18)
 camera.lookAt(target)
 backdrop.position.copy(camera.position)
 tick.value=seconds
 pollen.position.set(.22*sin(seconds*.61),.17*sin(seconds),.28*cos(seconds*.48))
 shadow.position.set(pos.x,0,pos.z)
 const attr=shadow.geometry.attributes.position
 for(let i=0;i<attr.count;i++)attr.setY(i,ground(pos.x+attr.getX(i),pos.z+attr.getZ(i))+.022)
 attr.needsUpdate=true
 renderer.render(scene,camera)
 if(ms>0){elapsed+=ms;frames++}
 if(elapsed>=1000){
  const avg=elapsed/frames
  $('stats').textContent=Math.round(1000/avg)+' FPS · '+avg.toFixed(1)+' ms\n'+renderer.info.render.calls+' draws · '+renderer.info.render.triangles+' triangles\n'+canvas.width+' × '+canvas.height
  fast=avg<24?fast+1:0
  const next=clamp(scale+(avg>36?-.08:fast>=3?.04:0),.62,1)
  if(scale!==next){scale=next;fast=0;resize=true}
  frames=elapsed=0
 }
 if($('status').textContent)$('status').textContent=''
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('status').textContent='Graphics paused'})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
document.onvisibilitychange=()=>{last=elapsed=frames=0;onblur()}
setTimeout(()=>document.querySelector('footer').classList.add('fade'),7000)
requestAnimationFrame(frame)
