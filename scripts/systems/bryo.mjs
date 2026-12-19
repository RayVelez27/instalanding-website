// Extracts the Bryo design system from its landing page.
//
//   node scripts/systems/bryo.mjs
//
// Reads public/demos/bryo-ai-moss-cultivation.html (never edits it) and writes
// public/systems/bryo/ (specimen.html, tokens.css, bryo.css) through the shared
// pipeline in lib.mjs. The page keeps one flat <style>; the system keeps all of
// it but the document shell, the 640vh scroll story, its progress bar and the
// .rv scroll reveals. The story's sticky stage becomes a plain box
// (--bo-stage tall) and every vw / vh inside it becomes a percentage of that
// box, so the layers sit where they sat on screen. The camera does not dolly:
// the story is shown as four stills along its path (the opening frame, the
// vision headline, the fog with its hotspots, the field card), each layer in
// the state the page's frame() loop leaves it at that point.
// The page paints every picture in code. Its art engine (the layered valley,
// the moss-capped floating island and rocks, the fern, the use-case card art)
// is sliced verbatim from the page's first script into the component script,
// which renders each still into a canvas sized to its box. The live moss
// simulation is sliced from the page's second script and runs on any
// canvas[data-bo-grow], reading the lime and ink tokens each frame. Values the
// page's script writes at boot (the account's word spans, the counted stats,
// the field card's final figure and sparkline) are written here at build time.
import { readPage, sliceEl, normalizer, renderSpecimen, writeSystem } from "./lib.mjs";

const SOURCE = "public/demos/bryo-ai-moss-cultivation.html";
const { page, el } = readPage(SOURCE);
const VERSION = "1.0.0";
// The page's <link> spans several lines, so readPage's one-line match misses it
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">';
// The page's <style> is indented, so readPage's own match misses it too
const pageCss = (() => { const a = page.indexOf("<style>") + 7; return page.slice(a, page.indexOf("</style>", a)); })();

/* ── 1. Tokens ─────────────────────────────────────────────────────────
   Every value comes from the page's :root and rules. One declaration per
   line; the group comments are what the SYSTEMS board lays its panels out by. */
const TOKENS = `/* InstaLanding design system · Bryo · bryo@${VERSION}
   Extracted from https://instalanding.ai/demos/bryo-ai-moss-cultivation.html
   Fonts (Google Fonts): Inter Tight 400-600 (everything), JetBrains Mono 400-500 (labels, readouts, buttons) */
:root {
  /* Color · core */
  --bo-ink: #10291A;
  --bo-ink2: #2C4434;
  --bo-mist: #E7EBE8;
  --bo-paper: #F6F7F4;
  --bo-white: #FFFFFF;

  /* Color · lime */
  --bo-lime: #C6F35C;
  --bo-lime2: #A9DD3A;
  --bo-lime-hi: #D4FA73;
  --bo-moss: #4F8A12;

  /* Color · text and lines */
  --bo-body: #4A5A4F;
  --bo-muted: #6A7A6F;
  --bo-line: #E0E5E0;
  --bo-line2: #D6DDD7;

  /* Color · forest */
  --bo-stage-bg: #DFE3E0;
  --bo-forest: #1B3122;
  --bo-stone: #555A52;
  --bo-night: #0B1D12;

  /* Type · families */
  --bo-font-sans: "Inter Tight", "Helvetica Neue", Arial, sans-serif;
  --bo-font-mono: "JetBrains Mono", ui-monospace, Menlo, monospace;

  /* Type · scale */
  --bo-display: clamp(44px, 6vw, 96px);
  --bo-vision: clamp(34px, 4.6vw, 70px);
  --bo-h2: clamp(34px, 3.9vw, 58px);
  --bo-price: 52px;
  --bo-figure: 46px;
  --bo-stat: 44px;
  --bo-account: clamp(20px, 1.9vw, 29px);
  --bo-claim: clamp(22px, 2vw, 30px);
  --bo-card: 25px;
  --bo-step: 22px;
  --bo-question: 19px;
  --bo-lead: 15px;
  --bo-small: 14px;
  --bo-mono-nav: 11.5px;
  --bo-mono: 11px;
  --bo-label: 10.5px;

  /* Shape · radii */
  --bo-r-tag: 3px;
  --bo-r-chip: 4px;
  --bo-r-btn: 6px;
  --bo-r-screen: 8px;
  --bo-r-glass: 10px;
  --bo-r-card: 12px;
  --bo-r-panel: 14px;
  --bo-r-sheet: 22px;
  --bo-round: 50%;

  /* Shape · borders */
  --bo-hairline: 1px;
  --bo-rule: 2px;
  --bo-stroke: 1.6;

  /* Depth · glass and shadow */
  --bo-glass-deep: blur(16px) saturate(1.2);
  --bo-glass: blur(14px);
  --bo-glass-chip: blur(8px);
  --bo-shadow-pod: 0 40px 80px rgba(16, 41, 26, 0.22);
  --bo-shadow-sheet: 0 -30px 60px rgba(16, 41, 26, 0.12);

  /* Motion · easing */
  --bo-ease: cubic-bezier(0.2, 0.8, 0.2, 1);

  /* Motion · durations */
  --bo-dur-tilt: 0.2s;
  --bo-dur-quick: 0.25s;
  --bo-dur: 0.3s;
  --bo-dur-fade: 0.4s;
  --bo-dur-open: 0.45s;
  --bo-dur-reveal: 0.6s;
  --bo-dur-rise: 1.1s;
  --bo-dur-zoom: 1.2s;

  /* Space · layout */
  --bo-pad: 34px;
  --bo-sec: 110px;
  --bo-gap: 14px;
  --bo-head-gap: 54px;
  --bo-stage: clamp(560px, 56vw, 900px);
}`;

