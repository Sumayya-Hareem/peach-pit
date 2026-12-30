// The painted valley and the peach tree. Same seed every time, so nothing jumps around.
const SKY={morning:{sky:["#9fc4ea","#f7cdc4","#ffe9c9"],far:["#b9a9cc","#e9cfd0"],mid:["#8d88b0","#c3b4c6"],near:["#5f7488","#90a3a6"],pine:"#3f625c",land:["#a9c48a","#6f9560"],water:["#f3d3c8","#9fbbd2"],orb:"#fff2c4",glow:"#ffd9a0"},
day:{sky:["#5ea2e0","#a9d3f2","#e8f5fb"],far:["#9db4d4","#cfdcec"],mid:["#6f8cb4","#a5bcd6"],near:["#46697c","#6f939a"],pine:"#2f5a48",land:["#9cc56f","#5d8f48"],water:["#bfe0f4","#6f9fc4"],orb:"#fffbe6",glow:"#fff3b0"},
evening:{sky:["#4d4a86","#d97f8e","#ffc48a"],far:["#8a6a93","#d99a94"],mid:["#665382","#a87588"],near:["#3f4063","#6a5a74"],pine:"#2b3a48",land:["#8d8a5e","#4f5c45"],water:["#f0a184","#6a5d8a"],orb:"#ffd9a8",glow:"#ff9a6a"},
night:{sky:["#0d1433","#232f63","#48558a"],far:["#323d6c","#4a5585"],mid:["#242f58","#36426c"],near:["#161f3e","#253055"],pine:"#0f1a2e",land:["#22384a","#101f2c"],water:["#2c3a68","#121c3a"],orb:"#f4f1de",glow:"#aab6ff"}};
const STAGES=[[0,"A pit in the soil"],[1,"A first sprout"],[10,"A sapling"],[30,"A young tree"],[75,"A peach tree"],[150,"A tree in full bloom"]];
const stageOf=t=>STAGES.reduce((n,[need],i)=>t>=need?i:n,0);
function rng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ridge(r,base,amp,rough){let p=[[0,base],[1000,base-amp*.3]];for(let k=0,d=amp;k<6;k++,d*=rough){const n=[p[0]];for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[c,e]=p[i];n.push([(a+c)/2,(b+e)/2+(r()-.62)*d],p[i])}p=n}return p}
const path=p=>"M"+p.map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join("L")+"L1000 460L0 460Z";
const dot=(x,y,r,f,o=1)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${f}" opacity="${o}"/>`;
const grad=(id,c,extra='x1="0" y1="0" x2="0" y2="1"')=>`<linearGradient id="${id}" ${extra}>${c.map((v,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${v}"/>`).join("")}</linearGradient>`;
function pine(x,y,h,f){let d="";for(let i=0;i<4;i++){const top=y-h+i*h*.2,w=h*(.11+i*.055);d+=`M${x} ${top}l${w} ${h*.34}q${-w} ${-h*.07} ${-2*w} 0z`}return `<path d="${d}" fill="${f}"/><path d="M${x} ${y-h*.2}v${h*.2}" stroke="${f}" stroke-width="${h*.05}"/>`}
const leaf=(x,y,a,s,f)=>`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)}) scale(${s.toFixed(2)})" d="M0 0Q6-7 18 0Q8 6 0 0Z" fill="${f}"/>`;
const peach=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle r="11" fill="url(#pg)"/><path d="M0-10C-4-3-3 4 1 9" stroke="#d65f45" stroke-width="1.2" fill="none" opacity=".7"/><ellipse cx="-4" cy="-4" rx="3.5" ry="2.5" fill="#fff" opacity=".4"/><path d="M1-10q9-10 17-3q-9 8-17 3" fill="#4f8a4c"/></g>`;
const bloom=(x,y,s,cls)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" d="M0 0C-7-4-6-12 0-10C6-12 7-4 0 0Z" fill="#ffd3df" stroke="#f29ab5" stroke-width=".6"/>`).join("")}<circle r="2.4" fill="#e8a23c"/></g></g>`;
function tree(stage,blooms,fruit,fresh){
 const X=700,Y=418,soil=`<ellipse cx="${X}" cy="${Y+2}" rx="${34+stage*12}" ry="9" fill="#5d3f2c" opacity=".65"/>`;
 if(!stage)return soil+`<path d="M${X} ${Y-24}c16 8 17 23 0 26c-17-3-16-18 0-26z" fill="#a4694a"/><path d="M${X} ${Y-19}q-6 9 0 18M${X-6} ${Y-12}q-3 4 0 8M${X+6} ${Y-12}q3 4 0 8" stroke="#6d4230" stroke-width="1.4" fill="none"/>`;
 const r=rng(11),k=[0,.22,.45,.66,.86,1][stage],depth=[0,1,3,4,5,5][stage];
 let wood="",tips=[];
 (function branch(x,y,a,len,w,d){const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len,mx=(x+x2)/2+(r()-.5)*len*.25,my=(y+y2)/2+(r()-.5)*len*.15;
  wood+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="url(#bark)" stroke-width="${w.toFixed(1)}" fill="none" stroke-linecap="round"/>`;
  if(d<=1)tips.push([x2,y2]);if(d<=0)return;
  for(const s of d>2?[-1,0,1]:[-1,1]){if(!s&&r()<.4)continue;branch(x2,y2,a+s*(.45+r()*.35)+(r()-.5)*.2-(a+Math.PI/2)*.12,len*(.7+r()*.12),w*.62,d-1)}})(X,Y,-Math.PI/2,stage===1?70:88,stage===1?7:22,depth);
 const greens=["#3f7040","#548a48","#6ea254","#8fbb63"];let leaves="";
 const per=stage===1?5:Math.min(16,Math.round(900/tips.length));
 greens.forEach((g,layer)=>tips.forEach(([x,y])=>{for(let i=0;i<per/4;i++)leaves+=leaf(x+(r()-.5)*44-layer*3,y+(r()-.5)*34-layer*4,r()*360,.7+r()*.7,g)}));
 const spot=i=>{const[x,y]=tips[(i*37+5)%tips.length];return[+(x+(i%3-1)*9).toFixed(1),+(y+(i%2)*14).toFixed(1)]};
 let extra="";for(let i=0;i<Math.min(fruit,24);i++)extra+=peach(...spot(i),1/k*.95);
 for(let i=0;i<blooms;i++)extra+=bloom(...spot(i+29),1.15/k,fresh&&i===blooms-1?"pop":"");
 return soil+`<g class="crown" style="transform-origin:${X}px ${Y}px"><g transform="translate(${X} ${Y}) scale(${k}) translate(${-X} ${-Y})">${wood}${leaves}${extra}</g></g>`}
