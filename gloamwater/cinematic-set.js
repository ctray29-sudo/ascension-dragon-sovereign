import * as T from './three.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function buildCitadel(s,kit,ground){
 const fortress=new T.Group();fortress.name='Obsidian Gate · masonry';s.add(fortress);
 function put(label,x,z,scale,angle){
  const original=kit.getObjectByName('modular_fort_01_'+label);
  if(!original)throw Error('Fort module missing '+label);
  const node=original.clone();node.position.set(0,0,0);node.rotation.set(0,angle,0);node.scale.setScalar(1);
  node.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(node,true),center=b.getCenter(V());
  node.position.sub(V(center.x,b.min.y,center.z));
  const parent=new T.Group();parent.add(node);parent.scale.setScalar(scale);
  parent.position.set(x,ground(x,z)-.24,z);parent.name=label;
  node.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  fortress.add(parent);return parent;
 }
 put('wall_thin_gate_01',0,-15.4,.84,Math.PI/2);
 for(const sign of [-1,1]){
  put('wall_thick_straight_01',sign*6.60,-15.6,.62,Math.PI/2);
  put('tower_round',sign*10.6,-17.7,.51,0);
 }
 // Back terrace forms a second depth plane behind the real opening.
 put('wall_walkway_straight_01',0,-23.5,.64,-Math.PI/2);
 const glows=[],lights=[];
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'rgba(255,243,181,1)');grad.addColorStop(.13,'rgba(255,164,66,.81)');
 grad.addColorStop(.39,'rgba(255,83,19,.21)');grad.addColorStop(1,'rgba(255,49,8,0)');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const metal=new T.MeshStandardMaterial({color:0x422619,metalness:.67,roughness:.58});
 for(const side of [-1,1]){
  const x=side*2.11,z=-13.74,y=2.10;
  const holder=new T.Mesh(new T.CylinderGeometry(.16,.093,.19,12),metal);
  holder.position.set(x,y-.15,z);s.add(holder);
  const lamp=new T.Sprite(new T.SpriteMaterial({map,color:0xffbf75,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  lamp.position.set(x,y+.035,z);lamp.scale.set(.58,.74,1);s.add(lamp);glows.push(lamp);
  const light=new T.PointLight(0xff863d,14,5.5,2);light.position.set(x,y,z-.22);s.add(light);lights.push(light);
 }
 const core=new T.PointLight(0xffa65b,17,9,1.7);core.position.set(0,1.48,-17.2);s.add(core);
 return {node:fortress,numModules:fortress.children.length,update(t){lights.forEach((l,i)=>{l.intensity=12.6+1.4*Math.sin(3.1*t+i)+.83*Math.sin(8.4*t+2*i);glows[i].material.opacity=.78+.12*Math.sin(5*t+i);});}};
}
export function duskDome(s){
 const sphere=new T.Mesh(new T.SphereGeometry(95,32,18),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;
 void main(){
 vec3 d=normalize(p);
 float h=max(d.y,0.);
 vec3 cold=vec3(.031,.091,.123), horizon=vec3(.17,.22,.26);
 float sun=clamp(dot(d,normalize(vec3(-.45,.18,-1.0))),0.,1.);
 vec3 color=mix(horizon,cold,smoothstep(.015,.60,h));
 color+=vec3(.66,.29,.09)*pow(sun,23.)*.7;
 color+=vec3(1.9,.72,.23)*pow(sun,340.);
 float bars=sin(d.y*85.+sin(d.x*9.)*1.1+sin(d.z*8.)*.6)*sin(d.y*26.+d.x*2.);
 color*=1.-.09*bars*exp(-h*4.4);
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
 }));
 sphere.renderOrder=-5;s.add(sphere);return sphere;
}
