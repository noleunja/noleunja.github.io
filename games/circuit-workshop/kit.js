// Four-band resistors: two significant digits, multiplier, ±5% tolerance.
const colors=['#16181b','#864425','#e23c38','#fa8125','#ffdc47','#279f60','#247aec','#9851c7','#9298a4','#f8fafb']
const colorNames=['검정','갈색','빨강','주황','노랑','초록','파랑','보라','회색','흰색']
const bands=r=>{const decade=Math.max(0,Math.floor(Math.log10(r))-1),v=Math.round(r/10**decade);return [Math.floor(v/10),v%10,decade]}
const ohms=r=>r>=1e6?r/1e6+' MΩ':r>=1000?r/1000+' kΩ':r+' Ω'
const farad=x=>x<1?Math.round(x*1000)+' nF':x+' µF'
const henry=x=>x<1?Math.round(x*1000)+' µH':x>=1000?x/1000+' H':x+' mH'
function kitArt(p,l){
 if(p.t==='fixed'){
  const stripes=[...bands(p.r).map(x=>colors[x]),'#c39529']
  return `<path d="M0 48h120" stroke="#c0ccd3" stroke-width="7"/>
  <path d="M15 36Q15 25 28 25L42 29H78L92 25Q105 25 105 36V60Q105 71 92 71L78 67H42L28 71Q15 71 15 60Z" fill="#edcd99" stroke="#99683b" stroke-width="2"/>
  ${stripes.map((c,i)=>'<rect x="'+[25,42,59,87][i]+'" y="'+(i===0||i===3?26:29)+'" width="9" height="'+(i===0||i===3?44:38)+'" fill="'+c+'"/>').join('')}
  <path d="M19 37h82" stroke="white" stroke-opacity=".4" stroke-width="5"/><path d="M19 60h81" stroke="#512c14" stroke-opacity=".25" stroke-width="6"/>`
 }
 if(p.t==='cap')return `<path stroke="#b3c7db" stroke-width="5" d="M46 57v33m28-33v33"/>
 <rect x="19" y="12" width="82" height="56" rx="11" fill="#144c9d" stroke="#083568" stroke-width="3"/>
 <rect x="19" y="8" width="82" height="53" rx="10" fill="#2879df"/><path d="M27 18Q28 14 33 14h56" stroke="#9cdfff" stroke-width="5" fill="none"/>
 <path d="M35 39h19m0-13v26m12-26v26m0-13h19" stroke="white" stroke-width="4"/>`
 if(p.t==='ind')return `<path d="M0 60h120" stroke="#aebccc" stroke-width="6"/><rect x="10" y="30" width="100" height="35" rx="7" fill="#242931" stroke="#778894" stroke-width="2"/>
 ${Array.from({length:7},(_,i)=>'<g transform="translate('+(19+i*12)+' 0) skewX(-7)"><rect x="4" y="17" width="14" height="60" rx="7" fill="#c26026" stroke="#6a331a" stroke-width="2"/><rect x="5" y="24" width="11" height="36" rx="5" fill="#eb8737"/><rect x="6" y="27" width="9" height="12" rx="4" fill="#ffc886"/></g>').join('')}`
 if(p.t==='npn')return `<path d="M38 47v43m22-43v43m22-43v43" stroke="#ced7df" stroke-width="6"/>
 <path d="M23 55V18Q59-6 97 18V55Q97 65 88 65H32Q23 65 23 55" fill="#10151a" stroke="#5e6d79" stroke-width="2"/>
 <rect x="24" y="18" width="72" height="42" rx="5" fill="#242a31"/><text x="60" y="45" fill="${l.on?'#59f7b0':'#d7e4ec'}" font-family="monospace" font-size="24" text-anchor="middle">NPN</text>`
 if(p.t==='gate')return `<path d="${Array.from({length:4},(_,i)=>'M'+(30+20*i)+' 10v74').join(' ')}" stroke="#b2bac2" stroke-width="10"/>
 <rect x="8" y="18" width="104" height="58" rx="8" stroke="#85929c" stroke-width="2" fill="#12161a"/><rect x="12" y="20" width="96" height="47" rx="6" fill="#222932"/>
 <text x="60" y="52" font-size="${p.kind.length>3?24:29}" font-family="monospace" font-weight="bold" text-anchor="middle" fill="#e7eef6">${p.kind}</text>
 <circle cx="98" cy="28" r="5" fill="${l.on?'#65ecc0':'#596879'}"/>`
 return ''
}
function resistorPicker(r,apply){
 const digits=bands(r)
 const title=()=>'고정 저항 · '+ohms(r)
 modal(title(),`<div class="resPreview"><div id="model"></div><div><strong id="code"></strong><div id="calc"></div></div></div>
 <div class="resChoices">${['첫째 자리','둘째 자리','곱하는 수'].map((label,k)=>'<div><strong>'+label+'</strong>'+colors.map((c,d)=>{
  if((k===0&&!d)||(k===2&&d>6))return '<div class="blank"></div>'
  const v=k<2?d:'×'+['1','10','100','1k','10k','100k','1M'][d]
  return '<button data-band="'+k+'" data-digit="'+d+'" aria-label="'+label+' '+colorNames[d]+' '+v+'"><i style="background:'+c+'"></i>'+colorNames[d]+'<em>'+v+'</em></button>'
 }).join('')+'</div>').join('')}</div>
 <div class="presets">${[10,47,100,220,330,470,1000,4700,10000,100000].map(v=>'<button data-ohm="'+v+'">'+ohms(v)+'</button>').join('')}</div>
 <button class="gold" id="confirmR"></button>`)
 const update=()=>{
  r=(10*digits[0]+digits[1])*10**digits[2]
  $('model').innerHTML=art({t:'fixed',r})
  $('code').textContent=digits.map(x=>colorNames[x]).join(' · ')+' · 금색'
  $('calc').textContent=''+digits[0]+digits[1]+' × '+(10**digits[2]).toLocaleString()+' Ω  (±5%)'
  $('modalTitle').textContent=title()
  $('confirmR').textContent=ohms(r)+' 적용'
  for(const b of $('content').querySelectorAll('[data-band]'))b.setAttribute('aria-pressed',+b.dataset.digit===digits[b.dataset.band])
 }
 $('content').querySelectorAll('[data-band]').forEach(b=>b.onclick=()=>{digits[b.dataset.band]=+b.dataset.digit;update()})
 $('content').querySelectorAll('[data-ohm]').forEach(b=>b.onclick=()=>{digits.splice(0,3,...bands(+b.dataset.ohm));update()})
 $('confirmR').onclick=()=>{$('modal').close();apply(r)}
 update()
}
function kitControls(p,l,wrap){
 const type=p.t
 const titles={npn:'NPN 트랜지스터',gate:'논리 게이트',cap:'커패시터',ind:'인덕터',fixed:'고정 저항'}
 const apply=fn=>{checkpoint();fn();start=null;render()}
 const head=value=>'<div class="partLine"><strong>'+titles[type]+'</strong><b>'+value+'</b></div>'
 const options=(list,key,format)=>'<div class="kitOptions">'+list.map(v=>'<button data-choice="'+v+'" class="'+(p[key]===v?'active':'')+'">'+format(v)+'</button>').join('')+'</div>'
 if(type==='fixed'){
  wrap.innerHTML=head(ohms(p.r))+'<div class="resPreview"><div>'+art(p)+'</div><span>'+bands(p.r).map(x=>colorNames[x]).join(' · ')+' · 금색<br>허용 오차 ±5%</span></div><button id="changeR">색띠 바꾸기</button><p>전압 '+l.v.toFixed(2)+' V · 전류 '+(l.v*1000/p.r).toFixed(2)+' mA</p>'
  $('changeR').onclick=()=>resistorPicker(p.r,r=>apply(()=>p.r=r))
 }else if(type==='cap'||type==='ind'){
  const cap=type==='cap',key=cap?'uf':'mh',fmt=cap?farad:henry
  const values=cap?[.01,.047,.1,.22,.47,1,2.2,4.7,10,22,47,100]:[.1,.47,1,2.2,4.7,10,22,47,100,220,470,1000]
  wrap.innerHTML=head(fmt(p[key]))+options(values,key,fmt)+'<p>'+(cap?'직류는 충전이 끝나면 차단해요. 주파수가 높을수록 교류가 잘 통해요.':'직류는 통과하고 높은 주파수의 교류를 더 많이 막아요.')+'</p><p class="measure">'+(cap?'Xᴄ = 1 / (2πfC)':'Xʟ = 2πfL')+(state.run?' ≈ '+ohms(+Math.abs(l.x).toFixed(2)):'')+'<br>양단 전압 '+l.v.toFixed(2)+' V</p>'
  wrap.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>apply(()=>p[key]=+b.dataset.choice))
 }else if(type==='npn'){
  wrap.innerHTML=head(l.on?'ON':'OFF')+'<p>B(베이스)에 신호를 주면 C(컬렉터)에서 E(이미터)로 전류가 흘러요. E는 전지 −에 연결하세요.</p><p class="measure">Vʙᴇ '+l.vbe.toFixed(2)+' V · Vᴄᴇ '+l.d.toFixed(2)+' V</p><p class="muted">1 kΩ 입력 보호 저항이 있는 스위치 모형이에요. B와 E 사이가 0.65 V를 넘으면 켜져요.</p>'
 }else if(type==='gate'){
  const single=p.kind==='NOT'
  const bits=single?[0]:[0,1]
  wrap.innerHTML=head('Y = '+Number(l.on))+options(Object.keys(logic),'kind',x=>x)+
   '<div class="controlRow">'+bits.map(i=>'<button data-bit="'+i+'" '+(l.connected[i]?'disabled':'')+'>'+('AB'[i])+' = '+Number(l.bits[i])+(l.connected[i]?' · 배선':'')+'</button>').join('')+'</div>'+
   '<p>미연결 입력은 위 버튼으로 바꿔요. Y는 출력, G는 공통 −예요. 5 V 전원은 내장돼 있어요.'+(single?' NOT은 A만 사용해요.':'')+'</p>'+
   '<table><thead><tr><th>A</th>'+(single?'':'<th>B</th>')+'<th>Y</th></tr></thead><tbody>'+
   (single?[[0,0],[1,0]]:[[0,0],[0,1],[1,0],[1,1]]).map(([a,b])=>'<tr class="'+(!!a===l.bits[0]&&(single||!!b===l.bits[1])?'current':'')+'"><td>'+a+'</td>'+(single?'':'<td>'+b+'</td>')+'<td>'+Number(logic[p.kind](!!a,!!b))+'</td></tr>').join('')+'</tbody></table>'
  wrap.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>apply(()=>p.kind=b.dataset.choice))
  wrap.querySelectorAll('[data-bit]').forEach(b=>b.onclick=()=>apply(()=>p.bits[b.dataset.bit]=!p.bits[b.dataset.bit]))
 }
}

