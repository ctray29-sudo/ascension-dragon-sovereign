// Original fitted Warden vestments, with individually hinged cloth panels.
export function buildRaiment(T,rig,arms,ivory,royal,gold){
 const pieces=[];
 function surface(rows,cols,fn){
  const xyz=[],uv=[],indices=[];
  for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
   xyz.push(...fn(y/rows,x/cols));uv.push(x/cols,1-y/rows);
   if(x&&y){const i=y*(cols+1)+x,j=i-cols-1;indices.push(j-1,j,i-1,j,i,i-1);}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();return geo;
 }
 function add(parent,geometry,material){const m=new T.Mesh(geometry,material);parent.add(m);pieces.push(m);return m;}
 function vest(t,u){
  const a=(u-.5)*Math.PI*2,w=.151+.051*Math.sin(Math.PI*t)+.018*t;
  return [w*Math.sin(a),1.435-.478*t,-(.132+.041*Math.sin(Math.PI*t))*Math.cos(a)];
 }
 add(rig,surface(16,24,vest),ivory);
 const panels=[];
 for(const side of [-1,1]){
  for(const layer of [0,1]){
   const drape=new T.Group();
   drape.position.set(side*(.07+layer*.043),1.015,layer?.071:-.128);
   rig.add(drape);panels.push(drape);
   function tab(t,u){
    const w=(.085+t*.055)*(1-.15*t),fold=Math.sin(u*Math.PI*4)*(.015+t*.013);
    return [(u-.5)*2*w+side*(.031*t),-(.66+.075*layer)*t+.064*t*Math.abs(2*u-1),(layer?1:-1)*(.060*t+fold)];
   }
   add(drape,surface(16,14,tab),layer?royal:ivory);
   for(const edge of [0,1]){
    add(drape,surface(12,1,(t,u)=>{
     const [x,y,z]=tab(t,edge?.96+.04*u:.04*u);
     return [x,y,z+(layer?1:-1)*.004];
    }),gold);
   }
  }
  const i=side<0?0:1;
  const cuff=add(arms[i],surface(8,16,(t,u)=>{
   const a=u*Math.PI*2,r=.077+.013*t;return [r*Math.cos(a),.015-.21*t,r*Math.sin(a)];
  }),royal);
  cuff.rotation.z=side*.044;
 }
 add(rig,surface(2,24,(t,u)=>{const a=u*Math.PI*2;return [.166*Math.sin(a),1.026+.025*t,.138*Math.cos(a)];}),gold);
 return {pieces,panels,pose(speed,time,cast){
  panels.forEach((panel,i)=>{
   const side=i<2?-1:1;
   panel.rotation.x=(i%2?-.13:.105)*speed+Math.sin(time*6.7+i)*.07*speed;
   panel.rotation.z=side*(.04+.055*speed+.08*cast);
  });
 }};
}
