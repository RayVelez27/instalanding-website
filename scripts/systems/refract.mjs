// Extracts the Refract design system from the Craft Studio WebGL landing page.
//
//   node scripts/systems/refract.mjs
//
// Reads public/demos/craft-studio.html (the craft-studio-webgl-landing-page
// template, whose brand is Refract AI; never edits it) and writes
// public/systems/refract/ (specimen.html, tokens.css, refract.css) through the
// shared pipeline in lib.mjs. The page keeps one <style> and loads three.js
// from a CDN for its glass torus knot; the system drops three.js. The knot is
// redrawn on a plain 2D canvas from the page's own numbers: the same (2,3)
// torus knot of radius 1 and tube .3, the same rotation speeds, pointer lean
// and scroll swell, the same headline layout (fit to 92% of the width) and
// the same lens-band word fit and drift. The tube is a depth-sorted chain of
// discs, each a small magnifying lens over the type with a three-channel
// dispersion fringe, in place of the page's transmission shader. The page's
// one fixed scene canvas and its fixed lens layer become one canvas per hero
// and per band, sized to the element. Its document shell (html, main, the
// fixed nav and meta, the 5% grain over the body, the .reveal fades) goes;
// the word-by-word statement, count-ups, clock, billing toggle, live case
// covers and both forms stay in the component script, with no libraries.
import { readPage, sliceEl, normalizer, renderSpecimen, writeSystem } from "./lib.mjs";

const SOURCE = "public/demos/craft-studio.html";
const { page, el, css: pageCss } = readPage(SOURCE);
const VERSION = "1.0.0";
const NAME = "Refract", SLUG = "refract", P = "rf";
const FONTS_HREF = "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;900&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap";
if (!page.includes(FONTS_HREF)) throw new Error("font link changed on the page");
const FONTS = `<link href="${FONTS_HREF}" rel="stylesheet">`;

/* ── 1. Tokens ─────────────────────────────────────────────────────────
   Every value comes from the page's two :root blocks and its rules. One
   declaration per line; the group comments are what the SYSTEMS board lays
   its panels out by. */
const TOKENS = `/* InstaLanding design system · ${NAME} · ${SLUG}@${VERSION}
   Extracted from https://instalanding.ai/demos/craft-studio.html
   Fonts (Google Fonts): Inter Tight 400-900 (display and text), Instrument Serif italic (one accent word),
   JetBrains Mono 400-500 (labels, metadata, figures) */
:root {
  /* Color · core */
  --rf-bg: #E8E9EC;
  --rf-paper: #F3F4F6;
  --rf-foot: #F6F7F9;
  --rf-ink: #0D0F14;
  --rf-ink-hover: #262A33;
  --rf-white: #FFFFFF;

  /* Color · mixed from ink (kept out of core: the board's palette panel reads the first all-hex group) */
  --rf-mute: color-mix(in srgb, var(--rf-ink) 56%, transparent);
  --rf-line: color-mix(in srgb, var(--rf-ink) 14%, transparent);
  --rf-surface: rgba(255, 255, 255, 0.62);

  /* Color · prism */
  --rf-prism-red: #FF3B3B;
  --rf-prism-amber: #FFB000;
  --rf-prism-green: #2FD27A;
  --rf-prism-blue: #1E90FF;
  --rf-prism-violet: #A24BFF;
  --rf-prism: linear-gradient(90deg, var(--rf-prism-red), var(--rf-prism-amber), var(--rf-prism-green), var(--rf-prism-blue), var(--rf-prism-violet));

  /* Color · signals */
  --rf-ok: #127A45;
  --rf-mint: #8FE0A8;
  --rf-cite: #1667C2;
  --rf-error: #D12B2B;
  --rf-risk: #C22A2A;
  --rf-caution: #8A5A00;

  /* Color · code and chrome */
  --rf-code-top: #10131A;
  --rf-code-bottom: #0B0D12;
  --rf-code-text: #C9CCD4;
  --rf-code-key: #7FB4FF;
  --rf-code-comment: #6B7080;
  --rf-code-dot: #2A2E38;
  --rf-window-dot: #D3D6DC;
  --rf-idle: #C4C7CF;

  /* Color · case scenes */
  --rf-night: #1D2230;
  --rf-halo-1: #F1F5F8;
  --rf-halo-2: #DFE7EE;
  --rf-lumen-1: #E9EBEF;
  --rf-lumen-2: #D9DCE3;

  /* Type · families */
  --rf-font-display: "Inter Tight", system-ui, sans-serif;
  --rf-font-serif: "Instrument Serif", "Iowan Old Style", Georgia, serif;
  --rf-font-mono: "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace;

  /* Type · scale */
  --rf-hero: clamp(56px, 15vw, 260px);
  --rf-display: clamp(56px, 12vw, 220px);
  --rf-display-md: clamp(56px, 10vw, 180px);
  --rf-stat: clamp(52px, 6.4vw, 116px);
  --rf-index: clamp(32px, 5.4vw, 92px);
  --rf-statement: clamp(30px, 4.6vw, 76px);
  --rf-quote: clamp(32px, 4.2vw, 68px);
  --rf-price: clamp(48px, 4.8vw, 68px);
  --rf-cta: clamp(30px, 3.6vw, 52px);
  --rf-marquee: clamp(28px, 3.4vw, 52px);
  --rf-mail: clamp(22px, 2.6vw, 40px);
  --rf-text: 15px;
  --rf-body: 14.5px;
  --rf-ui: 13px;
  --rf-label: 11.5px;

  /* Shape · radii */
  --rf-r-pill: 999px;
  --rf-r-panel: 32px;
  --rf-r-form: 28px;
  --rf-r-plan: 26px;
  --rf-r-card: 22px;
  --rf-r-code: 20px;
  --rf-r-bubble: 14px;
  --rf-r-tile: 12px;

  /* Shape · borders */
  --rf-hairline: 1px;
  --rf-edge: 1.5px;
  --rf-focus: 2px;

  /* Depth · glass and lift */
  --rf-glass: blur(18px) saturate(1.5);
  --rf-glass-btn: blur(14px);
  --rf-lift: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 1px 2px rgba(13, 15, 20, 0.04), 0 18px 40px -22px rgba(13, 15, 20, 0.28);
  --rf-shadow-nav: 0 1px 2px rgba(13, 15, 20, 0.05), 0 12px 32px -14px rgba(13, 15, 20, 0.25);
  --rf-shadow-ink: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 14px 28px -12px rgba(13, 15, 20, 0.6);
  --rf-shadow-send: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 20px 40px -18px rgba(13, 15, 20, 0.6);
  --rf-shadow-code: 0 40px 70px -36px rgba(13, 15, 20, 0.55);
  --rf-shadow-featured: 0 50px 90px -45px rgba(13, 15, 20, 0.5);
  --rf-shadow-app: 0 1px 2px rgba(13, 15, 20, 0.05), 0 70px 120px -60px rgba(13, 15, 20, 0.5);

  /* Motion · easing */
  --rf-ease: cubic-bezier(0.7, 0, 0.2, 1);

  /* Motion · durations */
  --rf-dur-fast: 0.25s;
  --rf-dur: 0.3s;
  --rf-dur-btn: 0.35s;
  --rf-dur-slide: 0.4s;
  --rf-dur-wipe: 0.55s;
  --rf-dur-cover: 1.1s;
  --rf-loop-drip: 1.8s;
  --rf-loop-pulse: 2s;
  --rf-loop-scene: 9s;
  --rf-loop-marquee: 30s;

  /* Space · layout */
  --rf-pad: 40px;
  --rf-section: 140px;
  --rf-nav-w: 1120px;
  --rf-app-w: 1180px;
  --rf-measure: 1280px;
}`;

