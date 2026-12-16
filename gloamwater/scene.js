import * as T from './three.js';
import {createVesper} from './vesper-lead.js';
import {createSovereign} from './sovereign-lead.js';
import {buildCitadel,duskDome} from './cinematic-set.js';
const frozen=new URLSearchParams(location.search).has('still');
let citadel;
const full=new URLSearchParams(location.search).has('full');
import {GLTFLoader} from './loaders/GLTFLoader.js';
import {RGBELoader} from './loaders/RGBELoader.js';
const c=document.querySelector('canvas'),s=new T.Scene(),state=document.querySelector('#state');
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), clamp=T.MathUtils.clamp, {sin,cos,exp,atan2,PI}=Math;
const cam=new T.PerspectiveCamera(40,1,.05,150), clock=new T.Clock(), gltf=new GLTFLoader(), imgs=new T.TextureLoader();
let renderer;
try {renderer=new T.WebGLRenderer({canvas:c,antialias:true,alpha:false,powerPreference:'high-performance'});}
catch {state.textContent='This scene needs WebGL2.';throw new Error('WebGL2 unavailable');}
renderer.setPixelRatio(Math.min(devicePixelRatio,full?1.3:1.0));
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
renderer.shadowMap.enabled=full;renderer.shadowMap.type=T.PCFSoftShadowMap;
s.background=new T.Color(0x9a9a86);s.fog=new T.FogExp2(0x536776,.029);
const size=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight,false);};size();addEventListener('resize',size);
s.add(new T.HemisphereLight(0x9bb7dd,0x463846,1.05));
const sun=new T.DirectionalLight(0xffc697,1.48);sun.position.set(-10,10,-5);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-17,right:17,top:15,bottom:-15,near:.5,far:42});
sun.shadow.normalBias=.035;sun.shadow.bias=-.00018;s.add(sun,sun.target);sun.target.position.set(0,0,-10);
const fill=new T.DirectionalLight(0x9eb5d4,.43);fill.position.set(2,3,6);s.add(fill);
const edge=new T.DirectionalLight(0xffcc93,.66);edge.position.set(6,2,-3);s.add(edge);
const loc=V(0,0,new URLSearchParams(location.search).has('gatecheck')?-14.8:1.8), vel=V(), desired=V(), cameraAt=V(-.5,1.35,0),focus=V(),cameraGoal=V();
let yaw=.02, pitch=.12,headAngle=.57,phase=0, weight=0;
const path=(x,z)=>.09*cos(z*.55)+.07*sin(x*.72+z*.22);
const groundGeo=new T.PlaneGeometry(33,39,50,56).rotateX(-PI/2).translate(0,0,-8);
const ground=groundGeo.attributes.position;
for(let i=0;i<ground.count;i++){
 const x=ground.getX(i),z=ground.getZ(i);
 ground.setY(i,path(x,z)+Math.max(0,Math.abs(x)-4)*.21+.22*Math.max(0,-17-z));
}
groundGeo.computeVertexNormals();
const tex=async (url,color=false)=>{
 const t=await imgs.loadAsync('./art/'+url);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(10,12);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());if(color)t.colorSpace=T.SRGBColorSpace;return t;
};
const hero=new T.Group(), art=new T.Group();s.add(hero);hero.add(art);let bones={},mixer,idleClip,walkClip,bespoke;
function meshRoot(model,parent,x,y,z,w,h,d,angle=0){
 model.position.set(x,y,z);model.scale.multiply(V(w,h,d));model.rotation.y=angle;
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 parent.add(model);
}
function normalizeMesh(model, targetHeight, fitWidth=false){
 model.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(model,true),dim=box.getSize(V()),center=box.getCenter(V());
 const shell=new T.Group();shell.add(model);
 model.position.sub(V(center.x,box.min.y,center.z));
 shell.scale.setScalar(targetHeight/(fitWidth?Math.max(dim.x,dim.y,dim.z):dim.y));return shell;
}
function addMist(){
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:{value:0}},vertexShader:
  'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:
  'varying vec2 v;uniform float time;void main(){vec2 p=(v-.5)*2.;float a=exp(-dot(p*p,vec2(2.,6.)))*smoothstep(1.,.25,abs(p.x))*smoothstep(1.,.25,abs(p.y));a*=.09+.026*sin(10.*p.x+4.*p.y+time*.15);gl_FragColor=vec4(.53,.67,.65,a*.72);}'});
 for(const [x,z,w,h] of [[-5,-8,15,3.4],[2,-13,18,4.5],[0,-20,30,7],[3,-25,21,9]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,1.4,z);s.add(m);}return mat;
}
const fog=addMist();
const count=28,dustPositions=new Float32Array(count*3);
const dustGeo=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(dustPositions,3));
const dust=new T.Points(dustGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(18./-p.z,1.,4.);gl_Position=projectionMatrix*p;}',
 fragmentShader:'void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.73,.39,.56*smoothstep(.5,.08,d));}'}));
