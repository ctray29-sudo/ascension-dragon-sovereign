// Merge small static decorations only within one rigid joint and material.
// Animated groups, material identity, UVs and every triangle remain intact.
export function batchRig(T,root,exclude=new Set()){
 const vertex=new T.Vector3(),normalMatrix=new T.Matrix3();
 let saved=0;
 function visit(parent){
  for(const child of [...parent.children]){
   if(!exclude.has(child)&&!child.isMesh&&child.children.length)visit(child);
  }
  const materials=new Map();
  for(const child of parent.children){
   if(exclude.has(child)||!child.isMesh||child.isInstancedMesh||child.isSkinnedMesh||child.children.length||
      !child.visible||!child.matrixAutoUpdate||child.castShadow||child.receiveShadow||child.renderOrder!==0||
      child.onBeforeRender!==T.Object3D.prototype.onBeforeRender||
      child.onAfterRender!==T.Object3D.prototype.onAfterRender||
      child.layers.mask!==parent.layers.mask||!child.frustumCulled||Array.isArray(child.material)||
      child.material.transparent)continue;
   const g=child.geometry,a=g.attributes;
   if(!a.position||!a.normal||Object.keys(g.morphAttributes).length||g.drawRange.start!==0||
      g.drawRange.count!==Infinity)continue;
   const keys=Object.keys(a).sort();
   if(keys.some(name=>!['position','normal','uv','color'].includes(name)||
                     !(a[name].array instanceof Float32Array)||a[name].normalized||a[name].isInterleavedBufferAttribute))continue;
   child.updateMatrix();
   if(child.matrix.determinant()<=0)continue;
   const slots=materials.get(child.material)??new Map();
   materials.set(child.material,slots);
   const signature=keys.map(k=>k+':'+a[k].itemSize).join('/');
   const group=slots.get(signature)??{keys,children:[]};
   slots.set(signature,group);group.children.push(child);
  }
  for(const [material,slots] of materials)for(const {keys,children} of slots.values()){
   if(children.length<2)continue;
   const elements=children.reduce((n,m)=>n+m.geometry.attributes.position.count,0);
   // Keep index buffers 16-bit and bound single-joint batch sizes.
   if(elements>32768)continue;
   const arrays=Object.fromEntries(keys.map(k=>[k,new Float32Array(elements*children[0].geometry.attributes[k].itemSize)]));
   const index=new Uint16Array(children.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count),0));
   let cursor=0,offset=0;
   for(const child of children){
    const g=child.geometry,n=g.attributes.position.count;
    normalMatrix.getNormalMatrix(child.matrix);
    for(const key of keys){
     const src=g.attributes[key],array=arrays[key],start=offset*src.itemSize;
     if(key!=='position'&&key!=='normal'){array.set(src.array,start);continue;}
     for(let i=0;i<n;i++){
      vertex.fromBufferAttribute(src,i);
      if(key==='position')vertex.applyMatrix4(child.matrix);
      else vertex.applyNormalMatrix(normalMatrix);
      vertex.toArray(array,start+i*3);
     }
    }
    if(g.index)for(let i=0;i<g.index.count;i++)index[cursor++]=offset+g.index.getX(i);
    else for(let i=0;i<n;i++)index[cursor++]=offset+i;
    offset+=n;
   }
   const joined=new T.BufferGeometry();
   for(const k of keys)joined.setAttribute(k,new T.BufferAttribute(arrays[k],children[0].geometry.attributes[k].itemSize));
   joined.setIndex(new T.BufferAttribute(index,1));joined.computeBoundingBox();joined.computeBoundingSphere();
   const merged=new T.Mesh(joined,material);merged.name='Static joint batch';
   parent.remove(...children);parent.add(merged);
   saved+=children.length-1;
  }
 }
 visit(root);
 return saved;
}
