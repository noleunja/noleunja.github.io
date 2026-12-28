// Steady state educational model. Four terminal ids per slot; a wire merges nodes.
// DC operating point first, then the oscillator fundamental as an RMS phasor.
function frequency(p){return 1e9/(2*Math.PI*p.r*p.c)}
const logic={
 AND:(a,b)=>a&&b, OR:(a,b)=>a||b, XOR:(a,b)=>a!==b, NOT:a=>!a,
 NAND:(a,b)=>!(a&&b), NOR:(a,b)=>!(a||b), XNOR:(a,b)=>a===b
}
function circuit(parts,wires){
 const parent=Array.from({length:4*parts.length},(_,i)=>i)
 const root=i=>parent[i]===i?i:parent[i]=root(parent[i])
 for(const [a,b] of wires)parent[root(a)]=root(b)
 const nodes=[...new Set(parent.map((_,i)=>root(i)))]
 const ids=parent.map((_,i)=>nodes.indexOf(root(i)))
 const osc=parts.findIndex(p=>p?.t==='osc'),O=4*osc
 const battery=parts.findIndex(p=>p?.t==='bat'),B=4*battery
 const gateInputs=parts.map((p,i)=>p?.t==='gate'?[0,1].map(j=>wires.some(w=>w.includes(4*i+j))):null)
 const switches=parts.map(()=>false)
 const base=parts.map(()=>false)
 const inputs=parts.map(()=>[false,false])
 let enabled=false
 function solve(omega){
  // Complex nodal admittance in real block form [G -B; B G].
  const n=nodes.length,m=omega?2*n:n
  const A=Array.from({length:m},(_,i)=>{const row=new Float64Array(m+1);row[i]=1e-10;return row})
  function branch(u,v,r,emf=0,x=0){
   const a=ids[u],b=ids[v]
   if(a===b)return
   const g=r/(r*r+x*x),h=-x/(r*r+x*x)
   function stamp(i,j){
    A[i][i]+=g;A[i][j]-=g
    if(!omega)return
    A[i][i+n]-=h;A[i][j+n]+=h
    A[i+n][i]+=h;A[i+n][j]-=h
    A[i+n][i+n]+=g;A[i+n][j+n]-=g
   }
   stamp(a,b);stamp(b,a)
   A[a][m]+=g*emf;A[b][m]-=g*emf
  }
  parts.forEach((p,i)=>{
   if(!p)return
   const u=i*4
   const edge=(...rest)=>branch(u,u+1,...rest)
   switch(p.t){
    case 'bat':edge(.02,omega?0:5);break
    case 'lamp':case 'spk':edge(100);break
    case 'res':case 'fixed':edge(Math.max(.01,p.r));break
    case 'sw':if(p.on)edge(.01);break
    case 'cap':if(omega)edge(.05,0,-1e6/(omega*p.uf));break
    case 'ind':edge(.15,0,omega*p.mh/1000);break
    case 'osc':
     edge(10000)
     if(enabled)branch(u+2,u+3,.02,omega?5:0)
     break
    case 'npn':
     // Protected base input with a 1 kΩ series resistor and a weak pull-down.
     branch(u,u+2,1e6)
     if(base[i])branch(u,u+2,1000,omega?0:.65)
     if(switches[i])branch(u+1,u+2,.3)
     break
    case 'gate':
     for(const j of [0,1])branch(u+j,u+3,100000,(!omega&&!gateInputs[i][j]&&p.bits[j])?5:0)
     branch(u+2,u+3,2,(!omega&&switches[i])?5:0)
     break
   }
  })
  // Partial pivoting is needed for nearly lossless reactive circuits.
  for(let k=0;k<m;k++){
   let pivot=k
   for(let i=k+1;i<m;i++)if(Math.abs(A[i][k])>Math.abs(A[pivot][k]))pivot=i
   const row=A[pivot];A[pivot]=A[k];A[k]=row
   for(let i=k+1;i<m;i++){
    if(!A[i][k])continue
    const factor=A[i][k]/row[k]
    for(let j=k+1;j<=m;j++)A[i][j]-=factor*row[j]
   }
  }
  const v=new Float64Array(m)
  for(let i=m-1;i>=0;i--){
   let b=A[i][m]
   for(let j=i+1;j<m;j++)b-=A[i][j]*v[j]
   v[i]=b/A[i][i]
  }
  return (u,w=u+1,im=false)=>v[ids[u]+(im?n:0)]-v[ids[w]+(im?n:0)]
 }
 let dc,stable=false
 for(let pass=0;pass<20;pass++){
  dc=solve(0)
  const next=O>=0&&dc(O)>3.5
  let changed=next!==enabled
  enabled=next
  parts.forEach((p,i)=>{
   const u=4*i
   let on=false
   if(p?.t==='gate'){
    inputs[i]=[0,1].map(j=>dc(u+j,u+3)>2.5)
    on=logic[p.kind](...inputs[i])
   }else if(p?.t==='npn'){
    const bias=dc(u,u+2)>.65
    if(bias!==base[i])changed=true
    base[i]=bias
    on=bias&&dc(u+1,u+2)>=-1e-6
   }
   if(switches[i]!==on)changed=true
   switches[i]=on
  })
  if(!changed){stable=true;break}
 }
 const omega=enabled?2*Math.PI*frequency(parts[osc]):0
 const ac=omega?solve(omega):()=>0
 const current=(u,dcV,acV,r)=>Math.hypot(dcV-dc(u),acV-ac(u),ac(u,u+1,true))/r
 const overload=(B>=0&&current(B,5,0,.02)>1)||(enabled&&current(O+2,0,5,.02)>1)||
  parts.some((p,i)=>p?.t==='gate'&&current(4*i+2,switches[i]?5:0,0,2)>.25)
 const blocked=overload||!stable,run=enabled&&!blocked
 const clean=x=>blocked||Math.abs(x)<1e-5?0:x
 const loads=parts.map((p,i)=>{
  const u=i*4,j=p?.t==='gate'?u+2:p?.t==='npn'?u+1:u
  const d=clean(dc(j)),re=clean(ac(j)),im=clean(ac(j,j+1,true))
  const a=Math.hypot(re,im),v=Math.hypot(d,a)
  const x=omega?(p?.t==='cap'?-1e6/(omega*p.uf):p?.t==='ind'?omega*p.mh/1000:0):0
  return {d,a,v,x,phase:Math.atan2(im,re),on:!blocked&&switches[i],bits:inputs[i],connected:gateInputs[i],
   vbe:p?.t==='npn'?clean(dc(u,u+2)):0,
   light:p?.t==='lamp'?Math.min(100,Math.round(4*v*v)):0,
   volume:p?.t==='spk'?Math.min(100,Math.round(20*a)):0}
 })
 const lamps=loads.filter((_,i)=>parts[i]?.t==='lamp').map(x=>x.light)
 const speaker=loads.reduce((a,b)=>a.volume>=b.volume?a:b)
 return {loads,lamps,brightness:Math.max(0,...lamps),volume:speaker.volume,phase:speaker.volume?speaker.phase:0,
  osc,run,overload,unstable:!stable,reversed:O>=0&&dc(O)<-3.5,hz:run?frequency(parts[osc]):0,wave:run?parts[osc].wave:null}
}
