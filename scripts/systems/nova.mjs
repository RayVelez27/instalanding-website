// Extracts the Nova design system from the Card Scanner Finance page.
//
//   node scripts/systems/nova.mjs
//
// Reads public/demos/nova-agentic-finance.html (the card-scanner-finance-page
// template; never edits it) and writes public/systems/nova/ (specimen.html,
// tokens.css, nova.css) through the shared pipeline in lib.mjs. The page
// keeps one <style> and loads GSAP, ScrollTrigger and three.js; the system
// drops all three. The pinned horizontal scroll becomes a native sideways
// scroller (scroll, drag or arrow keys) that still clips every card against a
// scan line at its centre, with the page's own 2D-canvas light bar and particle
// spray; the three.js dust, the load-in rises and the scroll-scrubbed headline
// light go, and each headline keeps its gradient at rest. The page's unused
// .static-card rules (a card split by a sweeping line) become the Scan split.
// What the page's script stamps at boot (the cards and their ASCII, the orbit
// dust, the code panels and transaction, the ledger rows, audit entries, the
// approval request, the connector positions) is stamped here with the same
// builders on a seeded random, so the markup is complete as is; the component
// script keeps it live (the checklist cycle, ledger stream, guardrails,
// approvals, deploy run, FAQ and newsletter) with no libraries.
import { readPage, sliceEl, normalizer, renderSpecimen, writeSystem } from "./lib.mjs";

const SOURCE = "public/demos/nova-agentic-finance.html";
const { page, el, css: rawCss } = readPage(SOURCE);
const VERSION = "1.0.0";
const NAME = "Nova", SLUG = "nova", P = "nv";
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">';

/* ── 1. Tokens ─────────────────────────────────────────────────────────
   Every value comes from the page's :root and rules. One declaration per
   line; the group comments are what the SYSTEMS board lays its panels out by. */
const TOKENS = `/* InstaLanding design system · ${NAME} · ${SLUG}@${VERSION}
   Extracted from https://instalanding.ai/demos/nova-agentic-finance.html
   Fonts (Google Fonts): Inter Tight 600-900 (display), Inter 400-600 (copy), JetBrains Mono 400-700 (UI, labels, figures) */
:root {
  /* Color · core */
  --nv-bg: #050508;
  --nv-bg-2: #0B0A14;
  --nv-text: #ECE9FF;
  --nv-lilac: #C4B5FD;
  --nv-violet: #8B5CF6;
  --nv-warm: #E3857A;
  --nv-cream: #F1DBA7;

  /* Color · glow */
  --nv-iris: #A78BFA;
  --nv-indigo: #5B6CFF;
  --nv-violet-deep: #6D28D9;

  /* Color · signals */
  --nv-live: #4ADE80;
  --nv-ok: #86EFAC;
  --nv-flag: #FBBF24;

  /* Color · derived */
  --nv-muted: color-mix(in srgb, var(--nv-text) 55%, transparent);
  --nv-line: color-mix(in srgb, var(--nv-lilac) 12%, transparent);

  /* Color · card stock */
  --nv-stock-violet: linear-gradient(135deg, #1e1b4b 0%, #4c1d95 55%, #7c3aed 100%);
  --nv-stock-cyan: linear-gradient(135deg, #020617 0%, #0e7490 60%, #22d3ee 100%);
  --nv-stock-onyx: linear-gradient(135deg, #0c0a09 0%, #27272a 50%, #52525b 100%);
  --nv-stock-ember: linear-gradient(135deg, #431407 0%, #c2410c 55%, #e3857a 100%);
  --nv-stock-stone: linear-gradient(135deg, #1c1917 0%, #57534e 50%, #bcb8ad 100%);
  --nv-stock-graphite: repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 1px, transparent 1px 3px), linear-gradient(135deg, #26262d 0%, #4d4d58 34%, #1b1b21 68%, #3a3a45 100%);
  --nv-stock-copper: repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.025) 0 1px, transparent 1px 3px), linear-gradient(135deg, #5a1f0e 0%, #a84a24 40%, #d98a5f 64%, #8a3a1c 100%);
  --nv-chip: linear-gradient(45deg, #ffd700, #ffed4e);

  /* Type · families */
  --nv-font-display: "Inter Tight", "Inter", system-ui, sans-serif;
  --nv-font-text: "Inter", system-ui, sans-serif;
  --nv-font-mono: "JetBrains Mono", ui-monospace, monospace;
  --nv-font-code: "Courier New", monospace;

  /* Type · scale */
  --nv-wordmark: 29vw;
  --nv-display: clamp(2.8rem, 5.9vw, 6.8rem);
  --nv-cta: clamp(2.5rem, 5vw, 5.2rem);
  --nv-h2: clamp(2.4rem, 5.2vw, 5rem);
  --nv-figure: clamp(3.2rem, 5vw, 4.6rem);
  --nv-h3: clamp(1.7rem, 2.9vw, 2.9rem);
  --nv-stat: clamp(1.6rem, 2.4vw, 2.4rem);
  --nv-tile-title: clamp(1.2rem, 1.6vw, 1.45rem);
  --nv-question: clamp(1.05rem, 1.45vw, 1.32rem);
  --nv-lead: clamp(15px, 1.15vw, 18px);
  --nv-body: 15px;
  --nv-small: 14px;
  --nv-ui: 12.5px;
  --nv-label: 12px;
  --nv-micro: 11px;

  /* Shape · radii */
  --nv-r-pill: 999px;
  --nv-r-stage: 28px;
  --nv-r-cta: 24px;
  --nv-r-tile: 20px;
  --nv-r-card: 15px;
  --nv-r-glass: 14px;
  --nv-r-metric: 12px;
  --nv-r-btn: 10px;

  /* Shape · borders */
  --nv-hair: 1px;
  --nv-edge: linear-gradient(150deg, rgba(196, 181, 253, 0.5), rgba(196, 181, 253, 0.06) 35%, rgba(196, 181, 253, 0.04) 65%, rgba(241, 219, 167, 0.34));

  /* Depth · glass, glow and shadow */
  --nv-glass: linear-gradient(160deg, rgba(46, 30, 96, 0.32), rgba(10, 8, 22, 0.55));
  --nv-tile: linear-gradient(180deg, rgba(22, 18, 40, 0.72), rgba(10, 9, 18, 0.85));
  --nv-shadow-tile: 0 30px 80px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.04);
  --nv-shadow-card: 0 40px 80px rgba(0, 0, 0, 0.65), 0 0 70px rgba(139, 92, 246, 0.28);
  --nv-shadow-stage: 0 60px 160px rgba(0, 0, 0, 0.7);
  --nv-glow-line: 0 0 12px rgba(196, 181, 253, 0.9), 0 0 32px rgba(139, 92, 246, 0.6);

  /* Motion · easing */
  --nv-ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  --nv-ease-spin: cubic-bezier(0.56, 0.15, 0.28, 0.86);
  --nv-ease-sweep: cubic-bezier(0.5, 0, 0.3, 1);
  --nv-ease-beam: cubic-bezier(0.6, 0, 0.4, 1);

  /* Motion · durations */
  --nv-dur-quick: 0.25s;
  --nv-dur: 0.3s;
  --nv-dur-glow: 0.4s;
  --nv-dur-rule: 0.5s;
  --nv-dur-fill: 0.6s;
  --nv-dur-bars: 1.4s;
  --nv-scan-split: 3.6s;
  --nv-ring-run: 7s;
  --nv-mark-split: 7s;

  /* Space · layout */
  --nv-pad: 6vw;
  --nv-sec: clamp(96px, 14vh, 160px);
  --nv-gap: 18px;
}`;

/* ── 2. Normalisation ────────────────────────────────────────────────── */
// The page's custom properties take their system names (--lilac -> --nv-lilac);
// local ones (--gy, --split, --clip-right, --cw, --s, --mx ...) move under nv- too
const renameVars = (s) => s.replace(/(?<![\w-])--([a-zA-Z][\w-]*)/g, (m, n) => (n.startsWith("nv-") ? m : `--nv-${n}`));
const esc = (v) => v.replace(/[().,+*?[\]|]/g, "\\$&");
const lit = (v, to) => [new RegExp(esc(v), "g"), to];
const fs_ = (v, tok) => [new RegExp(`font-size:${esc(v)}(?=[;}])`, "g"), `font-size:var(--nv-${tok})`];
const rad = (v, tok) => [new RegExp(`border-radius:${esc(v)}(?=[;}])`, "g"), `border-radius:var(--nv-${tok})`];