/* ── 2. Normalisation ────────────────────────────────────────────────── */
// The page's custom properties take their system names (--serif -> --rf-font-serif, --mono -> --rf-font-mono)
const VARS = { serif: "font-serif", mono: "font-mono" };
const renameVars = (s) => s.replace(/(?<![\w-])--([a-z][\w-]*)/g, (m, n) => (n.startsWith("rf-") ? m : `--rf-${VARS[n] ?? n}`));
const HEX = {
  "#e8e9ec": "bg", "#f3f4f6": "paper", "#f6f7f9": "foot", "#0d0f14": "ink", "#262a33": "ink-hover", "#fff": "white", "#000": "ink",
  "#ff3b3b": "prism-red", "#ffb000": "prism-amber", "#2fd27a": "prism-green", "#1e90ff": "prism-blue", "#a24bff": "prism-violet",
  "#127a45": "ok", "#8fe0a8": "mint", "#1667c2": "cite", "#d12b2b": "error", "#c22a2a": "risk", "#8a5a00": "caution",
  "#10131a": "code-top", "#0b0d12": "code-bottom", "#c9ccd4": "code-text", "#7fb4ff": "code-key", "#6b7080": "code-comment", "#2a2e38": "code-dot",
  "#d3d6dc": "window-dot", "#c4c7cf": "idle", "#1d2230": "night", "#f1f5f8": "halo-1", "#dfe7ee": "halo-2", "#e9ebef": "lumen-1", "#d9dce3": "lumen-2",
};
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const lit = (from, to) => [new RegExp(escRe(from), "g"), to];
// Translucent ink, paper and prism become mixes of their tokens, so editing a core colour carries through
const RGBA = {
  "13, 15, 20": "ink", "0, 0, 0": "ink", "232, 233, 236": "bg", "233, 233, 231": "bg", "255, 255, 255": "white",
  "47, 210, 122": "prism-green", "30, 144, 255": "prism-blue", "255, 59, 59": "prism-red", "255, 176, 0": "prism-amber", "162, 75, 255": "prism-violet",
};
const DUR = { "0.25s": "dur-fast", "0.3s": "dur", "0.35s": "dur-btn", "0.4s": "dur-slide", "0.55s": "dur-wipe", "1.1s": "dur-cover" };
const SIZE = {
  "clamp(56px, 15vw, 260px)": "hero", "clamp(56px, 12vw, 220px)": "display", "clamp(56px, 10vw, 180px)": "display-md",
  "clamp(52px, 6.4vw, 116px)": "stat", "clamp(32px, 5.4vw, 92px)": "index", "clamp(30px, 4.6vw, 76px)": "statement",
  "clamp(32px, 4.2vw, 68px)": "quote", "clamp(48px, 4.8vw, 68px)": "price", "clamp(30px, 3.6vw, 52px)": "cta",
  "clamp(28px, 3.4vw, 52px)": "marquee", "clamp(22px, 2.6vw, 40px)": "mail",
};
const SWAPS = [
  // Depth first: these hold rgba() literals the generic pass below would rewrite
  lit("0 1px 2px rgba(13, 15, 20, 0.05), 0 12px 32px -14px rgba(13, 15, 20, 0.25)", "var(--rf-shadow-nav)"),
  lit("inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 14px 28px -12px rgba(13, 15, 20, 0.6)", "var(--rf-shadow-ink)"),
  lit("inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 20px 40px -18px rgba(13, 15, 20, 0.6)", "var(--rf-shadow-send)"),
  lit("0 1px 2px rgba(13, 15, 20, 0.05), 0 70px 120px -60px rgba(13, 15, 20, 0.5)", "var(--rf-shadow-app)"),
  lit("0 50px 90px -45px rgba(13, 15, 20, 0.5)", "var(--rf-shadow-featured)"),
  lit("0 40px 70px -36px rgba(13, 15, 20, 0.55)", "var(--rf-shadow-code)"),
  lit("blur(18px) saturate(1.5)", "var(--rf-glass)"),
  lit("blur(14px)", "var(--rf-glass-btn)"),
  [/rgba\((\d+, \d+, \d+), ([\d.]+)\)/g, (m, c, a) => (RGBA[c] ? `color-mix(in srgb, var(--rf-${RGBA[c]}) ${+(parseFloat(a) * 100).toFixed(1)}%, transparent)` : m)],
  // Type
  [/"Inter Tight", (system-ui, )?sans-serif/g, "var(--rf-font-display)"],
  lit('ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace', "var(--rf-font-mono)"),
  [/clamp\(\d+px, [\d.]+vw, \d+px\)/g, (m) => (SIZE[m] ? `var(--rf-${SIZE[m]})` : m)],
  [/11\.5px/g, "var(--rf-label)"],
  [/font-size: 15px/g, "font-size: var(--rf-text)"],
  [/font-size: 14\.5px/g, "font-size: var(--rf-body)"],
  [/font-size: 13px/g, "font-size: var(--rf-ui)"],
  // Shape
  [/border-radius: (999|32|28|26|22|20|14|12)px/g, (m, n) => `border-radius: var(--rf-r-${{ 999: "pill", 32: "panel", 28: "form", 26: "plan", 22: "card", 20: "code", 14: "bubble", 12: "tile" }[n]})`],
  [/(border(?:-\w+)?): 1px solid/g, "$1: var(--rf-hairline) solid"],
  [/border: 1\.5px solid/g, "border: var(--rf-edge) solid"],
  [/outline: 2px solid/g, "outline: var(--rf-focus) solid"],
  // Motion
  [/transition: ([^;}]*)/g, (m, v) => "transition: " + v.replace(/(^|[\s,])(0\.\d+s|1\.1s)(?=[\s,;]|$)/g, (mm, pre, d) => pre + (DUR[d] ? `var(--rf-${DUR[d]})` : d))],
  lit("drip 1.8s", "drip var(--rf-loop-drip)"),
  lit("marquee 30s", "marquee var(--rf-loop-marquee)"),
  lit("pulse 2s", "pulse var(--rf-loop-pulse)"),
  [/animation: 9s/g, "animation: var(--rf-loop-scene)"],
  [/animation: (grow|type|scan) 9s/g, "animation: $1 var(--rf-loop-scene)"],
  // Space
  lit("padding: 140px var(--rf-pad)", "padding: var(--rf-section) var(--rf-pad)"),
  lit("min(1120px, calc(100% - 32px))", "min(var(--rf-nav-w), calc(100% - 32px))"),
  lit("max-width: 1180px", "max-width: var(--rf-app-w)"),
  lit("max-width: 1280px", "max-width: var(--rf-measure)"),
];