/* ── 2. Normalisation ────────────────────────────────────────────────── */
// The page's custom properties take their system names (--sans -> --bo-font-sans)
const VARS = { sans: "font-sans", mono: "font-mono" };
const renameVars = (s) => s.replace(/(?<![\w-])--([a-z][\w-]*)/g, (m, n) => (n.startsWith("bo-") ? m : `--bo-${VARS[n] ?? n}`));
const HEX = {
  "#10291a": "ink", "#2c4434": "ink2", "#e7ebe8": "mist", "#f6f7f4": "paper", "#c6f35c": "lime", "#a9dd3a": "lime2", "#d4fa73": "lime-hi",
  "#4f8a12": "moss", "#4a5a4f": "body", "#6a7a6f": "muted", "#e0e5e0": "line", "#d6ddd7": "line2", "#dfe3e0": "stage-bg",
  "#1b3122": "forest", "#555a52": "stone", "#0b1d12": "night", "#fff": "white",
};
const esc = (v) => v.replace(/[().,]/g, "\\$&");
const fs_ = (v, tok) => [new RegExp(`font-size: ${esc(v)}(?=;| \\})`, "g"), `font-size: var(--bo-${tok})`];
const mono = (v, tok) => [new RegExp(`(font: \\d+ )${esc(v)}((?:/[\\d.]+)? var\\(--bo-font-mono\\))`, "g"), `$1var(--bo-${tok})$2`];
const rad = (v, tok) => [new RegExp(`border-radius: ${esc(v)}(?=;| \\})`, "g"), `border-radius: var(--bo-${tok})`];
const DURS = { "0.2s": "dur-tilt", "0.25s": "dur-quick", "0.3s": "dur", "0.4s": "dur-fade", "0.45s": "dur-open", "0.6s": "dur-reveal", "1.2s": "dur-zoom" };
const SWAPS = [
  fs_("clamp(44px, 6vw, 96px)", "display"), fs_("clamp(34px, 4.6vw, 70px)", "vision"), fs_("clamp(34px, 3.9vw, 58px)", "h2"),
  fs_("clamp(20px, 1.9vw, 29px)", "account"), fs_("clamp(22px, 2vw, 30px)", "claim"), fs_("52px", "price"), fs_("46px", "figure"),
  fs_("44px", "stat"), fs_("25px", "card"), fs_("22px", "step"), fs_("19px", "question"), fs_("15px", "lead"), fs_("14px", "small"),
  mono("11.5px", "mono-nav"), mono("11px", "mono"), mono("10.5px", "label"),
  rad("3px", "r-tag"), rad("4px", "r-chip"), rad("6px", "r-btn"), rad("8px", "r-screen"), rad("10px", "r-glass"), rad("12px", "r-card"),
  rad("14px", "r-panel"), rad("50%", "round"),
  [/border-radius: 22px 22px 0 0/g, "border-radius: var(--bo-r-sheet) var(--bo-r-sheet) 0 0"],
  [/border(-top|-bottom|-left)?: 1px solid/g, "border$1: var(--bo-hairline) solid"],
  [/border-left: 2px solid/g, "border-left: var(--bo-rule) solid"],
  [/stroke-width: 1\.6(?=;| \})/g, "stroke-width: var(--bo-stroke)"],
  [/backdrop-filter: blur\(16px\) saturate\(1\.2\)/g, "backdrop-filter: var(--bo-glass-deep)"],
  [/backdrop-filter: blur\(14px\)/g, "backdrop-filter: var(--bo-glass)"],
  [/backdrop-filter: blur\(8px\)/g, "backdrop-filter: var(--bo-glass-chip)"],
  [/box-shadow: 0 40px 80px rgba\(16, 41, 26, 0\.22\)/g, "box-shadow: var(--bo-shadow-pod)"],
  [/box-shadow: 0 -30px 60px rgba\(16, 41, 26, 0\.12\)/g, "box-shadow: var(--bo-shadow-sheet)"],
  [/(color|background|fill): white(?=;| \})/g, "$1: var(--bo-white)"],
  [/cubic-bezier\(0\.2, 0\.8, 0\.2, 1\)/g, "var(--bo-ease)"],
  [/rise 1\.1s/g, "rise var(--bo-dur-rise)"],
  [/(transition: )([^;}]+)/g, (m, head, list) => head + list.replace(/(?<![\w.-])(\d*\.?\d+s)(?![\w])/g, (d) => (DURS[d] ? `var(--bo-${DURS[d]})` : d))],
  [/padding: 110px 34px/g, "padding: var(--bo-sec) var(--bo-pad)"],
  [/gap: 14px; margin-top: 54px/g, "gap: var(--bo-gap); margin-top: var(--bo-head-gap)"],
];

