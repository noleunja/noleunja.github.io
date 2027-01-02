'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paths={leaf:'M20 3C19 8 23 21 12 21A8 8 0 014 13C4 4 13 8 20 3ZM3 22L15 11',people:'M15 21v-2a5 5 0 00-5-5H7a5 5 0 00-5 5v2M12 7a4 4 0 11-8 0 4 4 0 018 0M16 4q6 3 0 7M18 14q4 1 4 6',gear:'M4 7h16M4 17h16M9 4v6m6 4v6',help:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M9 9a3 3 0 116 0c0 3-3 2-3 5M12 17v.2',plus:'M5 12h14M12 5v14',minus:'M5 12h14',target:'M20 12a8 8 0 11-16 0 8 8 0 0116 0M12 1v5m0 12v5M1 12h5m12 0h5M12 12v.1',x:'M5 5l14 14M5 19L19 5',arrow:'M4 12h16M13 5l7 7-7 7',lock:'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 14v3',shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3l-3-3m0 6 3-3',check:'M4 12l5 5L20 6'};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const types=['친구','가족','직장','연인','지인','기타'],states=['판단 유보','양호','보통','우려'],directions=['판단 유보','관계 강화','관계 유지','관계 조정','거리 두기'];
const fields=[['관찰된 사실','실제로 어떤 말과 행동이 있었나요?'],['나의 감정','어떤 감정을 느꼈나요?'],['나의 해석','상대의 의도를 어떻게 해석했나요?'],['상대방의 설명','직접 확인한 내용만 적어 주세요.'],['다른 가능성','다른 설명도 가능할까요?'],['나의 대응','나는 어떻게 반응했나요?'],['이후 행동','무엇이 바뀌거나 반복됐나요?'],['평가 근거 및 반대 사례','반복된 행동과 예외를 함께 적어 보세요.'],['다음 행동 및 확인할 사항','다음에 무엇을 해 볼까요?']];
const ratings=[['신뢰성','말과 행동이 일치하나요?'],['존중','서로의 의견과 경계를 존중하나요?'],['상호성','서로 노력하고 배려하나요?'],['정서적 안정감','함께 있을 때 편안한가요?'],['갈등 해결력','문제를 논의하고 조정할 수 있나요?'],['인식의 일치도','서로의 관점을 확인하고 이해하나요?'],['관계 유지 비용','시간과 감정의 부담을 감당할 수 있나요?']];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const opts=(list,n)=>list.map((s,i)=>`<option value="${i}" ${i===n?'selected':''}>${s}</option>`).join('');
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const key='maeum.v1',panel=$('#panel'),body=$('#body');
let db={version:1,people:[]},raw=null,dirty=false,timer,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function notify(s){
 let t=$('#toast');(panel.open?panel:document.body).append(t);t.textContent=s;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,3500)
}
function valid(d){
 const num=(a,n)=>Number.isInteger(a)&&a>=0&&a<n,str=(a,n)=>typeof a==='string'&&a.length<=n;
 const basic=p=>(p.score===null||num(p.score,101))&&num(p.state,4);
 const record=r=>basic(r)&&str(r.date,10)&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&str(r.period,80)&&num(r.direction,5)&&Array.isArray(r.notes)&&r.notes.length===9&&r.notes.every(s=>str(s,3000))&&Array.isArray(r.rates)&&r.rates.length===7&&r.rates.every(n=>num(n,4));
 return d.version===1&&Array.isArray(d.people)&&d.people.length>0&&d.people.length<=101&&new Set(d.people.map(p=>p.id)).size===d.people.length&&d.people.every((p,i)=>
  str(p.id,50)&&(i===0?p.id==='me':/^[a-f0-9-]{36}$/.test(p.id))&&str(p.name,16)&&p.name.trim()&&num(p.type,6)&&basic(p)&&Array.isArray(p.look)&&p.look.length===4&&p.look.every((a,i)=>num(a,[Village.styles.length,Village.hair.length,Village.skin.length,Village.shirts.length][i]))&&Array.isArray(p.history)&&p.history.every(record))
}
function save(people){
 try{
  let next={version:1,people};if(!valid(next))throw Error();
  if(localStorage.getItem(key)!==raw){notify('다른 탭에서 기록이 바뀌었어요. 새로고침해 주세요.');return false}
  let json=JSON.stringify(next);localStorage.setItem(key,json);raw=json;db=next;dirty=false;panel.close();render();return true
 }catch{notify('저장하지 못했어요. 브라우저 저장 권한과 여유 공간을 확인해 주세요.');return false}
}
function open(title,html){
 $('#heading').textContent=title;body.innerHTML=html;dirty=false;
 if(!panel.open)panel.showModal();body.scrollTop=0
}
function closePanel(){if(!dirty||confirm('저장하지 않은 변경 사항을 버릴까요?')){dirty=false;panel.close()}}
$('#close').onclick=closePanel;panel.oncancel=e=>{e.preventDefault();closePanel()};
panel.onclick=e=>{
 if(e.target===panel&&(e.clientX<panel.offsetLeft||e.clientY<panel.offsetTop))closePanel()};
