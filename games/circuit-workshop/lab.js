'use strict'
const $=id=>document.getElementById(id)
const paths={
 audio:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 5 2.2Q12 12.5 12 14 M12 17h.01',
 back:'M10 6V3H3v18h7v-3M8 12h13m-5-5 5 5-5 5',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
 scope:'M2 12h4l4-9 4 18 4-9h4',list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
 undo:'M4 10h11a6 6 0 0 1 0 12h-3 M9 5l-5 5 5 5',
 reset:'M3 11a9 9 0 1 1 2 7 M3 4v7h7',
 plus:'M4 12h16M12 4v16',del:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
 board:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 tune:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
 check:'M3 12l6 6L21 6',wire:'M3 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 9v3q0 6 6 6h3'
}
const icon=(key,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`
const names={bat:'전지',sw:'스위치',lamp:'전구',res:'가변 저항',osc:'발진기',spk:'스피커',fixed:'고정 저항',cap:'커패시터',ind:'인덕터',npn:'트랜지스터',gate:'논리 회로'}
const waveNames={sine:'사인파',triangle:'삼각파',square:'사각파'}
const fmt=i=>String(i).padStart(2,'0')
const make=t=>t?{t,r:t==='osc'?5000:t==='fixed'?220:100,c:100,uf:1,mh:10,kind:'AND',bits:[false,false],on:false,wave:'sine'}:null
let serial=0
function art(p,load={},live=false){
 const id='a'+serial++,on=p.on,lit=load.light>0
 const gradient=(nm,colors,rad=false)=>{
  const tag=rad?'radialGradient':'linearGradient'
  return '<'+tag+' id="'+id+nm+'" '+(rad?'cx="36%" cy="26%" r="80%"':'')+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>'
 }
 const fill=n=>'url(#'+id+n+')'
 const metal=fill('m'),black=fill('k'),gold=fill('g')
 const svg=kitArt(p,load)||{
 bat:`<g transform="rotate(0 60 46)"><rect x="46" y="3" width="28" height="12" rx="3" fill="${metal}"/><rect x="32" y="11" width="56" height="77" rx="6" fill="${black}" stroke="#89949c"/><path d="M32 40V16Q32 10 38 10H82Q88 10 88 16V40Z" fill="${gold}"/><path stroke="#513411" stroke-width="4" d="M52 25h16m-8-8v16"/><rect x="32" y="38" width="56" height="3" fill="#f3d392"/><path d="M65 45 49 64h10l-4 11 16-19H60z" fill="#ffc45c"/><path stroke="#b8c1c5" stroke-width="3" d="M54 80h12"/><rect x="32" y="84" width="56" height="5" rx="2" fill="${metal}"/></g>`,
 sw:`<rect x="24" y="6" width="72" height="80" rx="13" fill="#10161a" stroke="#727e86" stroke-width="2"/><rect x="31" y="12" width="58" height="68" rx="7" fill="#450f0d"/><g transform="${on?'translate(0 4)':'translate(0 -3)'}"><rect x="33" y="14" width="54" height="60" rx="6" fill="${fill('r')}" stroke="#ff8e72"/><path d="M34 ${on?69:19}h52" stroke="#ffba8b" stroke-width="3" opacity=".68"/><path d="M60 24v13" stroke="#fff8dc" stroke-width="4"/><circle cx="60" cy="55" r="7" stroke="#ffefda" fill="none" stroke-width="3"/></g><circle cx="81" cy="24" r="3" fill="${on?'#ffef88':'#63150c'}"/>`,
 lamp:`<rect x="41" y="65" width="38" height="19" rx="7" fill="${metal}"/><path d="M49 84h22l-6 6H55z" fill="#10151a"/><path d="M42 66C42 53 30 52 30 32a30 30 0 0 1 60 0C90 52 78 53 78 66Z" fill="${fill('b')}" stroke="${lit?'#ffe99a':'#b5c5cf'}" stroke-width="2"/><path d="M38 30q1-14 16-20" fill="none" stroke="#fff" stroke-width="5" opacity=".65" stroke-linecap="round"/><path d="M55 65 48 35l7 6 5-8 5 8 7-6-7 30" fill="none" stroke="${lit?'#fffef1':'#544c42'}" stroke-width="3" stroke-linejoin="round"/><path d="M40 69h40m-40 6h40m-38 6h36" stroke="#565f68" stroke-width="2"/>`,
 res:`<circle cx="60" cy="46" r="41" fill="#111921" stroke="#6d7987"/><circle cx="60" cy="46" r="36" fill="none" stroke="#d6dee6" stroke-width="5" stroke-dasharray="1.6 8.23" stroke-dashoffset="0"/><circle cx="60" cy="46" r="29" fill="${metal}"/><circle cx="60" cy="46" r="25" fill="${fill('cone')}" stroke="#141b21" stroke-width="2"/><path transform="rotate(${p.r*.675-135} 60 46)" d="M60 23v16" stroke="#ffcd57" stroke-width="5" stroke-linecap="round"/>`,
 osc:`<rect x="10" y="10" width="100" height="72" rx="9" fill="${metal}"/><rect x="13" y="13" width="94" height="66" rx="7" fill="#152127"/><rect x="19" y="19" width="82" height="39" rx="3" fill="#0d3432"/><path stroke="#285550" d="M20 38h80M40 20v36M60 20v36M80 20v36"/><path d="${p.wave==='sine'?'M20 38q10-30 20 0t20 0t20 0t20 0':p.wave==='triangle'?'M20 38l10-14 20 28 20-28 20 28 10-14':'M20 51h10V25h20v26h20V25h20v26h10'}" stroke="${live?'#65ffbd':'#68a39c'}" stroke-width="3" fill="none"/><circle cx="28" cy="68" r="4" fill="${live?'#76ffad':'#425764'}"/><circle cx="91" cy="68" r="7" fill="${gold}"/><circle cx="71" cy="68" r="7" fill="${metal}"/>`,
 spk:`<rect x="18" y="4" width="84" height="84" rx="14" fill="${black}" stroke="#868e98"/><circle cx="60" cy="46" r="36" fill="#13191f" stroke="${load.volume?'#68ffbb':'#fbaf41'}" stroke-width="4"/><circle cx="60" cy="46" r="30" fill="${fill('cone')}" stroke="#404750" stroke-width="4"/><circle cx="60" cy="46" r="15" fill="${fill('cap')}" stroke="#080f15" stroke-width="2"/>`
 }[p.t]
 return `<svg class="art" viewBox="0 0 120 94" aria-hidden="true"><defs>
 ${gradient('m',['#606771','#eeeff0','#989fa6','#f8f8f5','#646d75'])}
 ${gradient('k',['#0c0d11','#3f4956','#171d25','#070b0d'])}
 ${gradient('g',['#a65112','#ffce6f','#ffb42f','#bf6215'])}
 ${gradient('r',on?['#ff865b','#f34429','#a62319']:['#da432c','#ad3423','#7c2015'],true)}
 ${gradient('b',lit?['#fffefa','#fff8ad','#ffcb4b','#ffa727']:['#b6ccd9','#8ba3b5','#526171','#9baeb9'],true)}
 ${gradient('cone',['#606b76','#343c45','#171d24','#434950'],true)}
 ${gradient('cap',['#aab5be','#586573','#121820'],true)}</defs>${svg}</svg>`
}

const lightLoop=[[0,4],[5,8],[9,1]],supply=[[0,4],[1,5]], soundLoop=[...supply,[6,8],[7,9]]
const audioParts=['bat','osc','spk'],lightParts=['bat','sw','lamp']
const near=(n,target,tol)=>Math.abs(Math.round(n)-target)<=tol
const missions=[
 ['첫 번째 불빛','전지와 전구의 파란 단자를 차례로 눌러 전선을 이으세요.',
  '전지에서 나온 전류가 스위치와 전구를 지나 전지로 돌아갈 길이 필요해요. 반짝이는 파란 단자 두 개를 연결하세요.',
  lightParts,lightLoop.slice(0,2),s=>s.brightness>0],
 ['스위치의 역할','부품함에서 스위치를 추가하고 전구를 켜세요.',
  '전지의 빨간 단자 → 스위치 왼쪽, 스위치 오른쪽 → 전구 위쪽을 이으세요. 스위치 몸체를 눌러 ON으로 바꾸세요.',
  ['bat',null,'lamp'],[[1,9]],s=>s.brightness>0&&parts.some((p,i)=>p?.t==='sw'&&p.on&&s.loads[i].v>.0002)],
 ['은은한 조명','가변 저항으로 전구 밝기를 48~52%에 맞추세요.',
  '가변 저항을 눌러 값을 낮추세요. 전구는 100 Ω이고 밝기는 전력에 비례해요. 저항을 41 Ω 근처로 맞춰 보세요.',
  ['bat','res','lamp'],lightLoop,s=>near(s.brightness,50,2)],
 ['빛을 나누면','전구 두 개를 한 줄로 이어 각각 25% 밝기로 켜세요.',
  '전구 하나를 추가하세요. 전지 + → 첫 전구 → 두 번째 전구 → 전지 − 순서로 한 바퀴 연결하면 전압을 절반씩 나눠 가져요.',
  ['bat',null,'lamp'],[[9,1]],s=>s.lamps.length===2&&s.lamps.every(x=>x===25)],
 ['갈림길','전구 두 개를 각각 100% 밝기로 켜세요.',
  '같은 단자에 전선을 여러 개 연결할 수 있어요. 전구 두 개의 위쪽끼리, 아래쪽끼리 연결하면 두 전구 모두 전지의 전체 전압을 받아요.',
  ['bat',null,'lamp',null,null,'lamp'],[[0,8],[1,9]],s=>s.lamps.length===2&&s.lamps.every(x=>x===100)],
 ['기준음 찾기','발진기의 저항을 바꿔 440 Hz에 맞추세요. 오차는 ±3 Hz예요.',
  '발진기의 저항 R이 작아지면 주파수가 올라가요. C를 100 nF로 두고 R을 3.62 kΩ 근처로 맞추세요. 아직 스피커가 없어 소리는 안 나요.',
  ['bat','osc'],supply,s=>near(s.hz,440,3)],
 ['소리의 시작','스피커를 추가하고 발진기 출력에 연결해 소리를 내세요.',
  '발진기 오른쪽의 초록 단자 두 개를 스피커의 위아래 단자에 각각 이으세요. 스피커는 변화하는 교류 신호를 소리로 바꿔요.',
  ['bat','osc'],supply,s=>s.volume>0],
 ['조용한 신호','스피커에 가변 저항을 직렬로 연결해 음량을 38~42%로 낮추세요.',
  '발진기 오른쪽 위 단자와 스피커 위쪽 사이에 가변 저항을 넣으세요. 저항을 150 Ω으로 맞추면 신호 크기가 40%로 줄어요.',
  audioParts,[...supply,[7,9]],s=>near(s.volume,40,2)],
 ['낮은 파도','축전기를 바꾸고 110 ± 2 Hz 삼각파를 스피커로 들려주세요.',
  '발진기에서 삼각파와 220 nF 축전기를 선택하세요. R을 6.58 kΩ 근처로 맞추면 낮은 소리가 나요.',
  audioParts,soundLoop,s=>s.volume>0&&s.wave==='triangle'&&near(s.hz,110,2)&&parts[s.osc].c!==100],
 ['높은 울림','880 ± 5 Hz 사인파를 만들고 음량을 48~52%에 맞추세요.',
  '47 nF와 3.85 kΩ을 조합하세요. 연결된 초록 단자 한 쌍을 다시 눌러 전선을 빼고 그 자리에 100 Ω 가변 저항을 직렬로 넣으세요.',
  audioParts,soundLoop,s=>near(s.volume,50,2)&&s.wave==='sine'&&near(s.hz,880,5)],
 ['빛과 소리','전구를 100%로 켜면서 330 ± 3 Hz 사각파를 스피커로 출력하세요.',
  '전구를 추가해서 전지의 +와 −에 직접 연결하세요. 발진기는 사각파, 100 nF, 4.82 kΩ으로 맞추세요.',
  audioParts,soundLoop,s=>s.brightness===100&&s.volume>0&&near(s.hz,330,3)&&s.wave==='square'],
 ['마지막 조율','밝기 25%, 음량 50%, 660 ± 4 Hz 사인파를 한 회로에서 만드세요.',
  '전지로 발진기에 전원을 공급하세요. 전지 → 100 Ω 저항 → 전구 → 전지, 발진기 출력 → 100 Ω 저항 → 스피커 → 출력으로 두 고리를 만드세요. 발진기는 47 nF, 5.13 kΩ이에요.',
  ['bat','osc','spk','res','lamp','res'],[],s=>s.brightness===25&&s.volume===50&&near(s.hz,660,4)&&s.wave==='sine'],
 ['색띠 읽기','갈색·검정·갈색·금색 저항을 넣어 전구를 25% 밝기로 켜세요.',
  '고정 저항을 고르고 첫째 갈색(1), 둘째 검정(0), 배수 갈색(×10)을 선택하세요. 100 Ω 저항을 전지 +와 전구 위 단자 사이에 연결하세요.',
  ['bat',null,'lamp'],[[1,9]],s=>s.brightness===25&&parts.some((p,i)=>p?.t==='fixed'&&p.r===100&&near(s.loads[i].v*100,250,2))],
 ['고음을 통과시켜라','318 Hz에서 커패시터를 직렬로 연결해 음량을 68~70%로 맞추세요.',
  '발진기 오른쪽 위와 스피커 위쪽 사이에 커패시터를 넣으세요. 용량을 4.7 µF로 바꾸면 약 68%가 돼요.',
  audioParts,[...supply,[7,9]],s=>near(s.hz,318,1)&&near(s.volume,69,1)&&parts.some((p,i)=>p?.t==='cap'&&s.loads[i].a>1)],
 ['코일의 저항','318 Hz에서 인덕터를 직렬로 연결해 음량을 72~74%로 맞추세요.',
  '발진기 오른쪽 위와 스피커 위쪽 사이에 인덕터를 놓고 47 mH를 선택하세요. 주파수가 높을수록 코일이 교류의 흐름을 더 많이 막아요.',
  audioParts,[...supply,[7,9]],s=>near(s.hz,318,1)&&near(s.volume,73,1)&&parts.some((p,i)=>p?.t==='ind'&&s.loads[i].a>1)],
 ['작은 신호로 켜기','스위치로 트랜지스터의 B 단자를 제어해 전구를 켜세요.',
  '전구 아래쪽을 C에, E를 전지 −에 연결하세요. 스위치 오른쪽과 B를 잇고 스위치를 켜세요. C에서 E로 전류가 흐르기 시작해요.',
  ['bat','sw','lamp',null,'npn'],[[0,4],[0,8]],s=>s.brightness>95&&parts.some((p,i)=>p?.t==='npn'&&s.loads[i].on&&s.loads[i].d>.01)&&parts.some((p,i)=>p?.t==='sw'&&p.on&&!circuit(parts.map((q,j)=>i===j?{...q,on:false}:q),wires).brightness)],
 ['둘 중 하나만','게이트를 XOR로 바꾸고 두 스위치 중 하나만 켜 전구를 밝히세요.',
  '논리 회로를 누르고 XOR를 선택하세요. 입력 A와 B가 다를 때만 Y가 1이 돼요. 두 스위치를 모두 켜면 전구가 꺼지는지도 확인하세요.',
  ['bat','sw','lamp',null,'gate','sw'],[[0,4],[0,20],[5,16],[21,17],[19,1],[18,8],[9,1]],s=>s.brightness>90&&parts.some((p,i)=>p?.t==='gate'&&p.kind==='XOR'&&s.loads[i].on&&s.loads[i].connected.every(Boolean)&&s.loads[i].v>4.8)&&parts.filter(p=>p?.t==='sw'&&p.on).length===1],
 ['공진점을 찾아라','10 µF와 10 mH를 직렬로 이은 뒤 503 ± 3 Hz에서 음량 100%를 만드세요.',
  '커패시터 10 µF, 인덕터 10 mH를 선택하세요. 발진기의 축전기를 100 nF로 두고 저항을 3.16 kΩ 근처로 조절하면 두 리액턴스가 서로 상쇄돼요.',
  ['bat','osc','spk','cap','ind'],[...supply,[7,9],[6,12],[13,16],[17,8]],s=>near(s.hz,503,3)&&s.volume===100&&parts.some((p,i)=>p?.t==='cap'&&p.uf===10&&s.loads[i].a>1)&&parts.some((p,i)=>p?.t==='ind'&&p.mh===10&&s.loads[i].a>1)],
 ['자유 실험실','부품을 배치하고 원하는 회로를 만들어 보세요. 작업은 이 기기에 저장돼요.',
  '전지에서 전구로 가는 길과 전지로 돌아오는 길을 만드세요. 소리는 발진기 왼쪽에 전원을 연결한 뒤 오른쪽에 스피커를 이으면 나요.',
  ['bat'],[],()=>false]
]
const free=missions.length-1, key='noleunja:circuit-workshop:v1'
let saved={}
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
// Version 1 kept the free workbench at index 12.
if(saved.version!==2){
 if(saved.drafts?.[12]){saved.drafts[free]=saved.drafts[12];delete saved.drafts[12]}
 if(saved.level===12)saved.level=free
}
let done=new Set(saved.done||[]),drafts=saved.drafts||{},muted=!!saved.muted,level,parts,wires,state,selected,start,historyStack=[],won=false
const copy=obj=>JSON.parse(JSON.stringify(obj))
function save(){
 drafts[level]={parts,wires}
 try{localStorage.setItem(key,JSON.stringify({version:2,level,muted,done:[...done],drafts}))}catch{}
}
function checkpoint(){
 historyStack.push(copy({parts,wires,selected}))
 if(historyStack.length>80)historyStack.shift()
}
function enter(i,fresh=false){
 level=i
 const m=missions[i]
 if(!fresh&&drafts[i]){
  ;({parts,wires}=copy(drafts[i]))
 }else{
  parts=Array.from({length:6},(_,j)=>make(m[3][j]))
  if(i===0)parts[1].on=true
  wires=copy(m[4])
 }
 selected=[2,5,8,9,10,17].includes(i)?1:[15,16].includes(i)?4:null
 start=null;historyStack=[]
 $('title').textContent=m[0]
 $('task').textContent=m[1]
 $('modal').close()
 window.scrollTo(0,0)
 render()
}
let ctx,master,voice
function unlock(){
 if(muted)return
 try{
  if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
   voice=ctx.createOscillator();voice.connect(master);voice.start()
  }
  if(ctx.state==='suspended')ctx.resume().then(message).catch(()=>{})
  sound()
 }catch{}
}
function sound(){
 if(!voice||!state)return
 const t=ctx.currentTime
 if(state.run){
  voice.type=state.wave
  voice.frequency.setTargetAtTime(state.hz,t,.012)
 }
 const level=muted||document.hidden?0:state.volume/100
 master.gain.setTargetAtTime(level*(state.wave==='square'?.035:.075),t,.018)
}
document.addEventListener('pointerdown',unlock,{capture:true})
document.addEventListener('keydown',unlock)
document.addEventListener('visibilitychange',sound)
window.addEventListener('pagehide',()=>{if(master)master.gain.value=0})
window.addEventListener('pageshow',sound)
function labels(p){
 if(p.t==='gate')return ['A','B','Y','G']
 if(p.t==='npn')return ['B','C','E']
 if(p.t==='osc')return ['+','−','∿','⏚']
 return p.t==='bat'?['+','−']:['','']
}
function caption(p,i){
 const l=state.loads[i]
 if(p.t==='fixed')return '<b>'+ohms(p.r)+'</b>'
 if(p.t==='cap')return '<b>'+farad(p.uf)+'</b>'
 if(p.t==='ind')return '<b>'+henry(p.mh)+'</b>'
 if(p.t==='gate')return '<b>'+Number(l.bits[0])+(p.kind==='NOT'?'':' '+Number(l.bits[1]))+' → '+Number(l.on)+'</b>'
 if(p.t==='npn')return '<b>'+(l.on?'ON':'OFF')+'</b>'
 return {bat:'전지 <b>5 V</b>',lamp:'전구 <b>'+state.loads[i].light+'%</b>',sw:'<b>'+(p.on?'ON':'OFF')+'</b>',spk:'음량 <b>'+state.loads[i].volume+'%</b>',res:'<b>'+p.r+' Ω</b>',osc:'<b>'+(state.run?Math.round(state.hz)+' Hz':'발진기')+'</b>'}[p.t]
}
function render(sliding=false){
 state=circuit(parts,wires)
 won=level!==free&&!state.overload&&!state.unstable&&missions[level][5](state)
 if(won)done.add(level)
 save();sound()
 $('tag').innerHTML=level===free?'SANDBOX':'MISSION '+fmt(level+1)+' <span>'+missions.slice(0,free).map((_,i)=>'<i class="'+(i===level?'here':done.has(i)?'done':'')+'"></i>').join('')+'</span>'
 $('levels').innerHTML=icon('list',17)+'미션 <b>'+done.size+'/'+free+'</b>'
 $('next').hidden=!won
 $('next').textContent=level===free-1?'자유 실험 →':'다음 미션 →'
 $('hint').hidden=won
 $('audio').innerHTML=icon(muted?'mute':'audio')
 $('audio').title=muted?'소리 켜기':'소리 끄기'
 $('audio').setAttribute('aria-label',$('audio').title)
 $('count').textContent=parts.filter(Boolean).length+' / '+parts.length
 board.classList.toggle('extended',parts.length>6)
 $('expand').textContent=parts.length===6?'+3칸':'−3칸'
 $('expand').disabled=parts.slice(6).some(Boolean)
 $('undo').disabled=!historyStack.length&&start===null
 $('slots').innerHTML=parts.map((p,i)=>{
  const l=state.loads[i]
  return '<button data-slot="'+i+'" aria-label="'+(p?names[p.t]:'빈자리')+' '+(i+1)+'" class="slot '+(p?'':'empty ')+(selected===i?'chosen ':'')+(l.light?'lit powered':'')+'" style="--bright:'+l.light/100+'">'+(p?art(p,l,state.run)+'<span class="caption">'+caption(p,i)+'</span>':icon('plus'))+'</button>'
 }).join('')
 $('parts').innerHTML=Object.keys(names).map(t=>{
  const max=['bat','osc'].includes(t)?1:['lamp','spk'].includes(t)?2:9
  return '<button data-part="'+t+'" '+(parts.filter(p=>p?.t===t).length>=max||parts.every(Boolean)?'disabled':'')+'>'+art(make(t))+names[t]+'</button>'
 }).join('')
 drawWires()
 outputs()
 if(!sliding)controls()
 if($('reading'))$('reading').textContent=[state.hz?Math.round(state.hz)+' Hz':'',state.lamps.length?'밝기 '+state.lamps.join(' · ')+'%':'',parts.some(p=>p?.t==='spk')?'음량 '+state.volume+'%':''].filter(Boolean).join('  /  ')
 message()
}
function status(msg,mode=''){
 $('status').className=mode
 $('status').innerHTML=icon(mode==='ok'?'check':mode==='bad'?'help':'wire',18)+msg
}
function message(){
 if(start!==null)return status('연결할 다른 단자를 누르세요. 같은 단자를 누르면 취소돼요.')
 if(state.unstable)return status('출력이 안정되지 않아요. 출력과 입력이 되먹임으로 연결됐는지 확인하세요.','bad')
 if(state.overload)return status('단락으로 전원이 차단됐어요. 연결을 되돌리거나 저항을 넣으세요.','bad')
 if(won)return status(level===free-1&&done.size===free?'18개 미션을 모두 해결했어요!':'미션 성공! '+['전류가 흐르는 길이 완성됐어요.','스위치를 닫아 전류가 흘러요.','저항이 커질수록 전구는 어두워져요.','전압이 반이면 전력은 ¼이 돼요.','병렬인 두 전구에 같은 전압이 걸려요.','440 Hz는 초당 440번 진동해요.','교류 신호가 소리로 바뀌었어요.','저항으로 신호의 크기를 줄였어요.','축전기 용량이 커지면 주파수가 낮아져요.','440 Hz보다 한 옥타브 높은 소리예요.','빛과 소리를 동시에 만들었어요.','세 가지 목표를 모두 맞췄어요.','10 × 10 = 100 Ω이에요.','커패시터는 높은 주파수를 더 잘 통과시켜요.','인덕터는 낮은 주파수를 더 잘 통과시켜요.','베이스 신호로 전구를 켰어요.','입력이 다를 때만 출력이 1이에요.','코일과 커패시터의 리액턴스가 상쇄됐어요.'][level],'ok')
 if(level===12&&!parts.some(p=>p?.t==='fixed'))return status('부품함의 고정 저항을 눌러 세 색띠를 고르세요.')
 if(state.reversed)return status('발진기 전원 극성이 반대예요. 왼쪽 +와 − 연결을 바꿔 보세요.','bad')
 if(level===0&&!parts[1]?.on&&parts[1]?.t==='sw')return status('빨간 스위치를 눌러 켜세요.')
 if(level===9&&wires.some(w=>w.includes(6)&&w.includes(8)))return status('전선을 빼려면 연결된 두 단자를 다시 누르세요.')
 if(level===0&&tutorial())return status('파란 단자 두 개를 누르거나 한쪽에서 다른 쪽으로 드래그하세요.')
 if(selected!==null&&!parts[selected])return status('부품함에서 이 자리에 넣을 부품을 선택하세요.')
 if(state.volume&&muted)return status('음소거 중이에요. 상단 스피커 버튼으로 소리를 켜세요.')
 if(state.volume&&(!voice||ctx.state!=='running'))return status('화면을 눌러 소리를 시작하세요.')
 if(state.osc>=0&&!state.run)return status('발진기 왼쪽 +, − 단자에 전지를 연결하세요.')
 if(parts.some((p,i)=>p?.t==='spk'&&state.loads[i].d&&!state.volume))return status('직류에서는 지속음이 나지 않아요. 발진기 출력을 이용하세요.')
 status(level===1&&!parts.some(p=>p?.t==='sw')?'아래 부품함에서 스위치를 누르세요.':state.run?'발진기를 눌러 주파수와 파형을 조절하세요.':'단자끼리 눌러 연결하고, 전선을 누르면 제거할 수 있어요.')
}
function tutorial(){return level===0&&parts[0]?.t==='bat'&&parts[2]?.t==='lamp'&&wires.length===2&&!state.brightness}


let coords={}
const board=$('board'),cables=$('cables')
function drawWires(){
 const box=board.getBoundingClientRect(),W=box.width,H=box.height
 const red='#ff6e61',blue='#69baff',mint='#55e7be',gray='#d6e1eb'
 coords={}
 let pins=''
 parts.forEach((p,i)=>{
  if(!p)return
  const b=$('slots').children[i].getBoundingClientRect()
  labels(p).forEach((label,j)=>{
   const id=i*4+j
   const inline=['res','fixed','cap','ind','sw'].includes(p.t)
   const right=p.t==='bat'||j>=2||inline&&j===1||p.t==='npn'&&j===1
   const x=(right?b.right:b.left)-box.left,y=b.top-box.top+b.height*(p.t==='npn'?[.5,.272,.728][j]:!inline&&j%2?.728:.272)
   const color=p.t==='npn'?['#ffcb5c',mint,blue][j]:p.t==='gate'?['#ffcb5c','#ffcb5c',mint,blue][j]:p.t==='bat'||p.t==='osc'&&j<2?(j?blue:red):p.t==='spk'||j>=2?mint:inline?gray:j?blue:red
   coords[id]={x,y,side:right?1:-1,color,i}
   const used=wires.some(w=>w.includes(id))
   const guide=tutorial()&&(id===1||id===9)
   pins+='<button aria-label="'+names[p.t]+(i+1)+' 단자 '+(label||j+1)+'" data-pin="'+id+'" class="pin '+(used?'connected ':'')+(start===id?'start ':'')+(guide?'guide':'')+'" style="left:'+x+'px;top:'+y+'px;--pin:'+color+'"><em>'+label+'</em></button>'
  })
 })
 $('pins').innerHTML=pins
 function line(a,b){
  const u=coords[a],v=coords[b],{x,y}=u
  const dx=v.x-x,dy=v.y-y
  if(Math.abs(u.i%3-v.i%3)===1&&u.side*dx>0&&v.side*dx<0&&Math.floor(u.i/3)===Math.floor(v.i/3))
   return 'M'+x+' '+y+' C'+[x+dx*.4,y+11,v.x-dx*.4,v.y+11,v.x,v.y].join(' ')
  const step=Math.min(35,W*.048)*(a%2&&b%2?.61:1)
  const X=x+u.side*step,Y=v.x+v.side*step
  const rows=parts.length/3,top=Math.floor(Math.min(u.i,v.i)/3),bottom=Math.floor(Math.max(u.i,v.i)/3)
  const row=top===bottom&&Math.max(y,v.y)<(top+.5)*H/rows?top:top+1
  const lane=row===0?H*.07/rows:row===rows?H*(1-.07/rows):H*(row+(a%2&&b%2?.056:-.06))/rows
  const points=[[x,y],[X,y],[X,lane],[Y,lane],[Y,v.y],[v.x,v.y]]
  let d='M'+x+' '+y
  for(let k=1;k<5;k++){
   const q=points[k]
   const bend=p=>q.map((n,j)=>n+Math.sign(p[j]-n)*Math.min(15,Math.abs(p[j]-n)*.49))
   d+=' L'+bend(points[k-1]).join(' ')+' Q'+q.join(' ')+' '+bend(points[k+1]).join(' ')
  }
  return d+' L'+v.x+' '+v.y
 }
 const size=W<490?4.5:7
 cables.innerHTML=wires.map(([a,b],k)=>{
  const color=[mint,blue,red,gray].find(color=>coords[a].color===color||coords[b].color===color)
  const d=line(a,b)
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#04090dcc" stroke-width="${size+4}" transform="translate(0 2)"/><path d="${d}" stroke="${color}" stroke-width="${size}"/><path d="${d}" stroke="#ffffff66" stroke-width="1.4" transform="translate(0 -1)"/><path class="hit" data-wire="${k}" d="${d}" stroke="transparent" stroke-width="18"/></g>`
 }).join('')+(tutorial()?'<path d="'+line(1,9)+'" stroke="#69baff99" fill="none" stroke-width="3" stroke-dasharray="6 7"/>':'')+'<path id="preview" stroke="#ffca59" stroke-width="4" stroke-dasharray="7 4" fill="none"/>'
}
function togglePin(id){
 if(start===id)start=null
 else if(start===null)start=id
 else{
  const a=start
  start=null
  const same=wires.findIndex(w=>w.includes(a)&&w.includes(id))
  checkpoint()
  if(same>=0)wires.splice(same,1)
  else wires.push([a,id])
 }
 render()
}
function add(t,slot,resistance){
 if(slot==null)slot=selected!==null&&!parts[selected]?selected:parts.findIndex(p=>!p)
 if(slot<0||parts[slot])return
 if(t==='fixed'&&!resistance)return resistorPicker(220,r=>add(t,slot,r))
 checkpoint()
 parts[slot]=make(t);start=null;selected=slot
 if(resistance)parts[slot].r=resistance
 render()
}
function selectSlot(i){
 if(parts[i]?.t==='sw'){
  checkpoint()
  parts[i].on=!parts[i].on
 }
 start=null
 selected=selected===i&&parts[i]?.t!=='sw'?null:i
 render()
}
function move(from,to){
 if(to==null||from===to)return
 checkpoint()
 ;[parts[from],parts[to]]=[parts[to],parts[from]]
 wires=wires.map(w=>w.map(id=>Math.floor(id/4)===from?to*4+id%4:Math.floor(id/4)===to?from*4+id%4:id))
 selected=to;start=null
 render()
}
function activate(el){
 const d=el.dataset
 if('pin'in d)togglePin(+d.pin)
 if('slot'in d)selectSlot(+d.slot)
 if('part'in d)add(d.part)
 if('wire'in d){checkpoint();wires.splice(+d.wire,1);start=null;render()}
}
const selector='[data-pin],[data-slot],[data-part],[data-wire]'
// A touch release can also dispatch a compatibility click on the UI
// just opened at that position (e.g. the resistor picker). Consume it once.
let drag,handledAt=-Infinity
document.addEventListener('pointerdown',()=>{handledAt=-Infinity},true)
document.addEventListener('click',e=>{
 if(e.detail>0&&performance.now()-handledAt<650){
  handledAt=-Infinity;e.preventDefault();e.stopImmediatePropagation()
 }
},true)
function slotAt(e){
 const b=board.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>=b.right||e.clientY<b.top||e.clientY>=b.bottom)return null
 return Math.floor(3*(e.clientX-b.left)/b.width)+3*Math.floor((e.clientY-b.top)*parts.length/(3*b.height))
}
function pinAt(e){
 const b=board.getBoundingClientRect()
 let nearest=null,d=27
 for(const [id,c] of Object.entries(coords)){
  const r=Math.hypot(e.clientX-b.left-c.x,e.clientY-b.top-c.y)
  if(r<d){nearest=+id;d=r}
 }
 return nearest
}
document.addEventListener('pointerdown',e=>{
 const el=e.target.closest(selector)
 if(drag||!el||el.disabled||e.button!==0)return
 const {pin,part,slot}=el.dataset
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,el,pin,part,slot}
 el.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const {pin,part,slot,x,y}=drag
 if(!drag.active&&Math.hypot(e.clientX-x,e.clientY-y)<7)return
 if(pin!=null){
  drag.active=true
  const b=board.getBoundingClientRect(),c=coords[pin],to=pinAt(e)
  $('preview').setAttribute('d','M'+c.x+' '+c.y+' L'+(e.clientX-b.left)+' '+(e.clientY-b.top))
  for(const n of $('pins').children)n.classList.toggle('target',+n.dataset.pin===to)
 }else if(part||parts[slot]){
  if(!drag.active){
   drag.active=true
   drag.ghost=document.createElement('div');drag.ghost.className='ghost'
   drag.ghost.innerHTML=art(part?make(part):parts[slot]);document.body.append(drag.ghost)
  }
  Object.assign(drag.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'})
  const to=slotAt(e)
  for(const n of $('slots').children)n.classList.toggle('drop',+n.dataset.slot===to)
 }
})
function endDrag(e){
 if(!drag||drag.id!==e.pointerId)return
 const {pin,part,slot,el,active,ghost}=drag
 drag=null
 ghost?.remove()
 for(const n of $('slots').children)n.classList.remove('drop')
 if(e.type==='pointercancel'){drawWires();return}
 handledAt=performance.now()
 if(!active){activate(el);return}
 if(pin!=null){
  const to=pinAt(e)
  start=+pin
  if(to!==null)togglePin(to)
  else render()
 }else if(part){
  const to=slotAt(e)
  if(to!==null&&!parts[to])add(part,to)
  else status('빈자리에 부품을 놓으세요.')
 }else move(+slot,slotAt(e))
}
document.addEventListener('pointerup',endDrag)
document.addEventListener('pointercancel',endDrag)
document.addEventListener('click',e=>{
 const el=e.target.closest(selector)
 if(el&&e.detail===0&&!el.disabled)activate(el)
})
$('expand').onclick=()=>{
 checkpoint()
 if(parts.length===6)parts.push(null,null,null)
 else{parts.length=6;if(selected>=6)selected=null}
 start=null;render()
}
$('remove').onclick=()=>{
 checkpoint()
 parts[selected]=null
 wires=wires.filter(w=>w.every(n=>Math.floor(n/4)!==selected))
 selected=null;start=null;render()
}
$('undo').onclick=()=>{
 if(start!==null)start=null
 else if(historyStack.length)({parts,wires,selected}=historyStack.pop())
 render()
}
$('reset').onclick=()=>{const old=copy({parts,wires,selected});enter(level,true);historyStack.push(old);$('undo').disabled=false}
$('next').onclick=()=>enter(level+1)
$('audio').onclick=()=>{muted=!muted;unlock();render()}


