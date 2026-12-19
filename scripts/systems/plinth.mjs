// Extracts the Plinth design system from the Plinth AI Merchant Agents page.
//
//   node scripts/systems/plinth.mjs
//
// Reads public/demos/plinth-merchant-agents.html (the plinth-ai-merchant-agents-page
// template; never edits it) and writes public/systems/plinth/ (specimen.html,
// tokens.css, plinth.css) through the shared pipeline in lib.mjs.
//
// The page keeps one minified <style>; this script parses it into rules, keeps
// all of it but the document shell, and scopes the bare element rules under
// .pl. It loads GSAP, ScrollTrigger, SplitText and Lenis; the system drops all
// four and keeps each section in the state the page's scroll story ends on:
//   - the hero console stays on its marble and brass plinth in CSS 3D, rising in
//     once and floating, tilting toward the pointer (the page's own handler);
//   - the pinned plate stack is shown exploded (the end of its scrub), and the
//     layer notes take turns sliding their plate out instead of scroll;
//   - the pinned sideways onboarding becomes a native horizontal scroller
//     (scroll, drag or arrow keys) whose lit wire follows the scroll and lights
//     each step pill as it reaches it;
//   - the blueprint frames, the featured plan's brass fill and the rail figure's
//     rising plates play from CSS when they come into view;
//   - the line splits, parallax, stacked merchant cases and reveals go.
// The fixed left rail becomes a contained rail (a column on desktop, a bar with
// a menu under 1024px). What the page's script stamps at boot (the plates and
// guides, the blueprint frames, the onboarding wires, the results chart drawn
// from its axis numbers) is stamped here with the same arithmetic. The page's
// unused console rules (.hx-chat, .hx-msg, .hx-pill-in, .hx-orb) become the
// flat Console cards, written with the page's own copy.
import { readPage, sliceEl, normalizer, renderSpecimen, writeSystem } from "./lib.mjs";

