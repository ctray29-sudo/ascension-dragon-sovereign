import * as T from '../valley/three.js';
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas');
const renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setClearColor(0x171925);
const scene=new T.Scene(), camera=new T.PerspectiveCamera(35,1,.1,100);
scene.add(new T.HemisphereLight(0xffe8d1,0x535c83,2));
for(const [color,intensity,x,y,z] of [[0xffdfb2,3,3,5,5],[0x9abaff,2,-4,2,1],[0xffbd75,3,1,4,-4]]){
 const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);
}
const root=new T.Group();scene.add(root);
const loader=new T.TextureLoader();
let generation=0,angle=0,distance=7,paused=false,drag=null;
async function load(sex){
 const token=++generation;$('state').textContent='Loading portrait…';
 const group=new T.Group();
 try{
 const response=await fetch(sex+'.bin');if(!response.ok)throw Error('Mesh unavailable');
 const b=await response.arrayBuffer(),v=new DataView(b);let off=0;
 const textures=['young_lightskinned_'+sex+'_diffuse.webp','bluegreen_eye.webp','eyebrow003.webp','eyelashes01.webp',sex==='female'?'ponytail01_diffuse.webp':'short02_diffuse.webp'];
 for(let i=0;i<5;i++){
 const n=v.getUint32(off,true),m=v.getUint32(off+4,true);off+=8;
 if(n>65535||m>1000000||off+n*22+m*2>b.byteLength)throw Error('Invalid mesh');
 const p=new Float32Array(b.slice(off,off+n*12));off+=n*12;
 const uv=new Float32Array(b.slice(off,off+n*8));off+=n*8;
 const ids=new Uint16Array(b.slice(off,off+n*2));off+=n*2;
 const idx=new Uint16Array(b.slice(off,off+m*2));off+=m*2;off=(off+3)&~3;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();
 const tex=await loader.loadAsync(textures[i]);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshStandardMaterial({map:tex,roughness:i===1?.35:.85,side:T.DoubleSide,alphaTest:i>=2?.45:0});
 group.add(new T.Mesh(g,mat));
 }
 if(token!==generation){dispose(group);return;}
 while(root.children.length){const old=root.children[0];root.remove(old);dispose(old);}
 const bounds=new T.Box3().setFromObject(group),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
 group.position.sub(center);root.add(group);distance=Math.max(4,size.y*1.8);angle=0;$('state').textContent='';
 }catch(e){dispose(group);if(token===generation)$('state').textContent='Portrait unavailable: '+e.message;}
}
function dispose(group){group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});}
document.querySelectorAll('[data-id]').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));load(btn.dataset.id);});
canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId);};
canvas.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.01;drag=e.clientX;}};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
canvas.onwheel=e=>{e.preventDefault();distance=T.MathUtils.clamp(distance+e.deltaY*.005,3,12);};
$('zoom').onclick=()=>distance=distance>4?3.5:7;
$('motion').onclick=()=>{paused=!paused;$('motion').textContent=paused?'Resume':'Pause';};
$('reset').onclick=()=>{angle=0;distance=7;};
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
let last=performance.now(),frames=0;
renderer.setAnimationLoop(t=>{if(!paused&&drag===null)angle+=.002;camera.position.set(Math.sin(angle)*distance,.25,Math.cos(angle)*distance);camera.lookAt(0,0,0);renderer.render(scene,camera);frames++;if(t-last>1000){$('meter').textContent=Math.round(frames*1000/(t-last))+' FPS · '+renderer.info.render.triangles+' triangles';last=t;frames=0;}});
load('female');