dust.frustumCulled=false;s.add(dust);
const keys=new Set();addEventListener('keydown',e=>{if(/^Arrow|^Key[WASD]$/.test(e.code)){keys.add(e.code);e.preventDefault();}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
const pad=document.querySelector('#pad'),knob=pad.firstChild;let pid=null,aim=null,jx=0,jy=0,lx=0,ly=0;
function stick(e){const r=pad.getBoundingClientRect(),x=(e.clientX-r.x-r.width/2)/33,y=(e.clientY-r.y-r.height/2)/33,d=Math.max(1,Math.hypot(x,y));jx=x/d;jy=y/d;knob.style.transform='translate('+jx*29+'px,'+jy*29+'px)';}
pad.onpointerdown=e=>{if(pid!==null)return;pid=e.pointerId;pad.setPointerCapture(pid);stick(e);};pad.onpointermove=e=>{if(e.pointerId===pid)stick(e);};pad.onlostpointercapture=()=>{pid=null;jx=jy=0;knob.style.transform='';};
c.onpointerdown=e=>{if(aim!==null)return;aim=e.pointerId;lx=e.clientX;ly=e.clientY;c.setPointerCapture(aim);};c.onlostpointercapture=()=>aim=null;
c.onpointermove=e=>{if(e.pointerId===aim){yaw-=(e.clientX-lx)*.0055;pitch=clamp(pitch+(e.clientY-ly)*.003,-.05,.65);lx=e.clientX;ly=e.clientY;}};
const data=async()=>{
 const loadRain=()=>gltf.loadAsync('./art/rain.glb');
 const style=new URLSearchParams(location.search).get('look');
 const avatar=style==='rain'?loadRain():style==='sentinel'?gltf.loadAsync('./art/sentinel.glb').catch(loadRain):style==='gown'?createSovereign():createVesper();
 const [model,stone,cliff,base,normal,rough,hdr,fern,fir,leaf,grass,canopy,fortKit]=await Promise.all([
  avatar,gltf.loadAsync('./art/rock_moss_set_01/rock_moss_set_01_1k.gltf'),gltf.loadAsync('./art/cliff.glb'),
  tex('Diffuse.jpg',true),tex('nor_gl.jpg'),tex('Rough.jpg'),new RGBELoader().loadAsync('./art/forest.hdr'),gltf.loadAsync('./art/fern_02/fern_02_1k.gltf'),gltf.loadAsync('./art/trunk.glb'),tex('leaf-litter.jpg',true),gltf.loadAsync('./art/grass_medium_01/grass_medium_01_1k.gltf'),gltf.loadAsync('./art/forest-tree.glb'),gltf.loadAsync('./art/fort/modular_fort_01_1k.gltf')
 ]);
 hdr.mapping=T.EquirectangularReflectionMapping;s.environment=hdr;duskDome(s);
 const groundMaterial=new T.MeshStandardMaterial({map:base,normalMap:normal,roughnessMap:rough,roughness:.90,color:0xb2b4a1,envMapIntensity:.49});
 groundMaterial.onBeforeCompile=shader=>{
  shader.uniforms.leafColor={value:leaf};
  shader.vertexShader='varying vec2 terrainPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nterrainPosition=position.xz;');
  shader.fragmentShader='uniform sampler2D leafColor; varying vec2 terrainPosition;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 p=terrainPosition;
    float litter=smoothstep(1.07,2.72,abs(p.x+.26*sin(p.y*.8))+.29*sin(p.x*4.9+p.y*1.76));
    vec4 gravel=texture2D(map,vMapUv);
    vec4 leaves=texture2D(leafColor,p*.27);
    diffuseColor*=mix(gravel,leaves*vec4(.59,.68,.52,1.),litter);
  `);
 };
 const g=new T.Mesh(groundGeo,groundMaterial);
 g.receiveShadow=true;s.add(g);
 const bluff=normalizeMesh(cliff.scene,10.8,true);
 for(const [x,y,z,w,h,d,a] of (full?[[-12,-.75,-12,.85,1.45,.8,.1],[13,-1.0,-13,.85,1.65,.80,-.6],[-13,-.8,-24,1.1,1.9,.8,0],[13,-1,-26,1.25,2.1,1,2.7]]:[]))meshRoot(bluff.clone(),s,x,y,z,w,h,d,a);
 const pieces=stone.scene.children.filter(o=>o.type==='Mesh'||o.children.length);
 const scatterStone=(i,x,y,z,h,angle,lean,sx,sy,sz)=>{
  const part=pieces[i%pieces.length].clone();part.position.set(0,0,0);
  const stone=normalizeMesh(part,h,true);stone.scale.multiply(V(sx,sy,sz));stone.position.set(x,y,z);
  stone.rotation.set(0,angle,lean);stone.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});s.add(stone);
 };
 citadel=buildCitadel(s,fortKit.scene,(x,z)=>path(x,z)+Math.max(0,Math.abs(x)-4)*.21);
 document.body.dataset.modules=String(citadel.numModules);
 for(const [i,x,z,h,a] of [[0,-2.5,2,.95,1],[1,2.3,3.6,.77,1.2],[2,-3,-1.4,1.22,4],[3,3,-1.3,1.13,2],[4,-2.5,-4.7,1.33,3],[5,3.05,-5.6,1.66,4],[2,-2.4,-9,1.3,5],[1,2.8,-11.8,2.1,2],[0,-2.8,-14,1.5,.8],[4,2.7,-15.2,1.3,1]]){
  const part=pieces[i%pieces.length].clone();part.position.set(0,0,0);const mesh=normalizeMesh(part,h);
  mesh.position.set(x,path(x,z)-.17,z);mesh.rotation.y=a;
  mesh.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  s.add(mesh);
 }
 // Art-directed plant clusters frame the travel lane and preserve touch visibility.
 const placePlant=(scene,height,x,z,angle,shadow,fitWidth=false)=>{
  const f=normalizeMesh(scene.clone(),height,fitWidth);
  f.position.set(x,path(x,z)+Math.max(0,Math.abs(x)-4)*.21-.08,z);
  f.rotation.y=angle;f.traverse(o=>{if(o.isMesh){o.castShadow=shadow;o.receiveShadow=true;}});
  s.add(f);
 };
 for(const [x,z,h,a] of [[-2.2,4.3,.76,1.7],[2.35,2.5,.81,.1],[-1.95,.1,.57,2.6],[2.09,-1.1,.64,1.2],[-2.11,-4.6,.69,.8],[2.25,-5.9,.94,4.1],[-2.45,-8,.48,5.4],[2.33,-10.5,.72,2.3],[-2.1,-11.8,.64,3.9],[2.4,-14.2,.75,1.8],[-4,-6,.89,2.1],[-4.2,-9,1.19,3.1],[4.3,-10,1.12,2.2],[-3.9,-13,.99,3.4],[3.55,-2.7,.88,2.8],[-3.65,-1.9,.72,2.9]])
  placePlant(fern.scene,h,x,z,a,z>-6);
 for(const [x,z,len,a] of [[-5.3,0,4.3,1.6],[4.9,-7,3.9,1.8],[-4.8,-11.6,4.3,2.4],[5.3,-16,4.7,1]])
  placePlant(fir.scene,len,x,z,a,z>-8,true);
 // Real trees at staggered depths hide the terrain-to-HDR seam. Only the
 // nearest two contribute a bark shadow; cutout leaves avoid alpha sorting.
 const tree=normalizeMesh(canopy.scene,1);
 tree.traverse(o=>{
  if(!o.isMesh)return;
  const leaf=o.material.name.includes('leaves');
  if(leaf){o.material.alphaTest=.26;o.material.transparent=false;o.material.depthWrite=true;o.material.side=T.DoubleSide;}
  o.receiveShadow=true;
 });
 const units=[
  [-4.4,.75,7.0,.72,1.04], [5.20,-2.8,8.0,2.64,1.07],
  [-5.35,-6.3,8.9,4.51,1.16], [7.4,-9.1,7.2,1.17,.94],
  [-4.5,-12.3,8.2,2.70,.98], [6.8,-14.6,8.8,4.09,.94],
  [-8.5,-14.2,10.2,5.41,1.15], [-8.0,-20.2,8.45,2.51,1.2],
  [4.1,-23.1,10.1,.84,1.08], [8.5,-22.1,9.8,3.34,1.11]
 ];
 const grove=full?units:units.filter((_,i)=>[0,1,2,3,4,5].includes(i));
 for(const [x,z,h,a,w] of grove){
  const obj=tree.clone();obj.scale.multiply(V(h*w,h,h*w));
  obj.position.set(x,path(x,z)+Math.max(0,Math.abs(x)-4)*.21-.19,z);
  obj.rotation.y=a;
  obj.traverse(o=>{if(o.isMesh)o.castShadow=z>-4&&!o.material.name.includes('leaves');});
  s.add(obj);
 }
 document.body.dataset.grove=String(grove.length);
 // Reuse authored grass patches at the near and midground trail margins.
 const patches=[];
 grass.scene.traverse(o=>{if(!o.isMesh||!o.geometry.index)return;const tri=o.geometry.index.count/3;if(tri>=250&&tri<=1450)patches.push(o);});
 for(let i=0;i<(full?34:22)&&patches.length;i++){
  const z=4.15-i*.62,x=(i%2?1:-1)*(2.42+1.38*(.5+.5*sin(i*4.17)));
  const sprig=patches[i%patches.length].clone();sprig.position.set(0,0,0);sprig.rotation.set(0,0,0);sprig.scale.setScalar(1);
  const bunch=normalizeMesh(sprig,.25+.35*(.5+.5*cos(i*6.48)));
  bunch.rotation.y=i*2.4;bunch.position.set(x,path(x,z)-.03,z);
  s.add(bunch);
 }
 if(!full){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,3,32,32,32);
  g.addColorStop(0,'rgba(0,8,10,.52)');g.addColorStop(1,'rgba(0,8,10,0)');
  c.fillStyle=g;c.fillRect(0,0,64,64);
  const shadow=new T.Mesh(new T.PlaneGeometry(1.16,1.10).rotateX(-PI/2),
   new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}));
  shadow.position.y=.06;hero.add(shadow);
 }
 if(model.figure){bespoke=model;art.add(model.figure);document.body.dataset.avatar='sovereign';}
 else{
 const shell=normalizeMesh(model.scene,1.77);art.add(shell);
 hero.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;o.castShadow=true;}});
 hero.updateMatrixWorld(true);
 const idle=T.AnimationClip.findByName(model.animations,'Idle'),walk=T.AnimationClip.findByName(model.animations,'Walk');
 if(idle&&walk){
  mixer=new T.AnimationMixer(model.scene);
  idleClip=mixer.clipAction(idle).play();walkClip=mixer.clipAction(walk).play();
  walkClip.setEffectiveWeight(0);
  for(const mesh of model.scene.getObjectsByProperty('isSkinnedMesh',true)){
   for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
    if(/^Wrapper/.test(m.name)){m.color.multiply(new T.Color(0xc8b28a));m.roughness=.83;}
    if(/^Tunic/.test(m.name)){m.color.multiply(new T.Color(0x9fb6ab));m.roughness=.78;}
    if(/Arm guards/i.test(m.name)){m.color.multiply(new T.Color(0xc09c76));m.roughness=.69;}
   }
  }
  document.body.dataset.avatar='sentinel';
 }else{
 const bone=name=>hero.getObjectByName('DEF-'+name.replace('.','')) ?? hero.getObjectByName('DEF-'+name);
 // The authoring rig uses constraints between separate deform chains.
 // Rebuild the anatomical hierarchy in the export without changing bind transforms.
 for(const side of ['L','R']){
  const attach=(child,parent)=>{const o=bone(child+'.'+side),p=bone(parent+'.'+side);if(o&&p)p.attach(o);};
  attach('Forearm1','Upperarm1');attach('Hand','Forearm1');
  attach('Shin1','Thigh1');attach('Foot','Shin1');attach('Toe','Foot');
  for(const [joint,parent] of [['COR-Shin_Top','Shin1'],['COR-Shin_Bot','Shin1'],['COR-ShinCap','Shin1'],['COR-Thigh_Back','Thigh1']])attach(joint,parent);
 }
 for(const name of ['Pelvis','Spine3','Head','Scarf1','Scarf2','Scarf3',...['L','R'].flatMap(k=>['Thigh1','Shin1','Foot','Upperarm1','Forearm1','Hand'].map(v=>v+'.'+k))]){
  const o=bone(name);if(o)bones[name]=[o,o.quaternion.clone(),o.parent.getWorldQuaternion(new T.Quaternion()).invert()];
 }
 if(Object.keys(bones).length<15)throw new Error('Character skeleton did not load');
 document.body.dataset.avatar='rain';
 }

 }
 state.textContent='';document.body.dataset.ready='true';
 window.sceneShot=(kind='reveal')=>{
  hero.position.set(-.25,path(-.25,1),1);hero.rotation.y=2.94;if(mixer)mixer.update(.12);
  if(bespoke){
   const walking=kind==='stride';
   for(let i=0;i<(walking?14:1);i++)bespoke.pose(walking?.041:.12,walking?.92:0,kind==='blink'?2.62:1.2+i*.041);
  }
  if(kind==='portrait'||kind==='attire'||kind==='blink'||kind==='stride'||kind==='rear'){
   hero.position.set(.33,path(.33,-9.1),-9.1);hero.rotation.y=kind==='rear'?2.8:kind==='attire'||kind==='stride'?.45:.25;
  }
  const presets={
   reveal:[[3.1,2.18,6.6],[.40,2.7,-11.0]],
   threshold:[[-3.2,1.85,-4.2],[.6,2.25,-15.1]],
   portrait:[[1.00,1.54,-6.93],[.34,1.36,-9.10]],
   attire:[[2.36,1.64,-5.94],[.32,.96,-9.10]],
   rear:[[2.1,1.65,-6.65],[.32,1.07,-9.10]],
   stride:[[2.36,1.64,-5.94],[.32,.96,-9.10]],
   blink:[[1.00,1.54,-6.93],[.34,1.36,-9.10]],
   arch:[[1.3,1.78,-12.4],[.12,1.88,-17.1]],
  };const [pos,target]=presets[kind];cam.position.set(...pos);cam.lookAt(...target);citadel.update(2.1);
  renderer.render(s,cam);return {triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,modules:citadel.numModules,lead:bespoke?.info,poseMetrics:bespoke?.state?.(),webgl2:renderer.capabilities.isWebGL2};
 };
 if(frozen)window.sceneShot();else frame();
};
const q=new T.Quaternion(),xAxis=V(1,0,0),zAxis=V(0,0,1),yAxis=V(0,1,0);
function pose(name,axis,angle,add=false){
 const b=bones[name];if(!b)return;q.setFromAxisAngle(axis.clone().applyQuaternion(b[2]),angle);
 if(!add)b[0].quaternion.copy(b[1]);b[0].quaternion.premultiply(q);
}
// Aim skinned arm segments rather than relying on a specific bone roll.
const current=V(),joint=V(),target=V(),armDelta=new T.Quaternion(),armParent=new T.Quaternion(),facing=new T.Quaternion();
function armAim(name,child,x,y,z){
 const b=bones[name], end=bones[child]?.[0];if(!b||!end)return;
 const o=b[0];o.quaternion.copy(b[1]);
 o.getWorldPosition(joint);end.getWorldPosition(current);current.sub(joint).normalize();
 target.set(x,y,z).normalize().applyQuaternion(hero.getWorldQuaternion(facing));
 o.parent.getWorldQuaternion(armParent).invert();
 armDelta.setFromUnitVectors(current.applyQuaternion(armParent),target.applyQuaternion(armParent));
 o.quaternion.premultiply(armDelta);
}
function frame(){
 requestAnimationFrame(frame);
 const dt=Math.min(.06,clock.getDelta()),t=clock.elapsedTime;
 const x=jx+(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),
 z=jy+(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0), speed=Math.min(Math.hypot(x,z),1);
 desired.set(x*cos(yaw)+z*sin(yaw),0,z*cos(yaw)-x*sin(yaw));
 if(speed)desired.normalize().multiplyScalar(speed*(mixer?1.57:2.05));
 vel.lerp(desired,1-exp(-dt*10));
 loc.addScaledVector(vel,dt);loc.x=clamp(loc.x,-1.65,1.65);loc.z=clamp(loc.z,-19.6,5.5);
 const walk=Math.min(vel.length()/(mixer?1.57:2),1);weight+=(walk-weight)*(1-exp(-dt*9));phase+=dt*(2+walk*7);
 if(speed>.04){const a=atan2(vel.x,vel.z);headAngle+=atan2(sin(a-headAngle),cos(a-headAngle))*(1-exp(-dt*11));}
 hero.rotation.y=headAngle;hero.position.set(loc.x,path(loc.x,loc.z),loc.z);
 if(bespoke){bespoke.pose(dt,weight,t);document.body.dataset.anim=t.toFixed(3);}
 else if(mixer){
  idleClip.setEffectiveWeight(1-weight);
  walkClip.setEffectiveWeight(weight).setEffectiveTimeScale(Math.max(.44,walk));
  mixer.update(dt);
  document.body.dataset.anim=walkClip.time.toFixed(3);
 }else{
 art.position.y=.018*weight*(1-cos(phase*2));
 for(const [side,sign] of [['L',1],['R',-1]]){
  const stride=sin(phase)*sign*weight;
  pose('Thigh1.'+side,xAxis,.47*stride);pose('Shin1.'+side,xAxis,.40*Math.max(0,-stride));pose('Foot.'+side,xAxis,-.13*stride);
  armAim('Upperarm1.'+side,'Forearm1.'+side,sign*.20,-.98,-.05-.45*stride);
  armAim('Forearm1.'+side,'Hand.'+side,sign*.06,-.96,.12-.50*stride);
 }
 pose('Spine3',zAxis,sin(phase)*weight*.035);pose('Head',xAxis,sin(t*1.1)*.026);
 for(let j=1;j<=3;j++)pose('Scarf'+j,xAxis,sin(t*2.3-j*.5)*(.09+weight*.06));
 }
 const distance=3.82, horizontal=distance*cos(pitch);
 cameraGoal.set(loc.x+sin(yaw)*horizontal,1.21+distance*sin(pitch)+path(loc.x,loc.z),loc.z+cos(yaw)*horizontal);
 cam.position.lerp(cameraGoal,1-exp(-dt*9));focus.set(loc.x-.35*cos(yaw),1.03+path(loc.x,loc.z),loc.z+.35*sin(yaw));cameraAt.lerp(focus,1-exp(-dt*10));cam.lookAt(cameraAt);
 fog.uniforms.time.value=t;citadel.update(t);
 for(let i=0;i<count;i++){const j=i*3;dustPositions[j]=3.9*sin(i*7.1+t*.23);dustPositions[j+1]=.58+1.4*(.5+.5*cos(i*5.1+t*.56));dustPositions[j+2]=1.5-((i*.691)%16)+.4*sin(t*.4+i);}
 dustGeo.attributes.position.needsUpdate=true;
 renderer.render(s,cam);document.body.dataset.z=loc.z.toFixed(3);document.body.dataset.walk=weight.toFixed(3);
}
cam.position.set(1.3,2.3,5.8);data().catch(e=>{state.textContent='The scene did not load.';console.error(e);});
