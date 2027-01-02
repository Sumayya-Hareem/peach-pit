// The Money page: Sumayya's Wallet app living inside Peach Pit.
// Same money rules and data shape as the phone app, so its backup file opens here.
(function(){
'use strict';
var KEY='pit.wallet';
var page=document.getElementById('wallet'),box=document.getElementById('wsheet');
function uid(){return Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4)}
function pad(n){return n<10?'0'+n:''+n}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function today(){return iso(new Date())}
function fmt(n){return 'Rs '+(n<0?'-':'')+Math.abs(Math.round(n)).toLocaleString('en-IN')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function num(v){var n=Math.round(Number(String(v==null?'':v).replace(/[, ]/g,'')));return isFinite(n)?n:0}
function dfmt(s){if(!s)return '';var p=s.split('-');var m=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return +p[2]+' '+m[+p[1]-1]+' '+p[0]}

function defaults(){
  return {
    accounts:[
      {id:'avail',name:'Available',kind:'main',start:0},
      {id:'easy',name:'Easypaisa Savings',kind:'savings',start:0,goal:0,end:'2027-04-30'},
      {id:'mash',name:'Mashreq Savings',kind:'savings',start:0,goal:0,end:''}
    ],
    sections:{
      income:['Salary','Freelance','Gift','Other income'].map(function(n){return {id:uid(),name:n}}),
      expense:['Food','Transport','Bills','Health','Family','Shopping','Ayashi','Other expense'].map(function(n){return {id:uid(),name:n}})
    },
    entries:[],
    debts:{owed:[],owe:[]},
    quick:[],
    meta:{}
  };
}
function valid(o){return o&&Array.isArray(o.accounts)&&o.accounts.length&&o.sections&&Array.isArray(o.sections.income)&&Array.isArray(o.sections.expense)&&Array.isArray(o.entries)&&o.debts&&Array.isArray(o.debts.owed)&&Array.isArray(o.debts.owe)}
var S;
// first visit: carry over whatever the old Money page had logged
function fromPlanner(){
  var o=defaults(),old={};try{old=JSON.parse(localStorage.getItem('pit.today'))||{}}catch(e){}
  (old.money||[]).forEach(function(q){
    var kind=q.type==='in'?'income':'expense',name=kind==='income'?'Other income':(q.cat||'Other expense');
    var sec=o.sections[kind].filter(function(x){return x.name===name})[0];
    if(!sec){sec={id:uid(),name:name};o.sections[kind].push(sec)}
    o.entries.push({id:q.id,type:kind,amount:num(q.amount),date:q.date,section:sec.id,account:'avail',note:q.label||''});
  });
  var jar=(old.savings||[]).reduce(function(t,q){return t+num(q.amount)},0);
  if(jar)o.accounts.push({id:'jar',name:'Savings jar',kind:'savings',start:jar,goal:num(old.saveGoal),end:''});
  return o;
}
function load(){try{var raw=localStorage.getItem(KEY);if(raw){var o=JSON.parse(raw);if(valid(o)){o.quick=o.quick||[];o.meta=o.meta||{};return o}}}catch(e){}var n=fromPlanner();n.quick=[];n.meta={};return n}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Could not save. This browser may be out of space.')}}
S=load();save();

var ui={tab:'home',period:'month',debtKind:'owed',h:{q:'',type:'',section:'',account:'',from:'',to:'',open:false}};

/* ---------- calculations ---------- */
function acct(id){return S.accounts.filter(function(a){return a.id===id})[0]}
function debtPaid(d){return d.payments.reduce(function(s,p){return s+p.amount},0)}
function balance(id){
  var a=acct(id);if(!a)return 0;
  var b=a.start||0;
  S.entries.forEach(function(e){
    if(e.type==='income'){if(id==='avail')b+=e.amount}
    else if(e.type==='expense'){if((e.account||'avail')===id)b-=e.amount}
    else if(e.type==='transfer'){if(e.from===id)b-=e.amount;if(e.to===id)b+=e.amount}
  });
  S.debts.owed.forEach(function(d){
    if(d.from===id)b-=d.total;
    if((d.from||'avail')===id)b+=debtPaid(d);
  });
  if(id==='avail'){
    S.debts.owe.forEach(function(d){if(d.addAvail)b+=d.total;b-=debtPaid(d)});
  }
  return b;
}
function totalSavings(){return S.accounts.filter(function(a){return a.kind==='savings'}).reduce(function(s,a){return s+balance(a.id)},0)}
function range(p){
  var t=new Date(),y=t.getFullYear(),m=t.getMonth();
  if(p==='week'){var d=new Date(t.getFullYear(),t.getMonth(),t.getDate());d.setDate(d.getDate()-((d.getDay()+6)%7));var e=new Date(d);e.setDate(e.getDate()+6);return [iso(d),iso(e)]}
  if(p==='month')return [iso(new Date(y,m,1)),iso(new Date(y,m+1,0))];
  if(p==='year')return [y+'-01-01',y+'-12-31'];
  return ['0000-01-01','9999-12-31'];
}
function stats(p){
  var r=range(p),lo=r[0],hi=r[1];
  function inr(d){return d>=lo&&d<=hi}
  var o={income:0,expense:0,moved:0,byExp:{},byInc:{},recvd:0,paidBack:0};
  S.entries.forEach(function(e){
    if(!inr(e.date))return;
    if(e.type==='income'){o.income+=e.amount;o.byInc[e.section||'']=(o.byInc[e.section||'']||0)+e.amount}
    else if(e.type==='expense'){o.expense+=e.amount;o.byExp[e.section||'']=(o.byExp[e.section||'']||0)+e.amount}
    else{
      var f=acct(e.from),t=acct(e.to);
      if(f&&t){if(f.kind==='main'&&t.kind==='savings')o.moved+=e.amount;else if(f.kind==='savings'&&t.kind==='main')o.moved-=e.amount}
    }
  });
  S.debts.owed.forEach(function(d){d.payments.forEach(function(x){if(inr(x.date))o.recvd+=x.amount})});
  S.debts.owe.forEach(function(d){d.payments.forEach(function(x){if(inr(x.date))o.paidBack+=x.amount})});
  return o;
}
function secName(id,kind){var l=S.sections[kind].filter(function(s){return s.id===id})[0];return l?l.name:'Uncategorized'}

/* ---------- icons ---------- */
var IC={
 home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
 hist:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 acc:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><path d="M16 15h2"/></svg>',
 debt:'<svg viewBox="0 0 24 24"><path d="M7 7h12l-3-3"/><path d="M17 17H5l3 3"/></svg>',
 more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>',
 bin:'<svg viewBox="0 0 24 24"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/></svg>',
 edit:'<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>'
};
var TABS=[['home','Overview'],['history','History'],['accounts','Accounts'],['debts','Debts'],['more','Backup and setup']];


/* ---------- helpers: backup status, quick buttons, filters, lock ---------- */
function hasData(){return S.entries.length>0||S.debts.owed.length>0||S.debts.owe.length>0||S.accounts.some(function(a){return a.start>0})}
function daysSince(d){return Math.floor((new Date(today()+'T00:00:00')-new Date(d+'T00:00:00'))/864e5)}
function backupBanner(){
  if(!hasData())return '';
  var lb=S.meta.lastBackup,days=lb?daysSince(lb):null;
  if(lb&&days<7)return '';
  return '<div class="warnbox" style="margin-top:14px">'+(lb?'Your last backup was '+days+' days ago.':'You have not saved a backup yet.')+' <button class="btn sm" data-act="goto-backup">Back up now</button></div>';
}
function lastBackupText(){var lb=S.meta.lastBackup;if(!lb)return 'No backup saved yet.';var d=daysSince(lb);return 'Last backup: '+(d<=0?'today':d+' day'+(d===1?'':'s')+' ago')+'.'}
function storageText(){return ui.persisted===true?'Browser storage is protected from automatic clearing.':ui.persisted===false?'The browser may clear this data when the laptop runs low on space, so keep backups.':''}
function quickPanel(){
  if(!S.quick.length)return '';
  return '<div class="panel" style="margin-top:14px"><h3>Quick add</h3><div class="btns">'+S.quick.map(function(q){return '<button class="btn" data-act="quick" data-id="'+q.id+'">'+esc(q.label)+' · '+fmt(q.amount)+'</button>'}).join('')+'</div></div>';
}
function quickMgr(){
  return '<div class="panel"><h3>Quick buttons</h3>'+(S.quick.length?S.quick.map(function(q){return '<div class="row"><span class="l">'+esc(q.label)+' · '+fmt(q.amount)+'</span><button class="iconbtn" data-act="del-quick" data-id="'+q.id+'" aria-label="Delete quick button">'+IC.bin+'</button></div>'}).join(''):'<div class="muted small">None yet. When adding an entry, tap "Save as quick button" to create one.</div>')+'</div>';
}
function lockPanel(){
  return '<div class="panel"><h3>Money lock</h3><p class="small muted" style="margin:0 0 10px">Asks for Windows Hello, your fingerprint or your screen lock when you open Money and after 30 seconds away. It keeps casual snoopers out. It does not encrypt your data. Keep a backup in case the lock ever fails.</p>'+
   (S.meta.lock?'<button class="btn" data-act="lock-off">Turn off lock</button>':'<button class="btn primary" data-act="lock-on">Turn on lock</button>')+'</div>';
}
function filtered(){
  var h=ui.h,q=h.q.trim().toLowerCase();
  return S.entries.filter(function(e){
    if(h.type&&e.type!==h.type)return false;
    if(h.from&&e.date<h.from)return false;
    if(h.to&&e.date>h.to)return false;
    if(h.section){
      if(e.type==='transfer')return false;
      if(h.section==='_none'){if(S.sections[e.type==='income'?'income':'expense'].some(function(s){return s.id===e.section}))return false}
      else if(e.section!==h.section)return false;
    }
    if(h.account){
      var ok=e.type==='transfer'?(e.from===h.account||e.to===h.account):((e.account||'avail')===h.account);
      if(!ok)return false;
    }
    if(q){
      var hay=(entryTitle(e)+' '+(e.note||'')+' '+(e.type==='transfer'?'':((acct(e.account||'avail')||{}).name||''))).toLowerCase();
      if(hay.indexOf(q)<0)return false;
    }
    return true;
  });
}
function entryRow(e){
  var sign=e.type==='income'?'+':e.type==='expense'?'-':'';
  var cls=e.type==='income'?'pos':e.type==='expense'?'negc':'';
  var acc=e.type==='transfer'?'':(acct(e.account||'avail')||{name:''}).name;
  var meta=dfmt(e.date)+(acc?' · '+esc(acc):'')+(e.note?' · '+esc(e.note):'');
  return '<div class="entry"><button class="main" data-act="edit-entry" data-id="'+e.id+'"><div class="t"><span class="chip '+e.type+'">'+e.type+'</span>'+esc(entryTitle(e))+'</div><div class="m">'+meta+'</div></button>'+
    '<div class="amt num '+cls+'">'+sign+fmt(e.amount)+'</div>'+
    '<button class="iconbtn" data-act="del-entry" data-id="'+e.id+'" aria-label="Delete entry">'+IC.bin+'</button></div>';
}
function histListHtml(){
  if(!S.entries.length)return '<div class="empty">No entries yet. Tap + to add your first income or expense.</div>';
  var list=filtered().sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:-1)});
  if(!list.length)return '<div class="empty">No entries match.</div>';
  var inc=0,exp=0;list.forEach(function(e){if(e.type==='income')inc+=e.amount;else if(e.type==='expense')exp+=e.amount});
  return '<div class="small muted num" style="margin-bottom:8px">'+list.length+' shown · Income '+fmt(inc)+' · Expenses '+fmt(exp)+'</div>'+list.map(entryRow).join('');
}
function renderHistList(){var el=document.getElementById('hlist');if(el)el.innerHTML=histListHtml()}