function scene(mode,{total=0,blooms=0,fruit=0,fresh=false,narrow=false}={}){
 const c=SKY[mode],r=rng(4),night=mode==="night",far=ridge(r,260,190,.56),mid=ridge(r,300,150,.55),near=ridge(r,325,80,.55);
 let s=`<defs>${grad("sk",c.sky)}${grad("fa",c.far)}${grad("mi",c.mid)}${grad("ne",c.near)}${grad("la",c.land)}${grad("wa",c.water)}${grad("bark",["#4d3226","#8a5f45","#5a3b2b"],'gradientUnits="userSpaceOnUse" x1="660" y1="0" x2="740" y2="0"')}
 <radialGradient id="gl"><stop offset="0" stop-color="${c.glow}" stop-opacity=".9"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>
 <radialGradient id="pg" cx=".35" cy=".3"><stop offset="0" stop-color="#ffd88f"/><stop offset=".55" stop-color="#ff9a6c"/><stop offset="1" stop-color="#d9534a"/></radialGradient>
 <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter></defs><rect width="1000" height="460" fill="url(#sk)"/>`;
 if(night)for(let i=0;i<110;i++)s+=dot(r()*1000,r()*240,.4+r()*1.3,"#fff",.4+r()*.6);
 s+=dot(820,105,130,"url(#gl)")+dot(820,105,night?26:34,c.orb)+(night?dot(810,99,6,"#d9d6c4")+dot(830,114,4,"#d9d6c4"):"");
 if(!narrow)[[440,70,1,0],[880,190,.7,25],[610,140,.55,40]].forEach(([x,y,k,d])=>{s+=`<g class="cloud" style="animation-delay:-${d}s" filter="url(#soft)" opacity="${night?.14:.8}" fill="#fff"><ellipse cx="${x}" cy="${y}" rx="${70*k}" ry="${17*k}"/><ellipse cx="${x+25*k}" cy="${y-13*k}" rx="${36*k}" ry="${22*k}"/><ellipse cx="${x-22*k}" cy="${y-7*k}" rx="${30*k}" ry="${17*k}"/></g>`});
 s+=`<path d="${path(far)}" fill="url(#fa)"/>`;
 far.forEach(([x,y],i)=>{if(i&&i<far.length-1&&y<190&&y<=far[i-1][1]&&y<=far[i+1][1])s+=`<path d="M${x} ${y}l${16} ${22}l-9 -4l-5 9l-7 -8l-11 5z" fill="#fff" opacity="${night?.35:.85}"/>`});
 s+=`<path d="${path(mid)}" fill="url(#mi)"/><path d="${path(near)}" fill="url(#ne)"/>`;
 for(let x=-5;x<1010;x+=9+r()*12)s+=pine(x,338+r()*12,20+r()*30,c.pine);
 s+=`<path d="M0 340H1000V410H0Z" fill="url(#wa)"/>`;
 for(let i=0;i<46;i++){const x=r()*1000,y=346+r()*48;s+=`<path d="M${x} ${y}h${12+r()*46}" stroke="#fff" opacity="${.12+r()*.3}" stroke-width="1.2"/>`}
 s+=`<g transform="translate(300 304)"><path d="M0 10h54v28H0z" fill="#8b5a3e"/><path d="M-7 13L27-12L61 13Z" fill="#53343a"/><path d="M40-6h7v12h-7z" fill="#53343a"/><path d="M9 18h11v10H9zM34 18h11v10H34z" fill="${night||mode==="evening"?"#ffd36b":"#f6e3c5"}"/></g>`;
 s+=`<path d="M0 392C150 362 260 405 420 398S650 372 770 392S930 380 1000 370V460H0Z" fill="url(#la)"/>`;
 for(let i=0;i<260;i++){const x=r()*1000,y=405+r()*55;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(r()*6-3).toFixed(1)} -9 ${(r()*10-5).toFixed(1)} -${(8+r()*10).toFixed(1)}" stroke="${c.land[1]}" stroke-width="1.4" fill="none"/>`}
 for(let i=0;i<50;i++)s+=dot(r()*1000,405+r()*50,1.6+r()*1.6,["#fff","#ffd3df","#ffe08a"][i%3],night?.35:.95);
 return s+tree(stageOf(total),blooms,fruit,fresh)}