/* ── 3. Component CSS: the page's one <style>, minus the scroll machinery ── */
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
    if (sel[i] === "(" || sel[i] === "[") depth++;
    else if (sel[i] === ")" || sel[i] === "]") depth--;
    else if (sel[i] === "," && depth === 0) { out.push(sel.slice(start, i).trim()); start = i + 1; }
  }
  out.push(sel.slice(start).trim());
  return out.filter(Boolean);
}
// Page-only parts: the document shell, the scroll story's height, its progress bar and the scroll reveals
const DROP = /^(:root|html|#story|\.prog|\.prog i|\.rv|\.rv\.in|\.step:nth-child\(\d\)|\.plan:nth-child\(\d\))$/;
// The ids the page styles become classes (the markup gets the same treatment in unhook)
const ID_CLASS = { L2: "l2", L3: "l3", L4: "l4", sol: "sol", how: "how", pricing: "pricing", grow: "grow", vDay: "vday" };
function scopeSelector(sel) {
  if (sel === "*") return ":where(.bo, .bo *)";
  if (sel === "body") return ".bo";
  return sel
    .replace(/^nav(?![\w-])/, ".nav")
    .replace(/\.camF img/, ".camF canvas")
    .replace(/#(L2|L3|L4|sol|how|pricing|grow|vDay)(?![\w-])/g, (m, id) => "." + ID_CLASS[id]);
}
// Inside the stage, a vw / vh was a share of the screen the stage filled: it becomes a share of the box.
// Fluid type (clamp) stays on the viewport, as on the page.
const boxUnits = (body) => body.split(";").map((d) => (/clamp\(|font/.test(d) ? d : d.replace(/(-?\d*\.?\d+)v[wh](?![\w])/g, "$1%"))).join(";");
function keep(css) {
  return splitRules(css).map((rule) => {
    const at = rule.indexOf("{");
    const prelude = rule.slice(0, at).trim();
    const body = rule.slice(at + 1, -1);
    if (prelude.startsWith("@media") || prelude.startsWith("@supports")) {
      const inner = keep(body);
      return inner ? `${prelude} {\n${inner}\n}` : "";
    }
    if (prelude.startsWith("@keyframes")) return rule;
    const parts = splitSelectors(prelude).filter((s) => !DROP.test(s)).map(scopeSelector);
    return parts.length ? `${parts.join(",\n")} {${boxUnits(body)}}` : "";
  }).filter(Boolean).join("\n");
}
const pageCssStill = pageCss
  .replace(/\/\*[\s\S]*?\*\//g, "")
  // the sticky 100vh stage becomes a box of its own height; the fixed nav sits in the flow
  .replace(/(\.stage \{[^}]*?)position: sticky;\s*top: 0;\s*height: 100vh;/, "$1position: relative;\n        height: var(--stage);")
  .replace(/(\n\s*nav \{[^}]*?)position: fixed;/, "$1position: relative;")
  // the use-case sheet tucked 30vh under the scroll story; there is no story above it here
  .replace(/margin-top: -30vh;\s*/, "");
const base = renameVars(keep(pageCssStill));
if (!base.includes("height: var(--bo-stage)") || !base.includes("position: relative;\n        z-index: 50")) throw new Error("stage or nav rule moved");

/* ── 4. Markup ───────────────────────────────────────────────────────── */
// Anchors become "#", ids the CSS styles become classes, every other id goes (the
// script finds things by data-bo-* hooks), and the page's scroll hooks are dropped
const HOOKS = "section|x|y|d|name|value";
const unhook = (html) => html
  .replace(new RegExp(` data-(${HOOKS})(="[^"]*")?(?=[\\s>/])`, "g"), "")
  .replace(/ href="#[^"]*"/g, ' href="#"')
  .replace(/ onsubmit="[^"]*"/g, "")
  // the mark's frond is lime: as a style it becomes the token, so the playground recolours it
  .replace(/ fill="#c6f35c"/g, ' style="fill:#c6f35c"')
  .replace(/<([a-z0-9]+)([^>]*?) id="([^"]+)"([^>]*)>/gi, (m, tag, a, id, b) => {
    let attrs = a + b;
    const cls = ID_CLASS[id];
    if (cls) attrs = / class="/.test(attrs) ? attrs.replace(/ class="([^"]*)"/, ` class="$1 ${cls}"`) : ` class="${cls}"${attrs}`;
    return `<${tag}${attrs}>`;
  });
const piece = (html, marker) => sliceEl(html, marker).html;
const asDiv = (html) => html.replace(/^<section/, "<div").replace(/<\/section>$/, "</div>");
const tidy = (html) => html.replace(/\n {6,}/g, "\n");

const C = [];
const add = (id, label, note, markup, opts = {}) => C.push({ id, label, note, raw: tidy(unhook(markup)), ...opts });

const NAV = el('<nav data-section="nav"').replace("<nav ", '<nav class="nav" ');
const STORY = el('<section id="story"');
const SOL = el('<section id="sol"');
const HOW = el('<section id="how"');
const POD = el('<section id="pod"');
const PRICING = el('<section id="pricing"');
const FAQ = el('<section id="faq"');
const CTA = el('<section id="start"');
const FOOT = el('<footer class="foot"');

add("nav", "Header", "A transparent three-column bar in ink: the hexagon mark with a lime frond and the wordmark in Inter Tight 600, four mono capital links with small chevrons that turn lime on hover, and a START GROWING link whose lime square nudges right. Under 820px the links fold away and the call to action keeps the right column.",
  NAV);

const chip = piece(STORY, '<span class="chip">');
add("buttons", "Buttons, chips & tags", "Buttons are 46px mono capitals on a 6px radius: lime with ink text (lifting 2px and brightening on hover) or a ghost with an ink hairline that fills ink. Chips are small lime tags on a 3px radius, set in mono capitals with wide tracking, and head every section; the field tag carries a ✕ like a plot marker. The round lime arrow turns a quarter on card hover.",
  `<div class="demo-pad">
<div class="demo-row">${piece(CTA, '<button class="btn"').replace('type="submit"', 'type="button"')}${piece(PRICING, '<a class="btn ghost"')}${piece(NAV, '<a class="talk"')}</div>
<div class="demo-row">${chip}<span class="chip">Live colony</span>${piece(STORY, '<span class="fieldtag">')}<span class="circle">→</span></div>
</div>`);

add("type", "Headings & spec rows", "Headings are Inter Tight 500 with tight tracking (-0.04em) and a line-height of 1, always under a lime chip. Body copy is a calm green-grey at 15px. Data reads as spec rows: a mono capital label on the left, a 500-weight value on the right, ruled by hairlines.",
  `<div class="demo-pad">
${piece(SOL, '<div class="sol-head">')}
<div class="demo-gap"></div>
${piece(POD, '<ul class="spec">')}
</div>`);

// The opening frame: the scene at camera position 0, the fern cut-out over the headline, two rocks, the HUD
const stage = (t, inner, cls = "") => `<div class="stage${cls}" data-bo-stage>
<div class="cam"><canvas data-bo-scene="${t}" aria-hidden="true"></canvas><div class="mist"></div></div>
${inner}
</div>`;
const fern = piece(STORY, '<div class="cam camF"').replace(/<img id="fernImg" alt="" \/>/, '<canvas data-bo-fern aria-hidden="true"></canvas>');
const rocks = piece(STORY, '<div class="rock rk1"') + "\n" + piece(STORY, '<div class="rock rk3"');
add("hero", "Floating-island hero", "The opening frame, painted in code: a misty sage valley of far ridges, conifers and a lit flux tower, a moss-capped floating island crowned by a fern, and smaller islands and rocks that bob. A lime chip and a huge Inter Tight 500 headline sit just above the fern, whose upper fronds overlap the type. A white HUD (crosshair, LIVE COLONY chip, mono readout in a corner-bracketed frame), a caption with a lime rule and a scroll hint complete the frame.",
  stage(0, `${NAV.replace('<nav class="nav"', '<nav class="nav nav-over"')}
${piece(STORY, '<div class="layer" id="L0"')}
${fern}
${rocks}
${piece(STORY, '<div class="layer" id="L1"')}`), { js: true });

add("vision", "Vision headline", "Deeper in: the camera has moved into the valley and a white headline sets word by word over the forest, with a soft green text shadow so it reads on mist and trees alike, under a lime chip and over a short lead.",
  stage(0.23, piece(STORY, '<div class="layer" id="L2"')), { js: true });

// The account's words, split into spans at build time as the page's script does at boot
const ACCT = /acctText =\s*"([^"]+)"/.exec(page)?.[1];
if (!ACCT) throw new Error("account text not found");
const ACCOUNT = piece(STORY, '<div class="layer" id="L3"')
  .replace('<p class="acct" id="acct"></p>', `<p class="acct">${ACCT.split(/(\s+)/).map((w) => (w.trim() ? `<span>${w}</span>` : w)).join("")}</p>`)
  .replace(/<div class="hotspot"/g, '<div class="hotspot" tabindex="0" role="button" aria-pressed="false"');
