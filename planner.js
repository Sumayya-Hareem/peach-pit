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
let s,fresh=false,month=new Date(),pick=ago(0),picked=null,hfilter="all",editing=false;month.setDate(1);
function load(){s=BLANK();try{Object.assign(s,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
 s.targets={...BLANK().targets,...s.targets};
 if(!s.seeded){for(const[icon,name]of COMMON){const h=s.habits.find(x=>x.name.toLowerCase()===name.toLowerCase());if(h)h.icon=h.icon||icon;else s.habits.push({id:"c"+s.habits.length+id(),name,icon,done:[]})}
  s.seeded=1;if(s.sky==="morning")s.sky="auto";store()}}
function store(){try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch(e){alert("This browser is out of space. Remove a few photos from your vision board and try again.");return false}}
function save(){store();render()}
const live=()=>s.habits.filter(h=>!h.gone);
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

const PAGES={
today(){const h=new Date().getHours(),t=ago(0),all=live(),done=all.filter(q=>q.done.includes(t)).length,total=ticks(),st=stageOf(total),next=STAGES[st+1];
 const shown=all.filter(q=>hfilter==="all"||(hfilter==="done")===q.done.includes(t));
 const tasks=s.tasks.filter(q=>(!q.done&&(!q.due||q.due<=t))||q.done===t),d=day(t),ds=dayStreak(),p=points(),narrow=innerWidth<=760;
 return `<section class="scene ${skyNow()==="night"?"dark":""}"><svg class="art" viewBox="${narrow?"520 0 360 460":"0 0 1000 460"}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${STAGES[st][1]} in a mountain valley">${scene(skyNow(),{total,blooms:done,fruit:ripe(),fresh,narrow})}</svg>
 <div class="hello"><p>${new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}</p><h1>${h<12?"Good morning":h<17?"Good afternoon":"Good evening"}${s.name?",<br>"+esc(s.name):""}</h1>${s.word?`<p>My word for the year is <em>${esc(s.word)}</em></p>`:`<p><a href="#settings">${s.name?"Add your word for the year":"Set your name and word for the year"}</a></p>`}</div>
 <div class="pills"><span>🔥 ${ds} day streak</span><span>✨ ${p.toLocaleString()} points, level ${Math.floor(p/500)+1}</span></div>
 <div class="skies" role="group" aria-label="Sky">${["auto","morning","day","evening","night"].map(k=>btn("sky",k[0].toUpperCase()+k.slice(1),`data-id="${k}" aria-pressed="${s.sky===k}"`,"")).join("")}</div>
 <div class="grow"><b>${STAGES[st][1]}</b><span>${next?`${next[0]-total} more ${next[0]-total===1?"tick":"ticks"} until it grows`:"Fully grown"}</span></div></section>
 ${panel("Today's habits",`${done} of ${all.length} done`,`<div class="row2"><div class="seg">${["all","todo","done"].map(k=>btn("hfilter",{all:"All",todo:"To do",done:"Done"}[k],`data-id="${k}" aria-pressed="${hfilter===k}"`)).join("")}</div>${btn("edit",editing?"Finish editing":"Edit habits")}</div>
 <ul class="habits">${shown.map(q=>{const i=all.indexOf(q),[a,b]=TINTS[i%TINTS.length],on=q.done.includes(t),n=streak(q);return `<li style="--a:${a};--b:${b}"><button type="button" class="tick" data-a="tick" data-id="${esc(q.id)}" aria-pressed="${on}"><span class="ico">${esc(q.icon||"🌱")}</span><span class="mark">${on?"✓":""}</span><span class="hn">${esc(q.name)}</span></button><div class="meta"><span>🔥 ${n} ${n===1?"day":"days"}</span><span class="week" title="Last 7 days">${[6,5,4,3,2,1,0].map(k=>`<i class="${q.done.includes(ago(k))?"on":""}"></i>`).join("")}</span></div>${editing?btn("delhabit","Remove",`data-id="${esc(q.id)}"`):""}</li>`}).join("")||"<li class='none'>Nothing in this list.</li>"}</ul>
 ${editing?form("habit",field("name","A new habit","required maxlength=40")+`<button class="btn">Add habit</button>`):""}`)}
 <div class="g2">${panel("Today's work",tasks.length?`${tasks.filter(q=>q.done).length} of ${tasks.length} done`:"",`<ul class="list">${tasks.map(taskRow).join("")||"<li>Nothing planned yet. Add one thing below.</li>"}</ul>${form("task",field("text","One thing to get done","required maxlength=140")+`<button class="btn">Add task</button>`)}`)}
 ${panel("How are you today?","colours your year in dots",`<div class="moods">${["😞","😕","😐","🙂","😄"].map((m,i)=>btn("mood",m,`data-id="${i+1}" aria-pressed="${s.moods[t]===i+1}" aria-label="Mood ${i+1} of 5"`,"mood")).join("")}</div><div class="glance"><a href="#health"><b>${d.water}</b>glasses of water</a><a href="#health"><b>${d.sleep||"–"}</b>hours of sleep</a><a href="#health"><b>${d.steps.toLocaleString()}</b>steps</a></div>`)}</div>`},

calendar(){const y=month.getFullYear(),m=month.getMonth(),lead=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();let cells="<i></i>".repeat(lead);
 for(let d=1;d<=n;d++){const k=ymd(new Date(y,m,d)),due=s.tasks.filter(q=>q.due===k),ht=live().filter(h=>h.done.includes(k)).length;
  cells+=`<button type="button" data-a="pick" data-id="${k}" class="${k===ago(0)?"now":""}" aria-pressed="${k===pick}"><b>${d}</b>${due.slice(0,2).map(q=>`<small class="${q.done?"done":""}">${esc(q.text)}</small>`).join("")}${due.length>2?`<small>+${due.length-2} more</small>`:""}${ht?`<em>${ht} ✓</em>`:""}</button>`}
 const due=s.tasks.filter(q=>q.due===pick);
 return head("Calendar",month.toLocaleDateString("en-GB",{month:"long",year:"numeric"}),`<div class="seg">${btn("month","‹ Previous",'data-id="-1"')}${btn("month","Next ›",'data-id="1"')}</div>`)+
 `<div class="g31">${panel("Month","✓ counts habits done",`<div class="cal">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`<span>${d}</span>`).join("")}${cells}</div>`)}${panel(nice(pick,{weekday:"long",day:"numeric",month:"long"}),"",`<ul class="list">${due.map(taskRow).join("")||"<li>No plans for this day.</li>"}</ul>${form("event",field("text","Plan something","required maxlength=140")+`<button class="btn">Add</button>`)}`)}</div>`},

health(){const t=ago(0),d=day(t),g=s.targets,week=[6,5,4,3,2,1,0].map(ago),mine=s.workouts.filter(w=>w.date>=ago((new Date().getDay()+6)%7));
 return head("Health",nice(t,{weekday:"long",day:"numeric",month:"long"}),`<b class="big">${mine.length}/${g.workouts} workouts</b>`)+`<div class="g3">
 ${panel("Water","tap the glass",`<button type="button" class="glass" data-a="water" data-id="1" aria-label="Add a glass"><i style="height:${Math.min(100,d.water/g.water*100)}%"></i></button><p class="num"><b>${d.water}</b> of ${g.water} glasses</p>${btn("water","Undo",'data-id="-1"')}`,"mid")}
 ${panel("Sleep","slide to set",`${ring(d.sleep,12,d.sleep||"–",`goal ${g.sleep} h`)}<input type="range" min="0" max="12" step="0.5" value="${d.sleep}" data-c="sleep" aria-label="Hours slept">`,"mid")}
 ${panel("Steps","",`${ring(d.steps,g.steps,d.steps.toLocaleString(),`of ${g.steps.toLocaleString()}`)}<div class="seg">${btn("steps","+1,000",'data-id="1000"')}${btn("steps","+500",'data-id="500"')}${btn("steps","Reset",'data-id="0"')}</div>`,"mid")}</div>
 <div class="g2">${panel("This week","sleep and water",`<div class="bars">${week.map(k=>`<div><span><i class="sl" style="height:${Math.min(100,day(k).sleep/12*100)}%" title="${day(k).sleep} h sleep"></i><i class="wt" style="height:${Math.min(100,day(k).water/g.water*100)}%" title="${day(k).water} glasses"></i></span>${nice(k,{weekday:"narrow"})}</div>`).join("")}</div><p class="key"><i class="sl"></i>Sleep <i class="wt"></i>Water</p>`)}
 ${panel("Workouts",`goal ${g.workouts} a week`,form("workout",`<select name="kind" aria-label="Kind">${["Walk","Run","Gym","Yoga","Pilates","Dance","Cycle","Home workout"].map(v=>`<option>${v}</option>`).join("")}</select><select name="min" aria-label="Minutes">${[15,30,45,60,90].map(v=>`<option value="${v}" ${v===30?"selected":""}>${v} min</option>`).join("")}</select><button class="btn">Log workout</button>`)+`<ul class="list">${mine.map(w=>`<li><span>${nice(w.date,{weekday:"short"})}: ${esc(w.kind)}, ${+w.min} min</span>${x("delworkout",w.id,w.kind)}</li>`).join("")||"<li>No workouts logged this week.</li>"}</ul>`)}</div>`},

goals(){const areas=["Health","Studies","Job","Personal growth","Build"];
 return head("Goals","Break each one into small steps and tick them off.")+panel("New goal","",form("goal",field("title","What do you want to achieve?","required maxlength=100")+`<select name="area" aria-label="Area">${areas.map(a=>`<option>${a}</option>`).join("")}</select>`+field("by","Target date","type=date")+`<button class="btn">Add goal</button>`))+
 `<div class="g2">${s.goals.map((g,i)=>{const n=g.steps.length,k=g.steps.filter(q=>q.done).length,p=n?Math.round(k/n*100):0;return `<section class="panel goal" style="--a:${TINTS[areas.indexOf(g.area)%6]?.[1]||"#ffab91"}"><div class="ph"><h2>${esc(g.title)}</h2>${x("delgoal",g.id,g.title)}</div><p>${esc(g.area)}${g.by?", by "+nice(g.by,{day:"numeric",month:"long",year:"numeric"}):""}</p><div class="track"><i style="width:${p}%"></i></div><p>${n?`${p}% there`:"Add the first small step"}</p><ul class="list">${g.steps.map(q=>`<li class="${q.done?"done":""}"><label><input type="checkbox" data-a="step" data-id="${esc(q.id)}" ${q.done?"checked":""}><span>${esc(q.text)}</span></label></li>`).join("")}</ul>${form("step",field("text","Next small step","required maxlength=100")+`<button class="btn">Add</button>`,`data-id="${esc(g.id)}"`)}</section>`}).join("")||panel("No goals yet","","<p>Try one for your studies, your job or your health.</p>")}</div>`},

money(){const m=ago(0).slice(0,7),mine=s.money.filter(q=>q.date.startsWith(m)),inc=mine.filter(q=>q.type==="in").reduce((a,q)=>a+q.amount,0),out=mine.filter(q=>q.type==="out").reduce((a,q)=>a+q.amount,0),saved=s.savings.reduce((a,q)=>a+q.amount,0),p=Math.max(0,Math.min(100,saved/(s.saveGoal||1)*100));
 const spentDays=new Set(mine.filter(q=>q.type==="out").map(q=>+q.date.slice(8))),today=new Date().getDate(),days=new Date(new Date().getFullYear(),new Date().getMonth()+1,0).getDate();
 return head("Money",new Date().toLocaleDateString("en-GB",{month:"long",year:"numeric"}))+`<div class="g13">
 ${panel("Savings jar",`goal ${rs(s.saveGoal)}`,`<div class="jar"><i style="height:${p}%"></i></div><p class="num"><b>${rs(saved)}</b><br>${Math.round(p)}% of your goal</p>${form("save",field("amount","Amount","type=number required")+`<button class="btn">Add</button>`)}<small>Use a minus sign to take money out.</small>`,"mid")}
 ${panel("This month",`${rs(inc-out)} left`,`<div class="io"><div>In<b>${rs(inc)}</b></div><div>Out<b>${rs(out)}</b></div></div>${form("money",field("label","What was it?","required maxlength=60")+field("amount","Amount","type=number min=1 required")+`<select name="type" aria-label="In or out"><option value="out">Spent</option><option value="in">Received</option></select><select name="cat" aria-label="Category">${Object.keys(s.budget).map(c=>`<option>${esc(c)}</option>`).join("")}</select><button class="btn">Add</button>`)}<ul class="list">${mine.slice(-6).reverse().map(q=>`<li><span>${esc(q.label)}</span><b class="${q.type}">${q.type==="in"?"+":"−"} ${rs(q.amount)}</b>${x("delmoney",q.id,q.label)}</li>`).join("")||"<li>Nothing logged this month.</li>"}</ul>`)}</div>
 <div class="g2">${panel("Budget","change a limit any time",Object.entries(s.budget).map(([c,lim])=>{const u=mine.filter(q=>q.type==="out"&&q.cat===c).reduce((a,q)=>a+q.amount,0);return `<div class="bud"><span>${esc(c)}</span><div class="track ${u>lim?"over":""}"><i style="width:${Math.min(100,u/(lim||1)*100)}%"></i></div><small>${rs(u)} of</small><input type="number" value="${+lim}" data-c="budget" data-id="${esc(c)}" aria-label="${esc(c)} limit"></div>`}).join(""))}
 ${panel("No-spend days",`${Array.from({length:today},(_,i)=>i+1).filter(d=>!spentDays.has(d)).length} so far`,`<div class="nsd">${Array.from({length:days},(_,i)=>`<span class="${i+1>today?"":spentDays.has(i+1)?"spent":"free"}">${i+1}</span>`).join("")}</div><p>Green days are the ones with no spending logged.</p>`)}</div>`},

content(){const cols=["Idea","Drafting","Ready","Posted"];
 return head("Content","Plan your posts and videos from idea to published.")+panel("New piece","",form("content",field("title","What is it about?","required maxlength=100")+`<select name="where" aria-label="Where">${["LinkedIn","Instagram","YouTube","Book","Other"].map(v=>`<option>${v}</option>`).join("")}</select>`+field("date","Publish date","type=date")+`<button class="btn">Add</button>`))+
 `<div class="board4">${cols.map((c,i)=>panel(c,s.content.filter(q=>q.col===i).length,`<ul class="cards2">${s.content.filter(q=>q.col===i).map(q=>`<li><b>${esc(q.title)}</b><small>${esc(q.where)}${q.date?", "+nice(q.date):""}</small><div class="seg">${i?btn("move","‹",`data-id="${esc(q.id)}" data-v="-1" aria-label="Move back"`):""}${i<3?btn("move",cols[i+1]+" ›",`data-id="${esc(q.id)}" data-v="1"`):""}${x("delcontent",q.id,q.title)}</div></li>`).join("")}</ul>`)).join("")}</div>`},

vision(){return head("Vision board","Drag things where you want them.")+`<div class="toolbar"><label class="btn file">Add photos<input type="file" accept="image/*" multiple data-c="photo"></label>${form("note",field("text","A note or a word","required maxlength=80")+`<button class="btn">Add note</button><button class="btn ghost" name="word" value="1">Add as word</button>`)}<div class="stickers">${["⭐","💗","✨","☀️","🌙","🦋","✈️","🌴","🏡","💻","🎓","📚","🚗","🏔️","🍑"].map(e=>btn("sticker",e,`data-id="${e}" aria-label="Add ${e}"`,"")).join("")}</div>${btn("delpick","Delete selected",picked?"":"disabled")}</div>
 <div class="cork">${s.board.map(q=>`<div class="it ${q.kind} ${q.id===picked?"sel":""}" data-item="${esc(q.id)}" tabindex="0" style="left:${+q.x}%;top:${+q.y}px;--r:${+q.r}deg">${q.kind==="photo"&&String(q.src).startsWith("data:image/")?`<img src="${esc(q.src)}" alt="" draggable="false">`:esc(q.text)}</div>`).join("")||"<p>Add photos of places, people and things you're working towards.</p>"}</div>`},

year(){const y=new Date().getFullYear(),t=ago(0),first=new Date(y,0,1);let out="";
 for(let m=0;m<12;m++){const n=new Date(y,m+1,0).getDate();let dots="";for(let d=1;d<=n;d++){const k=ymd(new Date(y,m,d)),mood=s.moods[k],c=live().filter(h=>h.done.includes(k)).length;dots+=`<i class="${mood?"m"+mood:c?"h":k>t?"f":""} ${k===t?"now":""}" title="${nice(k)}: ${c} habits"></i>`}out+=`<div><span>${first.toLocaleDateString("en-GB",{month:"short"})}</span>${dots}</div>`;first.setMonth(m+1)}
 const passed=Math.floor((new Date(t)-new Date(y+"-01-01"))/864e5)+1,total=(new Date(y+1,0,1)-new Date(y,0,1))/864e5;
 return head("Year in dots",`Day ${passed} of ${Math.round(total)} in ${y}`)+panel("Every day, one dot","colour shows your mood",`<div class="dots">${out}</div><p class="key"><i class="m1"></i>Rough<i class="m2"></i>Low<i class="m3"></i>Okay<i class="m4"></i>Good<i class="m5"></i>Great<i class="h"></i>Habits, no mood</p>`)},

reset(){const k=ago(0).slice(0,7),r=s.resets[k]||{},pm=live().reduce((a,h)=>a+h.done.filter(d=>d.startsWith(k)).length,0);
 return head("Monthly reset",new Date().toLocaleDateString("en-GB",{month:"long",year:"numeric"}))+`<div class="glance wide"><a href="#today"><b>${pm}</b>habit ticks</a><a href="#calendar"><b>${s.tasks.filter(q=>q.done&&q.done.startsWith(k)).length}</b>tasks done</a><a href="#health"><b>${s.workouts.filter(w=>w.date.startsWith(k)).length}</b>workouts</a></div>`+
 `<div class="g2">${[["wins","What went well?"],["hard","What was hard?"],["drop","What will you let go?"],["focus","One focus for next month"]].map(([f,q])=>panel(q,"",`<textarea rows="5" data-c="reset" data-id="${f}" aria-label="${q}">${esc(r[f])}</textarea>`)).join("")}</div>`},

settings(){const g=s.targets;return head("Settings","Saved on this laptop only.")+panel("You","",form("me",`<label>Your name${field("name","Name",`value="${esc(s.name)}" maxlength=30`)}</label><label>Word for the year${field("word","Word",`value="${esc(s.word)}" maxlength=20`)}</label><button class="btn">Save</button>`))+
 panel("Daily targets","",form("targets",[["water","Glasses of water"],["sleep","Hours of sleep"],["steps","Steps"],["workouts","Workouts a week"],["saveGoal","Savings goal (Rs)"]].map(([k,l])=>`<label>${l}<input type="number" min="1" name="${k}" value="${+(k==="saveGoal"?s.saveGoal:g[k])}" required></label>`).join("")+`<button class="btn">Save targets</button>`))+
 panel("Keep a copy","","<p>Clearing your browser data removes everything, so download a backup now and then.</p><a class='btn' href='backup.html'>Go to Backup</a>")}
};
const route=()=>PAGES[location.hash.slice(1)]?location.hash.slice(1):"today";
function render(){const a=document.activeElement,key=a&&a.dataset&&a.dataset.a?`[data-a="${a.dataset.a}"]${a.dataset.id?`[data-id="${CSS.escape(a.dataset.id)}"]`:""}`:null;
 view.innerHTML=PAGES[route()]();document.title=({today:"Today",money:"Money",vision:"Vision board",year:"Year in dots",reset:"Monthly reset"}[route()]||route()[0].toUpperCase()+route().slice(1))+" · Peach Pit";
 if(key)view.querySelector(key)?.focus({preventScroll:true});fresh=false}
const drop=(k,i)=>s[k]=s[k].filter(q=>q.id!==i);
const ACT={sky:i=>s.sky=i,hfilter:i=>hfilter=i,edit:()=>editing=!editing,tick:i=>{const h=s.habits.find(q=>q.id===i),t=ago(0),on=h.done.includes(t);h.done=on?h.done.filter(d=>d!==t):[...h.done,t];fresh=!on},
 delhabit:i=>s.habits.find(q=>q.id===i).gone=true,task:i=>{const t=s.tasks.find(q=>q.id===i);t.done=t.done?null:ago(0)},deltask:i=>drop("tasks",i),mood:i=>s.moods[ago(0)]=+i,
 month:i=>month.setMonth(month.getMonth()+ +i),pick:i=>pick=i,water:i=>s.health[ago(0)]={...day(ago(0)),water:Math.max(0,day(ago(0)).water+ +i)},steps:i=>s.health[ago(0)]={...day(ago(0)),steps:+i?day(ago(0)).steps+ +i:0},
 delworkout:i=>drop("workouts",i),delgoal:(i,b)=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Tap again";return false}drop("goals",i)},step:i=>{for(const g of s.goals)for(const q of g.steps)if(q.id===i)q.done=!q.done},
 delmoney:i=>drop("money",i),move:(i,b)=>s.content.find(q=>q.id===i).col+=+b.dataset.v,delcontent:i=>drop("content",i),sticker:i=>add("sticker",{text:i}),delpick:()=>{drop("board",picked);picked=null}};
function add(kind,o){const n=s.board.length;s.board.push({id:id(),kind,x:4+(n*23)%72,y:20+(n*67)%330,r:(n*37)%9-4,...o})}
view.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||b.type==="checkbox")return;if(ACT[b.dataset.a](b.dataset.id,b)!==false)save()});
view.addEventListener("change",async e=>{const t=e.target,c=t.dataset.c;
 if(t.type==="checkbox"){ACT[t.dataset.a](t.dataset.id);return save()}
 if(c==="sleep")setDay("sleep",+t.value);
 if(c==="budget"){s.budget[t.dataset.id]=+t.value||0;save()}
 if(c==="reset"){const k=ago(0).slice(0,7);s.resets[k]={...s.resets[k],[t.dataset.id]:t.value};store()}
 if(c==="photo"){for(const f of t.files){try{const img=await createImageBitmap(f),k=Math.min(1,700/Math.max(img.width,img.height)),cv=Object.assign(document.createElement("canvas"),{width:img.width*k,height:img.height*k});cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);add("photo",{src:cv.toDataURL("image/jpeg",.8)});if(!store()){s.board.pop();break}}catch(err){alert("Couldn't read "+f.name+". Try a JPG or PNG.")}}render()}});
