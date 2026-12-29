// Pure date maths, shared by the page and its test.
const DAY = 864e5;
const toDay = s => Date.parse(s + "T00:00:00Z") / DAY;
const fromDay = n => new Date(n * DAY).toISOString().slice(0, 10);

function stats(days, today) {
  const t = toDay(today), year = today.slice(0, 4);
  let total = 0, best = 0, run = 0;
  for (let d = toDay(year + "-01-01"); d <= t; d++) {
    const c = days[fromDay(d)] || 0;
    total += c;
    run = c ? run + 1 : 0;
    best = Math.max(best, run);
  }
  // A streak stays alive until today ends.
  let streak = 0;
  for (let d = days[today] ? t : t - 1; days[fromDay(d)] && fromDay(d).startsWith(year); d--) streak++;
  const monday = t - (new Date(t * DAY).getUTCDay() + 6) % 7;
  let week = 0;
  for (let d = monday; d <= t; d++) week += days[fromDay(d)] || 0;
  return { total, best, streak, week, today: days[today] || 0, dayOfYear: t - toDay(year + "-01-01") + 1 };
}
if (typeof module !== "undefined") module.exports = { stats, toDay, fromDay };
