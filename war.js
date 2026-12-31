const $ = i => document.getElementById(i);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e };
const GOAL = 2000, WEEK = 40, DAILY = 5, KEY = "war.tasks";
const SCORE = "https://raw.githubusercontent.com/Sumayya-Hareem/peach-pit/main/score.json";
const todayPK = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());
const pct = (a, b) => Math.min(100, b ? a / b * 100 : 0) + "%";

function duel(box, mine, his) {
  const max = Math.max(mine, his, 1);
  $(box).replaceChildren(...[["You", mine, "me"], ["Him", his, "him"]].map(([name, v, who]) => {
    const bar = el("i"); bar.style.width = pct(v, max);
    return el("div", { className: "side " + who }, el("span", { textContent: name }),
      el("div", { className: "meter" }, bar), el("b", { textContent: v.toLocaleString() }));
  }));
}

function show(score) {
  const today = todayPK(), year = Number(today.slice(0, 4));
  // A new year starts from zero, even before the first score of that year arrives.
  if (year > score.year) score = { ...score, year, warmup: false, players: { me: { days: {} }, him: { days: {} } } };
  const me = stats(score.players.me.days, today), him = stats(score.players.him.days, today);
  const when = new Date(score.updated).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
  $("line").textContent = (score.warmup ? `Warm-up: ${score.year} numbers. The war starts 1 January 2027. ` : "") + `Score updated ${when}.`;

  $("today").classList.toggle("done", me.today > 0);
  $("tcount").textContent = me.streak;
  $("thead").textContent = `${me.streak === 1 ? "day" : "days"} in a row`;
  $("tnote").textContent = `${me.today} ${me.today === 1 ? "commit" : "commits"} today. ` +
    (me.today >= DAILY ? "Today's target is done." : me.today ? `Streak is safe. ${DAILY - me.today} more to reach ${DAILY}.` :
      me.streak ? "Commit before midnight to keep the streak." : "One commit starts a streak.");

  duel("commits", me.total, him.total);
  duel("streaks", me.best, him.best);

  $("wline").textContent = `${me.week} of ${WEEK} commits since Monday.`;
  $("wbar").style.width = pct(me.week, WEEK);
  const gap = me.total - Math.round(GOAL * me.dayOfYear / 365);
  $("yline").textContent = `${me.total.toLocaleString()} of ${GOAL.toLocaleString()}.` +
    (score.warmup ? "" : gap >= 0 ? ` ${gap} ahead of pace.` : ` ${-gap} behind pace.`);
  $("ybar").style.width = pct(me.total, GOAL);

  const first = toDay(score.year + "-01-01"), last = toDay(score.year + "-12-31"), cells = [];
  for (let i = (new Date(first * DAY).getUTCDay() + 6) % 7; i; i--) cells.push(el("i", { className: "blank" }));
  for (let d = first; d <= last; d++) {
    const date = fromDay(d), c = score.players.me.days[date] || 0;
    cells.push(el("i", { title: `${date}: ${c} commits`, className: (c >= 8 ? "l4" : c >= 5 ? "l3" : c >= 2 ? "l2" : c ? "l1" : "") + (date === today ? " now" : "") }));
  }
  $("grid").replaceChildren(...cells);
  const now = $("grid").querySelector(".now"), box = $("grid").parentElement;
  if (now) box.scrollLeft = now.offsetLeft - box.clientWidth / 2;
}

async function load() {
  for (const url of [SCORE, "score.json"]) {
    try {
      const r = await fetch(url, { cache: "no-cache" });
      if (r.ok) return show(await r.json());
    } catch (e) { /* try the next source */ }
  }
  $("line").textContent = "No score yet. Tap Refresh score, then Run workflow on GitHub.";
}

let tasks = [];
try { tasks = JSON.parse(localStorage.getItem(KEY)) || [] } catch (e) {}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(tasks)) } catch (e) { alert("This browser couldn't save your tasks.") }
  drawTasks();
}
function drawTasks() {
  $("tasks").replaceChildren(...(tasks.length ? tasks.map((t, i) => {
    const box = el("input", { type: "checkbox", checked: t.done, onchange: () => { t.done = box.checked; save() } });
    return el("li", { className: t.done ? "done" : "" }, el("label", {}, box, el("span", { textContent: t.text })),
      el("button", { textContent: "Remove", onclick: () => { tasks.splice(i, 1); save() } }));
  }) : [el("p", { textContent: "No tasks yet. Add a few small ones for your bad days." })]));
}
$("add").onsubmit = e => {
  e.preventDefault();
  const text = $("task").value.trim();
  if (text) { tasks.push({ text, done: false }); $("task").value = ""; save() }
};
drawTasks();
load();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