var locked=false,lockMsg='';
function b64(buf){var a=new Uint8Array(buf),s='';for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)}
function unb64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function rnd(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return a}
function authenticate(){return navigator.credentials.get({publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id:unb64(S.meta.lock.id),transports:['internal']}],userVerification:'required',timeout:60000}})}
function showLock(){locked=true;lockMsg='Use Windows Hello, your fingerprint or your screen lock to open it.';closeSheet();render()}
function hideLock(){locked=false;render()}
function lockFail(){lockMsg='Could not unlock. Click Unlock to try again.';render()}
function tryUnlock(){
  if(!S.meta.lock){hideLock();return}
  try{authenticate().then(hideLock).catch(lockFail)}catch(e){lockFail()}
}

/* ---------- views ---------- */
function rowsBreakdown(map,total,kind,cls){
  var keys=Object.keys(map).sort(function(a,b){return map[b]-map[a]});
  if(!keys.length)return '<div class="muted small">Nothing in this period.</div>';
  return keys.map(function(k){
    var pct=total?Math.round(map[k]*100/total):0;
    return '<div style="padding:6px 0"><div class="row" style="padding:0"><span class="l">'+esc(secName(k,kind))+'</span><span class="r num">'+fmt(map[k])+' · '+pct+'%</span></div><div class="bar '+cls+'"><i style="width:'+pct+'%"></i></div></div>';
  }).join('');
}
// one target for all savings accounts together, kept in meta.total
function jarPanel(){
  var g=S.meta.total,saved=totalSavings();
  var goal=g?g.amount:S.accounts.reduce(function(t,a){return t+(a.kind==='savings'&&a.goal>0?a.goal:0)},0);
  var p=goal?Math.max(0,Math.min(100,Math.floor(saved*100/goal))):0,left='';
  if(g)left=(saved>=g.amount?'Goal reached! 🎉':fmt(g.amount-saved)+' to go'+(g.end?' · '+daysLeft(g.end):''));
  return '<div class="panel mid"><h3>'+(g?'Total savings goal':'Savings jar')+'</h3><div class="jar"><i style="height:'+p+'%"></i></div><p class="num"><b>'+fmt(saved)+'</b><br>'+(goal?p+'% of '+fmt(goal):'Set one goal for all your savings together.')+'</p>'+
    (left?'<p class="num small muted">'+left+'</p>':'')+'<div class="btns"><button class="btn" data-act="total-goal">'+(g?'Edit goal':'Set total savings goal')+'</button></div></div>';
}
function goalSheet(){
  var g=S.meta.total||{};
  openSheet('<h2>Total savings goal</h2><p class="small muted" style="margin:0 0 12px">Money in all your savings accounts counts towards it. Available money does not.</p>'+
   '<div class="field"><label for="g-amount">Goal amount (Rs)</label><input id="g-amount" inputmode="numeric" placeholder="0" value="'+esc(g.amount||'')+'"></div>'+
   '<div class="field"><label for="g-end">Goal end date (optional)</label><input id="g-end" type="date" value="'+esc(g.end||'')+'"></div>'+
   '<div class="btns"><button class="btn primary" data-act="save-total" style="flex:1">Save</button><button class="btn" data-act="close">Cancel</button></div>'+
   (g.amount?'<button class="btn danger block" data-act="del-total" style="margin-top:10px">Remove goal</button>':''));
}
function noSpendPanel(){
  var t=new Date(),now=t.getDate(),days=new Date(t.getFullYear(),t.getMonth()+1,0).getDate(),m=today().slice(0,7),spent={},cells='',free=0;
  S.entries.forEach(function(e){if(e.type==='expense'&&e.date.slice(0,7)===m)spent[+e.date.slice(8)]=1});
  for(var d=1;d<=days;d++){if(d<=now&&!spent[d])free++;cells+='<span class="'+(d>now?'':spent[d]?'spent':'free')+'">'+d+'</span>'}
  return '<div class="panel"><h3>No-spend days: '+free+' this month</h3><div class="nsd">'+cells+'</div></div>';
}
function vHome(){
  var av=balance('avail'),st=stats(ui.period);
  var owedRem=0,oweRem=0;
  S.debts.owed.forEach(function(d){owedRem+=d.total-debtPaid(d)});
  S.debts.owe.forEach(function(d){oweRem+=d.total-debtPaid(d)});
  var net=st.income-st.expense;
  var seg=[['week','Week'],['month','Month'],['year','Year'],['life','Lifetime']].map(function(p){return '<button data-act="period" data-v="'+p[0]+'" class="'+(ui.period===p[0]?'on':'')+'">'+p[1]+'</button>'}).join('');
  return '<div class="wcols"><div><div class="hero '+(av<0?'neg':'')+'"><div class="lbl">Available to spend</div><div class="big num">'+fmt(av)+'</div><div class="hsub num">Total savings '+fmt(totalSavings())+'</div></div>'+
  backupBanner()+quickPanel()+
  '<div class="seg" role="group" aria-label="Period">'+seg+'</div>'+
  '<div class="grid2">'+
   '<div class="stat"><div class="k">Income</div><div class="v num pos">'+fmt(st.income)+'</div></div>'+
   '<div class="stat"><div class="k">Expenses</div><div class="v num negc">'+fmt(st.expense)+'</div></div>'+
   '<div class="stat"><div class="k">Moved to savings</div><div class="v num">'+fmt(st.moved)+'</div></div>'+
   '<div class="stat"><div class="k">Income minus expenses</div><div class="v num '+(net<0?'negc':'pos')+'">'+fmt(net)+'</div></div>'+
  '</div>'+
  '<div class="grid2" style="margin-top:10px">'+
   '<div class="stat"><div class="k">Money owed to you</div><div class="v num">'+fmt(owedRem)+'</div><div class="small muted num">still to receive · '+fmt(st.recvd)+' came in</div></div>'+
   '<div class="stat"><div class="k">Money you owe</div><div class="v num">'+fmt(oweRem)+'</div><div class="small muted num">still to pay · '+fmt(st.paidBack)+' paid back</div></div>'+
  '</div>'+
  '</div><div>'+jarPanel()+noSpendPanel()+'</div></div>'+
  '<div class="wcols"><div class="panel"><h3>Expenses by section</h3>'+rowsBreakdown(st.byExp,st.expense,'expense','exp')+'</div>'+
  '<div class="panel"><h3>Income by source</h3>'+rowsBreakdown(st.byInc,st.income,'income','inc')+'</div></div>';
}
function entryTitle(e){
  if(e.type==='transfer'){var f=acct(e.from),t=acct(e.to);return (f?f.name:'?')+' → '+(t?t.name:'?')}
  return secName(e.section,e.type==='income'?'income':'expense');
}
function vHistory(){
  var h=ui.h;
  function so(list){return list.map(function(x){return '<option value="'+x.id+'"'+(h.section===x.id?' selected':'')+'>'+esc(x.name)+'</option>'}).join('')}
  var secOpts='<option value="">All sections</option><optgroup label="Income sources">'+so(S.sections.income)+'</optgroup><optgroup label="Expense sections">'+so(S.sections.expense)+'</optgroup><option value="_none"'+(h.section==='_none'?' selected':'')+'>Uncategorized</option>';
  var typeOpts=[['','All types'],['income','Income'],['expense','Expense'],['transfer','Transfer']].map(function(t){return '<option value="'+t[0]+'"'+(h.type===t[0]?' selected':'')+'>'+t[1]+'</option>'}).join('');
  var accOpts='<option value="">All accounts</option>'+opts(S.accounts,h.account);
  var active=!!(h.type||h.section||h.account||h.from||h.to);
  var panel=h.open?'<div class="panel" style="margin:0 0 12px"><div class="grid2"><div class="field"><label for="h-type">Type</label><select id="h-type" data-h="type">'+typeOpts+'</select></div><div class="field"><label for="h-account">Account</label><select id="h-account" data-h="account">'+accOpts+'</select></div></div>'+
    '<div class="field"><label for="h-section">Section</label><select id="h-section" data-h="section">'+secOpts+'</select></div>'+
    '<div class="grid2"><div class="field"><label for="h-from">From</label><input id="h-from" data-h="from" type="date" value="'+esc(h.from)+'"></div><div class="field"><label for="h-to">To</label><input id="h-to" data-h="to" type="date" value="'+esc(h.to)+'"></div></div>'+
    '<button class="btn sm" data-act="clear-filters">Clear filters</button></div>':'';
  return '<div class="btns" style="flex-wrap:nowrap;margin-bottom:12px"><input id="h-q" data-h="q" type="search" placeholder="Search notes, sections, accounts" value="'+esc(h.q)+'" style="flex:1;min-width:0;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:10px 12px;min-height:44px"><button class="btn" data-act="toggle-filters">Filters'+(active?' •':'')+'</button></div>'+
    panel+'<div id="hlist">'+histListHtml()+'</div>';
}
function daysLeft(end){
  if(!end)return '';
  var n=Math.ceil((new Date(end+'T00:00:00')-new Date(today()+'T00:00:00'))/864e5);
  return n>=0?n+' days left':'Goal date passed';
}
function vAccounts(){
  var h=
    '<div class="btns" style="margin-bottom:14px"><button class="btn primary" data-act="move">Move money</button><button class="btn" data-act="new-acct">Add savings account</button></div>';
  return h+jarPanel()+S.accounts.map(function(a){
    var b=balance(a.id),g='';
    if(a.kind==='savings'&&(a.goal>0||a.end)){
      var pct=a.goal>0?Math.max(0,Math.min(100,Math.round(b*100/a.goal))):0;
      g=(a.goal>0?'<div class="bar"><i style="width:'+pct+'%"></i></div><div class="row small muted" style="padding-bottom:0"><span class="num">'+pct+'% of '+fmt(a.goal)+'</span><span>'+esc(daysLeft(a.end))+'</span></div>':'<div class="small muted">'+esc(daysLeft(a.end))+'</div>');
    }
    return '<div class="panel"><div class="row" style="padding-top:0"><div class="l"><h3 style="margin:0">'+esc(a.name)+'</h3><div class="small muted">'+(a.kind==='main'?'Spending money':'Savings')+(a.start?' · started with '+fmt(a.start):'')+'</div></div>'+
      '<div class="r"><div class="num" style="font-family:var(--display);font-weight:700;font-size:20px;text-align:right;'+(b<0?'color:var(--neg)':'')+'">'+fmt(b)+'</div><button class="btn sm" style="margin-top:6px" data-act="edit-acct" data-id="'+a.id+'">Edit</button></div></div>'+g+'</div>';
  }).join('');
}
function vDebts(){
  var k=ui.debtKind,list=S.debts[k];
  var seg='<div class="seg"><button data-act="dkind" data-v="owed" class="'+(k==='owed'?'on':'')+'">Owed to me</button><button data-act="dkind" data-v="owe" class="'+(k==='owe'?'on':'')+'">I owe</button></div>';
  var h=seg+
   '<button class="btn primary block" data-act="new-debt">'+(k==='owed'?'Add person who owes you':'Add money I borrowed')+'</button>';
  if(!list.length)return h+'<div class="empty">Nothing here yet.</div>';
  var card=function(d){
    var paid=debtPaid(d),rem=d.total-paid,pct=d.total>0?Math.max(0,Math.min(100,Math.round(paid*100/d.total))):0;
    var pays=d.payments.slice().sort(function(a,b){return a.date<b.date?1:-1}).map(function(p){
      return '<div class="row small"><span class="l">'+dfmt(p.date)+'</span><span class="r num">'+fmt(p.amount)+' <button class="iconbtn" style="display:inline-grid;vertical-align:middle" data-act="del-pay" data-id="'+d.id+'" data-pid="'+p.id+'" aria-label="Delete payment">'+IC.bin+'</button></span></div>';
    }).join('')||'<div class="small muted">No payments yet.</div>';
    return '<div class="panel"><div class="row" style="padding-top:0"><h3 class="l" style="margin:0">'+esc(d.name)+(paid>=d.total?' <span class="chip transfer">Settled</span>':'')+'</h3><span style="display:flex"><button class="iconbtn" data-act="edit-debt" data-id="'+d.id+'" aria-label="Edit this debt">'+IC.edit+'</button><button class="iconbtn" data-act="del-debt" data-id="'+d.id+'" aria-label="Delete this debt">'+IC.bin+'</button></span></div>'+
     (ui.debtKind==='owed'?'<div class="small muted" style="margin-top:2px">'+(d.from&&acct(d.from)?'Lent from '+esc(acct(d.from).name)+'. Payments go back there.':'Not counted against any account. Payments go to Available.')+'</div>':'')+
     '<div class="grid2" style="margin-top:6px"><div><div class="small muted">Total</div><div class="num" style="font-weight:600">'+fmt(d.total)+'</div></div><div><div class="small muted">Paid so far</div><div class="num" style="font-weight:600">'+fmt(paid)+'</div></div></div>'+
     '<div class="row"><span class="muted">Remaining</span><span class="num" style="font-family:var(--display);font-weight:700;font-size:20px">'+fmt(rem)+'</span></div>'+
     '<div class="bar"><i style="width:'+pct+'%"></i></div>'+
     '<div class="quick"><button class="btn" data-act="quickamt" data-id="'+d.id+'" data-v="500">500</button><button class="btn" data-act="quickamt" data-id="'+d.id+'" data-v="1000">1000</button></div>'+
     '<div class="grid2"><div class="field" style="margin:0"><label for="amt-'+d.id+'">Amount</label><input id="amt-'+d.id+'" inputmode="numeric" placeholder="0"></div><div class="field" style="margin:0"><label for="dt-'+d.id+'">Date</label><input id="dt-'+d.id+'" type="date" value="'+today()+'"></div></div>'+
     '<div class="btns" style="margin-top:10px"><button class="btn primary" data-act="add-pay" data-id="'+d.id+'">'+(k==='owed'?'Add payment received':'Add payment I made')+'</button><button class="btn" data-act="toggle-pays" data-id="'+d.id+'">Show payments</button></div>'+
     '<div id="pays-'+d.id+'" hidden style="margin-top:8px">'+pays+'</div></div>';
  };
  var act=list.filter(function(d){return d.total-debtPaid(d)>0});
  var done=list.filter(function(d){return d.total-debtPaid(d)<=0});
  var out=h+act.map(card).join('');
  if(!act.length)out+='<div class="empty">'+(done.length?'All settled.':'Nothing here yet.')+'</div>';
  if(done.length){
    out+='<div class="sechd"><h2>Settled ('+done.length+')</h2><button class="btn sm" data-act="toggle-settled">'+(ui.showSettled?'Hide':'Show')+'</button></div>';
    if(ui.showSettled)out+=done.map(card).join('');
  }
  return out;
}
function vMore(){
  function secList(kind,label){
    var l=S.sections[kind];
    return '<div class="panel"><h3>'+label+'</h3>'+(l.map(function(s){return '<div class="row"><span class="l">'+esc(s.name)+'</span><span style="display:flex"><button class="iconbtn" data-act="edit-sec" data-kind="'+kind+'" data-id="'+s.id+'" aria-label="Rename '+esc(s.name)+'">'+IC.edit+'</button><button class="iconbtn" data-act="del-sec" data-kind="'+kind+'" data-id="'+s.id+'" aria-label="Delete '+esc(s.name)+'">'+IC.bin+'</button></span></div>'}).join('')||'<div class="muted small">None.</div>')+
     '<div class="btns" style="margin-top:8px;flex-wrap:nowrap"><input id="newsec-'+kind+'" placeholder="New name" style="flex:1;min-width:0;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px 12px;min-height:44px"><button class="btn" data-act="add-sec" data-kind="'+kind+'">Add</button></div></div>';
  }
  return '<div class="panel"><h3>Bring in your phone wallet</h3><p class="small muted" style="margin:0 0 10px">On your phone, open Wallet, go to More and tap Save backup file. Send that file to this laptop, then choose it here. It replaces what is on this page, and the phone and laptop do not sync afterwards.</p><button class="btn primary" data-act="restore-file">Choose wallet backup file</button></div>'+
   '<div class="panel"><h3>Backup and restore</h3><p class="small muted" style="margin:0 0 10px">Your money records live only in this browser. Save a backup now and then, and keep a copy in Drive.</p>'+
   '<div class="btns"><button class="btn primary" data-act="backup">Save backup file</button><button class="btn" data-act="restore-file">Restore from backup file</button><button class="btn" data-act="csv">Export entries as CSV</button></div>'+
   '<input type="file" id="rfile" accept=".json,application/json,text/plain" hidden>'+
   '<p class="small muted" style="margin:10px 0 0">'+lastBackupText()+' '+storageText()+'</p>'+
   '<div id="bkout" style="margin-top:12px"></div>'+
   '<div class="field" style="margin-top:14px"><label for="rpaste">Or restore from pasted backup text</label><textarea class="code" id="rpaste" placeholder="Paste backup text here"></textarea></div>'+
   '<button class="btn" data-act="restore-paste">Restore from pasted text</button><p class="werr" id="rerr" role="alert"></p></div>'+
   lockPanel()+quickMgr()+
   '<div class="sechd"><h2>Sections</h2></div>'+secList('income','Income sources')+secList('expense','Expense sections')+
   '<p class="small muted" style="margin-top:16px">Deleting a section keeps its entries. They show as Uncategorized.</p>';
}
function render(){
  var on=location.hash.slice(1).split('/')[0]==='money';
  page.hidden=!on;
  if(!on)return;
  document.getElementById('view').hidden=true;document.title='Money · Peach Pit';
  var month=new Date().toLocaleDateString('en-GB',{month:'long'});
  var head=banner('money','Money','Make '+month+' count.',['💰','🪙','🐷','💎'],locked?'':'<button class="btn" data-act="add">Add entry</button>');
  if(locked){page.innerHTML=head+'<div class="panel wlock"><h3>Money is locked</h3><p class="muted">'+lockMsg+'</p><button class="btn primary" data-act="unlock">Unlock</button><p class="small muted">Cannot unlock? Clearing this site\'s data and restoring from your backup gets you back in.</p></div>';return}
  var map={home:vHome,history:vHistory,accounts:vAccounts,debts:vDebts,more:vMore};
  page.innerHTML=head+'<div class="seg wtabs" role="group" aria-label="Money sections">'+TABS.map(function(t){return '<button data-act="tab" data-v="'+t[0]+'" aria-pressed="'+(ui.tab===t[0])+'" class="'+(ui.tab===t[0]?'on':'')+'">'+t[1]+'</button>'}).join('')+'</div>'+map[ui.tab]();
}

