import {missions,droneStats,spawnDelay,grenadesPerStage,fuseMs,throwIntervalMs,blastDamage,blastRadius} from './campaign.mjs'
import {beginRound,logKill,logBlast,showResult} from './ranking.js'
import * as T from './vendor/three.module.js'
import {V,scene,camera,eye,buildArena,setGate,grenadeModel,obstacles,drone,rifle,shadow,bolt,spark,renderer} from './world.js'

const $=id=>document.getElementById(id)
const set=(id,v)=>{if($(id).textContent!==String(v))$(id).textContent=v}
const num=v=>String(v).padStart(6,'0')
const clamp=T.MathUtils.clamp
const canvas=$('screen'),nav=document.querySelector('nav')
let touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1
document.body.classList.toggle('touch',touch)
let best=0,muted=false,audio,noise
try{best=+localStorage.dustBest||0;muted=localStorage.dustMute==='1'}catch{}
set('best',num(best))
for(let i=0;i<35;i++){
 let el=document.createElement('i'),n=1+Math.random()*3
 el.style.cssText='width:'+n+'px;height:'+n*.66+'px;left:'+Math.random()*95+'%;top:'+(30+Math.random()*74)+'%;animation-duration:'+(6+Math.random()*8)+'s;animation-delay:-'+Math.random()*13+'s'
 $('motes').append(el)
}
function enableAudio(){
 if(muted)return
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)()
   noise=audio.createBuffer(1,audio.sampleRate*.7,audio.sampleRate)
   const d=noise.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  }
  if(audio.state==='suspended')audio.resume()
 }catch{}
}
function sfx(freq,end,len,vol,kind='sine',delay=0){
 if(!audio||muted)return
 const t=audio.currentTime+delay,g=audio.createGain()
 let src
 if(kind==='noise'){
  src=audio.createBufferSource();src.buffer=noise
  let filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=freq
  src.connect(filter);filter.connect(g)
 }else{
  src=audio.createOscillator();src.type=kind;src.frequency.setValueAtTime(freq,t)
  src.frequency.exponentialRampToValueAtTime(end,t+len);src.connect(g)
 }
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 g.connect(audio.destination);src.start(t);src.stop(t+len)
}
function icon(id,name,label){$(id).querySelector('use').setAttribute('href','#'+name);$(id).setAttribute('aria-label',label)}
function showSound(){icon('sound',muted?'mute':'audio',muted?'소리 켜기':'소리 끄기')}
showSound()
$('sound').onclick=()=>{
 muted=!muted;showSound();enableAudio();sfx(530,710,.11,.07)
 try{localStorage.dustMute=muted?'1':'0'}catch{}
}
if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)$('full').hidden=true
const isFull=()=>document.fullscreenElement||document.webkitFullscreenElement
$('full').onclick=async()=>{
 try{
  const el=document.documentElement
  if(isFull())await(document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else await(el.requestFullscreen||el.webkitRequestFullscreen).call(el)
 }catch{$('full').hidden=true}
}
for(const evt of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(evt,()=>icon('full',isFull()?'shrink':'expand',isFull()?'전체 화면 종료':'전체 화면'))
let state='home',draw,gun,models,shotModel,shadowModel,debris,keys={},yaw=0,pitch=0,vertical=0,step=0,walk=0,zoom=0,trigger=false,aim=false
let hp,ammo,score,wave,kills,sent,waveTime,spawnIn,breakTime,time,wait,reload,kick,hit,damage,pointTime,noticeTime,shake,chain,chainTime
const pos=camera.position,enemies=[],bullets=[],fx=[]
let routeOpen=false,gateLift=0,bombModel,stock,readyAt,blastFlash=0
const bombs=[]
let stage=1,mission=missions[0],loaded=0
const choices=Array.from(document.querySelectorAll('#stages button'))
function selectStage(id){
 stage=id;mission=missions[id-1]
 choices.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i+1===stage)))
 set('destination',mission.title)
 $('game').dataset.stage=stage
}
choices.forEach((btn,i)=>btn.onclick=()=>selectStage(i+1))
selectStage(1)
const stick={x:0,y:0,id:null},pointers=new Map()
function setup(){
 if(loaded!==stage){
  if(models)for(const model of [...models,shadowModel])model.traverse(m=>m.geometry?.dispose())
  buildArena(stage)
  mapCover()
  models=[0,1,2].map(kind=>drone(kind,stage));shadowModel=shadow(stage);loaded=stage
 }
 if(draw)return
 gun=rifle();shotModel=bolt();bombModel=grenadeModel()
 debris=[0xffcc32,0xff6b11,0xfff7c4,0x36383b].map(spark)
 draw=renderer(canvas)
}
function clear(items){
 for(const e of items){scene.remove(e.obj);if(e.shade)scene.remove(e.shade);e.arrow?.remove()}
 items.length=0
}
function announce(text,seconds){set('notice',text);noticeTime=seconds}
function startWave(){
 wave++;sent=waveTime=spawnIn=breakTime=0
 if(wave>1){stock=Math.min(grenadesPerStage,stock+1);hp=Math.min(100,hp+30);ammo=30;reload=0}
 set('wave','ST '+stage+'   ·   WAVE '+wave+' / 5')
 set('bossName',mission.boss)
 announce(wave===5?mission.boss+' 출현':wave===1?mission.title:'WAVE 0'+wave,1.45)
 sfx(120,520,.35,.09,'triangle')
 spawn()
}
function start(continuing=false){
 enableAudio();clear(enemies);clear(bullets);clear(fx);clear(bombs)
 if(continuing)selectStage(stage+1)
 else {beginRound(stage);kills=score=time=0}
 setup()
 routeOpen=false;gateLift=blastFlash=0;setGate(0)
 $('route').hidden=true;$('grenade').hidden=false
 stock=grenadesPerStage;readyAt=0;trigger=aim=false
 hp=100;ammo=30;wave=wait=reload=kick=hit=damage=pointTime=noticeTime=shake=chain=chainTime=0
 pos.set(0,1.65,11);pitch=.077;yaw=vertical=walk=step=zoom=0
 startWave()
 if(continuing){
  last=performance.now()
  $('arrival').getAnimations?.().forEach(a=>a.cancel())
  $('arrival').animate?.([{opacity:.9},{opacity:0}],{duration:530,easing:'ease-out'})
 }else play()
}
let last=0
function play(){
 enableAudio()
 state='play';$('home').hidden=$('overlay').hidden=nav.hidden=true;$('hud').hidden=false
 last=performance.now()
 if(!touch)try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
}
function stop(mode){
 state=mode;document.exitPointerLock?.();keys={};pointers.clear();trigger=aim=false
 stick.id=null;joystick(0,0)
 $('hud').hidden=true;nav.hidden=mode!=='home'
 $('home').hidden=mode!=='home';$('overlay').hidden=mode==='home';$('how').hidden=true;$('panel').hidden=false
 if(mode==='home')return
 const pause=mode==='pause',won=mode==='win',passed=pause&&routeOpen,finished=mode==='finish'
 showResult(pause||passed?0:score)
 if(!pause){
  best=Math.max(score,best);set('best',num(best))
  try{localStorage.dustBest=best}catch{}
  if(!finished)sfx(won||passed?310:145,won||passed?960:34,.6,.14,'triangle')
 }
 set('eyebrow','STAGE 0'+stage+'   /   '+mission.title)
 set('headline',pause?'일시 정지':won?'최종 작전 성공':passed||finished?'스테이지 클리어':'작전 실패')
 $('summary').innerHTML='웨이브 '+wave+' / 5 &nbsp; · &nbsp; 드론 '+kills+'대 격추<br>점수 &nbsp;<b>'+num(score)+'</b> &nbsp; 최고 &nbsp;<b>'+num(best)+'</b>'
 $('nextInfo').hidden=!passed
 if(passed)set('nextInfo','북쪽의 초록색 출구를 통과하면 '+missions[stage].title+'로 이동합니다. 점수가 이어지고 체력과 탄약이 회복돼요.')
 $('finish').hidden=!passed
 $('exit').hidden=passed
 set('resume',pause?'계속하기':won?'첫 전장부터 다시 시작':'스테이지 '+stage+' 다시 도전')
}
$('start').onclick=()=>start()
$('pause').onclick=()=>stop('pause')
$('exit').onclick=()=>stop('home')
$('finish').onclick=()=>stop('finish')
$('resume').onclick=()=>{
 if(state==='pause')return play()
 if(state==='win')selectStage(1)
 start()
}
for(const btn of document.querySelectorAll('.help'))btn.onclick=()=>{
 $('overlay').hidden=$('how').hidden=false;$('panel').hidden=true;nav.hidden=true
}
$('close').onclick=()=>{
 $('how').hidden=true;$('panel').hidden=false;$('overlay').hidden=state==='home';nav.hidden=state!=='home'
}
function refill(){
 if(reload||ammo>=30)return
 reload=1.38
 sfx(2600,0,.15,.24,'noise');sfx(1100,0,.21,.27,'noise',.68);sfx(3000,0,.1,.18,'noise',1.19)
}
addEventListener('keydown',e=>{
 if(e.repeat||$('leaderboard').open||e.target=== $('pilot'))return
 if(e.code==='Escape'||e.code==='KeyP'){
  if(!$('how').hidden)$('close').click()
  else if(state==='play')stop('pause')
  else if(state==='pause'&&e.code==='KeyP')play()
  return
 }
 if(state!=='play')return
 keys[e.code]=true
 if(e.code==='KeyG')throwGrenade()
 if(e.code==='KeyR')refill()
 if(e.code==='Space'){e.preventDefault();if(pos.y<=1.651)vertical=6.1}
})
addEventListener('keyup',e=>keys[e.code]=false)
addEventListener('blur',()=>{if(state==='play')stop('pause')})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')stop('pause')})
let locked=false
document.addEventListener('pointerlockchange',()=>{
 if(locked&&!document.pointerLockElement&&state==='play')stop('pause')
 locked=!!document.pointerLockElement
})
function turn(x,y,mobile){
 const s=(mobile?2.65/Math.min(innerWidth,innerHeight):.00225)*(1-.47*zoom)
 yaw-=x*s;pitch=clamp(pitch-y*s,-1.28,1.43)
}
function joystick(x,y){
 let len=Math.max(1,Math.hypot(x,y));stick.x=x/len;stick.y=y/len
 $('stick').firstChild.style.transform='translate('+stick.x*72+'%,'+stick.y*72+'%)'
}
function moveStick(e){
 const b=$('stick').getBoundingClientRect()
 joystick((e.clientX-b.left-b.width/2)/(.34*b.width),(e.clientY-b.top-b.height/2)/(.34*b.height))
}
$('stick').onpointerdown=e=>{
 if(stick.id!==null)return
 stick.id=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);moveStick(e)
}
$('reloadBtn').onpointerdown=refill
$('grenade').onpointerdown=e=>{e.preventDefault();throwGrenade()}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=$('fire').onpointerdown=e=>{
 if(state!=='play')return
 const mouse=e.pointerType==='mouse',fire=e.currentTarget===$('fire')||mouse&&e.button===0
 if(!mouse&&!touch){touch=true;document.body.classList.add('touch')}
 if(!locked)try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,fire,mouse})
 if(fire){trigger=true;shoot()}
 if(mouse&&e.button===2)aim=true
}
addEventListener('pointermove',e=>{
 if(state!=='play')return
 if(e.pointerId===stick.id){moveStick(e);return}
 if(locked&&e.pointerType==='mouse')return
 let p=pointers.get(e.pointerId)
 if(!p)return
 turn(e.clientX-p.x,e.clientY-p.y,!p.mouse);p.x=e.clientX;p.y=e.clientY
})
addEventListener('mousemove',e=>{if(state==='play'&&locked)turn(e.movementX,e.movementY,false)})
addEventListener('mousedown',e=>{if(locked&&state==='play'){if(e.button===0){trigger=true;shoot()}if(e.button===2)aim=true}})
addEventListener('mouseup',e=>{if(e.button===0)trigger=false;if(e.button===2)aim=false})
for(const evt of ['pointerup','pointercancel'])addEventListener(evt,e=>{
 if(e.pointerId===stick.id){stick.id=null;joystick(0,0)}
 const p=pointers.get(e.pointerId)
 if(p?.fire)trigger=false
 if(p?.mouse)aim=false
 pointers.delete(e.pointerId)
})
function spawn(){
 const {boss,heavy,life,points}=droneStats(stage,wave,sent)
 let type=boss?2:heavy?1:0,obj=models[type].clone(),size=boss?2.38:heavy?1.17:1
 const x=[[0,-8,8,-5,6,-13,12,-9,3,0],[0,10,-10,4,-5,14,-14,8,-7,1],[0,-12,12,6,-8,-14,14,-5,4,0]][stage-1][sent]
 const z=[-3,-6,-10,-15,-13,-7,-9,-15,-12,-17][sent]
 obj.position.set(x,boss?5.6:sent===0?2.7:3.35+sent%3*.74,z)
 if(obj.position.distanceTo(pos)<7)obj.position.z=pos.z<0?12:-12
 obj.scale.setScalar(size);scene.add(obj)
 const arrow=document.createElement('i');$('radar').append(arrow)
 let shade=shadowModel.clone();scene.add(shade);shade.scale.setScalar(size)
 enemies.push({id:sent,points,salvo:0,obj,shade,arrow,hp:life,max:life,size,boss,heavy,alt:obj.position.y,phase:sent*2.2,age:0,cd:boss?1.7:2.3+Math.random(),flash:0})
 sent++;spawnIn=spawnDelay(stage,wave,sent)/1000
}
function fragments(pt,n,speed,light=false){
 for(let i=0;i<n&&fx.length<85;i++){
  let obj=debris[light?i%3:i%4].clone(),v=V(Math.random()-.5,Math.random()-.36,Math.random()-.5).multiplyScalar(speed)
  obj.position.copy(pt);obj.scale.setScalar((.04+Math.random()*.115)*(light?.58:1));obj.scale.y*=2
  scene.add(obj);fx.push({obj,v,life:(.2+Math.random()*.43)*(light?.55:1)})
 }
}
const ray=new T.Ray(),tmp=V(),dir=V()
function barrier(from,vec){
 ray.set(from,vec)
 let dist=Infinity
 for(let b of obstacles)if(ray.intersectBox(b,tmp))dist=Math.min(dist,tmp.distanceTo(from))
 return dist
}
function shoot(){
 if(routeOpen||wait>0||reload>0||state!=='play')return
 if(!ammo){refill();return}
 wait=.095;ammo--;kick=1
 sfx(175,43,.145,.21,'triangle');sfx(3600,0,.115,.27,'noise')
 camera.getWorldDirection(dir)
 let distance=Math.min(55,barrier(pos,dir))
 if(dir.y<0)distance=Math.min(distance,-pos.y/dir.y)
 let picked=null,critical=false
 for(let e of enemies){
  const diff=e.obj.position.clone().sub(pos),d=diff.dot(dir)
  if(d<0||d>=distance)continue
  const off=diff.addScaledVector(dir,-d),side=Math.hypot(off.x,off.z),r=e.size+(touch?.041:.008)*d
  if((side/(r*1.28))**2+(off.y/(r*.7))**2>1)continue
  if(barrier(pos,e.obj.position.clone().sub(pos).normalize())<pos.distanceTo(e.obj.position))continue
  picked=e;distance=d;critical=off.length()<e.size*.315
 }
 const pt=pos.clone().addScaledVector(dir,distance)
 if(picked)damageDrone(picked,critical?2:1,pt,false)
 else if(distance<32)fragments(pt,4,4,true)
 if(!ammo)refill()
}
function damageDrone(e,amount,pt,blast){
 e.hp-=amount;e.flash=.09;hit=.115
 $('hit').style.color=amount>1?'#ffbc25':'white'
 if(!blast)sfx(1200,420,.055,.065)
 if(e.hp>0){fragments(pt,5,6,true);return}
 fragments(e.obj.position,blast?10:24,9);scene.remove(e.obj,e.shade);e.arrow.remove();enemies.splice(enemies.indexOf(e),1)
 kills++;chain=chainTime>0?Math.min(5,chain+1):1;chainTime=3.3
 const pts=e.points*chain
 score+=pts;logKill(e.id,time,chain,blast);pointTime=.85;set('points','+'+pts+(chain>1?'   ×'+chain+' COMBO':''))
 if(!blast){shake=.14;sfx(640,0,.58,.54,'noise');sfx(100,20,.45,.27)}
}
function throwGrenade(){
 if(state!=='play'||routeOpen||breakTime>0||time<readyAt||!stock)return
 const obj=bombModel.clone(),v=camera.getWorldDirection(V()).multiplyScalar(14.5)
 v.y+=4.9
 obj.position.copy(pos);obj.position.y-=.22
 scene.add(obj);bombs.push({obj,v,thrown:time})
 stock--;readyAt=time+throwIntervalMs/1000
 sfx(850,200,.22,.14,'triangle');sfx(1700,0,.15,.15,'noise')
}
function detonate(p,thrown){
 logBlast(thrown,time)
 shake=.25;blastFlash=.24
 sfx(1420,0,.72,.66,'noise');sfx(120,25,.68,.4,'triangle')
 fragments(p,36,15,true)
 const oldKills=kills,oldScore=score
 for(const e of [...enemies]){
  const offset=e.obj.position.clone().sub(p),d=offset.length()
  if(d>blastRadius||barrier(p,offset.normalize())<d)continue
  const amount=Math.ceil(blastDamage*(1-.8*(d/blastRadius)**2))
  damageDrone(e,amount,e.obj.position,true)
 }
 if(kills-oldKills>1)set('points','+'+(score-oldScore)+'  ·  '+(kills-oldKills)+'대 동시 격추')
}
function updateGrenades(dt){
 for(let i=bombs.length-1;i>=0;i--){
  const b=bombs[i],p=b.obj.position,prev=p.clone()
  b.v.y-=10.5*dt;p.addScaledVector(b.v,dt)
  b.obj.rotation.x+=dt*8;b.obj.rotation.z+=dt*4
  const wall=Math.abs(p.x)>19||Math.abs(p.z)>19||p.y<.15||obstacles.some(o=>o.containsPoint(p))
  if(wall||(time-b.thrown)*1000>=fuseMs||enemies.some(e=>e.obj.position.distanceTo(p)<e.size+.32)){
   scene.remove(b.obj);bombs.splice(i,1);detonate(wall?prev:p,b.thrown)
  }else if(fx.length<70){
   const obj=debris[0].clone()
   obj.position.copy(p);obj.scale.setScalar(.075)
   scene.add(obj);fx.push({obj,v:V(),life:.18})
  }
 }
}
function mapCover(){
 $('coverTiles').innerHTML=obstacles.map(({min,max})=>'<rect x="'+min.x+'" y="'+min.z+'" width="'+(max.x-min.x)+'" height="'+(max.z-min.z)+'"/>').join('')
}
function openExit(){
 routeOpen=true;gateLift=0;trigger=false
 clear(bullets);clear(bombs)
 $('grenade').hidden=true;$('route').hidden=false
 set('count','구역 확보');set('destinationName',missions[stage].title)
 announce('북쪽 출구로 이동',2.4)
 sfx(290,820,.5,.1,'triangle');sfx(360,0,.7,.18,'noise')
 best=Math.max(best,score);set('best',num(best))
 try{localStorage.dustBest=best}catch{}
}
function navigate(){
 const dist=Math.hypot(pos.x,21+pos.z)
 set('meters',Math.ceil(dist)+' m')
 $('mapPlayer').setAttribute('transform','translate('+pos.x+' '+pos.z+') rotate('+(-yaw*180/Math.PI)+')')
 const angle=Math.atan2(-pos.x,21+pos.z)+yaw
 $('bearing').style.transform='rotate('+angle+'rad)'
}
function enemyFire(e){
 const origin=e.obj.position,direction=pos.clone().sub(origin);direction.y-=.28
 direction.normalize()
 const spread=!e.boss?0:stage===1?1:stage===2?2:e.salvo===3?3:0
 for(let i=-spread;i<=spread;i++){
  let obj=shotModel.clone(),v=direction.clone().applyAxisAngle(V(0,1,0),i*(stage===1?.17:.145))
  obj.position.copy(origin).addScaledVector(v,e.size*.5)
  obj.lookAt(obj.position.clone().add(v));scene.add(obj)
  bullets.push({obj,v:v.multiplyScalar(6.2+wave*.86+(stage-1)*.5),life:5,power:e.boss?(stage===3&&!spread?10:16):e.heavy?13:9})
 }
 sfx(470,86,.26,.074,'sawtooth')
}
function movePlayer(dt){
 let u=stick.x+(keys.KeyD?1:0)-(keys.KeyA?1:0),v=stick.y+(keys.KeyS?1:0)-(keys.KeyW?1:0)
 const m=Math.hypot(u,v),speed=(keys.ShiftLeft||keys.ShiftRight?8.6:5.65)*(1-.42*zoom),d=speed*dt/Math.max(1,m)
 walk+= (Math.min(1,m)-walk)*Math.min(1,dt*12);step+=speed*dt*1.85*walk
 const s=Math.sin(yaw),c=Math.cos(yaw)
 for(const [axis,delta] of [['x',(c*u+s*v)*d],['z',(c*v-s*u)*d]]){
  const prev=pos[axis]
  const tunnel=routeOpen&&gateLift>=1&&Math.abs(pos.x)<2.8
  pos[axis]=clamp(prev+delta,axis==='z'&&tunnel?-22:-18.25,18.25)
  if(pos.z< -18.25&&Math.abs(pos.x)>=2.8)pos[axis]=prev
  if(obstacles.some(b=>pos.x>b.min.x-.35&&pos.x<b.max.x+.35&&pos.z>b.min.z-.35&&pos.z<b.max.z+.35))pos[axis]=prev
 }
 vertical-=17*dt;pos.y=Math.max(1.65,pos.y+vertical*dt);if(pos.y===1.65)vertical=0
 zoom+=((aim&&!reload?1:0)-zoom)*Math.min(1,dt*14)
 camera.fov=(camera.aspect<1?79:66)-zoom*25;camera.updateProjectionMatrix()
 camera.rotation.set(pitch+shake*(Math.random()-.5)*.11,yaw,0,'YXZ')
 camera.updateMatrixWorld()
}
function attack(dt){
 for(let e of enemies){
  const obj=e.obj,p=obj.position
  e.age+=dt;e.cd-=dt;e.flash-=dt
  let diff=pos.clone().sub(p),d=diff.length(),a=e.age+e.phase
  const motion=diff.clone();motion.y=0;motion.normalize()
  const strafe=(e.boss?[2.2,4,3][stage-1]:1.16+(stage-1)*.17)*Math.sin(a*1.37)*Math.min(1,e.age*.66)
  const advance=clamp((d-(e.boss?13:9))*.48,-3,1.5+wave*.23)
  p.x=clamp(p.x+dt*(motion.x*advance+motion.z*strafe),-17,17)
  p.z=clamp(p.z+dt*(motion.z*advance-motion.x*strafe),-17,17)
  p.y=e.alt+Math.sin(a*1.85)*(e.boss&&stage===3?1.55:.32)
  for(let o of enemies)if(o!==e){
   let gap=p.clone().sub(o.obj.position);gap.y=0
   if(gap.length()<1.1*(e.size+o.size))p.addScaledVector(gap.normalize(),dt*1.2)
  }
  for(let b of obstacles)if(p.x>b.min.x-1&&p.x<b.max.x+1&&p.z>b.min.z-1&&p.z<b.max.z+1)p.y=Math.max(p.y,b.max.y+.85*e.size)
  e.shade.position.set(p.x+.48,.037,p.z+.3)
  e.shade.rotation.y=Math.atan2(diff.x,diff.z)
  obj.lookAt(pos);obj.rotateZ(-strafe*.12+(e.flash>0?.095:0))
  if(e.cd<.42&&e.cd>0)obj.scale.setScalar(e.size*(1+.055*Math.sin(30*time)))
  else obj.scale.setScalar(e.size)
  if(e.cd<=0){
   enemyFire(e)
   if(e.boss&&stage===3){
    e.cd=[.38,.38,1.25,2.2][e.salvo]
    e.salvo=(e.salvo+1)%4
   }else e.cd=e.boss?1.45:e.heavy?2.45:3.85-.27*wave+Math.random()*.56
  }
  let pp=p.clone().applyMatrix4(camera.matrixWorldInverse),angle=Math.atan2(pp.x,-pp.z)
  const projected=p.clone().project(camera)
  e.arrow.hidden=pp.z<0&&Math.abs(projected.x)<.97&&Math.abs(projected.y)<.94
  if(!e.arrow.hidden){
   if(pp.z<0&&Math.abs(projected.x)<.93)angle=pp.y>0?0:Math.PI
   e.arrow.style.transform='rotate('+angle+'rad) translateY(-'+Math.min(innerWidth*.32,innerHeight*.29)+'px)'
  }
 }
 for(let i=bullets.length-1;i>=0;i--){
  const b=bullets[i],p=b.obj.position
  p.addScaledVector(b.v,dt);b.life-=dt
  const end=b.life<0||p.y<0||Math.abs(p.x)>21||Math.abs(p.z)>21||obstacles.some(o=>o.containsPoint(p))
  if(!end&&Math.hypot(p.x-pos.x,p.z-pos.z)<.59&&p.y<pos.y+.25&&p.y>pos.y-1.65){
   if(damage<.14){
    damage=.46;shake=.23;hp=Math.max(0,hp-b.power)
    const angle=Math.atan2(-b.v.x,b.v.z)+yaw
    $('flank').style.transform='translate(-50%,-50%) rotate('+angle+'rad)'
    sfx(91,25,.24,.33,'triangle')
   }
  }else if(!end)continue
  scene.remove(b.obj);bullets.splice(i,1)
 }
}
function display(){
 if(routeOpen)navigate()
 set('grenadeCount',stock)
 $('grenade').disabled=!stock||time<readyAt||breakTime>0
 $('blast').style.opacity=blastFlash*1.4
 set('hp',hp);$('health').style.width=hp+'%';$('health').style.background=hp<=30?'#ec4623':''
 set('ammo',ammo);$('ammo').style.color=ammo<7?'#ffb523':''
 if(!routeOpen)set('count','남은 드론 '+(mission.waves[wave-1]-sent+enemies.length)+'대')
 set('score',num(score))
 let boss=enemies.find(e=>e.boss);$('boss').hidden=!boss
 if(boss)$('boss').querySelector('i').style.width=100*boss.hp/boss.max+'%'
 $('damage').style.opacity=Math.max(damage*1.8,hp<=25?.15:0)
 $('flank').style.opacity=damage*3
 $('hit').style.opacity=hit*14
 $('cross').style.transform='translate(-50%,-50%) scale('+(1+kick*.27-zoom*.36)+')'
 $('points').style.opacity=pointTime*2.6
 $('notice').style.opacity=noticeTime*2
 set('status',reload>0?'재장전 중':ammo<7&&!touch?'R  ·  재장전':'')
 const a=V(-.45,.42,-1).applyQuaternion(camera.quaternion.clone().invert())
 const projected=a.clone().applyMatrix4(camera.projectionMatrix)
 const scale=innerHeight*.11*(1+.6*zoom)
 $('sun').hidden=a.z>0
 $('sun').style.cssText='width:'+scale+'px;height:'+scale+'px;left:'+((projected.x+1)*innerWidth-scale)*.5+'px;top:'+((1-projected.y)*innerHeight-scale)*.5+'px'
 const lean=Math.sin(Math.PI*reload/1.38),sway=walk*Math.sin(step)*.019*(1-zoom)
 gun.p.position.set(Math.min(.275,eye.aspect*.21)*(1-zoom)+sway,-.315+.118*zoom+Math.sin(time*2)*.003+Math.abs(sway)*.58-.23*lean,-.796+.119*zoom+kick*.051-.12*lean)
 gun.p.rotation.set(.049*(1-zoom)+kick*.046+.22*lean,.183*(1-zoom)+.34*lean,-.07*(1-zoom)+lean*.98+sway)
 gun.flare.visible=kick>.5;gun.flare.rotation.z=time*48
 draw()
}
function update(dt){
 time+=dt;waveTime+=dt;wait-=dt;blastFlash=Math.max(0,blastFlash-dt)
 for(const f of fx){f.life-=dt;f.v.y-=10*dt;f.obj.position.addScaledVector(f.v,dt);f.obj.rotation.x+=dt*7;f.obj.rotation.z+=dt*11}
 for(let i=fx.length-1;i>=0;i--)if(fx[i].life<=0){scene.remove(fx[i].obj);fx.splice(i,1)}
 if(reload>0){reload=Math.max(0,reload-dt);if(!reload)ammo=30}
 kick=Math.max(0,kick-dt*10);damage=Math.max(0,damage-dt);shake=Math.max(0,shake-dt)
 pointTime=Math.max(0,pointTime-dt);noticeTime=Math.max(0,noticeTime-dt);hit=Math.max(0,hit-dt);chainTime-=dt
 movePlayer(dt)
 if(routeOpen){
  gateLift=Math.min(1,gateLift+dt*1.15);setGate(gateLift)
  if(pos.z<=-21&&Math.abs(pos.x)<2.8)start(true)
  return
 }
 if(trigger)shoot()
 if(enemies.length||sent<mission.waves[wave-1])updateGrenades(dt)
 if(sent<mission.waves[wave-1]&&enemies.length<5&&(spawnIn-=dt)<=0)spawn()
 attack(dt)
 if(!hp){stop('lost');return}
 if(sent===mission.waves[wave-1]&&!enemies.length){
  if(!breakTime){
   clear(bullets);clear(bombs)
   if(wave===5&&stage<missions.length){openExit();return}
   breakTime=wave===5?1.1:2.65
   announce(wave===5?'방어 성공':'WAVE CLEAR',breakTime)
  }
  breakTime-=dt
  if(breakTime<=0){
   if(wave===5){stop('win');return}
   startWave()
  }
 }
}
function frame(now){
 requestAnimationFrame(frame)
 if(state!=='play')return
 let dt=clamp((now-last)*.001,0,.1);last=now
 while(dt>.00001&&state==='play'){
  let step=Math.min(.02,dt);update(step);dt-=step
 }
 if(state==='play')display()
}
requestAnimationFrame(frame)