function controls(){
 const p=parts[selected],wrap=$('controls')
 $('remove').hidden=!p
 if(!p){
  wrap.innerHTML=selected===null?'<strong>부품을 눌러 보세요</strong><p>부품의 작동 원리와 측정값을 확인하고 저항이나 파형을 바꿀 수 있어요.</p>':'부품함에서 원하는 부품을 누르면 선택한 자리에 놓여요.'
  return
 }
 const l=state.loads[selected],o=p.t==='osc'
 if(['fixed','cap','ind','npn','gate'].includes(p.t))return kitControls(p,l,wrap)
 const text={bat:'5 V 직류 전원이에요. 빨간 +에서 출발해 부품을 거쳐 파란 −로 돌아오도록 이으세요.',sw:'몸체를 눌러 켜거나 끄세요. ON일 때 두 단자 사이에 전류가 흘러요.',spk:'발진기 출력에 연결하세요. 교류 신호의 크기로 음량이 정해져요. 직류만으로는 지속음이 나지 않아요.',lamp:'100 Ω 전구예요. 양쪽 단자 사이의 전압이 높을수록 밝아져요.'}
 let html='<div class="partLine"><strong>'+names[p.t]+'</strong><b id="value">'+(o?(p.r/1000).toFixed(2)+' kΩ':p.t==='res'?p.r+' Ω':p.t==='sw'?p.on?'ON':'OFF':l.v.toFixed(2)+' V')+'</b></div>'
 if(o||p.t==='res'){
  const min=o?2000:0,max=o?12000:400,step=o?10:1
  html+='<div class="controlRow"><button id="less" aria-label="저항 감소">−</button><input type="range" aria-label="저항" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p.r+'"><button id="more" aria-label="저항 증가">+</button></div>'
  if(o){
   const group=(key,choices)=>'<div class="controlRow">'+choices.map(x=>'<button class="'+(p[key]===x?'active':'')+'" data-opt="'+key+'" data-val="'+x+'">'+(waveNames[x]||x)+'</button>').join('')+'</div>'
   html+='축전기 용량 (nF)'+group('c',[22,47,100,220])+'파형'+group('wave',Object.keys(waveNames))+'<p class="muted">주파수 f = 1 / (2πRC)</p>'
  }else html+='<p>저항을 높이면 같은 경로에 흐르는 전류가 줄어들어요. 0 Ω은 전선처럼 동작해요.</p>'
  wrap.innerHTML=html+'<div id="reading"></div>'
  const slider=wrap.querySelector('input')
  let editing=false
  slider.oninput=()=>{
   if(!editing){checkpoint();editing=true}
   p.r=+slider.value
   $('value').textContent=o?(p.r/1000).toFixed(2)+' kΩ':p.r+' Ω'
   render(true)
  }
  slider.onchange=()=>editing=false
  for(const sign of [-1,1])$(sign<0?'less':'more').onclick=()=>{
   checkpoint();p.r=Math.min(max,Math.max(min,p.r+sign*step));render()
  }
  wrap.querySelectorAll('[data-opt]').forEach(btn=>btn.onclick=()=>{
   checkpoint();const {opt,val}=btn.dataset;p[opt]=opt==='c'?+val:val;render()
  })
 }else wrap.innerHTML=html+'<p>'+text[p.t]+'</p>'
}
function outputs(){
 const s=state
 const value=s.lamps.length?s.lamps.join(' · ')+'%':'0%'
 const meter=(k,n,v)=>'<div class="meter">'+icon(k,17)+n+'<b>'+v+'</b></div>'
 $('meters').innerHTML=meter('bulb','전구 밝기',value)+meter('audio','음량',s.volume+'%')+meter('scope','주파수',s.hz?Math.round(s.hz)+' Hz':'0 Hz')
 const cv=$('scope'),g=cv.getContext('2d'),w=cv.clientWidth,h=cv.clientHeight
 cv.width=w*2;cv.height=h*2;g.scale(2,2)
 g.strokeStyle='#70dcb526';g.lineWidth=1;g.beginPath()
 for(let i=1;i<10;i++){g.moveTo(w*i/10,0);g.lineTo(w*i/10,h)}
 for(let i=1;i<6;i++){g.moveTo(0,h*i/6);g.lineTo(w,h*i/6)}
 g.stroke()
 const v=Math.max(0,...s.loads.map((l,i)=>parts[i]?.t==='lamp'?Math.abs(l.d):0))
 const span=s.hz>1500?.002:s.hz>700?.005:s.hz>200?.01:.025
 const hasSpk=parts.some(p=>p?.t==='spk')
 const amplitude=hasSpk?s.volume/100:1
 $('readout').textContent=s.run?(hasSpk?'스피커 · ':'발진기 · ')+waveNames[s.wave]:'전구 DC  '+v.toFixed(2)+' V'
 $('scale').textContent=s.run?(s.volume?Math.round(s.phase*180/Math.PI)+'°  ·  ':'')+(span*1000)+' ms':'DC'
 g.beginPath()
 for(let i=0;i<=2*w;i++){
  const x=i/2,phase=x/w*s.hz*span*2*Math.PI
  const y=Math.sin(phase+s.phase)
  const signal=s.wave==='sine'?y:s.wave==='triangle'?Math.asin(y)*2/Math.PI:Math.sign(y)
  const f=s.run?signal*amplitude:v/5
  g.lineTo(x,h/2-h*.273*f)
 }
 g.strokeStyle='#68fbc3';g.shadowColor='#58fdbc';g.shadowBlur=9;g.lineWidth=2;g.stroke()
}
function modal(title,html){
 $('modalTitle').textContent=title;$('content').innerHTML=html;$('modal').showModal();$('modal').scrollTop=0
}
$('close').onclick=()=>$('modal').close()
$('modal').onclick=e=>{if(e.target===$('modal'))$('modal').close()}
$('levels').onclick=()=>{
 modal('미션 선택 · '+done.size+' / '+free,missions.map((m,i)=>'<button class="'+(i===level?'current':'')+'" data-level="'+i+'"><b>'+(i===free?'∞':fmt(i+1))+'</b> '+m[0]+'<span>'+(done.has(i)?'✓ 완료':i===level?'진행 중':'')+'</span></button>').join(''))
 $('content').querySelectorAll('button').forEach(b=>b.onclick=()=>enter(+b.dataset.level))
}
$('hint').onclick=()=>modal('힌트 · '+missions[level][0],'<p>'+missions[level][2]+'</p>')
$('help').onclick=()=>modal('회로공방 이용법',`<p><b>부품 놓기</b>　빈자리를 누른 뒤 부품을 고르거나 부품을 끌어 놓으세요. 배치한 부품을 끌면 전선도 따라와요. 작업대의 +3칸으로 최대 9칸까지 늘릴 수 있어요. 전지와 발진기는 각 1개, 전구와 스피커는 각 2개까지 놓을 수 있어요.</p>
<p><b>배선</b>　단자 두 개를 차례로 누르거나 드래그하세요. 한 단자에 여러 전선을 이을 수 있어요. 전선을 누르거나 연결된 두 단자를 다시 누르면 지워져요. 전원 양쪽을 바로 이으면 보호 장치가 작동해요.</p>
<p><b>값 조절</b>　부품을 누르면 설정이 열려요. 스위치는 누를 때마다 상태가 바뀌어요. 작은 변화는 −와 +로 맞추세요.</p>
<p><b>소리</b>　발진기 왼쪽에 전지를, 오른쪽에 스피커를 연결하세요. 신호 모니터는 스피커가 있으면 스피커 신호를, 없으면 발진기 출력을 표시해요. 상단 음소거는 미션 판정에 영향을 주지 않아요.</p>
<p><b>진행</b>　미션 메뉴에서 아무 단계나 선택할 수 있어요. 각 회로와 완료 기록은 이 브라우저에 저장돼요.</p>
<p><b>색띠와 필터</b>　고정 저항의 첫 두 색은 숫자, 세 번째는 배수, 금색은 ±5%예요. 계산에는 표시된 공칭값을 사용해요. 커패시터와 인덕터는 발진기와 스피커 사이에 넣고 주파수를 바꿔 보세요.</p>
<p><b>제어</b>　NPN은 B 입력으로 C와 E 사이를 여닫아요. 논리 회로는 Y와 G 사이에 전구를 연결하고 A, B를 바꿔 보세요. 배선된 입력은 2.5 V를 넘으면 1이에요.</p>
<p class="muted">게임용 간이 모델이에요. 직류 정상 상태와 교류 기본파를 계산하며, 충전 과정과 고조파는 생략해요. 트랜지스터와 논리 게이트는 직류로 제어해요. 전구와 스피커는 100 Ω 부하, 밝기는 정격 전력 대비 비율, 음량은 교류 전압의 비율로 계산해요. 실제 부품의 열·손상·주파수 응답은 모사하지 않아요.</p>`)
for(const [id,k,label] of [['back','back',''],['help','help',''],['undo','undo','되돌리기'],['reset','reset','초기화'],['hint','bulb','힌트'],['remove','del','제거']])$(id).innerHTML=icon(k,label?16:20)+label
for(const [id,k] of [['benchTitle','board'],['outTitle','scope'],['editTitle','tune']])$(id).insertAdjacentHTML('afterbegin',icon(k,18))
enter(missions[saved.level]?saved.level:0)
new ResizeObserver(()=>{drawWires();outputs()}).observe(board)


