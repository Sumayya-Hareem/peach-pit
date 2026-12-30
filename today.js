const $=i=>document.getElementById(i),KEY="pit.today";
function el(t,props={},...kids){const e=Object.assign(document.createElement(t),props);e.append(...kids);return e}
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return ymd(d)};
const TINTS=[["#FFD3C2","#FFA98F"],["#FFEBB0","#FFD36B"],["#D5EFD0","#A6D79F"],["#D6E7FF","#A9C8F5"],["#F0DDF7","#D5B3E8"]];
const IDEAS=["Drink water","Walk","Practise Python","Read a few pages","Practise Mandarin"];
const SKIES={auto:"Auto",morning:"Morning",day:"Day",evening:"Evening",night:"Night"};
let s={name:"",sky:"morning",habits:[],tasks:[]},fresh=false;
function load(){try{s={...s,...JSON.parse(localStorage.getItem(KEY))}}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){alert("This browser couldn't save. Free some space and try again.")}render()}
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function streak(h){let n=0;for(let i=h.done.includes(ago(0))?0:1;h.done.includes(ago(i));i++)n++;return n}
const total=()=>s.habits.reduce((n,h)=>n+h.done.length,0)+s.tasks.filter(t=>t.done).length;
const STAGES=[[0,"A pit in the soil"],[1,"A first sprout"],[10,"A sapling"],[30,"A young tree"],[75,"A peach tree"],[150,"A full orchard tree"]];
function ripe(){try{return Object.values(JSON.parse(localStorage.getItem("drafts.v1"))||{}).filter(x=>!x.gone&&x.status==="shipped").length}catch(e){return 0}}

