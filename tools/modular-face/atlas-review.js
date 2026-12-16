import * as T from './three.js';
import {GLTFLoader} from './loaders/GLTFLoader.js';
const V=(a=0,b=0,c=0)=>new T.Vector3(a,b,c);
const args=new URLSearchParams(location.search),name='vitruvian', narrow=false, fitted=true, mode=args.get('mode')??'control';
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
const guides=await (await fetch('./groom/bystedt-guides.json')).json();
const bw=128,bh=512, c=document.createElement('canvas');c.width=bw;c.height=bh;
const ctx=c.getContext('2d'), px=ctx.createImageData(bw,bh);
for(let j=0;j<bh;j++)for(let i=0;i<bw;i++){
 const u=(i+.5)/bw,t=(j+.5)/bh;
 const a=Math.sin(72*u+1.8*Math.sin(t*8+u*6));
 const b=Math.sin(201*u+2*Math.sin(t*10));
 const value=1+.24*a+.12*b+.1*Math.sin(25*u+2*t);
 const k=(j*bw+i)*4;
 px.data[k]=Math.round(56*value);px.data[k+1]=Math.round(32*value);px.data[k+2]=Math.round(21*value);
 const e=Math.max(0,Math.min(1,Math.min(u,1-u)*16));
 px.data[k+3]=Math.round(255*e*(.72+.27*(.5+.5*b)));
}
ctx.putImageData(px,0,0);
const atlas=new T.CanvasTexture(c);atlas.colorSpace=T.SRGBColorSpace;
const loader=new T.TextureLoader();
const texAtlas=mode==='control'?atlas:await loader.loadAsync('./groom/guide-coverage.png');
texAtlas.colorSpace=T.SRGBColorSpace;texAtlas.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());
const mat=new T.MeshStandardMaterial({map:texAtlas,alphaTest:mode==='control'?.38:.24,side:T.DoubleSide,roughness:.74});
if(mode==='direction'){
 const direction=await loader.loadAsync('./groom/guide-direction.png');
 mat.onBeforeCompile=shader=>{
  shader.uniforms.guideDirection={value:direction};
  shader.vertexShader='attribute vec3 strand; varying vec3 strandView;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstrandView=normalize(mat3(modelViewMatrix)*strand);');
  shader.fragmentShader='uniform sampler2D guideDirection; varying vec3 strandView;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 strandAxis=normalize(strandView);
   float lean=(texture2D(guideDirection,vMapUv).r-.5)*.55;
   strandAxis=normalize(strandAxis+normalize(cross(normal,strandAxis))*lean);
   vec3 K=normalize((viewMatrix*vec4(0.37,0.56,0.74,0.)).xyz);
   vec3 H=normalize(K+normalize(vViewPosition));
   float d=dot(strandAxis,H);
   float silk=pow(max(0.,1.-d*d),20.)*max(.18,dot(normal,K));
   outgoingLight+=silk*vec3(.12,.067,.036);
   #include <opaque_fragment>
  `);
 };
}
const pos=[],uv=[],indices=[],axes=[];let lock=0;
const toHead=p=>V((p[0]-5)*.103,1.748+(p[2]-16.40)*.102,-(p[1]+.44)*.123-.024);
const scalp=root.getObjectsByProperty('isMesh',true).find(o=>o.material.name==='VitSkin');
if(!scalp)throw Error('No Vitruvian skin mesh');
s.updateMatrixWorld(true);
const rc=new T.Raycaster(), sc=V(0,1.655,-.025);
function scalpPoint(p,off){
 const dir=p.clone().sub(sc).normalize();
 const start=assembly.localToWorld(sc.clone().addScaledVector(dir,1));
 rc.set(start,dir.clone().negate());
 const hits=rc.intersectObject(scalp,false);
 if(!hits.length)return p;
 const hit=assembly.worldToLocal(hits[0].point).addScaledVector(dir,off);
 return hit.distanceTo(p)>.065?p:hit;
}
if(fitted){
 const cap=new T.BufferGeometry();
 cap.setAttribute('position',new T.Float32BufferAttribute(guides.cap.points.flatMap(pt=>scalpPoint(toHead(pt),.0014).toArray()),3));
 cap.setIndex(guides.cap.triangles.flat());cap.computeVertexNormals();
 assembly.add(new T.Mesh(cap,new T.MeshStandardMaterial({color:0x322016,roughness:.89,side:T.DoubleSide})));
}
for(const [group,lines] of Object.entries(guides.guides))for (const points of lines) {
 if(points.length<2)continue;
 const tile=lock++%4;
 const fly=group==='long hair strands', path=points.map(toHead), N=12;
 if(fitted){
  const shift=scalpPoint(path[0],fly?.0042:.0023).sub(path[0]);
  path.forEach((p,i)=>p.addScaledVector(shift,(1-i/(path.length-1))**2));
 }
 const curve=new T.CatmullRomCurve3(path);
 const w=fly?.0012:(narrow?.0035:.0066);
 for(let coat=0;coat<(fly?1:2);coat++){
  const start=pos.length/3;
  for(let i=0;i<=N;i++){
   const t=i/N,p=curve.getPoint(t),d=curve.getTangent(t).normalize();
   const radial=V(p.x,Math.max(0,p.y-1.650),p.z+.03).normalize();
   let side=V().crossVectors(d,radial).normalize();if(side.lengthSq()<.5)side=V().crossVectors(d,V(0,0,1)).normalize();
   if(coat===1)side.applyAxisAngle(d,1.15);
   const half=w*(.40+.65*Math.sin(Math.PI*Math.pow(t,.65)))*(1-.96*t**8);
   pos.push(...p.clone().addScaledVector(side,-half),...p.clone().addScaledVector(side,half));
   if(mode==='control')uv.push(0,t,1,t);
   else uv.push((tile+.017)/4,t,(tile+.983)/4,t);
   axes.push(...d,...d);
   if(i>0){const a=start+2*i-2;indices.push(a,a+1,a+2,a+2,a+1,a+3);}
  }
 }
}
const geo=new T.BufferGeometry();
geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
geo.setAttribute('strand',new T.Float32BufferAttribute(axes,3));
geo.setIndex(indices);geo.computeVertexNormals();
assembly.add(new T.Mesh(geo,mat));
const cam=new T.PerspectiveCamera(28,innerWidth/innerHeight,.02,10);
window.draw=(angle,turn=0,blink=0)=>{
 pivot.rotation.y=turn;
 root.traverse(o=>{const b=o.morphTargetDictionary?.Eyes_Closed_Max;if(b!==undefined)o.morphTargetInfluences[b]=blink;});
 const d=.83,y=-.035;
 cam.position.set(d*Math.sin(angle),y+.005,d*Math.cos(angle));cam.lookAt(0,y,0);r.render(s,cam);
};
window.hairInfo=()=>({mode,capTriangles:guides.cap.triangles.length,triangles:indices.length/3, vertices:pos.length/3,
 groups:Object.fromEntries(Object.entries(guides.guides).map(([k,v])=>[k,v.length])),
 webgl2:r.capabilities.isWebGL2});
window.draw(0);document.body.dataset.ready='1';
