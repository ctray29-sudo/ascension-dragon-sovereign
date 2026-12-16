import * as T from './three.js';
import {GLTFLoader} from './loaders/GLTFLoader.js';
const name=new URLSearchParams(location.search).get('mode');
if(!['aisha_formal','mei_casual','olivia_smart','ten24'].includes(name))throw Error('Unknown avatar');
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), s=new T.Scene();
s.background=new T.Color(0x262831);
const r=new T.WebGLRenderer({antialias:true});r.setSize(innerWidth,innerHeight);
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.02;document.body.append(r.domElement);
s.add(new T.HemisphereLight(0xe4efff,0x736554,1.25));
for(const [c,i,x,y,z] of [[0xffe9d5,2.15,2,4,4],[0xdaebff,.88,-4,1,4],[0xffd8ad,1.95,-2,3,-4]]){
 const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);s.add(l);
}
const gltf=await new GLTFLoader().loadAsync('./candidates/'+(name==='ten24'?'ten24-benchmark':'rocket-'+name)+'.glb');
const root=gltf.scene;s.add(root);s.updateMatrixWorld(true);
const bounds=new T.Box3().setFromObject(root,true),h=bounds.getSize(V()).y;
if(!(h>0&&h<1000))throw Error('Invalid avatar bounds');
const mid=bounds.getCenter(V());
const head=root.getObjectsByProperty('isBone',true).find(o=>/head$/i.test(o.name));
if(!head&&name!=='ten24')throw Error('Missing head joint: '+root.getObjectsByProperty('isBone',true).map(b=>b.name).join(','));
const hp=head?head.getWorldPosition(V()):mid;
const target=name==='ten24'?mid:V(hp.x,bounds.max.y-.065*h,hp.z);
const cam=new T.PerspectiveCamera(30,innerWidth/innerHeight,h/300,8*h);
const channels=root.getObjectsByProperty('isMesh',true).flatMap(m=>Object.entries(m.morphTargetDictionary??{}).map(([name,index])=>({m,name,index})));
const lid=channels.filter(c=>/blink|eye.*clos|clos.*eye/i.test(c.name));
window.draw=(angle,turn=0,blink=0)=>{
 for(const c of lid)c.m.morphTargetInfluences[c.index]=blink;
 const radius=(name==='ten24'?2.2:.34)*h;
 cam.position.copy(target).add(V(radius*Math.sin(angle),.005*h,radius*Math.cos(angle)));cam.lookAt(target);
 r.render(s,cam);
};
window.metrics=()=>({name, triangles:r.info.render.triangles,skins:root.getObjectsByProperty('isSkinnedMesh',true).length,height:h,
 channels:channels.length,lids:lid.map(x=>x.name),clipNames:gltf.animations.map(a=>a.name),webgl2:r.capabilities.isWebGL2});
window.draw(0);document.body.dataset.ready='1';
