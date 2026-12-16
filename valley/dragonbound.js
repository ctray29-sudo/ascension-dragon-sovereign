import * as T from './three.js';

// Project the two eye surfaces onto the actual iris atlas. The packed OBJ's
// leading UVs sample a corner marking rather than an iris on this texture.
export function alignIris(points){
 const axis=[null,null];
 for(let i=0;i<points.length;i+=3){
  const side=points[i]<0?0:1;
  if(!axis[side]||points[i+2]>axis[side][2])axis[side]=points.slice(i,i+3);
 }
 const result=[];
 for(let i=0;i<points.length;i+=3){
  const side=points[i]<0?0:1,center=side?.705:.295;
  const dx=points[i]-axis[side][0],dy=points[i+1]-axis[side][1];
  const edge=v=>Math.max(-.225,Math.min(.225,v*1.49));
  result.push(center+edge(dx),center+edge(dy));
 }
 return result;
}

// Licensed MakeHuman portrait, deployed as an optional skin in the Vale.
// Only the head is imported: outfit and motion stay on the game's existing rig.
export async function loadDragonboundHead(loader, sex="female") {
 const url=new URL('../portraits/',import.meta.url);
 const src=['young_lightskinned_'+sex+'_diffuse.webp','bluegreen_eye.webp',
   'eyebrow003.webp','eyelashes01.webp',sex==='female'?'ponytail01_diffuse.webp':'short02_diffuse.webp'];
 const response=await fetch(new URL(sex+'.bin',url));
 if(!response.ok)throw Error('Dragonbound head unavailable');
 const raw=await response.arrayBuffer(), view=new DataView(raw), layers=[];
 let offset=0;
 for(let layer=0;layer<src.length;layer++){
  if(offset+8>raw.byteLength)throw Error('Invalid head data');
  const vertices=view.getUint32(offset,true), length=view.getUint32(offset+4,true);
  offset+=8;
  if(!vertices||vertices>65535||!length||length%3||length>100000||offset+22*vertices+2*length>raw.byteLength)throw Error('Invalid head data');
  const positions=new Float32Array(raw.slice(offset,offset+vertices*12));offset+=vertices*12;
  const uvs=new Float32Array(raw.slice(offset,offset+vertices*8));offset+=vertices*10;
  const faces=new Uint16Array(raw.slice(offset,offset+length*2));offset=(offset+length*2+3)&~3;
  if(faces.some(i=>i>=vertices)||positions.some(n=>!Number.isFinite(n)))throw Error('Invalid head geometry');
  // Compress vertices for the cropped head/neck at load time; don't draw shoulders
  // through the moving gorget or retain triangles that cannot be seen.
  const cutoff=layer===0?-1.25:layer===4?-2.30:-Infinity;
  const filtered=[],map=new Map(),p=[],uv=[];
  for(let i=0;i<faces.length;i+=3){
   const face=[faces[i],faces[i+1],faces[i+2]];
   if(face.some(j=>positions[j*3+1]<cutoff))continue;
   for(const j of face){
    if(!map.has(j)){
     map.set(j,map.size);p.push(positions[j*3],positions[j*3+1],positions[j*3+2]);
     uv.push(uvs[j*2],uvs[j*2+1]);
    }
    filtered.push(map.get(j));
   }
  }
  layers.push({p,uv:layer===1?alignIris(p):uv,filtered});
 }
 const textures=await Promise.allSettled(src.map(name=>loader.loadAsync(new URL(name,url).href)));
 if(textures.some(t=>t.status!=='fulfilled')){
  for(const t of textures)if(t.status==='fulfilled')t.value.dispose();
  throw Error('Dragonbound textures unavailable');
 }
 const head=new T.Group();head.scale.setScalar(.144);head.rotation.y=Math.PI;
 layers.forEach(({p,uv,filtered},i)=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(filtered);g.computeVertexNormals();
  const map=textures[i].value;map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshStandardMaterial({map,roughness:i===1?.38:.83,
   color:i===4?0x54423b:0xffffff,side:i>=2?T.DoubleSide:T.FrontSide,alphaTest:i>=2?.42:0});
  head.add(new T.Mesh(g,material));
 });
 return head;
}