// Whole values that become tokens: run on the raw page CSS, before any colour is touched
const TOKEN_VALUES = new Map([...TOKENS.matchAll(/--nv-([\w-]+): ([^;]+);/g)].map((m) => [m[1], m[2]]));
const PRE = [
  "stock-violet", "stock-cyan", "stock-onyx", "stock-ember", "stock-stone", "stock-graphite", "stock-copper",
  "chip", "edge", "glass", "tile", "shadow-tile", "shadow-card", "shadow-stage", "glow-line",
].map((tok) => {
  const v = TOKEN_VALUES.get(tok);
  if (!v) throw new Error("token missing: " + tok);
  return [v, `var(--nv-${tok})`];
});
// Colours with alpha mix the token toward transparent, so editing the token recolours every glow and hairline
const RGB = { "196,181,253": "lilac", "236,233,255": "text", "139,92,246": "violet", "167,139,250": "iris", "91,108,255": "indigo", "227,133,122": "warm", "241,219,167": "cream", "134,239,172": "ok", "251,191,36": "flag" };
const mixRgba = (s) => s.replace(/rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\s*\)/g, (m, r, g, b, a) => {
  const tok = RGB[`${r},${g},${b}`];
  return tok ? `color-mix(in srgb, var(--nv-${tok}) ${+(parseFloat(a) * 100).toFixed(1)}%, transparent)` : m;
});
const HEX = {
  "#050508": "bg", "#0b0a14": "bg-2", "#ece9ff": "text", "#c4b5fd": "lilac", "#8b5cf6": "violet", "#e3857a": "warm", "#f1dba7": "cream",
  "#a78bfa": "iris", "#5b6cff": "indigo", "#6d28d9": "violet-deep", "#4ade80": "live", "#86efac": "ok", "#fbbf24": "flag",
};
const DUR = { "0.25s": "dur-quick", "0.3s": "dur", "0.4s": "dur-glow", "0.5s": "dur-rule", "0.6s": "dur-fill", "1.4s": "dur-bars" };
const SWAPS = [
  [/rgba\([^)]*\)/g, (m) => mixRgba(m)],
  [/font-family:"Inter Tight", "Inter", system-ui, sans-serif/g, "font-family:var(--nv-font-display)"],
  [/font-family:"Inter Tight", sans-serif/g, "font-family:var(--nv-font-display)"],
  [/font-family:"Inter", system-ui, sans-serif/g, "font-family:var(--nv-font-text)"],
  [/font-family:"Inter", sans-serif/g, "font-family:var(--nv-font-text)"],
  [/font-family:"JetBrains Mono", monospace/g, "font-family:var(--nv-font-mono)"],
  [/font-family:"Courier New", monospace/g, "font-family:var(--nv-font-code)"],
  fs_("29vw", "wordmark"), fs_("clamp(2.8rem, 5.9vw, 6.8rem)", "display"), fs_("clamp(2.5rem, 5vw, 5.2rem)", "cta"), fs_("clamp(2.4rem, 5.2vw, 5rem)", "h2"),
  fs_("clamp(3.2rem, 5vw, 4.6rem)", "figure"), fs_("clamp(1.7rem, 2.9vw, 2.9rem)", "h3"), fs_("clamp(1.6rem, 2.4vw, 2.4rem)", "stat"),
  fs_("clamp(1.2rem, 1.6vw, 1.45rem)", "tile-title"), fs_("clamp(1.05rem, 1.45vw, 1.32rem)", "question"), fs_("clamp(15px, 1.15vw, 18px)", "lead"),
  fs_("15px", "body"), fs_("14px", "small"), fs_("12.5px", "ui"), fs_("12px", "label"), fs_("11px", "micro"),
  rad("999px", "r-pill"), rad("99px", "r-pill"), rad("28px", "r-stage"), rad("24px", "r-cta"), rad("20px", "r-tile"), rad("15px", "r-card"),
  rad("14px", "r-glass"), rad("12px", "r-metric"), rad("10px", "r-btn"),
  [/(border(?:-(?:top|bottom|left))?):1px solid/g, "$1:var(--nv-hair) solid"],
  lit("cubic-bezier(0.2, 0.7, 0.2, 1)", "var(--nv-ease)"), lit("cubic-bezier(0.56, 0.15, 0.28, 0.86)", "var(--nv-ease-spin)"),
  lit("cubic-bezier(0.5, 0, 0.3, 1)", "var(--nv-ease-sweep)"), lit("cubic-bezier(0.6, 0, 0.4, 1)", "var(--nv-ease-beam)"),
  [/transition:([^;}]*)/g, (m, v) => "transition:" + v.replace(/(?<![\w.-])(0\.25s|0\.3s|0\.4s|0\.5s|0\.6s|1\.4s)(?![\w])/g, (d) => `var(--nv-${DUR[d]})`)],
  lit("animation:split 3.6s", "animation:split var(--nv-scan-split)"), lit("animation:ringRun 7s", "animation:ringRun var(--nv-ring-run)"),
  lit("animation:markSplit 7s", "animation:markSplit var(--nv-mark-split)"),
  lit("padding:clamp(96px, 14vh, 160px) 6vw", "padding:var(--nv-sec) var(--nv-pad)"),
  lit("gap:18px", "gap:var(--nv-gap)"),
  [/url\(#(unopaq\d?)\)/g, "url(#nv-$1)"],
];

/* ── 3. Component CSS: the page's one <style>, minus the machinery ────── */
// Flatten to one rule per line, "prop:value" with no space after the colon, so swaps can match literally
function flatten(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}])\s*/g, "$1")
    .replace(/;\s*/g, ";")
    .replace(/;}/g, "}")
    .replace(/\{([^{}]*)\}/g, (m, body) => "{" + body.replace(/(^|;)\s*(-{0,2}[\w-]+)\s*:\s*/g, "$1$2:") + "}");
}
function splitRules(css) {
  const out = [];
  let depth = 0, start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) { out.push(css.slice(start, i + 1).trim()); start = i + 1; }
  }
  return out.filter(Boolean);
}
function splitSelectors(sel) {
  const out = [];
  let depth = 0, start = 0;
  for (let i = 0; i < sel.length; i++) {
    if (sel[i] === "(") depth++;
    else if (sel[i] === ")") depth--;
    else if (sel[i] === "," && depth === 0) { out.push(sel.slice(start, i).trim()); start = i + 1; }
  }
  out.push(sel.slice(start).trim());
  return out.filter(Boolean);
}
// Page-only parts: the document shell, the three.js dust canvases, the load-in rise, and rules the page
// carries for markup it no longer has (the old outro, CTA panel and site foot; .static-card is kept: it is the Scan split)
const DROP = /^(:root|html)$|hero-particles|fx-particles|^\.rise$|\.outro|\.cta-panel|\.site-foot|\.static-col/;
const DROP_KEYFRAMES = /^@keyframes (rise|sceneIn)\b/;
let PROPERTY = "";
function keep(css) {
  return splitRules(css).map((rule) => {
    const at = rule.indexOf("{");
    const prelude = rule.slice(0, at).trim();
    let body = rule.slice(at + 1, -1);
    if (prelude.startsWith("@media") || prelude.startsWith("@supports")) {
      const inner = keep(body);
      return inner ? `${prelude} {\n${inner}\n}` : "";
    }
    if (prelude.startsWith("@property")) { PROPERTY = rule; return ""; }
    if (prelude.startsWith("@keyframes")) return DROP_KEYFRAMES.test(prelude) ? "" : rule;
    const parts = splitSelectors(prelude).filter((s) => !DROP.test(s)).map((s) => {
      if (s === "*") return ":where(.nv, .nv *)";
      // the page's body is the system's root: its type and colour, without the page's scroll locks
      if (s === "body") { body = body.replace(/overflow-x:[^;]*;?|overscroll-behavior:[^;]*;?/g, ""); return ".nv"; }
      return s;
    });
    // The hero scene fades in on load on the page; the system keeps it settled
    if (parts.includes(".scene-inner")) body = body.replace(/;?animation:sceneIn[^;]*/, "");
    return parts.length ? `${parts.join(",\n")} {${body.replace(/;$/, "")}}` : "";
  }).filter(Boolean).join("\n");
}
// The pinned section is a class here, and its card stock and depth take their tokens
let pageCss = flatten(rawCss).replace(/#sectionPin/g, ".scanner");
for (const [v, to] of PRE) {
  const before = pageCss;
  pageCss = pageCss.split(v).join(to);
  if (before === pageCss) throw new Error("PRE value not found: " + v.slice(0, 60));
}
const base = renameVars(keep(pageCss));

/* ── 4. Markup ───────────────────────────────────────────────────────── */
// The page's script builds cards, ASCII, dust, code and rows at boot; the same builders run here on a seeded random
let seed = 20261218;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const randInt = (min, max) => Math.floor(rnd() * (max - min + 1)) + min;
const pick = (arr) => arr[randInt(0, arr.length - 1)];
const html = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const HOLDERS = ["Halcyon Labs", "Okafor & Co", "Northwind Ops", "Kestrel Freight", "Atlas Payroll", "Lumen Health"];
const cardNumber = () => { const g = () => String(randInt(0, 9999)).padStart(4, "0"); return `${randInt(4000, 4999)} ${g()} •••• ${g()}`; };
const LIBRARY = [
  "// nova-agent • realtime ledger runtime", "/* rendered for visual effect – not executed */",
  "const RISK_THRESHOLD = 0.82;", "const SETTLEMENT = 'T+0';", "const token = vault.tokenize(pan, { scheme: 'FPE' });",
  "const score = await risk.score(txn, { model: 'nova-r4' });", "if (score > RISK_THRESHOLD) agent.flag(txn, 'velocity_anomaly');",
  "await agent.reconcile(ledger, bankFeed);", "ledger.post({ debit: 'AR', credit: 'Cash', amount });", "const fx = await rates.convert(amount, 'EUR', 'USD');",
  "agent.plan(['match', 'categorize', 'approve']);", "// PAN never leaves the vault boundary", "const kyc = await identity.verify(entity);",
  "emit('txn.settled', { id, latency_ms: 38 });", "if (!policy.allows(action)) return agent.escalate(human);",
];
function generateCode(width, height) {
  const library = LIBRARY.slice();
  for (let i = 0; i < 30; i++) library.push(`const txn_${i} = { amt: ${randInt(10, 9999)}.${randInt(10, 99)}, cur: 'USD', mcc: ${randInt(1000, 9999)} };`);
  for (let i = 0; i < 12; i++) library.push(`risk.window[${i}] = ${rnd().toFixed(4)};`);
  let flow = library.sort(() => rnd() - 0.5).join(" ");
  while (flow.length < width * height + width) flow += " " + pick(library);
  const rows = [];
  for (let r = 0; r < height; r++) rows.push(flow.slice(r * width, r * width + width).padEnd(width, " "));
  return rows.join("\n");
}
function cardFace(theme, holder, number, expiry) {
  return `<div class="card card-normal theme-${theme}">
      <div class="card-face">
        <div class="card-top"><div class="card-chip"></div><div class="contactless"></div><div class="card-logo">NOVA</div></div>
        <div class="card-number">${number}</div>
        <div class="card-info">
          <div><small>Card holder</small><div class="card-holder">${html(holder)}</div></div>
          <div><small>Expires</small><div class="card-expiry">${expiry}</div></div>
        </div>
      </div>
    </div>`;
}
// buildCard(index): the solid face and its ASCII twin (80 x 26 fills the largest card; the script refits it)
const buildCard = (index, extra = "", style = "") => `<div class="card-wrapper"${style ? ` style="${style}"` : ""}>
    ${cardFace(index % 5, HOLDERS[index % HOLDERS.length], cardNumber(), `${String(randInt(1, 12)).padStart(2, "0")}/${randInt(27, 31)}`)}
    <div class="card card-ascii"><div class="ascii-content">${html(generateCode(80, 26))}</div></div>${extra}
  </div>`;

const ANCHORS = "hero|sectionPin|control|faq|cta";
const JS_IDS = "heroParticles|heroScene|sceneInner|ringDust|ghostCode|txnJson|miniCode|beam|cardSweep|checklist|pipeline|pinParticles|pinScanner|pinBar|ledgerBody|guards|autoMeter|autoLabel|orbit|audit|apMsg|apActions|apResult|apOk|apHold|ctaStatus|ctaWrap|ctaButton|ctaTimer|ctaProgress|agentLog|sfNews|sfNote";
const HOOK_IDS = { ctaLabel: "data-label", ledScan: 'data-count="scan"', ledOk: 'data-count="ok"', ledFlag: 'data-count="flag"' };
const unhook = (s) => s
  .replace(/ data-(section|reveal|scroll-speed|pin-card)(="[^"]*")?(?=[\s>/])/g, "")
  .replace(/ rise(?=")/g, "")
  .replace(/ style="--d: [^"]*"/g, "")
  .replace(new RegExp(` id="(${ANCHORS}|${JS_IDS})"`, "g"), "")
  .replace(/ id="(ctaLabel|ledScan|ledOk|ledFlag)"/g, (m, id) => " " + HOOK_IDS[id])
  .replace(new RegExp(` href="#(${ANCHORS})"`, "g"), ' href="#"')
  .replace(/ id="(?!nv-)([^"]+)"/g, ' id="nv-$1"')
  .replace(/ for="(?!nv-)([^"]+)"/g, ' for="nv-$1"')
  .replace(/(href|xlink:href)="#(?!nv-)([^"]+)"/g, '$1="#nv-$2"')
  .replace(/url\(#(?!nv-)([^)]+)\)/g, "url(#nv-$1)")
  .replace(/var\(--([a-zA-Z][\w-]*)/g, (m) => renameVars(m));
const piece = (s, marker) => sliceEl(s, marker).html;
const drop = (s, marker) => { const p = sliceEl(s, marker); return s.slice(0, s.indexOf(marker)) + s.slice(p.end); };
// Function replacements throughout: the stamped text carries "$" (amounts), which a replacement string would read as a pattern
const fill = (s, marker, inner) => { const p = sliceEl(s, marker); const open = p.html.slice(0, p.html.indexOf(">") + 1); return s.replace(p.html, () => open + inner + p.html.slice(p.html.lastIndexOf("</"))); };

const C = [];
const add = (id, label, note, markup, opts = {}) => C.push({ id, label, note, raw: unhook(markup), ...opts });

const HERO_RAW = el('<section class="hero"');
const NAV = piece(HERO_RAW, '<nav class="nav"');
const CONTROL_RAW = el('<section class="sec control"');
const FAQ = el('<section class="sec faq"');
const FOOT = el('<footer class="super-footer"');
const STAGE = piece(FOOT, '<div class="sf-stage"');

add("nav", "Header", "A transparent three-column bar: the wordmark with a glowing lilac dot, uppercase JetBrains Mono links at +.16em, and an outlined Get access pill that fills with a lilac wash on hover. Under 768px the links step aside and the brand and pill remain.",
  NAV);

const arrowSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const GUARDS = piece(CONTROL_RAW, '<ul class="guards"');
const switches = [...GUARDS.matchAll(/<button type="button" class="switch"[^>]*><\/button>/g)].map((m) => m[0]);
add("buttons", "Buttons, chips & switches", "Every control speaks JetBrains Mono in uppercase. The primary is a 58px lavender-white pill with a violet glow that lifts and nudges its arrow; the ghost is a lilac hairline with a ringed play mark; the nav pill and the cream link-arrow (underlined in cream, arrow slides on hover) sit beside the approval pair and violet gradient switches. Status chips pulse a green dot; ledger badges read Scanning, Matched or Flagged.",
  `<div class="demo-pad">
<div class="demo-row">${piece(HERO_RAW, '<div class="hero-actions')}<a href="#" class="nav-cta">Get access</a></div>
<div class="demo-row"><a href="#" class="link-arrow">Book a call ${arrowSvg}</a><div class="approval demo-approval">${piece(CONTROL_RAW, '<div class="ap-actions"')}</div>${switches[0]}${switches[3]}</div>
<div class="demo-row">${piece(HERO_RAW, '<div class="eyebrow')}${piece(FOOT, '<span class="chip-status"')}<a class="sf-status" href="#"><i></i>All systems operational</a><span class="live"><i></i>Streaming</span></div>
<div class="demo-row"><span class="badge b-scan">Scanning</span><span class="badge b-ok">Matched</span><span class="badge b-flag">Flagged</span></div>
</div>`, { js: true });

const CONTROL_HEAD = piece(CONTROL_RAW, '<div class="control-head"');
const FAQ_H2 = piece(FAQ, '<h2 class="headline');
const CLOSE_BIG = piece(CONTROL_RAW, '<b class="close-big');
const PIN_RAW = el('<section id="sectionPin"');
add("type", "Lit headlines", "Headlines are Inter Tight 900 at -.035em to -.045em with a 0.9 line height, filled by a radial oklch gradient clipped to the glyphs and haloed with a soft drop-shadow: lilac for the brand, indigo for the product, ember for outcomes. A nested .nv-grad recolours one word. On the page scroll moves the light (--nv-gy); here it rests. Section labels are mono caps with a lilac number; ledes are Inter in 66% lavender.",
  `<div class="sec">
${piece(HERO_RAW, '<div class="eyebrow')}
${CONTROL_HEAD}
<div class="type-row">${FAQ_H2}${CLOSE_BIG}</div>
</div>`);

const DECK = [[0, "theme-0 · violet"], [1, "theme-1 · cyan"], [2, "theme-2 · onyx"], [3, "theme-3 · ember"], [4, "theme-4 · stone"], ["graphite", "theme-graphite · brushed"], ["copper", "theme-copper · brushed"]];
add("cards", "Credit cards", "Cards are drawn in CSS at 1.6:1 and size everything in em, so one font-size scales the whole card: a gold chip, a contactless ring, the skewed wordmark, a mono number and holder and expiry under small caps labels. Each face carries a diagonal sheen and fine hatching over its stock: five gradients (violet, cyan, onyx, ember, stone) and two brushed metals (graphite, copper).",
  `<div class="demo-pad"><div class="card-deck">
${DECK.map(([t, label], i) => `<figure><div class="card-wrapper">${cardFace(t, HOLDERS[i % HOLDERS.length], cardNumber(), `${String(randInt(1, 12)).padStart(2, "0")}/${randInt(27, 31)}`)}</div><figcaption>${label}</figcaption></figure>`).join("\n")}
</div></div>`);

const scanLine = '<i class="static-scan" aria-hidden="true"></i>';
add("split", "Scan split", "The scanner at rest: a card split by a white line with a violet bloom that sweeps across and back. Right of the line the card is solid; left of it the same card is live code in Courier on a smoked glass layer, faded left to right and flickering. The split is one registered custom property (--nv-split) shared by both layers and the line.",
  `<div class="split-stage">
<div class="static-card">${buildCard(0, scanLine)}</div>
<div class="static-card">${buildCard(3, scanLine, "animation-delay:-1.8s")}</div>
</div>`, { js: true });

// The hero as it rests: the dust, code panels and the transaction the page's script fills at boot
const dust = Array.from({ length: 160 }, () => {
  const a = rnd() * Math.PI * 2;
  const r = rnd() < 0.6 ? 0.86 + rnd() * 0.22 : Math.sqrt(rnd());
  const tw = rnd() < 0.35;
  return `<circle cx="${(450 + Math.cos(a) * 400 * r).toFixed(1)}" cy="${(360 + Math.sin(a) * 120 * r).toFixed(1)}" r="${(rnd() * 1.1 + 0.3).toFixed(2)}" fill="#d8ccff" opacity="${(rnd() * 0.7 + 0.15).toFixed(2)}"${tw ? ` class="tw" style="animation-delay:${(-rnd() * 3).toFixed(2)}s"` : ""}/>`;
}).join("");
const txn = { txn_id: "4826153907", amount: 2418.6, currency: "USD", category: "software", agent: "risk", status: "approved", timestamp: "2026-12-18T09:41:07Z" };
const json = "{\n" + Object.keys(txn).map((f, i, all) => `  <span class="k">"${f}"</span>: <span class="v">${typeof txn[f] === "number" ? txn[f].toFixed(2) : `"${txn[f]}"`}</span>${i < all.length - 1 ? "," : ""}`).join("\n") + "\n}";
let HERO = HERO_RAW.replace(/<canvas[^>]*hero-particles[^>]*><\/canvas>\s*/, "")
  .replace('<g id="ringDust"></g>', () => `<g id="ringDust">${dust}</g>`);
HERO = fill(HERO, '<pre id="ghostCode"', html(generateCode(22, 7)));
HERO = fill(HERO, '<pre id="miniCode"', html(generateCode(26, 11)));
HERO = fill(HERO, '<pre id="txnJson"', json);
let li = 0;
HERO = HERO.replace(/<li><i><\/i>/g, (m) => { const i = li++; return i < 3 ? '<li class="done"><i></i>' : i === 3 ? '<li class="active"><i></i>' : m; });
HERO = HERO.replace("<span>Analyze</span>", '<span class="on">Analyze</span>');
add("hero", "Orbit hero", "A violet-black hero with a faint grid, dark rock silhouettes and a lit waterline. Left: a pulsing eyebrow, an uppercase three-line lit headline, an Inter lede and the two pills. Right: a fixed 880x640 scene scaled to its column and tilted by the pointer: a glowing elliptical orbit ring with running light and dust, two tilted credit cards (brushed copper and graphite) floating out of phase, three glass panels (live code, a transaction as JSON, a six-step checklist the agent works through) and a light beam into the water. Four mono stats sit on the water.",
  HERO.replace(/^<section/, "<div").replace(/<\/section>$/, "</div>"), { js: true });

// The pinned section becomes a sideways scroller, its cards stamped into the panels
let PIN = PIN_RAW.replace(/<canvas[^>]*fx-particles[^>]*><\/canvas>\s*/, "")
  .replace(/<div class="panel" data-pin-card="(\d)">/g, (m, i) => `<div class="panel">${buildCard(+i)}`);
const WRAP = piece(PIN, '<div class="pin-wrap">');
PIN = PIN.replace(WRAP, () => `<div class="scan-track" tabindex="0" role="region" aria-label="Cards passing through the scanner: scroll sideways">\n${WRAP}\n</div>`)
  .replace(/^<section id="sectionPin"[^>]*>/, '<div class="scanner" aria-label="How the agent works">').replace(/<\/section>$/, "</div>");
add("scanner", "Card scanner", "The signature: a row of cards slides sideways past a fixed scan line at the centre of a gridded violet stage. A canvas draws the line as layered white and violet light with a spray of particles that thickens while a card crosses it; every card is clipped against the line each frame, solid on one side and live ASCII code on the other, with a flash as it enters. A mono step caption sits under each card and a lilac progress rule tracks the run. Scroll, drag or use the arrow keys.",
  PIN, { js: true });

// Control: the ledger, audit, approval and connector positions the page's script stamps at boot
const VENDORS = ["Halcyon Labs", "Kestrel Freight", "Atlas Payroll", "Lumen Health", "Northwind Ops", "Okafor & Co", "Vela Cloud", "Brightline Media", "Orchard Supply", "Meridian Travel"];
const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const hex = (n) => Array.from({ length: n }, () => "0123456789abcdef"[randInt(0, 15)]).join("");
let clockS = 9 * 3600 + 41 * 60 + 12;
const clock = () => { const s = clockS; clockS -= randInt(4, 40); return [s / 3600, (s % 3600) / 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":"); };
const rows = Array.from({ length: 14 }, () => {
  const flag = rnd() < 0.14;
  const amt = rnd() < 0.7 ? rnd() * 4800 + 40 : rnd() * 42000 + 5000;
  return `<div class="ledger-row"><span class="t">${clock()}</span><span class="cp">${html(pick(VENDORS))}</span><span class="amt">${money(amt)}</span><span class="badge ${flag ? "b-flag" : "b-ok"}">${flag ? "Flagged" : "Matched"}</span></div>`;
}).join("\n");
const AUDIT = [
  ["agent/reconcile", `Matched INV-${randInt(2000, 9999)} to TXN ${randInt(1000, 9999)}`],
  ["agent/vault", `Tokenized card ending ${randInt(1000, 9999)}`],
  ["agent/risk", "Flagged Vela Cloud for a velocity anomaly"],
].map(([who, what]) => `<li><span class="who">${who}</span><time>${clock()}</time><span class="what">${html(what)}</span><span class="hash">sha256 0x${hex(6)}…${hex(4)}</span></li>`).join("");
let CONTROL = fill(CONTROL_RAW, '<div class="ledger-body"', rows);
CONTROL = fill(CONTROL, '<ol class="audit"', AUDIT)
  .replace(/<b id="ledScan">0<\/b>/, '<b id="ledScan">1,284</b>').replace(/<b id="ledOk">0<\/b>/, '<b id="ledOk">1,271</b>').replace(/<b id="ledFlag">0<\/b>/, '<b id="ledFlag">13</b>');
CONTROL = fill(CONTROL, '<p class="ap-msg"', "Pay <b>Kestrel Freight</b> $18,240.00: new bank details, verified by callback.");
CONTROL = CONTROL.replace('<i id="autoMeter"></i>', '<i id="autoMeter" style="width: 60%"></i>').replace('class="tile t-close"', 'class="tile t-close in"');
let node = 0;
CONTROL = CONTROL.replace(/<span class="node">/g, () => {
  const a = (node++ / 7) * Math.PI * 2, depth = (Math.sin(a) + 1) / 2;
  return `<span class="node" style="left:${(50 + Math.cos(a) * 40).toFixed(2)}%;top:${(50 + Math.sin(a) * 34).toFixed(2)}%;transform:translate(-50%, -50%) scale(${(0.82 + depth * 0.26).toFixed(3)});opacity:${(0.4 + depth * 0.6).toFixed(2)};z-index:${depth > 0.5 ? 3 : 1}">`;
});
add("control", "Control bento", "A 12-column bento of glass tiles (a gradient hairline border, a pointer-following violet glow): a live ledger a scan beam sweeps across while rows stream in and settle as Matched or Flagged; guardrail switches that move an autonomy meter; a connector orbit around a glowing core; a signed audit trail; a month-end figure in ember with before and after bars; and an approval card whose Approve and Hold are logged to the trail.",
  CONTROL.replace(/^<section/, "<div").replace(/<\/section>$/, "</div>"), { js: true });

add("faq", "FAQ", "A sticky head (label, lit headline, lede, a Talk to a human tile) beside native details on lilac hairlines over the gridded violet ground. Each row is a mono number, an Inter Tight question and a ringed plus that becomes a minus; the open row takes a violet wash and a glowing rule on its left edge, and answers open and close with a smooth height.",
  FAQ.replace(/^<section/, "<div").replace(/<\/section>$/, "</div>"), { js: true });

add("cta", "Deploy stage", "A framed stage with HUD corner brackets, a gradient hairline and warm and violet glows: a lit headline with one ember word, a gooey Deploy button whose blurred conic halo (three SVG alpha filters) spins on hover, and a sandbox console. Deploy runs a simulated agent: a timer, a progress rule, six log lines that resolve to results, then three metrics pop in.",
  `<div class="demo-pad">${STAGE}</div>`, { js: true, defs: true });

add("footer", "Footer & wordmark", "The night footer: a horizon line echoing the hero's waterline, the brand with a green status pill and a pill newsletter field with a round send button, four link columns headed in lilac mono, then a giant Inter Tight wordmark split by a moving scan line: solid and lit on one side, a wireframe outline with scan lines on the other.",
  drop(FOOT, '<div class="sf-stage"'), { js: true });

/* ── 5. Prefixing ────────────────────────────────────────────────────── */
// A host that sets a face on heading tags (0,0,1) would beat inheritance: match it, and every class (0,1,0) stays above it.
// The scanner's pinned height becomes a fixed stage, and its track scrolls sideways instead of being pinned.
const EXTRA = `
h1, h2, h3, h4, h5, h6 { font-family: inherit; }
.scanner { height: clamp(560px, 100svh, 820px); }
.scanner .fx-scanner { width: 100%; }
.scan-track { position: relative; z-index: 10; height: 100%; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; cursor: grab; outline: none; }
.scan-track::-webkit-scrollbar { display: none; }
.scan-track.is-drag { cursor: grabbing; }
.scan-track:focus-visible { box-shadow: inset 0 0 0 2px var(--nv-lilac); }
.demo-pad { padding: clamp(28px, 4vw, 56px) clamp(16px, 4vw, 56px); }
.demo-row { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 22px; }
.demo-row + .demo-row { margin-top: 26px; }
.demo-row .hero-actions { margin-top: 0; }
.demo-row .eyebrow { margin-bottom: 0; }
.demo-approval { padding: 0; border: none; background: none; width: min(100%, 260px); }
.type-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 24px 8vw; margin-top: 64px; }
.card-deck { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr)); gap: 30px 24px; }
.card-deck figure { margin: 0; min-width: 0; container-type: inline-size; }
.card-deck .card-wrapper { width: 100%; height: auto; aspect-ratio: 1.6; font-size: calc(100cqw / 25); }
.card-deck figcaption { margin-top: 12px; font-size: var(--nv-micro); letter-spacing: 0.16em; text-transform: uppercase; color: var(--nv-muted); }
.split-stage { display: flex; flex-wrap: wrap; justify-content: center; gap: 56px 64px; padding: clamp(56px, 7vw, 104px) clamp(16px, 4vw, 56px); background: linear-gradient(color-mix(in srgb, var(--nv-lilac) 4%, transparent) 1px, transparent 1px) 0 0 / 100% 64px, linear-gradient(90deg, color-mix(in srgb, var(--nv-lilac) 4%, transparent) 1px, transparent 1px) 0 0 / 64px 100%, var(--nv-bg-2); }
.static-card .card-wrapper { box-shadow: 0 30px 70px rgba(0, 0, 0, 0.55); border-radius: var(--nv-r-card); }`;
const CLASSES = new Set();
const allCss = base + EXTRA;
for (const [, sel] of allCss.replace(/url\([^)]*\)/g, "").matchAll(/([^{};]+)\{/g)) {
  if (sel.trim().startsWith("@")) continue;
  for (const m of sel.matchAll(/\.([a-zA-Z][\w-]*)/g)) if (m[1] !== "nv" && !m[1].startsWith("nv-")) CLASSES.add(m[1]);
}
for (const c of C) for (const m of c.raw.matchAll(/ class="([^"]*)"/g)) for (const n of m[1].split(/\s+/)) if (n && !n.startsWith("nv-")) CLASSES.add(n);
const KEYFRAMES = ["pulse", "ringRun", "twinkle", "floatA", "floatB", "sweep", "beamPulse", "glitch", "scanEffect", "split", "spinIcon", "dots", "speen", "woah", "rowIn", "beamX", "ripple", "auditIn", "pop", "markSplit"];
const ATTRS = ["label", "count", "policy", "metric"];
const { tokenize, prefixCss, prefixMarkup: prefixRaw } = normalizer({ prefix: P, hex: HEX, swaps: SWAPS, classes: [...CLASSES], keyframes: KEYFRAMES, attrs: ATTRS });
const prefixMarkup = (s) => prefixRaw(s.replace(/ style="([^"]*)"/g, (_, css) => ` style="${renameVars(css)}"`));
for (const c of C) { c.markup = prefixMarkup(c.raw); delete c.raw; }

// Every selector sits under the root: .nv itself, or :where(.nv) in front
const ROOTED = /(^|[\s,(>+~])\.nv(?![\w-])/;
function rootEvery(css) {
  return splitRules(css).map((rule) => {
    const at = rule.indexOf("{");
    const prelude = rule.slice(0, at).trim();
    const body = rule.slice(at + 1, -1);
    if (prelude.startsWith("@media") || prelude.startsWith("@supports")) return `${prelude} {\n${rootEvery(body)}\n}`;
    if (prelude.startsWith("@keyframes")) return rule;
    return `${splitSelectors(prelude).map((s) => (ROOTED.test(s) ? s : `:where(.nv) ${s}`)).join(",\n")} {${body}}`;
  }).join("\n");
}
// The split's custom property is registered (so it can animate); it goes last, after a rule, where no selector can reach it
const componentCss = (rootEvery(prefixCss(tokenize(base + "\n" + EXTRA))) + "\n" + renameVars(PROPERTY)).replace(/\n{3,}/g, "\n\n").trim();
if (!PROPERTY) throw new Error("@property --split not found");

/* ── 6. The filters ──────────────────────────────────────────────────── */
const DEFS = unhook(sliceEl(page, '<svg style="position: absolute; width: 0; height: 0;"', page.search(/<body[\s>]/)).html)
  .replace(/^<svg /, `<svg id="${P}-defs" `);

/* ── 7. Component script ─────────────────────────────────────────────── */
// Written as a real function (so it is syntax-checked here) and emitted as its source
function novaComponents() {
  'use strict';
  /* Nova components, no libraries. The scanner clips its cards against the
     line while its track scrolls and runs the light bar only on screen; the
     hero fits its scene, tilts with the pointer and walks a transaction through
     its checklist; the bento streams ledger rows and audit entries while
     visible and answers its switches and approvals; Deploy runs the sandbox
     agent; the FAQ opens with a smooth height and the newsletter validates.
     With prefers-reduced-motion the loops stay still and every component
     shows its stamped, complete state. */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function all(scope, sel) { return [].slice.call(scope.querySelectorAll(sel)); }
  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pick(arr) { return arr[randInt(0, arr.length - 1)]; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function seen(el, fn) {
    if (!window.IntersectionObserver) { fn(true); return; }
    new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }).observe(el);
  }

  /* Card ASCII: a flow of agent code cut to the card's columns and rows */
  var LIB = [
    "// nova-agent • realtime ledger runtime", "/* rendered for visual effect – not executed */",
    "const RISK_THRESHOLD = 0.82;", "const SETTLEMENT = 'T+0';", "const token = vault.tokenize(pan, { scheme: 'FPE' });",
    "const score = await risk.score(txn, { model: 'nova-r4' });", "if (score > RISK_THRESHOLD) agent.flag(txn, 'velocity_anomaly');",
    "await agent.reconcile(ledger, bankFeed);", "ledger.post({ debit: 'AR', credit: 'Cash', amount });", "const fx = await rates.convert(amount, 'EUR', 'USD');",
    "agent.plan(['match', 'categorize', 'approve']);", "// PAN never leaves the vault boundary", "const kyc = await identity.verify(entity);",
    "emit('txn.settled', { id, latency_ms: 38 });", "if (!policy.allows(action)) return agent.escalate(human);"
  ];
  function generateCode(width, height) {
    var library = LIB.slice(), i;
    for (i = 0; i < 30; i++) library.push('const txn_' + i + ' = { amt: ' + randInt(10, 9999) + '.' + randInt(10, 99) + ", cur: 'USD', mcc: " + randInt(1000, 9999) + ' };');
    for (i = 0; i < 12; i++) library.push('risk.window[' + i + '] = ' + Math.random().toFixed(4) + ';');
    var flow = library.sort(function () { return Math.random() - 0.5; }).join(' ');
    while (flow.length < width * height + width) flow += ' ' + pick(library);
    var rows = [];
    for (var r = 0; r < height; r++) rows.push(flow.slice(r * width, r * width + width).padEnd(width, ' '));
    return rows.join('\n');
  }
  var onScreen = [];
  function fillAscii(wrapper) {
    var el = wrapper.querySelector('.nv-ascii-content');
    if (!el || !wrapper.offsetWidth) return;
    el.setAttribute('data-cols', Math.floor(wrapper.offsetWidth / 6.6) + 2);
    el.setAttribute('data-rows', Math.floor(wrapper.offsetHeight / 13) + 1);
    el.textContent = generateCode(+el.getAttribute('data-cols'), +el.getAttribute('data-rows'));
  }
  function watchAscii(wrapper) {
    fillAscii(wrapper);
    seen(wrapper, function (on) {
      var i = onScreen.indexOf(wrapper);
      if (on && i < 0) onScreen.push(wrapper); else if (!on && i >= 0) onScreen.splice(i, 1);
    });
  }
  /* churn the ASCII on screen so it feels live */
  if (!reduce) setInterval(function () {
    onScreen.forEach(function (w) {
      var el = w.querySelector('.nv-ascii-content');
      if (el && el.getAttribute('data-cols') && Math.random() < 0.15) el.textContent = generateCode(+el.getAttribute('data-cols'), +el.getAttribute('data-rows'));
    });
  }, 200);

  /* The scanner's light bar and particle spray (2D canvas), sized to its stage */
  function ParticleScanner(canvas, hFn, wFn) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.hFn = hFn; this.wFn = wFn;
    this.particles = []; this.count = 0; this.lightBarWidth = 3;
    this.baseIntensity = 0.8; this.scanIntensity = 1.8; this.baseMax = 800; this.scanMax = 2500; this.baseFade = 60; this.scanFade = 35;
    this.intensity = this.baseIntensity; this.maxParticles = this.baseMax; this.fadeZone = this.baseFade;
    this.glow = 1; this.transition = 0.05; this.scanning = false;
    this.resize();
    this.sprite = document.createElement('canvas');
    this.sprite.width = this.sprite.height = 16;
    var c = this.sprite.getContext('2d'), g = c.createRadialGradient(8, 8, 0, 8, 8, 8);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(196,181,253,0.8)'); g.addColorStop(0.7, 'rgba(139,92,246,0.4)'); g.addColorStop(1, 'transparent');
    c.fillStyle = g; c.beginPath(); c.arc(8, 8, 8, 0, Math.PI * 2); c.fill();
    for (var i = 0; i < this.baseMax; i++) this.particles[++this.count] = this.create();
  }
  ParticleScanner.prototype.resize = function () {
    this.w = Math.max(1, this.wFn()); this.h = Math.max(1, this.hFn()); this.lightBarX = this.w / 2;
    this.canvas.width = this.w; this.canvas.height = this.h;
    this.canvas.style.width = this.w + 'px'; this.canvas.style.height = this.h + 'px';
  };
  ParticleScanner.prototype.rf = function (a, b) { return Math.random() * (b - a) + a; };
  ParticleScanner.prototype.create = function () {
    var r = this.intensity / this.baseIntensity, sp = 1 + (r - 1) * 1.2, sz = 1 + (r - 1) * 0.7, a = this.rf(0.6, 1);
    return { x: this.lightBarX + this.rf(-1.5, 1.5), y: this.rf(0, this.h), vx: this.rf(0.2, 1.0) * sp, vy: this.rf(-0.15, 0.15) * sp,
      radius: this.rf(0.4, 1) * sz, alpha: a, originalAlpha: a, decay: this.rf(0.005, 0.025) * (2 - r * 0.5), life: 1, time: 0,
      twinkleSpeed: this.rf(0.02, 0.08) * sp, twinkleAmount: this.rf(0.1, 0.25) };
  };
  ParticleScanner.prototype.drawBar = function () {
    var ctx = this.ctx, x = this.lightBarX, lw = this.lightBarWidth, h = this.h;
    this.glow += ((this.scanning ? 3.5 : 1) - this.glow) * this.transition;
    var gi = this.glow;
    ctx.globalCompositeOperation = 'lighter';
    function layer(half, stops, alpha, radius) {
      var g = ctx.createLinearGradient(x - half, 0, x + half, 0);
      stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
      ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - half, 0, half * 2, h, radius); else ctx.rect(x - half, 0, half * 2, h);
      ctx.fill();
    }
    layer(lw / 2, [[0, 'rgba(255,255,255,0)'], [0.3, 'rgba(255,255,255,' + 0.9 * gi + ')'], [0.5, 'rgba(255,255,255,' + gi + ')'], [0.7, 'rgba(255,255,255,' + 0.9 * gi + ')'], [1, 'rgba(255,255,255,0)']], 1, 15);
    layer(lw * 2, [[0, 'rgba(139,92,246,0)'], [0.5, 'rgba(196,181,253,' + 0.8 * gi + ')'], [1, 'rgba(139,92,246,0)']], this.scanning ? 1 : 0.8, 25);
    layer(lw * 4, [[0, 'rgba(139,92,246,0)'], [0.5, 'rgba(139,92,246,' + 0.4 * gi + ')'], [1, 'rgba(139,92,246,0)']], this.scanning ? 0.8 : 0.6, 35);
    if (this.scanning) layer(lw * 8, [[0, 'rgba(139,92,246,0)'], [0.5, 'rgba(139,92,246,0.2)'], [1, 'rgba(139,92,246,0)']], 0.6, 45);
    var v = ctx.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(this.fadeZone / h, 'rgba(255,255,255,1)');
    v.addColorStop(1 - this.fadeZone / h, 'rgba(255,255,255,1)'); v.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalCompositeOperation = 'destination-in'; ctx.globalAlpha = 1; ctx.fillStyle = v; ctx.fillRect(0, 0, this.w, h);
  };
  ParticleScanner.prototype.render = function () {
    var t = this.transition, ctx = this.ctx, i, p;
    this.intensity += ((this.scanning ? this.scanIntensity : this.baseIntensity) - this.intensity) * t;
    this.maxParticles += ((this.scanning ? this.scanMax : this.baseMax) - this.maxParticles) * t;
    this.fadeZone += ((this.scanning ? this.scanFade : this.baseFade) - this.fadeZone) * t;
    var max = Math.floor(this.maxParticles);
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, this.w, this.h);
    this.drawBar();
    ctx.globalCompositeOperation = 'lighter';
    for (i = 1; i <= this.count; i++) {
      p = this.particles[i];
      if (!p) continue;
      p.x += p.vx; p.y += p.vy; p.time++;
      p.alpha = p.originalAlpha * p.life + Math.sin(p.time * p.twinkleSpeed) * p.twinkleAmount;
      p.life -= p.decay;
      if (p.x > this.w + 10 || p.life <= 0) { var d = p.decay; Object.assign(p, this.create(), { decay: d }); continue; }
      var fade = 1;
      if (p.y < this.fadeZone) fade = p.y / this.fadeZone; else if (p.y > this.h - this.fadeZone) fade = (this.h - p.y) / this.fadeZone;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * Math.max(0, Math.min(1, fade))));
      ctx.drawImage(this.sprite, p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
    }
    var r = this.intensity / this.baseIntensity, spawn = (Math.random() < this.intensity && this.count < max) ? 1 : 0;
    [[1.1, 1.0, 1.2], [1.3, 1.3, 1.4], [1.5, 1.5, 1.8], [2.0, 2.0, 2.0]].forEach(function (s) { if (r > s[0] && Math.random() < (r - s[1]) * s[2]) spawn++; });
    for (i = 0; i < spawn; i++) this.particles[++this.count] = this.create();
    if (this.count > max + 200) {
      var excess = Math.min(15, this.count - max);
      for (i = 0; i < excess; i++) delete this.particles[this.count - i];
      this.count -= excess;
    }
  };

  /* Scanner: clip every card against the line at the track's centre */
  function scanner(el) {
    var track = el.querySelector('.nv-scan-track');
    if (!track) return;
    var canvas = el.querySelector('.nv-fx-scanner'), intro = el.querySelector('.nv-pin-intro'), bar = el.querySelector('.nv-pin-progress i');
    var cards = all(el, '.nv-panel .nv-card-wrapper');
    cards.forEach(watchAscii);
    var fx = canvas && canvas.getContext ? new ParticleScanner(canvas,
      function () { return Math.round(Math.min(420, el.offsetHeight * 0.82)); }, function () { return el.clientWidth; }) : null;
    var visible = false, loop = 0;
    function lineX() { var r = track.getBoundingClientRect(); return r.left + r.width / 2; }
    function clip() {
      var x = lineX(), sL = x - 4, sR = x + 4, active = false;
      cards.forEach(function (w) {
        var rect = w.getBoundingClientRect(), normal = w.querySelector('.nv-card-normal'), ascii = w.querySelector('.nv-card-ascii');
        if (rect.left < sR && rect.right > sL) {
          active = true;
          var iL = Math.max(sL - rect.left, 0), iR = Math.min(sR - rect.left, rect.width);
          normal.style.setProperty('--nv-clip-right', (iL / rect.width) * 100 + '%');
          ascii.style.setProperty('--nv-clip-left', (iR / rect.width) * 100 + '%');
          if (!w.hasAttribute('data-nv-scanned') && iL > 0) {
            w.setAttribute('data-nv-scanned', '');
            if (!reduce) { var f = document.createElement('div'); f.className = 'nv-scan-effect'; w.appendChild(f); setTimeout(function () { f.remove(); }, 600); }
          }
        } else {
          if (rect.right < sL) { normal.style.setProperty('--nv-clip-right', '100%'); ascii.style.setProperty('--nv-clip-left', '100%'); }
          else if (rect.left > sR) { normal.style.setProperty('--nv-clip-right', '0%'); ascii.style.setProperty('--nv-clip-left', '0%'); }
          w.removeAttribute('data-nv-scanned');
        }
      });
      return active;
    }
    function progress() {
      var max = track.scrollWidth - track.clientWidth;
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? track.scrollLeft / max : 0).toFixed(4) + ')';
    }
    // keep the light out of the way until the intro has moved past it
    function fade() {
      if (!canvas || !intro) return;
      var o = (lineX() - intro.getBoundingClientRect().right + 20) / 140;
      canvas.style.opacity = Math.max(0, Math.min(1, o)).toFixed(3);
    }
    // open with the first card halfway through the line, so the transformation shows at rest
    if (cards[0] && cards[0].offsetWidth) { var r0 = cards[0].getBoundingClientRect(); track.scrollLeft += r0.left + r0.width / 2 - lineX(); }
    function frame() {
      if (!visible) { loop = 0; return; }
      fade(); fx.scanning = clip(); fx.render();
      loop = requestAnimationFrame(frame);
    }
    track.addEventListener('scroll', function () { progress(); if (!loop) { clip(); fade(); } }, { passive: true });
    progress(); clip(); fade();
    if (fx) fx.render();
    seen(el, function (on) { visible = on; if (on && fx && !reduce && !loop) loop = requestAnimationFrame(frame); });
    addEventListener('resize', function () { if (fx) { fx.resize(); if (!loop) fx.render(); } cards.forEach(fillAscii); clip(); progress(); });
    // drag with a mouse; touch and trackpads scroll natively, the arrow keys scroll the focused track
    var drag = null;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button) return;
      drag = { x: e.clientX, s: track.scrollLeft }; track.classList.add('nv-is-drag'); track.setPointerCapture(e.pointerId);
    });
    track.addEventListener('pointermove', function (e) { if (drag) track.scrollLeft = drag.s - (e.clientX - drag.x); });
    ['pointerup', 'pointercancel'].forEach(function (t) { track.addEventListener(t, function () { drag = null; track.classList.remove('nv-is-drag'); }); });
  }

  /* Hero: fit the 880x640 scene to its column, tilt it, and walk one transaction at a time */
  function hero(el) {
    var scene = el.querySelector('.nv-hero-scene'), inner = el.querySelector('.nv-scene-inner'), beam = el.querySelector('.nv-beam');
    if (!scene || !inner) return;
    function fit() {
      var box = scene.getBoundingClientRect();
      if (!box.width) return;
      var s = Math.min(1.15, box.width / (innerWidth <= 960 ? 720 : 860), box.height / 640);
      inner.style.transition = 'none';
      inner.style.setProperty('--nv-rx', '0deg'); inner.style.setProperty('--nv-ry', '0deg'); inner.style.setProperty('--nv-s', s.toFixed(3));
      if (beam) { var b = beam.getBoundingClientRect(), h = el.getBoundingClientRect(); el.style.setProperty('--nv-beam-x', (b.left + b.width / 2 - h.left).toFixed(1) + 'px'); }
      void inner.offsetWidth;
      inner.style.transition = '';
    }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(scene); else addEventListener('resize', fit);
    if (document.fonts) document.fonts.ready.then(fit);
    if (matchMedia('(pointer: fine)').matches && !reduce) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        inner.style.setProperty('--nv-ry', (((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2) + 'deg');
        inner.style.setProperty('--nv-rx', (-((e.clientY - r.top) / r.height - 0.5) * 4).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () { inner.style.setProperty('--nv-rx', '0deg'); inner.style.setProperty('--nv-ry', '0deg'); });
    }
    if (reduce) return;
    var visible = false;
    seen(el, function (on) { visible = on; });
    var mini = el.querySelector('.nv-panel-code pre'), ghost = el.querySelector('.nv-panel-ghost pre');
    setInterval(function () {
      if (!visible) return;
      if (mini) mini.textContent = generateCode(26, 11);
      if (ghost && Math.random() < 0.5) ghost.textContent = generateCode(22, 7);
    }, 450);
    var items = all(el, '.nv-panel-check li'), stages = all(el, '.nv-pipeline span'), stageOf = [0, 1, 2, 2, 3, 4];
    var json = el.querySelector('.nv-panel-json pre'), sweep = el.querySelector('.nv-sweep');
    var fields = ['txn_id', 'amount', 'currency', 'category', 'agent', 'status', 'timestamp'], txn;
    function renderTxn(flash) {
      if (!json) return;
      json.innerHTML = '{\n' + fields.map(function (f, i) {
        var v = txn[f], val = typeof v === 'number' ? v.toFixed(2) : '"' + v + '"';
        return '  <span class="nv-k">"' + f + '"</span>: <span class="nv-v' + (flash.indexOf(f) >= 0 ? ' nv-flash' : '') + '">' + val + '</span>' + (i < fields.length - 1 ? ',' : '');
      }).join('\n') + '\n}';
      setTimeout(function () { all(json, '.nv-flash').forEach(function (x) { x.classList.remove('nv-flash'); }); }, 600);
    }
    (async function cycle() {
      for (;;) {
        while (!visible) await wait(400);
        txn = { txn_id: String(randInt(1e9, 9e9)), amount: Math.random() * 9800 + 120, currency: pick(['USD', 'EUR', 'GBP']), category: 'pending', agent: 'ingest', status: 'received', timestamp: new Date().toISOString().replace(/\.\d+Z$/, 'Z') };
        items.forEach(function (x) { x.className = ''; });
        stages.forEach(function (x) { x.classList.remove('nv-on'); });
        renderTxn(['txn_id', 'amount', 'currency', 'timestamp']);
        for (var i = 0; i < items.length; i++) {
          items[i].className = 'nv-active';
          stages.forEach(function (x, j) { x.classList.toggle('nv-on', j === stageOf[i]); });
          if (i === 1) { txn.agent = 'vault'; txn.status = 'tokenized'; if (sweep) { sweep.classList.remove('nv-go'); void sweep.offsetWidth; sweep.classList.add('nv-go'); } renderTxn(['agent', 'status']); }
          if (i === 2) { txn.agent = 'risk'; txn.status = 'approved'; renderTxn(['agent', 'status']); }
          if (i === 3) { txn.category = pick(['supplies', 'software', 'travel', 'logistics', 'payroll']); renderTxn(['category']); }
          if (i === 4) { txn.agent = 'reconcile'; txn.status = 'matched'; renderTxn(['agent', 'status']); }
          if (i === 5) { txn.status = 'posted'; renderTxn(['status']); }
          await wait(900);
          items[i].className = 'nv-done';
        }
        stages.forEach(function (x) { x.classList.remove('nv-on'); });
        await wait(1600);
      }
    })();
  }

  /* Control bento: the audit trail any tile can write to, the ledger stream and the connector orbit */
  var VENDORS = ['Halcyon Labs', 'Kestrel Freight', 'Atlas Payroll', 'Lumen Health', 'Northwind Ops', 'Okafor & Co', 'Vela Cloud', 'Brightline Media', 'Orchard Supply', 'Meridian Travel'];
  function clock() { return new Date().toTimeString().slice(0, 8); }
  function money(n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function hex(n) { var s = ''; while (n--) s += '0123456789abcdef'[randInt(0, 15)]; return s; }
  function addAudit(from, who, what, human) {
    var scope = from && from.closest('.nv-bento'), list = scope && scope.querySelector('.nv-audit');
    if (!list) return;
    var li = document.createElement('li');
    if (human) li.className = 'nv-h';
    li.innerHTML = '<span class="nv-who">' + who + '</span><time>' + clock() + '</time><span class="nv-what">' + what + '</span><span class="nv-hash">sha256 0x' + hex(6) + '…' + hex(4) + '</span>';
    list.prepend(li);
    while (list.children.length > 3) list.lastElementChild.remove();
  }
  function control(el) {
    var visible = false, loop = 0;
    var body = el.querySelector('.nv-ledger-body'), orbit = el.querySelector('.nv-orbit'), out = {}, n = {};
    all(el, '[data-nv-count]').forEach(function (b) { var k = b.getAttribute('data-nv-count'); out[k] = b; n[k] = parseInt(b.textContent.replace(/,/g, ''), 10) || 0; });
    function counts() { Object.keys(out).forEach(function (k) { out[k].textContent = n[k].toLocaleString('en-US'); }); }
    var EVENTS = [
      ['agent/reconcile', function () { return 'Matched INV-' + randInt(2000, 9999) + ' to TXN ' + randInt(1000, 9999); }],
      ['agent/risk', function () { return 'Flagged ' + pick(VENDORS) + ' for a velocity anomaly'; }],
      ['agent/vault', function () { return 'Tokenized card ending ' + randInt(1000, 9999); }],
      ['agent/close', function () { return 'Accrued ' + money(Math.random() * 9000 + 500) + ' to ' + pick(['Software', 'Travel', 'Freight', 'Payroll']); }]
    ];
    setInterval(function () { if (visible) { var e = pick(EVENTS); addAudit(el.querySelector('.nv-audit'), e[0], e[1]()); } }, 3400);
    if (body) setInterval(function () {
      if (!visible) return;
      var row = document.createElement('div'), flag = Math.random() < 0.14;
      var amt = Math.random() < 0.7 ? Math.random() * 4800 + 40 : Math.random() * 42000 + 5000;
      row.className = 'nv-ledger-row nv-enter';
      row.innerHTML = '<span class="nv-t">' + clock() + '</span><span class="nv-cp">' + pick(VENDORS) + '</span><span class="nv-amt">' + money(amt) + '</span><span class="nv-badge nv-b-scan">Scanning</span>';
      body.prepend(row);
      while (body.children.length > 14) body.lastElementChild.remove();
      n.scan = (n.scan || 0) + 1; counts();
      setTimeout(function () {
        var b = row.querySelector('.nv-badge');
        b.className = 'nv-badge ' + (flag ? 'nv-b-flag' : 'nv-b-ok');
        b.textContent = flag ? 'Flagged' : 'Matched';
        if (flag) n.flag = (n.flag || 0) + 1; else n.ok = (n.ok || 0) + 1;
        counts();
      }, 900);
    }, 1800);
    var nodes = orbit ? all(orbit, '.nv-node') : [];
    function spin(t) {
      if (!visible) { loop = 0; return; }
      nodes.forEach(function (x, i) {
        var a = (t / 14000) * Math.PI * 2 + (i / nodes.length) * Math.PI * 2, depth = (Math.sin(a) + 1) / 2;
        x.style.left = (50 + Math.cos(a) * 40).toFixed(2) + '%';
        x.style.top = (50 + Math.sin(a) * 34).toFixed(2) + '%';
        x.style.transform = 'translate(-50%, -50%) scale(' + (0.82 + depth * 0.26).toFixed(3) + ')';
        x.style.opacity = (0.4 + depth * 0.6).toFixed(2);
        x.style.zIndex = depth > 0.5 ? 3 : 1;
      });
      loop = requestAnimationFrame(spin);
    }
    seen(el, function (on) { visible = on; if (on && nodes.length && !reduce && !loop) loop = requestAnimationFrame(spin); });
  }

  /* Guardrails: the autonomy meter reads the four switches */
  function autonomy(tile) {
    var on = all(tile, '.nv-switch').map(function (s) { return s.getAttribute('aria-checked') === 'true'; });
    var score = Math.max(8, Math.min(100, 45 + (on[0] ? 35 : 0) - (on[1] ? 10 : 0) - (on[2] ? 10 : 0) - (on[3] ? 12 : 0)));
    var meter = tile.querySelector('.nv-meter i'), label = tile.querySelector('.nv-autonomy em');
    if (meter) meter.style.width = score + '%';
    if (label) label.textContent = score >= 70 ? 'Autonomous' : score >= 40 ? 'Supervised' : 'Guarded';
  }

  /* Approvals: Approve or Hold, logged, and a new request four seconds later */
  var REQUESTS = [
    ['Kestrel Freight', 18240, 'new bank details, verified by callback'],
    ['Vela Cloud', 42600, 'annual renewal, 12% above last year'],
    ['Meridian Travel', 7315.5, 'first invoice from this vendor'],
    ['Orchard Supply', 26980, 'cross-border payment to a EUR account']
  ];
  function decide(box, ok) {
    var actions = box.querySelector('.nv-ap-actions'), result = box.querySelector('.nv-ap-result'), msg = box.querySelector('.nv-ap-msg');
    if (!result || !msg) return;
    var req = box._nvReq || REQUESTS[0];
    actions.hidden = true; result.hidden = false;
    result.className = 'nv-ap-result' + (ok ? '' : ' nv-held');
    result.textContent = ok ? 'Approved · payment scheduled · logged' : 'Held · vendor asked to re-verify · logged';
    addAudit(box, 'human/you', (ok ? 'Approved ' : 'Held ') + money(req[1]) + ' to ' + req[0], true);
    setTimeout(function () {
      var next;
      do { next = pick(REQUESTS); } while (next === req);
      box._nvReq = next;
      msg.innerHTML = 'Pay <b>' + next[0] + '</b> ' + money(next[1]) + ': ' + next[2] + '.';
      actions.hidden = false; result.hidden = true;
    }, 4000);
  }

  /* Deploy: a simulated agent run in the stage's console */
  var STEPS = [
    ['Connecting 3 bank feeds', 'ok · 212 ms', 'ok'], ['Ingesting 1,284 transactions', 'ok · 0.9 s', 'ok'],
    ['Tokenizing card data', '0 raw card numbers stored', 'ok'], ['Scoring risk on every payment', '3 flagged', 'flag'],
    ['Auto-reconciling ledger', '99.4% matched', 'ok'], ['Drafting month-end close', 'ready for review', 'ok']
  ];
  async function deploy(btn) {
    var stage = btn.closest('.nv-sf-stage') || document, wrap = btn.closest('.nv-cta-wrap');
    if (!wrap || wrap._nvRunning) return;
    wrap._nvRunning = true;
    var label = stage.querySelector('[data-nv-label]'), log = stage.querySelector('.nv-agent-log'), status = stage.querySelector('.nv-chip-status');
    var timer = stage.querySelector('.nv-console-time'), bar = stage.querySelector('.nv-console-progress i'), metrics = all(stage, '[data-nv-metric]');
    var t0 = performance.now(), raf = 0;
    function tick() {
      var s = (performance.now() - t0) / 1000;
      if (timer) timer.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + (s % 60).toFixed(2).padStart(5, '0');
      raf = requestAnimationFrame(tick);
    }
    function setStatus(text, cls) { if (!status) return; status.className = 'nv-chip-status nv-' + cls; status.querySelector('em').textContent = text; }
    function addLine(inner, cls) {
      var line = document.createElement('div');
      line.className = 'nv-log-line' + (cls ? ' nv-' + cls : '');
      line.innerHTML = '<span class="nv-ts">' + ((performance.now() - t0) / 1000).toFixed(2) + 's</span>' + inner;
      log.appendChild(line);
      requestAnimationFrame(function () { requestAnimationFrame(function () { line.classList.add('nv-show'); }); });
      return line;
    }
    wrap.classList.remove('nv-done'); wrap.classList.add('nv-running');
    if (label) label.innerHTML = '<span class="nv-dots">Agent working</span>';
    btn.setAttribute('aria-label', 'Agent working');
    if (log) log.innerHTML = '';
    if (bar) bar.style.width = '0%';
    metrics.forEach(function (m) { m.textContent = '—'; m.classList.remove('nv-pop'); });
    tick();
    setStatus('Running · 0/' + STEPS.length, 'running');
    for (var i = 0; i < STEPS.length; i++) {
      var line = addLine('<span class="nv-pr">›</span><span class="nv-tx">' + STEPS[i][0] + '</span><span class="nv-st nv-dots"></span>');
      await wait(450 + Math.random() * 500);
      var st = line.querySelector('.nv-st');
      st.className = 'nv-st nv-' + STEPS[i][2]; st.textContent = STEPS[i][1];
      if (bar) bar.style.width = ((i + 1) / STEPS.length) * 100 + '%';
      setStatus('Running · ' + (i + 1) + '/' + STEPS.length, 'running');
    }
    await wait(350);
    addLine('<span class="nv-pr">✓</span><span class="nv-tx">Agent deployed</span><a href="#">Book a 20-min onboarding →</a>', 'final');
    cancelAnimationFrame(raf);
    setStatus('Agent live', 'live');
    wrap.classList.remove('nv-running'); wrap.classList.add('nv-done');
    if (label) label.textContent = 'Agent live · run again';
    btn.setAttribute('aria-label', 'Run the agent demo again');
    wrap._nvRunning = false;
    metrics.forEach(function (m, i) { setTimeout(function () { m.textContent = m.getAttribute('data-nv-metric'); m.classList.add('nv-pop'); }, i * 160); });
  }

  /* FAQ: smooth height, one open at a time */
  function openItem(d) {
    var a = d.querySelector('.nv-faq-a');
    d.open = true;
    if (a && !reduce) a.animate([{ height: '0px', opacity: 0 }, { height: a.scrollHeight + 'px', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }
  function closeItem(d) {
    var a = d.querySelector('.nv-faq-a');
    if (!a || reduce) { d.open = false; return; }
    var anim = a.animate([{ height: a.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 300, easing: 'ease', fill: 'forwards' });
    anim.onfinish = function () { d.open = false; anim.cancel(); };
  }

  function init(scope) {
    all(scope, '.nv-scanner').forEach(function (el) { if (el._nv) return; el._nv = true; scanner(el); });
    all(scope, '.nv-static-card .nv-card-wrapper').forEach(function (el) { if (el._nv) return; el._nv = true; watchAscii(el); });
    all(scope, '.nv-hero').forEach(function (el) { if (el._nv) return; el._nv = true; hero(el); });
    all(scope, '.nv-bento').forEach(function (el) { if (el._nv) return; el._nv = true; control(el); });
  }
  init(document);
  if (window.MutationObserver) {
    var queued = false;
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; init(document); });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  document.addEventListener('pointermove', function (e) {
    var tile = e.target.closest && e.target.closest('.nv-tile');
    if (!tile) return;
    var r = tile.getBoundingClientRect();
    tile.style.setProperty('--nv-mx', (e.clientX - r.left).toFixed(0) + 'px');
    tile.style.setProperty('--nv-my', (e.clientY - r.top).toFixed(0) + 'px');
  });

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest || !t.closest('.nv')) return;
    var sw = t.closest('.nv-switch');
    if (sw) {
      var next = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(next));
      var guard = sw.closest('.nv-t-guard');
      if (guard) autonomy(guard);
      addAudit(sw, 'human/you', (next ? 'Enabled' : 'Disabled') + ' policy: ' + (sw.getAttribute('data-nv-policy') || 'policy'), true);
      return;
    }
    var ap = t.closest('.nv-ap-btn');
    if (ap) { var box = ap.closest('.nv-approval'); if (box) decide(box, ap.classList.contains('nv-ok')); return; }
    var run = t.closest('.nv-real-button');
    if (run) { deploy(run); return; }
    var sum = t.closest('.nv-faq-item > summary');
    if (sum) {
      e.preventDefault();
      var d = sum.parentNode;
      if (d.open) closeItem(d);
      else { all(d.parentNode, '.nv-faq-item').forEach(function (o) { if (o !== d && o.open) closeItem(o); }); openItem(d); }
      return;
    }
    var a = t.closest('a[href="#"]');
    if (a) e.preventDefault();
  });

  /* Newsletter: a valid address gets the confirmation line; nothing is sent */
  document.addEventListener('submit', function (e) {
    var form = e.target.closest && e.target.closest('.nv-sf-news');
    if (!form) return;
    e.preventDefault();
    var input = form.querySelector('input'), note = form.querySelector('.nv-sf-news-note');
    if (!input.value || !input.checkValidity()) {
      if (note) { note.textContent = 'Enter a valid work email.'; note.className = 'nv-sf-news-note nv-err'; }
      input.focus();
      return;
    }
    if (note) { note.textContent = "You're on the list. Check your inbox to confirm."; note.className = 'nv-sf-news-note nv-ok'; }
    input.value = '';
  });
}
const JS = `(${novaComponents.toString()})();`;
// Every class the script writes must exist in the prefixed CSS, or the state it sets never shows
for (const m of JS.matchAll(/nv-([a-z][\w-]*)/g)) {
  const n = m[1];
  if (/^(clip-right|clip-left|rx|ry|s|beam-x|mx|my|scanned|count|label|metric|policy|defs|components-js)$/.test(n)) continue;
  if (!componentCss.includes(".nv-" + n)) throw new Error("script uses a class the CSS lacks: nv-" + n);
}

