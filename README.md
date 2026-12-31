# Peach Pit

A small, private home for your ideas: the finished ones, the half-done ones and the ones you haven't started. It also has **Commit War**, a friendly 2027 GitHub race.

**Try it:** https://sumayya-hareem.github.io/peach-pit/

## What you can do

| Page | What it does |
|---|---|
| Today | Tick habits and tasks, and watch your peach tree grow |
| Calendar | Plan tasks by date |
| Health | Habits, sleep clock, water, steps, food and calorie estimate, workouts, weigh-ins with charts, and a simple plan (the Steady tracker, built in) |
| Goals | Break goals into small steps |
| Money | Savings jar, monthly budget and no-spend days |
| Content | Move posts from idea to published |
| Vision board | Arrange photos, notes and stickers |
| Year in dots | See your mood across the year |
| Monthly reset | Review the month and pick a focus |
| Dashboard | See how many ideas are done, in progress or stopped midway |
| Ideas | Add, edit, search and filter your ideas |
| 2026 | Look back at the year and pick one idea to carry into 2027 |
| War | Compare commits and streaks for the two players, and keep a list of tiny tasks |
| Backup | Download your ideas as a file, or import them on another device |

No account or sign-up. Your ideas, habits and tasks are saved in your own browser and are not uploaded. Clearing your browser data removes them, so download a backup now and then.

To install it on your phone, open the link and choose **Add to Home screen**.

## Help test it

Testers are welcome. Use made-up ideas if you like, and try to:

1. Add an idea, edit it, then delete it.
2. Change an idea's status and check that the Dashboard updates.
3. Search and filter on the Ideas page.
4. Pick an idea to carry into 2027.
5. Download a backup, then import it in another browser.
6. Install it on your phone and open it offline.

Found a bug or have a suggestion? [Open an issue](https://github.com/Sumayya-Hareem/peach-pit/issues/new) and say which phone or browser you used, what you did and what happened.

## About Commit War

The War page shows the score between the two players, not your own. A GitHub Actions workflow counts public commits at 11:30 PM and 8 AM (Lahore time) and saves them to `score.json`. Until 1 January 2027 it shows 2026 numbers as a warm-up.

## Run your own copy

1. Fork this repo.
2. Turn on **Settings > Pages > Deploy from a branch** (`main`, root).
3. For your own race, change the usernames in `scripts/score.mjs` and the repo links in `war.js` and `war.html`.
4. Enable the "Commit War score" workflow in the Actions tab and run it once.

Keep your exported ideas file out of the repo, since anyone can read a public one.

Built with HTML, CSS and JavaScript, with help from Claude.
