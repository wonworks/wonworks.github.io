(()=>{const F=document.querySelector(".ovv");if(!F)return;const $=i=>document.getElementById(i),NS="http://www.w3.org/2000/svg";
const mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);(p||ring).appendChild(e);return e};
const ring=$("ovvRing");ring.innerHTML="";
mk("path",{d:"M40 40 H360 Q372 40 368 52 L338 170 Q330 196 304 196 H236 Q214 196 208 176 L200 140 L192 176 Q186 196 164 196 H96 Q70 196 62 170 L32 52 Q28 40 40 40 Z M80 64 V140 Q80 176 112 176 H160 Q178 176 178 156 V64 Z M222 64 V156 Q222 176 240 176 H288 Q320 176 320 140 V64 Z",fill:"#625c6f","fill-rule":"evenodd"});
// fingers (cross-section) inside holes
const fing=[mk("ellipse",{cx:129,cy:118,rx:30,ry:36,fill:"#ffffff",opacity:.06,stroke:"#ffffff","stroke-opacity":.18,"stroke-dasharray":"3 4"}),mk("ellipse",{cx:271,cy:118,rx:30,ry:36,fill:"#ffffff",opacity:.06,stroke:"#ffffff","stroke-opacity":.18,"stroke-dasharray":"3 4"})];
const lab=[mk("text",{x:129,y:121,class:"ovv-fl"}),mk("text",{x:271,y:121,class:"ovv-fl"})];lab[0].textContent="중지";lab[1].textContent="검지";
const path=(x0,x1)=>{const r=20,cy=150,c0=[x0+6+r,cy],c1=[x1-6-r,cy];const seg=[t=>[x0+7,108+t*42],t=>{const a=Math.PI-t*Math.PI/2;return[c0[0]+r*Math.cos(a),cy+r*Math.sin(a)]},t=>[c0[0]+(c1[0]-c0[0])*t,cy+r],t=>{const a=Math.PI/2-t*Math.PI/2;return[c1[0]+r*Math.cos(a),cy+r*Math.sin(a)]},t=>[x1-7,150-t*42]];
 const fine=[];seg.forEach(f=>{for(let i=0;i<40;i++)fine.push(f(i/40))});fine.push([x1-7,108]);const len=[0];for(let i=1;i<fine.length;i++)len.push(len[i-1]+Math.hypot(fine[i][0]-fine[i-1][0],fine[i][1]-fine[i-1][1]));
 const T=len[len.length-1],S=[],N=14;for(let k=0;k<N;k++){const s=(k+.5)/N*T;let i=Math.max(1,len.findIndex(v=>v>=s));const p=fine[i],q=fine[i-1];S.push([p[0],p[1],Math.atan2(p[1]-q[1],p[0]-q[0])*180/Math.PI])}return S};