/* ---------- sheet + toast ---------- */
function toast(m){var e=box.open&&box.querySelector('.werr');if(e){e.textContent=m;return}cheer(m)}
function openSheet(html){document.getElementById('sheetin').innerHTML=html+'<p class="werr" role="alert"></p>';if(!box.open)box.showModal()}
function closeSheet(){if(box.open)box.close();form=null;pending=null;aform=null;dform=null;sform=null}
var form=null,pending=null;
function confirmBox(msg,label,fn){
  pending=fn;
  openSheet('<h2>Are you sure?</h2><p style="margin:0 0 16px">'+esc(msg)+'</p><div class="btns"><button class="btn danger" data-act="confirm-yes">'+esc(label)+'</button><button class="btn" data-act="close">Cancel</button></div>');
}
function opts(list,sel,key,lab){return list.map(function(o){return '<option value="'+esc(o[key||'id'])+'"'+(o[key||'id']===sel?' selected':'')+'>'+esc(o[lab||'name'])+'</option>'}).join('')}

/* entry form */
function entrySheet(){
  var f=form,isT=f.type==='transfer';
  var tabs=f.id?'':'<div class="seg" style="margin-top:0">'+['expense','income','transfer'].map(function(t){return '<button data-act="etype" data-v="'+t+'" class="'+(f.type===t?'on':'')+'">'+t.charAt(0).toUpperCase()+t.slice(1)+'</button>'}).join('')+'</div>';
  var h='<h2>'+(f.id?'Edit entry':'New entry')+'</h2>'+tabs+
   '<div class="field"><label for="f-amount">Amount (Rs)</label><input id="f-amount" data-f="amount" inputmode="numeric" placeholder="0" value="'+esc(f.amount)+'"></div>'+
   '<div class="field"><label for="f-date">Date</label><input id="f-date" data-f="date" type="date" value="'+esc(f.date)+'"></div>';
  if(!isT){
    var kind=f.type==='income'?'income':'expense';
    var secs=S.sections[kind];
    h+='<div class="field"><label for="f-section">'+(kind==='income'?'Source':'Section')+'</label><select id="f-section" data-f="section">'+opts(secs,f.section)+(secs.every(function(s){return s.id!==f.section})&&f.section?'<option value="'+esc(f.section)+'" selected>Uncategorized</option>':'')+'</select></div>';
    if(kind==='expense')h+='<div class="field"><label for="f-account">Paid from</label><select id="f-account" data-f="account">'+opts(S.accounts,f.account)+'</select></div>';
    h+='<div class="field"><label for="f-note">'+(kind==='income'?'Details':'What was it for?')+'</label><input id="f-note" data-f="note" value="'+esc(f.note)+'" placeholder="Optional"></div>';
  }else{
    h+='<div class="field"><label for="f-from">From</label><select id="f-from" data-f="from">'+opts(S.accounts,f.from)+'</select></div>'+
       '<div class="field"><label for="f-to">To</label><select id="f-to" data-f="to">'+opts(S.accounts,f.to)+'</select></div>'+
       '<div class="field"><label for="f-note">Note</label><input id="f-note" data-f="note" value="'+esc(f.note)+'" placeholder="Optional"></div>';
  }
  h+='<div class="btns"><button class="btn primary" data-act="save-entry" style="flex:1">Save</button><button class="btn" data-act="close">Cancel</button></div>';
  if(!f.id&&!isT)h+='<button class="btn block" style="margin-top:10px" data-act="save-quick">Save as quick button</button>';
  openSheet(h);
}
function newForm(type,id){
  var e=id?S.entries.filter(function(x){return x.id===id})[0]:null;
  if(e){form={id:e.id,type:e.type,amount:String(e.amount),date:e.date,section:e.section||'',note:e.note||'',account:e.account||'avail',from:e.from||'avail',to:e.to||(S.accounts[1]&&S.accounts[1].id)||'avail'};}
  else{
    var sv=S.accounts.filter(function(a){return a.kind==='savings'})[0];
    form={id:null,type:type||'expense',amount:'',date:today(),section:'',note:'',account:'avail',from:'avail',to:sv?sv.id:'avail'};
    setDefaultSection();
  }
  entrySheet();
}
function setDefaultSection(){var l=S.sections[form.type==='income'?'income':'expense'];form.section=l.length?l[0].id:''}
function saveEntry(){
  var f=form,amount=num(f.amount);
  if(amount<=0){toast('Enter an amount above zero.');return}
  if(!f.date){toast('Choose a date.');return}
  var old=f.id?S.entries.filter(function(x){return x.id===f.id})[0]:null;
  var warn='';
  if(f.type==='transfer'&&f.from===f.to){toast('Choose two different accounts.');return}
  var e={id:f.id||uid(),type:f.type,amount:amount,date:f.date,note:f.note.trim()};
  if(f.type==='income'){e.section=f.section;e.account='avail'}
  else if(f.type==='expense'){
    e.section=f.section;e.account=f.account;
    var bal=balance(f.account)+(old&&old.type==='expense'&&(old.account||'avail')===f.account?old.amount:0);
    if(amount>bal)warn='Only '+fmt(bal)+' in '+acct(f.account).name+'. Saved anyway.';
  }else{
    e.from=f.from;e.to=f.to;
    var b2=balance(f.from)+(old&&old.type==='transfer'&&old.from===f.from?old.amount:0);
    if(amount>b2)warn='Only '+fmt(b2)+' in '+acct(f.from).name+'. Saved anyway.';
  }
  if(old){S.entries[S.entries.indexOf(old)]=e}else S.entries.push(e);
  save();closeSheet();render();toast(warn||'Saved.');
}