body.oninput=()=>dirty=!!$('#edit');window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}};
function creator(el,p,full){
 let look=[...p.look];
 const colors=[Village.hair,Village.skin,Village.shirts],names=['머리색','피부색','옷 색상'];
 el.innerHTML=`<div class="face"><canvas></canvas><button type="button" class="shuffle"><i>${icon('shuffle')}</i>랜덤</button></div>
 <div><label for="${el.id}Name">${full?'이름 또는 별칭':'내 이름'}</label><input id="${el.id}Name" class="name" maxlength="16" required pattern=".*\\S.*" placeholder="이름 또는 별칭 입력" value="${esc(p.name)}"></div>
 <div><label for="${el.id}Style">스타일</label><select id="${el.id}Style" class="style"></select></div>`+
 [2,...(full?[0,1]:[])].map(i=>`<div class="outfit"><div class="field">${names[i]}</div><div class="swatches">${colors[i].map((c,j)=>`<button type="button" data-i="${i+1}" data-j="${j}" aria-label="${names[i]} ${j+1}" style="--c:${c}"></button>`).join('')}</div></div>`).join('');
 const portrait=()=>Village.portrait(el.querySelector('canvas'),look);
 function paint(){
  el.querySelector('.style').innerHTML=opts(Village.styles,look[0]);
  if(full)el.querySelector('[data-i="1"]').closest('.outfit').hidden=look[0]>=5;
  el.querySelectorAll('[data-i]').forEach(b=>{let on=look[b.dataset.i]===+b.dataset.j;b.setAttribute('aria-pressed',on);b.innerHTML=on?icon('check'):''});
  portrait();if(!full&&demoData.length){demoData[0].look=look}
 }
 el.querySelector('.shuffle').onclick=()=>{look=Village.random();if(full)dirty=true;paint()};
 el.querySelector('.style').onchange=e=>{look[0]=+e.target.value;paint()};
 el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{look[b.dataset.i]=+b.dataset.j;if(full)dirty=true;paint()});
 paint();
 return {value:()=>({look,name:el.querySelector('.name').value.trim()}),portrait}
}
const demoData=['나','수아','도윤','민지','준호'].map((name,i)=>({name,id:i?String(i):'me',look:[[0,0,0,0],[1,2,0,5],[4,1,1,3],[2,0,0,4],[3,0,2,1]][i],score:[null,92,86,74,52][i],state:[0,1,1,2,0][i]}));
let start;
function render(){
 const first=!db.people.length;
 $('#intro').hidden=$('#demo').hidden=!first;
 for(const id of ['list','options','controls'])$('#'+id).hidden=first;
 $('#guide').hidden=db.people.length!==1;$('#count').textContent=db.people.length-1;
 if(first){start=creator($('#creator'),{name:'',look:demoData[0].look},false)}
 Village.populate(first?demoData:db.people,first,id=>edit(db.people.find(p=>p.id===id)));
 Village.pause(paused)
}
$('#welcome').onsubmit=e=>{
 e.preventDefault();if(save([{id:'me',...start.value(),state:0,type:0,score:null,history:[]}]))Village.center()
};
addEventListener('resize',()=>{if(!db.people.length)start?.portrait()});
$('#zoomIn').onclick=()=>Village.changeZoom(1.28);$('#zoomOut').onclick=()=>Village.changeZoom(1/1.28);$('#home').onclick=()=>Village.center();
$('#add').onclick=()=>db.people.length>=101?notify('인물은 최대 100명까지 등록할 수 있어요.'):edit();