const beads=[];[[80,178,0,129],[222,320,1,271]].forEach(([a,b,h,cx])=>path(a,b).forEach(([x,y,ang])=>{const el=mk("rect",{x:-6,y:-4.5,width:12,height:9,rx:2.5,fill:"#8d85a0"});beads.push({el,x,y,ang,h,cx,cy:118})}));
const top=mk("rect",{x:44,y:40,width:312,height:14,rx:7,fill:"#6f687d"}),led=mk("rect",{x:268,y:44,width:34,height:5,rx:2.5,fill:"#8d85a0"});
const tip=mk("circle",{r:9,fill:"#F3F0F8",opacity:0}),rip=[mk("circle",{r:0,fill:"none",stroke:"#C7B5F4","stroke-width":2,opacity:0}),mk("circle",{r:0,fill:"none",stroke:"#C7B5F4","stroke-width":2,opacity:0})];
const vib=[mk("path",{d:"M22 70 q-8 30 0 60 M10 60 q-12 40 0 80",fill:"none",stroke:"#C7B5F4","stroke-width":3,"stroke-linecap":"round",opacity:0}),mk("path",{d:"M378 70 q8 30 0 60 M390 60 q12 40 0 80",fill:"none",stroke:"#C7B5F4","stroke-width":3,"stroke-linecap":"round",opacity:0})];
const cover=mk("path",{d:"M20 0 H380 Q392 0 392 14 V40 Q392 58 372 58 H28 Q8 58 8 40 V14 Q8 0 20 0Z",fill:"#d9cfc7",opacity:0});const covT=mk("text",{x:200,y:30,class:"ovv-fl"});covT.textContent="손가락으로 덮기";const arr=$("ovvArr");
const A=$("ovvA"),B=$("ovvB"),R5=$("ovvR5"),R5t=$("ovvR5t"),Ln=$("ovvLn"),D=$("ovvD"),capT=$("ovvCapT"),capS=$("ovvCapS");const steps=[...document.querySelectorAll(".ovx3 .ovx-t")];
const ax=150,ay=160,S5=92;R5.setAttribute("cx",ax);R5.setAttribute("cy",ay);R5t.setAttribute("x",ax+S5*.72+4);R5t.setAttribute("y",ay-S5*.72);
const lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,cl=t=>Math.max(0,Math.min(1,t));
const P=[0,.36,.56,.78,1],KMAP=[0,1,1,2],DUR=15000;let t0=performance.now(),vis=!1,raf=0,lastK=-1;
const CAP=[["헤어짐 · 진동 · 조임","B가 있는 쪽 손가락이 조입니다 · 검지는 오른쪽, 중지는 왼쪽"],["부르기 · 쓸기","윗면을 쓸면 B의 링이 빛나며 부릅니다"],["부르기 · 탭 두 번","탭 두 번으로도 부르고, 내 위치가 전해져 B가 다가옵니다"],["만남 후 연결 해제 · 오므리기","만나면 손가락을 오므려 윗면을 덮으면 끝납니다"]];
const Bxy=t=>{if(t<.1){const k=ease(t/.1);return[lerp(ax+50,ax+125,k),lerp(ay-20,ay-60,k)]}if(t<.22)return[ax+125,ay-60];if(t<.28){const k=ease((t-.22)/.06);return[lerp(ax+125,ax-120,k),lerp(ay-60,ay-50,k)]}if(t<.56)return[ax-120,ay-50];if(t<.74){const k=ease((t-.58)/.16);return[lerp(ax-120,ax-34,cl(k)),lerp(ay-50,ay-22,cl(k))]}return[ax-34,ay-22]};
const frame=now=>{const t=((now-t0)%DUR)/DUR,k=t<P[1]?0:t<P[2]?1:t<P[3]?2:3,tm=now/1000;const[bx,by]=Bxy(t);
 A.setAttribute("transform",`translate(${ax} ${ay})`);B.setAttribute("transform",`translate(${bx} ${by})`);
 Ln.setAttribute("x1",ax);Ln.setAttribute("y1",ay);Ln.setAttribute("x2",bx);Ln.setAttribute("y2",by);Ln.setAttribute("stroke-dasharray",k===2?"5 5":"");Ln.setAttribute("stroke-opacity",k===3?.15:.5);
 const dist=Math.hypot(bx-ax,by-ay)/S5*5;D.textContent=dist.toFixed(1)+"m";D.setAttribute("x",(ax+bx)/2+8);D.setAttribute("y",(ay+by)/2-8);R5.setAttribute("stroke-opacity",dist>5?.75:.3);
 if(k!==lastK){lastK=k;steps.forEach((s,j)=>s.classList.toggle("act",j===KMAP[k]));if(capT){capT.textContent=CAP[k][0];capS.textContent=CAP[k][1]}}
 // side to tighten during phase 0
 let side=-1;if(k===0&&dist>5)side=bx>ax?1:0;
 const sq=side>=0?.5+.5*Math.sin(tm*9):0;
 beads.forEach(b=>{let off=0,col="#8d85a0";
  if(b.h===side){off=7+3*sq;col="#C7B5F4"}
  const dx=b.cx-b.x,dy=b.cy-b.y,l=Math.hypot(dx,dy)||1;const jit=b.h===side?Math.sin(tm*60+b.x)*0.8:0;
  b.el.setAttribute("transform",`translate(${b.x+dx/l*off+jit} ${b.y+dy/l*off}) rotate(${b.ang})`);b.el.setAttribute("fill",col)});
 fing.forEach((f,i)=>{const on=i===side;f.setAttribute("rx",on?28-1.5*sq:30);f.setAttribute("ry",on?34-1.5*sq:36);f.setAttribute("opacity",on?.14:.06)});
 vib[0].setAttribute("opacity",side===0?.4+.6*sq:0);vib[1].setAttribute("opacity",side===1?.4+.6*sq:0);
 arr.setAttribute("d",side===1?"M372 212 l-14 -8 v16 z":side===0?"M28 212 l14 -8 v16 z":"");
 // swipe
 if(k===1){const s=((t-P[1])/(P[2]-P[1])*2)%1;tip.setAttribute("cx",lerp(70,330,ease(s)));tip.setAttribute("cy",47);tip.setAttribute("opacity",s<.9?.95:0);top.setAttribute("fill",`rgb(${Math.round(lerp(111,199,s*.6))},${Math.round(lerp(104,181,s*.6))},${Math.round(lerp(125,244,s*.6))})`)}else{tip.setAttribute("opacity",0);top.setAttribute("fill","#6f687d")}
 // double tap
 rip.forEach((c,i)=>{if(k===2){const s=((t-P[2])/(P[3]-P[2])*1.6-i*.12);const u=s%1;c.setAttribute("cx",200);c.setAttribute("cy",47);c.setAttribute("r",u>0&&u<.4?6+u*60:0);c.setAttribute("opacity",u>0&&u<.4?1-u/.4:0)}else c.setAttribute("opacity",0)});
 if(k===2){const s=((t-P[2])/(P[3]-P[2])*1.6)%1;tip.setAttribute("cx",200);tip.setAttribute("cy",47);tip.setAttribute("opacity",(s<.08||(s>.12&&s<.2))?.95:0)}
 {const c=k===3?ease(cl((t-.8)/.1)):0;cover.setAttribute("transform",`translate(0 ${lerp(-70,0,c)})`);cover.setAttribute("opacity",c*.55);covT.setAttribute("opacity",c*.9);covT.setAttribute("y",lerp(-40,32,c))}
 led.setAttribute("fill",k===3?"#4f4a5c":(k===0&&side>=0)||k===1?"#C7B5F4":"#8d85a0");
 // map pulses
 const pul=(tm/0.7)%1;[A,B].forEach((g,i)=>{const c=g.querySelector(".ovv-pa");const on=(k===0&&dist>5)||((k===1||k===2)&&i===1);c.setAttribute("r",on?9+pul*34:0);c.setAttribute("opacity",on?1-pul:0)});
 B.querySelector("circle:nth-of-type(2)").setAttribute("fill",k===1||k===2?"#EE86A8":"#C7B5F4");
 raf=vis?requestAnimationFrame(frame):0};
steps.forEach((s,j)=>s.addEventListener("click",()=>{t0=performance.now()-P[[0,1,3][j]]*DUR-60;if(!raf){vis=!0;raf=requestAnimationFrame(frame)}}));
if(matchMedia("(prefers-reduced-motion: reduce)").matches){frame(t0+DUR*.15);return}
"IntersectionObserver"in window?(()=>{const on=new Set,io=new IntersectionObserver(e=>{e.forEach(x=>x.isIntersecting?on.add(x.target):on.delete(x.target));const v=on.size>0;if(v&&!vis){t0=performance.now();lastK=-1}vis=v;if(vis&&!raf)raf=requestAnimationFrame(frame)},{threshold:.35});io.observe(F);const C=document.querySelector(".ovx3");C&&io.observe(C)})():(vis=!0,raf=requestAnimationFrame(frame));
})();