/* account form */
var aform=null,sform=null;
function acctSheet(){
  var a=aform,sv=a.kind==='savings';
  openSheet('<h2>'+(a.isNew?'New savings account':'Edit account')+'</h2>'+
   '<div class="field"><label for="a-name">Name</label><input id="a-name" data-a="name" value="'+esc(a.name)+'"></div>'+
   '<div class="field"><label for="a-start">Starting balance (money you had before using the app)</label><input id="a-start" data-a="start" inputmode="numeric" value="'+esc(a.start)+'" placeholder="0"></div>'+
   (sv?'<div class="field"><label for="a-goal">Goal amount (optional)</label><input id="a-goal" data-a="goal" inputmode="numeric" value="'+esc(a.goal)+'" placeholder="0"></div>'+
       '<div class="field"><label for="a-end">Goal end date (optional)</label><input id="a-end" data-a="end" type="date" value="'+esc(a.end)+'"></div>':'')+
   (a.isNew||a.id==='avail'?'':'<button class="btn danger block" data-act="del-acct" style="margin-bottom:12px">Delete account</button>')+
   '<div class="btns"><button class="btn primary" data-act="save-acct" style="flex:1">Save</button><button class="btn" data-act="close">Cancel</button></div>');
}
function saveAcct(){
  var a=aform,name=a.name.trim();
  if(!name){toast('Give the account a name.');return}
  var o=a.isNew?{id:uid(),kind:'savings'}:acct(a.id);
  o.name=name;o.start=num(a.start);
  if(o.kind==='savings'){o.goal=num(a.goal);o.end=a.end||''}
  if(a.isNew)S.accounts.push(o);
  save();aform=null;closeSheet();render();toast('Saved.');
}

