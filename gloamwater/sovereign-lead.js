import * as T from './three.js';
import {GLTFLoader} from './loaders/GLTFLoader.js';
import {createHero} from './lake-gown-donor.js';
function neckMask(material,limit,keepAbove){
 const old=material.onBeforeCompile;
 material.onBeforeCompile=function(s,r){
  old?.call(this,s,r);
  s.uniforms.neckCut={value:limit};
  s.vertexShader='varying float restHeight;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestHeight=position.y;');
  s.fragmentShader='uniform float neckCut; varying float restHeight;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>\nif(restHeight ${keepAbove?'<':'>'} neckCut)discard;`);
 };
 material.customProgramCacheKey=()=>`neck-${limit}-${keepAbove}`;
}
export async function createSovereign(){
 const loader=new T.TextureLoader(),load=async f=>{const t=await loader.loadAsync(f);t.colorSpace=T.SRGBColorSpace;return t;};
 const [donor,rocket]=await Promise.all([createHero(load),new GLTFLoader().loadAsync('./art/sovereign/olivia.glb')]);
 const {figure,body,bones,pose}=donor, headBone=bones[7], olivia=rocket.scene;
 olivia.updateMatrixWorld(true);
 const srcHead=olivia.getObjectsByProperty('isBone',true).find(o=>/head$/i.test(o.name));
 if(!srcHead)throw Error('Sovereign head joint is missing');
 const pos=srcHead.getWorldPosition(new T.Vector3());
 const face=olivia.getObjectByName('Body'),hair=olivia.getObjectByName('Hair');
 if(!face?.isSkinnedMesh||!hair?.isSkinnedMesh)throw Error('Expected skinned head and hair');
 for(const m of olivia.getObjectsByProperty('isMesh',true)){
  m.visible=(m===face||m===hair);
  if(m.visible){m.frustumCulled=false;m.castShadow=false;}
 }
 const scale=8.9, seamOffset=-.37;
 const mount=new T.Group();mount.scale.setScalar(scale);mount.position.set(0,seamOffset,.07);
 olivia.position.copy(pos).multiplyScalar(-1);mount.add(olivia);
 headBone.add(mount);
 const skin=body.getObjectByName('face');
 neckMask(skin.material,5.50,false);skin.material.color.setRGB(.69,.61,.54);
 neckMask(face.material,pos.y+(5.36-6.51145-seamOffset)/scale,true);
 face.material.roughness=.69;
 // Replaces the character-specific crown; ring conceals the join like a high collar.
 const metal=new T.MeshStandardMaterial({color:0x926037,metalness:.57,roughness:.40});
 const fabric=new T.MeshStandardMaterial({color:0x1a2832,roughness:.74});
 const collar=new T.Group();
 const band=new T.Mesh(new T.CylinderGeometry(.534,.576,.26,40,1,true),fabric);
 const rim=new T.Mesh(new T.TorusGeometry(.534,.033,8,48),metal);rim.rotation.x=Math.PI/2;rim.position.y=.135;
 collar.add(band,rim);collar.position.set(0,-1.14,.13);headBone.add(collar);
 let blinkNodes=0;
 const slots=[];
 olivia.traverse(o=>{if(!o.isMesh||!o.visible)return;
  const names=o.morphTargetDictionary??{};
  for(const n of ['eyeBlinkLeft','eyeBlinkRight','eyeSquintLeft','eyeSquintRight','mouthSmileLeft','mouthSmileRight']){
   if(names[n]!==undefined) slots.push([o,n,names[n]]);
  }
  if(names.eyeBlinkLeft!==undefined)blinkNodes++;
 });
 if(blinkNodes!==2)throw Error('Sovereign eyes missing authored channels');
 return {figure,pose(dt,movement,t){
  pose(dt,movement,t);
  const cycle=t%3.87,bl=Math.max(0,1-Math.abs(cycle-2.62)*9.5);
  for(const [m,n,i] of slots)m.morphTargetInfluences[i]=n.startsWith('eyeBlink')?bl:n.startsWith('eyeSquint')?.14*(1-bl):.09;
 },info:{lead:'Olivia head + Lake of the Dawn costume',blinkNodes}};
}
