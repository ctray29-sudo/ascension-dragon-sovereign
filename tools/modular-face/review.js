import * as T from './three.js';
import {GLTFLoader} from './loaders/GLTFLoader.js';
const V=(a=0,b=0,c=0)=>new T.Vector3(a,b,c);
const name=new URLSearchParams(location.search).get('head');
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
const box=new T.Box3().setFromObject(root,true),size=box.getSize(V()),mid=box.getCenter(V());
if(!Number.isFinite(size.length())||Math.min(size.x,size.y,size.z)<=0)throw Error('empty or flat head');
root.position.sub(mid);const pivot=new T.Group();pivot.add(root);pivot.scale.setScalar(.24/size.y);s.add(pivot);
const cam=new T.PerspectiveCamera(28,innerWidth/innerHeight,.02,10);
window.draw=angle=>{cam.position.set(.58*Math.sin(angle),.02,.58*Math.cos(angle));cam.lookAt(0,.015,0);r.render(s,cam);};
window.probeMorph=(name,weight)=>{
 let count=0;
 root.traverse(o=>{
  const at=o.morphTargetDictionary?.[name];if(at!==undefined){o.morphTargetInfluences[at]=weight;count++;}
 });
 window.draw(.16);return count;
};
window.draw(0);document.body.dataset.ready='1';