/* debt form */
var dform=null;
function debtSheet(){
  var d=dform;
  openSheet('<h2>'+(d.id?'Edit debt':(d.kind==='owed'?'Add person who owes you':'Add money I borrowed'))+'</h2>'+
   '<div class="field"><label for="d-name">'+(d.kind==='owed'?'Person':'Borrowed from')+'</label><input id="d-name" data-d="name" value="'+esc(d.name)+'"></div>'+
   '<div class="field"><label for="d-total">Total amount (Rs)</label><input id="d-total" data-d="total" inputmode="numeric" value="'+esc(d.total)+'" placeholder="0"></div>'+
   (d.kind==='owed'?'<div class="field"><label for="d-from">Lent from</label><select id="d-from" data-d="from"><option value=""'+(d.from?'':' selected')+'>Do not change any balance</option>'+opts(S.accounts,d.from)+'</select></div><p class="small muted" style="margin:0 0 12px">The amount leaves that account now, and payments you receive go back into it. Choose "Do not change any balance" if the money is already out of your accounts in the app.</p>':'')+
   (d.kind==='owe'?'<label class="check"><input type="checkbox" id="d-avail" data-d="addAvail"'+(d.addAvail?' checked':'')+'><span>Add this amount to Available now (untick if you already spent it)</span></label>':'')+
   (d.id&&d.kind==='owe'?'<p class="small muted" style="margin:0 0 12px">Changing the total changes Available if this amount was added to it.</p>':'')+'<div class="btns"><button class="btn primary" data-act="save-debt" style="flex:1">Save</button><button class="btn" data-act="close">Cancel</button></div>');
}
function saveDebt(){
  var d=dform,name=d.name.trim(),total=num(d.total);
  if(!name){toast('Enter a name.');return}
  if(total<=0){toast('Enter a total above zero.');return}
  var warn='';
  if(d.kind==='owed'&&d.from&&!d.id&&total>balance(d.from))warn='Only '+fmt(balance(d.from))+' in '+acct(d.from).name+'. Saved anyway.';
  if(d.id){var x=S.debts[d.kind].filter(function(y){return y.id===d.id})[0];x.name=name;x.total=total;if(d.kind==='owe')x.addAvail=!!d.addAvail;else x.from=d.from||''}
  else S.debts[d.kind].push({id:uid(),name:name,total:total,date:today(),addAvail:d.kind==='owe'?!!d.addAvail:false,from:d.kind==='owed'?(d.from||''):undefined,payments:[]});
  save();dform=null;closeSheet();render();toast(warn||'Saved.');
}

