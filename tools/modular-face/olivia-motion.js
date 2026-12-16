import * as T from './three.js';
import {GLTFLoader} from './loaders/GLTFLoader.js';
const name='olivia_smart';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), s=new T.Scene();
s.background=new T.Color(0x262831);
const r=new T.WebGLRenderer({antialias:true});r.setSize(innerWidth,innerHeight);
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.02;document.body.append(r.domElement);
s.add(new T.HemisphereLight(0xe4efff,0x736554,1.25));
for(const [c,i,x,y,z] of [[0xffe9d5,2.15,2,4,4],[0xdaebff,.88,-4,1,4],[0xffd8ad,1.95,-2,3,-4]]){
 const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);s.add(l);
}
const gltf=await new GLTFLoader().loadAsync('./candidates/rocket-'+name+'.glb');
const root=gltf.scene;s.add(root);s.updateMatrixWorld(true);
const bounds=new T.Box3().setFromObject(root,true),h=bounds.getSize(V()).y;
if(!(h>0&&h<1000))throw Error('Invalid avatar bounds');

const head=root.getObjectsByProperty('isBone',true).find(o=>/head$/i.test(o.name));
if(!head)throw Error('Missing head joint: '+root.getObjectsByProperty('isBone',true).map(b=>b.name).join(','));
const bones=root.getObjectsByProperty('isBone',true);
const find=key=>bones.find(b=>b.name.toLowerCase().endsWith(key));
const hips=find('hips'),left=find('leftfoot'),right=find('rightfoot'),hair=find('hair');
if(!hips||!left||!right)throw Error('Olivia is missing required pose joints');
const masks=['blink','lookin','lookout','squint','widel','wider'];
const ms=root.getObjectsByProperty('isMesh',true);
// GLB packs multiple clothing options that are hidden by the source app.
const formal=new Set(['Body','Hair','Outfit_formal','Skin_formal','Shoes']);
for(const m of ms)m.visible=formal.has(m.name);
if(ms.filter(m=>m.visible).length!==formal.size)throw Error(ms.map(x=>x.name).join(','));
const chans=ms.flatMap(m=>Object.entries(m.morphTargetDictionary??{}).filter(([n])=>masks.some(s=>n.toLowerCase().includes(s))).map(([n,k])=>({m,n,k})));
const headMesh=ms.find(m=>m.material.name==='f018_head'&&m.isSkinnedMesh);
const alphaMesh=ms.find(m=>m.material.name==='f018_opacity'&&m.isSkinnedMesh);
if(!headMesh||!alphaMesh)throw Error('Missing face or hair material slots');
const mixer=new T.AnimationMixer(root);
const clip=n=>{const c=gltf.animations.find(a=>a.name===n);if(!c)throw Error('Missing '+n);return c;};
const iw=clip('Idle'), ww=clip('Walk');
const idle=mixer.clipAction(iw).play(), walk=mixer.clipAction(ww).play();
idle.paused=true; walk.paused=true;
const cam=new T.PerspectiveCamera(30,innerWidth/innerHeight,.01,20);
const axis=V(0,1,0),q=new T.Quaternion();
const hairIndex=alphaMesh.skeleton.bones.indexOf(hair);
const highlight=alphaMesh.geometry.attributes.skinIndex,weights=alphaMesh.geometry.attributes.skinWeight;
const hairPoints=[];
for(let i=0;i<highlight.count;i++)for(let j=0;j<4;j++){
 if(hairIndex>=0 && highlight.array[i*4+j]===hairIndex&&weights.array[i*4+j]>.4){hairPoints.push(i);break;}
}
const controls={};
window.pose=(step,yaw=0,blink=0,faceTurn=0,framing='close',ease=0,flex=0)=>{
 const u=T.MathUtils.clamp(step,0,1), w=1-ease;
 idle.time=.50+u;walk.time=.001+u*(ww.duration-.002);
 idle.setEffectiveWeight(ease);walk.setEffectiveWeight(w);
 mixer.update(0);
 root.rotation.y=yaw;
 const relax=.045;
 for(const {m,n,k} of chans){
  const lower=n.toLowerCase();
  m.morphTargetInfluences[k]=lower.includes('blink')?blink:lower.includes('squint')?relax:0;
 }
 head.quaternion.multiply(q.setFromAxisAngle(axis,faceTurn));
 if(hair&&flex)hair.quaternion.multiply(q.setFromAxisAngle(V(0,0,1),flex));
 s.updateMatrixWorld(true);
 const hp=head.getWorldPosition(V());
 const t=framing==='full'?V(hp.x*.55,.86,hp.z*.55):V(hp.x,hp.y+.067,hp.z);
 const d=framing==='full'?4.55:.78;
 const az=framing==='full'?-.49+.16*yaw:.64*yaw;
 cam.position.copy(t).add(V(d*Math.sin(az),framing==='full'?.21:.027,d*Math.cos(az)));cam.lookAt(t);r.render(s,cam);
 controls.head=hp.toArray();controls.hips=hips.getWorldPosition(V()).toArray();
 controls.feet=[left.getWorldPosition(V()).toArray(),right.getWorldPosition(V()).toArray()];
 controls.blink=chans.filter(c=>c.n.toLowerCase().includes('blink')).map(c=>c.m.morphTargetInfluences[c.k]);
 return {...controls, triangles:r.info.render.triangles};
};
window.inspectMotion=()=>{
 const a=window.pose(.12,0,0,0,'full'),b=window.pose(.62,0,0,0,'full');
 const poseA=a.feet.map((p,i)=>V(...p).distanceTo(V(...b.feet[i])));
 const hairPositions=phase=>{
  window.pose(phase,0,0,0,'close');
  const n=alphaMesh.geometry.attributes.position.count, data=[],inv=head.matrixWorld.clone().invert();
  for(let i=0;i<n;i+=Math.max(1,Math.floor(n/512)))data.push(alphaMesh.getVertexPosition(i,V()).applyMatrix4(alphaMesh.matrixWorld).applyMatrix4(inv));
  return data;
 };
 const relA=hairPositions(.12),relB=hairPositions(.62);
 const relative=relA.map((v,i)=>v.distanceTo(relB[i]));
 const c=window.pose(.38,0,0),p1=hairPoints.slice(0,500).map(i=>alphaMesh.getVertexPosition(i,V()).toArray());
 window.pose(.38,0,0,0,'close',0,.12);
 const hairDelta=Math.max(0,...hairPoints.slice(0,500).map((i,j)=>alphaMesh.getVertexPosition(i,V()).distanceTo(V(...p1[j]))));
 return {poseA,headDelta:V(...a.head).distanceTo(V(...b.head)),hipZ:[a.hips[2],b.hips[2]],
   relativeHairMax:Math.max(...relative),relativeHairMean:relative.reduce((a,b)=>a+b,0)/relative.length,relativeHairSamples:relative.length,visibleMeshes:ms.filter(m=>m.visible).map(m=>m.name),walkSeconds:ww.duration,idleSeconds:iw.duration,walkHairChannels:ww.tracks.filter(t=>/^Hair[.]/i.test(t.name)).map(t=>t.name),hasHairJoint:!!hair,hairWeightedVertices:hairPoints.length,hairDelta,webgl2:r.capabilities.isWebGL2};
};
window.pose(.18,0,0,0,'full');
document.body.dataset.ready='1';