const circle=(x,y,r,f,c="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${c?` class="${c}"`:""}/>`;
const cloud=(x,y,k,delay)=>`<g class="cloud" style="animation-delay:-${delay}s"><g transform="translate(${x} ${y}) scale(${k})" fill="#fff" opacity=".75">${circle(0,0,22,"#fff")}${circle(28,-10,30,"#fff")}${circle(60,0,22,"#fff")}<rect x="0" y="0" width="60" height="22"/></g></g>`;
function peach(x,y){return `<g transform="translate(${x} ${y})">${circle(0,0,13,"#FF9A76")}${circle(4,-2,8,"#FFB48F")}<path d="M0-12Q-3 0 1 11" stroke="#E5735A" stroke-width="2" fill="none"/><path d="M1-13q10-12 19-3q-10 8-19 3" fill="#5E9B62"/></g>`}
function flower(x,y,c){let p="";for(let i=0;i<5;i++){const a=i*1.2566;p+=circle(x+Math.cos(a)*7,y+Math.sin(a)*7,6,"#FFC1CF")}return `<g class="${c}">${p}${circle(x,y,4,"#FFE08A")}</g>`}
function tree(stage,blooms,fruit){
 const soil=`<ellipse cx="640" cy="392" rx="80" ry="14" fill="#8C6249"/>`;
 if(!stage)return soil+`<path d="M640 368c17 8 19 27 0 30c-19-3-17-22 0-30z" fill="#A66A4A"/><path d="M640 374q-5 11 0 20" stroke="#7A4A33" stroke-width="2" fill="none"/>`;
 if(stage===1)return soil+`<g class="crown"><path d="M640 392v-42" stroke="#5E9B62" stroke-width="6" fill="none"/><path d="M640 356q-32 2-36-26q30-2 36 26M640 350q6-30 38-30q-4 30-38 30" fill="#77B877"/></g>`+Array.from({length:blooms},(_,i)=>flower(590+i*25,378,fresh?"pop":"")).slice(0,5).join("");
 const k=[0,0,.42,.62,.85,1][stage];
 const leaf=[[-100,-205,62,"#6FAE72"],[95,-210,66,"#6FAE72"],[0,-265,88,"#7FBC7C"],[-55,-190,68,"#8CC687"],[50,-185,72,"#77B576"],[-10,-215,70,"#96CD8E"]];
 const spots=[[-90,-235],[60,-275],[-20,-300],[100,-205],[-55,-175],[25,-190],[-120,-190],[5,-245],[75,-165],[-60,-285]];
 let g=`<path d="M-16 0Q-6-70-10-125L-70-180L-60-188L-6-150L-4-200H8L10-145L62-190L72-180L14-122Q8-60 18 0Z" fill="#8A5A44"/>`+leaf.map(l=>circle(...l)).join("");
 g+=spots.slice(0,fruit).map(([x,y])=>peach(x,y)).join("");
 g+=spots.slice().reverse().slice(0,blooms).map(([x,y],i)=>flower(x+22,y+16,fresh&&i===blooms-1?"pop":"")).join("");
 return soil+`<g class="crown"><g transform="translate(640 392) scale(${k})">${g}</g></g>`}
function art(){
 const sky=$("scene").dataset.sky,night=sky==="night",t=total();
 const stage=STAGES.reduce((n,[need],i)=>t>=need?i:n,0),blooms=s.habits.filter(h=>!h.gone&&h.done.includes(ago(0))).length;
 const stars=night?Array.from({length:40},(_,i)=>circle((i*263)%1000,(i*97)%230,i%3?1.4:2.4,"#fff")).join(""):"";
 $("art").setAttribute("viewBox",innerWidth<=760?"440 0 400 440":"0 0 1000 440");
 $("art").innerHTML=stars+circle(850,120,night?34:46,"var(--orb)")+(night?circle(866,108,30,"var(--top)"):"")+(innerWidth<=760?"":cloud(430,75,.7,30)+cloud(820,215,.85,45))+
  `<path d="M0 340Q180 270 380 330T760 320T1000 300V440H0Z" fill="var(--hill)"/><path d="M0 395Q250 355 520 392T1000 378V440H0Z" fill="var(--front)"/>`+tree(stage,blooms,ripe());
 $("stage").textContent=STAGES[stage][1];const n=STAGES[stage+1];
 $("next").textContent=n?`${n[0]-t} more ${n[0]-t===1?"tick":"ticks"} until it grows`:"Fully grown. Keep it blooming.";
 $("art").ariaLabel=`${STAGES[stage][1]} with ${blooms} blossoms for today's habits`}
function render(){
 const now=new Date(),h=now.getHours(),auto=h<5?"night":h<11?"morning":h<17?"day":h<20?"evening":"night",today=ago(0);
 $("scene").dataset.sky=s.sky==="auto"?auto:s.sky;
 $("date").textContent=now.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
 $("greet").textContent=(h<12?"Good morning":h<17?"Good afternoon":"Good evening")+(s.name?", "+s.name:"");
 $("rename").textContent=s.name?"Change name":"Add your name";
 $("skies").replaceChildren(...Object.entries(SKIES).map(([k,v])=>el("button",{textContent:v,ariaPressed:String(s.sky===k),onclick:()=>{s.sky=k;fresh=false;save()}})));
 const live=s.habits.filter(x=>!x.gone),done=live.filter(x=>x.done.includes(today)).length;
 $("hcount").textContent=live.length?`${done} of ${live.length} done`:"Pick one to start";
 $("habits").replaceChildren(...live.map((x,i)=>{const on=x.done.includes(today),[a,b]=TINTS[i%TINTS.length],n=streak(x);
  const tick=el("button",{className:"tick",ariaPressed:String(on),onclick:()=>{x.done=on?x.done.filter(d=>d!==today):[...x.done,today];fresh=!on;save()}},x.name,el("span",{className:"mark",textContent:on?"✓":""}));
  const week=el("span",{className:"week",title:"Last 7 days"},...[6,5,4,3,2,1,0].map(d=>el("i",{className:x.done.includes(ago(d))?"on":""})));
  const rm=el("button",{className:"x",textContent:"Remove",ariaLabel:"Remove "+x.name});rm.onclick=()=>{if(rm.textContent==="Remove")return void(rm.textContent="Tap again");x.gone=true;fresh=false;save()};
  const li=el("li",{},tick,el("div",{className:"meta"},el("span",{textContent:`${n} ${n===1?"day":"days"}`}),week),el("div",{className:"meta"},rm));li.style.setProperty("--a",a);li.style.setProperty("--b",b);return li}));
 $("ideas-h").hidden=!!live.length;$("ideas-h").replaceChildren(...IDEAS.map(n=>el("button",{textContent:"+ "+n,onclick:()=>addHabit(n)})));
 const tasks=s.tasks.filter(t=>!t.done||t.done===today),fin=tasks.filter(t=>t.done).length;
 $("tcount").textContent=tasks.length?`${fin} of ${tasks.length} done`:"";
 $("todo").replaceChildren(...(tasks.length?tasks.map(t=>{const box=el("input",{type:"checkbox",checked:!!t.done,onchange:()=>{t.done=box.checked?today:null;fresh=false;save()}});
  return el("li",{className:t.done?"done":""},el("label",{},box,el("span",{textContent:t.text})),el("button",{className:"x",textContent:"Remove",ariaLabel:"Remove "+t.text,onclick:()=>{s.tasks=s.tasks.filter(y=>y!==t);save()}}))}):[el("li",{textContent:"Nothing planned yet. Unfinished tasks stay here until you tick them."})]));
 art();fresh=false}
function addHabit(name){s.habits.push({id:id(),name,done:[]});save()}
$("habitf").onsubmit=e=>{e.preventDefault();const v=$("habit").value.trim();if(v){$("habit").value="";addHabit(v)}};
$("taskf").onsubmit=e=>{e.preventDefault();const v=$("work").value.trim();if(v){$("work").value="";s.tasks.push({id:id(),text:v,done:null});save()}};
$("rename").onclick=()=>{$("namef").hidden=false;$("rename").hidden=true;$("name").value=s.name;$("name").focus()};
$("namef").onsubmit=e=>{e.preventDefault();s.name=$("name").value.trim();$("namef").hidden=true;$("rename").hidden=false;save()};
addEventListener("storage",()=>{load();render()});
let day=ago(0),hour=new Date().getHours();
setInterval(()=>{if(ago(0)!==day||new Date().getHours()!==hour){day=ago(0);hour=new Date().getHours();render()}},60000);
load();render();
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
addEventListener("resize",art);
