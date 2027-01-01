// The Health page: the Steady tracker living inside Peach Pit.
// Views, maths and storage are Steady's; this file is the glue to the planner.
// planner.js (a classic script) owns the globals used here: s, store(), banner(), sleepClock(), party() ...

import { h, toast } from './ui/dom.js';
import { createStore } from './store.js';
import { createLocalAdapter, loadWithMigration } from './storage.js';
import { toISO } from './core/dates.js';
import { defaultCheckpointDate } from './core/pace.js';
import { nightHours } from './core/sleep.js';
import { mountToday } from './views/today.js';
import { mountProgress } from './views/progress.js';
import { mountGuide } from './views/guide.js';
import { mountSettings } from './views/settings.js';

const FRESH_START = '2027-01-01';
const TABS = [['today', 'Daily log'], ['progress', 'Progress'], ['guide', 'Plan'], ['settings', 'Settings']];
const ROUTES = { today: mountToday, progress: mountProgress, guide: mountGuide, settings: mountSettings };

window.persistPlanner = () => store(); // the views use `store` for the health store
const page = document.getElementById('health');
const planner = document.getElementById('view');

async function boot() {
  const adapter = createLocalAdapter(localStorage);
  const hs = createStore(adapter, { debounceMs: 150, onError: () => toast('Could not save. This browser may be out of space.') });
  const first = !(await adapter.load());
  const { data } = await loadWithMigration(adapter, localStorage);
  hs.init(data);
  if (first) await setUp(hs);

  const now = () => new Date();
  const root = h('div');
  const tabs = h('div', { class: 'seg tabs', role: 'group', 'aria-label': 'Health sections' });
  const head = h('div');
  page.append(head, tabs, root);
  let destroy = () => {};
  let shownDay = '';

  const navigate = (path) => {
    const target = `#health${path}`;
    if (location.hash === target) route(); else location.hash = target;
  };
  const ctx = { store: hs, adapter, root, now, navigate, refresh: () => route() };

  function route() {
    destroy();
    destroy = () => {};
    const [top, name = 'today', arg] = location.hash.slice(1).split('/');
    const on = top === 'health';
    page.hidden = !on;
    planner.hidden = on || top === 'money'; // money.js draws that page
    if (!on) return;
    const tab = ROUTES[name] ? name : 'today';
    shownDay = toISO(now());
    head.innerHTML = banner('health', 'Health', shownDay < FRESH_START ? 'A fresh start on 1 January. Small and steady is plenty.' : 'Small and steady. One tick at a time.', ['💧', '🌙', '👟', '🍎']);
    tabs.replaceChildren(...TABS.map(([k, label]) => h('button', { type: 'button', 'aria-pressed': String(k === tab), onclick: () => navigate(`/${k}`) }, label)));
    destroy = ROUTES[tab](ctx, arg) || (() => {});
    document.title = 'Health · Peach Pit';
  }

  // keep the planner's own numbers (Today page, monthly reset) in step with the health log
  const mirror = () => {
    const { days, habits } = hs.state;
    const water = habits.find((x) => x.unit === 'glasses');
    const walk = habits.find((x) => x.unit === 'steps');
    for (const [date, day] of Object.entries(days)) {
      s.health[date] = {
        water: day.amounts?.[water?.id] ?? 0,
        steps: day.amounts?.[walk?.id] ?? 0,
        sleep: Math.round((nightHours(day.sleep) ?? 0) * 4) / 4,
        bed: day.sleep?.bed ?? '',
        wake: day.sleep?.wake ?? '',
      };
    }
    s.targets.water = water?.target ?? s.targets.water;
    s.targets.steps = walk?.target ?? s.targets.steps;
    store();
  };
  hs.subscribe(['day', 'habits', '*'], mirror);

  addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
  addEventListener('pagehide', () => hs.flush());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') hs.flush();
    else if (!page.hidden && toISO(now()) !== shownDay) route();
  });
  route();
}

/** First visit: start the plan on 1 January and carry over anything already logged on the old Health page. */
async function setUp(hs) {
  hs.updateSettings({ onboarded: true, name: s.name, startDate: FRESH_START, checkpointDate: defaultCheckpointDate(FRESH_START) });
  for (const [date, old] of Object.entries(s.health)) {
    hs.updateDay(date, (d) => {
      const amounts = {};
      if (old.water > 0) amounts.water = old.water;
      if (old.steps > 0) amounts.walk = old.steps;
      if (Object.keys(amounts).length) d.amounts = amounts;
      if (old.bed || old.wake) d.sleep = { ...(old.bed && { bed: old.bed }), ...(old.wake && { wake: old.wake }) };
      else if (old.sleep > 0) d.sleep = { hours: old.sleep };
    });
  }
  hs.updateSettings({});
  await hs.flush();
}

boot().catch((err) => {
  console.error(err);
  page.hidden = false;
  page.textContent = 'The health page could not start. Try reloading.';
});