function edit(existing,newEntry=false){
 const p=existing||{id:crypto.randomUUID(),name:'',look:Village.random(),type:0,state:0,score:null,history:[]},me=p.id==='me';
 const r=(!newEntry&&p.history[0])||{date:today(),period:'',rates:Array(7).fill(0),notes:Array(9).fill(''),direction:0};
 const field=i=>`<label for="f${i}">${fields[i][0]}</label><textarea id="f${i}" maxlength="3000" placeholder="${fields[i][1]}">${esc(r.notes[i])}</textarea>`;
 const history=p.history.map((h,i)=>`<details><summary>${esc(h.date)}　♥ ${h.score??'?'} · ${states[h.state]}</summary>
 <p>${esc(h.period)}　${directions[h.direction]}</p>${h.notes.map((s,j)=>s?`<b>${fields[j][0]}</b><p class="details">${esc(s)}</p>`:'').join('')}
 ${h.rates.map((n,j)=>`<p>${ratings[j][0]}　${states[n]}</p>`).join('')}<button type="button" class="danger" data-delete="${i}">이 기록 삭제</button></details>`).join('');
 open(me?'내 캐릭터':existing?(newEntry?'새 점검 기록':'인간관계 점검표'):'인물 추가',`<form id="edit" autocomplete="off">
 <div id="custom"></div>
 ${me?'':`<label for="type">관계 유형</label><select id="type">${opts(types,p.type)}</select>
 <div class="tools"><label for="score">친밀도　<em id="heart">♥ ${p.score??'?'}</em></label><button type="button" id="unset">미평가</button></div>
 <input type="range" id="score" min="0" max="100" value="${p.score??50}">
 <small>숫자가 클수록 내 주변에 자주 머물러요.</small>
 ${existing?`<h3>${newEntry?'새 점검 기록':'최근 점검 기록'}</h3><p>저장할 때마다 이전 내용이 기록에 남아요.</p>${newEntry?'':'<button id="fresh" type="button">빈 점검표로 시작</button>'}`:'<p>이름과 관계 유형만으로도 등록할 수 있어요.</p>'}
 <div class="row"><div><label for="date">작성일</label><input type="date" id="date" value="${esc(r.date)}" required></div><div><label for="period">관찰 기간</label><input id="period" maxlength="80" value="${esc(r.period)}" placeholder="최근 한 달"></div></div>
 <details><summary>사건 관찰</summary>${fields.slice(0,7).map((_,i)=>field(i)).join('')}</details>
 <details><summary>관계 평가 · 7개 항목</summary>
 <p>관찰한 행동을 기준으로 답해 주세요. 근거가 부족하면 판단을 유보해도 돼요.</p>
 ${ratings.map(([a,b],i)=>`<label class="rating"><span>${a}<small>${b}</small></span><select id="r${i}">${opts(states,r.rates[i])}</select></label>`).join('')}
 ${field(7)}<div class="hint" id="suggest"></div></details>
 <label for="state">관계 상태</label><select id="state">${opts(states,p.state)}</select>
 <label for="direction">향후 방향</label><select id="direction">${opts(directions,r.direction)}</select>${field(8)}
 ${history?`<details><summary>저장 기록 ${p.history.length}건</summary>${history}</details>`:''}`}
 <div class="actions">${existing&&!me?'<button type="button" id="remove" class="danger">인물 삭제</button>':''}<button class="primary" type="submit">${existing?'변경 저장':'마을에 추가'}</button></div></form>`);
 const person=creator($('#custom'),p,true);
 let score=p.score;
 if(!me){
  const set=v=>{score=v;$('#heart').textContent='♥ '+(v??'?');$('#score').setAttribute('aria-valuetext',v??'미평가')};
  set(score);$('#score').oninput=e=>set(+e.target.value);$('#score').onclick=e=>{set(+e.target.value);dirty=true};
  $('#unset').onclick=()=>{dirty=true;set(null);$('#score').value=50};
  function suggest(){
   let known=$$('.rating select').map(e=>+e.value).filter(Boolean);
   const n=known.length<3?0:known.includes(3)?3:known.every(v=>v===1)?1:2;
   $('#suggest').innerHTML=`<div>추천 상태 · ${states[n]}<br><small>3개 미만 응답은 유보, 우려가 하나라도 있으면 우려, 응답이 모두 양호하면 양호, 나머지는 보통으로 제안해요.</small></div><button type="button" id="adopt">추천 적용</button>`;
   $('#adopt').onclick=()=>{$('#state').value=n;dirty=true;notify('관계 상태를 바꿨어요. 저장하면 반영돼요.')}
  }
  $$('.rating select').forEach(e=>e.onchange=suggest);suggest();
  if($('#fresh'))$('#fresh').onclick=()=>{if(!dirty||confirm('작성 중인 변경 사항을 버리고 새로 쓸까요?'))edit(p,true)};
  if($('#remove'))$('#remove').onclick=()=>{if(confirm(`${p.name} 인물과 모든 점검 기록을 삭제할까요?`))save(db.people.filter(v=>v.id!==p.id))};
  $$('[data-delete]').forEach(b=>b.onclick=()=>{
   if(!confirm('이 점검 기록을 삭제할까요? 저장하지 않은 수정 사항도 사라져요.'))return;
   const history=p.history.filter((_,i)=>i!==+b.dataset.delete);
   const item={...p,history,state:history[0]?.state??0,score:history[0]?.score??null};
   if(save(db.people.map(v=>v.id===p.id?item:v)))edit(item)
  })
 }
 $('#edit').onsubmit=e=>{
  e.preventDefault();
  const next={...p,...person.value()};
  if(!me){
   next.type=+$('#type').value;next.score=score;next.state=+$('#state').value;
   const entry={score,state:next.state,date:$('#date').value,period:$('#period').value,rates:ratings.map((_,i)=>+$('#r'+i).value),direction:+$('#direction').value,notes:fields.map((_,i)=>$('#f'+i).value)};
   if(JSON.stringify(entry)!==JSON.stringify(p.history[0]))next.history=[entry,...p.history]
  }
  if(save(existing?db.people.map(v=>v.id===next.id?next:v):[...db.people,next])){
   Village.center(next.id);notify(existing?'변경 내용을 저장했어요.':'마을에 새 인물이 왔어요.')
  }
 }
}
$('#list').onclick=()=>{
 open('인물 목록',`<div class="row" id="searchRow"><input id="search" type="search" placeholder="이름 검색" aria-label="이름 검색"><select aria-label="관계 유형" id="filter"><option value="">전체</option>${opts(types,-1)}</select></div><div id="results"></div>`);
 function update(){
  const found=db.people.filter(p=>p.name.toLowerCase().includes($('#search').value.trim().toLowerCase())&&(!$('#filter').value||p.id!=='me'&&+$('#filter').value===p.type));
  $('#results').innerHTML=found.map((p,i)=>`<div class="row"><button class="item" data-row="${i}"><canvas></canvas><div>${esc(p.name)}<small>${p.id==='me'?'나':`${types[p.type]} · ${states[p.state]}`}</small></div>${p.id==='me'?'':`<i class="dot s${p.state}"></i><em>♥ ${p.score??'?'}</em>`}</button><button aria-label="${esc(p.name)} 위치로" data-find="${i}"><i>${icon('target')}</i></button></div>`).join('')||'<p>일치하는 인물이 없어요.</p>';
  $$('[data-row]').forEach((b,i)=>{Village.portrait(b.querySelector('canvas'),found[i].look,true);b.onclick=()=>edit(found[i])});
  $$('[data-find]').forEach((b,i)=>b.onclick=()=>{panel.close();Village.center(found[i].id)})
 }
 $('#search').oninput=$('#filter').onchange=update;update()
};
$('#help').onclick=()=>open('마음마을 이용 안내',`<h3>나부터 시작해요</h3><p>첫 화면은 예시 마을이에요. 내 캐릭터를 만들고 인물 추가를 눌러 사람을 등록하세요. 캐릭터나 이름표를 누르면 점검표가 열려요.</p>
 <h3>이름표 읽기</h3><p>별은 나, 하트는 내가 직접 정한 친밀도예요. 100에 가까울수록 내 주변에서 지내요. ?는 아직 평가하지 않은 관계예요.</p>
 <div class="hint">${states.map((s,i)=>`<i class="dot s${i}"></i>${s}`).join(' ')}</div>
 <p>색 점은 내가 확정한 관계 상태예요. 캐릭터의 움직임은 기록을 바꾸지 않아요. 관계 평가는 스스로 돌아보기 위한 참고 자료예요.</p>
 <h3>마을 둘러보기</h3><p>화면을 끌어 이동하고 휠이나 두 손가락으로 확대하세요. 이름표가 겹치면 일부가 숨겨져요. 인물 목록에서 이름을 검색하고 과녁 버튼을 누르면 해당 인물로 이동해요.</p>
 <h3>기록 보관</h3><p>현재 기기의 이 브라우저에 암호화 없이 저장돼요. 공용 기기에서는 이용을 피하고 별칭을 권장해요. 사이트 데이터를 지우기 전에 설정에서 백업하세요.</p>`);
