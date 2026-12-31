import * as T from './vendor/three.module.js'
import {mergeGeometries} from './vendor/BufferGeometryUtils.js'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const scene=new T.Scene(), camera=new T.PerspectiveCamera(66,1,.055,145)
export const hands=new T.Scene(), eye=new T.PerspectiveCamera(58,1,.025,4)
export const obstacles=[]
const sun=V(-.55,.85,-.38).normalize()
const skyColor=0xffd69b
scene.fog=new T.Fog(skyColor,14,75)
const solid=new T.MeshBasicMaterial({vertexColors:true}),bright=new T.MeshBasicMaterial({vertexColors:true,fog:false})
const stage=new T.Group()
scene.add(stage)
const metal=0x34414a, dark=0x18222a, black=0x0c131a, orange=0xf19727, white=0xebe5c8, rust=0xb14c29
function place(parent,object,x,y,z){
 parent.add(object); object.position.set(x,y,z);return object
}
export function group(parent,x=0,y=0,z=0){return place(parent,new T.Group(),x,y,z)}
const cube=new T.BoxGeometry(),cylinders={}
function shape(p,geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,unlit=false){
 const m=place(p,new T.Mesh(geo,unlit?bright:solid),x,y,z)
 m.rotation.set(rx,ry,rz);m.scale.set(w,h,d);m.userData.tint=c
 return m
}
export function box(p,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,unlit=false){
 return shape(p,cube,c,x,y,z,w,h,d,rx,ry,rz,unlit)
}
function cyl(p,c,x,y,z,r,h,n=8,rx=0,top=1,unlit=false){
 const key=n+'-'+top
 const geo=cylinders[key]??=new T.CylinderGeometry(top,1,1,n)
 return shape(p,geo,c,x,y,z,r,h,r,rx,0,0,unlit)
}
function line(p,c,a,b,w){
 const mid=a.clone().lerp(b,.5),m=box(p,c,mid.x,mid.y,mid.z,w,a.distanceTo(b),w)
 m.quaternion.setFromUnitVectors(V(0,1),b.clone().sub(a).normalize())
 return m
}
// Bake flat sunlight into local vertex colours and batch by material.
function bake(root){
 root.updateMatrixWorld(true)
 const inv=root.matrixWorld.clone().invert(),sets=[[],[]]
 root.traverse(m=>{
  if(!m.isMesh)return
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))
  const normals=g.attributes.normal,colors=[],base=new T.Color(m.userData.tint)
  const norm=V()
  for(let i=0;i<normals.count;i+=3){
   norm.fromBufferAttribute(normals,i)
   const l=Math.max(norm.dot(sun),0),ambient=.56+.18*norm.y
   const col=m.material===bright?base:new T.Color(base.r*(ambient+1.05*l),base.g*(ambient+.87*l),base.b*(ambient+.14+.55*l))
   for(let k=0;k<3;k++)colors.push(col.r,col.g,col.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  sets[+(m.material===bright)].push(g)
 })
 root.clear()
 sets.forEach((gs,i)=>{
  if(!gs.length)return
  const geo=mergeGeometries(gs)
  geo.computeBoundingSphere()
  root.add(new T.Mesh(geo,i?bright:solid))
  for(const g of gs)g.dispose()
 })
 return root
}
let seed=11
function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const cover=[
 [[-7,6,5,2.6,2.7],[7,4,4,3,2.3],[-10,-6,3,4,2.5],[6,-8,6,2.5,2.6],[-3,-10,2,2,1.7],[13,11,3,3,2.4],[-13,13,3,3,2.2],[-15,-13,3,3,2.2],[14,-2,2,3,2.3],[0,16,6,2,2.1]],
 [[-5,7,3,5,2.65],[5,7,3,5,2.65],[-13,2,6,2,2.3],[13,2,6,2,2.3],[-8,-9,6,3,2.2],[8,-9,6,3,2.2],[0,-12,3,3,3],[-12,14,5,3,2.1],[12,14,5,3,2.1],[-3,-2,3,2,1.7],[3,-2,3,2,1.7]],
 [[-6,3,7,2,2.55],[6,3,7,2,2.55],[-11,10,3,5,2.5],[11,10,3,5,2.5],[0,16,8,2,2.5],[-3,-7,3,6,2.6],[3,-7,3,6,2.6],[-13,-4,3,4,2],[13,-4,3,4,2],[-10,-14,5,2,2.7],[10,-14,5,2,2.7]]
]
function observatory(p,x,z){
 const mast=group(p,x,0,z)
 cyl(mast,0x284869,0,4,0,2.6,8,8,0,.46)
 for(const h of [3,6,8])cyl(mast,0xff6d24,0,h,0,2.8-h*.16,.45)
 const dish=group(mast,0,9,0)
 dish.rotation.set(.82,-.4,.28)
 for(let i=0;i<16;i++){
  const rib=group(dish)
  rib.rotation.y=i*Math.PI/8
  box(rib,0xc6ecfc,0,.38,1.6,1.25,.23,3.3,-.25)
  box(rib,0xf1fbff,0,1.31,4.05,1.85,.22,2.25,-.55)
  line(rib,0x415e7f,V(0,-.15,0),V(0,1.66,4.9),.14)
  if(i%4===0)line(rib,metal,V(0,1.85,4.8),V(0,4,0),.085)
 }
 cyl(dish,0xff8c21,0,4,0,.46,.8,8,0,1,true)
}
function reactor(p){
 const ring=group(p,0,12,-27)
 for(let i=0;i<24;i++){
  const arc=group(ring)
  arc.rotation.z=i*Math.PI/12
  box(arc,0x292441,0,6,0,1.54,1.1,2.4)
  box(arc,0xff5129,0,5.61,1.22,1.39,.15,.13,0,0,0,true)
  if(i%3===0)box(arc,0xffb472,0,6.55,1.23,.36,1.7,.15,0,0,0,true)
 }
 for(const x of [-5,5])box(ring,0x252235,x,-6,0,1,12,1.5)
 cyl(ring,0xff4f33,0,0,0,1,8,8,0,1,true)
 for(let i=-1;i<=1;i++)cyl(ring,0x412c45,0,i*2.5,0,1.6,.42,10)
 for(const x of [-14,14]){
  cyl(p,0x262138,x,7,-28,4.6,14,12,0,.59)
  cyl(p,0x433650,x,16,-28,2.74,4,12,0,1.35)
  for(let y of [6,10,17.9])cyl(p,0xff5936,x,y,-28,y<10?3.94:3.75,.23,12,0,1,true)
 }
}
// Keep the shutter separate from the baked walls so it can retract into its housing.
const shutter=group(scene),beacons=group(scene)
function assembleGate(){
 if(shutter.children.length)return
 box(shutter,dark,0,1.96,-19.68,6.36,3.92,.24)
 for(let i=0;i<10;i++)box(shutter,0x495356,0,.19+i*.39,-19.52,6.26,.34,.14)
 for(const x of [-1,1]){
  box(shutter,0xf34b25,x*1.5,2,-19.41,1.12,.1,.06,0,0,0,true)
  box(beacons,0x35ffd0,x*3.17,2,-19.1,.16,4,.14,0,0,0,true)
  box(beacons,0x35ffd0,x*2.85,.05,-17,.12,.06,5.2,0,0,0,true)
  for(let n=0;n<4;n++)box(beacons,0xa2ffe8,x*.62,.055,-15.4-n*1.65,1.55,.06,.27,0,-x*.55,0,true)
 }
 box(beacons,0x48ffd3,0,4.03,-19.1,6.48,.2,.14,0,0,0,true)
 bake(beacons);bake(shutter)
}
export function setGate(amount){
 shutter.scale.y=1-amount*.999
 shutter.position.y=amount*3.94
 shutter.visible=amount<1
 beacons.visible=amount>0
}
export function grenadeModel(){
 const obj=new T.Group()
 cyl(obj,0x273743,0,0,0,.155,.32,8)
 cyl(obj,0xffb522,0,0,0,.16,.145,8,0,1,true)
 cyl(obj,0xc9d7d5,0,.19,0,.08,.09)
 box(obj,metal,.09,.18,0,.24,.07,.07)
 cyl(obj,0xff5827,0,.25,0,.055,.06,8,0,1,true)
 return bake(obj)
}
export function buildArena(level=1){
 assembleGate();setGate(0)
 stage.traverse(m=>m.geometry?.dispose())
 stage.clear();obstacles.length=0;seed=11*level
 const ice=level===2,night=level===3
 const stripe=ice?0xff7223:night?0xff5329:orange
 const concrete=ice?0xa8c8dd:night?0x39364b:0xa58061
 const snow=ice?0xb4d7ee:night?0x363047:0xe6a45d
 scene.fog.color.set([skyColor,0x95c8ec,0x643365][level-1])
 const floor=group(stage)
 const plane=new T.PlaneGeometry().rotateX(-Math.PI/2)
 function ground(p,color,x,y,z,w,h,d,rx=0,ry=0){
  return shape(p,plane,color,x,y+h/2,z,w,1,d,rx,ry)
 }
 for(let i=-8;i<8;i++)for(let j=-8;j<8;j++)
  ground(floor,snow,i*5+2.5,-.06,j*5+2.5,5,.12,5)
 for(let i=0;i<550;i++){
  let x=random()*42-21,z=random()*42-21,r=random()
  ground(floor,ice?0x91bad6:night?0x4c4358:[0xc48749,0xf5bf74,0xd38c49,0xdb9557][i%4],x,.006,z,.06+r*r*.7,.005,.04+r*.09,0,random()-.5)
 }
 for(let i=-18;i<19;i+=1){
  for(const x of [-2,2])ground(floor,ice?0x85aac9:night?0x69637a:0xc5864e,x,.013,i,.42,.01,.62,0,.15)
  if(i%3===0)for(const x of [-3.4,3.4])ground(floor,ice?0x2a70af:night?0xff8141:0xffd58b,x,.015,i,.13,.01,1.5)
 }
 if(night){
  for(const a of [-15,-10,-5,5,10,15]){
   ground(floor,0x1a172d,a,.009,0,.09,.002,40)
   ground(floor,0x1a172d,0,.009,a,40,.002,.09)
  }
 }
 plane.dispose()
 // Stepped sandstone spires encircle the playable area.
 for(let i=0;i<52;i++){
  let a=i*2.4,r=33+random()*26,x=Math.cos(a)*r,z=Math.sin(a)*r,h=6+random()**2*27,b=4+random()*7
  if(z< -18&&Math.abs(x)<19)z=Math.min(z,-28-b*1.5)
  let rock=group(stage,x,0,z)
  rock.rotation.y=a
  if(ice){
   cyl(rock,0x446790,0,h*.4,0,b*1.4,h*.8,6,0,.31)
   cyl(rock,0xc2e9ff,0,h*.9,0,b*.455,h*.24,6,0,.04)
   continue
  }
  if(night){
   box(rock,0x201a37,0,h*.5,0,6,h,6)
   for(let y=3;y<h;y+=3)box(rock,y%2?0xfe5771:0x6e84ec,0,y,0,6.08,.12,6.08,0,0,0,true)
   box(rock,0xf25846,0,h+1,0,.23,.23,.23,0,0,0,true)
   continue
  }
  for(let k=0;k<4;k++){
   let o=cyl(rock,[0xa44c32,0xc15b35,0xb65530,0xde7740][k],0,[.25,.61,.81,.958][k]*h,0,b*[1.2,.92,.78,.7][k],h*[.51,.245,.165,.13][k],7,0,[.77,.88,.91,.95][k])
   o.rotation.y=.07*k
  }
  for(let k=0;k<3;k++)box(rock,0xb65d36,(random()-.5)*b,h*.35,b*.65,1+random()*2,h*(.5+random()*.45),2,.06)
 }
 for(let side=0;side<4;side++){
  let p=group(stage);p.rotation.y=side*Math.PI/2
  if(ice){observatory(p,-12,-26);observatory(p,15,-30)}
  if(night)reactor(p)
  for(let i=-4;i<=4;i++){
   if(side===0&&Math.abs(i)<=1)continue
   let h=2.6+(i%3===0?1.1:0)
   box(p,concrete,i*5,h/2,-21,5,h,1.8)
   box(p,0x564b41,i*5,h,-21,5,.24,2)
   box(p,0x685449,i*5-2.4,h*.5,-20,.3,h+.3,.46)
   box(p,ice?0x275b95:night?0x872f44:rust,i*5,.63,-20.07,4.85,.5,.12)
  }
  for(let x of [-16,12]){
   let h=x<0?6:5
   box(p,level>1?concrete:0xcac1a3,x,h/2,-22,7,h,4)
   box(p,metal,x,h,-22,7.8,.45,5)
   box(p,ice?0x275b95:night?0x872f44:rust,x,h-1,-19.9,7,1.4,.2)
   for(let j=-2;j<=2;j++)box(p,ice?0xffce82:night?0xfa4d31:dark,x+j*1.18,h-1,-19.75,1,.78,.16,0,0,0,level>1)
   for(let j=-1;j<=1;j++)box(p,dark,x+j*2.8,h/2,-19.65,.23,h,.34)
   for(let j=0;j<2;j++)box(p,metal,x+j*1.8,h+1.7,-22,.09,3.6+j*2,.09)
   box(p,0xff3400,x+1.8,h+4.55,-22,.19,.2,.19,0,0,0,true)
  }
  // Garage with an industrial sector marking and striped door.
  const facade=level>1?concrete:0xd0b284
  if(side===0){
   for(const j of [-1,1]){
    box(p,facade,j*5.35,1.96,-21.8,4.3,3.92,4)
    box(p,metal,j*3.23,2,-23,.12,4,6.7)
    for(let i=0;i<3;i++)box(p,0x48eacc,j*3.12,2,-21-i*2,.12,3.96,.11,0,0,0,true)
   }
   box(p,facade,0,4.76,-21.8,10,1.68,4)
   box(p,metal,0,4.04,-23,6.4,.2,6)
   box(p,0x275b62,0,.025,-23,6.4,.05,6.5)
   box(p,0xbcfff0,0,2,-26,6.4,4,.14,0,0,0,true)
  }else{
   box(p,facade,0,2.8,-21.8,10,5.6,4)
   box(p,dark,0,1.95,-19.69,6.5,3.9,.24)
   for(let i=0;i<10;i++)box(p,0x495356,0,.19+i*.36,-19.52,6,.31,.14)
  }
  box(p,metal,0,5.7,-21.8,10.6,.35,4.8)
  box(p,ice?0x275b95:night?0x872f44:rust,0,4.7,-19.66,10,1.45,.15)
  if(level>1){
   for(const j of [-1,1])for(let k=0;k<level;k++)box(p,stripe,j*(.38+k*.68),4.7,-19.52,.35,1,.12,0,0,-.38,true)
  }else for(let x of [-.7,.7]){
   for(let j of [1,-1])if(x<0||j===1)box(p,white,x,.49*j+4.7,-19.56,1,.18,.08)
   for(let j of [1,-1])if(x<0||j===1)box(p,white,x+.41*j,4.7,-19.56,.19,1,.08)
  }
  for(let j of [-1,1]){
   box(p,metal,j*3.5,2,-19.48,.53,4,.65)
   for(let i=0;i<5;i++)box(p,orange,j*3.5,.28+i*.46,-19.14,.52,.22,.05,0,0,.35*j)
   box(p,white,j*2,3.9,-19.37,1.75,.11,.14,0,0,0,true)
  }
  for(let j of [-1,1]){
   let x=j*8
   box(p,metal,x,4.5,-20,.18,9,.18)
   box(p,metal,x,8.45,-20,2,.15,.15)
   for(let k=0;k<8;k++){
    let point=t=>V(x+j*t*9,8.45-6*t*(1-t),-20+5*t)
    line(p,dark,point(k/8),point((k+1)/8),.06)
   }
  }
 }
 for(let i=0;i<120;i++){
  let x=random()*38-19,z=random()*38-19
  if((Math.abs(x)<15&&Math.abs(z)<15)||(z<-14&&Math.abs(x)<4))continue
  let r=random()*.6+.09
  box(stage,level>1?concrete:0xb66337,x,0,z,r*1.3,r,r,.3,i,.3)
 }
 for(const [x,z,w,d,h] of cover[level-1]){
  obstacles.push(new T.Box3(V(x-w/2,0,z-d/2),V(x+w/2,h,z+d/2)))
  const p=group(stage,x,0,z)
  box(p,metal,0,h/2,0,w-.06,h,d-.06)
  for(let j of [-1,1]){
   for(let k of [-1,1])box(p,dark,j*(w/2-.11),h/2,k*(d/2-.11),.25,h,.25)
   for(let i=0;i<2;i++){
    let q=group(p);q.rotation.y=Math.PI*i/2
    const W=i?d:w,D=i?w:d
    let z=j*(D/2-.04)
    for(let k=0;k<Math.floor(W*2)-1;k++)box(q,ice?0x486d91:night?0x433859:0x596368,-W/2+.5+k*.5,h*.5,z,.35,h-.3,.1)
    for(let k of [.11,h-.11])box(q,0x202e37,0,k,z,W,.22,.14)
    box(q,stripe,0,h*.67,z+j*.04,W-.48,.23,.08,0,0,0,night)
    box(q,white,0,h*.5,z+j*.06,.6,.22,.06)
   }
  }
  box(p,ice?0x7596b3:night?0x211d33:0x865739,.36,.022,.28,w+.84,.022,d+.66)
 }
 bake(stage)
}
export function drone(kind,level=1){
 const body=new T.Group(),paint=[[0xeb721b,0xeeeece,0xb82518],[0x196aca,0x8b44aa,0x183884],[0xde4336,0xffac19,0x9321a2]][level-1][kind]
 cyl(body,dark,0,0,0,.56,.8,8,Math.PI/2)
 cyl(body,paint,0,0,.12,.54,.66,8,Math.PI/2,.94)
 cyl(body,black,0,0,.46,.4,.12,12,Math.PI/2)
 cyl(body,0x982624,0,0,.53,.3,.06,12,Math.PI/2)
 cyl(body,0xff3011,0,0,.58,.236,.06,12,Math.PI/2,1,true)
 cyl(body,0xffefba,0,0,.62,.129,.04,10,Math.PI/2,1,true)
 box(body,dark,0,0,0,1.84,.23,.36)
 box(body,paint,0,.46,0,.64,.16,.74)
 for(let j of [-1,1]){
  box(body,metal,.28*j,.63,-.15,.04,.54,.05)
  box(body,paint,.49*j,0,.2,.23,.45,.6,0,j*.12)
  cyl(body,metal,j*.93,0,0,.346,.69,8)
  cyl(body,paint,j*.93,.04,0,.37,.48)
  cyl(body,orange,j*.93,.26,0,.38,.07)
  cyl(body,black,j*.93,-.35,0,.27,.16)
  cyl(body,0xffad18,j*.93,-.55,0,.058,.36,7,0,3.5,true)
  cyl(body,0xfff8c5,j*.93,-.476,0,.1,.17,7,0,1.45,true)
  cyl(body,dark,.37*j,-.4,.31,.113,.83,8,Math.PI/2)
  cyl(body,metal,.37*j,-.4,.7,.13,.22,8,Math.PI/2)
  cyl(body,black,.37*j,-.4,.825,.085,.04,8,Math.PI/2)
  if(kind===2&&level>1){
   box(body,paint,1.21*j,.56,0,.28,1.35,.52,0,0,-j*.52)
   box(body,level===2?0x45faff:0xff832b,1.24*j,.63,.28,.095,1.1,.07,0,0,-j*.52,true)
   if(level===3){
    cyl(body,metal,1.31*j,-.42,0,.28,1.1,8,Math.PI/2)
    cyl(body,0xff3816,1.31*j,-.42,.56,.19,.06,8,Math.PI/2,1,true)
   }
  }
  if(kind===2)box(body,metal,1.3*j,.14,.1,.32,.8,.6,0,0,j*.22)
 }
 return bake(body)
}
export function rifle(){
 let p=group(hands)
 const steel=0x495462
 box(p,black,0,0,0,.174,.19,.72)
 box(p,steel,0,.058,-.05,.18,.084,.63)
 box(p,orange,0,.003,-.09,.187,.107,.46)
 cyl(p,metal,0,0,-.54,.053,.43,10,Math.PI/2)
 cyl(p,black,0,0,-.75,.071,.16,8,Math.PI/2)
 cyl(p,orange,0,0,-.72,.072,.03,8,Math.PI/2)
 box(p,dark,0,.012,-.427,.16,.156,.29)
 for(let i=0;i<7;i++)box(p,black,0,.025,-.29-i*.04,.166,.16,.016)
 for(let i=0;i<17;i++)box(p,metal,0,.114,.224-i*.043,.117,.025,.024)
 box(p,metal,0,0,.23,.193,.186,.155)
 box(p,dark,0,.02,.327,.166,.16,.14)
 box(p,orange,0,.023,.335,.171,.163,.028)
 box(p,black,0,.13,.058,.17,.066,.18)
 for(let j of [-1,1]){
  box(p,black,.073*j,.196,.063,.023,.117,.07)
  box(p,steel,.059*j,.254,.063,.024,.056,.07,0,0,j*.61)
  box(p,0x86ffe5,.055*j,.14,.155,.026,.011,.011,0,0,0,true)
  for(let i=0;i<4;i++)box(p,black,.094*j,.014,-.19+i*.049,.009,.061,.025,.38)
  box(p,dark,.095*j,-.02,.08,.014,.038,.13)
 }
 box(p,dark,0,.275,.063,.107,.021,.07)
 box(p,black,0,-.18,-.067,.125,.24,.145,.21)
 // Gloved support hand and jacket.
 line(p,0x594736,V(-.45,-.39,.12),V(-.135,-.125,-.38),.169)
 line(p,dark,V(-.22,-.2,-.235),V(-.125,-.1,-.364),.18)
 box(p,black,-.07,-.104,-.396,.19,.155,.226,.15,.32)
 for(let i=0;i<4;i++)box(p,metal,-.11,-.031,-.31-i*.046,.083,.088,.04,0,.1,.13)
 box(p,orange,-.16,-.094,-.37,.034,.063,.146,.1,.16)
 bake(p)
 const flare=group(p,0,0,-.92)
 for(let i=0;i<4;i++)box(flare,i%2?0xff9c0e:0xffffd8,0,0,0,.034,.24+i*.05,.16,.15,0,i*.785,true)
 bake(flare);flare.visible=false
 return {p,flare}
}
export function shadow(level=1){
 const g=new T.Group()
 cyl(g,[0xad7746,0x819fbd,0x292339][level-1],0,0,0,.71,.005,10).scale.x=1.08
 cyl(g,[0x97633d,0x7290ad,0x201c32][level-1],0,.006,0,.47,.005,10).scale.x=.78
 return bake(g)
}
export function bolt(){
 let b=new T.Group()
 cyl(b,0xff230c,0,0,0,.16,.72,8,Math.PI/2,1,true)
 cyl(b,0xfff0ac,0,0,.37,.104,.1,8,Math.PI/2,1,true)
 return bake(b)
}
export function spark(color){let b=new T.Group();box(b,color,0,0,0,1,1,1,0,0,0,true);return bake(b)}
// Both paths share the same Three.js geometry, cameras, shading and transforms.
export function renderer(canvas){
 let gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 let gpu=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):null
 const ctx=gpu?null:canvas.getContext('2d')
 let w,h,pixels,frame,depth
 if(gpu)gpu.autoClear=false
 function resize(){
  const scale=Math.min(devicePixelRatio,gpu?1.65:1,Math.sqrt((gpu?2250000:560000)/(innerWidth*innerHeight)))
  w=Math.floor(innerWidth*scale);h=Math.floor(innerHeight*scale)
  eye.aspect=camera.aspect=w/h
  camera.updateProjectionMatrix();eye.updateProjectionMatrix()
  if(gpu)gpu.setSize(w,h,false)
  else{
   canvas.width=w;canvas.height=h
   frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer)
   depth=new Float32Array(w*h)
  }
 }
 resize();addEventListener('resize',resize)
 function draw(){
  if(gpu){
   gpu.clear();gpu.render(scene,camera);gpu.clearDepth();gpu.render(hands,eye)
  }else{
   pixels.fill(0);depth.fill(0)
   paint(scene,camera)
   depth.fill(0);paint(hands,eye);ctx.putImageData(frame,0,0)
  }
 }
 // Software fallback for WebViews without WebGL 2. Clip in view space and
 // interpolate reciprocal depth in screen space to resolve occlusion.
 const colors=new WeakMap(),matrix=new T.Matrix4(),col=new T.Color()
 function paint(world,cam){
  world.updateMatrixWorld();cam.updateMatrixWorld()
  const haze=world.fog?.color.getHex()??skyColor
  let f=cam.projectionMatrix.elements[5]*h*.5,near=cam.near
  world.traverseVisible(m=>{
   if(!m.isMesh)return
   const g=m.geometry,A=g.attributes.position.array,C=g.attributes.color.array
   let palette=colors.get(g)
   if(!palette){
    palette=new Uint32Array(A.length/9)
    for(let i=0;i<A.length;i+=9)palette[i/9]=col.fromArray(C,i).getHex()
    colors.set(g,palette)
   }
   const M=matrix.multiplyMatrices(cam.matrixWorldInverse,m.matrixWorld).elements
   let ax,ay,az,bx,by,bz,cx,cy,cz
   for(let i=0;i<A.length;i+=9){
    for(let v=i;v<i+9;v+=3){
     const x=A[v],y=A[v+1],z=A[v+2]
     ax=bx;ay=by;az=bz;bx=cx;by=cy;bz=cz
     cx=M[0]*x+M[4]*y+M[8]*z+M[12]
     cy=M[1]*x+M[5]*y+M[9]*z+M[13]
     cz=-(M[2]*x+M[6]*y+M[10]*z+M[14])
    }
    if(az<near&&bz<near&&cz<near)continue
    const rgb=palette[i/9]
    let fog=world.fog&&m.material===solid?Math.min(1,Math.max(0,((az+bz+cz)/3-14)/61)):0
    fog=fog*fog*(3-2*fog)
    const t=1-fog
    let color=0xff000000|(((rgb&255)*t+(haze&255)*fog)<<16)|((((rgb>>8)&255)*t+((haze>>8)&255)*fog)<<8)|((rgb>>16)*t+(haze>>16)*fog)|0
    if(az>=near&&bz>=near&&cz>=near){
     tri(w/2+ax*f/az,h/2-ay*f/az,1/az,w/2+bx*f/bz,h/2-by*f/bz,1/bz,w/2+cx*f/cz,h/2-cy*f/cz,1/cz,color)
    }else{
     const q=[]
     for(let k=0;k<3;k++){
      if(az>=near)q.push([w/2+ax*f/az,h/2-ay*f/az,1/az])
      if((az>=near)!==(bz>=near)){
       let a=(near-az)/(bz-az)
       q.push([w/2+(ax+a*(bx-ax))*f/near,h/2-(ay+a*(by-ay))*f/near,1/near])
      }
      ;[ax,bx,cx]=[bx,cx,ax];[ay,by,cy]=[by,cy,ay];[az,bz,cz]=[bz,cz,az]
     }
     for(let k=2;k<q.length;k++)tri(...q[0],...q[k-1],...q[k],color)
    }
   }
  })
 }
 function tri(x0,y0,z0,x1,y1,z1,x2,y2,z2,c){
  const dx=x1-x0,dy=y1-y0,ex=x2-x0,ey=y2-y0,area=dy*ex-dx*ey
  if(area<=.001)return
  let l=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),r=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)))
  let a=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),b=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)))
  if(l>r||a>b)return
  let uZ=(z1-z0)/area,vZ=(z2-z0)/area
  if((b-a)*(r-l)>370){
   // Scanline spans cut fill cost on large triangles and near-plane cuts.
   const dz=dy*vZ-ey*uZ
   for(let y=a;y<=b;y++){
    let start=Infinity,end=-Infinity
    if(dy&&(y-y0)*(y-y1)<=0)start=end=x0+(y-y0)*dx/dy
    if(ey&&(y-y0)*(y-y2)<=0){
     let x=x0+(y-y0)*ex/ey;start=Math.min(start,x);end=Math.max(end,x)
    }
    if(y2!==y1&&(y-y1)*(y-y2)<=0){
     let x=x1+(y-y1)*(x2-x1)/(y2-y1);start=Math.min(start,x);end=Math.max(end,x)
    }
    const first=Math.max(l,Math.ceil(start-.00001)),last=Math.min(r,Math.floor(end+.00001))
    let z=z0+(y-y0)*(ex*uZ-dx*vZ)+(first-x0)*dz
    for(let x=first,p=y*w+first;x<=last;x++,p++,z+=dz){
     if(z>depth[p]){depth[p]=z;pixels[p]=c}
    }
   }
   return
  }
  for(let y=a;y<=b;y++){
   let u=(y-y0)*ex-(l-x0)*ey,v=(l-x0)*dy-(y-y0)*dx
   for(let x=l,p=y*w+l;x<=r;x++,p++,u-=ey,v+=dy){
    if(u<-.00001||v<-.00001||u+v>area+.00001)continue
    const z=z0+u*uZ+v*vZ
    if(z>depth[p]){depth[p]=z;pixels[p]=c}
   }
  }
 }
 return draw
}
