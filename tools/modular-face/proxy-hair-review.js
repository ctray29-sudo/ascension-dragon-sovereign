import * as T from './three.js';
import {GLTFLoader} from './loaders/GLTFLoader.js';
const V=(a=0,b=0,c=0)=>new T.Vector3(a,b,c);
const args=new URLSearchParams(location.search),name='vitruvian',hairMode=args.get('hair')??'braid01';
if(!['braid01','long01','ponytail01'].includes(hairMode))throw Error('unknown hair style');
if(!['antonia','reom','vitruvian'].includes(name))throw Error('unknown asset');
const s=new T.Scene();s.background=new T.Color(0x262831);
const r=new T.WebGLRenderer({antialias:true});
r.setSize(innerWidth,innerHeight);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.02;document.body.append(r.domElement);
s.add(new T.HemisphereLight(0xe4efff,0x736554,1.25));
for(const [c,i,x,y,z] of [[0xffe9d5,2.15,2,4,4],[0xdaebff,.88,-4,1,4],[0xffd8ad,1.95,-2,3,-4]]){
 const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);s.add(l);
}
const root=(await new GLTFLoader().loadAsync('./candidates/'+name+'.glb')).scene;
if(name==='vitruvian'){
 const t=new T.TextureLoader(),cache={};
 for(const n of ['vit_face_bc','vit_face_n','vit_iris','vit_sclera']){
  const m=await t.loadAsync('./candidates/'+n+'.png');m.flipY=false;m.wrapS=m.wrapT=T.RepeatWrapping;
  if(n!=='vit_face_n')m.colorSpace=T.SRGBColorSpace;cache[n]=m;
 }
 root.traverse(o=>{
  if(!o.isMesh)return;
  for(const m of (Array.isArray(o.material)?o.material:[o.material])){
   if(m.name.includes('VitCornea')||m.name.includes('VitEyeshadow')||m.name.includes('VitEyeBack')){m.visible=false;continue;}
   if(m.name==='VitSkin'){m.map=cache.vit_face_bc;m.normalMap=cache.vit_face_n;m.roughness=.59;m.color.set(0xffffff);}
   if(m.name.includes('VitIris')){m.map=cache.vit_iris;m.color.set(0xffffff);m.roughness=.35;}
   if(m.name.includes('VitSclera')){
    m.map=cache.vit_sclera;m.color.set(0xffffff);m.roughness=.39;
    // The source scene's eye shader cuts an aperture for the recessed iris.
    // This neutral WebGL test recreates only that aperture, not its optics.
    m.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 eyeLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\neyeLocal=position;');
     shader.fragmentShader='varying vec3 eyeLocal;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\nif(eyeLocal.z>0.009 && length(eyeLocal.xy)<0.00632) discard;');
    };
   }
   if(m.name.includes('VitTearline')||m.name.includes('VitCaruncle')){m.color.set(0xa66353);m.roughness=.37;}
   if(m.name.includes('VitMouth'))m.color.set(0x562a25);
  }
 });
}
root.updateMatrixWorld(true);
const headBox=new T.Box3().setFromObject(root,true),size=headBox.getSize(V()),mid=headBox.getCenter(V());
if(!Number.isFinite(size.length())||Math.min(size.x,size.y,size.z)<=0)throw Error('empty or flat head');
const assembly=new T.Group(), pivot=new T.Group();sceneSetup();
function sceneSetup(){assembly.position.copy(mid).multiplyScalar(-1);assembly.add(root);pivot.add(assembly);pivot.scale.setScalar(.24/size.y);s.add(pivot);}
const sourced=(await new GLTFLoader().loadAsync('./candidates/mh-'+hairMode+'.glb')).scene;
const h=sourced.getObjectByProperty('isSkinnedMesh',true);
if(!h) throw Error('Expected source hair mesh');
// Compare authored rest geometry only. The original body skeleton is not the donor's rig.
const geometry=h.geometry.clone();geometry.morphAttributes={};geometry.computeBoundingBox();
const b=geometry.boundingBox;
const hair=new T.Mesh(geometry,h.material);
hair.scale.set(hairMode==='long01'?.89:1.13,1.04,1.06);
hair.position.set(0,headBox.max.y+.015-b.max.y*hair.scale.y,-.077);
assembly.add(hair);
const cam=new T.PerspectiveCamera(28,innerWidth/innerHeight,.02,10);
window.draw=(angle,turn=0,blink=0)=>{
 pivot.rotation.y=turn;
 root.traverse(o=>{const b=o.morphTargetDictionary?.Eyes_Closed_Max;if(b!==undefined)o.morphTargetInfluences[b]=blink;});
 const d=.79,y=-.05;
 cam.position.set(d*Math.sin(angle),y+.005,d*Math.cos(angle));cam.lookAt(0,y,0);r.render(s,cam);
};
window.hairInfo=()=>({test:hairMode,triangles:geometry.index.count/3,
 originalSkeleton:h.skeleton.bones.map(b=>b.name),
 blinkNodes:root.getObjectsByProperty('isMesh',true).filter(o=>o.morphTargetDictionary?.Eyes_Closed_Max!==undefined).length});
window.draw(0);document.body.dataset.ready='1';