/* ── 8. The specimen page ────────────────────────────────────────────── */
const sample = prefixMarkup(unhook(`<div class="static-card"><div class="card-wrapper">
    ${cardFace(0, "Halcyon Labs", "4417 0926 •••• 3381", "08/30")}
    <div class="card card-ascii"><div class="ascii-content">${html(generateCode(80, 26))}</div></div>${scanLine}
  </div></div>`));
const CHROME = `
body{margin:0;background:var(--nv-bg)}
.sp-top{position:relative;overflow:hidden;padding:24px clamp(16px,4vw,56px) 80px;color:var(--nv-text);background:radial-gradient(ellipse 42% 60% at 74% 48%,rgba(124,58,237,.26),transparent 70%),radial-gradient(ellipse 60% 40% at 0% 100%,rgba(76,29,149,.16),transparent 70%),linear-gradient(180deg,#08070f 0%,var(--nv-bg) 100%)}
.sp-top::after{content:"";position:absolute;left:50%;bottom:0;width:70vw;height:1px;transform:translateX(-50%);background:linear-gradient(90deg,transparent,var(--nv-lilac),#fff,var(--nv-lilac),transparent);box-shadow:0 0 24px var(--nv-iris)}
.sp-meta{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px 24px;padding-bottom:18px;border-bottom:1px solid var(--nv-line)}
.sp-brand{display:flex;align-items:center;gap:10px;font-family:var(--nv-font-display);font-weight:800;font-size:15px;letter-spacing:.16em;text-transform:uppercase}
.sp-brand i{width:9px;height:9px;border-radius:50%;background:var(--nv-lilac);box-shadow:0 0 14px var(--nv-violet)}
.sp-meta>span{font-family:var(--nv-font-mono);font-size:var(--nv-micro);letter-spacing:.18em;text-transform:uppercase;color:var(--nv-muted)}
.sp-hero{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:48px 56px;align-items:center;margin-top:clamp(36px,5vw,72px)}
.sp-lede{margin-top:26px;max-width:54ch;font-family:var(--nv-font-text);font-size:var(--nv-lead);line-height:1.6;color:color-mix(in srgb,var(--nv-text) 70%,transparent)}
.sp-swatches{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;margin-top:28px;max-width:540px}
.sp-swatches i{display:block;height:44px;border-radius:var(--nv-r-metric);box-shadow:inset 0 0 0 1px var(--nv-line)}
.sp-card{container-type:inline-size;justify-self:center;width:min(100%,540px)}
.sp-card .nv-card-wrapper{width:100%;height:auto;aspect-ratio:1.6;font-size:calc(100cqw / 25)}
.sp-main{padding:0 clamp(16px,4vw,56px) 120px}
.sp-sec{padding:80px 0 0;scroll-margin-top:12px}
.sp-head{display:grid;grid-template-columns:minmax(0,360px) minmax(0,1fr);gap:8px 40px;align-items:end;margin-bottom:20px}
.sp-head h2{margin:10px 0 0;font-family:var(--nv-font-display);font-size:clamp(28px,2.8vw,40px);font-weight:800;line-height:1;letter-spacing:-.03em;color:var(--nv-text)}
.sp-label{display:inline-flex;align-items:center;gap:8px;margin:0;font-family:var(--nv-font-mono);font-size:var(--nv-micro);letter-spacing:.2em;text-transform:uppercase;color:var(--nv-muted)}
.sp-label::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--nv-lilac);box-shadow:0 0 12px var(--nv-violet)}
.sp-note{margin:0;max-width:720px;font-family:var(--nv-font-text);font-size:15px;line-height:1.55;color:var(--nv-muted)}
.sp-demo{position:relative;border-radius:var(--nv-r-tile);overflow:clip;background:var(--nv-bg);box-shadow:0 0 0 1px var(--nv-line)}
@media (max-width:1100px){.sp-hero,.sp-head{grid-template-columns:minmax(0,1fr)}.sp-main{padding-inline:6px}.sp-head{padding-inline:10px}.sp-demo{border-radius:var(--nv-r-glass)}}
`;
const SWATCHES = ["bg", "bg-2", "text", "lilac", "violet", "warm", "cream"];
const HEROHTML = `
<header class="sp-top">
<div class="sp-meta"><span class="sp-brand"><i></i>${NAME}</span><span>Design system · ${SLUG}@${VERSION} · ${C.length} components</span></div>
<div class="sp-hero">
<div>
<h1 class="nv-headline nv-grad nv-g-lilac"><span>Cards in,</span> <span class="nv-grad nv-g-indigo">code</span> <span>out.</span></h1>
<p class="sp-lede">A violet-black fintech language: credit cards drawn in CSS, tilted round a glowing orbit ring, and a scan line that turns each one into live code as it passes. Heavy Inter Tight capitals lit by oklch gradients, JetBrains Mono for every control, glass tiles with gradient hairlines, and a lilac, violet, ember and cream palette. Extracted from the Card Scanner Finance page.</p>
<div class="sp-swatches" aria-label="Core colours">
${SWATCHES.map((t) => `<i title="--nv-${t}" style="background:var(--nv-${t})"></i>`).join("")}
</div>
</div>
<div class="sp-card">${sample}</div>
</div>
</header>`;
const specimen = renderSpecimen({
  name: NAME,
  slug: SLUG,
  version: VERSION,
  prefix: P,
  rootClass: P,
  labelClass: "sp-label",
  script: `scripts/systems/${SLUG}.mjs`,
  source: SOURCE,
  metaDescription: `The ${NAME} design system: tokens and working components extracted from the Card Scanner Finance page.`,
  defsNote: "the three alpha filters behind the Deploy button's gooey halo (ids under nv-)",
  jsNote: "the card scanner (clipping, light bar, drag), the ASCII churn, the hero fit, tilt and checklist, the bento's ledger, audit, switches, approvals and orbit, the Deploy run, the FAQ and the newsletter",
  fonts: FONTS,
  tokens: TOKENS,
  componentsCss: componentCss,
  chromeCss: CHROME,
  defs: DEFS,
  heroHtml: HEROHTML,
  components: C,
  js: JS,
});

/* ── 9. Write ────────────────────────────────────────────────────────── */
writeSystem({ slug: SLUG, prefix: P, rootClass: P, version: VERSION, tokens: TOKENS, componentsCss: componentCss, specimen, components: C,
  checkClasses: ["btn", "card", "card-normal", "tile", "headline", "grad", "glass", "node", "faq-item", "ledger-row", "badge", "switch", "panel", "nav"] });