add("survey", "Fog account & hotspots", "A bank of drifting fog rolls in from the left (three noise layers blurred and masked into a cloud) behind an account set at 29px in ink with a white glow. Lime plus-dots that ping mark live readings across the scene; each opens a frosted mono label and reveals its value in moss green on hover or click.",
  stage(0.88, `${piece(STORY, '<div class="fog" id="fog"')}
${ACCOUNT}`), { js: true });

// The field card in the state the story ends on: the figure counted to 86 and the sparkline drawn
const FIELD = piece(STORY, '<div class="layer" id="L4"')
  .replace('<span id="carbonNum">0</span>', "<span>86</span>")
  .replace(' stroke-dasharray="260" stroke-dashoffset="260"', ' stroke-dasharray="260" stroke-dashoffset="0"')
  .replace(/<div class="feat">/g, '<div class="feat" tabindex="0" role="button" aria-pressed="false">');
add("field", "Field card & feature list", "At the forest floor: a claim headed by a lime field tag, a dark smoked-glass card (blur and saturate) with a big coverage figure, a lime gain tag and a lime sparkline with white points, and a frosted list of numbered features in mono capitals that slide right and turn moss green on hover or selection.",
  stage(1, FIELD), { js: true });

// The stats in their counted state; the component script counts them up again when they come on screen
const fmt = (n, d, f) => (f === "comma" ? Math.round(n).toLocaleString("en-US") : n.toFixed(d));
const USECASES = asDiv(SOL).replace(/<strong data-count="([\d.]+)"((?: data-[a-z]+="[^"]*")*)>0<\/strong>/g, (m, n, rest) => {
  const d = +(/data-decimals="(\d+)"/.exec(rest)?.[1] ?? 0), f = /data-format="([^"]+)"/.exec(rest)?.[1];
  return `<strong data-count="${n}"${rest}>${fmt(+n, d, f)}</strong>`;
});
add("usecases", "Use-case cards & stats", "A white sheet with a 22px top radius: a head pairing a chip and headline with a short lead, three tall cards of aerial art painted in code (moss forest with a creek, a patchwork of fields along a road) under dark gradients, a [bracketed] mono tag and a lime arrow; on hover the art slowly zooms, the card tilts toward the pointer and its blurb slides open. Four big figures on hairlines count up when seen.",
  USECASES, { js: true });

