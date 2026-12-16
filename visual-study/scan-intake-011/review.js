import * as T from './three.js';
import {GLTFLoader} from './loaders/GLTFLoader.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const r=new T.WebGLRenderer({antialias:true,alpha:false});
r.setSize(innerWidth,innerHeight);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.18;
document.body.append(r.domElement);
const s=new T.Scene();s.background=new T.Color(0x242730);
s.add(new T.HemisphereLight(0xe1edff,0x706254,1.45));
for(const [color,i,x,y,z] of [[0xffdec7,2.7,2.8,4,4],[0xd7eaff,.9,-4,2,4],[0xffe5a2,2.1,2,2.5,-2]]){
 const l=new T.DirectionalLight(color,i);l.position.set(x,y,z);s.add(l);
}
const name=new URLSearchParams(location.search).get('asset');
if(!['attractor','attractor-lean'].includes(name))throw Error('Invalid candidate');
const gltf=await new GLTFLoader().loadAsync('./candidates/'+name+'.glb');
const actor=gltf.scene;actor.rotation.x=Math.PI/2;const obj=new T.Group();obj.add(actor);obj.updateMatrixWorld(true);
const box=new T.Box3().setFromObject(obj,true),height=box.max.y-box.min.y,mid=box.getCenter(V());
obj.position.sub(V(mid.x,box.min.y,mid.z));const pivot=new T.Group();pivot.scale.setScalar(1.77/height);pivot.add(obj);s.add(pivot);
const cam=new T.PerspectiveCamera(28,innerWidth/innerHeight,.02,30);
const mixer=new T.AnimationMixer(obj),clips=gltf.animations;
let action=null;
window.draw=(shot,angle=0,t=0,anim=false)=>{
 if(anim&&clips.length){const clip=clips.find(c=>/walk/i.test(c.name))??clips[0];if(!action)action=mixer.clipAction(clip).play();mixer.setTime(t);}
 if(!anim&&action){action.stop();action=null;}
 const close=shot==='head'||shot==='profile',y=close?1.575:.915,d=close?.82:4.4;
 cam.position.set(Math.sin(angle)*d,y+(close?.01:.06),Math.cos(angle)*d);
 cam.lookAt(0,y,0);r.render(s,cam);
};
document.body.dataset.skins=String(gltf.parser.json.skins?.length??0);
document.body.dataset.anims=clips.map(x=>x.name).join(',');
window.blink=()=>{let n=0;obj.traverse(o=>{for(const [k,v] of Object.entries(o.morphTargetDictionary??{}))if(/eye.*blink/i.test(k)){o.morphTargetInfluences[v]=1;n++;}});window.draw('head',.18);return n;};
window.draw('full');document.body.dataset.ready='1';
