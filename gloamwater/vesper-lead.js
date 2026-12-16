import * as T from './three.js';
import {GLTFLoader} from './loaders/GLTFLoader.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function field(name,across,along,position,material){
 const p=[],uv=[],ix=[];
 for(let j=0;j<=along;j++)for(let i=0;i<=across;i++){
  p.push(...position(i/across,j/along));uv.push(i/across,1-j/along);
  if(i<across&&j<along){const a=j*(across+1)+i;ix.push(a,a+1,a+across+1,a+1,a+across+2,a+across+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const m=new T.Mesh(g,material);m.name=name;m.frustumCulled=false;return m;
}
function textile(){
 const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');
 const base=g.createLinearGradient(0,0,512,0);
 for(const [u,col] of [[0,'#381930'],[.22,'#512033'],[.53,'#6a293b'],[.72,'#481d32'],[1,'#301926']])base.addColorStop(u,col);
 g.fillStyle=base;g.fillRect(0,0,512,1024);
 for(let x=1;x<512;x+=3){g.strokeStyle=x%2?'#a75e6821':'#17132138';g.beginPath();g.moveTo(x,0);g.lineTo(x,1024);g.stroke();}
 g.lineWidth=2.5;g.strokeStyle='#b28056';
 for(const x of [12,19,493,500]){g.beginPath();g.moveTo(x,0);g.lineTo(x,1024);g.stroke();}
 for(let y=0;y<1024;y+=24)for(const x of [27,485]){
  g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y+9);g.lineTo(x,y+18);g.lineTo(x-8,y+9);g.closePath();g.stroke();
 }
 g.lineWidth=3;g.strokeStyle='#c29a65';
 for(const x of [245,267]){
  g.beginPath();g.moveTo(x,1000);g.bezierCurveTo(x-50,929,x+38,846,x-4,776);g.bezierCurveTo(x+33,727,x-34,683,x,636);g.stroke();
 }
 const t=new T.CanvasTexture(c);t.anisotropy=2;t.colorSpace=T.SRGBColorSpace;return t;
}
export async function createVesper(){
 const m=await new GLTFLoader().loadAsync('./art/sovereign/olivia.glb'),root=m.scene;
 root.updateMatrixWorld(true);
 const parts=root.getObjectsByProperty('isMesh',true), outfit=new Set(['Body','Hair','Outfit_formal','Shoes','Skin_formal']);
 for(const o of parts){
  o.visible=outfit.has(o.name);o.frustumCulled=false;
  if(o.material?.name==='Outfit_formal'){o.material.color.set(0x8d8894);o.material.roughness=.70;}
  if(o.name==='Shoes'){o.material.color.set(0x432d24);o.material.roughness=.73;}
 }
 const bones=root.getObjectsByProperty('isBone',true);
 const find=s=>bones.find(b=>b.name.toLowerCase().endsWith(s));
 const hips=find('hips'), chest=find('spine2'), L=find('leftarm'),R=find('rightarm');
 if(!hips||!chest||!L||!R||parts.filter(o=>o.visible).length!==5)throw Error('Missing retained outfit/joints');
 const textileMat=new T.MeshStandardMaterial({map:textile(),roughness:.86,side:T.DoubleSide});
 const metal=new T.MeshStandardMaterial({color:0x393c4d,metalness:.58,roughness:.43,side:T.DoubleSide});
 const trim=new T.MeshStandardMaterial({color:0xbd9867,metalness:.54,roughness:.42});
 function attach(mesh,bone,pos){
  const place=new T.Group();place.add(mesh);place.position.copy(pos);root.add(place);root.updateMatrixWorld(true);bone.attach(place);return place;
 }
 const cp=chest.getWorldPosition(V()),hp=hips.getWorldPosition(V());
 const cape=field('Asymmetric embroidered travel cloak',22,27,(u,t)=>{
  const ease=t*t*(3-2*t), a=u-.50;
  const envelope=.276+.17*ease+.040*Math.sin(t*Math.PI);
  const x=.071+a*envelope+.047*Math.sin(Math.PI*t);
  const flare=(.017+.038*ease)*Math.cos(a*Math.PI*1.21);
  const folds=.006*Math.sin(27*u+1.6*t)+.014*t*Math.sin(u*19.2-2.6*t);
  return V(x,.155-t*(.88+.10*u)-.052*a*a,-.051-flare-.135*t*t+folds);
 },textileMat);
 attach(cape,chest,cp);
 const cloakRest=Float32Array.from(cape.geometry.attributes.position.array);
 const panel=field('Embroidered knee-length tabard',18,26,(u,t)=>{
  const a=u-.5, width=.185+.065*t-.02*Math.sin(t*4);
  return V(a*width,.23-t*(.77+.024*Math.cos(u*Math.PI*2)),.126+.021*Math.cos(a*Math.PI)-.014*t+.013*t*t*Math.cos(u*21));
 },textileMat.clone());
 // Center tabard anchors at the waist, with length clear of the boots.
 panel.material.color.set(0xa99692);
 attach(panel,hips,hp);
 const panelRest=Float32Array.from(panel.geometry.attributes.position.array);
 function rail(points,r,bone,origin){
  const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)));
  const m=new T.Mesh(new T.TubeGeometry(curve,22,r,7,false),trim);
  attach(m,bone,origin);
 }
 const pauldron=field('Forged shoulder shell',16,12,(u,v)=>{
  const a=(u-.5)*Math.PI*1.6;const w=Math.sin(Math.PI*(.17+.72*v));
  return V(.011+v*.112,.012+w*.067*Math.cos(a*.7),Math.sin(a*.62)*(.084-.033*v));
 },metal);
 // Place the one sculpted plate over the cloak-side shoulder.
 const ap=L.getWorldPosition(V());attach(pauldron,L,ap);
 rail([[.004,.058,.063],[.043,.077,.070],[.090,.070,.064],[.111,.046,.035]],.006,L,ap);
 // Closed collar and brass chain retain a covered neckline on a single body.
 rail([[-.066,.105,.043],[-.045,.061,.078],[0,.044,.091],[.059,.061,.078],[.075,.11,.042]],.008,chest,cp);
 rail([[-.107,.118,.042],[-.088,.058,.068],[-.019,.021,.101],[.062,.051,.089]],.004,chest,cp);
 const pin=new T.Mesh(new T.OctahedronGeometry(.019,0),trim);
 attach(pin,chest,cp.clone().add(V(.083,.108,.063)));
 const blinkers=new Set([root.getObjectByName('Body'),root.getObjectByName('Hair')]);blinkers.delete(undefined);
 const figure=new T.Group();figure.add(root);
 const footL=find('leftfoot'), footR=find('rightfoot');
 const mixer=new T.AnimationMixer(root), ix=n=>m.animations.find(x=>x.name===n);
 const walkClip=ix('Walk'),idleClip=ix('Idle');if(!walkClip||!idleClip)throw Error('Missing look/dev motion clips');
 const take=(clip,weight)=>{const c=clip.clone();c.tracks=c.tracks.filter(t=>!/Hips\.position$/i.test(t.name));return mixer.clipAction(c).play().setEffectiveWeight(weight);};
 const walk=take(walkClip,0),idle=take(idleClip,1);
 let filtered=0,phase=0;
 const step=(geo,rest,t,power,isCape)=>{
  const a=geo.attributes.position, uv=geo.attributes.uv;
  for(let i=0;i<a.count;i++){
   const edge=1-uv.getY(i),h=edge*edge, u=uv.getX(i);
   const z=rest[3*i+2]+h*(isCape?-.048*power+.025*Math.sin(t*2.3+u*5.4):.018*power*(1.05+Math.sin(phase+u*4.)));
   a.setXYZ(i,rest[i*3]+h*Math.sin(phase*.58+u*1.8)*(isCape?.031:.019)*power,rest[i*3+1]+h*power*.012,z);
  }
  a.needsUpdate=true;geo.computeVertexNormals();
 };
 return {figure,state(){
  const cloth=(mesh,rest)=>{
   const pos=mesh.geometry.attributes.position.array;
   let tip=0,root=0;
   for(let i=0;i<pos.length/3;i++){
    const k=i*3,d=Math.hypot(pos[k]-rest[k],pos[k+1]-rest[k+1],pos[k+2]-rest[k+2]);
    tip=Math.max(tip,d);
   }
   const first=mesh===cape?23:19;
   for(let i=0;i<first*3;i++)root=Math.max(root,Math.abs(pos[i]-rest[i]));
   return {tip,root};
  };
  return {cape:cloth(cape,cloakRest),tabard:cloth(panel,panelRest),feet:[footL.getWorldPosition(V()).toArray(),footR.getWorldPosition(V()).toArray()]};
 },pose(dt,amount,t){
  filtered=T.MathUtils.damp(filtered,amount,9,dt);phase+=dt*(3+6*filtered);
  walk.setEffectiveWeight(filtered);idle.setEffectiveWeight(1-filtered);mixer.update(dt);
  const k=Math.max(0,1-Math.abs((t%3.87)-2.62)*9.5);
  for(const o of blinkers){
   for(const side of ['Left','Right']){
    const n=o.morphTargetDictionary?.['eyeBlink'+side];if(n!==undefined)o.morphTargetInfluences[n]=k;
   }
  }
  step(cape.geometry,cloakRest,t,filtered,true);
  step(panel.geometry,panelRest,t,filtered,false);
 },info:{lead:'Vesper traveler · single Rocketbox rig',blinkNodes:blinkers.size,animatedFabric:2}};
}
