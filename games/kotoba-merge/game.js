const $=id=>document.getElementById(id)
const key='noleunja-kotoba-1'
let saved={}
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
let best=saved.best||{},audioOn=saved.audio!==false,index=0,level,tiles,done,selected=-1,hints,mistakes,finished=false,drag,ctx
const pad=n=>String(n).padStart(2,'0')
const star=on=>'<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path fill="'+(on?'#ffce42':'#ded9c9')+'" stroke="#232b48" stroke-width="1.6" stroke-linejoin="round" d="M12 1.8l3.3 6.5 7.1 1-5.1 5 1.2 7.3-6.5-3.4-6.5 3.4 1.2-7.3-5.1-5 7.1-1Z"/><path d="M10 10l2-4" stroke="white" stroke-width="1.8"/></svg>'
const rating=n=>'<span aria-label="별 '+n+'개">'+[1,2,3].map(x=>star(n>=x)).join('')+'</span>'
const stars=()=>Math.max(1,3-hints-Math.floor(mistakes/3))
function save(){
 try{localStorage.setItem(key,JSON.stringify({best,audio:audioOn,index,run:finished?null:{tiles,done,hints,mistakes}}))}catch{}
}
function sound(){
 $('sound').setAttribute('aria-pressed',audioOn)
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9h4l6-5v16l-6-5H2z" fill="currentColor"/>'+(audioOn?'<path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>':'<path d="m16 9 6 6m0-6-6 6"/>')+'</svg>'
}
function beep(hz,d=.1){
 if(!audioOn)return
 try{
  ctx??=new (window.AudioContext||window.webkitAudioContext)()
  if(ctx.state==='suspended')ctx.resume()
  const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
  osc.type='triangle';osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(hz*1.38,t+d)
  gain.gain.setValueAtTime(.12,t);gain.gain.exponentialRampToValueAtTime(.001,t+d)
  osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+d)
 }catch{}
}
function shuffle(arr){
 for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
 return arr
}
// Allocate every merged piece to a disjoint substring. Spare tiles are single
// characters absent from the target, so they can never consume a needed letter.
function allocate(board,open){
 const used=new Set(),path=[]
 function walk(w,p){
  if(w===open.length)return board.every((t,i)=>!t||t.length===1||used.has(i))
  if(p===open[w].length)return walk(w+1,0)
  for(let i=0;i<board.length;i++){
   const t=board[i]
   if(!t||used.has(i)||!open[w].startsWith(t,p))continue
   used.add(i);path.push(i)
   if(walk(w,p+t.length))return true
   path.pop();used.delete(i)
  }
  return false
 }
 return walk(0,0)?path:null
}
function combine(board,filled,a,b,words){
 if(a===b||!board[a]||!board[b])return null
 for(const t of [board[a]+board[b],board[b]+board[a]]){
  const slot=words.findIndex((w,i)=>!filled[i]&&w===t)
  if(slot<0&&!words.some((w,i)=>!filled[i]&&(w.startsWith(t)||(['ます','です','ました','まし','ファ','フェ','ニュ','アイス','ッド','ます','しょ'].includes(t)&&w.includes(t)))))continue
  const pieces=board.slice(),next=filled.slice()
  pieces[a]=null;pieces[b]=slot<0?t:null
  if(slot>=0)next[slot]=true
  if(allocate(pieces,words.filter((w,i)=>!next[i])))return {pieces,next,slot,t}
 }
 return null
}
function initial(n){
 const letters=[...levels[n].words.join('')]
 if(!n)return [...'私パべンは食ますを']
 if(letters.length>9||n>=7){
  for(const c of shuffle([...'のめるもなネ私食見猫']))if(letters.length<12&&!letters.includes(c))letters.push(c)
 }
 return shuffle(letters)
}
function start(n,run){
 $('modal').close()
 index=n;level=levels[index];tiles=run?.tiles||initial(n);done=run?.done||level.words.map(()=>false)
 hints=run?.hints||0;mistakes=run?.mistakes||0;finished=false;selected=-1
 $('stage').textContent='스테이지 '+pad(index+1)
 $('goal').textContent=level.ko
 $('board').classList.toggle('wide',tiles.length>9)
 $('board').style.setProperty('--cols',tiles.length>9?4:3)
 render();save()
}
function message(msg,warn=false){
 $('status').textContent=msg
 $('status').className=warn?'warn':''
}
function idle(){
 message(index===0&&!done.some(Boolean)?'두 타일을 누르거나 끌어서 합치세요':tiles.filter(Boolean).join('').length>level.words.filter((_,i)=>!done[i]).join('').length?'문장에 필요한 글자만 합치세요':'같은 어절의 타일을 합치세요')
}
const kind=t=>/^[ァ-ヿ]/u.test(t)?'kata':/^[ぁ-ゟ]/u.test(t)?'hira':'kanji'
const tileAt=i=>$('board').querySelector('[data-id="'+i+'"]')
function render(){
 $('stars').innerHTML=rating(stars())
 $('slots').innerHTML=level.words.map((w,i)=>'<span style="flex-grow:'+Math.max(2.4,w.length)+'" class="slot '+(done[i]?'done ':'')+(w.length>3?'long':'')+'">'+(done[i]?w:'•'.repeat(w.length))+'</span>').join('')
 $('board').innerHTML=tiles.map((t,i)=>'<div class="place">'+(!t?'':'<button data-id="'+i+'" class="tile '+kind(t)+' '+(['','','two multi','three multi','four multi'][t.length]||'')+'">'+t+'<small>'+label(t,level.words)+'</small></button>')+'</div>').join('')
 idle()
}
function clearMarks(){
 $('board').querySelectorAll('.chosen,.guide,.shake').forEach(el=>el.classList.remove('chosen','guide','shake'))
 selected=-1
}
function choose(i){
 if(finished||!tiles[i])return
 let first=selected
 clearMarks()
 if(first===i){idle();return}
 if(first===-1){
  selected=i;tileAt(i).classList.add('chosen')
  message('「'+tiles[i]+'」와 합칠 타일을 고르세요')
  beep(420);return
 }
 merge(first,i)
}
function merge(a,b){
 clearMarks()
 const m=combine(tiles,done,a,b,level.words)
 if(!m){
  mistakes++;beep(145,.16)
  for(let i of [a,b])tileAt(i).classList.add('shake')
  message('이번에는 다른 조합을 시도해 보세요',true)
  $('stars').innerHTML=rating(stars());save();return
 }
 tiles=m.pieces;done=m.next
 beep(m.slot<0?610:880,.17);render()
 const target=m.slot<0?tileAt(b):$('slots').children[m.slot]
 target.classList.add('pop')
 if(m.slot>=0)message(m.t+'  ·  '+reading(m.t)+'  완성!')
 else message('「'+m.t+'」에 글자를 더 붙이세요')
 if(done.every(Boolean)){
  finished=true;best[index]=Math.max(best[index]||0,stars())
  message('문장 완성!')
  setTimeout(()=>{if(finished&&!$('modal').open)result()},420)
 }
 save()
}
function hint(){
 clearMarks()
 const path=allocate(tiles,level.words.filter((w,i)=>!done[i]))
 const [a,b]=path
 for(const i of [a,b])tileAt(i).classList.add('guide')
 hints++;$('stars').innerHTML=rating(stars());beep(550)
 message(tiles[a]+' + '+tiles[b]+'  =  '+tiles[a]+tiles[b]);save()
}
function tidyDrag(){
 drag?.ghost?.remove()
 $('board').querySelector('.over')?.classList.remove('over')
 drag=null
}
$('board').addEventListener('pointerdown',e=>{
 const el=e.target.closest('.tile')
 if(!el||!e.isPrimary||e.button!==0||finished)return
 const rect=el.getBoundingClientRect()
 drag={id:e.pointerId,i:+el.dataset.id,x:e.clientX,y:e.clientY,el,rect}
 el.setPointerCapture(e.pointerId)
})
const under=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('#board .tile')
$('board').addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return
 if(!drag.ghost){
  clearMarks()
  drag.ghost=drag.el.cloneNode(true)
  drag.ghost.classList.add('ghost')
  drag.ghost.style.width=drag.rect.width+'px';drag.ghost.style.height=drag.rect.height+'px'
  document.body.append(drag.ghost)
 }
 drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'
 $('board').querySelector('.over')?.classList.remove('over')
 const dest=under(e)
 if(dest&&dest!==drag.el)dest.classList.add('over')
})
$('board').addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const {ghost,i,el}=drag,dest=under(e)
 tidyDrag()
 if(ghost){if(dest&&dest!==el)merge(i,+dest.dataset.id);else idle()}
 else if(dest===el)choose(i)
})
$('board').addEventListener('pointercancel',tidyDrag)
$('board').addEventListener('click',e=>{
 const el=e.target.closest('.tile')
 if(e.detail===0&&el){
  choose(+el.dataset.id)
  if(!el.isConnected)$('board').querySelector('button')?.focus()
 }
})
function modal(title,html,close=true){
 $('inner').innerHTML='<div class="line"><h2 id="modalTitle">'+title+'</h2>'+(close?'<button class="square" id="close" aria-label="닫기">×</button>':'')+'</div>'+html
 if(close)$('close').onclick=()=>$('modal').close()
 if(!$('modal').open)$('modal').showModal()
}
function route(){
 const total=Object.values(best).reduce((s,n)=>s+n,0)
 modal('스테이지  ·  ★ '+total+' / '+levels.length*3,'<div id="route">'+levels.map((_,n)=>'<button data-n="'+n+'" class="'+(n===index?'here':'')+'" '+(n&&!best[n-1]?'disabled':'')+'>'+pad(n+1)+rating(best[n]||0)+'</button>').join('')+'</div><a href="/details/kotoba-merge/">노른자 플레이로 돌아가기</a>',!finished)
 $('route').onclick=e=>{
  const b=e.target.closest('button')
  if(b&&!b.disabled){
   const n=+b.dataset.n
   if(n===index&&!finished)$('modal').close()
   else start(n)
  }
 }
}
function result(){
 const last=index===levels.length-1
 modal(last?'전 구간 여행 완료!':'스테이지 '+pad(index+1)+' 완성!', '<div class="reward"><img alt="" src="cat.svg">'+rating(stars())+'</div><h3 id="result" lang="ja">'+level.words.join('')+'。</h3><p lang="ja">'+level.words.map(reading).join(' ')+'</p><p>'+level.ko+'</p><p class="note">'+level.note+'</p><div class="controls"><button id="again">다시 풀기</button><button class="primary" id="next">'+(last?'스테이지 목록':'다음 스테이지')+'</button></div>',false)
 $('next').onclick=()=>last?route():start(index+1)
 $('again').onclick=()=>start(index)
 $('next').focus()
}
$('modal').addEventListener('cancel',e=>{if(finished){e.preventDefault();result()}})
$('map').onclick=route
$('help').onclick=()=>{
 modal('게임 방법','<p class="tip">한국어 문장을 보고 같은 어절에 들어갈 타일 두 개를 차례로 누르거나 포개세요. 선택 순서는 자유예요.</p><div class="examples" lang="ja"><b class="kanji">私</b> + <b class="hira">は</b> = <b class="kanji">私は</b></div><p class="tip">단어의 첫 글자부터 이으세요. 예를 들어 パ와 ン을 합쳐 パン을 만든 뒤 を를 붙이면 빈칸이 채워져요. 점은 필요한 글자 수예요.</p><p class="tip">로마자는 발음 힌트예요. 일부 한자는 합쳐야 발음이 보여요. 뒤로 갈수록 쓰지 않는 타일도 나와요.</p><p class="tip">힌트 1회 또는 실수 3회마다 별 하나가 줄어요. 완성하면 최소 한 개를 얻고, 최고 기록이 이 브라우저에 남아요.</p><div class="controls"><button class="primary" id="okay">알겠어요</button></div>')
 $('okay').onclick=()=>$('modal').close()
}
$('sound').onclick=()=>{audioOn=!audioOn;sound();beep(650);save()}
$('hint').onclick=()=>{if(!finished&&!$('board').querySelector('.guide'))hint()}
$('mix').onclick=()=>{
 if(finished)return
 clearMarks();const old=tiles.join('|')
 do shuffle(tiles);while(old===tiles.join('|'))
 render();beep(340);save()
}
$('reset').onclick=()=>{
 if(finished)return
 modal('처음부터 다시 풀까요?','<p>현재 문장의 타일과 별이 초기화돼요.</p><div class="controls"><button id="cancel">취소</button><button class="primary" id="replay">다시 풀기</button></div>')
 $('cancel').onclick=()=>$('modal').close()
 $('replay').onclick=()=>start(index)
}
for(let i=0;i<18;i++){
 const el=document.createElement('i')
 el.style.cssText='left:'+Math.random()*100+'%;animation-duration:'+(9+Math.random()*11)+'s;animation-delay:-'+Math.random()*20+'s'
 $('petals').append(el)
}
sound()
const resume=Number.isInteger(saved.index)&&levels[saved.index]?saved.index:0
start(saved.run?resume:Math.min(resume+(best[resume]?1:0),levels.length-1),saved.run)
