const $=id=>document.getElementById(id)
const board=$('leaderboard'),form=$('publish'),input=$('pilot'),submit=$('submitScore')
const number=new Intl.NumberFormat('ko-KR')
let key,round,requestNo=0
try{ key=localStorage.getItem('dustPlayer') }catch{}
if(!/^[a-f0-9]{64}$/.test(key)){
 key=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
 try{localStorage.setItem('dustPlayer',key)}catch{}
}
const onPlay=location.origin==='https://play.noleunja.com'
const endpoint=onPlay?'https://dust-raid-outpost-07.rustyhatch5.chatgpt.site/api/ranks':'/api/ranks'
async function api(action,fields={}){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),9000)
 try{
  const res=await fetch(endpoint,{method:'POST',credentials:'omit',headers:{'Content-Type':onPlay?'text/plain':'application/json'},cache:'no-store',signal:ctrl.signal,body:JSON.stringify({key,action,...fields})})
  const data=await res.json()
  if(!res.ok)throw Error(data.error||'unavailable')
  return data
 }finally{clearTimeout(timeout)}
}
export function beginRound(firstStage){
 round={firstStage,ticket:api('begin').then(data=>data.nonce).catch(()=>null),events:[],score:0}
}
export function logBlast(thrown,time){
 round.events.push([-1,Math.round(time*1000),Math.round(thrown*1000)])
}
export function logKill(id,time,chain,blast){
 const event=[id,Math.round(time*1000),chain]
 if(blast)event.push(1)
 round.events.push(event)
}
export function showResult(score){
 form.hidden=score===0
 if(!score)return
 round.score=score
 input.disabled=submit.disabled=false
 try{input.value=localStorage.dustPilot||''}catch{}
 $('publishHint').textContent='닉네임과 점수가 공개돼요. 이 브라우저의 등록 기록 중 최고점만 남아요.'
 submit.textContent='점수 등록'
}
function rankLine(player,rank){
 const row=document.createElement('li')
 row.className='rankLine'+(player.mine?' mine':'')
 for(const label of [rank,player.nickname,player.kills,number.format(player.score)]){
  const cell=document.createElement('span');cell.textContent=label;row.append(cell)
 }
 if(player.mine)row.setAttribute('aria-current','true')
 return row
}
function render(data){
 const {me,rows}=data
 $('rankRows').replaceChildren(...rows.map((row,i)=>rankLine(row,i+1)))
 $('personal').textContent=me?'내 순위  '+number.format(me.rank)+'위   ·   '+me.nickname+'   ·   '+number.format(me.score)+'점':'아직 등록한 기록이 없어요.'
 $('rankMessage').hidden=rows.length>0
 $('rankMessage').textContent=rows.length?'':'첫 기록에 도전하세요!\n게임을 마친 뒤 점수를 등록할 수 있어요.'
}
async function openBoard(data){
 const serial=++requestNo
 if(!board.open)board.showModal()
 $('refreshBoard').disabled=true
 $('rankRows').replaceChildren()
 $('rankMessage').hidden=false
 $('rankMessage').textContent='순위를 불러오는 중…'
 $('personal').textContent='내 순위  —'
 board.querySelector('.scrollRanks').scrollTop=0
 try{
  const boardData=data||await api('list')
  if(serial===requestNo)render(boardData)
 }catch{
  if(serial===requestNo)$('rankMessage').textContent='순위표에 연결하지 못했어요.\n오른쪽 위 새로고침을 눌러 다시 시도하세요.'
 }finally{if(serial===requestNo)$('refreshBoard').disabled=false}
}
for(const id of ['rankHome','rankResult','refreshBoard'])$(id).onclick=()=>openBoard()
$('closeBoard').onclick=()=>board.close()
form.onsubmit=async e=>{
 e.preventDefault()
 if(submit.disabled||form.hidden)return
 const game=round,name=input.value.normalize('NFC').trim(),hint=$('publishHint')
 if(!/^[\p{L}\p{N}_-]{1,10}$/u.test(name)){
  hint.textContent='한글, 영문, 숫자, 밑줄, 붙임표로 1~10자까지 입력하세요.'
  input.focus();return
 }
 input.disabled=submit.disabled=true
 submit.textContent='등록 중'
 hint.textContent='점수를 확인하고 있어요.'
 try{
  const nonce=await game.ticket
  if(!nonce)throw Error('offline')
  const data=await api('save',{nonce,firstStage:game.firstStage,score:game.score,events:game.events,name})
  if(round!==game)return
  if(!data.me||data.me.score<game.score)throw Error('expired')
  try{localStorage.dustPilot=data.me.nickname}catch{}
  hint.textContent=(data.me.score>game.score||data.me.nickname!==name?'기존 최고 기록을 유지했어요.':'등록 완료!')+' 현재 '+number.format(data.me.rank)+'위'
  input.value=data.me.nickname
  submit.textContent='등록 완료'
  if(!form.hidden&&!$('panel').hidden&&!$('overlay').hidden)openBoard(data)
 }catch(err){
  if(round!==game)return
  const reasons={expired:'등록 시간이 지났거나 새 게임이 시작됐어요.',invalid:'게임 기록을 확인하지 못했어요.',offline:'시작할 때 순위 서버에 연결되지 않아 이번 점수는 기기에만 저장돼요.'}
  hint.textContent=reasons[err.message]||'등록하지 못했어요. 연결을 확인하고 다시 시도하세요.'
  const retry=!reasons[err.message]
  input.disabled=submit.disabled=!retry
  submit.textContent=retry?'다시 등록':'등록 불가'
 }
}