$('#options').onclick=()=>{
 open('설정 및 백업',`<h3>마을 움직임</h3><button id="pause" class="wide">${paused?'움직임 켜기':'움직임 멈추기'}</button>
 <h3>기록 관리</h3><p>기록은 이 브라우저에만 저장돼요. 백업에는 이름과 점검 내용이 그대로 들어 있으니 안전한 곳에 보관하세요.</p>
 <button id="backup" class="wide primary">JSON 백업 파일 저장</button>
 <button id="restore" class="wide">백업에서 복원</button><input id="file" type="file" accept=".json,application/json" hidden>
 <h3>마을 초기화</h3><p>내 캐릭터를 포함한 모든 기록을 이 브라우저에서 삭제해요.</p><button class="wide danger" id="clear">내 마을 삭제</button>`);
 $('#pause').onclick=()=>{paused=!paused;Village.pause(paused);panel.close()};
 $('#backup').onclick=()=>{
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='maeum-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 };
 $('#restore').onclick=()=>$('#file').click();
 $('#file').onchange=async e=>{
  let f=e.target.files[0];if(!f)return;e.target.value='';
  try{
   if(f.size>16000000)throw Error();
   let data=JSON.parse(await f.text());if(!valid(data))throw Error();
   if(confirm(`인물 ${data.people.length-1}명의 백업으로 현재 마을을 덮어쓸까요?`)&&save(data.people)){Village.center();notify('복원했어요.')}
  }catch{notify('올바른 마음마을 백업 파일을 선택해 주세요.')}
 };
 $('#clear').onclick=()=>{if(confirm('모든 인물과 기록을 영구 삭제할까요?')&&prompt('삭제하려면 ‘삭제’를 입력해 주세요.')==='삭제'){if(localStorage.getItem(key)!==raw)return notify('다른 탭에서 기록이 변경됐어요.');localStorage.removeItem(key);location.reload()}}
};
try{
 raw=localStorage.getItem(key);
 if(raw!==null){let data=JSON.parse(raw);if(!valid(data))throw Error();db=data}
 render();Village.center()
}catch{
 render();$('#welcome button[type="submit"]').disabled=true;
 $('#welcome .privacy').textContent='기록을 읽지 못했어요. 저장 권한과 사이트 데이터를 확인해 주세요.'
}