/* ── 3. Component CSS: the page's <style>, minus the shell, the WebGL layer and the reveals ── */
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
// Page-only parts: the document shell, the grain over <body>, the fixed lens layer, the no-WebGL
// switch (the system's hero shows its type until the knot draws) and the scroll-in fades
const DROP = /^(:root|html|main|body::after)$|^#lens-layer|\.no-webgl|^\.reveal/;
function scopeSelector(sel, inAt) {
  if (sel === "*") return ":where(.rf, .rf *)";
  if (sel === "body") return ".rf";
  if (sel === ":root" && inAt) return ".rf";
  return sel;
}
function keep(css, inAt = false) {
  return splitRules(css).map((rule) => {
    const at = rule.indexOf("{");
    const prelude = rule.slice(0, at).trim();
    let body = rule.slice(at + 1, -1);
    if (prelude.startsWith("@media") || prelude.startsWith("@container") || prelude.startsWith("@supports")) {
      const inner = keep(body, true);
      return inner ? `${prelude} {\n${inner}\n}` : "";
    }
    if (prelude.startsWith("@keyframes")) return rule;
    // The page clips sideways overflow on <body>; clip (not hidden) keeps the root from becoming a scroller
    if (prelude === "body") body = body.replace(/overflow-x: hidden;/, "overflow-x: clip;");
    const parts = splitSelectors(prelude).filter((s) => !(DROP.test(s) && !(s === ":root" && inAt))).map((s) => scopeSelector(s, inAt));
    return parts.length ? `${prelude.startsWith("@") ? prelude : parts.join(",\n")} {${body}}` : "";
  }).filter(Boolean).join("\n");
}
const pageRules = pageCss
  .replace(/\/\*[\s\S]*?\*\//g, "")
  // The page's fixed scene canvas becomes each hero's own canvas
  .replace(/#scene(?![\w-])/g, ".knot")
  // The page hides a band's plain word once the WebGL layer is up; the system does it per band
  .replace(".knot-ready .lens > span", ".lens.knot-ready > span");
if (!pageRules.includes(".lens.knot-ready > span")) throw new Error("lens rule changed on the page");
const base = renameVars(keep(pageRules));

/* ── 4. Markup ───────────────────────────────────────────────────────── */
// Section anchors become "#"; every other id (the SVG gradients, the form label targets) moves under rf-
const ANCHORS = "top|about|platform|customers|metrics|pricing|contact";
const unhook = (html) => html
  .replace(/ data-(section|component)="[^"]*"/g, "")
  .replace(/ data-lens-(bg|ink)="[^"]*"/g, "")
  .replace(/ class="([^"]*)"/g, (_, list) => ` class="${list.split(/\s+/).filter((c) => c && c !== "reveal").join(" ")}"`)
  .replace(/ id="headline"/g, "")
  .replace(new RegExp(` id="(${ANCHORS})"`, "g"), "")
  .replace(new RegExp(` href="#(${ANCHORS})"`, "g"), ' href="#"')
  .replace(/ href="mailto:[^"]*"/g, ' href="#"')
  .replace(/ id="(?!rf-)([^"]+)"/g, ' id="rf-$1"')
  .replace(/ (for|aria-labelledby)="(?!rf-)([^"]+)"/g, ' $1="rf-$2"')
  .replace(/(href|xlink:href)="#(?!rf-)([^"]+)"/g, '$1="#rf-$2"')
  .replace(/url\(#(?!rf-)([^)]+)\)/g, "url(#rf-$1)")
  .replace(/var\(--([a-z][\w-]*)/g, (m) => renameVars(m));
const piece = (html, marker) => sliceEl(html, marker).html;
const asDiv = (html) => html.replace(/^<(section|footer|nav)/, "<div").replace(/<\/(section|footer|nav)>$/, "</div>");
const drop = (html, marker) => { const p = sliceEl(html, marker); return html.slice(0, html.indexOf(marker)) + html.slice(p.end); };

const C = [];
const add = (id, label, note, markup, opts = {}) => C.push({ id, label, note, raw: unhook(markup), ...opts });

const NAV = el('<nav class="nav"');
const FALLBACK = el('<div class="hero-fallback"');
const H1 = el('<h1 id="headline"');
const META = el('<div class="meta"');
const SPACER = el('<div class="hero-spacer"');
const PRODUCT = el('<section class="section showcase"');
const ABOUT = el('<section class="section" id="about"');
const PLATFORM = el('<section class="section" id="platform"');
const CUSTOMERS = el('<section class="section" id="customers"');
const NUMBERS = el('<section class="section numbers"');
const PRICING = el('<section class="section" id="pricing"');
const CONTACT = el('<section class="section" id="contact"');
const FOOTER = el('<footer class="footer"');
const SCENE_CANVAS = '<canvas id="scene" aria-hidden="true"></canvas>';
if (!page.includes(SCENE_CANVAS)) throw new Error("scene canvas changed on the page");

add("nav", "Glass nav", "A floating frosted pill (62% white, 18px blur with 1.5 saturation, a white hairline and a soft drop) a little under the top edge: the wordmark in Inter Tight 900 caps, four 13px uppercase links at 62% that come up to full ink on hover, and an ink Get API key pill. Under 640px the links step aside.",
  NAV);

const heroCta = piece(SPACER, '<div class="hero-cta">');
const linkArrow = piece(ABOUT, '<a class="link-arrow"');
const billing = piece(PRICING, '<div class="billing"');
const budget = piece(CONTACT, '<fieldset class="budget');
const send = piece(CONTACT, '<button class="send"').replace('type="submit"', 'type="button"');
const lineBtn = piece(FOOTER, '<a class="btn btn--line"');
const pill = piece(PRODUCT, '<span class="pill">');
const status = piece(FOOTER, '<span class="status">');
const mail = piece(CONTACT, '<a class="mail');
add("buttons", "Buttons & toggles", "Pills, never boxes. Ink buttons carry an inner top highlight and a deep drop; the glass button is frosted white; the line button is white on a hairline; all lift 2px on hover. The billing toggle is a glass track whose pressed half turns ink. Plan chips are outlined pills that fill with ink when checked. The round Book a demo button swells and floods with the prism spectrum. Text links sit on a 1px rule that wipes away on hover; the big mail link turns prism.",
  `<div class="demo-pad">
<div class="demo-row">${heroCta}${lineBtn}${linkArrow}</div>
<div class="demo-row">${billing}${pill}${status}</div>
<div class="demo-row">${budget}${send}</div>
<div class="demo-row">${mail}</div>
</div>`, { js: true });

const label = piece(ABOUT, '<div class="label">');
const workHead = piece(CUSTOMERS, '<div class="work-head">');
const intro = piece(ABOUT, '<p>Bring your own model');
const note = piece(PRICING, '<p class="pricing-note">');
const projMeta = piece(CUSTOMERS, '<div class="project-meta">');
add("type", "Type & labels", "Swiss order in three faces. Inter Tight 900 uppercase at -.045em and line-height .84 for display heads, with one word turned to Instrument Serif italic in lowercase. Every label, count, caption and figure note is JetBrains Mono at 11.5px in uppercase; section labels are a prism dot, a mono (01) number in ink and the name in grey. Copy is Inter Tight at 15px in 56% ink. Case meta sits on a hairline with the figure set right.",
  `<div class="demo-pad">
${label}
${workHead}
<div class="demo-cols"><div>${intro}</div><div>${projMeta}${note}</div></div>
</div>`);

const heroMarkup = `<div class="hero">
${SCENE_CANVAS.replace(' id="scene"', ' class="knot"')}
${FALLBACK}
${H1}
${NAV}
${SPACER}
${META}
</div>`;
add("hero", "Glass knot hero", "The signature. The headline is set in Inter Tight 900 caps, each line fitted to 92% of the width, and a clear glass torus knot turns in front of it: every turn of the tube magnifies and bends the capitals behind it and splits their edges into a red-green-blue fringe. The knot leans toward the pointer, swells as the hero scrolls away while the type drifts up and fades. The glass nav floats over it, the two calls to action sit at the bottom and a mono meta line runs along the base with a dripping scroll rule. Until the canvas draws, the same headline shows as real type.",
  heroMarkup, { js: true });

const lensLight = piece(ABOUT, '<div class="lens-wrap">');
const lensDark = piece(NUMBERS, '<div class="lens-wrap">');
add("lens", "Lens bands", "One word fitted edge to edge in Inter Tight 900 across a 3.2:1 band, with the glass knot turning over it and gliding across the word as the band crosses the screen. Bands come light (ink on the ground) or dark (.rf-lens--dark), always with a two-part mono caption under them. A band's background must match its section or the glass shows a seam.",
  `<div class="demo-pad demo-stack">${lensLight}<div class="demo-dark">${lensDark}</div></div>`, { js: true });

add("statement", "Lit statement", "A section label, then one long statement in Inter Tight 600 at up to 76px and -.035em, every word at 14% ink until the paragraph crosses the screen and lights word by word; the product's three nouns are one Instrument Serif italic phrase painted with the prism spectrum. Under it a short grey paragraph with a text link and a dark code card (mono, blue keywords, mint strings, a gradient hairline edge and three window dots).",
  asDiv(drop(ABOUT, '<div class="lens-wrap">')), { js: true });

add("console", "Agent console", "The product shot: a translucent white window with a long soft drop. A mono address bar; a sidebar of agents with live dots and mono counts (the active one lifted on white); a chat where the question is an ink bubble and the answer a white card with mono tool steps, blue citation chips and two source cards over a composer; and a run trace of four metric tiles, a blue-to-violet latency sparkline and a guardrail checklist. The trace folds away under 1100px, the sidebar under 700px.",
  `<div class="demo-pad">${piece(PRODUCT, '<div class="app')}</div>`);

add("platform", "Index rows", "A numbered index of the platform: mono numbers, giant Inter Tight 900 capitals, a short grey line and an arrow, on hairlines. On hover a white wash rises from the bottom, the name slides 18px right and the arrow turns 45 degrees into the prism spectrum.",
  asDiv(PLATFORM));

add("cases", "Case covers", "Customer stories on a loose 12-column grid (7, 4 dropped 180px, 4 dropped 120px, 6). Each cover is a rounded tile in which the agent does that customer's job on a nine-second loop that rests fully built: a refund chat with a prism before-and-after bar, a clinical search that types itself, a contract scanned for risk flags and a dispatch map where trucks run a prism route. A giant figure sits behind each scene; mono meta sits under it on a hairline. Loops run only while a cover is on screen.",
  asDiv(CUSTOMERS), { js: true });

add("metrics", "Numbers panel", "An inset ink panel with 32px corners: a dark lens band, four huge tabular figures that count up between hairline dividers with mono labels, an Instrument Serif pull quote and a marquee of client names that alternates heavy caps with light lowercase and pauses on hover.",
  asDiv(NUMBERS), { js: true });

add("pricing", "Pricing", "A display head with a serif word, the glass billing toggle, then three frosted plan cards: the featured one is white with a 1.5px prism edge and an ink Most popular tag. Prices are Inter Tight 900 with mono terms; features sit under a hairline with grey ticks. Annual and monthly swap the figures and terms in place.",
  asDiv(PRICING), { js: true });

add("contact", "Contact & brief", "A display head and an underlined mail link beside a frosted brief card: underline-only fields with mono labels that thicken to ink on focus, plan chips, a message box and the round ink Book a demo button. Errors are red and specific; a sent brief reads back by name.",
  asDiv(CONTACT), { js: true });

add("footer", "Footer card", "An inset paper card with a 32px radius: a lens band across the top, a call to action with a serif word and two buttons, a brand column with a pill newsletter field, three link columns whose links underline from the left, and a mono base row with the legal links, a green status dot and a live UTC clock.",
  asDiv(FOOTER), { js: true });

/* ── 5. Prefixing ────────────────────────────────────────────────────── */
// A host that sets a face on heading tags (0,0,1) would beat inheritance: match it, and every class (0,1,0) stays above it.
const EXTRA = `
h1, h2, h3, h4, h5, h6 { font-family: inherit; }
/* Each hero is its own stage: the page's fixed scene, fallback type, nav and meta sit inside it */
.hero { position: relative; height: clamp(560px, 62vw, 860px); overflow: hidden; isolation: isolate; background: var(--bg); color: var(--ink); }
.hero > .knot { position: absolute; inset: 0; width: 100%; height: 100%; }
.hero .hero-fallback { position: absolute; display: flex; padding-bottom: 8%; font-size: clamp(44px, 13vw, 200px); }
.hero.knot-ready .hero-fallback { visibility: hidden; }
.hero .hero-spacer { position: relative; z-index: 1; height: 100%; }
.hero .meta { position: absolute; }
.hero .nav { position: absolute; }
.nav { position: relative; top: auto; left: auto; translate: none; margin: 0 auto; }
.hero .nav { top: 14px; left: 50%; translate: -50% 0; margin: 0; }
/* A band paints its own ground, which is also what the knot's canvas fills with */
.lens { background: var(--lens-bg, var(--bg)); }
.lens--dark { --lens-bg: var(--ink); }
.foot .lens { --lens-bg: var(--foot); }
.lens > .lens-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.lens-wrap { margin-top: 0; }
.section .lens-wrap { margin-top: 110px; }
.numbers .lens-wrap { margin: 0 0 72px; }
/* The page's figures keep their min-content width and push the second column off a narrow panel; fit them to the grid instead */
.stats { container-type: inline-size; }
.stat-num { font-size: min(var(--stat), 12cqi); }
.demo-pad { padding: clamp(28px, 4vw, 56px) var(--pad); }
.demo-row { display: flex; flex-wrap: wrap; align-items: center; gap: 18px 24px; }
.demo-row + .demo-row { margin-top: 28px; }
.demo-stack { display: flex; flex-direction: column; gap: 48px; }
.demo-dark { margin: 0 calc(var(--pad) * -1) calc(clamp(28px, 4vw, 56px) * -1); padding: 48px var(--pad); background: var(--ink); }
.demo-dark .lens-caption { color: color-mix(in srgb, var(--bg) 55%, transparent); }
.demo-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 48px; margin-top: 48px; }
.demo-cols p { max-width: 420px; font-size: var(--text); line-height: 1.55; color: var(--mute); }
.demo-cols .pricing-note { margin-top: 28px; }
.demo-pad .work-head { margin-bottom: 0; }
@media (max-width: 900px) { .demo-cols { grid-template-columns: minmax(0, 1fr); } }
`;
const extraCss = renameVars(EXTRA);
const CLASSES = new Set();
const allCss = base + extraCss;
for (const [, sel] of allCss.replace(/url\([^)]*\)/g, "").matchAll(/([^{};]+)\{/g)) {
  if (sel.trim().startsWith("@")) continue;
  for (const m of sel.matchAll(/\.([a-zA-Z][\w-]*)/g)) if (m[1] !== "rf" && !m[1].startsWith("rf-")) CLASSES.add(m[1]);
}
for (const c of C) for (const m of c.raw.matchAll(/ class="([^"]*)"/g)) for (const n of m[1].split(/\s+/)) if (n && !n.startsWith("rf-")) CLASSES.add(n);
// Set by the component script, not present in the markup
["w", "is-lit", "is-live", "is-invalid", "knot-ready", "lens-canvas"].forEach((c) => CLASSES.add(c));
const KEYFRAMES = ["drip", "marquee", "pulse", "pop1", "pop2", "pop3", "pop4", "grow", "type", "scan"];
const ATTRS = ["words", "count", "suffix", "billing", "price-monthly", "price-annual", "per-monthly", "per-annual", "clock", "lens"];
const { tokenize, prefixCss, prefixMarkup } = normalizer({ prefix: P, hex: HEX, swaps: SWAPS, classes: [...CLASSES], keyframes: KEYFRAMES, attrs: ATTRS });
for (const c of C) { c.markup = prefixMarkup(c.raw); delete c.raw; }

// Every selector sits under the root: .rf itself, or :where(.rf) in front
const ROOTED = /(^|[\s,(>+~])\.rf(?![\w-])/;
function rootEvery(css) {
  return splitRules(css).map((rule) => {
    const at = rule.indexOf("{");
    const prelude = rule.slice(0, at).trim();
    const body = rule.slice(at + 1, -1);
    if (prelude.startsWith("@media") || prelude.startsWith("@container") || prelude.startsWith("@supports")) return `${prelude} {\n${rootEvery(body)}\n}`;
    if (prelude.startsWith("@keyframes")) return rule;
    return `${splitSelectors(prelude).map((s) => (ROOTED.test(s) ? s : `:where(.rf) ${s}`)).join(",\n")} {${body}}`;
  }).join("\n");
}
const componentCss = rootEvery(prefixCss(tokenize(base + "\n" + extraCss))).replace(/\n{3,}/g, "\n\n").trim();
// Literal colours left behind would not follow the tokens
const strayHex = componentCss.replace(/var\([^)]*\)/g, "").match(/#[0-9a-f]{3,6}(?![0-9a-z-])/gi);
if (strayHex) throw new Error("untokenised colours: " + [...new Set(strayHex)].join(" "));

/* ── 6. Component script ─────────────────────────────────────────────── */
const JS = `(function () {
  'use strict';
  /* Refract components, no libraries. The glass torus knot is drawn on a 2D
     canvas from the page's own numbers (a (2,3) knot, tube .3, the same spin,
     pointer lean, scroll swell and headline fit): the tube is a chain of
     depth-sorted discs, each a small lens that magnifies and bends the type
     behind it and splits its edges into a three-channel fringe. Statements
     light word by word, figures count up, clocks tick, the billing toggle
     swaps prices, case covers loop only on screen and both forms validate in
     place. With prefers-reduced-motion the knot rests at a fixed angle, every
     word is lit and the loops stop. */
  if (window.__rfComponents) return;
  window.__rfComponents = true;
  var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function each(scope, sel, fn) { [].forEach.call(scope.querySelectorAll(sel), fn); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var TAU = Math.PI * 2;

  /* ── The glass knot ── */
  var SEG = 220, TUBE = 0.3, CURVE = [];
  for (var i = 0; i < SEG; i++) {
    var u = (i / SEG) * 2 * TAU, cs = Math.cos(1.5 * u);
    CURVE.push([(2 + cs) * 0.5 * Math.cos(u), (2 + cs) * 0.5 * Math.sin(u), 0.5 * Math.sin(1.5 * u)]);
  }
  // One shading sprite for every disc: a bright inner rim, a dark outer edge and a highlight up and left
  var SHADE = document.createElement('canvas');
  SHADE.width = SHADE.height = 128;
  (function (g) {
    var rim = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rim.addColorStop(0, 'rgba(255,255,255,0)');
    rim.addColorStop(0.7, 'rgba(255,255,255,0.02)');
    rim.addColorStop(0.9, 'rgba(255,255,255,0.16)');
    rim.addColorStop(1, 'rgba(13,15,20,0.1)');
    g.fillStyle = rim; g.fillRect(0, 0, 128, 128);
    var hi = g.createRadialGradient(46, 40, 0, 46, 40, 26);
    hi.addColorStop(0, 'rgba(255,255,255,0.85)');
    hi.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = hi; g.fillRect(0, 0, 128, 128);
  })(SHADE.getContext('2d'));

  function rgb(s) {
    var m = /rgba?\\(([^)]+)\\)/.exec(s || '');
    return m ? m[1].split(',').map(parseFloat) : [0, 0, 0, 0];
  }
  function groundOf(el) {
    for (; el && el.nodeType === 1; el = el.parentElement) {
      var v = rgb(getComputedStyle(el).backgroundColor);
      if (v.length < 4 || v[3] > 0) return v.slice(0, 3);
    }
    return [232, 233, 236];
  }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function css(c) { return 'rgb(' + c.map(Math.round).join(',') + ')'; }

  var knots = [], pointer = { x: 0, y: 0 }, t0 = performance.now(), raf = 0;

  function Knot(host, canvas, kind, index) {
    this.host = host; this.canvas = canvas; this.kind = kind; this.offset = index * 1.7;
    this.ctx = canvas.getContext('2d');
    this.plain = document.createElement('canvas');
    this.disp = document.createElement('canvas');
    this.w = this.h = 0; this.dirty = true; this.on = false;
    this.pts = CURVE.map(function () { return { x: 0, y: 0, r: 0, z: 0 }; });
  }
  // The page's two layouts: the hero fits each line to 92% of the width within 60% of the height;
  // a band fits its one word to 94% of the width, at most 78% of the height, tracked -.045em
  Knot.prototype.layout = function (ctx, w, h, dx, color) {
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var face = '"Inter Tight", system-ui, sans-serif';
    if (this.kind === 'hero') {
      var lines = [].map.call(this.host.querySelectorAll('.rf-sr-only span'), function (s) { return s.textContent.trim().toUpperCase(); });
      ctx.font = '900 100px ' + face;
      var sizes = lines.map(function (l) { return 100 * (w * 0.92) / Math.max(1, ctx.measureText(l).width); });
      var total = sizes.reduce(function (a, s) { return a + s * 0.98; }, 0), fit = Math.min(1, (h * 0.6) / total);
      var y = h * 0.45 - (total * fit) / 2;
      lines.forEach(function (l, i) {
        var size = sizes[i] * fit;
        ctx.font = '900 ' + size + 'px ' + face;
        y += (size * 0.98) / 2; ctx.fillText(l, w / 2 + dx * size, y); y += (size * 0.98) / 2;
      });
    } else {
      var word = (this.host.getAttribute('data-rf-lens') || '').toUpperCase();
      ctx.font = '900 100px ' + face;
      var size = Math.min((100 * w * 0.94) / Math.max(1, ctx.measureText(word).width), h * 0.78);
      ctx.font = '900 ' + size + 'px ' + face;
      if ('letterSpacing' in ctx) ctx.letterSpacing = (-0.045 * size) + 'px';
      ctx.fillText(word, w / 2 + dx * size, h * 0.53);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    }
  };
  Knot.prototype.paint = function () {
    var w = this.w, h = this.h, dpr = this.dpr, self = this;
    var ink = rgb(getComputedStyle(this.kind === 'hero' ? this.host : (this.host.querySelector('span') || this.host)).color).slice(0, 3);
    var bg = this.bg = groundOf(this.host);
    [this.plain, this.disp].forEach(function (c) { c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr)); });
    var a = this.plain.getContext('2d');
    a.setTransform(dpr, 0, 0, dpr, 0, 0);
    a.fillStyle = css(bg); a.fillRect(0, 0, w, h);
    this.layout(a, w, h, 0, css(ink));
    // Dispersion: three copies of the type, one per channel, a hair apart; where all three meet it is ink again
    var b = this.disp.getContext('2d'), dark = lum(bg) < lum(ink);
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    b.fillStyle = css(bg); b.fillRect(0, 0, w, h);
    b.globalCompositeOperation = dark ? 'lighter' : 'multiply';
    [-1, 0, 1].forEach(function (shift, ch) {
      var c = [0, 0, 0].map(function (_, k) {
        if (dark) return k === ch ? Math.max(0, ink[k] - bg[k]) : 0;
        return k === ch ? (255 * ink[k]) / Math.max(1, bg[k]) : 255;
      });
      self.layout(b, w, h, shift * 0.014, css(c));
    });
    b.globalCompositeOperation = 'source-over';
    this.dirty = false;
  };
  Knot.prototype.state = function (t) {
    var w = this.w, h = this.h, r = this.host.getBoundingClientRect(), vh = window.innerHeight || h;
    var lean = reduced ? { x: 0, y: 0 } : pointer, s, p;
    if (this.kind === 'hero') {
      p = clamp(-r.top / Math.max(1, r.height), 0, 1);
      s = 0.1607 * Math.min(w, h) * (reduced ? 1 : 1 + p * 0.9);
      return { cx: w / 2, cy: h * 0.45, s: s, D: 1.207 * h, ty: reduced ? 0 : -p * h * 0.18, ta: 1 - p * 0.85,
        rx: reduced ? 0.6 : t * 0.35 + lean.y * 0.15 + p * 1.6, ry: reduced ? 0.4 : t * 0.5 + lean.x * 0.2 + p * 2.2 };
    }
    p = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
    s = ((h * 0.34) / 1.8) * (1 - Math.abs(p) * 0.12);
    return { cx: w / 2 - (reduced ? 0 : p * w * 0.16), cy: h / 2, s: s, D: Math.max(h * 1.5, 1.207 * vh - h * 0.35), ty: 0, ta: 1,
      rx: reduced ? 0.6 : t * 0.35 + lean.y * 0.15 + p * 1.6 + this.offset, ry: reduced ? 0.4 : t * 0.5 + lean.x * 0.2 + p * 2.2 + this.offset };
  };
  Knot.prototype.render = function (t) {
    var w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w !== this.w || h !== this.h || dpr !== this.dpr) {
      this.w = w; this.h = h; this.dpr = dpr;
      this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
      this.dirty = true;
    }
    if (this.dirty) this.paint();
    var st = this.state(t), ctx = this.ctx, bg = css(this.bg);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1; ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = st.ta; ctx.drawImage(this.plain, 0, st.ty, w, h); ctx.globalAlpha = 1;
    var sx = Math.sin(st.rx), cx = Math.cos(st.rx), sy = Math.sin(st.ry), cy = Math.cos(st.ry), pts = this.pts;
    for (var i = 0; i < SEG; i++) {
      var q = CURVE[i], o = pts[i];
      // Euler XYZ as three.js applies it: turn about Y, then about X
      var x1 = q[0] * cy + q[2] * sy, z1 = -q[0] * sy + q[2] * cy;
      var y2 = q[1] * cx - z1 * sx, z2 = q[1] * sx + z1 * cx;
      var Z = z2 * st.s, f = st.D / (st.D - Z);
      o.x = st.cx + x1 * st.s * f; o.y = st.cy - y2 * st.s * f; o.r = TUBE * st.s * f; o.z = Z;
    }
    pts.sort(function (a, b) { return a.z - b.z; });
    var m = 1.35;
    for (var j = 0; j < SEG; j++) {
      var d = pts[j];
      // Each disc shows the type from nearer the knot's centre, magnified: the glass bends what is behind it
      var px = d.x + (st.cx - d.x) * 0.5, py = d.y + (st.cy - d.y) * 0.5;
      ctx.save();
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, TAU); ctx.clip();
      ctx.fillStyle = bg; ctx.fill();
      ctx.setTransform(dpr * m, 0, 0, dpr * m, dpr * (d.x - m * px), dpr * (d.y - m * py));
      ctx.globalAlpha = st.ta; ctx.drawImage(this.disp, 0, st.ty, w, h); ctx.globalAlpha = 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.drawImage(SHADE, d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
      ctx.restore();
    }
    if (!this.ready) { this.ready = true; this.host.classList.add('rf-knot-ready'); }
  };

  function frame(now) {
    raf = 0;
    var t = (now - t0) / 1000, live = false;
    knots = knots.filter(function (k) { return k.host.isConnected; });
    knots.forEach(function (k) { if (k.on) { k.render(t); live = true; } });
    if (live && !reduced) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  var seen = window.IntersectionObserver ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { knots.forEach(function (k) { if (k.host === e.target) k.on = e.isIntersecting; }); });
    wake();
  }, { rootMargin: '80px 0px' }) : null;
  function addKnot(host, canvas, kind) {
    if (!canvas.getContext || !canvas.getContext('2d')) return; // no canvas: the plain type stays
    var k = new Knot(host, canvas, kind, knots.length);
    knots.push(k);
    if (seen) seen.observe(host); else k.on = true;
  }
  // The page waits for the face before it draws type into the scene; so does the system
  var fontReady = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('900 100px "Inter Tight"'), new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve();
  fontReady.then(function () { knots.forEach(function (k) { k.dirty = true; }); wake(); });
  addEventListener('pointermove', function (e) {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  addEventListener('resize', wake);

  /* ── Statement: words light as the paragraph crosses the screen ── */
  function split(node) {
    [].slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var frag = document.createDocumentFragment();
        child.textContent.split(/(\\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else { var s = document.createElement('span'); s.className = 'rf-w'; s.textContent = part; frag.appendChild(s); }
        });
        child.parentNode.replaceChild(frag, child);
      } else if (child.nodeType === 1) split(child);
    });
  }
  var statements = [];
  function light() {
    var vh = window.innerHeight;
    statements = statements.filter(function (s) { return s.isConnected; });
    statements.forEach(function (s) {
      var words = s.querySelectorAll('.rf-w'), r = s.getBoundingClientRect();
      var start = vh * 0.85, end = vh * 0.45;
      var p = reduced ? 1 : clamp((start - r.top) / (start - end + r.height), 0, 1), lit = Math.round(p * words.length);
      [].forEach.call(words, function (w, i) { w.classList.toggle('rf-is-lit', i < lit); });
    });
  }
  var ticking = false;
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; light(); if (reduced) wake(); }); }
    if (!reduced) wake();
  }
  // Capture: the component may live in any scrolling container, not only the window
  document.addEventListener('scroll', onScroll, { passive: true, capture: true });
  addEventListener('resize', light);

  /* ── Count-ups, case covers ── */
  var counter = window.IntersectionObserver ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      counter.unobserve(e.target);
      if (reduced) return;
      var el = e.target, target = Number(el.getAttribute('data-rf-count')), suffix = el.getAttribute('data-rf-suffix') || '', start = performance.now();
      (function tick(now) {
        var k = Math.min(1, (now - start) / 1400);
        el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US') + suffix;
        if (k < 1) requestAnimationFrame(tick);
      })(start);
    });
  }, { threshold: 0.6 }) : null;
  var covers = window.IntersectionObserver ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var on = e.isIntersecting && !reduced;
      e.target.classList.toggle('rf-is-live', on);
      var svg = e.target.querySelector('svg.rf-map');
      if (svg && svg.pauseAnimations) (on ? svg.unpauseAnimations() : svg.pauseAnimations());
    });
  }, { rootMargin: '60px 0px' }) : null;

  /* ── Wire up whatever is on the page, now and as components arrive ── */
  function init(root) {
    each(root, '.rf .rf-hero', function (host) {
      if (host._rf) return; host._rf = 1;
      var c = host.querySelector('canvas.rf-knot');
      if (c) addKnot(host, c, 'hero');
    });
    each(root, '.rf [data-rf-lens]', function (host) {
      if (host._rf) return; host._rf = 1;
      var c = document.createElement('canvas');
      c.className = 'rf-lens-canvas'; c.setAttribute('aria-hidden', 'true');
      host.appendChild(c);
      addKnot(host, c, 'lens');
    });
    each(root, '.rf [data-rf-words]', function (s) { if (s._rf) return; s._rf = 1; split(s); statements.push(s); });
    each(root, '.rf [data-rf-count]', function (el) { if (el._rf) return; el._rf = 1; if (counter) counter.observe(el); });
    each(root, '.rf .rf-cover', function (el) { if (el._rf) return; el._rf = 1; if (covers) covers.observe(el); else el.classList.add('rf-is-live'); });
    light(); wake();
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

  /* ── Status clock (UTC) ── */
  var fmt = window.Intl ? new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'short' }) : null;
  function tickClock() { each(document, '[data-rf-clock]', function (el) { el.textContent = fmt ? fmt.format(new Date()) : new Date().toUTCString().slice(17, 25); }); }
  tickClock();
  setInterval(tickClock, 1000);

  /* ── Billing toggle: swaps prices and terms within its own section ── */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest || !t.closest('.rf')) return;
    var btn = t.closest('[data-rf-billing]');
    if (btn) {
      var mode = btn.getAttribute('data-rf-billing'), group = btn.closest('.rf-billing'), scope = btn.closest('.rf-section') || btn.closest('.rf');
      each(group, '[data-rf-billing]', function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      each(scope, '[data-rf-price-monthly]', function (el) { el.textContent = el.getAttribute(mode === 'annual' ? 'data-rf-price-annual' : 'data-rf-price-monthly'); });
      each(scope, '[data-rf-per-monthly]', function (el) { el.textContent = el.getAttribute(mode === 'annual' ? 'data-rf-per-annual' : 'data-rf-per-monthly'); });
      return;
    }
    var a = t.closest('a[href="#"]');
    if (a) e.preventDefault();
  });

  /* ── Forms (nothing is sent) ── */
  var EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/;
  function setErr(el, msg) {
    var field = el.closest('.rf-field');
    field.classList.toggle('rf-is-invalid', !!msg);
    var err = field.querySelector('.rf-err');
    if (err) err.textContent = msg;
    el.setAttribute('aria-invalid', String(!!msg));
  }
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.closest && t.closest('.rf .rf-field.rf-is-invalid')) setErr(t, '');
  });
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.closest || !form.closest('.rf')) return;
    if (form.classList.contains('rf-foot-news')) {
      e.preventDefault();
      var ok = EMAIL.test(form.elements.email.value.trim()), msg = form.parentNode.querySelector('.rf-foot-news-msg');
      if (msg) msg.textContent = ok ? 'Subscribed. See you in the next changelog.' : 'Enter a valid email to subscribe.';
      if (ok) form.reset();
      return;
    }
    if (!form.classList.contains('rf-brief')) return;
    e.preventDefault();
    var f = form.elements, status = form.querySelector('.rf-brief-status');
    setErr(f.name, f.name.value.trim() ? '' : 'Who are we talking to?');
    setErr(f.email, EMAIL.test(f.email.value.trim()) ? '' : 'We need a valid email to reply.');
    setErr(f.message, f.message.value.trim().length >= 10 ? '' : 'A sentence or two about the project, please.');
    var first = form.querySelector('[aria-invalid="true"]');
    if (first) { first.focus(); if (status) status.textContent = ''; return; }
    var send = form.querySelector('.rf-send'), label = send.innerHTML, who = f.name.value.trim().split(/\\s+/)[0];
    send.disabled = true; send.innerHTML = 'Sending\\u2026';
    setTimeout(function () {
      send.innerHTML = 'Booked \\u2713';
      if (status) status.textContent = 'Thanks, ' + who + '. A solutions engineer will reply within one business day.';
      form.reset();
      setTimeout(function () { send.disabled = false; send.innerHTML = label; }, 4000);
    }, 900);
  });
})();`;

/* ── 7. The specimen page ────────────────────────────────────────────── */
const CHROME = `
body{margin:0;background:var(--rf-bg)}
.sp-top{padding:22px var(--rf-pad) 72px;color:var(--rf-ink)}
.sp-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:0 24px}
.sp-meta{align-items:center;padding-bottom:16px;border-bottom:1px solid var(--rf-ink);font-family:var(--rf-font-mono);font-size:var(--rf-label);font-weight:500;letter-spacing:.04em;text-transform:uppercase;color:var(--rf-mute)}
.sp-meta b{grid-column:1/4;font-family:var(--rf-font-display);font-size:18px;font-weight:900;letter-spacing:-.02em;color:var(--rf-ink)}
.sp-meta span:nth-of-type(1){grid-column:4/9}
.sp-meta span:nth-of-type(2){grid-column:9/13;text-align:right}
.sp-band{margin-top:28px}
.sp-band .rf-lens{max-height:none}
.sp-lede{margin-top:40px;align-items:start}
.sp-lede>p:first-child{grid-column:1/4;margin:0;display:flex;gap:12px;align-items:center;font-family:var(--rf-font-mono);font-size:var(--rf-label);font-weight:500;letter-spacing:.04em;text-transform:uppercase;color:var(--rf-mute)}
.sp-lede>p:first-child::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--rf-prism)}
.sp-lede>p:first-child b{font-weight:500;color:var(--rf-ink)}
.sp-lede>p:nth-child(2){grid-column:4/10;margin:0;font-family:var(--rf-font-display);font-size:clamp(20px,1.9vw,28px);font-weight:600;line-height:1.18;letter-spacing:-.025em}
.sp-lede>p:nth-child(2) em{font-family:var(--rf-font-serif);font-style:italic;font-weight:400;background:var(--rf-prism);-webkit-background-clip:text;background-clip:text;color:transparent}
.sp-swatches{grid-column:10/13;display:grid;gap:6px;margin:0;padding:0;list-style:none;font-family:var(--rf-font-mono);font-size:var(--rf-label);letter-spacing:.04em;text-transform:uppercase}
.sp-swatches li{display:flex;align-items:center;gap:10px;padding-bottom:6px;border-bottom:1px solid var(--rf-line)}
.sp-swatches i{width:22px;height:14px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--rf-line)}
.sp-main{padding:0 var(--rf-pad) 120px}
.sp-sec{padding:88px 0 0;scroll-margin-top:12px}
.sp-head{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,6fr);gap:10px 24px;align-items:end;margin-bottom:22px;padding-top:14px;border-top:1px solid var(--rf-ink)}
.sp-head h2{margin:10px 0 0;font-family:var(--rf-font-display);font-size:clamp(30px,3vw,46px);font-weight:900;text-transform:uppercase;line-height:.88;letter-spacing:-.045em;color:var(--rf-ink)}
.sp-label{display:inline-flex;align-items:center;gap:10px;margin:0;font-family:var(--rf-font-mono);font-size:var(--rf-label);font-weight:500;letter-spacing:.04em;text-transform:uppercase;color:var(--rf-mute)}
.sp-label::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--rf-prism)}
.sp-note{margin:0;max-width:720px;font-family:var(--rf-font-display);font-size:15px;line-height:1.55;color:var(--rf-mute)}
.sp-demo{position:relative;overflow:clip;background:var(--rf-bg);border:1px solid var(--rf-line)}
@media (max-width:900px){.sp-head{grid-template-columns:minmax(0,1fr)}.sp-meta b{grid-column:1/7}.sp-meta span:nth-of-type(1){display:none}.sp-meta span:nth-of-type(2){grid-column:7/13}.sp-lede>p:first-child,.sp-lede>p:nth-child(2),.sp-swatches{grid-column:1/-1}.sp-lede{row-gap:20px}}
`;
const SW = [["ink", "Ink"], ["bg", "Ground"], ["paper", "Paper"], ["prism-red", "Red"], ["prism-amber", "Amber"], ["prism-green", "Green"], ["prism-blue", "Blue"], ["prism-violet", "Violet"]];
const HEROHTML = `
<header class="sp-top">
<div class="sp-grid sp-meta"><b>Refract&reg;</b><span>Design system · Swiss monochrome</span><span>${SLUG}@${VERSION} · ${C.length} components</span></div>
<div class="sp-band"><div class="rf-lens" data-rf-lens="Refract" aria-hidden="true" style="--rf-fit: 22cqi"><span>Refract</span></div></div>
<div class="sp-grid sp-lede">
<p><b>(00)</b> System</p>
<p>Cool grey ground, one ink and a strict grid. Inter Tight 900 capitals fitted edge to edge and bent by a turning glass knot, mono labels, a statement that lights word by word, and colour only where light splits: <em>one prism spectrum.</em> Extracted from the Refract AI page.</p>
<ul class="sp-swatches" aria-label="Core colours">${SW.map(([t, n]) => `<li><i style="background:var(--rf-${t})"></i>${n}</li>`).join("")}</ul>
</div>
</header>`;

const specimen = renderSpecimen({
  name: NAME,
  slug: SLUG,
  version: VERSION,
  prefix: P,
  rootClass: P,
  labelClass: "sp-label",
  script: "scripts/systems/refract.mjs",
  source: SOURCE,
  metaDescription: "The Refract design system: tokens and working components extracted from the Refract AI (Craft Studio WebGL) landing page.",
  defsNote: "empty: every SVG this system uses is inline in its component",
  jsNote: "the glass knot (hero and lens bands, 2D canvas), the word-by-word statement, count-ups, the UTC clock, the billing toggle, live case covers and the two forms",
  fonts: FONTS,
  tokens: TOKENS,
  componentsCss: componentCss,
  chromeCss: CHROME,
  defs: `<svg id="${P}-defs" width="0" height="0" aria-hidden="true" style="position:absolute"></svg>`,
  heroHtml: HEROHTML,
  components: C,
  js: JS,
});

/* ── 8. Write ────────────────────────────────────────────────────────── */
writeSystem({ slug: SLUG, prefix: P, rootClass: P, version: VERSION, tokens: TOKENS, componentsCss: componentCss, specimen, components: C,
  checkClasses: ["nav", "btn", "label", "display", "statement", "svc-row", "project", "cover", "scene", "stat", "plan", "brief", "field", "lens", "foot", "app", "snippet", "mono", "serif"] });