/* backup */
function copyText(txt,done){
  function fallback(){var ta=document.getElementById('bktext');if(ta){ta.focus();ta.select();try{document.execCommand('copy');done(true)}catch(e){done(false)}}else done(false)}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){done(true)},fallback);return}}catch(e){}
  fallback();
}
function showText(label,txt,filename,mime){
  var el=document.getElementById('bkout');
  el.innerHTML='<div class="small muted" style="margin-bottom:6px">'+label+'</div><textarea class="code" id="bktext" readonly></textarea>'+
    '<div class="btns" style="margin-top:8px"><button class="btn" data-act="copybk">Copy text</button></div>';
  document.getElementById('bktext').value=txt;
  window.__bk={txt:txt,filename:filename,mime:mime};
}
function tryDownload(txt,filename,mime){
  try{var b=new Blob([txt],{type:mime});var u=URL.createObjectURL(b);var a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(u)},4000)}catch(e){}
}
function csvCell(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function buildCsv(){
  var rows=[['Date','Type','Amount','Section','Account','From','To','Note']];
  S.entries.slice().sort(function(a,b){return a.date<b.date?-1:1}).forEach(function(e){
    var acc=e.type==='transfer'?'':(acct(e.account||'avail')||{}).name||'';
    var f=e.type==='transfer'?(acct(e.from)||{}).name||'':'',t=e.type==='transfer'?(acct(e.to)||{}).name||'':'';
    rows.push([e.date,e.type,e.amount,e.type==='transfer'?'':secName(e.section,e.type==='income'?'income':'expense'),acc,f,t,e.note||'']);
  });
  return rows.map(function(r){return r.map(csvCell).join(',')}).join('\n');
}
// text that travelled through a chat or notes app picks up invisible characters, curly quotes or extra lines
function readBackup(text){
  var t=String(text).replace(/[\u200B-\u200F\u2060\uFEFF]/g,'').replace(/\u00A0/g,' ');
  var a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a)return null;t=t.slice(a,b+1);
  try{return JSON.parse(t)}catch(e){}
  try{return JSON.parse(t.replace(/[\u201C\u201D]/g,'"'))}catch(e){return null}
}
function restoreError(m){var e=document.getElementById('rerr');if(e)e.textContent=m;toast(m)}
function restoreFrom(text){
  restoreError('');
  var o=readBackup(text);
  if(!o){restoreError('Could not read that. Part of the text may be missing, so try the backup file instead.');return}
  if(o.wallet)o=o.wallet;
  if(!valid(o)){restoreError('That is not a wallet backup. Use Save backup file in the Wallet app.');return}
  confirmBox('Restoring replaces everything in the app with the contents of this backup.','Replace everything',function(){var lk=S.meta&&S.meta.lock;o.quick=o.quick||[];o.meta=o.meta||{};o.meta.lock=lk||null;if(!o.meta.total&&S.meta.total)o.meta.total=S.meta.total;S=o;save();closeSheet();render();toast('Backup restored.')});
}

