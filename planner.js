const KEY="pit.today",$=i=>document.getElementById(i),view=$("view");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return ymd(d)};
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const nice=(d,o={day:"numeric",month:"short"})=>new Date(d+"T12:00").toLocaleDateString("en-GB",o);
const rs=n=>"Rs "+Math.round(n).toLocaleString("en-PK");
const COMMON=[["💧","Drink water"],["🚶","Morning walk"],["🐍","Practise Python"],["📖","Read 10 pages"],["🀄","Practise Mandarin"],["📝","Journal 5 minutes"],["🧘","Stretch"],["🌙","Sleep before midnight"]];
const TINTS=[["#ffd9ca","#ffab91"],["#ffeeb8","#ffd46e"],["#dcf1d3","#a9d79b"],["#dceaff","#a8c6f3"],["#f2e0f8","#d6b4e7"],["#d5f1ee","#9fd9d2"]];
const BLANK=()=>({name:"",sky:"auto",word:"",habits:[],tasks:[],health:{},workouts:[],goals:[],money:[],savings:[],saveGoal:100000,budget:{Home:20000,Food:15000,Travel:8000,Learning:5000,Other:5000},content:[],board:[],moods:{},resets:{},targets:{water:8,sleep:8,steps:8000,workouts:3}});
let s,fresh=false,month=new Date(),pick=ago(0),picked=null,hfilter="all",editing=false,hday=null;month.setDate(1);
function load(){s=BLANK();try{Object.assign(s,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
 s.targets={...BLANK().targets,...s.targets};
 if(!s.seeded){for(const[icon,name]of COMMON){const h=s.habits.find(x=>x.name.toLowerCase()===name.toLowerCase());if(h)h.icon=h.icon||icon;else s.habits.push({id:"c"+s.habits.length+id(),name,icon,done:[]})}
  s.seeded=1;if(s.sky==="morning")s.sky="auto";store()}}
function store(){try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch(e){alert("This browser is out of space. Remove a few photos from your vision board and try again.");return false}}
function save(){store();render()}
const live=()=>s.habits.filter(h=>!h.gone);
// a task belongs to one day: its planned date, else the day it was added (ids start with the time they were made)
const taskDay=t=>t.due||ymd(new Date(parseInt(String(t.id).slice(0,-4),36)||Date.now()));
const habitDay=()=>hday&&hday<ago(0)?hday:ago(0);
const LEVEL=500,level=p=>Math.floor(p/LEVEL)+1;
function streak(h){let n=0;for(let i=h.done.includes(ago(0))?0:1;h.done.includes(ago(i));i++)n++;return n}
function dayStreak(){const all=new Set(s.habits.flatMap(h=>h.done));let n=0;for(let i=all.has(ago(0))?0:1;all.has(ago(i));i++)n++;return n}
const ticks=()=>s.habits.reduce((n,h)=>n+h.done.length,0)+s.tasks.filter(t=>t.done).length;
const points=()=>s.habits.reduce((n,h)=>n+h.done.length*10,0)+s.tasks.filter(t=>t.done).length*15+s.workouts.length*20;
const ripe=()=>{try{return Object.values(JSON.parse(localStorage.getItem("drafts.v1"))||{}).filter(x=>!x.gone&&x.status==="shipped").length}catch(e){return 0}};
const skyNow=()=>{const h=new Date().getHours();return s.sky!=="auto"?s.sky:h<5?"night":h<11?"morning":h<17?"day":h<20?"evening":"night"};
const day=d=>s.health[d]||{water:0,sleep:0,steps:0};
function setDay(k,v){s.health[ago(0)]={...day(ago(0)),[k]:v};save()}
// small builders
const btn=(a,label,extra="",cls="chip")=>`<button type="button" class="${cls}" data-a="${a}" ${extra}>${label}</button>`;
const panel=(title,note,body,cls="")=>`<section class="panel ${cls}"><div class="ph"><h2>${title}</h2><span>${note}</span></div>${body}</section>`;
const ring=(v,max,big,small)=>`<div class="ring" style="--p:${Math.min(100,v/max*100)}"><div><b>${big}</b><span>${small}</span></div></div>`;
const field=(name,ph,extra="")=>`<input name="${name}" placeholder="${ph}" aria-label="${ph}" ${extra}>`;
const form=(f,body,extra="")=>`<form class="addrow" data-f="${f}" ${extra}>${body}</form>`;
const x=(a,i,label)=>`<button type="button" class="x" data-a="${a}" data-id="${esc(i)}" aria-label="Remove ${esc(label)}">✕</button>`;
const head=(title,sub,right="")=>`<header class="top"><div><h1>${title}</h1><p>${sub}</p></div>${right}</header>`;
const taskRow=t=>`<li class="${t.done?"done":""}"><label><input type="checkbox" data-a="task" data-id="${esc(t.id)}" ${t.done?"checked":""}><span>${esc(t.text)}</span></label>${t.due?`<small>${nice(t.due)}</small>`:""}${x("deltask",t.id,t.text)}</li>`;

const banner=(k,title,sub,art,right="")=>`<header class="banner b-${k}"><div><h1>${title}</h1><p>${sub}</p></div>${right}<div class="float" aria-hidden="true">${art.map(a=>`<span>${a}</span>`).join("")}</div></header>`;
const AREAS=[["💪","Health"],["📚","Studies"],["💼","Job"],["🌱","Personal growth"],["🛠️","Build"]];
const DREAMS=[["🎓","Studies","Get into an MS programme"],["🐍","Studies","Get fluent in Python"],["🀄","Personal growth","Hold a chat in Mandarin"],["🚀","Build","Ship a side project"],["📖","Personal growth","Finish writing a book"],["💪","Health","Move every day"]];
// the suggestion cards at the top: the starters above until she changes them
const dreams=()=>s.dreams||DREAMS;
let carding=false; // the "new card" form is open
const dreamRow=()=>`<div class="dream">${dreams().map(([e,a,t],i)=>`<div class="card" style="--a:${TINTS[i%TINTS.length][0]};--b:${TINTS[i%TINTS.length][1]}"><button type="button" data-a="dream" data-id="${i}"><b>${esc(e)}</b><span>${esc(t)}</span><small>${esc(a)}</small></button>${x("deldream",i,t+" card")}</div>`).join("")}<div class="card new">${btn("carding","<b>＋</b><span>Add a card</span>",'data-id="1"',"")}</div></div>`+
 (carding?panel("New card","",form("card",field("title","Goal on the card","required maxlength=60")+`<select name="area" aria-label="Area">${AREAS.map(([e,a])=>`<option value="${a}">${e} ${a}</option>`).join("")}</select>`+field("icon","Emoji (optional)","maxlength=8")+`<button class="btn">Add card</button>${btn("carding","Cancel",'data-id=""')}`)):"");
// goals: a whole goal, its sub-goals (kept in g.steps), and optional steps under each sub-goal.
// Every step counts once; a sub-goal with no steps counts once by itself.
const parts=q=>q.steps?.length?q.steps:[q];
const tally=list=>{const all=list.flatMap(parts),k=all.filter(q=>q.done).length;return{k,n:all.length,p:all.length?Math.floor(k/all.length*100):0}};
let dating=null; // goal whose target date is being edited
let naming=null; // goal whose own name is being typed, e.g. which side project
const breaking=new Set(); // sub-goals with the "add a step" box open
const stepBox=q=>`<li class="${q.done?"done":""}"><label><input type="checkbox" data-a="step" data-id="${esc(q.id)}" ${q.done?"checked":""}><span>${esc(q.text)}</span></label>${x("delstep",q.id,q.text)}</li>`;
function subGoal(q){const has=q.steps?.length,t=tally([q]),shut=has&&q.closed,open=!shut&&(has||breaking.has(q.id));
 return `<li class="sub ${t.p===100?"done":""}"><div class="sub-head">${has?`<b class="sub-name">${esc(q.text)}</b><em>${t.k} of ${t.n} steps, ${t.p}%</em>${btn("fold",shut?"Show steps ▸":"Hide steps ▾",`data-id="${esc(q.id)}" aria-expanded="${!shut}"`)}`:`<label><input type="checkbox" data-a="step" data-id="${esc(q.id)}" ${q.done?"checked":""}><span class="sub-name">${esc(q.text)}</span></label>${open?"":btn("breakdown","Break into steps",`data-id="${esc(q.id)}"`)}`}${x("delsub",q.id,q.text)}</div>
 ${has?`<div class="track"><i style="width:${t.p}%"></i></div>${shut?"":`<ul class="list">${q.steps.map(stepBox).join("")}</ul>`}`:""}${open?form("step",field("text","Add a step","required maxlength=100")+`<button class="btn">Add step</button>`,`data-id="${esc(q.id)}"`):""}</li>`}
function celebrate(g,q){if(tally(g.steps).p===100){party(true);cheer("Summit reached! 🏆")}else{party();cheer(tally([q]).p===100?"Sub-goal done! 🎉":"Higher up the mountain 🧗‍♀️")}}
const findSub=i=>s.goals.flatMap(g=>g.steps).find(q=>q.id===i);

// sleep clock: a 12 hour dial you can click
let hand="bed";
const mins=v=>v?+v.slice(0,2)*60+ +v.slice(3):null;
const hm=m=>String(Math.floor(m/60)%24).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const pt=(m,r)=>{const a=(m%720)/720*2*Math.PI;return[(120+Math.sin(a)*r).toFixed(1),(120-Math.cos(a)*r).toFixed(1)]};
function setSleep(k,v){const t=ago(0),d={...day(t),[k]:v};if(d.bed&&d.wake)d.sleep=Math.round((mins(d.wake)-mins(d.bed)+1440)%1440/15)/4;s.health[t]=d}
function sleepClock(d){const b=mins(d.bed),w=mins(d.wake),cur=hand==="bed"?b:w;
 let face=`<defs><linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3d6"/><stop offset=".45" stop-color="#c99a5b"/><stop offset="1" stop-color="#7a5230"/></linearGradient><radialGradient id="dial" cx=".4" cy=".35"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#f1e6d6"/></radialGradient></defs><circle cx="120" cy="120" r="118" fill="url(#rim)"/><circle cx="120" cy="120" r="106" fill="url(#dial)" stroke="#8a6238" stroke-width="2"/>`;
 for(let i=0;i<60;i++){const[x1,y1]=pt(i*12,101),[x2,y2]=pt(i*12,i%5?97:92);face+=`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#4a3529" stroke-width="${i%5?1:2.5}"/>`}
 for(let h=1;h<=12;h++){const[x,y]=pt(h*60,78);face+=`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="700" fill="#43261f" font-family="Tinos,serif">${h}</text>`}
 if(b!==null&&w!==null){const span=(w-b+1440)%1440;if(span<720){const[x1,y1]=pt(b,60),[x2,y2]=pt(w,60);face+=`<path d="M${x1} ${y1}A60 60 0 ${span>360?1:0} 1 ${x2} ${y2}" stroke="#8f7ae0" stroke-width="10" fill="none" opacity=".4" stroke-linecap="round"/>`}}
 for(const[v,c,len,icon]of[[b,"#5b4bb7",52,"🌙"],[w,"#e8772e",66,"☀️"]])if(v!==null){const[x,y]=pt(v,len);face+=`<path d="M120 120L${x} ${y}" stroke="${c}" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="13">${icon}</text>`}
 face+=`<circle cx="120" cy="120" r="7" fill="#43261f"/><ellipse cx="90" cy="68" rx="55" ry="30" fill="#fff" opacity=".22" transform="rotate(-35 90 68)"/>`;
 return `<div class="sleep"><div><svg id="clock" viewBox="0 0 240 240" role="img" aria-label="Sleep clock. Click to set the chosen time, or use the time boxes.">${face}</svg></div><div class="set"><p class="num"><b>${d.sleep||"–"}</b> hours slept</p>
 <div class="seg">${btn("hand","🌙 Fell asleep",`data-id="bed" aria-pressed="${hand==="bed"}"`)}${btn("hand","☀️ Woke up",`data-id="wake" aria-pressed="${hand==="wake"}"`)}${cur!==null?btn("ampm",cur<720?"AM ⇄":"PM ⇄"):""}</div>
 <div class="times"><label>Fell asleep<input type="time" value="${esc(d.bed||"")}" data-c="bed"></label><label>Woke up<input type="time" value="${esc(d.wake||"")}" data-c="wake"></label></div>
 <label>Or type the hours<input type="number" min="0" max="16" step="0.25" value="${d.sleep||""}" data-c="sleep"></label>
 <label>Or slide<input type="range" min="0" max="12" step="0.25" value="${d.sleep}" data-c="sleep"></label></div></div>`}
view.addEventListener("click",e=>{const c=e.target.closest("#clock");if(!c)return;const r=c.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
 let m=Math.round((Math.atan2(dx,-dy)/(2*Math.PI)*720+720)%720/5)*5%720;
 const h=Math.floor(m/60),old=mins(day(ago(0))[hand]),pm=old!==null?old>=720:hand==="bed"&&h>=6;
 setSleep(hand,hm(m+(pm?720:0)));if(hand==="bed")hand="wake";save()});
// little celebrations
function party(big){if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;const box=document.body.appendChild(document.createElement("div"));box.className="confetti";
 box.innerHTML=Array.from({length:big?90:30},()=>`<i style="left:${Math.random()*100}%;--c:${["#ff8a65","#ffd54f","#81c784","#64b5f6","#ba68c8","#f06292"][Math.random()*6|0]};animation-delay:${Math.random()*.4}s;--x:${Math.random()*200-100}px"></i>`).join("");setTimeout(()=>box.remove(),2600)}
function cheer(text){document.querySelector(".toast:not(#toast)")?.remove();const t=document.body.appendChild(document.createElement("div"));t.className="toast";t.setAttribute("role","status");t.textContent=text;setTimeout(()=>t.remove(),2600)}
// calendar heading: arrows around a month and a year dropdown
function monthBar(){const y=month.getFullYear(),now=new Date().getFullYear(),from=Math.min(2026,y),to=Math.max(now+5,y);
 return `<span class="monthbar">${btn("month","‹",'data-id="-1" aria-label="Previous month"')}<select data-c="cmonth" aria-label="Month">${Array.from({length:12},(_,m)=>`<option value="${m}"${m===month.getMonth()?" selected":""}>${new Date(2027,m,1).toLocaleDateString("en-GB",{month:"long"})}</option>`).join("")}</select><select data-c="cyear" aria-label="Year">${Array.from({length:to-from+1},(_,i)=>`<option${from+i===y?" selected":""}>${from+i}</option>`).join("")}</select>${btn("month","›",'data-id="1" aria-label="Next month"')}</span>`}
// the day panel follows the month on screen: today if it's in view, else the 1st
function showMonth(y,m){month=new Date(y,m,1);const t=ago(0),first=ymd(month);pick=t.slice(0,7)===first.slice(0,7)?t:first}
const PAGES={
today(){const h=new Date().getHours(),t=ago(0),all=live(),done=all.filter(q=>q.done.includes(t)).length,total=ticks(),st=stageOf(total),next=STAGES[st+1];
 const hd=habitDay(),past=hd!==t,hdone=all.filter(q=>q.done.includes(hd)).length,shown=all.filter(q=>hfilter==="all"||(hfilter==="done")===q.done.includes(hd));
 const tasks=s.tasks.filter(q=>taskDay(q)===t),d=day(t),ds=dayStreak(),p=points(),narrow=innerWidth<=760;
 return `<section class="scene ${skyNow()==="night"?"dark":""}"><svg class="art" viewBox="${narrow?"520 0 360 460":"0 0 1000 460"}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${STAGES[st][1]} in a mountain valley">${scene(skyNow(),{total,blooms:done,fruit:ripe(),fresh,narrow})}</svg>
 <div class="hello"><p>${new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}</p><h1>${h<12?"Good morning":h<17?"Good afternoon":"Good evening"}${s.name?",<br>"+esc(s.name):""}</h1>${s.word?`<p>My word for the year is <em>${esc(s.word)}</em></p>`:`<p><a href="#settings">${s.name?"Add your word for the year":"Set your name and word for the year"}</a></p>`}</div>
 <div class="pills"><span>🔥 ${ds} day streak</span><a href="#level" title="See how levels work">✨ Level ${level(p)}, ${p.toLocaleString()} points ›</a></div>
 <div class="skies" role="group" aria-label="Sky">${["auto","morning","day","evening","night"].map(k=>btn("sky",k[0].toUpperCase()+k.slice(1),`data-id="${k}" aria-pressed="${s.sky===k}"`,"")).join("")}</div>
 <div class="grow"><b>${STAGES[st][1]}</b><span>${next?`${next[0]-total} more ${next[0]-total===1?"tick":"ticks"} until it grows`:"Fully grown"}</span></div></section>
 ${panel(past?`Habits for ${nice(hd,{weekday:"long",day:"numeric",month:"long"})}`:"Today's habits",`${hdone} of ${all.length} done`,`<div class="days" role="group" aria-label="Day to fill in">${[6,5,4,3,2,1,0].map(k=>btn("hday",`<small>${k?nice(ago(k),{weekday:"short"}):"Today"}</small>${nice(ago(k),{day:"numeric"})}`,`data-id="${ago(k)}" aria-pressed="${hd===ago(k)}"`,"")).join("")}<label>Older day<input type="date" max="${t}" value="${hd}" data-c="hday"></label></div>${past?`<p class="backfill">You are filling in an earlier day. ${btn("hday","Back to today",`data-id="${t}"`)}</p>`:""}<div class="row2"><div class="seg">${["all","todo","done"].map(k=>btn("hfilter",{all:"All",todo:"To do",done:"Done"}[k],`data-id="${k}" aria-pressed="${hfilter===k}"`)).join("")}</div>${btn("edit",editing?"Finish editing":"Edit habits")}</div>
 <ul class="habits">${shown.map(q=>{const i=all.indexOf(q),[a,b]=TINTS[i%TINTS.length],on=q.done.includes(hd),n=streak(q);return `<li style="--a:${a};--b:${b}"><button type="button" class="tick" data-a="tick" data-id="${esc(q.id)}" aria-pressed="${on}"><span class="ico">${esc(q.icon||"🌱")}</span><span class="mark">${on?"✓":""}</span><span class="hn">${esc(q.name)}</span></button><div class="meta"><span>🔥 ${n} ${n===1?"day":"days"}</span><span class="week" title="Last 7 days">${[6,5,4,3,2,1,0].map(k=>`<i class="${q.done.includes(ago(k))?"on":""}"></i>`).join("")}</span></div>${editing?btn("delhabit","Remove",`data-id="${esc(q.id)}"`):""}</li>`}).join("")||"<li class='none'>Nothing in this list.</li>"}</ul>
 ${editing?form("habit",field("name","A new habit","required maxlength=40")+`<button class="btn">Add habit</button>`):""}`)}
 <div class="g2">${panel("Today's work",tasks.length?`${tasks.filter(q=>q.done).length} of ${tasks.length} done`:"",`<ul class="list">${tasks.map(taskRow).join("")||"<li>Nothing planned yet. Add one thing below.</li>"}</ul>${form("task",field("text","One thing to get done","required maxlength=140")+`<button class="btn">Add task</button>`)}`)}
 ${panel("How are you today?","colours your year in dots",`<div class="moods">${["😞","😕","😐","🙂","😄"].map((m,i)=>btn("mood",m,`data-id="${i+1}" aria-pressed="${s.moods[t]===i+1}" aria-label="Mood ${i+1} of 5"`,"mood")).join("")}</div><div class="glance"><a href="#health"><b>${d.water}</b>glasses of water</a><a href="#health"><b>${d.sleep||"–"}</b>hours of sleep</a><a href="#health"><b>${d.steps.toLocaleString()}</b>steps</a></div>`)}</div>`},

calendar(){const y=month.getFullYear(),m=month.getMonth(),lead=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();let cells="<i></i>".repeat(lead);
 for(let d=1;d<=n;d++){const k=ymd(new Date(y,m,d)),due=s.tasks.filter(q=>taskDay(q)===k),ht=live().filter(h=>h.done.includes(k)).length;
  cells+=`<button type="button" data-a="pick" data-id="${k}" class="${k===ago(0)?"now":""}" aria-pressed="${k===pick}"><b>${d}</b>${due.slice(0,2).map(q=>`<small class="${q.done?"done":""}">${esc(q.text)}</small>`).join("")}${due.length>2?`<small>+${due.length-2} more</small>`:""}${ht?`<em>${ht} ✓</em>`:""}</button>`}
 const due=s.tasks.filter(q=>taskDay(q)===pick);
 return banner("calendar","Calendar",monthBar(),["🗓️","📌","⏰","🎈"])+
 `<div class="g31">${panel("Month","✓ counts habits done",`<div class="cal">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`<span>${d}</span>`).join("")}${cells}</div>`)}${panel(nice(pick,{weekday:"long",day:"numeric",month:"long"}),"",`<ul class="list">${due.map(taskRow).join("")||"<li>No plans for this day.</li>"}</ul>${form("event",field("text","Plan something","required maxlength=140")+`<button class="btn">Add</button>`)}`)}</div>`},

health(){return ""}, // drawn by health/index.js

level(){const p=points(),L=level(p),into=p%LEVEL,rows=[["Habit ticked",10,s.habits.reduce((n,h)=>n+h.done.length,0)],["Task finished",15,s.tasks.filter(q=>q.done).length],["Workout logged",20,s.workouts.length]];
 return banner("goals",`Level ${L}`,`${p.toLocaleString()} points. ${(LEVEL-into).toLocaleString()} more to reach level ${L+1}.`,["✨","🌟","🍑","🏆"],'<a class="btn" href="#today">Back to Today</a>')+
 panel(`On the way to level ${L+1}`,`${into} of ${LEVEL}`,`<div class="track"><i style="width:${into/LEVEL*100}%"></i></div><p>Every level takes ${LEVEL} points.</p>`)+
 `<div class="g2">${panel("How you earn points","",`<table class="pts"><tr><th>What you do</th><th>Points</th><th>So far</th><th>Total</th></tr>${rows.map(([n,w,c])=>`<tr><td>${n}</td><td>${w}</td><td>${c}</td><td>${(w*c).toLocaleString()}</td></tr>`).join("")}</table><p>Unticking something takes its points back. Ticks on the Health page don't count towards levels.</p>`)}
 ${panel("Levels","",`<table class="pts"><tr><th>Level</th><th>Points needed</th></tr>${[0,1,2,3,4,5].map(k=>Math.max(1,L-2)+k).map(n=>`<tr class="${n===L?"you":""}"><td>${n}${n===L?" (you)":""}</td><td>${((n-1)*LEVEL).toLocaleString()}</td></tr>`).join("")}</table>`)}</div>`},

goals(){const done=s.goals.filter(g=>tally(g.steps).p===100);
 return banner("goals","Goals",s.goals.length?`${s.goals.length} ${s.goals.length===1?"mountain":"mountains"} to climb, ${done.length} conquered.`:"Which mountain are you climbing in 2027?",["🏔️","🚩","🏆","✨"])+
 dreamRow()+
 panel("Dream up your own","",form("goal",field("title","I want to…","required maxlength=100")+`<select name="area" aria-label="Area">${AREAS.map(([e,a])=>`<option value="${a}">${e} ${a}</option>`).join("")}</select>`+field("by","Target date","type=date")+`<button class="btn">Start climbing 🚩</button>`))+
 `<div class="mountains">${s.goals.map((g,i)=>{const{k,n,p}=tally(g.steps),icon=(AREAS.find(a=>a[1]===g.area)||AREAS[4])[0],left=g.by?Math.ceil((new Date(g.by)-new Date(ago(0)))/864e5):null;
  const px=30+p/100*150,py=122-p/100*96;
  return `<section class="panel goal ${p===100?"won":""}" style="--a:${TINTS[i%6][0]};--b:${TINTS[i%6][1]}"><div class="ph"><h2>${icon} ${esc(g.title)}${g.name?`: <em class="gname">${esc(g.name)}</em>`:""}</h2>${x("delgoal",g.id,g.title)}</div>
  ${naming===g.id?form("name",field("name",g.area==="Build"?"Which project is it?":"Give this goal a name",`value="${esc(g.name||"")}" maxlength=60`)+`<button class="btn">Save name</button>${btn("naming","Cancel",'data-id=""')}`,`data-id="${esc(g.id)}"`):`<div>${btn("naming",g.name?"Rename":g.area==="Build"?"Name your project":"Add a name",`data-id="${esc(g.id)}"`)}</div>`}
  <div class="whole"><div><svg class="peak" viewBox="0 0 360 140" role="img" aria-label="${p}% of the way up"><path d="M0 140L180 22L360 140Z" fill="var(--b)"/><path d="M180 22L150 42l16-4 12 10 14-10 20 4z" fill="#fff"/><path d="M30 122L180 26" stroke="#fff" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round" fill="none"/><text x="180" y="22" font-size="22">${p===100?"🏆":"🚩"}</text><text x="${px-12}" y="${py+6}" font-size="26">🧗‍♀️</text></svg>
  <p class="pct"><b>${p}%</b> ${p===100?"You did it! 🎉":n?`${k} of ${n} done`:"Add your first sub-goal"}${left===null?"":left<0?", past the target date":`, ${left} days left`}</p>
  ${dating===g.id?form("by",`<label>Target date<input type="date" name="by" value="${esc(g.by)}"></label><button class="btn">Save date</button>${btn("dating","Cancel",'data-id=""')}`,`data-id="${esc(g.id)}"`):`<div class="by">${g.by?`<span>Target: ${nice(g.by,{day:"numeric",month:"short",year:"numeric"})}</span>`:""}${btn("dating",g.by?"Change date":"Add a target date",`data-id="${esc(g.id)}"`)}</div>`}</div>
  <div><h3>Sub-goals</h3><ul class="subs">${g.steps.map(subGoal).join("")}</ul>${form("sub",field("text","Add a sub-goal","required maxlength=100")+`<button class="btn">Add sub-goal</button>`,`data-id="${esc(g.id)}"`)}</div></div></section>`}).join("")}</div>`},

money(){return ""}, // drawn by money.js

content(){const cols=["Idea","Drafting","Ready","Posted"];
 return banner("content","Content","From a spark to posted.",["🎬","✍️","📸","🚀"])+panel("New piece","",form("content",field("title","What is it about?","required maxlength=100")+`<select name="where" aria-label="Where">${["LinkedIn","Instagram","YouTube","Book","Other"].map(v=>`<option>${v}</option>`).join("")}</select>`+field("date","Publish date","type=date")+`<button class="btn">Add</button>`))+
 `<div class="board4">${cols.map((c,i)=>panel(c,s.content.filter(q=>q.col===i).length,`<ul class="cards2">${s.content.filter(q=>q.col===i).map(q=>`<li><b>${esc(q.title)}</b><small>${esc(q.where)}${q.date?", "+nice(q.date):""}</small><div class="seg">${i?btn("move","‹",`data-id="${esc(q.id)}" data-v="-1" aria-label="Move back"`):""}${i<3?btn("move",cols[i+1]+" ›",`data-id="${esc(q.id)}" data-v="1"`):""}${x("delcontent",q.id,q.title)}</div></li>`).join("")}</ul>`)).join("")}</div>`},

vision(){return banner("vision","Vision board","Pin up the life you are building.",["🌈","💫","✈️","🏡"])+`<div class="toolbar"><label class="btn file">Add photos<input type="file" accept="image/*" multiple data-c="photo"></label>${form("note",field("text","A note or a word","required maxlength=80")+`<button class="btn">Add note</button><button class="btn ghost" name="word" value="1">Add as word</button>`)}<div class="stickers">${["⭐","💗","✨","☀️","🌙","🦋","✈️","🌴","🏡","💻","🎓","📚","🚗","🏔️","🍑"].map(e=>btn("sticker",e,`data-id="${e}" aria-label="Add ${e}"`,"")).join("")}</div><div class="seg">${btn("zoom","➖ Smaller",`data-id="-1" ${picked?"":"disabled"}`)}${btn("zoom","➕ Bigger",`data-id="1" ${picked?"":"disabled"}`)}${btn("delpick","🗑️ Delete",picked?"":"disabled")}<small>Click something, then resize it here, drag its corner dot, or scroll over it.</small></div></div>
 <div class="cork">${s.board.map(q=>`<div class="it ${q.kind} ${q.id===picked?"sel":""}" data-item="${esc(q.id)}" tabindex="0" style="left:${+q.x}%;top:${+q.y}px;--r:${+q.r}deg;--z:${+q.z||1}">${q.kind==="photo"&&String(q.src).startsWith("data:image/")?`<img src="${esc(q.src)}" alt="" draggable="false">`:esc(q.text)}<i class="grip" aria-hidden="true"></i></div>`).join("")||"<p>Add photos of places, people and things you're working towards.</p>"}</div>`},

year(){const y=new Date().getFullYear(),t=ago(0),first=new Date(y,0,1);let out="";
 for(let m=0;m<12;m++){const n=new Date(y,m+1,0).getDate();let dots="";for(let d=1;d<=n;d++){const k=ymd(new Date(y,m,d)),mood=s.moods[k],c=live().filter(h=>h.done.includes(k)).length;dots+=`<i class="${mood?"m"+mood:c?"h":k>t?"f":""} ${k===t?"now":""}" title="${nice(k)}: ${c} habits"></i>`}out+=`<div><span>${first.toLocaleDateString("en-GB",{month:"short"})}</span>${dots}</div>`;first.setMonth(m+1)}
 const passed=Math.floor((new Date(t)-new Date(y+"-01-01"))/864e5)+1,total=(new Date(y+1,0,1)-new Date(y,0,1))/864e5;
 return banner("year","Year in dots",`Day ${passed} of ${Math.round(total)} in ${y}`,["🌸","☀️","🍂","❄️"])+panel("Every day, one dot","colour shows your mood",`<div class="dots">${out}</div><p class="key"><i class="m1"></i>Rough<i class="m2"></i>Low<i class="m3"></i>Okay<i class="m4"></i>Good<i class="m5"></i>Great<i class="h"></i>Habits, no mood</p>`)},

reset(){const k=ago(0).slice(0,7),r=s.resets[k]||{},pm=live().reduce((a,h)=>a+h.done.filter(d=>d.startsWith(k)).length,0);
 return banner("reset","Monthly reset","Take a breath, then start fresh.",["🌿","🫧","🕯️","🌷"])+`<div class="glance wide"><a href="#today"><b>${pm}</b>habit ticks</a><a href="#calendar"><b>${s.tasks.filter(q=>q.done&&q.done.startsWith(k)).length}</b>tasks done</a><a href="#health"><b>${s.workouts.filter(w=>w.date.startsWith(k)).length}</b>workouts</a></div>`+
 `<div class="g2">${[["wins","What went well?"],["hard","What was hard?"],["drop","What will you let go?"],["focus","One focus for next month"]].map(([f,q])=>panel(q,"",`<textarea rows="5" data-c="reset" data-id="${f}" aria-label="${q}">${esc(r[f])}</textarea>`)).join("")}</div>`},

settings(){const g=s.targets;return banner("reset","Settings","Saved on this laptop only.",["⚙️","🍑","🎨","🔒"])+panel("You","",form("me",`<label>Your name${field("name","Name",`value="${esc(s.name)}" maxlength=30`)}</label><label>Word for the year${field("word","Word",`value="${esc(s.word)}" maxlength=20`)}</label><button class="btn">Save</button>`))+
 panel("Daily targets","",form("targets",[["sleep","Hours of sleep"],["workouts","Workouts a week"]].map(([k,l])=>`<label>${l}<input type="number" min="1" name="${k}" value="${+g[k]}" required></label>`).join("")+`<button class="btn">Save targets</button>`))+
 panel("Keep a copy","","<p>Clearing your browser data removes everything, so download a backup now and then.</p><a class='btn' href='backup.html'>Go to Backup</a>")}
};
const route=()=>{const p=location.hash.slice(1).split("/")[0];return PAGES[p]?p:"today"};
function render(){const a=document.activeElement,key=a&&a.dataset&&a.dataset.a?`[data-a="${a.dataset.a}"]${a.dataset.id?`[data-id="${CSS.escape(a.dataset.id)}"]`:""}`:null;
 view.innerHTML=PAGES[route()]();document.title=({today:"Today",money:"Money",vision:"Vision board",year:"Year in dots",reset:"Monthly reset"}[route()]||route()[0].toUpperCase()+route().slice(1))+" · Peach Pit";
 if(key)view.querySelector(key)?.focus({preventScroll:true});fresh=false}
const drop=(k,i)=>s[k]=s[k].filter(q=>q.id!==i);
const STOP=Symbol();
const ACT={sky:i=>s.sky=i,hfilter:i=>hfilter=i,edit:()=>{editing=!editing},hday:i=>{hday=i===ago(0)?null:i},tick:i=>{const h=s.habits.find(q=>q.id===i),t=habitDay(),on=h.done.includes(t);h.done=on?h.done.filter(d=>d!==t):[...h.done,t];fresh=!on&&t===ago(0);if(!on&&t!==ago(0))cheer(`Added to ${nice(t)} ✓`);else if(!on){const all=live().every(q=>q.done.includes(t));party(all);cheer(all?"Every habit done today! 🏆":["Lovely! 🌸","Your tree felt that 🍑","One more blossom ✨","Look at you go! 🎉"][Math.random()*4|0])}},
 delhabit:i=>s.habits.find(q=>q.id===i).gone=true,task:i=>{const t=s.tasks.find(q=>q.id===i);t.done=t.done?null:ago(0)},deltask:i=>drop("tasks",i),mood:i=>s.moods[ago(0)]=+i,
 month:i=>showMonth(month.getFullYear(),month.getMonth()+ +i),pick:i=>pick=i,water:i=>{const n=Math.max(0,day(ago(0)).water+ +i);s.health[ago(0)]={...day(ago(0)),water:n};if(+i>0&&n===s.targets.water){party(true);cheer("Water goal reached! 💧")}},steps:i=>s.health[ago(0)]={...day(ago(0)),steps:+i?day(ago(0)).steps+ +i:0},
 delworkout:i=>drop("workouts",i),delgoal:(i,b)=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Tap again";return STOP}drop("goals",i)},step:i=>{for(const g of s.goals)for(const q of g.steps){if(q.id===i&&!q.steps?.length){q.done=!q.done;if(q.done)celebrate(g,q);return}const st=q.steps?.find(z=>z.id===i);if(st){st.done=!st.done;q.done=q.steps.every(z=>z.done);if(st.done)celebrate(g,q);return}}},
 dating:i=>{dating=i||null;render();if(i)view.querySelector(`[data-f="by"] input`)?.focus();return STOP},
 fold:i=>{const q=findSub(i);q.closed=!q.closed},
 naming:i=>{naming=i||null;render();if(i)view.querySelector(`[data-f="name"] input`)?.focus();return STOP},
 breakdown:i=>{breaking.add(i);save();view.querySelector(`[data-f="step"][data-id="${CSS.escape(i)}"] input`)?.focus();return STOP},
 delsub:(i,b)=>{if(findSub(i)?.steps?.length&&!b.dataset.sure){b.dataset.sure=1;b.textContent="Tap again";return STOP}breaking.delete(i);for(const g of s.goals)g.steps=g.steps.filter(q=>q.id!==i)},
 delstep:i=>{for(const g of s.goals)for(const q of g.steps)if(q.steps?.some(z=>z.id===i)){q.steps=q.steps.filter(z=>z.id!==i);q.done=q.steps.length>0&&q.steps.every(z=>z.done);if(!q.steps.length)breaking.add(q.id)}},
 deldream:i=>{s.dreams=dreams().filter((_,n)=>n!==+i)},
 carding:i=>{carding=!!i;render();if(i)view.querySelector(`[data-f="card"] input`)?.focus();return STOP},
 dream:i=>{const[,area,title]=dreams()[i];if(s.goals.some(g=>g.title===title)){cheer("Already on your list 🚩");return}const g={id:id(),title,area,by:"",steps:[]};s.goals.push(g);if(area==="Build")naming=g.id;party();cheer(area==="Build"?"New mountain added. Which project is it?":"New mountain added. What is step one?")},
 hand:i=>{hand=i},ampm:()=>{const v=mins(day(ago(0))[hand]);setSleep(hand,hm((v+720)%1440))},zoom:i=>{const q=s.board.find(b=>b.id===picked);if(q)q.z=Math.max(.4,Math.min(5,(q.z||1)*(+i>0?1.25:.8)))},
 move:(i,b)=>s.content.find(q=>q.id===i).col+=+b.dataset.v,delcontent:i=>drop("content",i),sticker:i=>add("sticker",{text:i}),delpick:()=>{drop("board",picked);picked=null}};
function add(kind,o){const n=s.board.length;s.board.push({id:id(),kind,x:4+(n*23)%72,y:20+(n*67)%330,r:(n*37)%9-4,...o})}
view.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||b.type==="checkbox")return;const r=ACT[b.dataset.a](b.dataset.id,b);if(r!==STOP)save()});
view.addEventListener("change",async e=>{const t=e.target,c=t.dataset.c;
 if(t.type==="checkbox"){ACT[t.dataset.a](t.dataset.id);return save()}
 if(c==="sleep"){const d=ago(0);s.health[d]={...day(d),sleep:Math.max(0,Math.min(16,+t.value||0)),bed:"",wake:""};save()}
 if(c==="bed"||c==="wake"){setSleep(c,t.value);save()}
 if(c==="cmonth"||c==="cyear"){showMonth(c==="cyear"?+t.value:month.getFullYear(),c==="cmonth"?+t.value:month.getMonth());render();view.querySelector(`[data-c="${c}"]`).focus()}
 if(c==="hday"){hday=t.value&&t.value<ago(0)?t.value:null;render()}
 if(c==="reset"){const k=ago(0).slice(0,7);s.resets[k]={...s.resets[k],[t.dataset.id]:t.value};store()}
 if(c==="photo"){for(const f of t.files){try{const img=await createImageBitmap(f),k=Math.min(1,700/Math.max(img.width,img.height)),cv=Object.assign(document.createElement("canvas"),{width:img.width*k,height:img.height*k});cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);add("photo",{src:cv.toDataURL("image/jpeg",.8)});if(!store()){s.board.pop();break}}catch(err){alert("Couldn't read "+f.name+". Try a JPG or PNG.")}}render()}});
view.addEventListener("submit",e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),t=ago(0),k=f.dataset.f;for(const n in v)v[n]=v[n].trim();
 if(k==="steps")s.health[t]={...day(t),steps:Math.max(0,+v.n||0)};
 if(k==="habit"&&v.name)s.habits.push({id:id(),name:v.name,icon:"🌱",done:[]});
 if(k==="task"&&v.text)s.tasks.push({id:id(),text:v.text,done:null});
 if(k==="event"&&v.text)s.tasks.push({id:id(),text:v.text,done:null,due:pick});
 if(k==="workout")s.workouts.push({id:id(),date:t,kind:v.kind,min:+v.min});
 if(k==="goal"&&v.title)s.goals.push({id:id(),...v,steps:[]});
 if(k==="by"){s.goals.find(g=>g.id===f.dataset.id).by=v.by;dating=null}
 if(k==="name"){s.goals.find(g=>g.id===f.dataset.id).name=v.name;naming=null}
 if(k==="card"&&v.title){s.dreams=[...dreams(),[v.icon||(AREAS.find(a=>a[1]===v.area)||AREAS[4])[0],v.area,v.title]];carding=false}
 if(k==="sub"&&v.text)s.goals.find(g=>g.id===f.dataset.id).steps.push({id:id(),text:v.text,done:false});
 if(k==="step"&&v.text){const q=findSub(f.dataset.id);q.steps=[...q.steps||[],{id:id(),text:v.text,done:false}];q.done=false}
 if(k==="content"&&v.title)s.content.push({id:id(),...v,col:0});
 if(k==="note"&&v.text)add(e.submitter?.name==="word"?"word":"note",{text:v.text});
 if(k==="me"){s.name=v.name;s.word=v.word}
 if(k==="targets"){for(const n of["sleep","workouts"])s.targets[n]=+v[n]}
 f.reset();save();
 if(k==="sub"||k==="step")view.querySelector(`[data-f="${k}"][data-id="${CSS.escape(f.dataset.id)}"] input`)?.focus({preventScroll:true})});
// vision board dragging
let drag=null,grow=null;
view.addEventListener("pointerdown",e=>{const it=e.target.closest("[data-item]");if(!it)return;const q=s.board.find(b=>b.id===it.dataset.item),box=it.parentElement.getBoundingClientRect();
 view.querySelector(".it.sel")?.classList.remove("sel");it.classList.add("sel");picked=q.id;view.querySelectorAll('[data-a="delpick"],[data-a="zoom"]').forEach(b=>b.disabled=false);
 if(e.target.closest(".grip")){const r=it.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;grow={it,q,cx,cy,d:Math.hypot(e.clientX-cx,e.clientY-cy)||1,z:q.z||1};it.setPointerCapture(e.pointerId);return}
 drag={it,q,box,dx:e.clientX-it.offsetLeft,dy:e.clientY-it.offsetTop};it.setPointerCapture(e.pointerId)});
view.addEventListener("pointermove",e=>{if(grow)return size(grow.it,grow.q,grow.z*Math.hypot(e.clientX-grow.cx,e.clientY-grow.cy)/grow.d);if(!drag)return;const{it,q,box,dx,dy}=drag;q.x=Math.max(0,Math.min(92,(e.clientX-dx)/box.width*100));q.y=Math.max(0,Math.min(box.height-60,e.clientY-dy));it.style.left=q.x+"%";it.style.top=q.y+"px"});
view.addEventListener("pointerup",()=>{if(drag||grow){drag=grow=null;store()}});
const size=(it,q,z)=>{q.z=Math.max(.4,Math.min(5,z));it.style.setProperty("--z",q.z)};
view.addEventListener("wheel",e=>{const it=e.target.closest(".it.sel");if(!it)return;e.preventDefault();size(it,s.board.find(b=>b.id===it.dataset.item),(+it.style.getPropertyValue("--z")||1)*(e.deltaY<0?1.1:.9));store()},{passive:false});
view.addEventListener("keydown",e=>{const it=e.target.closest("[data-item]"),m={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(!it||!m)return;e.preventDefault();const q=s.board.find(b=>b.id===it.dataset.item);q.x+=m[0];q.y+=m[1];it.style.left=q.x+"%";it.style.top=q.y+"px";store()});
addEventListener("hashchange",()=>{hday=null;carding=false;naming=null;dating=null;render();scrollTo(0,0)});
addEventListener("storage",()=>{load();render()});
let stamp=ago(0)+new Date().getHours();setInterval(()=>{const n=ago(0)+new Date().getHours();if(n!==stamp&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){stamp=n;render()}},60000);
document.addEventListener("visibilitychange",()=>{const n=ago(0)+new Date().getHours();if(!document.hidden&&n!==stamp){stamp=n;render()}});
load();render();
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
