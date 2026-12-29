(()=>{const root=document.documentElement,ep=Number(document.body.dataset.ep),key="noleunja.jeongsa.",get=k=>{try{return Number(localStorage.getItem(key+k))||0}catch{return 0}},save=(k,v)=>{try{localStorage.setItem(key+k,String(v))}catch{}};
if(!ep){const resume=()=>{const n=get("ep"),link=document.getElementById("start");if(n>=1&&n<=10&&Number.isInteger(n)){link.href=n+"/";link.textContent=n+"화 이어 읽기 →"}};resume();addEventListener("pageshow",resume);return}
const article=document.querySelector("article"),bar=document.querySelector("progress");let size=get("size")||parseFloat(getComputedStyle(article).fontSize);
function apply(){root.style.setProperty("--size",size+"px")}
apply();
const offset=()=>Math.max(1,root.scrollHeight-innerHeight);
const show=()=>{bar.value=Math.min(1,Math.max(0,scrollY/offset()))};
const remember=()=>{if(document.visibilityState==="hidden")return;save("ep",ep);save("read."+ep,bar.value)};
for(const b of document.querySelectorAll("[data-step]"))b.onclick=()=>{let ratio=scrollY/offset();size=Math.max(15,Math.min(29,size+Number(b.dataset.step)));save("size",size);apply();scrollTo(0,ratio*offset());show()};
let timer;
function track(){show();clearTimeout(timer);timer=setTimeout(remember,300)}
const prev=get("ep"),fraction=get("read."+ep);
if(prev===ep&&fraction>0.01&&fraction<0.97&&scrollY<5&&!location.hash&&performance.getEntriesByType("navigation")[0]?.type==="navigate")scrollTo(0,fraction*offset());
show();remember();addEventListener("scroll",track,{passive:true});addEventListener("resize",show);addEventListener("pagehide",()=>{clearTimeout(timer);save("read."+ep,bar.value)});addEventListener("pageshow",()=>{show();remember()});
})();