view.addEventListener("submit",e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),t=ago(0),k=f.dataset.f;for(const n in v)v[n]=v[n].trim();
 if(k==="habit"&&v.name)s.habits.push({id:id(),name:v.name,icon:"🌱",done:[]});
 if(k==="task"&&v.text)s.tasks.push({id:id(),text:v.text,done:null});
 if(k==="event"&&v.text)s.tasks.push({id:id(),text:v.text,done:null,due:pick});
 if(k==="workout")s.workouts.push({id:id(),date:t,kind:v.kind,min:+v.min});
 if(k==="goal"&&v.title)s.goals.push({id:id(),...v,steps:[]});
 if(k==="step"&&v.text)s.goals.find(g=>g.id===f.dataset.id).steps.push({id:id(),text:v.text,done:false});
 if(k==="money"&&+v.amount>0)s.money.push({id:id(),date:t,...v,amount:+v.amount});
 if(k==="save"&&+v.amount)s.savings.push({id:id(),date:t,amount:+v.amount});
 if(k==="content"&&v.title)s.content.push({id:id(),...v,col:0});
 if(k==="note"&&v.text)add(e.submitter?.name==="word"?"word":"note",{text:v.text});
 if(k==="me"){s.name=v.name;s.word=v.word}
 if(k==="targets"){for(const n of["water","sleep","steps","workouts"])s.targets[n]=+v[n];s.saveGoal=+v.saveGoal}
 f.reset();save()});
