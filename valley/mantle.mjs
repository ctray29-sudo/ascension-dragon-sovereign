// Original layered fur cards for the Dragonbound collar. No textures or per-frame allocations.
export function makeMantle(T){
 const verts=[],colors=[];
 const shades=[0x49372c,0x755744,0xa98062,0xc3a487,0xd2bc9e].map(c=>new T.Color(c));
 const noise=k=>{const v=Math.sin(k*173.821+53.193)*45875.513;return v-Math.floor(v);};
 function vertex(x,y,z,color,light){
  verts.push(x,y,z);colors.push(color.r*light,color.g*light,color.b*light);
 }
 for(let i=0;i<204;i++){
  const angle=-Math.PI*.24+noise(i*9+1)*Math.PI*1.48;
  const ca=Math.cos(angle),sa=Math.sin(angle),layer=noise(i*9+2);
  const x=ca*(.177+.174*layer),z=sa*(.134+.073*layer)+.018;
  const y=1.478-.064*layer-.04*Math.abs(ca)-.024*noise(i*9+3);
  const w=.012+.012*noise(i*9+4),length=.037+.055*noise(i*9+5);
  const tx=-sa*w,tz=ca*w;
  const bx=x+ca*length*.62,bz=z+sa*length*.64,by=y-length*.64;
  const shade=shades[Math.floor(noise(i*9+6)*4)];
  const tip=shades[2+Math.floor(noise(i*9+7)*3)];
  vertex(x-tx,y,z-tz,shade,.62);vertex(x+tx,y,z+tz,shade,.79);vertex(bx,by,bz,tip,.9);
  vertex(x+tx,y,z+tz,shade,.79);vertex(bx+tx*.18,by+.004,bz+tz*.18,tip,.81);vertex(bx,by,bz,tip,.9);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 return new T.Mesh(geometry,new T.MeshStandardMaterial({
  vertexColors:true,roughness:.96,side:T.DoubleSide
 }));
}
export function addStitching(T,rig){
 const geometry=new T.BoxGeometry(.012,.006,.011),dummy=new T.Object3D();
 const stitch=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color:0x85674b,roughness:.88}),32);
 for(let i=0;i<32;i++){
  const side=i<16?-1:1,t=(i%16)/15;
  dummy.position.set(side*(.032+.095*t),1.304-.219*t,-.159-.013*Math.sin(Math.PI*t));
  dummy.rotation.z=side*.4;
  dummy.updateMatrix();stitch.setMatrixAt(i,dummy.matrix);
 }
 stitch.computeBoundingSphere();rig.add(stitch);
 return stitch;
}