const SOURCE = "public/demos/plinth-merchant-agents.html";
const { page, el, all } = readPage(SOURCE);
const VERSION = "1.0.0";
const NAME = "Plinth", SLUG = "plinth", P = "pl";
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Hubot+Sans:wdth,wght@75..125,300..800&family=Source+Serif+4:ital,opsz,wght@0,8..60,300..600;1,8..60,300..500&display=swap" rel="stylesheet">';
// The page's <style> is minified onto a few lines (and its header comment says "<style>" too)
const pageCss = (() => { const a = page.indexOf("<style>:root") + 7; return page.slice(a, page.indexOf("</style>", a)); })();
// The page's film grain, verbatim from its body::before (an SVG noise tile)
const grainUri = /body::before\{[^}]*background-image:(url\("[^"]+"\))/.exec(pageCss)[1];

/* ── 1. Tokens ─────────────────────────────────────────────────────────
   Every value comes from the page's :root and rules. One declaration per
   line; the group comments are what the SYSTEMS board lays its panels out by. */
const TOKENS = `/* InstaLanding design system · Plinth · plinth@${VERSION}
   Extracted from https://instalanding.ai/demos/plinth-merchant-agents.html
   Fonts (Google Fonts): Source Serif 4 300-600 + italic (display, figures, quotes), Hubot Sans wdth 75-125, 300-800 (text, wide caps) */
:root {
  /* Color · gallery */
  --pl-bg: #F4F4F1;
  --pl-ink: #22252E;
  --pl-accent: #7F5F27;
  --pl-cool: #E6E2D8;
  --pl-paper: #E2E5E3;
  --pl-field: #E8E6DC;
  --pl-on-accent: #FFFFFF;

  /* Color · mixed from ink */
  --pl-page: var(--pl-bg);
  --pl-muted: color-mix(in oklab, var(--pl-ink) 56%, var(--pl-bg));
  --pl-soft: color-mix(in oklab, var(--pl-ink) 80%, var(--pl-bg));
  --pl-line: color-mix(in oklab, var(--pl-ink) 15%, transparent);
  --pl-line-strong: color-mix(in oklab, var(--pl-ink) 40%, transparent);

  /* Color · brass */
  --pl-brass: #C9A462;
  --pl-brass-deep: #9A7536;
  --pl-brass-pale: #E6CF9E;
  --pl-brass-wash: #F3E6CB;
  --pl-brass-edge: #EADBB8;

  /* Color · console */
  --pl-console-ink: #1E2026;
  --pl-console-muted: #8C8E94;
  --pl-console-rule: #EEEAE2;
  --pl-console-side: #F7F5F0;
  --pl-console-bar: #FBFAF7;
  --pl-console-well: #F1EEE7;
  --pl-onyx: #141518;
  --pl-live: #2F9E6A;
  --pl-live-ink: #2F8F62;
  --pl-live-wash: #E6F3EC;
  --pl-rose: #B8506A;
  --pl-rose-wash: #F8E4E9;

  /* Type · families */
  --pl-font-serif: 'Source Serif 4', Georgia, serif;
  --pl-font-sans: 'Hubot Sans', system-ui, sans-serif;
  --pl-font-mono: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;

  /* Type · scale */
  --pl-hero: clamp(44px, 5vw, 100px);
  --pl-h-xl: clamp(38px, 4.9vw, 84px);
  --pl-h-l: clamp(34px, 4.1vw, 64px);
  --pl-h-m: clamp(30px, 3.3vw, 52px);
  --pl-h-s: clamp(21px, 1.8vw, 27px);
  --pl-figure: clamp(56px, 6.4vw, 104px);
  --pl-lead: clamp(15px, 1.25vw, 17px);
  --pl-body: 15px;
  --pl-cap: 10.5px;

  /* Type · wide caps */
  --pl-cap-stretch: 112%;
  --pl-cap-track: .07em;
  --pl-brand-stretch: 125%;

  /* Shape · radii */
  --pl-r: 0px;
  --pl-r-pill: 999px;
  --pl-r-console: 1.6em;
  --pl-r-float: 1.5em;
  --pl-r-card: 1em;

  /* Shape · borders */
  --pl-hair: 1px;
  --pl-console-hair: .1em;

  /* Depth · console on the plinth */
  --pl-shadow-console: inset 0 .12em 0 #fff, 0 .3em .6em rgba(50, 36, 14, .06), 0 5em 9em -1em rgba(50, 36, 14, .32);
  --pl-shadow-glass: inset 0 .1em 0 #fff, 0 .5em 1.2em rgba(50, 36, 14, .08), 0 6em 10em -1em rgba(50, 36, 14, .36);
  --pl-shadow-dark: inset 0 .1em 0 rgba(255, 255, 255, .1), 0 .5em 1.2em rgba(20, 14, 6, .22), 0 6em 10em -1em rgba(20, 14, 6, .5);
  --pl-shadow-card: 0 .1em .3em rgba(50, 36, 14, .05);

  /* Depth · 3D */
  --pl-tilt-x: 3deg;
  --pl-tilt-y: 17deg;
  --pl-stack-rx: 56deg;
  --pl-stack-rz: -40deg;

  /* Motion · easing */
  --pl-ease: cubic-bezier(.7, 0, .2, 1);
  --pl-ease-rise: cubic-bezier(.16, .84, .3, 1);

  /* Motion · durations */
  --pl-dur-color: .45s;
  --pl-dur-wipe: .55s;
  --pl-dur-tone: .7s;
  --pl-dur-fill: .9s;
  --pl-dur-tilt: 1.4s;
  --pl-dur-rise: 1.7s;
  --pl-dur-signal: 3.1s;
  --pl-dur-ping: 3s;
  --pl-dur-float: 7s;

  /* Space · layout */
  --pl-pad: 20px;
  --pl-top: 56px;
  --pl-rail: clamp(300px, 30vw, 400px);
  --pl-sec: clamp(88px, 11vw, 160px);
  --pl-gap: 16px;

  /* Texture · grain */
  --pl-grain: ${grainUri.replace("<rect ", "<rect opacity='.035' ")};
}`;

/* ── 2. The page CSS, parsed into rules ──────────────────────────────────
   [{ media, sel, body }] or [{ media, raw }] for @keyframes. */
function parse(css) {
  const out = [];
  let i = 0;
  const ws = () => { while (i < css.length && /\s/.test(css[i])) i++; };
  const rule = (media) => {
    const o = css.indexOf("{", i);
    const head = css.slice(i, o).trim();
    if (head.startsWith("@keyframes")) {
      let d = 0, j = o;
      for (; j < css.length; j++) { if (css[j] === "{") d++; if (css[j] === "}" && !--d) break; }
      out.push({ media, raw: css.slice(i, j + 1).trim() });
      i = j + 1;
      return;
    }
    if (head.startsWith("@")) {
      i = o + 1;
      for (;;) { ws(); if (css[i] === "}") { i++; break; } rule(head); }
      return;
    }
    const c = css.indexOf("}", o);
    out.push({ media, sel: head, body: css.slice(o + 1, c).trim() });
    i = c + 1;
  };
  for (;;) { ws(); if (i >= css.length) break; rule(""); }
  return out;
}
const rules = parse(pageCss);

/* What changes, keyed "media|selector": a new body, or null to drop the rule. */
const RAIL_DESK = "@media (min-width:1024px)";
const EDIT = {
  // the :root blocks become TOKENS (the desktop --pad / --rail move onto .pl below)
  "|:root": null, [`${RAIL_DESK}|:root`]: null,
  "|html.tone-cool": null, "|html": null, "|body::before": null, "|body.menu-open": null, "|main": null,
  "|body": "background:var(--page);background-image:var(--pl-grain);color:var(--ink);font:400 var(--pl-body)/1.55 var(--f-sans);transition:background-color .7s ease;-webkit-font-smoothing:antialiased;",
  // the fixed rail becomes a contained one: a bar under 1024px, a column above
  "|.rail": "position:relative;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;min-height:var(--top);padding:0 var(--pad);background:var(--page);border-bottom:1px solid var(--line);transition:background-color .7s ease;",
  "|.rail-nav": "display:none;flex-basis:100%;padding:12px 0 24px;",
  "|.cta-fixed": "display:none;",
  "|.cta-fixed.is-shown": null,
  "@media (max-width:1023px)|.cta-fixed": null,
  "@media (max-width:1023px)|.rail.is-open .cta-fixed": null,
  [`${RAIL_DESK}|.rail`]: "flex-direction:column;flex-wrap:nowrap;align-items:stretch;justify-content:flex-start;width:var(--rail);min-height:680px;padding:30px 28px 26px;border-bottom:0;border-right:1px solid var(--line);",
  [`${RAIL_DESK}|.rail-nav`]: "display:block;padding:0;",
  // sections: the page's main > section padding moves onto a .section class
  "|main > section": "position:relative;overflow-x:clip;padding:var(--sec) var(--pad);",
  "|.hero": "min-height:min(calc(100svh - var(--top)), 880px);display:flex;flex-direction:column;",
  // scroll-only machinery
  "|[data-parallax]": null, "|[data-parallax] .art": null, "|.ln": null, "|.is-stack .case": null,
  "|.layers": "display:grid;gap:44px;align-content:center;",
  "|.hero-foot": null, "|.hero-foot > *": null, "@media (min-width:768px)|.hero-foot": null,
};
const RENAMES = {
  bg: "bg", ink: "ink", accent: "accent", cool: "cool", paper: "paper", field: "field", "on-accent": "on-accent",
  muted: "muted", soft: "soft", line: "line", "line-strong": "line-strong", page: "page",
  "f-serif": "font-serif", "f-sans": "font-sans", "f-mono": "font-mono",
  pad: "pad", top: "top", rail: "rail", r: "r", "r-pill": "r-pill", sec: "sec", ease: "ease",
};
// Rules the page's element resets and globals become, scoped under the root
function scopeSel(sel) {
  return sel.split(",").map((s) => s.trim()).map((s) => {
    if (s === "body") return ".pl";
    if (s === "*") return ":where(.pl), :where(.pl) *";
    if (s.startsWith("*::")) return `:where(.pl) ${s}`;
    if (s === "main > section") return ".section";
    if (s === "main > .hero") return ".section.hero";
    s = s.replace(/^\.motion /, "");
    if (/^[a-z:\[]/i.test(s)) return `:where(.pl) ${s}`;
    return s;
  }).join(", ");
}
let css = "";
let openMedia = null;
for (const r of rules) {
  const key = `${r.media}|${r.sel ?? ""}`;
  if (r.raw) { if (openMedia !== null) { css += "}\n"; openMedia = null; } css += r.raw + "\n"; continue; }
  let body = key in EDIT ? EDIT[key] : r.body;
  if (body === null) continue;
  if (r.media !== openMedia) { if (openMedia) css += "}\n"; if (r.media) css += r.media + " {\n"; openMedia = r.media || null; }
  css += `${r.media ? "  " : ""}${scopeSel(r.sel)} { ${body} }\n`;
}
if (openMedia) css += "}\n";
// page variables -> tokens (CSS only: the portrait bust in the markup uses its own --top)
css = css.replace(/var\(--([a-z-]+)([,)])/g, (m, name, end) => (RENAMES[name] ? `var(--pl-${RENAMES[name]}${end}` : m));

/* Additions: what the page did from its script, done here in CSS */
css += `
/* The root: the page's desktop :root values, and the cool tone the team section switched the page to */
@media (min-width:1024px) { .pl { --pl-pad: clamp(32px, 3.2vw, 56px); } }
.tone-cool { background: var(--pl-cool); }
/* The contained rail: the floating demo button sits at the foot of the column (and in the open menu below 1024px) */
.rail.is-open .cta-fixed { display: flex; flex-basis: 100%; margin-bottom: 20px; }
@media (min-width:1024px) { .rail .cta-fixed { display: flex; margin-top: 18px; } }
/* The rail figure: its plates breathe up the guides (the page raised them with page scroll) */
.fig-plate { animation: figRise var(--pl-dur-float) var(--pl-ease) infinite alternate; animation-delay: calc(var(--i, 1) * -.4s); }
@keyframes figRise { from { translate: 0 0; } to { translate: 0 calc(var(--i, 1) * -9px); } }
/* The hero wire's brass signal runs along it (a GSAP loop on the page) */
.signal { animation: signal var(--pl-dur-signal) var(--pl-ease) infinite; }
@keyframes signal { 0% { transform: translateX(-100%); } 71%, 100% { transform: translateX(12%); } }
/* The layer stack, exploded: the end state of the page's pinned scrub. One plate gap is 14% of the stack. */
.stack-wrap { container-type: inline-size; padding: 9% 0 4%; }
.stack { --gap: calc(min(100cqw, 540px) * .14); --rx: var(--pl-stack-rx); --rz: var(--pl-stack-rz); --sc: .86; --ty: calc(var(--gap) * 3.4 * .38); }
.stack .plate { transform: translateZ(calc(var(--n) * var(--gap))) translateX(var(--slide, 0%)); transition: transform .8s var(--pl-ease); }
.stack .plate.is-out { --slide: 22%; }
.stack .stack-top { transform: translateZ(calc(var(--gap) * 3.4)); }
.stack .guide { height: calc(var(--gap) * 3.4); transform: rotateX(90deg); transform-origin: 50% 0; }
.layer-note { opacity: .3; transition: opacity .5s ease; cursor: default; }
.layer-note.is-on, .layers:not([data-pl-live]) .layer-note { opacity: 1; }
/* Blueprint frames draw when the sheet comes into view (scrubbed on the page) */
.sheet .fx { opacity: 0; }
.sheet[data-pl-armed] .fe-t, .sheet[data-pl-armed] .fe-b { transform: scaleX(0); }
.sheet[data-pl-armed] .fe-l, .sheet[data-pl-armed] .fe-r { transform: scaleY(0); }
.sheet[data-pl-armed] .fx { opacity: 1; clip-path: inset(0 100% 0 0); }
.sheet[data-pl-armed] .shot .art { clip-path: inset(0 0 100% 0); }
.sheet[data-pl-armed] .shot figcaption { opacity: 0; }
.sheet[data-pl-armed] .fe { transition: transform .6s var(--pl-ease) calc(var(--d, 0) * .12s); }
.sheet[data-pl-armed] .fx { transition: clip-path .5s linear calc(var(--d, 0) * .12s + .4s), opacity .4s ease calc(var(--d, 0) * .12s + 1.3s); }
.sheet[data-pl-armed] .shot .art { transition: clip-path .7s var(--pl-ease) calc(var(--d, 0) * .12s + .8s); }
.sheet[data-pl-armed] .shot figcaption { transition: opacity .3s ease calc(var(--d, 0) * .12s + 1.3s); }
.sheet[data-pl-armed].is-drawn .fe { transform: none; }
.sheet[data-pl-armed].is-drawn .fx { clip-path: inset(0 0 0 0); opacity: 0; }
.sheet[data-pl-armed].is-drawn .shot .art { clip-path: inset(0 0 0 0); }
.sheet[data-pl-armed].is-drawn .shot figcaption { opacity: 1; }
/* The featured plan fills with brass from the bottom once it is seen */
.plan::before { transition: clip-path var(--pl-dur-fill) var(--pl-ease); }
.plan.is-featured.is-unfilled { --fill: 100%; }
/* Onboarding: the pinned sideways track becomes a native scroller; the wire is lit to the scroll */
.steps-wrap.is-track { overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: thin; scrollbar-color: var(--pl-line-strong) transparent; padding-bottom: 18px; margin: 0 calc(-1 * var(--pl-pad)); padding-inline: var(--pl-pad); scroll-padding-inline: var(--pl-pad); cursor: grab; }
.steps-wrap.is-track.is-dragging { cursor: grabbing; user-select: none; }
.steps-wrap.is-track:focus-visible { outline-offset: -1px; }
.wire { transition: transform .25s linear; }
/* The flat console: the plinth's cards laid side by side, one em = one console unit */
.console { container-type: inline-size; }
.console-set { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 3em; font-size: min(11px, calc(100cqw / 66)); line-height: 1.3; color: var(--pl-console-ink); font-family: var(--pl-font-sans); }
.console-set > * { flex: none; }
.console-set .hx-orb { position: relative; margin: 2em 2em 4em; }
@media (prefers-reduced-motion:reduce) { .stack .plate, .wire { transition: none; } }
`;

/* ── 3. Normalisation: literals -> tokens, classes prefixed ───────────── */
const HEX = {
  "#1E2026": "console-ink", "#8C8E94": "console-muted", "#EEEAE2": "console-rule", "#F7F5F0": "console-side", "#FBFAF7": "console-bar",
  "#F1EEE7": "console-well", "#2F9E6A": "live", "#2F8F62": "live-ink", "#E6F3EC": "live-wash", "#B8506A": "rose", "#F8E4E9": "rose-wash",
  "#C9A462": "brass", "#9A7536": "brass-deep", "#E6CF9E": "brass-pale", "#F3E6CB": "brass-wash", "#EADBB8": "brass-edge", "#141518": "onyx",
};
const SWAPS = [
  [/inset 0 \.12em 0 #fff,0 \.3em \.6em rgba\(50,36,14,\.06\),0 5em 9em -1em rgba\(50,36,14,\.32\)/g, "var(--pl-shadow-console)"],
  [/inset 0 \.1em 0 #fff,0 \.5em 1\.2em rgba\(50,36,14,\.08\),0 6em 10em -1em rgba\(50,36,14,\.36\)/g, "var(--pl-shadow-glass)"],
  [/inset 0 \.1em 0 rgba\(255,255,255,\.1\),0 \.5em 1\.2em rgba\(20,14,6,\.22\),0 6em 10em -1em rgba\(20,14,6,\.5\)/g, "var(--pl-shadow-dark)"],
  [/0 \.1em \.3em rgba\(50,36,14,\.05\)/g, "var(--pl-shadow-card)"],
  [/clamp\(44px,5vw,100px\)/g, "var(--pl-hero)"],
  [/clamp\(38px, 4\.9vw, 84px\)/g, "var(--pl-h-xl)"],
  [/clamp\(34px, 4\.1vw, 64px\)/g, "var(--pl-h-l)"],
  [/clamp\(30px, 3\.3vw, 52px\)/g, "var(--pl-h-m)"],
  [/clamp\(21px, 1\.8vw, 27px\)/g, "var(--pl-h-s)"],
  [/clamp\(56px, 6\.4vw, 104px\)/g, "var(--pl-figure)"],
  [/font-size:clamp\(15px, 1\.25vw, 17px\)/g, "font-size:var(--pl-lead)"],
  [/10\.5px\/1\.35 var\(--pl-font-sans\);font-stretch:112%;text-transform:uppercase;letter-spacing:\.07em/g, "var(--pl-cap)/1.35 var(--pl-font-sans);font-stretch:var(--pl-cap-stretch);text-transform:uppercase;letter-spacing:var(--pl-cap-track)"],
  [/font-stretch:125%/g, "font-stretch:var(--pl-brand-stretch)"],
  [/border-radius:1\.6em/g, "border-radius:var(--pl-r-console)"],
  [/border-radius:1\.5em/g, "border-radius:var(--pl-r-float)"],
  [/border-radius:1em;/g, "border-radius:var(--pl-r-card);"],
  [/(\d)px solid var\(--pl-line/g, (m, n) => (n === "1" ? "var(--pl-hair) solid var(--pl-line" : m)],
  [/\.1em solid var\(--pl-console-rule\)/g, "var(--pl-console-hair) solid var(--pl-console-rule)"],
  [/rotateX\(calc\(3deg \+ var\(--ty,0deg\)\)\) rotateY\(calc\(17deg \+ var\(--tx,0deg\)\)\)/g, "rotateX(calc(var(--pl-tilt-x) + var(--ty,0deg))) rotateY(calc(var(--pl-tilt-y) + var(--tx,0deg)))"],
  [/cubic-bezier\(\.16,\.84,\.3,1\)/g, "var(--pl-ease-rise)"],
  [/hxRise 1\.7s /g, "hxRise var(--pl-dur-rise) "],
  [/hxFloat 7s /g, "hxFloat var(--pl-dur-float) "],
  [/hxPing 3s /g, "hxPing var(--pl-dur-ping) "],
  [/transform 1\.4s /g, "transform var(--pl-dur-tilt) "],
  [/clip-path \.55s /g, "clip-path var(--pl-dur-wipe) "],
  [/color \.45s /g, "color var(--pl-dur-color) "],
  [/background-color \.7s ease/g, "background-color var(--pl-dur-tone) ease"],
];
const KEYFRAMES = ["pulse", "flow", "steam", "redraw", "hxRise", "hxFloat", "hxPing", "figRise", "signal"];
const CLASSES = [...new Set([...css.replace(/url\([^)]*\)/g, "").matchAll(/\.([a-z][\w-]*)/gi)].map((m) => m[1]))]
  .filter((c) => c !== "pl");
CLASSES.push("section", "work", "gallery", "pricing", "process", "team", "voices", "results", "chart", "faq", "journal", "contact", "case-copy", "fig-plate", "fig-top", "is-on", "is-out", "is-drawn", "is-dragging", "is-open");
const { tokenize, prefixCss, prefixMarkup } = normalizer({ prefix: P, hex: HEX, swaps: SWAPS, classes: [...new Set(CLASSES)], keyframes: KEYFRAMES });
const componentCss = prefixCss(tokenize(css)).trim();

/* ── 4. Markup helpers ───────────────────────────────────────────────── */
// SVG paint servers, filters and symbols get the pl- prefix wherever they are defined or used
const SVG_IDS = new Set([...page.matchAll(/<(?:filter|linearGradient|radialGradient|pattern|symbol|clipPath|mask)\b[^>]* id="([^"]+)"/g)].map((m) => m[1]));
const svgIds = (html) => html
  .replace(/ id="([^"]+)"/g, (m, id) => (SVG_IDS.has(id) ? ` id="${P}-${id}"` : m))
  .replace(/(href="#|url\(#)([\w-]+)/g, (m, a, id) => (SVG_IDS.has(id) ? `${a}${P}-${id}` : m));
const local = (html) => html
  .replace(/(<a\b[^>]*?) href="#[a-z][\w-]*"/g, '$1 href="#"')
  .replace(/ data-(?:section|kind|split|reveal|draw|parallax|cta-hide|blueprint|fixed|chart|people|accordion|form)(?:="[^"]*")?(?=[\s>])/g, "");
// A page section, with its id and data- hooks dropped and the .section class added
const section = (marker, extra = "") => el(marker)
  .replace(/^<section class="([^"]+)"[^>]*>/, (_, c) => `<section class="section ${c}${extra}" style="--sec: clamp(56px, 7vw, 104px)">`);
const C = [];
const add = (id, label, note, markup, opts = {}) => C.push({ id, label, note, markup: prefixMarkup(svgIds(local(markup))).replace(/ data-pl-hook="([\w-]+)"/g, " data-pl-$1"), ...opts });
// data hooks the component script reads (written data-pl-hook="x" then renamed, so local() leaves them be)
const hook = (name) => ` data-pl-hook="${name}"`;

/* ── 5. Components (real markup from the page) ───────────────────────── */
// Rail: the figure's plates carry their rise order; the first link is the active one
let rail = el('<header class="rail" data-section="nav">')
  .replace(/ aria-controls="rail-nav"/, "").replace(/ id="rail-nav"/, "")
  .replace('<a href="#layers">', '<a class="is-active" href="#layers">');
let plateN = 0;
rail = rail.replace(/<g class="fig-plate( fig-top)?" /g, (m, top) => `<g class="fig-plate${top ?? ""}" style="--i:${++plateN}" `);
rail = rail.replace('<header class="rail"', `<header class="rail"${hook("rail")}`);
add("rail", "Rail", "The page's fixed left rail, contained: the wide Hubot wordmark with its stacked brass mark, an axonometric plinth whose plates breathe up dashed guides, the section list in wide caps (a line grows before the active one) and the block demo button at its foot. Under 1024px it folds into a bar with a menu that opens the list in light serif.",
  rail, { js: true, defs: true });

// Buttons & pills: the page's own controls, side by side
const heroPills = el('<div class="hero-pills">');
add("buttons", "Buttons, pills & links", "Square, flat and quiet. A brass button and an outlined ink button whose ink wipes up from below on hover while the corner mark stretches; the block button stacks its label under the corner; links redraw their underline; the + icon button turns. Pills are wide caps in a hairline (square or round), joined by a wire whose brass signal runs across; a dimension line labels a picture like a drawing.",
  `<div style="display:grid;gap:36px;padding:clamp(28px,4vw,48px) var(--pl-pad)">
<div class="actions" style="margin-top:0">
${/<a class="btn btn-accent" href="#contact"><i class="corner" aria-hidden="true"><\/i>Book a demo<\/a>/.exec(page)[0]}
${/<a class="btn btn-line" href="#contact"><i class="corner" aria-hidden="true"><\/i>Start with support<\/a>/.exec(page)[0]}
<a class="btn btn-accent btn-block" href="#contact"><i class="corner" aria-hidden="true"></i><span>Book a demo</span></a>
${/<a class="link cap" href="#work">See merchants<\/a>/.exec(page)[0]}
<button class="icon-btn" type="button" aria-label="Show details"><span class="ic ic-plus"></span></button>
</div>
${heroPills}
<div style="display:flex;flex-wrap:wrap;gap:12px 28px;align-items:center">
<span class="step-pill cap">Connect</span><span class="step-pill cap is-on">Train</span><span class="pill pill-box cap">Shadow mode</span>
</div>
<div style="max-width:420px">${/<p class="dim cap">Studio, Huila launch<\/p>/.exec(page)[0]}<div class="case-ph" style="aspect-ratio:16/5"></div></div>
</div>`);

// Type: the page's headings, ledes, caps and figures in their own classes
const greet = /<p class="hx-greet">[\s\S]*?<\/p>/.exec(page)[0].replace('class="hx-greet"', 'class="h-l" style="margin:0"');
add("type", "Type", "Source Serif 4 at weight 300 for every heading, figure and quote, set tight (-.02em to -.035em) with one italic phrase in brass; Hubot Sans for text, and its wide caps (stretch 112%, +.07em) for every label, pill and link. Ledes are the soft ink mix, captions the muted one.",
  `<div style="display:grid;gap:28px;padding:clamp(28px,4vw,48px) var(--pl-pad)">
<p class="cap muted">Hero · Source Serif 4 300</p>
${/<h1 class="hero-title">[\s\S]*?<\/h1>/.exec(page)[0].replace("<h1 ", '<p style="margin:0;font:300 var(--pl-hero)/.98 var(--pl-font-serif);letter-spacing:-.035em" ').replace("</h1>", "</p>")}
${greet}
<p class="h-m">Three merchants, one way of working.</p>
<p class="h-s">We connect your stack in a day</p>
${/<p class="lead">Each store keeps[\s\S]*?<\/p>/.exec(page)[0]}
<p class="cap">AI agents for merchants · Live in 14 days</p>
<dl class="spec" style="max-width:520px;margin:0"><div><dt class="cap">Tickets resolved by agent</dt><dd>91%</dd></div><div><dt class="cap">First response</dt><dd>9 sec</dd></div></dl>
</div>`);

// Hero: the console on its marble and brass plinth
add("hero", "Plinth hero", "The page's signature: a light serif headline beside a store console raised on a marble and brass plinth. The plinth, its window light and the brass arc are one SVG; the console, the autonomy ring and the dark approval card are HTML layers set at depths in a preserve-3d world sized in em (1em = 1% of the figure), so the whole scene scales with its box. Layers rise in once, float out of phase, and the world tilts toward the pointer.",
  section('<section class="hero" id="hero"'), { js: true, defs: true });

// Console cards: the plinth's layers laid flat, plus the page's unused console parts
const heroLayers = all('<div class="hx-l" ');
const layerIn = (html) => sliceEl(html, '<div class="hx-in').html;
const consoleSet = `<div class="console" style="padding:clamp(28px,4vw,48px) var(--pl-pad)">
<div class="console-set">
<div style="width:63em;height:57em">${layerIn(heroLayers[0])}</div>
<div style="width:15em;height:22em">${layerIn(heroLayers[1])}</div>
<div style="width:34em">${layerIn(heroLayers[2])}</div>
<div class="hx-in hx-glass" style="width:30em;height:auto">
<div class="hx-chat-h"><span class="hx-av"><svg viewBox="0 0 30 20" aria-hidden="true"><use href="#mark"/></svg></span><div><b>Oakhaven Support</b><small><span class="hx-dot"></span>Plinth agent · replies in seconds</small></div></div>
<p class="hx-msg me">Can I switch my next bag to whole bean?</p>
<p class="hx-msg ai">Done — Thursday’s bag ships as whole bean. Make that the default for every order?</p>
<p class="hx-msg me">Yes please!</p>
<span class="hx-ok"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#check"/></svg>Resolved in 14 seconds</span>
</div>
<div class="hx-pill-in"><svg viewBox="0 0 20 20" aria-hidden="true"><use href="#spark"/></svg><b>+$4,120</b><span>margin protected</span></div>
<div class="hx-orb" style="width:9em;height:9em"><div class="hx-in"><i class="hx-orb-b"></i><i class="hx-orb-r"></i><i class="hx-orb-r r2"></i><span class="hx-orb-t">Agent is handling…</span></div></div>
</div>
</div>`;
add("console", "Console cards", "The product UI the plinth displays, laid flat: a white console (bar, sidebar, KPI cards with sparklines, a brass area chart and a live feed), a frosted autonomy ring in a brass conic, a dark onyx approval card with a gold button, a support chat, a serif figure pill and a brass orb that pings. Everything is sized in em, so one font-size scales a card.",
  consoleSet, { defs: true });

// Layer stack: plates and corner guides stamped as the page's script inserts them
const KINDS = ["is-field", "is-grid", "is-hatch", "is-dots"];
let layers = section('<section class="layers" id="layers"');
const noteCount = (layers.match(/<li class="layer-note">/g) || []).length;
const guides = ["tl", "tr", "br", "bl"].map((c) => `<span class="guide ${c}" aria-hidden="true"></span>`).join("");
const plates = Array.from({ length: noteCount }, (_, i) => `<span class="plate ${KINDS[i % KINDS.length]}" style="--n:${i}" aria-hidden="true"></span>`).join("");
layers = layers.replace('<div class="stack">', `<div class="stack">${guides}${plates}`).replace('<section class="section layers"', `<section class="section layers"${hook("layers")}`);
add("layers", "Layer stack", "The platform as an exploded plinth: the picture on a top plate, lifted in CSS 3D over a brass plate, a drafting grid and a hatch, with dashed guides dropping from its corners. Each layer note slides its plate out in turn (hover or focus a note to pick one); the notes are hairline rows with a serif term.",
  layers, { js: true, defs: true });

// Merchant case: the leather tote on its marble plinth
const cases = all('<article class="case">');
add("case", "Merchant case", "A case study as a gallery label: a serif name, wide-cap tags, a short text, a spec list of serif figures on hairlines and a read link; beside it the product shot under a dimension line, with a square detail card overlapping its corner.",
  `<div style="padding:clamp(28px,4vw,48px) var(--pl-pad)">${cases[1]}</div>`, { defs: true });

// Blueprint sheet: frames stamped round each shot
let sheet = el('<div class="sheet" data-blueprint');
let shotN = 0;
sheet = sheet.replace('<div class="sheet"', `<div class="sheet has-frames"${hook("sheet")}`)
  .replace(/<figure class="shot /g, () => `<figure style="--d:${shotN++}" class="shot `)
  .replace(/<\/figcaption>\n(\s*)<\/figure>/g, '</figcaption>\n$1<span class="frame" aria-hidden="true"><i class="fe fe-t"></i><i class="fe fe-r"></i><i class="fe fe-b"></i><i class="fe fe-l"></i><i class="fx"></i></span>\n$1</figure>');
const gallery = section('<section class="gallery" id="gallery"').replace(/<div class="sheet"[\s\S]*<\/div>\n<\/section>$/, `${sheet}\n</section>`);
add("sheet", "Blueprint sheet", "Six agents' screens hung on a drafting sheet: a 12-column grid of shots at set areas over a faint 1px grid, each framed by hairlines with registration corners. In view, the frames draw, a crossed placeholder wipes across, the picture rises in and the caption label appears.",
  gallery, { js: true, defs: true });

// Pricing
add("pricing", "Plans", "Three hairline cards in a row, serif prices at weight 300, wide-cap notes and tick lists. The featured plan fills with brass from the bottom once it is seen and turns its text white.",
  section('<section class="pricing" id="pricing"').replace('<article class="plan is-featured">', `<article class="plan is-featured"${hook("fill")}>`), { js: true });

// Onboarding: the sideways track as a native scroller with its two wires stamped
const onboarding = section('<section class="process" id="process"')
  .replace('<div class="steps-wrap">', `<div class="steps-wrap is-track"${hook("track")} tabindex="0" role="region" aria-label="Onboarding steps, scroll sideways">`)
  .replace('<ol class="steps">', '<ol class="steps"><span class="wire wire-base" aria-hidden="true" style="left:44px;width:calc(100% - 88px)"></span><span class="wire" aria-hidden="true" style="left:44px;width:calc(100% - 88px)"></span>')
  .replace('<span class="step-pill cap">Connect</span>', '<span class="step-pill cap is-on">Connect</span>');
add("onboarding", "Lit-wire onboarding", "Four stages hung on a wire: step pills on a dashed base line, a picture, a serif title and a line of text, in a sideways track. Scroll, drag or use the arrow keys: the brass wire lights to the scroll and each pill fills with brass as the light reaches it.",
  onboarding, { js: true, defs: true });

// Team
add("team", "Team", "People as a hairline register on the cool tone: greyscale portraits drawn in SVG, names and roles in wide caps, a bio and a two-column CV. Under 900px each row folds behind a + button.",
  section('<section class="team" id="team"', " tone-cool"), { js: true, defs: true });

// Voices
add("voices", "Voices", "One large serif quote introduced by a brass rule, then two smaller quotes under hairlines.",
  section('<section class="voices" id="voices"'));

// Results: the chart the page draws from its axis numbers, drawn here at build time
let results = section('<section class="results" id="results"');
{
  const vals = [...results.matchAll(/<li><b>([^<]+)<\/b>/g)].map((m) => parseFloat(m[1].replace(/[^\d.\-]/g, "")) || 0);
  const hi = Math.max(...vals), lo = Math.min(...vals), span = hi - lo || 1;
  const top = hi + span * 0.18, bot = Math.max(0, lo - span * 0.7);
  const pts = vals.map((v, i) => [+(i / (vals.length - 1) * 100).toFixed(2), +(100 - (v - bot) / (top - bot) * 100).toFixed(2)]);
  const line = pts.map((p) => p.join(",")).join(" ");
  const ink = `<div class="chart-ink"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polygon class="chart-area" points="${line} 100,100 0,100"></polygon><polyline class="chart-line" points="${line}"></polyline></svg>${pts.map(([x, y]) => `<span class="chart-drop" style="left:${x}%;top:${y}%"></span><span class="chart-dot" style="left:${x}%;top:${y}%"></span>`).join("")}</div>`;
  results = results.replace('<div class="chart-plot" aria-hidden="true"></div>', `<div class="chart-plot" aria-hidden="true">${ink}</div>`);
}
add("results", "Results chart", "A plot on quarter rules: a hairline brass line over a faint brass wash, a square dot and a dashed drop at each month, serif values under it, then three huge serif figures split by hairlines. The line is drawn from the axis numbers.",
  results);

// FAQ: the first answer open
const faq = section('<section class="faq" id="faq"')
  .replace('<div class="qa">', '<div class="qa is-open">')
  .replace('aria-expanded="false"', 'aria-expanded="true"')
  .replace('<div class="qa-a" hidden>', '<div class="qa-a">')
  .replace('<div class="qa-list"', `<div class="qa-list"${hook("accordion")}`);
add("faq", "FAQ", "A sticky serif head beside a hairline list; each row has a brass rule along its top, a serif question and a square + that turns to × when open.",
  faq, { js: true });

// Journal
add("journal", "Journal", "Notes as a register: wide-cap date and length, a serif title and a small chart picture; a faint ink wash fills the row on hover.",
  section('<section class="journal" id="journal"'), { defs: true });

// Contact
const contact = section('<section class="contact" id="contact"').replace('<form class="form"', `<form class="form"${hook("form")}`)
  .replace(/ id="f-(name|mail|biz|msg)"/g, ' id="pl-f-$1"').replace(/ for="f-(name|mail|biz|msg)"/g, ' for="pl-f-$1"');
add("contact", "Contact", "A large serif ask over a hairline contact list, beside a form of underlined fields whose line turns brass on focus. The form is local-only: it validates and thanks you.",
  contact, { js: true });

// Footer
add("footer", "Footer & wordmark", "The page ends in brass: a serif line, wide-cap links and the wordmark fitted to the footer's width (font-size from 100cqi and its letter count, --len).",
  el('<footer class="foot" data-section="footer"'), { defs: true });

/* ── 6. Component script ─────────────────────────────────────────────── */
const JS = `(function () {
  'use strict';
  /* Plinth components, no libraries. Each block finds its own markup, so any
     subset can be on a page. With prefers-reduced-motion the plate cycle and
     the drawing-in stay off and everything rests in its finished state. */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function each(sel, fn) { var l = document.querySelectorAll(sel); for (var i = 0; i < l.length; i++) { try { fn(l[i]); } catch (e) { console.error(e); } } }
  function inView(el, fn, margin) {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(function (list) { list.forEach(function (en) { fn(en.isIntersecting); }); }, { rootMargin: margin || '0px' }).observe(el);
  }

  /* Rail: the menu under 1024px, and the active link */
  each('[data-pl-rail]', function (rail) {
    var btn = rail.querySelector('.pl-menu-btn');
    function set(open) {
      rail.classList.toggle('pl-is-open', open);
      if (!btn) return;
      btn.setAttribute('aria-expanded', String(open));
      var label = open ? btn.getAttribute('data-close-label') : btn.getAttribute('data-open-label');
      if (label) btn.setAttribute('aria-label', label);
    }
    if (btn) btn.addEventListener('click', function () { set(!rail.classList.contains('pl-is-open')); });
    rail.addEventListener('click', function (e) {
      var a = e.target.closest('.pl-rail-nav a');
      if (!a) return;
      e.preventDefault();
      each('.pl-rail-nav a', function (x) { if (rail.contains(x)) x.classList.toggle('pl-is-active', x === a); });
      set(false);
    });
    rail.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  });

  /* Hero: the plinth world tilts toward the pointer (the page's own handler) */
  each('.pl-hx', function (hx) {
    var w = hx.querySelector('.pl-hx-world'), sec = hx.closest('.pl-hero') || hx;
    if (!w || reduce || !matchMedia('(hover:hover)').matches) return;
    var raf = 0;
    sec.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = hx.getBoundingClientRect();
        var x = (e.clientX - (r.left + r.width / 2)) / r.width, y = (e.clientY - (r.top + r.height / 2)) / r.height;
        w.style.setProperty('--tx', Math.max(-1, Math.min(1, x)) * 9 + 'deg');
        w.style.setProperty('--ty', -Math.max(-1, Math.min(1, y)) * 6 + 'deg');
      });
    });
    sec.addEventListener('pointerleave', function () { w.style.setProperty('--tx', '0deg'); w.style.setProperty('--ty', '0deg'); });
  });

  /* Layer stack: the notes take turns sliding their plate out; hover or focus picks one */
  each('[data-pl-layers]', function (sec) {
    var notes = sec.querySelectorAll('.pl-layer-note'), plates = sec.querySelectorAll('.pl-plate');
    if (!notes.length) return;
    sec.setAttribute('data-pl-live', '');
    var cur = 0, timer = 0, held = false;
    function pick(i) {
      cur = i;
      for (var j = 0; j < notes.length; j++) {
        notes[j].classList.toggle('pl-is-on', j === i);
        if (plates[j]) plates[j].classList.toggle('pl-is-out', j === i);
      }
    }
    pick(0);
    for (var k = 0; k < notes.length; k++) (function (k) {
      notes[k].tabIndex = 0;
      notes[k].addEventListener('pointerenter', function () { held = true; pick(k); });
      notes[k].addEventListener('focus', function () { held = true; pick(k); });
      notes[k].addEventListener('pointerleave', function () { held = false; });
      notes[k].addEventListener('blur', function () { held = false; });
    })(k);
    if (reduce) return;
    inView(sec, function (on) {
      clearInterval(timer);
      if (on) timer = setInterval(function () { if (!held) pick((cur + 1) % notes.length); }, 2600);
    });
  });

  /* Blueprint sheet: frames draw in when it comes into view */
  each('[data-pl-sheet]', function (sheet) {
    if (reduce || !('IntersectionObserver' in window)) return;
    var r = sheet.getBoundingClientRect();
    if (r.top < innerHeight * 0.9 && r.bottom > 0) return; // already on screen: leave it drawn
    sheet.setAttribute('data-pl-armed', '');
    var io = new IntersectionObserver(function (list) {
      if (!list[0].isIntersecting) return;
      sheet.classList.add('pl-is-drawn');
      io.disconnect();
    }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(sheet);
  });

  /* Plans: the featured plan fills with brass once it is seen */
  each('[data-pl-fill]', function (plan) {
    if (reduce || !('IntersectionObserver' in window)) return;
    var r = plan.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) return;
    plan.classList.add('pl-is-unfilled');
    var io = new IntersectionObserver(function (list) {
      if (!list[0].isIntersecting) return;
      io.disconnect();
      setTimeout(function () { plan.classList.remove('pl-is-unfilled'); }, 250);
    }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(plan);
  });

  /* Onboarding: the wire runs between the first and last pill and is lit to the scroll */
  each('[data-pl-track]', function (wrap) {
    var track = wrap.querySelector('.pl-steps'), pills = wrap.querySelectorAll('.pl-step-pill');
    var wires = wrap.querySelectorAll('.pl-wire'), lit = wrap.querySelector('.pl-wire:not(.pl-wire-base)');
    if (!track || pills.length < 2 || !lit) return;
    var th = [];
    function measure() {
      var tr = track.getBoundingClientRect(), pts = [];
      for (var i = 0; i < pills.length; i++) { var r = pills[i].getBoundingClientRect(); pts.push({ x: r.left - tr.left + r.width / 2, y: r.top - tr.top + r.height / 2 }); }
      var x0 = pts[0].x, x1 = pts[pts.length - 1].x;
      for (var j = 0; j < wires.length; j++) { wires[j].style.left = Math.round(x0) + 'px'; wires[j].style.width = Math.round(x1 - x0) + 'px'; wires[j].style.top = Math.round(pts[0].y) + 'px'; }
      th = pts.map(function (p) { return (p.x - x0) / Math.max(1, x1 - x0); });
      update();
    }
    function update() {
      if (!th.length) return;
      var max = wrap.scrollWidth - wrap.clientWidth;
      // the light reaches as far as the scroll has shown; a track that fits is fully lit
      var p = max <= 1 ? 1 : Math.min(1, Math.max(0, wrap.scrollLeft / max));
      lit.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      for (var i = 0; i < pills.length; i++) pills[i].classList.toggle('pl-is-on', p >= th[i] - 0.002);
    }
    wrap.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
    // drag to scroll with a mouse (touch and trackpads scroll natively)
    var down = null;
    wrap.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = { x: e.clientX, s: wrap.scrollLeft, moved: false }; });
    addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - down.x;
      if (!down.moved && Math.abs(dx) > 4) { down.moved = true; wrap.classList.add('pl-is-dragging'); }
      if (down.moved) wrap.scrollLeft = down.s - dx;
    });
    addEventListener('pointerup', function () { if (down) { down = null; wrap.classList.remove('pl-is-dragging'); } });
  });

  /* Team: each row opens under 900px */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.pl-person-toggle');
    if (!b) return;
    var p = b.closest('.pl-person');
    if (!p) return;
    var open = !p.classList.contains('pl-is-open');
    p.classList.toggle('pl-is-open', open);
    b.setAttribute('aria-expanded', String(open));
  });

  /* FAQ */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pl-accordion] .pl-qa-q');
    if (!b) return;
    var qa = b.closest('.pl-qa'), a = qa && qa.querySelector('.pl-qa-a');
    if (!a) return;
    var open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    a.hidden = !open;
    qa.classList.toggle('pl-is-open', open);
  });

  /* Contact: validates locally and thanks you; nothing is sent */
  each('form[data-pl-form]', function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.checkValidity()) { f.reportValidity(); return; }
      var note = f.querySelector('.pl-form-note');
      if (note) note.textContent = note.getAttribute('data-sent') || '';
      f.reset();
    });
  });
})();`;

/* ── 7. Shared SVG library: wall light, gold, the products and the portrait bust ── */
const DEFS = prefixMarkup(svgIds(el('<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">')))
  .replace("<svg ", `<svg id="${P}-defs" `);

/* ── 8. The specimen page ────────────────────────────────────────────── */
const heroFig = prefixMarkup(svgIds(local(el('<figure class="hero-fig">'))));
const CHROME = `
body{margin:0;background:var(--pl-bg)}
.sp-top{position:relative;overflow:hidden;padding:24px var(--pl-pad) 0;border-bottom:var(--pl-hair) solid var(--pl-line-strong)}
.sp-meta{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px 24px;padding-bottom:16px;border-bottom:var(--pl-hair) solid var(--pl-line)}
.sp-brand{display:inline-flex;align-items:center;gap:10px;font:700 19px/1 var(--pl-font-sans);font-stretch:var(--pl-brand-stretch);text-transform:uppercase}
.sp-brand svg{width:24px;height:16px}
.sp-hero{display:grid;grid-template-columns:minmax(0,4.4fr) minmax(0,5.6fr);gap:24px;align-items:stretch;min-height:560px}
.sp-copy{display:flex;flex-direction:column;justify-content:center;padding:clamp(28px,4vw,56px) 0}
.sp-copy h1{margin:22px 0 0;font:300 clamp(48px,6vw,104px)/.96 var(--pl-font-serif);letter-spacing:-.035em}
.sp-copy h1 em{font-style:italic;color:var(--pl-accent)}
.sp-lede{margin:24px 0 0;max-width:44ch}
.sp-swatches{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;max-width:420px;margin-top:28px}
.sp-swatches i{display:block;height:34px;border:var(--pl-hair) solid var(--pl-line)}
.sp-fighost{position:relative;min-height:0;margin-right:calc(-1 * var(--pl-pad))}
.sp-fighost .pl-hero-fig{position:absolute;inset:0;margin:0;aspect-ratio:auto}
.sp-main{padding:0 0 120px}
.sp-sec{padding:72px 0 0;scroll-margin-top:12px}
.sp-head{display:grid;grid-template-columns:minmax(0,360px) minmax(0,1fr);gap:8px 40px;align-items:end;margin:0 var(--pl-pad) 20px}
.sp-head h2{margin:10px 0 0;font:300 clamp(28px,2.8vw,40px)/1.04 var(--pl-font-serif);letter-spacing:-.02em}
.sp-note{margin:0;max-width:720px;font-size:14px;line-height:1.55;color:var(--pl-muted)}
.sp-demo{position:relative;overflow:clip;border-top:var(--pl-hair) solid var(--pl-line-strong);border-bottom:var(--pl-hair) solid var(--pl-line-strong);background:var(--pl-page)}
@media (max-width:1023px){.sp-hero{grid-template-columns:minmax(0,1fr);min-height:0}.sp-fighost{height:min(110vw,560px);margin:0 calc(-1 * var(--pl-pad))}.sp-head{grid-template-columns:minmax(0,1fr)}}
`;
const SWATCHES = ["bg", "ink", "accent", "brass", "cool", "paper", "field"];
const HEROHTML = `
<header class="sp-top">
<div class="sp-meta"><span class="sp-brand"><svg viewBox="0 0 30 20" aria-hidden="true"><use href="#${P}-mark"/></svg>${NAME}</span><span class="${P}-cap ${P}-muted">Design system · ${SLUG}@${VERSION} · ${C.length} components</span></div>
<div class="sp-hero">
<div class="sp-copy">
<div class="${P}-hero-pills"><span class="${P}-pill ${P}-pill-box ${P}-cap">A gallery for product UI</span><span class="${P}-hero-wire" aria-hidden="true"><span class="${P}-signal"></span></span><span class="${P}-pill ${P}-cap">Marble &amp; brass</span></div>
<h1>Put the product <em>on a plinth.</em></h1>
<p class="sp-lede ${P}-lead">A light, gallery-quiet language for AI products: limestone walls, light Source Serif with brass italics, wide Hubot caps on hairlines, the product console raised on a marble and brass plinth in CSS 3D, an exploded plate stack, blueprint frames and onboarding strung along a lit wire. Extracted from the Plinth AI Merchant Agents page.</p>
<div class="sp-swatches" aria-label="Core colours">${SWATCHES.map((t) => `<i title="--${P}-${t}" style="background:var(--${P}-${t})"></i>`).join("")}</div>
</div>
<div class="sp-fighost ${P}-hero">${heroFig}</div>
</div>
</header>`;

const specimen = renderSpecimen({
  name: NAME,
  slug: SLUG,
  version: VERSION,
  prefix: P,
  rootClass: P,
  labelClass: `${P}-cap ${P}-muted`,
  script: `scripts/systems/${SLUG}.mjs`,
  source: SOURCE,
  metaDescription: `The ${NAME} design system: tokens and working components extracted from the Plinth AI Merchant Agents page.`,
  defsNote: "the shared rendering library (ids under pl-): wall light, gold and brass gradients, the stacked mark, the products (coffee bag, tote, bean) and the portrait bust",
  jsNote: "the rail menu, the plinth's pointer tilt, the layer stack's plate cycle, the blueprint frames and brass fill drawing in, the lit-wire onboarding scroller, the team and FAQ toggles and the local-only form",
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
  checkClasses: ["btn", "pill", "cap", "hero", "rail", "plan", "step", "case", "shot", "sheet", "plate", "stack", "qa", "person", "hx-panel", "hx-in", "art", "lead"] });
