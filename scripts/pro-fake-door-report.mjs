// InstaLanding PRO fake-door test: go / stop check, from PostHog.
//
//   node scripts/pro-fake-door-report.mjs [YYYY-MM-DD]
//
// The date is when the "Edit in PRO" button went live. Without it, the first
// pro_intent event counts as the start. Needs POSTHOG_PERSONAL_API_KEY and
// POSTHOG_PROJECT_ID in .env.local.
//
// Rules (set Dec 12, 2026):
//   GO   if >= 3% of people who opened a page clicked Edit in PRO,
//        AND (>= 40 waitlist sign-ups OR >= 10 pre-orders)
//   STOP if < 10 sign-ups
//   otherwise: keep the test running or rethink the offer
//
// Pre-orders here count checkout opens (pro_preorder). Paid orders live in
// Lemon Squeezy: pass the count from its dashboard as PAID=<n> to use it.
// Real humans only: the 134.222.x.x headless scraper and bot ids are excluded.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = Object.fromEntries(
  fs
    .readFileSync(path.join(root, ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")]),
);

async function hogql(query) {
  const r = await fetch(`https://us.posthog.com/api/projects/${env.POSTHOG_PROJECT_ID}/query/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.POSTHOG_PERSONAL_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query } }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(j).slice(0, 400));
  return j.results;
}

const HUMAN = "NOT toString(properties.$ip) LIKE '134.222.%' AND NOT distinct_id LIKE 'bot:%' AND NOT distinct_id LIKE 'mcp:%'";

await main();

async function main() {
let start = process.argv[2];
if (!start) {
  const [[first]] = await hogql(`SELECT min(timestamp) FROM events WHERE event = 'pro_intent'`);
  if (!first || first.startsWith("1970")) {
    console.log("No pro_intent events yet. Is the Edit in PRO button deployed?");
    return;
  }
  start = first.slice(0, 10);
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) throw new Error("Start date must be YYYY-MM-DD");

const [[openers, intent, waitlist, preorder, days]] = await hogql(`
  SELECT
    uniqIf(person_id, (event = 'item_sheet_open' AND properties.kind = 'page') OR (event = '$pageview' AND properties.$pathname LIKE '/prompt/%')),
    uniqIf(person_id, event = 'pro_intent' AND properties.from IN ('sheet', 'modal', 'page')),
    uniqIf(person_id, event = 'pro_waitlist'),
    uniqIf(person_id, event = 'pro_preorder'),
    dateDiff('day', toDateTime('${start}'), now())
  FROM events WHERE timestamp >= '${start}' AND ${HUMAN}`);

const byFrom = await hogql(`
  SELECT properties.from, uniqIf(person_id, event = 'pro_intent'), uniqIf(person_id, event = 'pro_waitlist'), uniqIf(person_id, event = 'pro_preorder')
  FROM events WHERE timestamp >= '${start}' AND event LIKE 'pro_%' AND ${HUMAN}
  GROUP BY 1 ORDER BY 2 DESC`);

const pops = await hogql(`
  SELECT properties.where, uniqIf(person_id, event = 'pro_popup_view'), uniqIf(person_id, event = 'pro_popup_close')
  FROM events WHERE timestamp >= '${start}' AND event IN ('pro_popup_view', 'pro_popup_close') AND ${HUMAN}
  GROUP BY 1 ORDER BY 2 DESC`);

const topPages = await hogql(`
  SELECT properties.template, uniq(person_id) FROM events
  WHERE timestamp >= '${start}' AND event = 'pro_intent' AND ${HUMAN}
  GROUP BY 1 ORDER BY 2 DESC LIMIT 8`);

const paid = process.env.PAID ? Number(process.env.PAID) : null;
const orders = paid ?? preorder;
const clickRate = openers ? (100 * intent) / openers : 0;
const signups = waitlist + orders;

const go = clickRate >= 3 && (waitlist >= 40 || orders >= 10);
const stop = signups < 10;
const verdict = go ? "GO: build the MVP" : stop ? (days >= 14 ? "STOP: fewer than 10 sign-ups after two weeks" : "ON TRACK TO STOP: fewer than 10 sign-ups so far") : "KEEP RUNNING / RETHINK THE OFFER";

const pct = (n) => `${n.toFixed(1)}%`;
console.log(`\nInstaLanding PRO fake door, since ${start} (${days} days, real humans only)\n`);
console.log(`  People who opened a page        ${openers}`);
console.log(`  Clicked Edit in PRO on a page   ${intent}  (${pct(clickRate)})   goal >= 3%       ${clickRate >= 3 ? "MET" : "not met"}`);
console.log(`  Joined the waitlist             ${waitlist}              goal >= 40       ${waitlist >= 40 ? "MET" : "not met"}`);
console.log(`  ${paid == null ? "Opened pre-order checkout" : "Paid pre-orders (PAID=)  "}       ${orders}              goal >= 10       ${orders >= 10 ? "MET" : "not met"}`);
console.log(`  Sign-ups (waitlist + orders)    ${signups}              stop if < 10\n`);
console.log(`  VERDICT: ${verdict}`);
if (paid == null) console.log("  (Pre-orders above are checkout opens. Re-run with PAID=<n> from Lemon Squeezy for paid orders.)");
console.log("\n  By placement (intent / waitlist / pre-order). The click rate counts only the page buttons (sheet, modal, page):");
for (const [from, i, w, p] of byFrom) console.log(`    ${String(from ?? "?").padEnd(8)} ${i} / ${w} / ${p}`);
console.log("\n  Scroll pop-ups (saw / closed; their sign-ups are pop-home and pop-pages above):");
if (!pops.length) console.log("    none yet");
for (const [w, v, c] of pops) console.log(`    ${String(w ?? "?").padEnd(8)} ${v} / ${c}`);
console.log("\n  Pages people wanted to edit:");
for (const [t, n] of topPages) console.log(`    ${n}  ${t}`);
console.log("");
}