/* ---------- actions ---------- */
var A={
  tab:function(t){ui.tab=t.dataset.v;render();window.scrollTo(0,0)},
  period:function(t){ui.period=t.dataset.v;render()},
  'goto-backup':function(){ui.tab='more';render();window.scrollTo(0,0)},
  'toggle-filters':function(){ui.h.open=!ui.h.open;render()},
  'clear-filters':function(){var o=ui.h.open;ui.h={q:'',type:'',section:'',account:'',from:'',to:'',open:o};render()},
  quick:function(t){
    var q=S.quick.filter(function(x){return x.id===t.dataset.id})[0];if(!q)return;
    form={id:null,type:q.type,amount:String(q.amount),date:today(),section:q.section||'',note:q.note||'',account:acct(q.account)?q.account:'avail',from:'avail',to:'avail'};
    entrySheet();
  },
  'save-quick':function(){
    var f=form;if(!f||f.type==='transfer')return;
    var amount=num(f.amount);if(amount<=0){toast('Enter an amount first.');return}
    var note=(f.note||'').trim();
    S.quick.push({id:uid(),label:note||secName(f.section,f.type==='income'?'income':'expense'),type:f.type,amount:amount,section:f.section,account:f.account,note:note});
    save();render();toast('Quick button added to Overview.');
  },
  'del-quick':function(t){S.quick=S.quick.filter(function(q){return q.id!==t.dataset.id});save();render()},
  'edit-sec':function(t){
    var k=t.dataset.kind,x=S.sections[k].filter(function(y){return y.id===t.dataset.id})[0];if(!x)return;
    sform={kind:k,id:x.id,name:x.name};
    openSheet('<h2>Rename</h2><div class="field"><label for="s-name">Name</label><input id="s-name" data-s="name" value="'+esc(x.name)+'"></div><div class="btns"><button class="btn primary" data-act="save-sec" style="flex:1">Save</button><button class="btn" data-act="close">Cancel</button></div>');
  },
  'save-sec':function(){
    var f=sform,name=f.name.trim();if(!name){toast('Enter a name.');return}
    S.sections[f.kind].filter(function(y){return y.id===f.id})[0].name=name;
    save();closeSheet();render();toast('Saved.');
  },
  'edit-debt':function(t){
    var d=S.debts[ui.debtKind].filter(function(y){return y.id===t.dataset.id})[0];if(!d)return;
    dform={id:d.id,kind:ui.debtKind,name:d.name,total:String(d.total),addAvail:!!d.addAvail,from:d.from||''};debtSheet();
  },
  'del-acct':function(){
    var id=aform.id;
    if(S.entries.some(function(e){return e.account===id||e.from===id||e.to===id})||S.debts.owed.some(function(d){return d.from===id})){toast('This account has entries or a debt linked to it. Edit or delete those first.');return}
    confirmBox('Delete this account? Its starting balance goes with it.','Delete',function(){S.accounts=S.accounts.filter(function(x){return x.id!==id});save();closeSheet();render()});
  },
  'lock-on':function(){
    if(!(window.PublicKeyCredential&&navigator.credentials&&window.isSecureContext)){toast('This browser does not support the lock.');return}
    navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'Peach Pit'},user:{id:rnd(16),name:'money',displayName:'Peach Pit Money'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}})
      .then(function(c){S.meta.lock={id:b64(c.rawId)};save();render();toast('Money lock is on.')})
      .catch(function(){toast('Could not turn on the lock. Check that Windows Hello or a screen lock is set up.')});
  },
  'lock-off':function(){
    try{authenticate().then(function(){S.meta.lock=null;save();render();toast('Lock turned off.')}).catch(function(){toast('Could not confirm it is you. The lock stays on.')})}
    catch(e){toast('Could not confirm it is you. The lock stays on.')}
  },
  unlock:function(){tryUnlock()},
  'toggle-settled':function(){ui.showSettled=!ui.showSettled;render()},
  dkind:function(t){ui.debtKind=t.dataset.v;render()},
  add:function(){newForm('expense')},
  close:function(){closeSheet()},
  'confirm-yes':function(){var f=pending;pending=null;if(f)f()},
  etype:function(t){var f=form;f.type=t.dataset.v;if(f.type!=='transfer')setDefaultSection();entrySheet()},
  'save-entry':saveEntry,
  'edit-entry':function(t){newForm(null,t.dataset.id)},
  'del-entry':function(t){var id=t.dataset.id;confirmBox('Delete this entry? Balances will update.','Delete',function(){S.entries=S.entries.filter(function(e){return e.id!==id});save();closeSheet();render()})},
  move:function(){newForm('transfer');},
  'total-goal':function(){goalSheet()},
  'save-total':function(){
    var amount=num(document.getElementById('g-amount').value);
    if(amount<=0){toast('Enter an amount above zero.');return}
    S.meta.total={amount:amount,end:document.getElementById('g-end').value};
    save();closeSheet();render();toast('Saved.');
  },
  'del-total':function(){delete S.meta.total;save();closeSheet();render()},
  'new-acct':function(){aform={isNew:true,kind:'savings',name:'',start:'',goal:'',end:''};acctSheet()},
  'edit-acct':function(t){var a=acct(t.dataset.id);aform={id:a.id,kind:a.kind,name:a.name,start:a.start?String(a.start):'',goal:a.goal?String(a.goal):'',end:a.end||''};acctSheet()},
  'save-acct':saveAcct,
  'new-debt':function(){dform={kind:ui.debtKind,name:'',total:'',addAvail:true,from:ui.debtKind==='owed'?'avail':''};debtSheet()},
  'save-debt':saveDebt,
  'del-debt':function(t){var id=t.dataset.id,k=ui.debtKind;confirmBox('Deleting removes its payments too, so Available will change. A settled debt can simply stay in the Settled list.','Delete',function(){S.debts[k]=S.debts[k].filter(function(d){return d.id!==id});save();closeSheet();render()})},
  quickamt:function(t){document.getElementById('amt-'+t.dataset.id).value=t.dataset.v},
  'toggle-pays':function(t){var el=document.getElementById('pays-'+t.dataset.id);el.hidden=!el.hidden;t.textContent=el.hidden?'Show payments':'Hide payments'},
  'add-pay':function(t){
    var id=t.dataset.id,amt=num(document.getElementById('amt-'+id).value),dt=document.getElementById('dt-'+id).value;
    if(amt<=0){toast('Enter an amount above zero.');return}
    if(!dt){toast('Choose a date.');return}
    var d=S.debts[ui.debtKind].filter(function(x){return x.id===id})[0];
    var rem=d.total-debtPaid(d);
    d.payments.push({id:uid(),amount:amt,date:dt});save();render();
    toast(amt>rem?'Saved. That is more than the remaining '+fmt(rem)+'.':'Payment added.');
  },
  'del-pay':function(t){var id=t.dataset.id,pid=t.dataset.pid;confirmBox('Delete this payment?','Delete',function(){var d=S.debts[ui.debtKind].filter(function(x){return x.id===id})[0];d.payments=d.payments.filter(function(p){return p.id!==pid});save();closeSheet();render()})},
  'add-sec':function(t){var k=t.dataset.kind,i=document.getElementById('newsec-'+k),n=i.value.trim();if(!n){toast('Type a name first.');return}S.sections[k].push({id:uid(),name:n});save();render()},
  'del-sec':function(t){var k=t.dataset.kind,id=t.dataset.id;confirmBox('Delete this section? Its entries stay and show as Uncategorized.','Delete',function(){S.sections[k]=S.sections[k].filter(function(s){return s.id!==id});save();closeSheet();render()})},
  backup:function(){S.meta.lastBackup=today();save();var txt=JSON.stringify(S,null,2),name='wallet-backup-'+today()+'.json';tryDownload(txt,name,'application/json');showText('If the file did not download, copy this text and paste it into a note or Drive file. You can restore from it later.',txt,name,'application/json')},
  csv:function(){var txt=buildCsv();showText('CSV for Excel or Google Sheets. Copy it, or save it as a file if your browser allows.',txt,'wallet-entries.csv','text/csv');tryDownload(txt,'wallet-entries.csv','text/csv')},
  copybk:function(){var b=window.__bk;if(!b)return;copyText(b.txt,function(ok){toast(ok?'Copied.':'Copy failed. Select the text and copy it by hand.')})},
  'restore-file':function(){document.getElementById('rfile').click()},
  'restore-paste':function(){var v=document.getElementById('rpaste').value.trim();if(!v){toast('Paste the backup text first.');return}restoreFrom(v)}
};
function onClick(e){
  if(e.target===box){closeSheet();return}
  var t=e.target.closest('[data-act]');if(!t)return;
  var fn=A[t.dataset.act];if(fn)fn(t);
}
function on(type,fn){page.addEventListener(type,fn);box.addEventListener(type,fn)}
on('click',onClick);
box.addEventListener('cancel',function(){form=null;pending=null;aform=null;dform=null;sform=null});
box.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();var b=box.querySelector('.btn.primary');if(b)b.click()}});
on('input',function(e){
  var t=e.target;
  if(form&&t.dataset.f){form[t.dataset.f]=t.value}
  if(aform&&t.dataset.a){aform[t.dataset.a]=t.value}
  if(dform&&t.dataset.d){dform[t.dataset.d]=t.type==='checkbox'?t.checked:t.value}
  if(sform&&t.dataset.s){sform[t.dataset.s]=t.value}
  if(t.dataset.h){ui.h[t.dataset.h]=t.value;renderHistList()}
});
on('change',function(e){
  var t=e.target;
  if(dform&&t.dataset.d&&t.type==='checkbox')dform[t.dataset.d]=t.checked;
  if(t.id==='rfile'&&t.files&&t.files[0]){
    var r=new FileReader();r.onload=function(){restoreFrom(String(r.result))};r.readAsText(t.files[0]);t.value='';
  }
});
locked=!!S.meta.lock;
if(locked)showLock();else render();
try{if(navigator.storage&&navigator.storage.persist){navigator.storage.persist().then(function(r){ui.persisted=r;if(ui.tab==='more')render()}).catch(function(){})}}catch(e){}
if(locked&&!page.hidden)setTimeout(tryUnlock,300);
var leftAt=0;
function away(){leftAt=Date.now()}
function back(){if(S.meta.lock&&leftAt&&Date.now()-leftAt>30000){showLock();if(!page.hidden)tryUnlock()}leftAt=0}
var wasOn=!page.hidden;
addEventListener('hashchange',function(){closeSheet();render();var now=!page.hidden;if(wasOn&&!now)away();if(now&&!wasOn){back();if(locked)tryUnlock()}wasOn=now});
document.addEventListener('visibilitychange',function(){if(document.hidden){if(wasOn)away()}else if(wasOn)back()});
addEventListener('storage',function(e){if(e.key===KEY){S=load();render()}});
/* test hook */
window.__wallet={get S(){return S},balance:balance,stats:stats};
})();
