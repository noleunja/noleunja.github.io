'use strict';
// Canvas orthographic 3D renderer. Cache voxel models by costume and pose.
const Village=(()=>{
const canvas=document.querySelector('#world'),ctx=canvas.getContext('2d'),tags=document.querySelector('#tags');
const shirts=['#f16854','#ffbe3e','#4da68a','#5088e5','#ae81dc','#ec80a1','#344963'];
const hair=['#513029','#212336','#a3522e','#edb84c','#9692a3'],skin=['#ffcd9c','#f5b07f','#cb8759','#92553e'];
// Persisted style indices are append-only so older backups keep their appearance.
const styles=['짧은 머리','단발머리','올림머리','야구 모자','안경','곰탈','여우탈','고양이탈'];
const rand=n=>Math.floor(Math.random()*n),random=()=>[rand(styles.length),rand(hair.length),rand(skin.length),rand(shirts.length)];
let seed=12;
const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function surface(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const shades=new Map();
function tone(c,f){
 let k=c+f,s=shades.get(k);if(s)return s;
 s='#'+c.slice(1).match(/../g).map(x=>clamp(Math.round(parseInt(x,16)*f),0,255).toString(16).padStart(2,'0')).join('');
 shades.set(k,s);return s
}
function poly(g,c,...pts){g.beginPath();for(let [x,y] of pts)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill()}
function oval(g,x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()}
function model(g,angle=Math.PI/4,pitch=.52){
 let a=Math.cos(angle),b=Math.sin(angle),e=Math.sqrt(1-pitch*pitch);
 return (x,z,y,w,d,h,c)=>{
  const p=(i,j,k)=>[i*a-j*b,(i*b+j*a)*pitch-e*k];
  const A=p(x,z,y+h),B=p(x+w,z,y+h),C=p(x+w,z+d,y+h),D=p(x,z+d,y+h),F=p(x+w,z+d,y);
  poly(g,tone(c,.79),B,p(x+w,z,y),F,C);
  poly(g,c,D,p(x,z+d,y),F,C);
  poly(g,tone(c,1.13),A,B,C,D)
 }
}
function humanHead(box,style,H,S,T){
 box(-4.25,-3.5,7,8.5,7,7.3,S);
 if(style!==1)box(4.25,.75,8.75,.85,1.5,1.65,S);
 for(let x of [-2.52,1.54]){
  box(x,3.5,9.12,1.03,.2,1.82,'#352331');box(x+.08,3.73,10.36,.39,.05,.42,'#fffefd');
  box(x<0?-3.72:2.55,3.54,8.68,1.25,.15,.69,'#ff9178')
 }
 box(-.52,3.54,8.28,1.04,.09,.34,'#a35647');
 box(-4.62,-3.97,12,9.24,8,3.45,H);
 box(-3.5,-3.18,15.42,7,6.5,.9,H);
 if(style===1){
  // The bob ends at the jaw. Keep the space under the chin open.
  box(4.19,-3.69,6.94,.67,6.95,6.63,H);
 }else box(3.95,-3.6,9.7,.75,6.9,3.95,H);
 box(-4.65,2.1,10.7,1.1,1.8,2.95,H);
 if(style===0||style===4){
  box(-3.66,3.32,11.35,2.25,.91,1.95,H);box(-1.41,3.32,11.93,2.32,.91,1.35,H);
  box(2.41,3.32,11.35,1.66,.91,2,H);
  if(style===0)box(.3,-1,16.31,1.2,2,1.03,H)
 }
 if(style===1||style===2){
  if(style===1){
   box(-4.84,3.49,6.94,1.26,.61,6.8,H);
   box(3.58,3.27,6.94,1.26,.83,6.8,H)
  }else for(let i of [-1,1])box(i<0?-4.72:3.62,1.55,9,1.16,2.55,6.8,H);
  box(-3.6,3.42,11.42,6.97,.83,1.5,H);
  box(-3.95,4,12.01,1.55,.4,1.03,T);
  if(style===2)box(-1.85,-2.6,16,3.7,3.6,2.66,H)
 }
 if(style===3){
  box(-4.83,-4.1,13.65,9.66,8.4,2,T);box(-3.83,-3.45,15.65,7.66,7,1.92,T);
  box(-4.6,4.24,13.68,9.2,2.1,.8,tone(T,.9));box(-.8,4.25,14.38,1.6,.15,1.25,'#fff3d2')
 }
 if(style===4){
  for(let x of [-3.6,.53]){
   for(let y of [8.87,11.15])box(x,3.85,y,3.15,.2,.32,'#433b48');
   for(let X of [x,x+2.85])box(X,3.85,8.92,.33,.2,2.43,'#433b48')
  }
  box(-.5,3.85,10,1.1,.2,.4,'#433b48')
 }
}
function animalHead(box,style){
 const bear=style===5,fox=style===6,cat=style===7;
 const fur=bear?'#aa6238':fox?'#f47720':'#9397ab',cream=bear?'#ffdaa3':'#fff4db';
 const ink='#342334',tip=fox?'#553238':'#55566f',pink='#ff9397';
 // Silhouettes: stepped round ears, tall black tips, or low pink triangles.
 for(const side of [-1,1]){
  const ear=(x,z,y,w,d,h,c)=>box(side*x-w/2,z,y,w,d,h,c);
  if(bear){
   ear(3.91,-1,14,3.38,2.7,3.6,fur);
   ear(3.91,-.7,17.55,2.13,2.2,.68,fur);
   ear(3.91,1.71,15.73,1.9,.22,1.69,'#f5ae7a')
  }else{
   ear(3.32,-.8,14.65,3.67,2.55,1.72,fur);
   ear(3.88,-.63,16.28,2.56,2.28,1.38,fur);
   ear(4.53,-.43,17.62,1.26,2,fox?1.49:.83,fox?tip:fur);
   ear(3.52,1.79,15.22,1.99,.22,1.03,fox?cream:pink);
   ear(4.07,1.7,16.25,.91,.22,.91,fox?cream:pink)
  }
 }
 box(-4.04,-3.23,6.92,8.08,6.7,1.8,fox?cream:fur);
 box(-4.86,-3.92,8.05,9.72,7.84,6.53,fur);
 box(-4.1,-3.39,14.55,8.2,6.86,.93,fur);
 if(cat){
  for(const x of [-1.72,0,1.72])box(x-.45,3.94,x?13.2:12.37,.9,.13,x?1.37:2.2,tip);
  for(const y of [10.17,11.84])box(4.87,-2.52,y,.11,3.1,.72,tip)
 }
 if(fox){
  box(-4,3.5,7.05,8,.63,2.05,cream);
  for(const x of [-5.09,3.08])box(x,3.12,8.13,2.01,1.03,2.07,cream);
  box(4.86,1.05,8.13,.28,2.89,1.92,cream)
 }
 for(const side of [-1,1]){
  const x=side*2.46;
  box(x-.56,3.94,10.24,1.12,.25,1.65,ink);
  box(x-.38,4.2,11.21,.45,.05,.49,'#fffef3');
  box(side*3.42-.63,4.16,9.27,1.26,.16,.61,pink);
  if(cat)for(const y of [8.36,9.15])box(side*4.09-1.18,4.38,y,2.36,.18,.28,ink)
 }
 const width=bear?4.5:3.61;
 box(-width/2,3.94,7.62,width,1.36,2.24,cream);
 box(-1.26,4,9.85,2.52,1.22,.48,cream);
 box(-.72,5.32,9.15,1.44,.49,.87,cat?'#ee7181':ink);
 box(-.14,5.32,8.52,.28,.22,.69,ink);
 for(const x of [-.94,.14])box(x,5.32,8.27,.8,.22,.28,ink)
}
const sprites=new Map();
function actor(look,action='idle',frame=0){
 const key=look.join('')+action+frame;
 if(sprites.has(key))return sprites.get(key);
 const s=surface(144,180),g=s.getContext('2d');
 g.translate(72,160);g.scale(8,8);
 const box=model(g,.29,.245),[style,h,t,u]=look,H=hair[h],S=skin[t],T=shirts[u],shoe='#483535';
 let step=action==='walk'?(frame===1?1:frame===3?-1:0):0;
 for(let i of [-1,1]){
  let z=i*step;
  box(i*1.32-1,-1.1+z,.6,2,2.3,3,'#384c65');
  box(i*1.32-1,-1.2+z,0,2,3,1,shoe);
  box(i*1.32-1,1.3+z,.1,2,.54,.55,'#fff1cb')
 }
 box(-2.7,-1.7,2.9,5.4,3.4,4.7,T);
 box(-2.7,1.7,3.35,5.4,.16,.56,tone(T,1.26));
 box(-1.2,1.7,5.9,2.4,.12,1.1,'#fff5da');
 for(let i of [-1,1]){
  let x=i<0?-4.05:2.65,z=-.95-i*step*.7;
  box(x,z,4.7,1.45,2.25,2.3,T);box(x,z+.12,3.2,1.42,2,1.65,S)
 }
 if(style>=5)animalHead(box,style);else humanHead(box,style,H,S,T);
 if(action==='read'){
  for(let x of [-3,0]){box(x,2.5,3.92,3,1.4,2.4,'#276258');box(x,2.65,6.32,2.88,1.13,.32,'#fff5d9')}
  box(-3.41,3.1,4.1,1.2,1.2,1.2,S);box(2.26,3.1,4.1,1.2,1.2,1.2,S)
 }
 if(action==='wave'){box(3.6,1.1,5,1.65,2,1.75,T);box(4.5,1.2,6.5,1.5,1.6,1.45+frame*.5,S)}
 if(sprites.size>340)sprites.clear();sprites.set(key,s);return s
}
function portrait(c,look,small=false){
 const w=c.width=small?116:Math.max(200,c.clientWidth*2),h=c.height=small?116:Math.max(150,c.clientHeight*2),g=c.getContext('2d');
 if(!small){
  g.fillStyle='#c6eae9';g.fillRect(0,0,w,h);
  for(let x of [w*.1,w*.64,w*.8]){
   g.fillStyle='#fffef1';g.fillRect(x,h*.23,61,11);g.fillRect(x+12,h*.23-12,32,12)
  }
  for(let i=0;i<w;i+=22){let y=h*(.61+.06*Math.cos(i*.04));g.fillStyle='#9dce98';g.fillRect(i,y,23,h);g.fillStyle='#badd86';g.fillRect(i,h*.7,23,h)}
  for(let i=0;i<32;i++){let x=i*81%w,y=h*(.73+.22*(i%7)/7);g.fillStyle=['#fdf2ab','#fdfdf7','#97c870'][i%3];g.fillRect(x,y,6,6)}
 }
 const size=small?(look[0]>=5?127:142):Math.min(h*.98,w*1.19),base=small?h+16:h*.905;
 oval(g,w/2,base,size*.3,size*.065,'#34543438');
 g.drawImage(actor(look),w/2-size*.4,base-size*8/9,size*.8,size)
}
const terrain=surface(2400,1580),land=terrain.getContext('2d');
land.translate(1200,790);
let props=[],ponds=[[361,138,126,72],[-475,-175,101,53],[-740,358,165,90],[802,-318,173,101]];
function tree(g,kind){
 const b=model(g);
 b(-7,-7,0,14,14,46,'#865239');b(-3,7,3,4,1,18,'#aa6941');
 if(kind===2){
  for(let i=0;i<4;i++){let s=57-i*13;b(-s/2,-s/2,27+i*19,s,s,24,['#337657','#398859','#4c9b5b','#69b55a'][i])}
  return
 }
 let col=kind===1?['#dd7887','#fa96a0','#ffb6b1','#ffd4c7']:kind===3?['#589945','#83b943','#abcf51','#cfe374']:['#3f8a4e','#58a84d','#81c652','#b1df6a'];
 b(-32,-31,29,63,63,35,col[0]);b(-36,-33,41,72,68,28,col[1]);b(-28,-26,67,56,53,16,col[2]);b(-17,-12,82,33,31,7,col[3]);
 for(let i=0;i<17;i++){
  let x=R()*54-28,y=R()*23+43;
  b(x,34,y,6,4,5,i%5===1&&kind===3?'#ff7944':col[i%3]);
  if(i%2===0)b(35,x,y,4,6,5,col[i%3])
 }
}
function cottage(g,blue=false){
 let b=model(g),wood='#865339',roof=blue?'#408891':'#d95537',trim='#ffd99a';
 b(-79,-58,0,158,116,11,'#b28a69');b(-73,-53,11,146,106,80,'#ffe5b7');
 for(let x of [-74,67])b(x,53,10,7,4,81,wood);
 for(let x of [-60,27]){
  b(x,54,38,33,5,34,wood);b(x+3,59,42,27,1,26,'#73b7bc');b(x+15,60,42,3,1,26,trim);
  b(x+3,60,55,27,1,3,trim);b(x-3,54,34,39,10,5,wood);
  for(let j=0;j<5;j++)b(x+6*j,61,39,5,4,5,j%2?'#489c4c':'#ff7762')
 }
 b(-20,53,10,40,5,62,wood);b(-16,58,10,32,3,58,blue?'#d27245':'#408574');
 b(-10,61,41,20,1,19,'#ffde89');b(9,62,28,4,3,4,'#ffd05a');
 for(let i=0;i<3;i++)b(-23,59+i*7,0,46,7,12-i*4,'#c48754');
 b(73,-29,35,5,42,37,wood);b(78,-24,39,1,32,29,'#ffdc8c');b(79,-10,39,2,4,29,wood);
 for(let i=0;i<8;i++){
  let d=64-i*8;b(-84,-d,86+i*7,168,d*2,8,tone(roof,i%2?1.05:1));
  b(84,-d,86+i*7,4,d*2,8,wood);if(i>0)b(88,8-d,86+i*7,1,(d-8)*2,8,trim)
 }
 b(24,-38,122,19,21,43,'#ad684d');b(21,-41,161,25,27,8,'#87422d');
 b(-87,-5,142,174,10,6,tone(roof,.84))
}
function put(x,y,s,draw,r=45){
 let big=r>90,n=big?440:220,h=big?400:230,base=big?310:184;
 let image=surface(n,h),g=image.getContext('2d');g.translate(n/2,base);g.scale(1.5,1.5);
 oval(g,6,0,r,r*.47,'#254e382d');draw(g);
 props.push({x,y,s,image,r:r*s,base})
}
function bench(g){
 let b=model(g);
 for(let x of [-26,21]){b(x,-9,0,5,5,39,'#75442f');b(x,5,0,5,5,16,'#75442f')}
 for(let y of [22,32])b(-31,-9,y,62,4,8,'#ba7043');
 for(let z of [-6,2])b(-31,z,15,62,7,4,'#e89d5c')
}
function fence(g){
 let b=model(g);for(let y of [6,16])b(-52,-2,y,105,4,6,'#d79e60');
 for(let x of [-52,-21,10,43]){b(x,0,0,8,8,29,'#ffd08a');b(x-1,-1,28,10,10,3,'#ffdfa2')}
}
function plant(g){
 let b=model(g);
 for(let i=0;i<4;i++){let x=R()*27-19;b(x,0,0,12,13,10+R()*10,i%2?'#54a450':'#87bb46');b(x,12,11,5,5,5,i%2?'#fff5d4':'#fb8671')}
}
function water(x,y){return ponds.some(([px,py,w,h])=>((x-px)/w)**2+((y-py)/h)**2<1.1)}
function landscape(){
 land.fillStyle='#a5d56d';land.fillRect(-1200,-790,2400,1580);
 for(let i=-65;i<=65;i++)for(let j=-65;j<=65;j++){
  let x=(i-j)*26,y=(i+j)*13;
  if(Math.abs(x)>1230||Math.abs(y)>806)continue;
  let path=Math.abs(y-0.5*x)<33||Math.abs(y+.5*x)<34||Math.hypot(x,y*1.8)<107;
  const c=path?['#f5d790','#f8dd9f','#f6d698','#f7d99e']:['#a3d66e','#a9d96d','#a3d56b','#a7d870','#abda72'];
  poly(land,c[Math.floor(R()*c.length)],[x-27,y],[x,y-13.6],[x+27,y],[x,y+13.6]);
  for(let k=0;k<3;k++){
   let X=x+R()*28-14,Y=y+R()*12-6;
   land.fillStyle=path?k?'#e9c582':'#ffeab4':k?'#91c85e':'#c2e777';land.fillRect(X,Y,3+R()*4,3);
   if(!path&&k===1&&R()<.22){
    land.fillStyle='#589e4d';land.fillRect(X,Y-7,3,9);land.fillRect(X-4,Y-4,5,3);
    land.fillStyle=['#ff7860','#fffdf3','#ffdb4d','#fffdf3'][Math.floor(R()*4)];
    land.fillRect(X-2,Y-11,7,6);land.fillRect(X,Y-13,3,10)
   }
  }
 }
 for(let [x,y,w,h] of ponds){
  for(let k=0;k<4;k++)for(let i=-h;i<h;i+=8){
   let a=Math.round(Math.sqrt(1-(i/h)**2)*w/12)*12+15-k*6;
   if(a<=0)continue;
   land.fillStyle=['#76b458','#ffdf98','#72ddce','#43c5c6'][k];land.fillRect(x-a,y+i+k*2,a*2,9)
  }
  for(let i=0;i<25;i++){
   let X=x+(R()-.5)*w*1.44,Y=y+(R()-.5)*h*1.26;
   land.fillStyle='#91e4d9';land.fillRect(X,Y,R()*21+4,3);
   if(i%6===0){oval(land,X,Y,11,5,'#549e60');land.fillStyle='#ffb0b4';land.fillRect(X-4,Y-7,8,7)}
  }
 }
 put(194,-147,1,cottage,110);put(-305,181,.84,g=>cottage(g,true),112);
 for(let a of [[49,-188],[345,-131],[-429,169],[-184,216],[175,254]])put(...a,1,fence,30);
 for(let a of [[-193,-61],[139,184],[348,-28],[-85,-196]])put(...a,1,bench,29);
 for(let [x,y,k] of [[-241,-90,1],[-283,-101,2],[-165,-212,0],[12,-215,2],[316,-181,3],[386,-102,1],[444,-63,2],[480,54,0],[207,207,0],[266,242,1],[-81,253,3],[-164,275,2],[-460,134,0],[-354,-5,3],[-360,-234,2],[-52,-255,1],[97,308,2]])put(x,y,.97+R()*.35,g=>tree(g,k));
 for(let i=0;i<85;i++){
  let x=R()*2000-1000,y=R()*1270-635;
  if(Math.hypot(x,1.55*y)<494||water(x,y))continue;
  put(x,y,R()*.6+.7,g=>tree(g,Math.floor(R()*4)))
 }
 for(let i=0;i<45;i++){
  let x=R()*1150-575,y=R()*720-360;
  if(Math.hypot(x,1.5*y)<172||water(x,y))continue;put(x,y,.95,plant,19)
 }
 props.sort((a,b)=>a.y-b.y)
 for(let {image,x,y,base,s} of props){
  let scale=s/1.5;
  land.drawImage(image,x-image.width*scale/2,y-base*scale,image.width*scale,image.height*scale)
 }
 for(let p of props)delete p.image
}
let people=[],demo=true,zoom=1,cx=0,cy=0,dpr=1,W,H,X,Y,scale,last=0,selected,click,paused=false;
const blocked=(x,y)=>water(x,y)||props.some(p=>p.r>=25&&Math.abs(x-p.x)<p.r+8&&y>p.y-p.r*1.95&&y<p.y+p.r*.56);
function resize(){
 W=innerWidth;H=innerHeight;dpr=Math.min(2,devicePixelRatio||1);
 canvas.width=W*dpr;canvas.height=H*dpr;
}
function camera(){
 let mobile=W<=760;
 let base=demo?(mobile?Math.max(.68,Math.min(W/485,H/899)):Math.min((W-390)/610,H/590)):Math.min(W/755,H/595);
 scale=clamp(base*zoom,Math.max(.57,W/2395,H/1570),3.8);
 let px=demo&&!mobile?W*.5+200:W*.5,py=demo&&mobile?document.querySelector('#intro').getBoundingClientRect().top*.56+35:H*.55;
 X=clamp(px-cx*scale,W-1200*scale,1200*scale);Y=clamp(py-cy*scale,H-790*scale,790*scale);
 if(!demo){cx=(px-X)/scale;cy=(py-Y)/scale}
}
function point(p,i,n){
 if(p.id==='me')return [0,15];
 const r=106+(100-(p.score??48))*2.55+Math.max(n-16,0)*2.3;
 let best=Infinity,result;
 for(let j=0;j<90;j++){
  const a=(i-1)*2.4+j*.83-.24,rad=r+(j%10)*((j%2?1:-1)*Math.min(18,3+n/5));
  if(rad<90)continue;
  let x=Math.cos(a)*rad,y=Math.sin(a)*rad*.7+15;
  if(blocked(x,y))continue;
  let dist=people.reduce((v,q)=>Math.min(v,Math.hypot(q.x-x,(q.y-y)*1.14)),200);
  let cost=Math.max(0,105-dist)*4+Math.abs(rad-r)+j*.12;
  if(cost<best){best=cost;result=[x,y]}
  if(cost<1)break
 }
 if(result)return result;
 for(let j=0;j<180;j++){
  let a=j*2.4,rad=120+3*j,x=Math.cos(a)*rad,y=Math.sin(a)*rad*.7;
  if(!blocked(x,y)&&people.every(q=>Math.hypot(q.x-x,q.y-y)>48))return [x,y]
 }
 return [r,0]
}
function populate(data,isDemo,onClick){
 click=onClick;demo=isDemo;people=[];tags.replaceChildren();
 data.forEach((p,i)=>{
  let [x,y]=demo?[[0,34],[-130,-36],[156,-4],[-102,139],[64,132]][i]:point(p,i,data.length);
  let tag=document.createElement('button'),self=p.id==='me';
  tag.className='tag'+(self?' me':'');tag.innerHTML=self?'<em>★</em><span></span>':'<i class="dot s'+p.state+'"></i><span></span><em>♥ '+(p.score??'?')+'</em>';
  tag.querySelector('span').textContent=p.name+(self&&!demo?' · 나':'');
  tag.setAttribute('aria-label',p.name+(self?' 나':' 친밀도 '+(p.score??'미평가')+' '+['판단 유보','양호','보통','우려'][p.state]));
  if(demo){tag.style.pointerEvents='none';tag.tabIndex=-1}
  else tag.onclick=()=>click(p.id);
  tags.append(tag);
  people.push({p,x,y,ax:x,ay:y,tx:x,ty:y,tag,wait:2+Math.random()*4,flip:x>0,action:['idle','read','wave','idle','read'][i%5],phase:i*3.1})
 });
 if(demo)center()
}
function tick(q,dt){
 let dx=q.tx-q.x,dy=q.ty-q.y,d=Math.hypot(dx,dy);
 if(d>.1){
  let f=Math.min(1,dt*21/d);q.x+=dx*f;q.y+=dy*f;q.action='walk';
  if(f===1)q.action=['idle','read','wave','idle'][rand(3)];
 }else if((q.wait-=dt)<=0){
  q.wait=3+rand(6);
  let radius=q.p.id==='me'?18:demo?17:38;
  for(let i=0;i<10;i++){
   let x=q.ax+(Math.random()-.5)*2*radius,y=q.ay+(Math.random()-.5)*radius;
   if(blocked(x,y)||blocked((q.x+x)/2,(q.y+y)/2)||people.some(v=>v!==q&&Math.hypot(v.tx-x,(v.ty-y)*1.14)<72))continue;
   q.tx=x;q.ty=y;q.flip=x>q.x;break
  }
  if(Math.hypot(q.tx-q.x,q.ty-q.y)<=.1)q.action=['idle','read','wave'][rand(3)]
 }
}
function draw(t){
 requestAnimationFrame(draw);if(t-last<(paused?80:33))return;
 let dt=paused?0:Math.min(.09,(t-last)/1000);last=t;camera();
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=true;
 ctx.drawImage(terrain,1200-X/scale,790-Y/scale,W/scale,H/scale,0,0,W,H);
 const sorted=[...people].sort((a,b)=>a.y-b.y),used=[];
 for(let q of sorted){
  if(dt)tick(q,dt);
  let x=X+q.x*scale,y=Y+q.y*scale,z=clamp(103*scale,59,210)*(people.length>28?.73:1);
  q.sx=x;q.sy=y;q.z=z;
  if(x<-70||x>W+70||y<0||y>H+z+60){q.tag.hidden=true;continue}
  let a=paused?0:t/1000+q.phase,frame=Math.floor(a*7)%4;
  let hop=q.action==='walk'?Math.abs(Math.sin(a*10))*.061:.009*Math.sin(a*3);
  if(q.p.id===selected||q.p.id==='me'){
   oval(ctx,x,y,z*.35,z*.145,'#fff4b9b0');ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
  }
  oval(ctx,x,y,z*.24,z*.083,'#37453149');
  ctx.save();ctx.translate(x,y);if(q.flip)ctx.scale(-1,1);
  ctx.drawImage(actor(q.p.look,q.action,frame),-z*.4,-z*(.89+hop),z*.8,z);ctx.restore()
 }
 for(let q of [...sorted].sort((a,b)=>Number(b.p.id===selected)-Number(a.p.id===selected)||Number(b.p.id==='me')-Number(a.p.id==='me'))){
  let x=q.sx,y=q.sy-q.z*(q.p.look[0]>=5?.92:.84);
  if(x<-70||x>W+70||q.sy<0||q.sy>H+q.z+60)continue;
  let w=Math.min(165,61+q.p.name.length*12);
  q.tag.hidden=(people.length>12&&q.p.id!==selected&&q.p.id!=='me'&&sorted.some(v=>v!==q&&Math.abs(v.sx-x)<w*.44+v.z*.18&&y>v.sy-v.z*.72&&y<v.sy+21))||used.some(([l,k,r])=>Math.abs(x-l)<(w+r)/2&&Math.abs(y-k)<35);
  if(!q.tag.hidden){used.push([x,y,w]);q.tag.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)'}
 }
 if(!paused)for(let i=0;i<36;i++){
  let u=t*.000025+i*.731,x=(u%1)*W,y=((u*.79+i*.435)%1)*H+Math.sin(u*42)*12;
  ctx.fillStyle=i%2?'#fffec9bc':'#ffc6cdcc';ctx.fillRect(x,y,6,4)
 }
}
function center(id='me'){
 let q=people.find(v=>v.p.id===id);
 cx=q?.x||0;cy=q?.y||0;zoom=demo?1:Math.max(1,Math.min(2.25,710/W))*(people.length>25&&id!=='me'?1.48:1);selected=id
}
function changeZoom(amount,x=W/2,y=H/2){
 if(demo)return;
 let a=(x-X)/scale,b=(y-Y)/scale;
 zoom=clamp(zoom*amount,.55,6);camera();cx+=a-(x-X)/scale;cy+=b-(y-Y)/scale
}
let pts=new Map(),origin;
const distance=()=>{let [a,b]=pts.values();return Math.hypot(a.x-b.x,a.y-b.y)};
canvas.onpointerdown=e=>{
 if(demo)return;
 canvas.setPointerCapture(e.pointerId);let p={x:e.clientX,y:e.clientY};pts.set(e.pointerId,p);origin=pts.size===1?p:null
};
canvas.onpointermove=e=>{
 const prev=pts.get(e.pointerId);if(!prev)return;
 const d=pts.size===2?distance():0,x=e.clientX,y=e.clientY;
 pts.set(e.pointerId,{x,y});
 if(d>0){let [a,b]=pts.values();changeZoom(distance()/d,(a.x+b.x)/2,(a.y+b.y)/2)}
 else{cx-=(x-prev.x)/scale;cy-=(y-prev.y)/scale}
};
canvas.onpointercancel=e=>{pts.delete(e.pointerId);origin=null};
canvas.onpointerup=e=>{
 pts.delete(e.pointerId);
 if(origin&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)<7){
  let q=people.filter(v=>Math.abs(v.sx-e.clientX)<Math.max(20,v.z*.33)&&e.clientY<=v.sy+6&&e.clientY>=v.sy-v.z*.87).sort((a,b)=>b.sy-a.sy)[0];
  if(q)click(q.p.id)
 }
 origin=null
};
canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
addEventListener('resize',resize);resize();landscape();requestAnimationFrame(draw);
return {styles,shirts,hair,skin,random,portrait,populate,center,changeZoom,pause:v=>paused=v};
})();