add("steps", "Step cards", "On paper: four white cards with a hairline border and a 12px radius, each with a mono NN / VERB label, a 48px line icon drawn in ink at 1.6 stroke with lime-filled nodes, a 22px title and a short body.",
  asDiv(HOW).replace(/ rv"/g, '"').replace(/ class="sec-head rv"/, ' class="sec-head"'));

const PODM = asDiv(POD)
  .replace(/ rv"/g, '"')
  .replace('<span id="vDay">Day 0</span>', '<span class="vday" data-bo-v="day">Day 0</span>')
  .replace(/<canvas id="grow" /, '<canvas class="grow" data-bo-grow ')
  .replace('<strong id="vCov">', '<strong data-bo-v="cov">').replace('<strong id="vHum">', '<strong data-bo-v="hum">').replace('<strong id="vMist">', '<strong data-bo-v="mist">');
add("pod", "Pod & live moss simulation", "The instrument: copy and mono spec rows beside a dark ink panel with a 14px radius and a deep green shadow, holding a live simulation of moss colonies spreading over stone. A lime scan line sweeps down, dashed lime boxes track each colony with a COLONY 01 · 75% tag, and mono readouts (day, coverage, humidity, next mist) update as it grows. It loops every 12 seconds while on screen and holds one frame under reduced motion.",
  PODM, { js: true });

add("pricing", "Plans", "Three plans on hairline cards with a 12px radius: a mono name, a 52px price with a mono unit, a line of copy, a list with lime dots between hairlines and a button. The featured plan is solid ink with a lime badge and a lime button; the others take ghost buttons.",
  asDiv(PRICING).replace(/ rv"/g, '"').replace(/ class="sec-head rv"/, ' class="sec-head"'));

add("faq", "FAQ", "On paper: a chip and headline beside native details rows between hairlines; each question in Inter Tight 500 ends in a round lime plus that turns into a cross when open.",
  asDiv(FAQ).replace(/ rv"/g, '"').replace(/ class="(sec-head|qs) rv"/g, ' class="$1"'));

add("cta", "Waitlist CTA", "A dark ink band with a chip, a two-line headline and an email field on a 6px radius whose border turns lime on focus, beside a lime button. A blurred moss blob, masked through fractal noise, glows in from the bottom right. A valid address swaps the form for a lime mono thank-you; nothing is sent.",
  asDiv(CTA).replace(' class="cta-in rv"', ' class="cta-in"').replace('<form class="cta-form"', '<form class="cta-form" data-bo-waitlist'), { js: true });

add("footer", "Footer", "Deep night green: the mark and a one-line promise beside three link columns under mono capital heads (links turn lime), then a hairline and a mono base row.",
  FOOT);

/* ── 5. Prefixing ────────────────────────────────────────────────────── */
// A host that sets a face on heading tags (0,0,1) would beat inheritance: match it, and every class (0,1,0) stays above it.
const EXTRA = `
h1, h2, h3, h4, h5, h6 { font-family: inherit; }
button, input { font-family: inherit; }
.stage > .nav-over { position: absolute; }
.cam { transform: translate3d(0, 5.357%, 0) scale(1.02); }
.camF { visibility: visible; }
.fog { visibility: visible; opacity: 1; }
.l2, .l3, .l4 { overflow: hidden; }
.demo-pad { padding: clamp(28px, 4vw, 56px) clamp(16px, 4vw, 56px); background: var(--bo-paper); }
.demo-row { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 22px; }
.demo-row + .demo-row { margin-top: 24px; }
.demo-gap { height: 36px; }
@media (max-width: 820px) {
.demo-pad .sol-head { gap: 20px; }
/* on a phone the stage was a full portrait screen: keep it tall enough that the HUD, caption and hotspots don't collide */
.stage { min-height: 720px; }
}`;
const CLASSES = new Set();
const allCss = base + EXTRA;
for (const [, sel] of allCss.replace(/url\([^)]*\)/g, "").matchAll(/([^{};]+)\{/g)) {
  if (sel.trim().startsWith("@")) continue;
  for (const m of sel.replace(/\[[^\]]*\]/g, "").matchAll(/\.([a-zA-Z][\w-]*)/g)) if (m[1] !== "bo" && !m[1].startsWith("bo-")) CLASSES.add(m[1]);
}
for (const c of C) for (const m of c.raw.matchAll(/ class="([^"]*)"/g)) for (const n of m[1].split(/\s+/)) if (n && !n.startsWith("bo-")) CLASSES.add(n);
// Set by the component script, not present in the markup
["on", "sent"].forEach((c) => CLASSES.add(c));
const KEYFRAMES = ["drift", "fogA", "fogB", "rise", "ping", "bob"];
const ATTRS = ["art", "count", "decimals", "format", "rock"];
const { tokenize, prefixCss, prefixMarkup: prefixRaw } = normalizer({ prefix: "bo", hex: HEX, swaps: SWAPS, classes: [...CLASSES], keyframes: KEYFRAMES, attrs: ATTRS });
const prefixMarkup = (html) => prefixRaw(html.replace(/ style="([^"]*)"/g, (_, css) => ` style="${renameVars(css)}"`));
for (const c of C) { c.markup = prefixMarkup(c.raw); delete c.raw; }

// Every selector sits under the root: .bo itself, or :where(.bo) in front
const ROOTED = /(^|[\s,(>+~])\.bo(?![\w-])/;
function rootEvery(css) {
  return splitRules(css).map((rule) => {
    const at = rule.indexOf("{");
    const prelude = rule.slice(0, at).trim();
    const body = rule.slice(at + 1, -1);
    if (prelude.startsWith("@media") || prelude.startsWith("@supports")) return `${prelude} {\n${rootEvery(body)}\n}`;
    if (prelude.startsWith("@keyframes")) return rule;
    return `${splitSelectors(prelude).map((s) => (ROOTED.test(s) ? s : `:where(.bo) ${s}`)).join(",\n")} {${body}}`;
  }).join("\n");
}
const componentCss = rootEvery(prefixCss(tokenize(base + "\n" + EXTRA))).replace(/\n{3,}/g, "\n\n").trim();

/* ── 6. Component script ─────────────────────────────────────────────── */
// The art engine is the page's own code, sliced verbatim: the valley layers, the island
// shader, the fern, renderScene(), the rocks and the use-case card art
const A0 = page.indexOf("/* =====================================================================\n           PROCEDURAL ART");
const A1 = page.indexOf("/* =====================================================================\n           ORIGINAL PAGE LOGIC");
if (A0 < 0 || A1 < 0) throw new Error("art engine not found");
const ENGINE = page.slice(A0, A1).trim().replace(/^ {8}/gm, "");
// The moss simulation is the page's second script, from its canvas on; it reads the readouts
// next to its own canvas and the lime and ink tokens instead of fixed ids and colours
const G0 = page.indexOf('const g = cv.getContext("2d"), W = 300');
const G1 = page.indexOf("requestAnimationFrame(draw);\n      })();");
if (G0 < 0 || G1 < 0) throw new Error("moss simulation not found");
const swapOnce = (s, a, b) => { if (!s.includes(a)) throw new Error("simulation changed: " + a.slice(0, 60)); return s.replace(a, b); };
let GROW = page.slice(G0, G1).trim().replace(/^ {8}/gm, "");
GROW = swapOnce(GROW, 'const vDay = document.getElementById("vDay"), vCov = document.getElementById("vCov"), vHum = document.getElementById("vHum"), vMist = document.getElementById("vMist");',
  'const box = cv.closest(".bo-pod-viz") || cv.parentNode, v = (n) => box.querySelector(\'[data-bo-v="\' + n + \'"]\') || {}, vDay = v("day"), vCov = v("cov"), vHum = v("hum"), vMist = v("mist");');
GROW = swapOnce(GROW, "if (!still) requestAnimationFrame(draw);", "if (!cv.isConnected) return;\n  if (!still) requestAnimationFrame(draw);");
GROW = swapOnce(GROW, "if (REDUCE) still = true;", 'if (REDUCE) still = true;\n  const LIME = tone(cv, "--bo-lime", "198,243,92"), INK = "rgb(" + tone(cv, "--bo-ink", "16,41,26") + ")";');
GROW = GROW.replace(/"rgba\(198,243,92,([^"]+)\)"/g, '"rgba(" + LIME + ",$1)"').replace(/"#c6f35c"/g, '"rgb(" + LIME + ")"').replace(/"#10291a"/g, "INK");
if (/198,243,92,|#c6f35c|#10291a/.test(GROW)) throw new Error("a literal lime or ink is left in the simulation");
const indent = (s, n) => s.split("\n").map((l) => (l ? " ".repeat(n) + l : l)).join("\n");

const JS = `(function () {
  'use strict';
  /* Bryo components, no libraries. Part 1 is the page's procedural art engine,
     built once on first use (a second or so of per-pixel shading): every
     canvas[data-bo-scene="t"] gets the scene at camera position t (0 = the
     opening frame, 1 = the forest floor), canvas[data-bo-fern] the fern cut-out
     that overlaps the hero headline, img[data-bo-rock] a floating rock and
     .bo-card-bg[data-bo-art] its aerial art. Part 2 is the page's moss
     simulation on canvas[data-bo-grow]. Part 3 runs the hotspots, feature
     rows, card tilt, counting stats and the waitlist form. Markup added later
     is picked up automatically. */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function each(scope, sel, fn) { [].forEach.call(scope.querySelectorAll(sel), fn); }
  function seen(el, fn, margin) {
    if (!window.IntersectionObserver) { fn(true); return; }
    new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }, { rootMargin: margin || '0px' }).observe(el);
  }
  // a hex token as "r,g,b" for the canvas, so the playground recolours what is drawn
  function tone(el, name, fallback) {
    var v = getComputedStyle(el).getPropertyValue(name).trim();
    var m = /^#([0-9a-f]{6})$/i.exec(v);
    if (!m) return fallback;
    var n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(',');
  }

  /* ── Part 1: the art engine (the page's code) ── */
  var ENGINE = null;
  function engine() {
    if (ENGINE) return ENGINE;
    ENGINE = (function () {
      const clamp = (v) => Math.max(0, Math.min(1, v));
${indent(ENGINE, 6)}
      return { FW: FW, FH: FH, FERN: FERN, mk: mk, lin: lin, renderScene: renderScene, rockArt: rockArt, forestArt: forestArt, fieldsArt: fieldsArt };
    })();
    return ENGINE;
  }
  var ROCKS = { 1: [520, 590, 3, false], 3: [530, 540, 9, true] }, rockSrc = {}, artSrc = null;

  // The page's layoutHero(), measured on the stage instead of the window: the headline is
  // sized to the frame and set so the fern's upper fronds overlap its last line
  function layoutHero(stage) {
    var hero = stage.querySelector('.bo-hero-copy');
    if (!hero) return;
    var line = hero.querySelector('h1'), W = stage.clientWidth, H = stage.clientHeight;
    if (W < 821) { hero.style.top = ''; line.style.fontSize = ''; return; }
    var bw = W * 1.06, bh = H * 1.12, k = Math.max(bw / 1600, bh / 900),
      fernTop = -0.09 * H + (bh - 900 * k) / 2 + 245 * k + 0.06 * H;
    var fs = Math.min(104, 72 * k);
    line.style.fontSize = fs + 'px';
    if (line.scrollWidth > W * 0.86) { fs *= (W * 0.86) / line.scrollWidth; line.style.fontSize = fs + 'px'; }
    requestAnimationFrame(function () { hero.style.top = fernTop + 0.5 * fs - hero.offsetHeight + 'px'; });
  }
  function paintStage(stage) {
    var E = engine(), d = Math.min(window.devicePixelRatio || 1, 1.5);
    each(stage, 'canvas[data-bo-scene], canvas[data-bo-fern]', function (cv) {
      var w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      var cw = Math.round(w * d), ch = Math.round(h * d);
      if (cv.width === cw && cv.height === ch && cv._boPainted) return;
      cv.width = cw; cv.height = ch; cv._boPainted = true;
      var g = cv.getContext('2d');
      if (cv.hasAttribute('data-bo-scene')) { E.renderScene(g, +cv.getAttribute('data-bo-scene') || 0, cw, ch); return; }
      // the fern alone at the opening frame, faded out below its crown as on the page
      E.renderScene(g, 0, cw, ch, E.FERN);
      var k = Math.max(cw / E.FW, ch / E.FH), oy = (ch - E.FH * k) / 2;
      g.globalCompositeOperation = 'destination-in';
      g.fillStyle = E.lin(g, 0, oy + 430 * k, 0, oy + 510 * k, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(0, 0, cw, ch);
      g.globalCompositeOperation = 'source-over';
    });
    each(stage, 'img[data-bo-rock]', function (img) {
      var n = img.getAttribute('data-bo-rock'), a = ROCKS[n];
      if (!a || img.getAttribute('src')) return;
      img.src = rockSrc[n] || (rockSrc[n] = E.rockArt(a[0], a[1], a[2], a[3]));
    });
    layoutHero(stage);
  }
  function paintCards(scope) {
    var E = engine();
    if (!artSrc) artSrc = { forest: E.forestArt(1400, 1000, 5), fields: E.fieldsArt(1400, 1000, 8) };
    each(scope, '.bo-card-bg[data-bo-art]', function (el) {
      var src = artSrc[el.getAttribute('data-bo-art')];
      if (src && !el.style.backgroundImage) el.style.backgroundImage = 'url("' + src + '")';
    });
  }
  var ro = window.ResizeObserver ? new ResizeObserver(function (es) {
    es.forEach(function (e) {
      var st = e.target;
      clearTimeout(st._boT);
      st._boT = setTimeout(function () { if (st._boSeen) paintStage(st); }, 120);
    });
  }) : null;

  /* ── Part 2: the moss simulation (the page's code) ── */
  function grow(cv) {
${indent(GROW, 4)}
    requestAnimationFrame(draw);
  }

  /* ── Part 3: interaction ── */
  function count(stats) {
    var els = stats.querySelectorAll('strong[data-bo-count]'), start = null;
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    function tick(now) {
      if (start === null) start = now;
      var t = reduce ? 1 : ease(Math.min(1, (now - start) / 1600));
      [].forEach.call(els, function (el) {
        var n = Number(el.getAttribute('data-bo-count')), v = n * t, dd = Number(el.getAttribute('data-bo-decimals') || 0);
        el.textContent = el.getAttribute('data-bo-format') === 'comma' ? Math.round(v).toLocaleString('en-US') : v.toFixed(dd);
      });
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function init(scope) {
    each(scope, '[data-bo-stage]', function (st) {
      if (st._bo) return; st._bo = true;
      seen(st, function (on) {
        if (!on || st._boSeen) return;
        st._boSeen = true;
        // after a frame, so the page paints before the engine's one-off build
        setTimeout(function () { paintStage(st); if (ro) ro.observe(st); }, 30);
      }, '300px');
    });
    each(scope, '.bo-cards', function (el) {
      if (el._bo) return; el._bo = true;
      seen(el, function (on) { if (on && !el._boSeen) { el._boSeen = true; setTimeout(function () { paintCards(el); }, 30); } }, '300px');
    });
    each(scope, 'canvas[data-bo-grow]', function (cv) { if (cv._bo) return; cv._bo = true; grow(cv); });
    each(scope, '.bo-stats', function (el) {
      if (el._bo) return; el._bo = true;
      seen(el, function (on) { if (on && !el._boSeen) { el._boSeen = true; count(el); } });
    });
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

  /* Hotspots and feature rows: one open at a time within their group, by click, Enter or Space */
  function toggle(el) {
    var group = el.closest('.bo-layer, .bo-feats') || el.parentNode, on = !el.classList.contains('bo-on');
    each(group, el.classList.contains('bo-hotspot') ? '.bo-hotspot' : '.bo-feat', function (x) {
      x.classList.toggle('bo-on', x === el && on);
      x.setAttribute('aria-pressed', String(x === el && on));
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest || !t.closest('.bo')) return;
    var tg = t.closest('.bo-hotspot, .bo-feat');
    if (tg) { toggle(tg); return; }
    var a = t.closest('a[href="#"]');
    if (a) e.preventDefault();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var tg = e.target.closest && e.target.closest('.bo .bo-hotspot, .bo .bo-feat');
    if (!tg) return;
    e.preventDefault();
    toggle(tg);
  });

  /* Use-case cards lean toward the pointer */
  document.addEventListener('pointermove', function (e) {
    var card = e.target.closest && e.target.closest('.bo .bo-sol-card');
    if (!card || reduce) return;
    var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = 'perspective(1000px) rotateY(' + x * 6 + 'deg) rotateX(' + -y * 6 + 'deg)';
    card._boTilt = true;
  }, { passive: true });
  document.addEventListener('pointerout', function (e) {
    var card = e.target.closest && e.target.closest('.bo .bo-sol-card');
    if (card && card._boTilt && !card.contains(e.relatedTarget)) { card.style.transform = ''; card._boTilt = false; }
  });

  /* Waitlist: a valid address swaps the form for the thank-you line; nothing is sent */
  document.addEventListener('submit', function (e) {
    var form = e.target.closest && e.target.closest('[data-bo-waitlist]');
    if (!form) return;
    e.preventDefault();
    form.classList.add('bo-sent');
  });
})();`;

/* ── 7. The specimen page ────────────────────────────────────────────── */
const logo = prefixMarkup(unhook(piece(NAV, '<a class="brand"')));
const CHROME = `
body{margin:0;background:var(--bo-mist)}
.sp-top{position:relative;overflow:hidden;padding:22px clamp(16px,4vw,56px) 84px;color:var(--bo-ink);background:radial-gradient(40% 50% at 12% 90%,rgba(255,255,255,.7),transparent 70%),radial-gradient(45% 55% at 88% 10%,rgba(255,255,255,.55),transparent 70%),linear-gradient(180deg,#eef1ee,var(--bo-mist) 60%,#dde3dc)}
.sp-top::after{content:"";position:absolute;right:-16%;bottom:-66%;width:min(620px,70vw);aspect-ratio:1;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 40% 35%,var(--bo-lime2) 0,#5f8a2a 22%,#2d4a1c 48%,rgba(16,41,26,0) 70%);filter:blur(2px);opacity:.55;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.045' numOctaves='4' seed='3'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.2 -1.3'/%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23n)'/%3E%3C/svg%3E") center/cover;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.045' numOctaves='4' seed='3'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.2 -1.3'/%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23n)'/%3E%3C/svg%3E") center/cover}
.sp-meta{position:relative;z-index:1;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px 24px;padding-bottom:16px;border-bottom:1px solid rgba(16,41,26,.14)}
.sp-meta>span{font:400 var(--bo-mono-nav) var(--bo-font-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--bo-ink2)}
.sp-hero{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:32px 56px;align-items:end;margin-top:clamp(44px,7vw,104px)}
.sp-chip{display:inline-flex;align-items:center;height:22px;padding:0 9px;background:var(--bo-lime);color:var(--bo-ink);border-radius:var(--bo-r-tag);font:500 var(--bo-label) var(--bo-font-mono);letter-spacing:.16em;text-transform:uppercase}
.sp-hero h1{margin:18px 0 0;font-family:var(--bo-font-sans);font-size:clamp(48px,7.2vw,112px);font-weight:500;line-height:.92;letter-spacing:-.045em;color:var(--bo-ink)}
.sp-hero p{margin:0;max-width:46ch;font-size:var(--bo-lead);line-height:1.55;color:var(--bo-body)}
.sp-cap{margin-top:22px;padding-left:16px;border-left:var(--bo-rule) solid var(--bo-lime);font:400 var(--bo-mono-nav)/1.75 var(--bo-font-mono);letter-spacing:.13em;text-transform:uppercase;color:var(--bo-ink2)}
.sp-swatches{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-top:26px}
.sp-swatches i{display:block;height:52px;border-radius:var(--bo-r-card);box-shadow:inset 0 0 0 1px rgba(16,41,26,.12)}
.sp-main{padding:0 clamp(16px,4vw,56px) 120px}
.sp-sec{padding:72px 0 0;scroll-margin-top:12px}
.sp-head{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:8px 40px;align-items:end;margin-bottom:20px}
.sp-head h2{margin:10px 0 0;font-family:var(--bo-font-sans);font-size:clamp(28px,2.8vw,40px);font-weight:500;line-height:1;letter-spacing:-.04em;color:var(--bo-ink)}
.sp-label{display:inline-flex;align-items:center;gap:8px;margin:0;font:400 var(--bo-label) var(--bo-font-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--bo-muted)}
.sp-label::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--bo-lime2)}
.sp-note{margin:0;max-width:680px;font-size:15px;line-height:1.55;color:var(--bo-body)}
.sp-demo{--bo-sec:clamp(56px,6vw,96px);--bo-stage:clamp(520px,50vw,820px);position:relative;border-radius:var(--bo-r-panel);overflow:clip;background:var(--bo-white);box-shadow:0 0 0 1px var(--bo-line)}
@media (max-width:900px){.sp-hero,.sp-head{grid-template-columns:minmax(0,1fr)}.sp-swatches{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;
const HEROHTML = `
<header class="sp-top">
<div class="sp-meta">${logo}<span>Design system · bryo@${VERSION} · ${C.length} components</span></div>
<div class="sp-hero">
<div><span class="sp-chip">Design system</span><h1>Grown slowly, tended by machine.</h1></div>
<div>
<p>A misty nature language for living, patient technology: sage mist and paper, deep forest ink, one lime that grows like new moss, Inter Tight set tight with JetBrains Mono readouts, a valley and a floating moss island painted in code, and a live instrument where lime detection boxes track colonies across stone. Extracted from the Bryo AI Moss Cultivation page.</p>
<div class="sp-cap">Vision models, micro-misting,<br>and infinite patience.</div>
<div class="sp-swatches" aria-label="Core colours">
<i title="--bo-mist" style="background:var(--bo-mist)"></i><i title="--bo-paper" style="background:var(--bo-paper)"></i><i title="--bo-lime" style="background:var(--bo-lime)"></i><i title="--bo-lime2" style="background:var(--bo-lime2)"></i><i title="--bo-forest" style="background:var(--bo-forest)"></i><i title="--bo-ink" style="background:var(--bo-ink)"></i>
</div>
</div>
</div>
</header>`;
const specimen = renderSpecimen({
  name: "Bryo",
  slug: "bryo",
  version: VERSION,
  prefix: "bo",
  rootClass: "bo",
  labelClass: "sp-label",
  script: "scripts/systems/bryo.mjs",
  source: SOURCE,
  metaDescription: "The Bryo design system: tokens and working components extracted from the Bryo AI Moss Cultivation page.",
  defs: '<svg id="bo-defs" width="0" height="0" style="position:absolute" aria-hidden="true"></svg>',
  defsNote: "empty: the mark and step icons are inline SVG, and every picture is a canvas painted by the component script",
  jsNote: "the page's art engine (scene stills, fern, rocks, card art) and moss simulation, then hotspots, feature rows, card tilt, counting stats and the waitlist form",
  fonts: FONTS,
  tokens: TOKENS,
  componentsCss: componentCss,
  chromeCss: CHROME,
  heroHtml: HEROHTML,
  components: C,
  js: JS,
});

/* ── 8. Write ────────────────────────────────────────────────────────── */
writeSystem({ slug: "bryo", prefix: "bo", rootClass: "bo", version: VERSION, tokens: TOKENS, componentsCss: componentCss, specimen, components: C,
  checkClasses: ["btn", "ghost", "chip", "stage", "cam", "layer", "hotspot", "feat", "carbon", "sol-card", "step", "plan", "pod-viz", "qs", "cta", "foot", "brand"] });
