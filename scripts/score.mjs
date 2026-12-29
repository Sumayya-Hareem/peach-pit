// Counts public commits per day for both players and writes score.json.
import { writeFileSync } from "node:fs";

const PLAYERS = { me: "Sumayya-Hareem", him: "Rohan-1920" };
const START_YEAR = 2027;

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());
// Before 2027 this is a warm-up on the current year, so the setup can be tested.
const year = Number(today.slice(0, 4));
const warmup = year < START_YEAR;

const QUERY = `query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){ contributionsCollection(from:$from,to:$to){
    commitContributionsByRepository(maxRepositories:100){
      contributions(first:100){ nodes{ occurredAt commitCount } } } } } }`;

async function month(login, m) {
  const mm = String(m).padStart(2, "0");
  const last = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "User-Agent": "peach-pit" },
    body: JSON.stringify({ query: QUERY, variables: {
      login, from: `${year}-${mm}-01T00:00:00Z`, to: `${year}-${mm}-${last}T23:59:59Z` } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`${login} ${year}-${mm}: ${JSON.stringify(json)}`);
  return json.data.user.contributionsCollection.commitContributionsByRepository;
}

const players = {};
for (const [key, login] of Object.entries(PLAYERS)) {
  const days = {};
  for (let m = 1; m <= Number(today.slice(5, 7)); m++) {
    for (const repo of await month(login, m)) {
      for (const n of repo.contributions.nodes) {
        const d = n.occurredAt.slice(0, 10);
        if (d.startsWith(String(year))) days[d] = (days[d] || 0) + n.commitCount;
      }
    }
  }
  players[key] = { login, days };
}

writeFileSync("score.json", JSON.stringify({ year, warmup, updated: new Date().toISOString(), players }, null, 1) + "\n");
console.log("Saved score.json", today);
