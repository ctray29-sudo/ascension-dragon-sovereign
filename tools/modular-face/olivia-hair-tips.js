import * as T from './three.js';
import {attachTipTarget,sway} from './hair-tip-module.js';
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
const tip=attachTipTarget(alphaMesh,head);
const mixer=new T.AnimationMixer(root);
const clip=n=>{const c=gltf.animations.find(a=>a.name===n);if(!c)throw Error('Missing '+n);return c;};
const iw=clip('Idle'), ww=clip('Walk');
const idle=mixer.clipAction(iw).play(), walk=mixer.clipAction(ww).play();
idle.paused=true; walk.paused=true;
const cam=new T.PerspectiveCamera(30,innerWidth/innerHeight,.01,20);
const axis=V(0,1,0),q=new T.Quaternion();
const controls={};
let priorHeadTurn=0;
window.pose=(step,yaw=0,blink=0,faceTurn=0,framing='close',ease=0,flex=0)=>{
 const u=T.MathUtils.clamp(step,0,1), w=1-ease;
 idle.time=.50+u;walk.time=.001+u*(ww.duration-.002);
 idle.setEffectiveWeight(ease);walk.setEffectiveWeight(w);
 // Undo the manual offset before mixer evaluation, including repeated phases.
 head.quaternion.multiply(q.setFromAxisAngle(axis,-priorHeadTurn));
 mixer.update(0);
 root.rotation.y=yaw;
 const relax=.045;
 for(const {m,n,k} of chans){
  const lower=n.toLowerCase();
  m.morphTargetInfluences[k]=lower.includes('blink')?blink:lower.includes('squint')?relax:0;
 }
 head.quaternion.multiply(q.setFromAxisAngle(axis,faceTurn));
 priorHeadTurn=faceTurn;
 alphaMesh.morphTargetInfluences[tip.index]=flex;
 s.updateMatrixWorld(true);
 const hp=head.getWorldPosition(V());
 const t=framing==='full'?V(hp.x*.55,.86,hp.z*.55):V(hp.x,hp.y+(framing==='rear'?-.04:.067),hp.z);
 const d=framing==='full'?4.55:framing==='rear'?.97:.78;
 const az=framing==='full'?-.49+.16*yaw:framing==='rear'?yaw+2.56:.64*yaw;
 cam.position.copy(t).add(V(d*Math.sin(az),framing==='full'?.21:.027,d*Math.cos(az)));cam.lookAt(t);r.render(s,cam);
 controls.head=hp.toArray();controls.hips=hips.getWorldPosition(V()).toArray();
 controls.feet=[left.getWorldPosition(V()).toArray(),right.getWorldPosition(V()).toArray()];
 controls.blink=chans.filter(c=>c.n.toLowerCase().includes('blink')).map(c=>c.m.morphTargetInfluences[c.k]);
 return {...controls, triangles:r.info.render.triangles};
};
window.sway=sway;
window.inspectTips=()=>{
 const pose=[.44,.56,.90,.21,'close',0];
 window.pose(...pose,0);
 const sample=Array.from(tip.field,(_,i)=>alphaMesh.getVertexPosition(i,V()).applyMatrix4(alphaMesh.matrixWorld));
 const endPose=window.pose(...pose,-1);
 let kept=0,tips=0,rootsDelta=0,tipsDelta=0;
 for(let i=0;i<sample.length;i++){
  const d=alphaMesh.getVertexPosition(i,V()).applyMatrix4(alphaMesh.matrixWorld).distanceTo(sample[i]);
  if(tip.field[i]===0){kept++;rootsDelta=Math.max(rootsDelta,d);}
  if(tip.field[i]>.65){tips++;tipsDelta=Math.max(tipsDelta,d);}
 }
 return {kept,tips,rootsDelta,tipsDelta,total:sample.length,blink:endPose.blink,webgl2:r.capabilities.isWebGL2,
 yMin:tip.ymin, fadeTop:tip.fadeTop,
 aroundTurn:[sway(0),sway(.32),sway(.52),sway(.82),sway(1)]};
};
window.pose(.18,0,0,0,'full');
document.body.dataset.ready='1';
