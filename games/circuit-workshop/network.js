// Educational steady-state model. Terminal ids are slot * 4 + pin.
// Wires form equipotential nodes. Lamps and speaker loads are 100 ohms.
// The isolated waveform generator uses matched RC pairs and a buffered output.
function frequency(p) { return 1e9 / (2*Math.PI*p.r*p.c) }
function circuit(parts,wires) {
  const parent=Array.from({length:24},(_,i)=>i)
  const root=i=>parent[i]===i?i:parent[i]=root(parent[i])
  for(const [a,b] of wires)parent[root(a)]=root(b)
  const nodes=[...new Set(parent.map((_,i)=>root(i)))]
  const node=i=>nodes.indexOf(root(i))
  const battery=parts.findIndex(p=>p?.t==='bat'), osc=parts.findIndex(p=>p?.t==='osc')
  const edges=[]
  parts.forEach((p,i)=>{
    if(!p)return
    const ohm={lamp:100,spk:100,res:Math.max(.01,p.r),sw:p.on?.01:0,osc:10000}[p.t]
    if(ohm)edges.push([4*i,4*i+1,ohm])
  })
  // Norton equivalents with 0.02 ohm source resistance. Solve Gv = i
  // separately for DC and AC RMS. Tiny leakage gives floating nodes a reference.
  function solve(sources) {
    const n=nodes.length, A=nodes.map((_,i)=>Array.from({length:n+1},(_,j)=>i===j?1e-8:0))
    for(const [u,v,r,e=0] of [...edges,...sources]){
      const a=node(u),b=node(v)
      if(a===b)continue
      A[a][a]+=1/r; A[b][b]+=1/r; A[a][b]-=1/r; A[b][a]-=1/r
      A[a][n]+=e/r; A[b][n]-=e/r
    }
    for(let k=0;k<n;k++){
      const pivot=A[k][k]
      for(let j=k;j<=n;j++)A[k][j]/=pivot
      for(let i=0;i<n;i++){
        if(i===k)continue
        const m=A[i][k]
        if(m)for(let j=k;j<=n;j++)A[i][j]-=m*A[k][j]
      }
    }
    return a=>A[node(a)][n]-A[node(a+1)][n]
  }
  const B=4*battery,O=4*osc
  const dcSrc=battery<0?[]:[[B,B+1,.02,5]]
  let dc=solve(dcSrc),ac=()=>0
  const enabled=osc>=0 && dc(O)>3.5
  if(enabled){
    dc=solve([...dcSrc,[O+2,O+3,.02,0]])
    ac=solve([...dcSrc.map(([a,b,r])=>[a,b,r,0]),[O+2,O+3,.02,5]])
  }
  const overload=(battery>=0&&Math.hypot(5-dc(B),ac(B))>.02) ||
    (enabled&&(Math.hypot(5-ac(O+2),dc(O+2))>.02||dc(O)<3.5))
  const run=enabled&&!overload
  const loads=parts.map((p,i)=>{
    let d=overload?0:dc(4*i), a=overload?0:ac(4*i)
    if(Math.abs(d)<.0001)d=0
    if(Math.abs(a)<.0001)a=0
    const v=Math.hypot(d,a)
    return {v,d,a,light:p?.t==='lamp'?Math.min(100,Math.round(4*v*v)):0,
      volume:p?.t==='spk'?Math.min(100,Math.round(20*Math.abs(a))):0}
  })
  const lamps=loads.filter((_,i)=>parts[i]?.t==='lamp').map(x=>x.light)
  return {loads,lamps,brightness:Math.max(0,...lamps),volume:Math.max(...loads.map(x=>x.volume)),
    osc,run,overload,reversed:osc>=0&&dc(O)<-3.5, hz:run?frequency(parts[osc]):0,wave:run?parts[osc].wave:null}
}
