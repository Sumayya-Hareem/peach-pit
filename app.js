const S={shipped:"Done",cooking:"In progress",stopped:"Stopped midway",todo:"Not started",letgo:"Let go"};
const C=["Apps","AI and ML","Writing","Content","Learning"];
const $=i=>document.getElementById(i),page=document.body.dataset.page,KEY="drafts.v1";
let data={},editing=null,filter=new URLSearchParams(location.search).get("s")||"all";
try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
function el(t,props={},...kids){const e=Object.assign(document.createElement(t),props);e.append(...kids);return e}
const color=(e,k)=>(e.style.setProperty("--c",`var(--${k})`),e);
const dot=k=>color(el("span",{className:"dot"}),k);
const list=()=>Object.values(data).sort((a,b)=>a.title.localeCompare(b.title));
const count=(a,k)=>a.filter(x=>x.status===k).length;
function persist(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){alert("This browser couldn't save. Free some space and try again.")}render()}
function change(id,patch){data[id]={...data[id],...patch,unsure:false,edited:true};persist()}
function open(id){editing=id;const d=data[id]||{title:"",note:"",cat:C[0],status:"todo"};
 $("dt").textContent=id?"Edit idea":"New idea";for(const k of["title","note","cat","status"])$(k).value=d[k];
 $("del").hidden=!id;$("del").textContent="Delete";$("dlg").showModal()}
C.forEach(c=>$("cat").add(new Option(c,c)));for(const k in S)$("status").add(new Option(S[k],k));
document.querySelectorAll("[data-new]").forEach(b=>b.onclick=()=>open(null));
$("cancel").onclick=()=>$("dlg").close();
$("form").onsubmit=()=>{const id=editing||"i"+Date.now().toString(36);
 change(id,{id,title:$("title").value.trim()||"Untitled",note:$("note").value.trim(),cat:$("cat").value,status:$("status").value})};
$("del").onclick=e=>{if(e.target.textContent==="Delete")return void(e.target.textContent="Tap again to delete");data[editing]={id:editing,gone:true,edited:true};$("dlg").close();persist()};
function ideas(){return Object.values(data).filter(x=>!x.gone).sort((a,b)=>a.title.localeCompare(b.title))}
function card(d,review){const s=el("select",{ariaLabel:"Where "+d.title+" stands"});for(const k in S)s.add(new Option(S[k],k));s.value=d.status;s.onchange=()=>change(d.id,{status:s.value});
 const foot=el("div",{className:"foot"},s,el("button",{textContent:"Edit",onclick:()=>open(d.id)}));
 if(review&&d.status!=="letgo"&&d.status!=="shipped"){const b=el("button",{textContent:d.carry?"★ Carrying":"Carry into 2027",ariaPressed:String(!!d.carry)});
  b.onclick=()=>{const on=!d.carry;ideas().forEach(x=>x.carry&&(data[x.id].carry=false,data[x.id].edited=true));change(d.id,{carry:on})};foot.append(b)}
 const c=color(el("article",{className:"card"},el("h3",{textContent:d.title}),el("p",{textContent:d.note})),d.status);
 if(d.unsure)c.append(el("span",{className:"check",textContent:"Check this status"}));c.append(foot);return c}
function render(){const a=ideas(),n=a.length,done=count(a,"shipped");
 if(page==="index"){$("empty").hidden=!!n;$("dash").hidden=!n;
  $("line").textContent=n?`${n} ideas. ${done} done, ${count(a,"cooking")} in progress, ${count(a,"stopped")} stopped, ${count(a,"todo")} waiting to start.`:"";
  if(!n)return;let at=0;const stops=Object.keys(S).map(k=>{const from=at;at+=count(a,k)/n*100;return`var(--${k}) ${from}% ${at}%`});
  $("donut").style.background=`conic-gradient(${stops})`;$("donut").ariaLabel=$("line").textContent;$("pct").textContent=Math.round(done/n*100)+"%";
  $("legend").replaceChildren(...Object.keys(S).map(k=>el("li",{},el("a",{href:"ideas.html?s="+k},dot(k),S[k],el("b",{textContent:count(a,k)})))));
  $("beads").replaceChildren(...Object.keys(S).flatMap(k=>a.filter(x=>x.status===k)).map(d=>{const t=d.title+": "+S[d.status];return color(el("button",{title:t,ariaLabel:t,onclick:()=>open(d.id)}),d.status)}));
  const max=Math.max(...C.map(c=>a.filter(x=>x.cat===c).length),1);
  $("bars").replaceChildren(...C.map(c=>{const g=a.filter(x=>x.cat===c),bar=el("div",{className:"bar"},...Object.keys(S).map(k=>{const i=color(el("i",{title:S[k]}),k);i.style.width=count(g,k)/max*100+"%";return i}));
   const r=el("div",{className:"row"},el("span",{textContent:c}),bar,el("span",{textContent:g.length}));r.style.marginBottom="10px";return r}));
  const st=a.filter(x=>x.status==="stopped");
  $("stalled").replaceChildren(...(st.length?st.map(d=>{const b=el("button",{className:"item",onclick:()=>open(d.id)},dot("stopped"),d.title);b.style.width="100%";b.style.marginBottom="8px";return b}):[el("p",{textContent:"Nothing is stuck right now."})]))}
 if(page==="ideas"){const q=$("q").value.toLowerCase(),fc=$("fcat").value;
  const pool=a.filter(x=>(fc==="all"||x.cat===fc)&&(x.title+" "+x.note).toLowerCase().includes(q));
  $("chips").replaceChildren(...["all",...Object.keys(S)].map(k=>{const b=el("button",{ariaPressed:String(filter===k),onclick:()=>{filter=k;render()}});if(k!=="all")b.append(dot(k));b.append(`${k==="all"?"All":S[k]} ${k==="all"?pool.length:count(pool,k)}`);return b}));
  const shown=pool.filter(x=>filter==="all"||x.status===filter);
  $("list").replaceChildren(...(shown.length?shown.map(d=>card(d)):[el("p",{textContent:n?"No ideas match. Clear the search or pick another filter.":"No ideas yet. Add one, or import your list from Backup."})]))}
 if(page==="review"){$("line").textContent=`${n} ideas. ${done} made it to done.`;
  const c=a.find(x=>x.carry&&x.status!=="letgo"&&x.status!=="shipped");$("carried").textContent=c?c.title:"Not picked yet. Choose just one below.";
  $("groups").replaceChildren(...Object.keys(S).filter(k=>count(a,k)).map(k=>el("section",{className:"group"},el("h2",{},dot(k),`${S[k]} (${count(a,k)})`),el("div",{className:"cards"},...a.filter(x=>x.status===k).map(d=>card(d,true))))))}
}
if(page==="ideas"){$("fcat").add(new Option("All kinds","all"));C.forEach(c=>$("fcat").add(new Option(c,c)));$("q").oninput=$("fcat").onchange=render}
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
function mergeToday(x){if(!x||!Array.isArray(x.habits)||!Array.isArray(x.tasks))return;const t=read("pit.today");if(!t)return localStorage.setItem("pit.today",JSON.stringify(x));
 for(const h of x.habits){const m=t.habits.find(y=>y.id===h.id||y.name===h.name);if(m)m.done=[...new Set([...m.done,...h.done||[]])];else t.habits.push(h)}
 for(const k of["tasks","workouts","goals","money","savings","content","board"])t[k]=[...t[k]||[],...(x[k]||[]).filter(q=>!(t[k]||[]).some(y=>y.id===q.id))];
 for(const k of["health","moods","resets"])t[k]={...x[k],...t[k]};for(const k of["name","word"])t[k]=t[k]||x[k]||"";t.dreams=t.dreams||x.dreams;
 localStorage.setItem("pit.today",JSON.stringify(t))}
