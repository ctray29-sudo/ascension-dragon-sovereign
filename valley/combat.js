import * as T from './three.js'
import {makeMantle} from './mantle.mjs'
import {batchRig} from './rig-batches.mjs'
import {buildFieldKit} from './field-kits.mjs'
import {buildRaiment} from './warden-raiment.mjs'
import {buildDuelist} from './duelist.mjs'
import {defaultParty,looks,readParty,writeParty} from './appearance.mjs'
import {CRUCIBLE_Z,arenaMask,buildCrucible} from './crucible.mjs'
import {createImpact, IMPACT_SECONDS} from './impact.mjs'
import {createAshfang} from './ashfang.mjs'
import {SWEEP_WARNING,lockSweep,inSweep,sidestep,sweepGeometry} from './glassfire.mjs'
import {emptyChain, pending, chainHit, assaultCost} from './chains.mjs?v=chains1'
import {loadDragonboundHead} from './dragonbound.js?v=iris1'
import {encounters, readChapter, writeChapter, next, forge, canForge, wardCost, defense, respawnIn, resolveEncounter, attune, relicPerks} from './chapter.mjs?v=glassheart1'
const $=id=>document.getElementById(id)
const {sin,cos,abs,max,min,PI}=Math, clamp=T.MathUtils.clamp
let seed=32
const random=()=> (seed=Math.imul(seed,16807)>>>0)/4294967296
const range=(a,b)=>a+random()*(b-a)
const path=z=>3.4*sin(.165*z)+1.6*sin(.31*z)
const distance=(x,z)=>abs(x-path(z))
const crucibleX=path(CRUCIBLE_Z)
function height(x,z){
 const d=distance(x,z)
 return .65*sin(.15*z)+.23*cos(.27*x)+.11*sin(.6*z+.3*x)+
  min(1,d*.16)*(.45*sin(x*.44+z*.27)+.16*sin(x*1.3)*cos(z*.71))+
  max(0,d-7)**1.28*(.11+.055*sin(.32*z+x*.19)) + max(0,abs(z)-34)*.38
}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.09,250)
const lambert=color=>new T.MeshLambertMaterial({color})
function mesh(parent,geometry,material,x=0,y=0,z=0){
 const obj=new T.Mesh(geometry,material)
 obj.position.set(x,y,z);parent.add(obj);return obj
}
function instances(geo,material,list){
 const items=new T.InstancedMesh(geo,material,list.length),o=new T.Object3D()
 list.forEach(([x,y,z,w,h,d,angle,color],i)=>{
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;o.updateMatrix()
  items.setMatrixAt(i,o.matrix)
  if(color)items.setColorAt(i,new T.Color(color))
 })
 items.computeBoundingSphere()
 scene.add(items);return items
}
function surface(geo,fn){
 const pos=geo.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++)colors.push(...fn(pos,i))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals();return geo
}
// Keep the original sample grid under the playable corridor. Only distant
// shoulders lose vertices; copying attributes preserves shading and scenery RNG.
function lighterTerrain(dense,columns,rows){
 const keep=[];
 for(let x=0;x<=columns;x++){
  if(x%2===0||Math.abs(x/columns*100-50)<=15||x===columns)keep.push(x)
 }
 const geo=new T.PlaneGeometry(100,110,keep.length-1,rows)
 for(const [name,source] of Object.entries(dense.attributes)){
  const size=source.itemSize, data=new Float32Array(keep.length*(rows+1)*size)
  let offset=0
  for(let z=0;z<=rows;z++)for(const x of keep){
   const index=(z*(columns+1)+x)*size
   for(let k=0;k<size;k++)data[offset++]=source.array[index+k]
  }
  geo.setAttribute(name,new T.Float32BufferAttribute(data,size))
 }
 return geo
}
function landscape([grass,trail,sky]){
 const dome=mesh(scene,new T.SphereGeometry(207,40,20),new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false}))
 dome.rotation.y=1.12
 const columns=134,rows=146
 const floor=new T.PlaneGeometry(100,110,columns,rows).rotateX(-PI/2)
 // Bake slope light, soil tint and winding path mask once per terrain vertex.
 const blend=[],basalt=[]
 surface(floor,(p,i)=>{
  const x=p.getX(i),z=p.getZ(i),y=height(x,z)
  p.setY(i,y);basalt.push(arenaMask(x,z,crucibleX))
  let light=clamp(.9+(y-height(x-1,z-1))*.38+.08*sin(.8*x+z*.6),.42,1.2)
  // Static contact shading at the trail lamps and the edges of the canopy.
  const lampZ=clamp(Math.round(z/6)*6,-18,12)
  const lampDist=Math.hypot(abs(x-path(lampZ))-2.38,z-lampZ)
  light*=1-.68*Math.exp(-lampDist*lampDist*1.45)
  light*=1-.33*T.MathUtils.smoothstep(distance(x,z),2,6)
  blend.push(T.MathUtils.smoothstep(distance(x,z)+range(-.24,.24),.84,2.16))
  return [light*.81,light,light*.84]
 })
 floor.setAttribute('wild',new T.Float32BufferAttribute(blend,1))
 floor.setAttribute('basalt',new T.Float32BufferAttribute(basalt,1))
 for(const tex of [grass,trail]) tex.wrapS=tex.wrapT=T.RepeatWrapping
 const earth=new T.MeshLambertMaterial({map:grass,vertexColors:true})
 earth.onBeforeCompile=s=>{
  s.uniforms.stone={value:trail}
  s.vertexShader='attribute float wild; attribute float basalt; varying float field; varying float blackglass;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfield=wild; blackglass=basalt;')
  s.fragmentShader='uniform sampler2D stone; varying float field; varying float blackglass;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 uvRock=vMapUv*vec2(22.,24.);
   vec4 rock=texture2D(stone,uvRock);
   vec4 meadow=mix(rock,texture2D(map,uvRock*.7)*vec4(.65,1.,.95,1.),field);
   vec3 mineral=mix(vec3(.10,.083,.105),vec3(.39,.29,.29),rock.r);
   diffuseColor*=mix(meadow,vec4(mineral,1.),blackglass);`)
 }
 const ground=mesh(scene,floor,earth)
 let reducedFloor
 function terrainQuality(index){
  ground.geometry=index===0?(reducedFloor??=lighterTerrain(floor,columns,rows)):floor
 }
 // Distant ridges have sparse silhouettes and baked snow bands.
 for(let k=0;k<2;k++){
  const ridge=new T.CylinderGeometry(1,1,1,192,13,true)
  surface(ridge,(p,i)=>{
   const u=i%193*PI/96,t=p.getY(i)+.5
   const radius=40+k*33+t*28+5*sin(9*u)+3*cos(21*u+t)
   const crag=.45+.27*sin(7*u+k)+.17*cos(13*u)+.07*sin(41*u)+.055*sin(83*u)
   const y=-6+t*(9+(16+25*k)*crag)+sin(u*47+t*5)*t*2
   p.setXYZ(i,sin(u)*radius,y,cos(u)*radius)
   const snow=T.MathUtils.smoothstep(y+3*sin(u*71),20,31)
   const v=.13+.13*t+snow*.65+.07*cos(u*59)
   return [v*.82,v*.91,v+ .04]
  })
  mesh(scene,ridge,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 }
 return {dome,terrainQuality}
}
function canvasMap(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'))
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
function forest(trailTexture){
 // Layer hundreds of tapered twig sprays into a single reusable cutout.
 const fir=canvasMap(256,512,c=>{
  c.fillStyle='#443232';c.fillRect(124,65,8,447)
  for(let j=0;j<146;j++){
   const y=range(14,451),dir=random()<.5?-1:1,len=(y*.245+9)*range(.36,1)
   c.strokeStyle=['#173835','#214439','#305343','#466348','#233e3a'][j%5]
   c.lineWidth=2
   c.beginPath()
   for(let n=0;n<62;n++){
    const t=n/62,x=128+dir*t*len,h=y+t*len*.58-t*t*len*.35
    c.moveTo(x,h);c.lineTo(x+dir*range(1,13),h+range(-15,23)*(1.5-t))
   }
   c.stroke()
  }
 })
 const trees=[],rocks=[],herbs=[]
 for(let i=0;i<1120;i++){
  const x=range(-40,40),z=range(-46,46),d=distance(x,z),y=height(x,z)
  if(arenaMask(x,z,crucibleX)>.42||d<4.7||abs(x)<5&&z<0||d<10&&random()<.76)continue
  const h=range(3,11),w=h*range(.32,.47)
  trees.push([x,y+h*.43,z,w,h,1,0])
  if(d<15)trees.push([x,y+h*.43,z,w,h,1,PI/2])
 }
 const cards=instances(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:fir,alphaTest:.37,side:T.DoubleSide}),trees)
 const stone=new T.DodecahedronGeometry(1,0)
 const rockAttr=stone.attributes.position
 for(let i=0;i<rockAttr.count;i++){
  const x=rockAttr.getX(i),y=rockAttr.getY(i),z=rockAttr.getZ(i)
  rockAttr.setY(i,y+.26*sin(x*5+z*7))
 }
 stone.computeVertexNormals()
 for(let i=0;i<600;i++){
  const x=range(-29,29),z=range(-38,38),d=distance(x,z)
  if(d<2||arenaMask(x,z,crucibleX)>.54)continue
  const r=range(.1,.65)*(d>9?4:1)
  rocks.push([x,height(x,z)-r*.24,z,r,range(.4,1.6)*r,r*.87,i,random()<.5?'#6f726c':'#746961'])
 }
 instances(stone,new T.MeshLambertMaterial({map:trailTexture}),rocks)
 const tuft=canvasMap(128,128,c=>{
  for(let i=0;i<68;i++){
   const x=range(29,99),tip=x+range(-28,28)
   c.fillStyle=['#5a763d','#859448','#435634','#b6a155'][i%4]
   c.beginPath();c.moveTo(x,128);c.quadraticCurveTo(x,68,tip,range(12,85));c.lineTo(x+5,128);c.fill()
  }
 })
 for(let i=0;i<5400;i++){
  const z=range(-35,31),x=path(z)+range(-10,10),d=distance(x,z)
  if(d<range(1.25,2.1)||arenaMask(x,z,crucibleX)>.48)continue
  const h=range(.25,.76)
  herbs.push([x,height(x,z)+h*.26,z,h*1.15,h,1,i,'#d5db96'])
 }
 const meadow=instances(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:tuft,alphaTest:.44,side:T.DoubleSide}),herbs)
 const blooms=[]
 for(let i=0;i<1200;i++){
  const x=range(-8,8),z=range(-32,25)
  if(distance(x,z)<1.65||arenaMask(x,z,crucibleX)>.42)continue
  const r=range(.028,.079)
  blooms.push([x,height(x,z)+range(.2,.46),z,r,r*1.75,r,i,['#ffca67','#ba80eb','#ebdefc'][i%3]])
 }
 const flowers=instances(new T.OctahedronGeometry(),lambert(0xffffff),blooms)
 return [cards,meadow,flowers]
}

const targetZ=-22,targetX=path(targetZ)
function shrine(){
 const y=height(targetX,targetZ)
 const wall=canvasMap(128,512,c=>{
  c.fillStyle='#584d4a';c.fillRect(0,0,128,512)
  for(let row=0;row<24;row++)for(let j=-1;j<3;j++){
   const v=range(34,57)
   c.fillStyle='hsl(29,10%,'+v+'%)';c.fillRect(j*64+row%2*32,row*512/24,63,20)
  }
 })
 const blocks=[],trim=[],spires=[]
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   const x=targetX+side*(2.65+j*1.31),z=targetZ-j*1.4,h=7.8-j*1.5
   blocks.push([x,y+h/2-1,z,1,h+2,1.18,0])
   for(const a of [0,.4,h-1,h-.8,h]){
    trim.push([x,y+a,z,1.28,.16,1.41,0])
   }
   spires.push([x,y+h+1.72,z,.92,3.5,.92,PI/4])
  }
  for(let z=-18;z<=12;z+=6){
   const x=path(z)+2.38*side,b=height(x,z)
   blocks.push([x,b+.42,z,.43,1.3,.43,0])
   trim.push([x,b+1.05,z,.56,.14,.56,0])
  }
 }
 instances(new T.BoxGeometry(),new T.MeshLambertMaterial({map:wall,color:0xb3aaba}),blocks)
 instances(new T.BoxGeometry(),lambert(0xd1ad6a),trim)
 instances(new T.ConeGeometry(1,1,4),lambert(0x314459),spires)
 const oldGold=lambert(0xb99353),fire=new T.MeshBasicMaterial({color:0xffefae})
 for(const r of [2.2,2.5,2.72])mesh(scene,new T.TorusGeometry(r,r===2.5?.21:.045,6,64),r===2.5?oldGold:fire,targetX,y+4,targetZ)
 const facets=[]
 for(let i=0;i<16;i++){
  const a=PI*i/8
  facets.push([targetX+cos(a)*2.51,y+4+sin(a)*2.51,targetZ+.21,.09,.19,.1,a])
 }
 for(const [x,b,z] of trim.filter(item=>item[3]===.56))facets.push([x,b+.31,z,.13,.25,.13,0])
 instances(new T.OctahedronGeometry(),fire,facets)
 const glow=canvasMap(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,64)
  g.addColorStop(0,'#fffadc');g.addColorStop(.18,'#ffb44977');g.addColorStop(1,'#e6651400')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const light=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false}))
 light.position.set(targetX,y+4,targetZ+.5);light.scale.setScalar(7);scene.add(light)
 const jewel=mesh(scene,new T.OctahedronGeometry(.48),fire,targetX,y+4,targetZ+.6)
 jewel.scale.y=2
 return jewel
}

function traveler(role=0){
 let duelist=null,duelistFur=null,duelistMaterial=null,raiment=null,wardenCloth=null,fieldKit=null;
 const hero=new T.Group(),rig=new T.Group();hero.add(rig);scene.add(hero)
 const gilded=lambert([0xeabd65,0xbac8d4,0xbda45e,0xd4c6a1][role]),hide=lambert([0x171923,0x343c49,0x243d2a,0x233c69][role]),skin=lambert([0x9d6345,0xd3a080,0x875338,0xb98060][role])
 const scarlet=lambert([0x29252d,0x566575,0x426d3d,0x315f9c][role]),hair=lambert([0x211817,0x593b26,0x201914,0x382b24][role])
 const sphere=new T.SphereGeometry(1,14,10)
 function oval(parent,mat,x,y,z,w,h,d){
  const part=mesh(parent,sphere,mat,x,y,z);part.scale.set(w,h,d);return part
 }
 const legs=[],arms=[],knees=[],elbows=[];
 const trimMat=new T.MeshStandardMaterial({color:[0x9d703a,0xb1aa88,0x83704b,0xb4a46a][role],roughness:.59,metalness:.32});
 const leather=canvasMap(64,64,ctx=>{
  ctx.fillStyle='#9a8d7b';ctx.fillRect(0,0,64,64);
  for(let i=0;i<1300;i++){
   const a=(i*2143%97)/96;
   ctx.fillStyle='rgba('+(a>.5?'238,214,176,':'29,18,13,')+((i%12)*.01+.04)+')';
   ctx.fillRect((i*53+i*i*7)%64,(i*29+i*i*17)%64,1+i%2,1+i%3);
  }
 });
 leather.wrapS=leather.wrapT=T.RepeatWrapping;
 const fitted=new T.MeshStandardMaterial({color:[0x3a2a21,0x37404c,0x263a29,0x485877][role],map:leather,roughness:.94});
 // Cross-sections follow anatomical taper instead of joined round capsules.
 function localShell(parent,mat,rings,segments=14){
  const positions=[],uv=[],tri=[];
  rings.forEach(([y,rx,rz,oz=0],j)=>{
   for(let i=0;i<=segments;i++){
    const th=i/segments*PI*2;
    positions.push(cos(th)*rx,y,oz+sin(th)*rz);uv.push(i/segments,j/(rings.length-1));
    if(j&&i<segments){
     const bottom=(j-1)*(segments+1)+i,top=j*(segments+1)+i;
     tri.push(bottom,top,bottom+1,bottom+1,top,top+1);
    }
   }
  });
  const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shape.setIndex(tri);shape.computeVertexNormals();
  return mesh(parent,shape,mat);
 }
 const heavy=role===1?1.17:role===2?.93:1;
 for(const side of [-1,1]){
  const leg=new T.Group();leg.position.set(side*.111,.88,0);rig.add(leg);legs.push(leg);
  const knee=new T.Group();knee.position.set(0,-.415,-.017);leg.add(knee);knees.push(knee);
  localShell(leg,fitted,[[-.44,.062,.073],[-.34,.074,.086],[-.20,.094*heavy,.103],[-.086,.109*heavy,.118,.009],[.028,.091,.101],[.058,.001,.001]]);
  localShell(knee,hide,[[-.45,.055,.07],[-.39,.055,.068],[-.25,.067,.081,.013],[-.123,.083,.083,.012],[.024,.066,.075]]);
  const boot=localShell(knee,fitted,[[-.463,.003,.003,-.058],[-.438,.072,.142,-.067],[-.402,.073,.14,-.061],[-.376,.063,.094,-.021],[-.29,.057,.065]]);
  boot.rotation.y=side*.055;
  const guard=oval(knee,trimMat,0,-.106,-.078,.058,.125,.023);guard.rotation.x=.085;
  const arm=new T.Group();arm.position.set(side*(role===1?.234:.193),1.387,0);arm.rotation.z=side*.11;rig.add(arm);arms.push(arm);
  const elbow=new T.Group();elbow.position.set(side*.018,-.278,-.014);arm.add(elbow);elbows.push(elbow);
  localShell(arm,fitted,[[-.304,.052,.055],[-.24,.056,.060],[-.14,.068*heavy,.075],[-.06,.077*heavy,.08],[.041,.053,.06],[.062,.001,.001]]);
  localShell(elbow,hide,[[-.272,.037,.045],[-.231,.038,.047],[-.123,.049,.057],[-.04,.062,.065],[.02,.045,.052]]);
  oval(elbow,trimMat,0,-.13,-.043,.049,.094,.024);
  oval(elbow,fitted,0,-.298,-.012,.046,.067,.041);
 }
 const waist=role===1?.158:role===2?.113:.124;
 localShell(rig,fitted,[[.811,.001,.001],[.84,.169*heavy,.116,.02],[.92,.174*heavy,.121,.011],
  [1.01,.152*heavy,.104],[1.11,waist,.097],[1.19,.147*heavy,.113,-.007],[1.29,.173*heavy,.134,-.019],
  [1.37,.184*heavy,.115],[1.427,.142*heavy,.086],[1.49,.059,.057],[1.514,.051,.05]]);
 localShell(rig,trimMat,[[.978,.151*heavy,.108],[.988,.162*heavy,.112],[1.021,.158*heavy,.109],[1.027,.148*heavy,.106]]);
 const headPivot=new T.Group(),placeholder=new T.Group();
 headPivot.position.set(0,1.67,-.022);rig.add(headPivot);headPivot.add(placeholder);
 oval(placeholder,skin,0,-.05,.022,.141,.205,.158);
 oval(placeholder,hair,0,.02,.065,.168,.187,.171);
 oval(rig,scarlet,0,1.443,.016,.137,.052,.104)
 if(role===0){
  const diadem=mesh(rig,new T.TorusGeometry(.117,.007,5,21,Math.PI),gilded,0,1.789,-.037);diadem.rotation.x=PI/2;diadem.scale.y=.94;
  const crest=mesh(rig,new T.OctahedronGeometry(.018),gilded,0,1.782,-.15);crest.scale.y=1.6;
 }
 // Tailored cape with a scalloped hem, woven highlights and gold border.
 const cloth=new T.PlaneGeometry(1,1,28,24)
 surface(cloth,(p,i)=>{
  const u=p.getX(i)*2,v=.5-p.getY(i)
  p.setXYZ(i,u*(.27+.16*v),-v*(1.18-.12*u*u+.026*cos(14*u)),.212*v+.036*cos(14*u)*(.5+v))
  return abs(u)>.92||v>.94||v>.83&&v<.89?[1,.59,.14]:[[.13,.31,.12,.12][role]+.06*cos(14*u),[.11,.35,.32,.24][role],[.15,.42,.13,.48][role]]
 })
 const cape=mesh(rig,cloth,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),0,1.43,.164)
 for(let i=0;i<9;i++)oval(placeholder,hair,sin(i*2.9)*.035,-.10-i*.059,.218+i*.015,.109-i*.008,.077,.065)
 oval(rig,gilded,0,1.008,.132,.032,.026,.014)
 if(role===1){
 fieldKit=buildFieldKit(T,rig,arms,elbows,'vanguard');
 hero.scale.setScalar(1.12);
 }else if(role===2){
  // The bow lives on the left forearm, so aiming and walking move the weapon.
  const yew=new T.MeshStandardMaterial({color:0x614325,roughness:.68});
  const linen=lambert(0x82946a),leaves=lambert(0x294936);
  const grip=new T.Group();grip.position.set(0,-.286,-.085);grip.rotation.y=-.62;elbows[0].add(grip);
  const stave=new T.CatmullRomCurve3([[.12,-.42],[-.075,-.28],[-.136,0],[-.075,.28],[.12,.42]].map(([x,y])=>new T.Vector3(x,y,0)));
  mesh(grip,new T.TubeGeometry(stave,18,.017,6,false),yew);
  mesh(grip,new T.CylinderGeometry(.003,.003,.84,5),linen,.12,0,0);
  for(const y of [-.35,0,.35])mesh(grip,new T.CylinderGeometry(.025,.025,.048,6),gilded,y===0?-.136:.013,y,0);
  const quiver=new T.Group();quiver.position.set(.126,1.155,.209);quiver.rotation.z=-.28;rig.add(quiver);
  mesh(quiver,new T.CylinderGeometry(.072,.044,.56,9),yew);
  mesh(quiver,new T.TorusGeometry(.069,.012,5,12),gilded,0,.275,0).rotation.x=PI/2;
  for(const side of [-1,1]){
   mesh(quiver,new T.CylinderGeometry(.008,.008,.35,5),linen,side*.023,.29,.019*side);
  }
  const collar=localShell(rig,leaves,[[1.359,.141,.127,.026],[1.408,.132,.109,.019],[1.458,.106,.079]]);
  fieldKit=buildFieldKit(T,rig,arms,elbows,'ranger');
  hero.scale.setScalar(.94);
 }else if(role===3){
  const ivory=new T.MeshStandardMaterial({color:0xe3dbcf,roughness:.89,side:T.DoubleSide});
  const royal=new T.MeshStandardMaterial({color:0x3c527c,roughness:.84,side:T.DoubleSide});
  const gold=new T.MeshStandardMaterial({color:0xb99a59,metalness:.3,roughness:.52,side:T.DoubleSide});
  wardenCloth=ivory;
  raiment=buildRaiment(T,rig,arms,ivory,royal,gold);
  const staff=new T.Group();staff.position.set(.009,-.274,-.084);staff.rotation.z=-.13;elbows[1].add(staff);
  mesh(staff,new T.CylinderGeometry(.023,.028,1.31,9),gold,0,.109,0);
  mesh(staff,new T.OctahedronGeometry(.104),new T.MeshStandardMaterial({color:0x8bcfff,emissive:0x17466f,roughness:.33}),0,.904,0);
  mesh(staff,new T.TorusGeometry(.126,.011,7,23),gold,0,.906,0);
  mesh(rig,new T.OctahedronGeometry(.045),gold,0,1.315,-.163);
 }else{
  const bronze=new T.MeshStandardMaterial({color:0xb6935d,roughness:.56,metalness:.31,side:T.DoubleSide});
  duelistMaterial=new T.MeshStandardMaterial({color:0x412b23,map:fitted.map,roughness:.8,side:T.DoubleSide});
  const lining=new T.MeshStandardMaterial({color:0x221c25,roughness:.91,side:T.DoubleSide});
  duelist=buildDuelist(T,rig,arms,{leather:duelistMaterial,lining,bronze});
  duelistFur=makeMantle(T);duelistFur.geometry.translate(0,-1.42,0);duelistFur.position.y=1.42;rig.add(duelistFur);
  // The shaped linen neckband covers the portrait crop beneath the chin.
  localShell(rig,lining,[[1.44,.096,.092],[1.49,.083,.077],[1.534,.073,.074],[1.551,.071,.066]]);
  const buckle=mesh(rig,new T.OctahedronGeometry(.049),bronze,0,.997,-.149);buckle.scale.set(.95,.72,.31);
  const arm=elbows[1];
  mesh(arm,new T.BoxGeometry(.038,.61,.019),bronze,0,-.48,-.052).rotation.x=.24;
  mesh(arm,new T.BoxGeometry(.13,.025,.038),bronze,0,-.307,-.046);
 }
 // Distinct role silhouette. Dragonbound's torso keeps its ornaments, not a bulky helmet.
 if(role===0){
  const gem=mesh(rig,new T.OctahedronGeometry(.041),new T.MeshStandardMaterial({color:0x82371d,emissive:0x321005}),0,1.32,-.19);
  gem.scale.y=1.3;
 }
 const shadow=canvasMap(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#10091ad9');g.addColorStop(1,'#10091a00');c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const shade=mesh(scene,new T.PlaneGeometry(1.5,1.18),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
 shade.rotation.x=-PI/2
 let stride=0
 const originals=[fitted,hide,trimMat,cape.material,skin,hair].map(m=>m.color.getHex());
 function tailor(spec){
  const frames={standard:[1,1,1],compact:[.94,.91,.98],tall:[.97,1.09,1.01],broad:[1.16,1.01,1.09]};
  rig.scale.set(...frames[spec.frame]);
  const dyes={ember:[0x6d2922,0x41252d,0xd4a369,0xff9781],moon:[0xb7bbcd,0x505c7e,0xd9e5f5,0xaecaff],forest:[0x3d644b,0x293e3b,0xc3a768,0xa5ceab]};
  const skins={warm:0xbc805f,deep:0x69402f},hairColors={ebony:0x2d2023,copper:0xa14f27,silver:0xb9adc5};
  const palette=dyes[spec.dye]??originals;
  [fitted,hide,trimMat,cape.material].forEach((m,i)=>m.color.setHex(palette[i]));
  if(duelistMaterial)duelistMaterial.color.setHex(spec.dye==='original'?0x412b23:palette[0]);
  if(wardenCloth)wardenCloth.color.setHex(spec.dye==='original'?0xe3dbcf:palette[0]);
  if(fieldKit)fieldKit.materials.shell.color.setHex(spec.dye==='original'?(role===1?0x687781:0x3e5946):palette[0]);
  skin.color.setHex(skins[spec.skin]??originals[4]);hair.color.setHex(hairColors[spec.hair]??originals[5]);
 }
 const batched=batchRig(T,rig,new Set([cape,duelistFur]));
 return {hero,headPivot,placeholder,tailor,batched,pose(dt,speed,time,action=0,dodgePose=0,roll=0,variant=null){
  stride+=dt*speed*10
    legs.forEach((leg,i)=>{
   const swing=sin(stride+i*PI);
   leg.rotation.x=swing*.48*speed;
   knees[i].rotation.x=max(0,-swing)*.84*speed;
   arms[i].rotation.x=-leg.rotation.x*.70;
   elbows[i].rotation.x=-.14-(.21+max(0,swing)*.56)*speed;
  });
  const scripted=role===0&&variant&&action>0;
  const age=scripted?1-min(1,action/IMPACT_SECONDS):0;
  const gesture=scripted?sin(PI*min(1,age*1.1))**.7:sin(PI*min(1,action/.42));
  arms[0].rotation.z=-.11;arms[1].rotation.z=role===3?.11:0;rig.rotation.y=0;
  if(action>0){
   elbows[1].rotation.x-=.86*gesture;
   if(role===1){
    if(variant==='Intercept'){
     arms[0].rotation.x-=1.14*gesture;arms[0].rotation.z+=.42*gesture;
     elbows[0].rotation.x-=.49*gesture;
    }else{arms[0].rotation.x-=.56*gesture;arms[1].rotation.x-=1.64*gesture;}
   }
   else if(role===2){arms[0].rotation.x-=1.19*gesture;arms[1].rotation.x-=.9*gesture;arms[1].rotation.z=.65*gesture}
   else if(role===3){
    const sanctuary=variant==='Sanctuary';
    arms[0].rotation.x-=(sanctuary?1.25:.58)*gesture;
    arms[1].rotation.x-=(sanctuary?1.72:1.08)*gesture;
    arms[0].rotation.z-=.5*gesture;arms[1].rotation.z+=(sanctuary?.52:.19)*gesture;
    elbows[1].rotation.x+=.52*gesture;rig.rotation.y=.27*gesture;
   }
   else if(scripted&&variant==='guardbreak'){
    arms[0].rotation.x-=.98*gesture;arms[1].rotation.x-=2.05*gesture;
    elbows[0].rotation.x-=.48*gesture;knees[0].rotation.x+=.38*gesture;
   }else if(scripted&&variant==='flamearc'){
    rig.rotation.y=(.66-1.56*age)*gesture;
    arms[1].rotation.x-=(1.13+age*.51)*gesture;
    arms[1].rotation.z=(.74-age*1.64)*gesture;
    elbows[1].rotation.x+=.51*gesture;
   }else{arms[1].rotation.x-=1.75*gesture}
  }else if(role!==3)arms[1].rotation.z=0;
  headPivot.rotation.y=role===0?sin(time*.81)*.057:0;
  const phase=roll>0?1-min(1,roll/.48):0,theta=-2*PI*phase;
  rig.rotation.z=role===0&&!roll&&dodgePose>0?.19*sin(PI*min(1,dodgePose/.54)):0;
  rig.rotation.x=roll>0?theta:(role===1?.11:.055)*gesture;
  rig.position.y=roll>0?.77*(1-cos(theta))-.29*sin(PI*phase):0;
  rig.position.z=roll>0?-.77*sin(theta):scripted&&variant==='guardbreak'?-.27*gesture:0;
  if(roll>0){
   legs.forEach((leg,i)=>{leg.rotation.x=-.75*sin(PI*phase);knees[i].rotation.x=1.34*sin(PI*phase);arms[i].rotation.x=-1.3*sin(PI*phase);elbows[i].rotation.x=-.89*sin(PI*phase);});
  }
  cape.rotation.x=-.31*speed+.033*sin(time*3)-.16*gesture;
  duelist?.animate(speed,time,gesture,roll);raiment?.pose(speed,time,gesture);fieldKit?.pose(speed,time,gesture);
  if(duelistFur)duelistFur.rotation.x=.009*sin(time*6)*speed-.027*gesture;


  const {x,z}=hero.position
  hero.position.y=height(x,z)+.034*abs(sin(stride))*speed+.009*sin(time*2.5+role)-.16*(dodgePose>.43?1:0)
  shade.position.set(x,height(x,z)+.048,z)
 }}
}

export async function start(){
 const canvas=$('view'),context=canvas.getContext('webgl2',{alpha:false,antialias:false})
 if(!context)throw Error('WebGL2 unavailable')
 const renderer=new T.WebGLRenderer({canvas,context})
 const loader=new T.TextureLoader()
 const textures=await Promise.all(['aerial_grass_rock','rocky_trail','dusk'].map(async name=>{
  const tex=await loader.loadAsync('./'+name+'.webp');tex.colorSpace=T.SRGBColorSpace;return tex
 }))
 scene.fog=new T.FogExp2(0xc1b4bb,.016)
 scene.add(new T.HemisphereLight(0xfff4ef,0xc3afbf,1.85))
 const sun=new T.DirectionalLight(0xffdc9e,2.4)
 sun.position.set(-5,6,-4);scene.add(sun);
 const portraitKey=new T.DirectionalLight(0xffddba,1.65),portraitRim=new T.DirectionalLight(0xbed8ff,1.15);
 scene.add(portraitKey,portraitRim);portraitKey.visible=portraitRim.visible=false;
 scene.add(buildCrucible(T,height,crucibleX));
 const {dome,terrainQuality}=landscape(textures),layers=forest(textures[1]),jewel=shrine(),leader=traveler();
 const {hero,pose}=leader;canvas.dataset.dragonboundKit='duelist';
 const companions=[traveler(1),traveler(2),traveler(3)].map((pawn,i)=>({...pawn,cd:.8+i*.1,poseTimer:0,intent:'Follow',action:'',special:0}));
 const party=[leader,...companions];
 canvas.dataset.rigBatches=String(party.reduce((sum,pawn)=>sum+pawn.batched,0));
 const portraitLabels=['character','vanguard','ranger','warden'];
 const portraits={female:null,male:null};
 const headSlots=party.map(()=>({female:null,male:null}));
 const portraitSkin={warm:0xe5bd9a,deep:0x98694c};
 const portraitHair={ebony:0x33272b,copper:0xb86c49,silver:0xdbe4ff};
 const local={getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v)};
 let {state:partyLook,writable:lookWritable}=readParty(local);
 function styleMember(i){
  const pawn=party[i],spec=partyLook.members[i],slot=headSlots[i],key=portraitLabels[i];
  pawn.tailor(spec);
  canvas.dataset[key+'Face']=spec.face;
  canvas.dataset[key+'Dye']=spec.dye;
  for(const existing of Object.values(slot))if(existing)existing.visible=false;
  const base=portraits[spec.face];
  pawn.placeholder.visible=!base;
  if(!base){canvas.dataset[key]='fallback';return;}
  if(!slot[spec.face]){
   const head=base.clone(true);
   for(const layer of [0,4])head.children[layer].material=head.children[layer].material.clone();
   pawn.headPivot.add(head);slot[spec.face]=head;
  }
  const head=slot[spec.face],female=spec.face==='female';
  const factors={balanced:[1,1,1],angular:[.94,1.04,1.05],soft:[1.07,.97,.96]}[spec.shape];
  const dimensions=female?[[.144,.144,.144],[.142,.146,.141],[.143,.149,.138],[.127,.147,.144]][i]:[.136,.136,.136];
  head.scale.set(...dimensions.map((x,k)=>x*factors[k]));
  head.position.set(0,female?[0,-.004,.005,-.012][i]:-.007,female?0:-.016);
  head.children[0].material.color.setHex(portraitSkin[spec.skin]??(female?[0xffffff,0xffffff,0xe3c0aa,0xf4e5e0][i]:0xffffff));
  const hair=head.children[4].material;
  hair.color.setHex(portraitHair[spec.hair]??(female?[0x54423b,0x54423b,0xb77b4c,0xdbe4ff][i]:0x4d3f36));
  hair.emissive.setHex(spec.hair==='silver'?0x82788c:spec.hair==='copper'?0x8a321f:0x000000);
  hair.emissiveIntensity=spec.hair==='silver'?.23:.13;
  head.visible=true;canvas.dataset[key]=i?'textured':'dragonbound';
 }
 party.forEach((_,i)=>styleMember(i));
 for(const sex of ['female','male'])loadDragonboundHead(loader,sex).then(head=>{
  portraits[sex]=head;party.forEach((_,i)=>{if(partyLook.members[i].face===sex)styleMember(i);});
 }).catch(()=>{/* Procedural heads remain available. */});
 const pawnFX=companions.map((_,i)=>{
  const fx=mesh(scene,i===1?new T.SphereGeometry(.09,8,6):new T.TorusGeometry(.47,.038,5,18),new T.MeshBasicMaterial({color:[0xffce79,0xa9ed75,0x79ddff][i]}));
  fx.visible=false;if(i!==1)fx.rotation.x=-PI/2;
  return {fx,life:0,duration:.38,from:new T.Vector3(),to:new T.Vector3()};
 });
 const wardSigil=mesh(scene,new T.TorusGeometry(.43,.031,5,24),new T.MeshBasicMaterial({
  color:0xe0d8ff,transparent:true,depthWrite:false
 }));wardSigil.visible=false;wardSigil.rotation.x=-PI/2;
 const vanguard=1,ranger=2,warden=3;
 const followSlots=[[-1.42,1.55],[-.67,.46],[1.33,1.65]];
 let heroGesture=0,heroAction=null;
 function showPawnAction(i,from,to,strong=false){
  const e=pawnFX[i];e.life=e.duration=strong?.52:.38;e.strong=strong;
  e.fx.material.color.setHex((strong?[0x9be3ff,0xf6ff9b,0xded1ff]:[0xffce79,0xa9ed75,0x79ddff])[i]);
  if(i===1)e.fx.scale.setScalar(strong?1.7:1);
e.from.copy(from);e.to.copy(to);e.from.y+=1.15;e.to.y+=i===1?1.3:.11;
 }
 function updatePawnFX(dt){
  wardSigil.visible=false;let wardEffect='none';
  for(const [i,e] of pawnFX.entries()){
   e.life=max(0,e.life-dt);e.fx.visible=e.life>0;
   if(!e.fx.visible)continue;
   const t=1-e.life/e.duration;
   if(i===1)e.fx.position.lerpVectors(e.from,e.to,t);
   else {e.fx.position.copy(e.to);e.fx.scale.setScalar(.7+t*1.35);}
   if(i===2&&e.strong){
    wardEffect='sanctuary';
    if(!reduceFX){wardSigil.visible=true;wardSigil.position.copy(e.to);wardSigil.position.y+=.24+t*.43;
     wardSigil.scale.setScalar(1+t*1.3);wardSigil.material.opacity=(1-t)*.8;}
   }
  }
  if(canvas.dataset.wardenEffect!==wardEffect)canvas.dataset.wardenEffect=wardEffect;
 }

 const enemy=new T.Group();scene.add(enemy);
 const classic=new T.Group();enemy.add(classic);
 const ashfang=createAshfang(T);enemy.add(ashfang.root);
 const ember=lambert(0x74392e),horn=lambert(0xe1b177);
 const body=mesh(classic,new T.SphereGeometry(1,14,10),ember,0,1,0);body.scale.set(.78,.62,1.28);
 const head=mesh(classic,new T.SphereGeometry(.48,12,8),ember,0,1.43,1.07);head.scale.set(.88,.8,1.3);
 for(const side of [-1,1]){
  mesh(classic,new T.ConeGeometry(.11,.62,6),horn,side*.26,1.88,.95).rotation.x=-.48;
  for(const z of [-.66,.55]){const leg=mesh(classic,new T.BoxGeometry(.28,.8,.34),ember,side*.57,.49,z);leg.rotation.x=.16;}
 }
 mesh(classic,new T.ConeGeometry(.36,2.2,8),ember,0,.95,-1.89).rotation.x=-PI/2;
 const wings=[-1,1].map(side=>{
  const group=new T.Group();classic.add(group);group.position.set(side*.52,1.3,.2);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([
   0,0,0,side*2.06,1.18,-.5,side*1.6,.02,-1.18,
   0,0,0,side*1.6,.02,-1.18,side*.41,-.33,-.93
  ],3));geo.computeVertexNormals();
  mesh(group,geo,new T.MeshLambertMaterial({color:0xa5523e,side:T.DoubleSide}));
  return group;
 });
 const reduceFX=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const impact=createImpact(T);scene.add(impact.root);
 const pulse=mesh(scene,new T.TorusGeometry(1,.06,6,32),new T.MeshBasicMaterial({color:0xffc36a}));pulse.rotation.x=-PI/2;pulse.visible=false;
 const glassfire=sweepGeometry(T,height);scene.add(glassfire.mesh);
 const storage=local;
 let {state:quest,writable}=readChapter(storage),active=next(quest), activeIndex=quest.defeated, engaged=false;
 let perks=relicPerks(quest);
 const skillCost=()=>{const cost=assaultCost(chain,fightTime);return cost===15?perks.arcCost:cost;};
 let chain=emptyChain(),fightTime=0,stagger=0,comboFlash=0,comboType=null,opening=0,cover=0,sweep=null,sweepFlash=0,phaseBeat=0;
 let hp=0,health=[100,100,100,100],bond=0,form=0,cd=0,tick=0,flash=0,dodge=0,breath=0,mode=0,roll=0,rollYaw=0;
 const modes=['Manual','Assist','Auto'];
 let actionUntil=0;
 function sayAction(text){$('action-note').textContent=text;actionUntil=performance.now()+2100;}

 const campZ=12, campX=path(campZ);
 const forgeX=campX+2.39,forgeZ=campZ+.25;
 const camp=mesh(scene,new T.CylinderGeometry(.78,.92,.36,9),horn,forgeX,height(forgeX,forgeZ)+.18,forgeZ);
 mesh(camp,new T.OctahedronGeometry(.43),new T.MeshBasicMaterial({color:0xffd47d}),0,.83,0);
 const atCamp=()=>Math.hypot(hero.position.x-campX,hero.position.z-campZ)<3.1;
 const distanceToEnemy=()=>Math.hypot(hero.position.x-enemy.position.x,hero.position.z-enemy.position.z);
 function save(){
  writable=writeChapter(storage,quest,writable);
  $('save-note').textContent=writable?'Checkpoint saved':'Session only · save unavailable';
 }
 if(!writable)$('save-note').textContent='Session only · existing save protected';
 function finish(){
  if(!active || hp>0)return;
  const {gold,name}=active,replay=activeIndex<quest.defeated;
  quest=resolveEncounter(quest,activeIndex,Date.now());save();
  $('log').textContent=name+(replay?' defeated in rematch · returns in 60s':' defeated · +'+gold+' gold'+(quest.defeated===3?' · Embercrest earned':!next(quest)?' · Hollow Crown earned':''));
  placeEncounter();
 }
 function strike(skill){
  const cost=skill?skillCost():0;
  if(!engaged||!active||!health[0]||cd>0||distanceToEnemy()>4.8||bond<cost)return;
  const result=chainHit(chain,skill?'assault':'strike',fightTime);
  chain=result.next;bond=skill?bond-cost:min(100,bond+15);
  if(result.type){
   comboType=result.type;comboFlash=IMPACT_SECONDS;
   if(comboType==='guardbreak'){
    const interrupted=breath>0;
    const attack=sweep?'Glassfire Sweep':'Dragonfire';
    breath=0;sweep=null;cover=0;tick=0;stagger=.88;opening=1.65;
    sayAction(interrupted?'Guardbreak · '+attack+' interrupted! Ranger opening':'Guardbreak · boss staggered!');
   }else sayAction('Flame Arc · heavy finisher!');
  }
  hp=max(0,hp-((skill?74:32)+result.bonus+(result.type==='flamearc'?perks.arcBonus:0))*(form>0?2:1));
  cd=skill?1.35:.62;heroAction=result.type;heroGesture=result.type?IMPACT_SECONDS:.42;flash=.3;finish();
  return result.type;

 }
 function transform(){if(engaged&&bond>=100&&form<=0&&health[0]){bond=0;form=8;}}
 function evade(manual=false){if(health[0]&&!dodge){dodge=.92;if(manual){roll=.48;rollYaw=hero.rotation.y;}}}
 function manualStrike(skill){
  if(!health[0])return sayAction('Return to camp to recover.');
  if(!engaged||!active||distanceToEnemy()>4.8){
   if(skill)return sayAction('Assault needs a nearby boss and 30 Bond.');
   if(!heroGesture){heroAction=null;heroGesture=.42;}
   return sayAction('Practice swing · get closer to a boss to hit.');
  }
  if(cd>0)return sayAction('Recovering · '+cd.toFixed(1)+'s');
  const cost=skillCost();
  if(skill&&bond<cost)return sayAction('Assault needs '+cost+' Bond · you have '+bond+'.');
  if(!strike(skill))sayAction(skill?'Assault!':'Strike!');
 }
 $('attack').onclick=()=>manualStrike(false);
 $('skill').onclick=()=>manualStrike(true);
 $('ult').onclick=()=>{
  if(!health[0])return sayAction('Return to camp to recover.');
  if(!engaged)return sayAction('Dragon Form is a combat ability · enter a boss fight.');
  if(form>0)return sayAction('Dragon Form is already active.');
  if(bond<100)return sayAction('Dragon Form needs 100 Bond · you have '+bond+'.');
  transform();sayAction('Dragon Form unleashed.');
 };
 $('dodge').onclick=()=>{
  if(!health[0])return sayAction('Return to camp to recover.');
  if(dodge>0)return sayAction('Wait a moment before dodging again.');
  evade(true);sayAction('Dodge! Forward roll.');
 };
 function rematchChoice(time){
  for(let i=quest.defeated-1;i>=0;i--)if(respawnIn(quest,i,time)===0)return i;
  return -1;
 }
 function rematchWait(time){
  let wait=Infinity;
  for(let i=0;i<quest.defeated;i++)wait=min(wait,respawnIn(quest,i,time));
  return Math.ceil(wait/1000);
 }
 $('rematch').onclick=()=>{
  if(!health[0])return sayAction('Return to camp to recover first.');
  if(engaged)return sayAction('Finish the current fight or return to camp.');
  const time=Date.now(),choice=rematchChoice(time);
  if(choice<0)return sayAction(quest.defeated?'Next rematch in '+rematchWait(time)+'s.':'Defeat your first boss to unlock rematches.');
  placeEncounter(choice);release();yaw=0;pitch=.125;
  const z=encounters[choice].z+3.65,x=path(encounters[choice].z);
  hero.position.set(x,height(x,z),z);hero.rotation.y=0;
  companions.forEach(({hero:pawn},i)=>{const px=x+followSlots[i][0],pz=z+followSlots[i][1];pawn.position.set(px,height(px,pz),pz);});
  sayAction('Rematch · '+encounters[choice].name);
 };
 $('auto').onclick=()=>{$('auto').textContent=modes[mode=(mode+1)%modes.length];};
 $('forge').onclick=()=>{
  const previous=quest;quest=forge(quest,atCamp()&&!engaged);
  if(quest!==previous){save();$('log').textContent='Ember ward forged · enemy damage reduced';}
 };
 $('attune').onclick=()=>{
  const style=quest.attunement==='edge'?'ward':'edge',updated=attune(quest,style,atCamp()&&!engaged);
  if(updated===quest)return;
  quest=updated;perks=relicPerks(quest);save();
  sayAction(style==='edge'?'Glassheart: Ember Edge · stronger, cheaper Flame Arc':'Glassheart: Kin Ward · stronger, faster Intercept');
 };
 const wardrobe=$('party-style'),styleFields=['face','shape','frame','skin','hair','dye'];
 let memberIndex=0,viewIndex=0,closeup=false;
 function showStyle(){
  const spec=partyLook.members[memberIndex];
  styleFields.forEach(field=>{$('style-'+field).value=spec[field];});
  $('style-note').textContent=lookWritable?'Cosmetics only · saved on this device':'Session only · existing appearance data protected';
  $('style-zoom').textContent=closeup?'Full body':'Face close-up';
  $('style-zoom').setAttribute('aria-pressed',String(closeup));
  $('style-preview').textContent=['Front','Three-quarter','Back'][viewIndex]+' view';
 }
 $('customize').onclick=()=>{
  if(!atCamp()||engaged||wardrobe.open)return;
  release();showStyle();wardrobe.showModal();
 };
 $('style-member').onchange=e=>{memberIndex=Number(e.target.value);showStyle();};
 function updateStyle(patch){
  if(!wardrobe.open||!atCamp()||engaged)return;
  const nextLook=looks(partyLook,memberIndex,patch);
  if(nextLook===partyLook)return;
  partyLook=nextLook;styleMember(memberIndex);lookWritable=writeParty(local,partyLook,lookWritable);showStyle();
 }
 styleFields.forEach(field=>{$('style-'+field).onchange=e=>updateStyle({[field]:e.target.value});});
 $('style-reset').onclick=()=>updateStyle(defaultParty().members[memberIndex]);
 $('style-zoom').onclick=()=>{closeup=!closeup;showStyle();};
 $('style-preview').onclick=()=>{viewIndex=(viewIndex+1)%3;showStyle();};
 wardrobe.addEventListener('close',()=>{release();$('customize').focus();});
 function placeEncounter(index=quest.defeated){
  activeIndex=index;active=encounters[index]??null;hp=active?.hp??0;engaged=false;tick=breath=flash=0;chain=emptyChain();stagger=comboFlash=opening=cover=sweepFlash=phaseBeat=0;heroAction=null;heroGesture=0;sweep=null;companions.forEach((a,i)=>{a.cd=.8+i*.1;a.poseTimer=a.special=0;a.action='';pawnFX[i].life=0;});
  if(active){
   const z=active.z;enemy.position.set(path(z),height(path(z),z),z);
   enemy.scale.setScalar([.84,1.18,1.55,1.37,1.62][index]);
   ember.color.setHex([0x74392e,0x9c4429,0x92331e,0x514c41,0x332657][index]);
   for(const w of wings)w.children[0].material.color.setHex([0xa5523e,0xbc673f,0xb94425,0xd19742,0x864db4][index]);
  }
  enemy.visible=active!==null;
  ashfang.root.visible=activeIndex===3&&!!active;
  classic.visible=!!active&&!ashfang.root.visible;
  canvas.dataset.bossDesign=ashfang.root.visible?'blackglass':classic.visible?'classic':'none';
 }
 placeEncounter();
 const keys=new Set(),stick=$('stick'),pad=$('pad')
 let yaw=0,pitch=.125,dx=0,dy=0,moveId=null,lookId=null,lx,ly
 function release(){
  moveId=lookId=null;dx=dy=0;stick.style.transform='';keys.clear()
 }
 function reset(){
  release();yaw=0;pitch=.125;hero.position.set(campX,height(campX,campZ),campZ);hero.rotation.y=0;
  companions.forEach(({hero: pawn},i)=>{const x=campX+followSlots[i][0],z=campZ+followSlots[i][1];pawn.position.set(x,height(x,z),z);});
 }
 reset();$('reset').onclick=()=>{reset();health=[100,100,100,100];bond=form=cd=dodge=roll=0;placeEncounter();$('log').textContent='Party rested at Emberwatch';}
 function move(e){
  if(moveId!==e.pointerId)return
  const r=pad.getBoundingClientRect(),radius=r.width*.32
  dx=(e.clientX-r.left-r.width/2)/radius;dy=(e.clientY-r.top-r.height/2)/radius
  const n=max(1,Math.hypot(dx,dy));dx/=n;dy/=n
  stick.style.transform='translate('+dx*radius+'px,'+dy*radius+'px)'
 }
 pad.onpointerdown=e=>{
  if(moveId!==null)return
  moveId=e.pointerId;pad.setPointerCapture(moveId);move(e)
 }
 pad.onpointermove=move
 pad.onlostpointercapture=e=>{if(e.pointerId===moveId){moveId=null;dx=dy=0;stick.style.transform=''}}
 canvas.onpointerdown=e=>{
  if(lookId!==null)return
  lookId=e.pointerId;canvas.setPointerCapture(lookId);lx=e.clientX;ly=e.clientY
 }
 canvas.onpointermove=e=>{
  if(e.pointerId!==lookId)return
  yaw-=(e.clientX-lx)*.005;pitch=clamp(pitch+(e.clientY-ly)*.004,-.08,.86)
  lx=e.clientX;ly=e.clientY
 }
 canvas.onlostpointercapture=e=>{if(e.pointerId===lookId)lookId=null}
 window.onkeydown=e=>{if(!wardrobe.open)keys.add(e.code);};window.onkeyup=e=>keys.delete(e.code)
 window.onblur=release
 const profiles=[[.78,.55],[1,.8],[1.4,1]]
 let preset=1,scale=1,pendingResize=false
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  const ratio=min(devicePixelRatio,profiles[preset][0],Math.sqrt(2600000/(innerWidth*innerHeight)))*scale
  renderer.setSize(Math.floor(innerWidth*ratio),Math.floor(innerHeight*ratio),false)
 }
 window.onresize=resize
 const buttons=[...document.querySelectorAll('nav > button')]
 function quality(index){
  preset=index;scale=1
  terrainQuality(index)
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  layers.forEach(m=>m.count=Math.floor(m.instanceMatrix.count*profiles[index][1]))
  resize()
 }
 buttons.forEach((b,i)=>b.onclick=()=>quality(i));quality(1)
 $('stats').onclick=()=>{
  $('metrics').hidden=!$('metrics').hidden
  $('stats').setAttribute('aria-expanded',String(!$('metrics').hidden))
 }
 let last=0,samples=[],elapsed=0,loaded=0,losses=0,paused=false,fast=0
 function pause(){last=0;samples=[];elapsed=0;release()}
 document.onvisibilitychange=pause
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();paused=true;losses++;pause();$('notice').textContent='Graphics paused · waiting for recovery'
 })
 canvas.addEventListener('webglcontextrestored',()=>{
  paused=false;pause();$('notice').textContent=''
 })
 const marker=$('boss-marker'), projected=new T.Vector3(), markerDirection=new T.Vector3(), cameraForward=new T.Vector3();
 function updateMarker(){
  if(!active||!health[0]){marker.hidden=true;return;}
  const world=enemy.position;
  projected.set(world.x,world.y+3.7*enemy.scale.y,world.z);
  markerDirection.copy(projected).sub(camera.position);
  camera.getWorldDirection(cameraForward);
  projected.project(camera);
  const inView=markerDirection.dot(cameraForward)>0&&Math.abs(projected.x)<.87&&Math.abs(projected.y)<.72;
  marker.hidden=!inView;
  if(inView)marker.style.transform='translate3d('+((projected.x*.5+.5)*innerWidth).toFixed(0)+'px,'+((.5-projected.y*.5)*innerHeight).toFixed(0)+'px,0)';
 }
 let lastScan=-Infinity,nearbyRematch=-1;
 function checkRespawn(now){
  if(now-lastScan<160)return;
  lastScan=now;
  if(activeIndex<quest.defeated&&active&&distanceToEnemy()>12)placeEncounter();
  const p=hero.position,time=Date.now();
  let found=-1, distance=9;
  for(let i=0;i<quest.defeated;i++){
   const z=encounters[i].z,d=Math.hypot(p.x-path(z),p.z-z);
   if(d<distance){found=i;distance=d;}
  }
  nearbyRematch=found;
  if(engaged||activeIndex<quest.defeated||active&&distanceToEnemy()<9)return;
  if(found>=0&&respawnIn(quest,found,time)===0)placeEncounter(found);
 }
 const updateText=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value;};
 function updateHUD(){
  const campNow=atCamp(),time=Date.now(),ready=quest.defeated===0?-1:rematchChoice(time);
  $('rematch').hidden=quest.defeated===0;
  if(actionUntil&&performance.now()>actionUntil){actionUntil=0;$('action-note').textContent='';}
  updateText('goal',active?(activeIndex<quest.defeated?'Rematch':'Fight '+(quest.defeated+1)+'/'+encounters.length)+' · '+active.name+' · '+Math.ceil(distanceToEnemy())+' m':(ready>=0?'Rematch ready · Tap Rematch':'Route complete · Next rematch in '+rematchWait(time)+'s'));
  const target=active?.name.split(',')[0];
  updateText('boss-marker',target?'◆ '+target:'');
  updateText('region-name',arenaMask(hero.position.x,hero.position.z,crucibleX)>.55?'Blackglass Crucible':'Vale of Embers');
  updateText('route',active
    ?(distanceToEnemy()<5?'Boss ahead':(active.z<hero.position.z?'North toward the Sun Gate':'South toward Emberwatch')+(quest.defeated===3?' · Ashfang is behind the gate':quest.defeated===4?' · Nightshear is past camp':''))
    :(ready>=0?'Tap Rematch to travel straight to '+encounters[ready].name.split(',')[0]:'Stay here or explore; bosses return after 60 seconds'));
  const wait=nearbyRematch<0?0:respawnIn(quest,nearbyRematch,Date.now());
  updateText('respawn',wait>0?encounters[nearbyRematch].name.split(',')[0]+' returns in '+Math.ceil(wait/1000)+'s':'');
  updateText('battle',!health[0]?'Defeated · return to Emberwatch':active&&engaged?(breath>0?(sweep?'GLASSFIRE SWEEP · Leave the violet lane':'DODGE · Dragonfire incoming'):active.name+' · '+hp+' HP'):'Follow the trail into the Vale');
  updateText('party','Party HP '+health.map(Math.ceil).join(' · ')+' | Bond '+bond+(form>0?' | Dragon '+Math.ceil(form)+'s':''));
  const trail=pending(chain,fightTime).join('/');
  updateText('combo-guide',engaged
   ?trail.endsWith('strike/strike')?'Combo ready · Assault for Guardbreak'
    :trail.endsWith('strike/assault')?'Combo ready · Strike for Flame Arc'
    :trail==='strike'?'Next: Strike for Guardbreak, or Assault ('+perks.arcCost+' Bond) for Flame Arc'
    :'Combos · Strike, Strike, Assault | Strike, Assault, Strike'
   :'Combat combos unlock when you engage a boss');
  updateText('pawns',companions.map((a,i)=>['Vanguard','Ranger','Warden'][i]+': '+(a.poseTimer>0?a.action:a.intent)).join(' · '));
  updateText('gear',quest.gold+' gold · Ward '+quest.ward+(quest.defeated>=3?' · Embercrest relic':'')+(quest.defeated===encounters.length?' · Hollow Crown relic':''));
  const relic=$('attune');relic.hidden=quest.defeated<4;
  relic.disabled=!campNow||engaged;
  const rename=quest.attunement==='edge'?'Switch to Kin Ward':quest.attunement==='ward'?'Switch to Ember Edge':'Attune Glassheart';
  updateText('attune',rename);
  updateText('relic-info',quest.defeated<4?'':quest.attunement==='edge'?'Glassheart · Ember Edge: stronger, cheaper Flame Arc':quest.attunement==='ward'?'Glassheart · Kin Ward: stronger, quicker pawn shield':'Glassheart earned · attune at Emberwatch');
  $('customize').disabled=!campNow||engaged;
  const b=$('forge');b.disabled=!canForge(quest,campNow&&!engaged);
  updateText('forge',quest.ward>=3?'Ward maxed':'Forge ward · '+wardCost(quest)+' G');
 }
 function frame(now){
  requestAnimationFrame(frame)
  if(paused||document.hidden)return
  const ms=last?now-last:0,dt=min(.08,ms/1000);last=now;fightTime+=dt
  if(wardrobe.open){
   const subject=party[memberIndex].hero,q=subject.position;
   const a=subject.rotation.y+[0,.86,Math.PI][viewIndex];
   const frame=partyLook.members[memberIndex].frame,scale=frame==='tall'?1.09:frame==='compact'?.91:1;
   const zNear=closeup?1.13:2.77,focus=(closeup?1.58:1.05)*scale;
   camera.position.set(q.x-zNear*sin(a),q.y+focus+(closeup?.09:.32),q.z-zNear*cos(a));
   camera.lookAt(q.x,q.y+focus,q.z);camera.updateMatrixWorld();
   marker.hidden=true;dome.position.copy(camera.position);
   // Hide other rigs in this camera render only; they never change location or gameplay visibility.
   const visible=party.map(({hero:pawn})=>pawn.visible);
   party.forEach(({hero:pawn},i)=>{pawn.visible=i===memberIndex;});
   portraitKey.position.set(-sin(a+.68),1.2,-cos(a+.68));
   portraitRim.position.set(sin(a-.51),.8,cos(a-.51));
   camp.visible=false;portraitKey.visible=portraitRim.visible=true;
   try{renderer.render(scene,camera);}finally{
    camp.visible=true;portraitKey.visible=portraitRim.visible=false;
    party.forEach(({hero:pawn},i)=>{pawn.visible=visible[i];});
   }
   return;
  }
  let x=dx+keys.has('KeyD')-keys.has('KeyA'),z=dy+keys.has('KeyS')-keys.has('KeyW')
  const p=hero.position;
  checkRespawn(now);
  if(active && distanceToEnemy()<5 && health[0])engaged=true;
  if(engaged && health[0] && mode===2){
   const range=distanceToEnemy();
   // A timed guard avoids the repeated retreat/approach loop and leaves
   // player steering in charge, including a thumb resting on the stick.
   if(breath>0 && breath<.38 && (sweep?inSweep(sweep,p.x,p.z):range<5)){
    const ready=cd<=0&&bond>=30&&pending(chain,fightTime).join('/')==='strike/strike'&&range<=4.8;
    if(ready)strike(true);else evade();
   }
   if(breath===0 && range>3.2 && moveId===null && Math.hypot(x,z)<.085){
    const dir=Math.atan2(p.x-enemy.position.x,p.z-enemy.position.z)-yaw;
    x=-sin(dir);z=-cos(dir);
   }
  }
  const speed=min(1,Math.hypot(x,z))
  if(roll>0){
   p.z=clamp(p.z-cos(rollYaw)*dt*3.75,-31,26);
   p.x=clamp(p.x-sin(rollYaw)*dt*3.75,-13,13);
   roll=max(0,roll-dt);
  }else if(speed>.085){
   const dir=yaw+Math.atan2(-x,-z)
   hero.rotation.y+=Math.atan2(sin(dir-hero.rotation.y),cos(dir-hero.rotation.y))*min(1,dt*15)
   p.z=clamp(p.z-cos(dir)*speed*dt*(dodge>.67?8:5),-31,26)
   p.x=clamp(p.x-sin(dir)*speed*dt*(dodge>.67?8:5),-13,13)
  }
  heroGesture=max(0,heroGesture-dt);
  const moving=roll>0?'roll':dodge>0?'dodge':speed>.085?'walk':'idle';
  if(canvas.dataset.motion!==moving)canvas.dataset.motion=moving;
  pose(dt,speed,now*.001,heroGesture,dodge,roll,heroAction);jewel.rotation.y+=dt;
  const isFighting=active&&engaged&&health[0]&&distanceToEnemy()<13;
  const formation=[p,...companions.map(a=>a.hero.position)];
  companions.forEach((a,index)=>{
   const id=index+1,q=a.hero.position,e=enemy.position;
   a.cd=max(0,a.cd-dt);a.special=max(0,a.special-dt);a.poseTimer=max(0,a.poseTimer-dt);
   a.hero.visible=health[id]>0;
   if(!health[id]){a.intent='Down';return;}
   let tx=p.x+followSlots[index][0],tz=p.z+followSlots[index][1],face=null,aid=-1;
   a.intent='Follow';
   if(isFighting&&active){
    const distance=Math.hypot(q.x-e.x,q.z-e.z);
    if(id===vanguard){tx=e.x-1.26;tz=e.z+1.24;face=e;a.intent='Close in';}
    if(id===ranger){
     const angle=Math.atan2(p.z-e.z,p.x-e.x)+.68;
     tx=e.x+Math.cos(angle)*4.65;tz=e.z+Math.sin(angle)*4.65;face=e;
     a.intent=distance<3.3?'Make space':'Hold range';
    }
    if(id===warden){
     for(let i=0;i<health.length;i++)if(health[i]>0&&health[i]<=92&&(aid<0||health[i]<health[aid]))aid=i;
     if(aid>=0){
      face=formation[aid];const aDist=Math.hypot(face.x-q.x,face.z-q.z);a.intent='Aid '+['Hero','Vanguard','Ranger','Warden'][aid];
      if(aid===id||aDist<4.4){
       tx=q.x;tz=q.z;
       if(!a.cd){
        const sanctuary=health[aid]<=60&&!a.special;
        health[aid]=min(100,health[aid]+(sanctuary?30:18));a.cd=1.35;a.poseTimer=.42;
        a.action=sanctuary?'Sanctuary':'Cast heal';
        if(sanctuary)a.special=6;
        showPawnAction(index,q,face,sanctuary);
       }
      }
      else{tx=face.x+(q.x-face.x)*2.3/aDist;tz=face.z+(q.z-face.z)*2.3/aDist;}
     } else {a.intent='Watch allies';tx=p.x+1.55;tz=p.z+2.05;face=e;}
    }else if(id===vanguard&&breath>0&&!a.special&&Math.hypot(q.x-p.x,q.z-p.z)<3.7&&health[0]){
     cover=breath+.15;a.special=perks.interceptCooldown;a.cd=max(a.cd,.65);a.poseTimer=.55;
     a.action='Intercept';showPawnAction(index,q,p,true);
    }else if(!a.cd&&distance<=(id===vanguard?2.35:6.2)&&(id!==ranger||distance>=2.6)){
     a.cd=id===vanguard?1.28:1.35;a.poseTimer=.42;
     const piercing=id===ranger&&opening>0&&!a.special;
     if(piercing){opening=0;a.special=3.5;}
     a.action=id===vanguard?'Slash':piercing?'Piercing Arrow':'Loose arrow';
     hp=max(0,hp-(id===vanguard?21:piercing?56:29));flash=.3;showPawnAction(index,q,e,piercing);finish();
    }
   }
   if(isFighting&&sweep&&id!==vanguard&&(inSweep(sweep,q.x,q.z)||inSweep(sweep,tx,tz))){
    [tx,tz]=sidestep(sweep,q.x,q.z,id===ranger?-1:1);a.intent='Clear Glassfire';a.poseTimer=0;
   }
   tx=clamp(tx,-13,13);tz=clamp(tz,-31,26);
   const vx=tx-q.x,vz=tz-q.z,d=Math.hypot(vx,vz),pace=id===vanguard?4.6:id===ranger?4.05:3.65;
   if(d>.12){const stride=min(1,dt*pace/d);q.x+=vx*stride;q.z+=vz*stride;}
   const fx=face?face.x-q.x:vx,fz=face?face.z-q.z:vz;
   if(Math.hypot(fx,fz)>.1){
    const dir=Math.atan2(-fx,-fz);
    a.hero.rotation.y+=Math.atan2(sin(dir-a.hero.rotation.y),cos(dir-a.hero.rotation.y))*min(1,dt*12);
   }
   a.pose(dt,min(1,d),now*.001,a.poseTimer,0,0,a.action);
  });
  updatePawnFX(dt);
  cd=max(0,cd-dt);opening=max(0,opening-dt);cover=max(0,cover-dt);sweepFlash=max(0,sweepFlash-dt);stagger=max(0,stagger-dt);comboFlash=max(0,comboFlash-dt);form=max(0,form-dt);dodge=max(0,dodge-dt);flash=max(0,flash-dt);
  hero.scale.setScalar(form>0?1.25:1);
  if(engaged&&active&&health[0]){
   if(mode===2&&bond>=100)transform();
   if(mode>0&&breath===0)strike(mode===2&&bond>=(perks.arcCost<15?skillCost():30));
   if(engaged && stagger===0 && (tick+=dt)>=(active.cadence??1.2) && breath===0){
    tick=0;
    if(engaged && distanceToEnemy()<5.3){
     if(activeIndex===3&&hp<=active.hp*.64&&(phaseBeat++%2===0)){
      sweep=lockSweep(enemy.position.x,enemy.position.z,p.x,p.z);
      glassfire.setLane(sweep);breath=SWEEP_WARNING;sweepFlash=0;
     }else breath=active.warning??.73;
    }
   }
   if(breath>0){
    breath-=dt;
    if(breath<=0){
     breath=0;
     const hit=sweep?inSweep(sweep,p.x,p.z):distanceToEnemy()<5;
     const damage=defense(quest,active.damage+(sweep?11:0));
     if(active&&hit&&dodge<=.43){
      const intercepted=cover>0&&health[vanguard]>0&&Math.hypot(companions[0].hero.position.x-p.x,companions[0].hero.position.z-p.z)<3.7;
      health[0]=max(0,health[0]-(intercepted?Math.ceil(damage*perks.interceptDamage):damage));
      if(intercepted)sayAction('Intercept · Vanguard shielded you');
      else if(sweep)sayAction('Glassfire Sweep · You were hit');
      if(!sweep&&health[1])health[1]=max(0,health[1]-Math.ceil(damage/2));
     }else if(sweep)sayAction(hit?'Glassfire Sweep · Dodged':'Glassfire Sweep · Escaped the lane');
     if(sweep){
      if(!reduceFX)sweepFlash=.18;
      companions.forEach(({hero:pawn},i)=>{
       if(health[i+1]&&inSweep(sweep,pawn.position.x,pawn.position.z))
        health[i+1]=max(0,health[i+1]-Math.ceil(damage/2));
      });
      sweep=null;tick=0;
     }
     cover=0;
    }
   }
  }
  wings.forEach((w,i)=>w.rotation.z=(i===0?-1:1)*(sin(now*.005)*.15+(breath>0?.34:0)));
  if(ashfang.root.visible)ashfang.animate(now*.001,breath>0,stagger>0);
  glassfire.mesh.visible=!!active&&(sweep!==null||sweepFlash>0);
  glassfire.mesh.material.color.setHex(sweep?0xca64fd:0xffb471);
  glassfire.mesh.material.opacity=sweep?.46:sweepFlash*3.6;
  const ring=breath>0&&!sweep;
  pulse.visible=!!active&&(ring||flash>0);
  if(pulse.visible){
   pulse.position.copy(enemy.position);pulse.position.y+=.25;
   pulse.material.color.setHex(ring?0xff5c37:0xffc36a);
   pulse.scale.setScalar(ring?4.4:1+(.3-flash)*4);
  }
  const effectType=active&&comboFlash>0?comboType:null;
  const showing=impact.update(effectType,1-comboFlash/IMPACT_SECONDS,
   enemy.position,Math.atan2(hero.position.x-enemy.position.x,hero.position.z-enemy.position.z),preset,reduceFX);
  const effectLabel=showing?effectType:'none';
  if(canvas.dataset.comboEffect!==effectLabel)canvas.dataset.comboEffect=effectLabel;
  updateHUD();
  // Pull back smoothly as the blackglass dragon fills the screen. Yaw is still entirely player-controlled.
  const framing=ashfang.root.visible?1-T.MathUtils.smoothstep(distanceToEnemy(),3.5,8):0;
  const c=camera.position,boom=4.2+2.2*framing,r=boom*cos(pitch)
  c.set(p.x+r*sin(yaw),p.y+1.35+.8*framing+boom*sin(pitch),p.z+r*cos(yaw))
  if(framing>0&&p.z<targetZ-.75)c.z=min(c.z,targetZ-.75);
  c.y=max(c.y,height(c.x,c.z)+.52)
  const focus=.33*framing;
  camera.lookAt(p.x+(enemy.position.x-p.x)*focus,p.y+1.32+.63*framing,p.z+(enemy.position.z-p.z)*focus);
  camera.updateMatrixWorld();updateMarker();dome.position.copy(c)
  if(pendingResize){resize();pendingResize=false}
  renderer.render(scene,camera)
  if(!loaded){
   loaded=performance.now();$('notice').textContent=''
  }
  if(ms>0){samples.push(ms);elapsed+=ms}
  if(elapsed<750&&ms>0)return
  if(!samples.length)return
  const average=elapsed/samples.length
  samples.sort((a,b)=>a-b)
  const p95=samples[Math.ceil(.95*samples.length)-1],info=renderer.info
  $('fps').textContent=Math.round(1000/average)+' FPS · '+average.toFixed(1)+' ms '
  $('metrics').textContent=[
   canvas.width+' × '+canvas.height+' · '+Math.round(scale*100)+'% scale',
   'p95 '+p95.toFixed(1)+' ms · '+info.render.calls+' calls',
   'View '+Math.round(yaw*180/PI)+'° / '+Math.round(pitch*180/PI)+'°',
   info.render.triangles+' triangles · '+info.memory.textures+' textures',
   'First frame '+Math.round(loaded)+' ms · losses '+losses,
   canvas.dataset.rigBatches+' static rig draws combined'
  ].join('\n')
  fast=average<25?fast+1:0
  const next=clamp(scale+(average>36?-.1:fast>=3?.05:0),.6,1)
  if(next!==scale){scale=next;pendingResize=true;fast=0}
  elapsed=0;samples=[]
 }
 requestAnimationFrame(frame)
}