// vision board dragging
let drag=null;
view.addEventListener("pointerdown",e=>{const it=e.target.closest("[data-item]");if(!it)return;const q=s.board.find(b=>b.id===it.dataset.item),box=it.parentElement.getBoundingClientRect();
 view.querySelector(".it.sel")?.classList.remove("sel");it.classList.add("sel");picked=q.id;view.querySelector('[data-a="delpick"]').disabled=false;
 drag={it,q,box,dx:e.clientX-it.offsetLeft,dy:e.clientY-it.offsetTop};it.setPointerCapture(e.pointerId)});
view.addEventListener("pointermove",e=>{if(!drag)return;const{it,q,box,dx,dy}=drag;q.x=Math.max(0,Math.min(92,(e.clientX-dx)/box.width*100));q.y=Math.max(0,Math.min(box.height-60,e.clientY-dy));it.style.left=q.x+"%";it.style.top=q.y+"px"});
view.addEventListener("pointerup",()=>{if(drag){drag=null;store()}});
view.addEventListener("keydown",e=>{const it=e.target.closest("[data-item]"),m={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(!it||!m)return;e.preventDefault();const q=s.board.find(b=>b.id===it.dataset.item);q.x+=m[0];q.y+=m[1];it.style.left=q.x+"%";it.style.top=q.y+"px";store()});
addEventListener("hashchange",()=>{render();scrollTo(0,0)});
addEventListener("storage",()=>{load();render()});
let stamp=ago(0)+new Date().getHours();setInterval(()=>{const n=ago(0)+new Date().getHours();if(n!==stamp&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){stamp=n;render()}},60000);
load();render();
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
