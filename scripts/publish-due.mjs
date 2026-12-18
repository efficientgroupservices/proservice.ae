// Scheduled blog posts: records the posts whose date has arrived in content/published-log.json.
//
// How publishing works: the host rebuilds the site on every push to main, and each build shows
// only posts dated today or earlier in Dubai time (see lib/content.ts). So a post with a future
// date goes live at the first build on or after its date. .github/workflows/publish-scheduled.yml
// runs this script every day. When a post is due, the script adds it to the log, the workflow
// pushes the log, and that push makes the host rebuild, which puts the post on the site.
// On a day with nothing due, nothing changes and nothing is pushed.
//
//   node scripts/publish-due.mjs                           check for today (Dubai time)
//   node scripts/publish-due.mjs --dry-run                 report only, write nothing
//   PUBLISH_DATE=2026-12-21 node scripts/publish-due.mjs   check as if it were that day
//
// Use PUBLISH_DATE with --dry-run. Without --dry-run it logs posts as live before the site
// shows them, and the workflow would then skip them on their real date.
import { readFileSync, writeFileSync, appendFileSync, existsSync } from "node:fs";

const CONTENT = "content/site-content.json";
const LOG = "content/published-log.json";
const NOTE = "Kept by scripts/publish-due.mjs: one entry per blog post that is live on the site. Do not edit by hand.";

const dryRun = process.argv.includes("--dry-run");
const today = process.env.PUBLISH_DATE || new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dubai" }).format(new Date());
if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) {
  console.error(`PUBLISH_DATE must look like 2026-12-21, got "${today}"`);
  process.exit(1);
}

const posts = JSON.parse(readFileSync(CONTENT, "utf8")).posts;
const log = existsSync(LOG) ? JSON.parse(readFileSync(LOG, "utf8")) : { published: [] };
if (!Array.isArray(posts) || !Array.isArray(log.published)) {
  console.error(`${CONTENT} needs a "posts" list and ${LOG} needs a "published" list`);
  process.exit(1);
}

// A post counts as logged only with the same address and date, so a post that is given a new
// date later is picked up again when that date arrives.
const day = (p) => p.date.slice(0, 10);
const logged = new Set(log.published.map((e) => `${e.path}|${e.date}`));
const due = posts
  .filter((p) => day(p) <= today && !logged.has(`${p.path}|${day(p)}`))
  .sort((a, b) => day(a).localeCompare(day(b)) || a.path.localeCompare(b.path));
const waiting = posts.filter((p) => day(p) > today).sort((a, b) => day(a).localeCompare(day(b)));

const oneLine = (s) => String(s).replace(/\s+/g, " ").trim();
const message =
  due.length === 1 ? `Publish scheduled post: ${oneLine(due[0].name)}` : `Publish ${due.length} scheduled posts (${today})`;

console.log(`Date in Dubai: ${today}`);
console.log(due.length ? `Due now: ${due.length}` : "Nothing is due.");
for (const p of due) console.log(`  ${day(p)}  ${p.path}`);
console.log(waiting.length ? `Still waiting: ${waiting.length}` : "No future-dated posts are waiting.");
for (const p of waiting) console.log(`  ${day(p)}  ${p.path}`);

if (due.length && !dryRun) {
  const published = [...log.published, ...due.map((p) => ({ date: day(p), path: p.path, name: oneLine(p.name), loggedOn: today }))];
  published.sort((a, b) => a.date.localeCompare(b.date) || a.path.localeCompare(b.path));
  writeFileSync(LOG, JSON.stringify({ note: NOTE, published }, null, 2) + "\n");
  console.log(`${LOG} updated.`);
} else if (due.length) {
  console.log("Dry run: nothing written.");
}

// Tell the workflow whether there is something to push and which addresses to check afterwards,
// and show the result on the run page.
const count = dryRun ? 0 : due.length;
const paths = due.map((p) => p.path).join(" ");
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `count=${count}\nmessage=${message}\npaths=${paths}\n`);
if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = [
    `### Scheduled posts, ${today} (Dubai)`,
    "",
    due.length ? `Due now: ${due.length}` : "Nothing is due.",
    ...due.map((p) => `- ${day(p)} ${p.path}`),
    "",
    waiting.length ? `Still waiting: ${waiting.length}` : "No future-dated posts are waiting.",
    ...waiting.map((p) => `- ${day(p)} ${p.path}`),
  ];
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
}