function mergeHealth(x){if(!x||!x.days||!x.settings)return;const h=read("pit.health");if(!h)return localStorage.setItem("pit.health",JSON.stringify(x));
 h.days={...x.days,...h.days};const have=new Set((h.weights||[]).map(w=>w.date));h.weights=[...h.weights||[],...(x.weights||[]).filter(w=>!have.has(w.date))].sort((a,b)=>a.date<b.date?-1:1);
 h.habits=[...h.habits||[],...(x.habits||[]).filter(q=>!(h.habits||[]).some(y=>y.id===q.id))];
 localStorage.setItem("pit.health",JSON.stringify(h))}
function mergeWallet(x){if(!x||!Array.isArray(x.accounts)||!Array.isArray(x.entries)||!x.sections||!x.debts)return;const w=read("pit.wallet");
 if(!w||!(w.entries.length||w.debts.owed.length||w.debts.owe.length||w.accounts.some(a=>a.start)))return localStorage.setItem("pit.wallet",JSON.stringify({...x,meta:{...x.meta,total:x.meta?.total||w?.meta?.total,lock:w?.meta?.lock||null}}));
 const add=(a,b)=>[...a,...(b||[]).filter(q=>!a.some(y=>y.id===q.id))];
 for(const k of["accounts","entries","quick"])w[k]=add(w[k]||[],x[k]);
 for(const k of["income","expense"])w.sections[k]=add(w.sections[k],x.sections[k]);
 for(const k of["owed","owe"])w.debts[k]=add(w.debts[k],x.debts[k]);
 w.meta={...w.meta,total:w.meta?.total||x.meta?.total};
 localStorage.setItem("pit.wallet",JSON.stringify(w))}
function mergeWar(x){if(!Array.isArray(x))return;const t=read("war.tasks")||[];for(const k of x)if(k&&!t.some(y=>y.text===k.text))t.push({text:String(k.text),done:!!k.done});localStorage.setItem("war.tasks",JSON.stringify(t))}
if(page==="backup"){
 $("imp").onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.ideas))throw 0;mergeToday(j.today);mergeHealth(j.health);mergeWallet(j.wallet);mergeWar(j.tasks);let k=0;
   for(const x of j.ideas){if(!x||!/^[\w-]+$/.test(x.id)||data[x.id]?.edited)continue;
    data[x.id]=x.gone?{id:x.id,gone:true,edited:true}:{id:x.id,title:String(x.title),note:String(x.note||""),cat:C.includes(x.cat)?x.cat:C[0],status:x.status in S?x.status:"todo",unsure:!!x.unsure,carry:!!x.carry,edited:!!x.edited};k++}
   persist();$("msg").textContent=`Imported ${k} ideas, plus any habits and tasks in the file.`}catch(err){$("msg").textContent="That file isn't a Peach Pit list. Choose the .json file."}e.target.value=""};
 $("exp").onclick=()=>{const a=el("a",{href:URL.createObjectURL(new Blob([JSON.stringify({ideas:Object.values(data),today:read("pit.today"),tasks:read("war.tasks"),health:read("pit.health"),wallet:read("pit.wallet")},null,1)],{type:"application/json"})),download:"peach-pit-backup.json"});a.click();$("msg").textContent="Saved peach-pit-backup.json to your downloads."}}
addEventListener("storage",e=>{if(e.key===KEY){data=JSON.parse(e.newValue)||{};render()}});
render();
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
