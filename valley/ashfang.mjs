// Original blackglass dragon. Kept separate from the shared Vale dragon rig.
export function createAshfang(T) {
 const root=new T.Group(), wings=[];
 const matte=(color,metalness=.18)=>new T.MeshStandardMaterial({color,metalness,roughness:.64});
 const basalt=matte(0x3a3043), edge=matte(0x665069,.35), bone=matte(0xe4bc83,.24);
 const fire=new T.MeshBasicMaterial({color:0xff8134});
 const sphere=new T.SphereGeometry(1,14,9), plate=new T.DodecahedronGeometry(1), claw=new T.ConeGeometry(1,1,7);
 const add=(p,g,m,x,y,z,sx=1,sy=1,sz=1)=>{
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o;
 };
 function batch(g,m,parts){
  const instanced=new T.InstancedMesh(g,m,parts.length), o=new T.Object3D();
  parts.forEach(([x,y,z,sx,sy,sz,pitch=0,roll=0],i)=>{
   o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(pitch,0,roll);o.updateMatrix();
   instanced.setMatrixAt(i,o.matrix);
  });
  instanced.computeBoundingSphere();root.add(instanced);
 }
 add(root,sphere,basalt,0,1.06,-.25,.88,.76,1.46);
 add(root,sphere,edge,0,1.15,.55,.7,.76,.75);
 add(root,sphere,basalt,0,1.62,1.03,.43,.68,.69).rotation.x=.45;
 const crown=new T.Group();crown.position.set(0,2.02,1.47);root.add(crown);
 add(crown,plate,basalt,0,.03,.13,.46,.42,.64);
 add(crown,plate,edge,0,-.12,.57,.34,.24,.44);
 const jaw=new T.Group();jaw.position.set(0,-.22,.21);crown.add(jaw);
 add(jaw,plate,basalt,0,-.065,.39,.32,.11,.51);
 const throat=add(jaw,sphere,fire,0,.03,.39,.21,.075,.35);
 throat.visible=false;
 const segments=[],spikes=[],armor=[];
 for(const d of [-1,1]){
  add(crown,sphere,fire,d*.39,.04,.475,.072,.047,.08);
  add(crown,plate,edge,d*.31,.11,.27,.23,.103,.45).rotation.z=d*.22;
  for(let i=0;i<3;i++)add(crown,claw,bone,d*(.24+i*.092),.36-i*.085,-.26-i*.045,.103,.72-i*.14,.103).rotation.set(-.66,0,-d*(.19+i*.22));
  for(const z of [-.97,.77]){
   add(root,sphere,basalt,d*.66,.81,z,.32,.5,.37);
   const shin=add(root,sphere,edge,d*.81,.43,z+.14,.18,.41,.2);shin.rotation.x=-.34;
   add(root,plate,basalt,d*.85,.17,z+.35,.26,.17,.29);
   for(let j=-1;j<=1;j++)spikes.push([d*.85+j*.12,.13,z+.6,.065,.29,.065,Math.PI*.38]);
  }
  for(let j=0;j<6;j++)armor.push([d*(.52-(j%2)*.12),1.43+(j%2)*.19,.7-j*.4,.34,.22,.39,-.25,-d*.37]);
  const wing=new T.Group();wing.position.set(d*.61,1.63,.12);root.add(wing);wings.push(wing);
  const points=[[0,0,0],[d*1.26,1.29,.09],[d*3.08,1.38,-.68],[d*2.48,.44,-.68],[d*2.38,.31,-1.48],
   [d*1.64,-.04,-1.05],[d*1.39,-.21,-1.87],[d*.79,-.26,-1.25],[d*.53,-.29,-1.54],[d*.25,-.21,-.9]];
  const vertices=points.flat(), colors=[];
  points.forEach((_,i)=>{const c=new T.Color([0xf19459,0xa44a57,0x6d3b52,0x603043,0x582b45][i%5]);colors.push(c.r,c.g,c.b);});
  const membranes=new T.BufferGeometry();
  membranes.setAttribute('position',new T.Float32BufferAttribute(vertices,3));membranes.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  membranes.setIndex([0,1,5,1,2,3,1,3,5,3,4,5,0,5,7,5,6,7,0,7,9,7,8,9]);membranes.computeVertexNormals();
  add(wing,membranes,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9}),0,0,0);
  const bones=new T.BufferGeometry();
  bones.setAttribute('position',new T.Float32BufferAttribute([[0,1],[1,2],[1,4],[1,6],[0,8]].flatMap(([a,b])=>[...points[a],...points[b]]),3));
  wing.add(new T.LineSegments(bones,new T.LineBasicMaterial({color:0xdda279})));
  add(wing,claw,bone,d*1.29,1.38,.095,.072,.34,.072).rotation.z=-d*.48;
 }
 for(let j=0;j<7;j++){
  const t=j/6;
  segments.push([.97*t*t,.8-.5*t,-1.2-1.9*t,.34*(1-.75*t),.28*(1-.76*t),.4,-.15,-t*.27]);
  spikes.push([.97*t*t,1.07-.6*t,-1.22-1.9*t,.075,.33*(1-.5*t),.088,-.37]);
 }
 for(let j=0;j<6;j++)spikes.push([0,1.78-j*.07,.82-j*.37,.105,.52-j*.034,.12,-.27]);
 batch(sphere,basalt,segments);batch(claw,bone,spikes);batch(plate,edge,armor);
 function animate(time,warning,stunned){
  const flex=stunned?-.17:warning? .39: .08;
  wings.forEach((w,i)=>{const d=i?1:-1;w.rotation.z=d*(flex+.14*Math.sin(time*4.6));w.rotation.y=d*.16*Math.sin(time*3.2);});
  crown.rotation.x=stunned?.26:warning?-.24:.035*Math.sin(time*3);
  jaw.rotation.x=warning?.56:.09+.056*Math.sin(time*3);
  throat.visible=warning;
 }
 return {root,animate};
}
