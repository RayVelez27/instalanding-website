// Extracts the Hyperlink design system from its source page.
//
//   node scripts/systems/hyperlink.mjs
//
// Reads scripts/systems/sources/hyperlink.html (never edits it) and writes
// public/systems/hyperlink/ (specimen.html, tokens.css, hyperlink.css) through
// the shared pipeline in lib.mjs. Hyperlink has no template in the library: it
// was handed over as a single page (a retro-desktop kit for a roleplay forum),
// so the source sits beside this script instead of in public/demos/.
//
// Hyperlink is a pastel desktop OS: periwinkle wallpaper on a 20px grid, paper
// windows with a squircle 35px corner, a 2px ink outline and a two-step hard
// drop shadow, and 8px pixel type set uppercase. Three things in the source
// could not ship as they were, and are swapped here:
//   - Fonts: the page hotlinked five pixel faces from a forum host with no
//     licence. They become Google Fonts with the same jobs: Press Start 2P for
//     the 8px UI, Silkscreen 700 for the outlined titles, Pixelify Sans 700 for
//     the subtitles.
//   - Icons: the page loaded the Phosphor icon font from a CDN. Its glyphs are
//     inlined as an SVG sprite (#hk-defs) from @phosphor-icons/core (MIT), saved
//     in sources/hyperlink-icons.json. The page outlined its icons with
//     -webkit-text-stroke; every text-stroke here also sets stroke/stroke-width,
//     which the sprite's non-scaling paths inherit, so icons keep the outline.
//   - The character render (a third-party image) becomes an original pixel cat
//     in a hoodie, drawn below and carried as a data URI in --hk-render.
// Everything the page pinned to the viewport (taskbar, start menu, toasts,
// shutdown screen) sits in the flow here; .hk-pinned pins the taskbar again.
import fs from "node:fs";
import path from "node:path";
import { readPage, sliceEl, root, normalizer, renderSpecimen, writeSystem } from "./lib.mjs";

const SOURCE = "scripts/systems/sources/hyperlink.html";
const { page, el, css: pageCssRaw } = readPage(SOURCE);
const ICONS = JSON.parse(fs.readFileSync(path.join(root, "scripts/systems/sources/hyperlink-icons.json"), "utf8"));
const VERSION = "1.0.0";
const P = "hk";

/* ── 0. The render: an original pixel cat, mirrored from its left half ── */
const CAT = [
  "..........", "..oo......", "..oko.....", "..okko....", ".owkkooooo", ".owwwwwwww", "owwwwwwwww", "owwwwwwwww",
  "owwoowwwww", "owwoowwwww", "owwwwwwwww", "owppwwwwwk", "owwwwwwwow", ".owwwwwwwo", "..oowwwwww", "....oooooo",
  "....obbbbb", "...obbbbbb", "..obbbbbbb", "..obbobbbb", "..obbobkkb", "..obbobkkk", "..obbobbkk", "..owwobbbk",
  "..oooobbbb", "...obbbbbb", "...obbbbbb", "...owwwwob", "...oooooo.", "..........",
];
const CAT_COLORS = { o: "#435E99", w: "#F9F9F9", k: "#F77779", p: "#F7A3B5", b: "#648AE3" };
function catSvg() {
  const rows = CAT.map((l) => {
    if (l.length !== 10) throw new Error("cat row must be 10 wide: " + l);
    return l + [...l].reverse().join("");
  });
  const paths = Object.entries(CAT_COLORS).map(([ch, col]) => {
    let d = "";
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== ch) continue;
        let n = 1;
        while (row[x + n] === ch) n++;
        d += `M${x} ${y}h${n}v1h-${n}z`;
        x += n - 1;
      }
    });
    return `<path fill='${col}' d='${d}'/>`;
  }).join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 30' shape-rendering='crispEdges'>${paths}</svg>`;
  return `url("data:image/svg+xml,${svg.replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E")}")`;
}

/* ── 1. Tokens ─────────────────────────────────────────────────────────
   Every value comes from the page's body variables and rules. One
   declaration per line; the group comments lay out the board's panels. */
const TOKENS = `/* InstaLanding design system · Hyperlink · hyperlink@${VERSION}
   Extracted from a retro-desktop forum kit (no library template)
   Fonts (Google Fonts): Press Start 2P, Silkscreen 700, Pixelify Sans 700
   Icons: Phosphor (MIT), inlined as the #hk-defs SVG sprite */
:root {
  /* Color · core */
  --hk-paper: #F9F9F9;
  --hk-ink: #435E99;
  --hk-blue: #87A8D4;
  --hk-blue-deep: #648AE3;
  --hk-pink: #FFE0EF;
  --hk-pink-deep: #F77779;
  --hk-mint: #BCE0D0;
  --hk-mint-deep: #63A88A;
  --hk-page: #DDDDDD;

  /* Color · overlays */
  --hk-sheen: rgba(240, 240, 240, .25);
  --hk-sheen-hi: rgba(240, 240, 240, .35);
  --hk-grid-line: rgba(240, 240, 240, .1);

  /* Type · families */
  --hk-font-pixel: "Press Start 2P", ui-monospace, monospace;
  --hk-font-title: "Silkscreen", "Press Start 2P", monospace;
  --hk-font-sub: "Pixelify Sans", "Silkscreen", sans-serif;

  /* Type · scale */
  --hk-display: 68px;
  --hk-display-sm: 51px;
  --hk-shout: 34px;
  --hk-section: 30px;
  --hk-stat: 24px;
  --hk-title-sm: 22px;
  --hk-menu: 16px;
  --hk-sub: 15px;
  --hk-ui: 8px;

  /* Shape · radii */
  --hk-r-window: 35px;
  --hk-r-tile: 20px;
  --hk-r-row: 16px;
  --hk-r-btn: 14px;
  --hk-r-bubble: 14px;
  --hk-r-field: 12px;
  --hk-r-chip: 10px;
  --hk-r-swatch: 9px;
  --hk-r-tail: 2px;

  /* Shape · borders */
  --hk-border: 2px;

  /* Depth · hard drops */
  --hk-shadow-window: 7px 7px 0 -4px var(--hk-blue-deep), 7px 7px 0 -2px var(--hk-ink);
  --hk-shadow-tile: 4px 4px 0 -2px var(--hk-blue-deep), 4px 4px 0 var(--hk-ink);
  --hk-shadow-btn: 3px 3px 0 var(--hk-ink);
  --hk-shadow-btn-hover: 4px 4px 0 var(--hk-ink);
  --hk-shadow-note: 4px 4px 0 var(--hk-ink);
  --hk-shadow-bar: 0 4px 0 -2px var(--hk-blue);

  /* Pattern · wallpaper */
  --hk-wallpaper: linear-gradient(to top, transparent, var(--hk-sheen)), linear-gradient(to right, transparent 19px, var(--hk-grid-line) 19px), linear-gradient(to bottom, transparent 19px, var(--hk-grid-line) 19px), var(--hk-blue);
  --hk-wallpaper-size: 100% 100%, 20px 20px, 20px 20px;

  /* Art · render */
  --hk-render: ${catSvg()};

  /* Motion · easing */
  --hk-step: steps(2);
  --hk-sway: ease-in-out;

  /* Motion · durations */
  --hk-dur-press: .12s;
  --hk-dur-hover: .15s;
  --hk-dur-toggle: .2s;
  --hk-dur-pop: .25s;
  --hk-dur-out: .3s;
  --hk-dur-flash: .35s;
  --hk-dur-wiggle: .45s;
  --hk-dur-eq: .7s;
  --hk-dur-beat: .8s;
  --hk-dur-typing: .9s;
  --hk-dur-caret: 1s;
  --hk-dur-bob: 1s;
  --hk-dur-alert: 1.2s;
  --hk-dur-badge: 5s;
  --hk-dur-marquee: 9s;
  --hk-dur-ticker: 30s;

  /* Space · layout */
  --hk-ad-w: 480px;
  --hk-ad-h: 580px;
  --hk-pad-ad: 45px;
  --hk-pad-window: 20px;
  --hk-grid-gap-y: 35px;
  --hk-grid-gap-x: 30px;
}`;

/* ── 2. The page CSS, trimmed to the system ───────────────────────────── */
function splitRules(css) {
  const out = [];
  let depth = 0, start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) { out.push(css.slice(start, i + 1).trim()); start = i + 1; }
  }
  return out.filter(Boolean);
}
const must = (css, from, to) => {
  if (!css.includes(from)) throw new Error("not found: " + from.slice(0, 70));
  return css.split(from).join(to);
};

let css = pageCssRaw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ");
// Page-only rules: the @font-face hotlinks, the body (its variables become TOKENS), the showcase column and its footer
const DROP = /^(@font-face|body|\.hyp-showcase|\.hyp-footer|\.hyp-footer i)$/;
css = splitRules(css).filter((r) => !DROP.test(r.slice(0, r.indexOf("{")).trim())).join("\n");

// The page's variables take their system names
const VARS = {
  bg1: "paper", bgInverse: "ink", baseBlue: "blue", darkBlue: "blue-deep", basePink: "pink", darkPink: "pink-deep",
  baseGreen: "mint", darkGreen: "mint-deep", pixelFont: "font-pixel", titleFont: "font-title", subtitleFont: "font-sub",
  height: "ad-h", width: "ad-w", borderRad: "r-window", borderWidth: "border", render: "render", v: "v", c: "c",
};
css = css.replace(/--([a-zA-Z][\w]*)(?![\w-])/g, (m, n) => {
  if (!(n in VARS)) throw new Error("unknown variable --" + n);
  return `--hk-${VARS[n]}`;
});

// Class names lose the page's hyp- prefix here and gain the system's in the normaliser.
// Three need a new name first: the bare frame, the 88x31 button (a class can't start
// with a digit) and the invite window's .sub, which would collide with the .hyp-sub buttons.
css = must(css, "body.hyp-still", ".ROOT.hyp-still");
css = css.replace(/\.hyp(?![\w-])/g, ".frame").replace(/\.hyp-88/g, ".b88");
css = must(css, ".hyp-window.sub", ".hyp-window.invite");
// The guidebook tabs were wired by id: wire them by position, so any number of copies work
for (const n of [1, 2, 3]) css = must(css, `#gt${n}:checked ~ .hyp-tab-panels > div:nth-child(${n})`, `.hyp-tabs > input:nth-of-type(${n}):checked ~ .hyp-tab-panels > div:nth-child(${n})`);
css = css.replace(/hyp-/g, "");
css = css.replace(/data-tip/g, "data-hk-tip");

// Things the page pinned to the viewport sit in the flow
css = must(css, ".taskbar { position:fixed;left:0;right:0;bottom:0;z-index:99;", ".taskbar { position:relative;");
css = must(css, ".window.startmenu { position:fixed; left:10px; bottom:58px;", ".window.startmenu { position:absolute; left:10px; bottom:calc(100% + 12px);");
// The ticker's negative margin cancelled the page's body margin
css = must(css, "margin:-8px -8px 0;", "margin:0;");

// Text-stroke outlined the icon font; SVG icons need stroke, which they inherit just like text-stroke
css = css.replace(/-webkit-text-stroke: ?([^;}]+?)\s*(?=[;}])/g, (m, v) => {
  const t = v.trim();
  if (t === "0") return `${m};stroke-width:0`;
  const [, w, c] = /^(\S+)\s+(.+)$/.exec(t);
  return `${m};stroke:${c};stroke-width:${w}`;
});

const lit = (s) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
const SWAPS = [
  // depth
  [lit("7px 7px 0px -4px var(--hk-blue-deep), 7px 7px 0px -2px var(--hk-ink)"), "var(--hk-shadow-window)"],
  [lit("7px 7px 0px -4px var(--hk-blue-deep),7px 7px 0px -2px var(--hk-ink)"), "var(--hk-shadow-window)"],
  [lit("4px 4px 0px -2px var(--hk-blue-deep), 4px 4px 0px var(--hk-ink)"), "var(--hk-shadow-tile)"],
  [lit("4px 4px 0 -2px var(--hk-blue-deep),4px 4px 0 var(--hk-ink)"), "var(--hk-shadow-tile)"],
  [lit(".btn:hover { transform:translate(-1px,-1px); box-shadow:4px 4px 0 var(--hk-ink)"), ".btn:hover { transform:translate(-1px,-1px); box-shadow:var(--hk-shadow-btn-hover)"],
  [lit("box-shadow:4px 4px 0 var(--hk-ink)"), "box-shadow:var(--hk-shadow-note)"],
  [lit("box-shadow:3px 3px 0 var(--hk-ink)"), "box-shadow:var(--hk-shadow-btn)"],
  [lit("0 4px 0 -2px var(--hk-blue)"), "var(--hk-shadow-bar)"],
  [lit("0 -4px 0 -2px var(--hk-blue)"), "0 calc(-1 * var(--hk-border) * 2) 0 calc(-1 * var(--hk-border)) var(--hk-blue)"],
  // the wallpaper, in the ad and on the desktop
  [lit("linear-gradient(to top,transparent,rgba(240,240,240,.25)), linear-gradient(to right,transparent 19px,rgba(240,240,240,.1) 19px), linear-gradient(to bottom,transparent 19px,rgba(240,240,240,.1) 19px), var(--hk-blue)"), "var(--hk-wallpaper)"],
  [lit("100% 100%, 20px 20px, 20px 20px"), "var(--hk-wallpaper-size)"],
  [lit("100% 100%,20px 20px,20px 20px"), "var(--hk-wallpaper-size)"],
  [lit("rgba(240,240,240,.35)"), "var(--hk-sheen-hi)"],
  [lit("rgba(188,224,208,.9)"), "color-mix(in srgb, var(--hk-mint) 90%, transparent)"],
  [lit("rgba(135,168,212,.35)"), "color-mix(in srgb, var(--hk-blue) 35%, transparent)"],
  [lit("rgba(67,94,153,.12)"), "color-mix(in srgb, var(--hk-ink) 12%, transparent)"],
  // type
  [/font:8px \/ /g, "font:var(--hk-ui) / "], [/font-size:8px/g, "font-size:var(--hk-ui)"],
  [lit("font:68px / 60px"), "font:var(--hk-display) / 60px"],
  [lit("font:51px / 50px"), "font:var(--hk-display-sm) / 50px"],
  [lit("font:34px / 40px"), "font:var(--hk-shout) / 40px"],
  [lit("font:30px / 1"), "font:var(--hk-section) / 1"],
  [lit("font:24px / 1"), "font:var(--hk-stat) / 1"],
  [/font:22px \/ /g, "font:var(--hk-title-sm) / "],
  [lit("font:16px / 1"), "font:var(--hk-menu) / 1"],
  [lit("font:15px / 1"), "font:var(--hk-sub) / 1"],
  // shape
  [lit("border-radius:14px 14px 14px 2px"), "border-radius:var(--hk-r-bubble) var(--hk-r-bubble) var(--hk-r-bubble) var(--hk-r-tail)"],
  [lit("border-radius:14px 14px 2px 14px"), "border-radius:var(--hk-r-bubble) var(--hk-r-bubble) var(--hk-r-tail) var(--hk-r-bubble)"],
  [lit("border-radius:0 14px 14px 14px"), "border-radius:0 var(--hk-r-btn) var(--hk-r-btn) var(--hk-r-btn)"],
  [lit("border-radius:12px 12px 0 0"), "border-radius:var(--hk-r-field) var(--hk-r-field) 0 0"],
  [/border-radius:14px(?=[;}])/g, "border-radius:var(--hk-r-btn)"],
  [/border-radius:12px(?=[;}])/g, "border-radius:var(--hk-r-field)"],
  [/border-radius:20px(?=[;}])/g, "border-radius:var(--hk-r-tile)"],
  [/border-radius:16px(?=[;}])/g, "border-radius:var(--hk-r-row)"],
  [/border-radius:10px(?=[;}])/g, "border-radius:var(--hk-r-chip)"],
  [/border-radius:9px(?=[;}])/g, "border-radius:var(--hk-r-swatch)"],
  // motion
  [/animation:tick 30s/g, "animation:tick var(--hk-dur-ticker)"],
  [/animation:marq 9s/g, "animation:marq var(--hk-dur-marquee)"],
  [/animation:marq 5s/g, "animation:marq var(--hk-dur-badge)"],
  [/animation:eq \.7s ease-in-out/g, "animation:eq var(--hk-dur-eq) var(--hk-sway)"],
  [/animation:bounce \.9s/g, "animation:bounce var(--hk-dur-typing)"],
  [/animation:blink 1\.2s steps\(2\)/g, "animation:blink var(--hk-dur-alert) var(--hk-step)"],
  [/animation:blink 1s steps\(2\)/g, "animation:blink var(--hk-dur-caret) var(--hk-step)"],
  [/animation:bob 1s ease-in-out/g, "animation:bob var(--hk-dur-bob) var(--hk-sway)"],
  [/animation:beat \.8s/g, "animation:beat var(--hk-dur-beat)"],
  [/animation:pop \.25s/g, "animation:pop var(--hk-dur-pop)"],
  [/animation:out \.3s/g, "animation:out var(--hk-dur-out)"],
  [/animation:wiggle \.45s/g, "animation:wiggle var(--hk-dur-wiggle)"],
  [/animation:flash \.35s/g, "animation:flash var(--hk-dur-flash)"],
  [/ \.12s/g, " var(--hk-dur-press)"], [/ \.15s/g, " var(--hk-dur-hover)"], [/(transition:(?:background|left)) \.2s/g, "$1 var(--hk-dur-toggle)"],
  // layout
  [lit("gap:35px 30px"), "gap:var(--hk-grid-gap-y) var(--hk-grid-gap-x)"],
  [lit(".window-bot { padding:20px; }"), ".window-bot { padding:var(--hk-pad-window); }"],
  [/padding:45px/g, "padding:var(--hk-pad-ad)"],
];
const missed = [];
for (const [re, to] of SWAPS) {
  if (!re.test(css)) missed.push(String(re));
  re.lastIndex = 0;
  css = css.replace(re, to);
}
if (missed.length) throw new Error("swaps found nothing: " + missed.join(" | "));

/* The root carries what the page's showcase column set for everything in it, and
   re-declares the composite tokens so a recolour on any .hk (the theme picker,
   the playground) reaches the shadows and the wallpaper too. Icons are SVG from
   the sprite; entrance animations must not freeze invisible when motion stops. */
const EXTRA = `
.ROOT { font:var(--hk-ui) / 12px var(--hk-font-pixel); text-transform:uppercase; color:var(--hk-ink); --hk-shadow-window: 7px 7px 0 -4px var(--hk-blue-deep), 7px 7px 0 -2px var(--hk-ink); --hk-shadow-tile: 4px 4px 0 -2px var(--hk-blue-deep), 4px 4px 0 var(--hk-ink); --hk-shadow-btn: 3px 3px 0 var(--hk-ink); --hk-shadow-btn-hover: 4px 4px 0 var(--hk-ink); --hk-shadow-note: 4px 4px 0 var(--hk-ink); --hk-shadow-bar: 0 4px 0 -2px var(--hk-blue); --hk-wallpaper: linear-gradient(to top, transparent, var(--hk-sheen)), linear-gradient(to right, transparent 19px, var(--hk-grid-line) 19px), linear-gradient(to bottom, transparent 19px, var(--hk-grid-line) 19px), var(--hk-blue); }
.render { background-size:68% auto; background-position:100% 100%; background-repeat:no-repeat; }
.ic { display:inline-block; font-style:normal; line-height:1; vertical-align:-.125em; }
.ic > svg { display:block; width:1em; height:1em; fill:currentColor; overflow:visible; }
.taskbar.pinned { position:fixed; left:0; right:0; bottom:0; z-index:99; }
.toasts.boxed { position:relative; right:auto; bottom:auto; z-index:auto; align-items:flex-start; }
.shutdown.boxed { position:relative; inset:auto; z-index:auto; min-height:300px; padding:30px; border:solid var(--hk-border) var(--hk-ink); border-radius:var(--hk-r-window); corner-shape:squircle; }
.screen { position:relative; min-height:440px; display:flex; flex-direction:column; justify-content:flex-end; border:solid var(--hk-border) var(--hk-ink); border-radius:var(--hk-r-window); corner-shape:squircle; overflow:hidden; background:var(--hk-wallpaper); background-size:var(--hk-wallpaper-size); box-shadow:var(--hk-shadow-window); }
.screen .taskbar { border-bottom:0; }
.ROOT.still .window.startmenu.open, .ROOT.still .task-item, .ROOT.still .tab-panels > div, .ROOT.still .window.toast { animation:none !important; }
@media (prefers-reduced-motion: reduce) {
.ROOT *, .ROOT *::before, .ROOT *::after { animation-play-state:paused !important; }
.ROOT .window.startmenu.open, .ROOT .task-item, .ROOT .tab-panels > div, .ROOT .window.toast, .ROOT .shutdown.on, .ROOT .marquee span, .ROOT .b88.v4 span { animation:none !important; }
.ROOT .marquee span, .ROOT .b88.v4 span { padding-left:0; }
}`;

/* ── 3. Markup ───────────────────────────────────────────────────────── */
const use = (name, weight) => {
  if (!ICONS[`${name}-${weight}`]) throw new Error(`icon not in the sprite: ${name}-${weight}`);
  return `<svg aria-hidden="true"><use href="#hk-i-${name}-${weight}"/></svg>`;
};
// <i class="ph-fill ph-star extra"> -> <i class="ic ic-star extra"><svg><use/></svg></i>
const iconize = (html) => html.replace(/<i class="ph-(fill|bold) ph-([a-z-]+)([^"]*)"([^>]*)><\/i>/g,
  (_, w, n, extra, attrs) => `<i class="ic ic-${n}${extra}"${attrs}>${use(n, w)}</i>`);

// Ids the page's script hooked into become classes; the rest go (only the tab radios keep theirs)
const ID_CLASS = {
  musTitle: "mus-title", musBar: "mus-bar", musCur: "mus-cur", musDur: "mus-dur", musShuf: "mus-shuf", musPrev: "mus-prev",
  musNext: "mus-next", musRep: "mus-rep", calPrev: "cal-prev", calNext: "cal-next", calTitle: "cal-title", instLog: "install-log",
  volOut: "range-out", clock: "clock",
};
const SET = { setAnim: "anim", setNotif: "notif" };
const GO = { secDesktop: ".hk-desktop", winMusic: ".hk-music", winChat: ".hk-chat", winRules: ".hk-notepad", winGuide: ".hk-tabs", winSettings: ".hk-range-wrap" };
const addClass = (tag, cls) => (/ class="/.test(tag) ? tag.replace(/ class="([^"]*)"/, ` class="$1 ${cls}"`) : tag.replace(/^<(\w+)/, `<$1 class="${cls}"`));
function prep(html) {
  let s = iconize(html);
  s = s.replace(/<[a-z0-9]+\b[^>]*? id="(\w+)"[^>]*>/gi, (tag, id) => {
    let t = tag;
    if (/^gt\d$/.test(id)) return t.replace(` id="${id}"`, ` id="hk-${id}"`);
    t = t.replace(` id="${id}"`, "");
    if (ID_CLASS[id]) t = addClass(t, ID_CLASS[id]);
    if (SET[id]) t = t.replace(/>$/, ` data-set="${SET[id]}">`);
    if (id === "shutBtn") t = t.replace(/>$/, " data-shutdown>");
    return t;
  });
  s = s.replace(/ for="gt(\d)"/g, ' for="hk-gt$1"');
  s = s.replace(/ data-go="(\w+)"/g, (_, id) => {
    if (!GO[id]) throw new Error("unknown data-go " + id);
    return ` data-go="${GO[id]}"`;
  });
  s = s.replace(/ name="(gtab|theme)"/g, ' name="hk-$1"');
  s = s.replace(/ class="([^"]*)"/g, (_, list) => {
    let cl = list.split(/\s+/).filter(Boolean);
    if (cl.includes("hyp-window") && cl.includes("sub")) cl = cl.map((c) => (c === "sub" ? "invite" : c));
    cl = cl.map((c) => (c === "hyp" ? "frame" : c === "hyp-88" ? "b88" : c.replace(/^hyp-/, "")));
    return ` class="${cl.join(" ")}"`;
  });
  s = s.replace(/ style="([^"]*)"/g, (_, v) => ` style="${v.replace(/--c:/g, "--hk-c:")}"`);
  return s;
}

/* What the page's script wrote at boot is written here at build time, with its own data:
   a December 2026 calendar, the installer part-way, the radio a minute in, the stats counted up */
const EVENTS = { 5: ["ev", "plot event: glitch week"], 12: ["ev", "plot event: arcade night"], 19: ["ev2", "activity check"], 24: ["ev", "holiday party"], 28: ["ev2", "activity check"] };
function calGrid(y, m, today) {
  const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), prev = new Date(y, m, 0).getDate();
  let h = ["s", "m", "t", "w", "t", "f", "s"].map((d) => `<span class="dow">${d}</span>`).join("");
  for (let i = 0; i < first; i++) h += `<span class="off">${prev - first + 1 + i}</span>`;
  for (let d = 1; d <= days; d++) {
    const ev = EVENTS[d];
    h += `<span${d === today ? ' class="today"' : ev ? ` class="${ev[0]}"` : ""}${ev ? ` title="${ev[1]}"` : ""}>${d}</span>`;
  }
  const rest = (7 - ((first + days) % 7)) % 7;
  for (let i = 1; i <= rest; i++) h += `<span class="off">${i}</span>`;
  return h;
}
const k = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n));

const win = (id) => el(new RegExp(`<div class="hyp-window mod[^"]*" id="${id}"`).exec(page)[0]);
const C = [];
const add = (id, label, note, markup, opts = {}) => C.push({ id, label, note, raw: prep(markup), ...opts });

const AD = (() => {
  const html = el('<div class="hyp">');
  const hidden = sliceEl(html, '<div class="hyp-window" style="display:none;">').html;
  return html.replace(hidden, "").replace(/\n\s*\n(\s*\n)+/g, "\n\n");
})();
const AFF = [...page.matchAll(/<div class="hyp-window affiliate"/g)].map((m) => sliceEl(page, m[0], m.index).html);
const TITLES = [...page.matchAll(/<h2 class="hyp-section-title"/g)].map((m) => sliceEl(page, m[0], m.index).html);

add("ticker", "Ticker", "A full-width blue strip under a 2px ink rule with a lighter drop: 8px pixel caps scrolling right to left forever, each item led by a pink star. The track holds the list twice and slides -50%, so the loop has no seam.",
  el('<div class="hyp-ticker">'));

add("ad", "Forum ad", "The signature: a 480 by 580 poster of wallpaper (periwinkle with a 20px sheen grid) in a paper frame. Windows overlap on it: the wordmark window with HYPER in pink over LINK in blue, both Silkscreen with a 2px ink outline; a blank window fading to pink; an invite with accept and decline. Two outlined folder icons, a giant cursor and the pixel cat render stand over the top.",
  AD, { defs: true });

add("affiliate", "Affiliate windows", "Small windows sized from the 88 by 31 button, at 3x: a question with accept and decline chips, and a loading window whose bar is cut into pixel blocks by a repeating gradient. The render peeks in, rotated, from behind the edges.",
  `<div>\n${AFF.join("\n")}\n</div>`, { defs: true });

add("windows", "Windows", "Every surface is a window: paper with a 2px ink outline, a 35px squircle corner, a two-step hard drop (blue, then ink) and a 25px titlebar in blue, pink or green carrying the file name and three controls. Minus rolls it up, the cards icon wiggles it, the cross closes it to the taskbar.",
  `<div class="grid">
<div class="hyp-window mod" style="width:290px;"><div class="hyp-window-top"><div>hyperlink_invite.exe</div><i class="ph-bold ph-minus"></i><i class="ph-bold ph-cards"></i><i class="ph-bold ph-x"></i></div>
<div class="hyp-window-bot">looking for a new<br>sandbox roleplay forum?<div class="hyp-sub"><div>accept invite</div><div>decline invite</div></div></div></div>
<div class="hyp-window mod pink" style="width:290px;"><div class="hyp-window-top"><div>hyperlink_affiliate.exe</div><i class="ph-bold ph-minus"></i><i class="ph-bold ph-cards"></i><i class="ph-bold ph-x"></i></div>
<div class="hyp-window-bot"><div class="hyp-aff">join our sandbox forum?<div><span>accept</span><span>decline</span></div></div></div></div>
<div class="hyp-window mod green" style="width:290px;"><div class="hyp-window-top"><div>startup_hyperlink.exe</div><i class="ph-bold ph-minus"></i><i class="ph-bold ph-cards"></i><i class="ph-bold ph-x"></i></div>
<div class="hyp-window-bot"><div class="hyp-aff2">visiting hyperlink forum...<div class="hyp-aff-load"><div></div></div></div></div></div>
</div>`, { js: true, defs: true });

add("titles", "Section titles", "Section heads are Silkscreen at 30px, blue with a 2px ink outline and 2px tracking, centred, with a pink pill tag in 8px pixel caps beside them. They stack under 600px.",
  `<div>\n${TITLES.join("\n")}\n</div>`);

add("kit", "Buttons, chips & 88x31s", "Buttons are 8px caps in a 14px squircle with a 3px hard ink shadow: they lift a pixel on hover and press flat on click (blue, pink, green, light). Chips are square-cornered and outlined; tooltips are ink labels from data-hk-tip. The 88 by 31 badges: a grid, a beating heart, a render cut-out and a marquee.",
  win("winKit"), { js: true, defs: true });

add("desktop", "Desktop", "A wallpaper panel with a grid of outlined desktop icons (white, pink, mint in turn) that hop on hover, select with a dashed label on click and open on double click; a pink sticky note taped on with mint tape and rotated 4deg, and the render standing behind.",
  el('<div class="hyp-desktop">'), { js: true, defs: true });

add("music", "Radio player", "A now-playing window: square art with the render, an equaliser of four bars bouncing out of step, a marquee title, a block progress bar and time, then shuffle, previous, a round pink play key with a hard shadow, next and repeat. It really plays through a four-track list.",
  win("winMusic").replace('<div class="hyp-music" id="hypMusic">', '<div class="hyp-music" id="hypMusic" data-sec="72" data-track="0">')
    .replace('<div id="musBar" style="width:0%">', '<div id="musBar" style="width:31%">').replace(">00:00<", ">01:12<"), { js: true, defs: true });

add("chat", "Chat", "Mint bubbles from them and pink from you, each a 14px squircle with one 2px corner for a tail and the name in pink above; a pixel-dot typing indicator; a pixel scrollbar with a pink thumb. Type below and someone answers.",
  win("winChat"), { js: true, defs: true });

add("profile", "Profile card", "A character card: the render cropped to the face in a squircle tile with a grid behind and a LV tag, the name in outlined Silkscreen, a pink subline, four stat bars cut into pixel blocks and a row of chips.",
  win("winProfile"), { defs: true });

add("alert", "Error dialog", "The pink-titlebar dialog: a blinking outlined warning icon, the message in pixel caps and a pink and a light button. Yes answers with a toast; OK closes the window.",
  win("winError"), { js: true, defs: true });

add("notepad", "Notepad", "A text window with a pink menu bar (file, edit, view, help) over ruled lines: numbered rules with pink leading-zero counters and a blinking block caret at the end.",
  win("winRules"), { defs: true });

add("calendar", "Calendar", "A green-titlebar month: the month in Pixelify Sans with an outline, caret keys in pink boxes, pink day initials, pink and mint event days (hover for the event) and today in solid blue. The carets page through months.",
  win("winCal").replace('<div class="hyp-cal" id="calGrid"></div>', `<div class="hyp-cal" id="calGrid" data-y="2026" data-m="11">${calGrid(2026, 11, 2)}</div>`)
    .replace('<span id="calTitle"></span>', '<span id="calTitle">december 2026</span>'), { js: true, defs: true });

add("staff", "Staff list", "Rows in 16px squircles, alternating paper and pink: a round avatar cropped from the render, the name over a pink role, a role icon and a status dot (online, busy, away).",
  win("winStaff"), { defs: true });

add("stats", "Stat tiles", "Four squircle tiles in pink, mint, paper and blue: an icon, the figure in outlined Silkscreen and a label. The figures count up the first time they scroll into view.",
  win("winStats").replace(/data-count="(\d+)">0</g, (_, n) => `data-count="${n}">${k(+n)}<`), { js: true, defs: true });

add("threads", "Latest threads", "A list of threads split by dashed blue rules: an outlined speech icon (pink and mint in turn), the title as a blue link that turns pink, the author and age, and a reply count in a mint box.",
  win("winThreads"), { defs: true });

add("tabs", "Guidebook tabs", "Folder tabs from radio buttons and CSS alone: blue tabs with 12px top corners, the checked one turning paper and joining the panel, and the panel popping in. Pink bold words mark the key terms.",
  win("winGuide"), { defs: true });

add("installer", "Installer", "A green window that installs forever: a bobbing outlined download icon, the percentage in Pixelify Sans, a log line and a bar of twenty blocks filling in green and blue.",
  win("winInstall").replace(">0%<", ">60%<").replace(">preparing...<", ">linking forums...<")
    .replace('<div class="hyp-blocks" id="instBlocks"></div>', `<div class="hyp-blocks" id="instBlocks">${Array.from({ length: 20 }, (_, i) => `<span${i < 12 ? ' class="on"' : ""}></span>`).join("")}</div>`),
  { js: true, defs: true });

add("login", "Login form", "Pink pixel labels over 12px squircle fields with a faint inset shadow that turn pink on focus, a square pixel checkbox that fills pink, and a full-width button. Submitting answers with a toast.",
  win("winLogin"), { js: true, defs: true });

add("settings", "Settings", "Pill switches with a round knob that slide green, a pixel range slider whose track fills pink up to a square blue thumb, and four theme swatches that tilt when chosen. Every control works: animations pauses the kit, notifications mutes the toasts, a swatch recolours the titlebars, the wallpaper and the ink.",
  win("winSettings").replace('<input type="range" class="hyp-range"', '<input type="range" class="hyp-range" style="--hk-v:60%"'), { js: true, defs: true });

const START = el('<div class="hyp-window hyp-startmenu" id="startMenu">').replace("hyp-window hyp-startmenu", "hyp-window hyp-startmenu open");
const BAR = el('<div class="hyp-taskbar">').replace(">00:00<", ">12:00<");
add("taskbar", "Taskbar & start menu", "The OS layer: a blue bar under a 2px rule with a pink START button, a strip where closed windows wait as chips, and an ink tray with wifi, sound, battery and a clock. START opens a window of a menu: the HYPER OS head, items that scroll to their window and shut down. Add .hk-pinned to fix the bar to the viewport.",
  `<div class="screen">\n${BAR.replace('<div class="hyp-taskbar">', '<div class="hyp-taskbar">\n' + START)
    .replace('<div class="hyp-task-items" id="taskItems"></div>', '<div class="hyp-task-items" id="taskItems"><button class="hyp-task-item" type="button"><i class="ph-bold ph-app-window"></i>error.exe</button></div>')}\n</div>`,
  { js: true, defs: true });

const TOAST = (icon, msg) => `<div class="hyp-window mod toast"><div class="hyp-window-top"><div>notice.exe</div><i class="ph-bold ph-x"></i></div><div class="hyp-window-bot"><div class="hyp-toast-body"><i class="ph-fill ph-${icon}"></i><span>${msg}</span></div></div></div>`;
add("toast", "Toasts", "Notices are small windows that pop in at the bottom right, wait 3.5s and slide away; the cross closes one early. Anything with data-hk-toast raises one.",
  `<div class="hyp-toasts boxed">\n${TOAST("bell-ringing", "hello from hyperlink!")}\n${TOAST("hand-waving", "welcome back, pixel!")}\n</div>`, { js: true, defs: true });

add("shutdown", "Shutdown screen", "The ending: the whole screen in ink, IT'S NOW SAFE TO TURN OFF YOUR COMPUTER in pink Silkscreen outlined in paper, and a blue line to click anywhere. The start menu's shut down raises it over the page; a click reboots.",
  el('<div class="hyp-shutdown" id="shutdown">').replace('class="hyp-shutdown"', 'class="hyp-shutdown on boxed"'), { js: true });

/* ── 4. Prefixing ────────────────────────────────────────────────────── */
const CLASSES = new Set();
for (const m of (css + EXTRA).matchAll(/\.([a-zA-Z][\w-]*)/g)) CLASSES.add(m[1]);
for (const c of C) for (const m of c.raw.matchAll(/ class="([^"]*)"/g)) for (const n of m[1].split(/\s+/)) if (n) CLASSES.add(n);
CLASSES.delete("ROOT");
for (const c of CLASSES) if (c.startsWith("hk-") || c === "hk") throw new Error("already prefixed: " + c);
const KEYFRAMES = [...new Set([...css.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]))];
const { prefixCss, prefixMarkup } = normalizer({
  prefix: P, classes: [...CLASSES], keyframes: KEYFRAMES,
  attrs: ["toast", "close", "open", "go", "count", "tip", "shutdown", "sec", "track", "y", "m", "set"],
});
for (const c of C) { c.markup = prefixMarkup(c.raw); delete c.raw; }

// Every selector sits under the root: .hk itself, or :where(.hk) in front
const ROOTED = /(^|[\s,(>+~])\.hk(?![\w-])/;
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
function rootEvery(text) {
  return splitRules(text).map((rule) => {
    const i = rule.indexOf("{");
    const prelude = rule.slice(0, i).trim();
    const body = rule.slice(i + 1, -1).trim();
    if (prelude.startsWith("@media") || prelude.startsWith("@supports")) return `${prelude} {\n${rootEvery(body)}\n}`;
    if (prelude.startsWith("@keyframes")) return rule;
    return `${splitSelectors(prelude).map((s) => (ROOTED.test(s) ? s : `:where(.hk) ${s}`)).join(", ")} { ${body} }`;
  }).join("\n");
}
const componentCss = rootEvery(prefixCss(css + "\n" + EXTRA).replace(/\.ROOT(?![\w-])/g, ".hk"));
if (/#[0-9a-f]{3,6}\b/i.test(componentCss)) throw new Error("a literal colour is left in the component CSS");

/* ── 5. Shared SVG defs: the Phosphor glyphs (MIT), as symbols ───────── */
const DEFS = `<svg id="hk-defs" width="0" height="0" aria-hidden="true" style="position: absolute">
<!-- Phosphor Icons (MIT), https://phosphoricons.com: fill and bold weights. The paths
     don't scale their stroke, so a CSS stroke-width is in screen pixels, like text-stroke. -->
<defs>
${Object.entries(ICONS).map(([id, body]) => `<symbol id="hk-i-${id}" viewBox="0 0 256 256">${body.replace(/<path /g, '<path vector-effect="non-scaling-stroke" ')}</symbol>`).join("\n")}
</defs>
</svg>`;

/* ── 6. Component script ─────────────────────────────────────────────── */
// The page's script, rewritten against classes and delegated from the document, so any
// number of copies works and components added after it loads work too
const JS = `(function () {
  'use strict';
  /* Hyperlink components, no libraries: window controls and the taskbar,
     toasts, the radio, chat, calendar, installer, settings, desktop icons,
     the start menu and the shutdown screen. */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var notifOn = true;
  function all(sel, c) { return [].slice.call((c || document).querySelectorAll(sel)); }
  function icon(n, w) { return '<i class="hk-ic hk-ic-' + n + '"><svg aria-hidden="true"><use href="#hk-i-' + n + '-' + (w || 'fill') + '"/></svg></i>'; }
  function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function rootOf(el) { return el.closest('.hk') || document.documentElement; }
  // Toasts and the shutdown screen live in their own .hk layer on <body>
  function layer(name) {
    var l = document.querySelector('.hk-' + name + '-layer');
    if (!l) { l = document.createElement('div'); l.className = 'hk hk-' + name + '-layer'; document.body.appendChild(l); }
    return l;
  }

  /* Toasts */
  function toast(msg, ic) {
    if (!notifOn) return;
    var l = layer('toast'), box = l.querySelector('.hk-toasts');
    if (!box) { box = document.createElement('div'); box.className = 'hk-toasts'; l.appendChild(box); }
    var w = document.createElement('div');
    w.className = 'hk-window hk-mod hk-toast';
    w.setAttribute('role', 'status');
    w.innerHTML = '<div class="hk-window-top"><div>notice.exe</div>' + icon('x', 'bold') + '</div>' +
      '<div class="hk-window-bot"><div class="hk-toast-body">' + icon(ic || 'bell-ringing') + '<span></span></div></div>';
    w.querySelector('span').textContent = msg;
    box.appendChild(w);
    setTimeout(function () { w.classList.add('hk-out'); setTimeout(function () { w.remove(); }, 300); }, 3500);
  }

  /* Windows: closing one parks it in the first taskbar as a chip; with no taskbar it comes back on its own */
  function restore(w) { w.style.display = ''; replay(w, 'hk-flash'); }
  function closeWin(w) {
    if (w.closest('.hk-toast-layer')) { w.remove(); return; }
    w.style.display = 'none';
    var bar = document.querySelector('.hk-task-items');
    if (!bar || w.classList.contains('hk-toast')) { setTimeout(function () { restore(w); }, 1600); return; }
    var name = (w.querySelector('.hk-window-top > div') || {}).textContent || 'window';
    var chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'hk-task-item';
    chip.innerHTML = icon('app-window', 'bold');
    chip.appendChild(document.createTextNode(name));
    chip._hkWin = w;
    bar.appendChild(chip);
  }

  /* Radio */
  var TRACKS = [['sandbox_theme.mp3 - hyperlink ost', 231], ['pixel_hearts.wav - dogica', 198], ['startup_chime.mid - hyper.exe', 164], ['rainy_server_room.ogg - glitch', 245]];
  function fmt(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function drawMusic(m) {
    var s = +m.getAttribute('data-hk-sec') || 0, t = TRACKS[+m.getAttribute('data-hk-track') || 0];
    var q = function (c) { return m.querySelector('.hk-' + c); };
    if (q('mus-bar')) q('mus-bar').style.width = (s / t[1] * 100) + '%';
    if (q('mus-cur')) q('mus-cur').textContent = fmt(s);
    if (q('mus-dur')) q('mus-dur').textContent = fmt(t[1]);
    if (q('mus-title')) q('mus-title').textContent = t[0];
  }
  function ctrlOf(m) { return m.parentNode.querySelector('.hk-music-ctrl'); }
  function load(m, i) { m.setAttribute('data-hk-track', (i + TRACKS.length) % TRACKS.length); m.setAttribute('data-hk-sec', 0); drawMusic(m); }
  function next(m) {
    var c = ctrlOf(m), shuf = c && c.querySelector('.hk-mus-shuf.hk-on');
    load(m, shuf ? Math.floor(Math.random() * TRACKS.length) : (+m.getAttribute('data-hk-track') || 0) + 1);
  }
  function setPlaying(m, on) {
    m.classList.toggle('hk-paused', !on);
    var c = ctrlOf(m), u = c && c.querySelector('.hk-play use');
    if (u) u.setAttribute('href', '#hk-i-' + (on ? 'pause' : 'play') + '-fill');
  }
  setInterval(function () {
    all('.hk-music:not(.hk-paused)').forEach(function (m) {
      if (m.closest('.hk-still')) return;
      var s = (+m.getAttribute('data-hk-sec') || 0) + 1, t = TRACKS[+m.getAttribute('data-hk-track') || 0];
      if (s >= t[1]) {
        var c = ctrlOf(m);
        if (c && c.querySelector('.hk-mus-rep.hk-on')) { next(m); return; }
        s = 0; setPlaying(m, false);
      }
      m.setAttribute('data-hk-sec', s);
      drawMusic(m);
    });
  }, 1000);

  /* Calendar */
  var MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december'];
  var EVENTS = ${JSON.stringify(EVENTS)};
  function drawCal(cal, y, m) {
    var now = new Date(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), prev = new Date(y, m, 0).getDate();
    var h = ['s','m','t','w','t','f','s'].map(function (d) { return '<span class="hk-dow">' + d + '</span>'; }).join('');
    for (var i = 0; i < first; i++) h += '<span class="hk-off">' + (prev - first + 1 + i) + '</span>';
    for (var d = 1; d <= days; d++) {
      var ev = EVENTS[d], today = d === now.getDate() && m === now.getMonth() && y === now.getFullYear();
      h += '<span' + (today ? ' class="hk-today"' : ev ? ' class="hk-' + ev[0] + '"' : '') + (ev ? ' title="' + ev[1] + '"' : '') + '>' + d + '</span>';
    }
    var rest = (7 - (first + days) % 7) % 7;
    for (var j = 1; j <= rest; j++) h += '<span class="hk-off">' + j + '</span>';
    cal.innerHTML = h;
    cal.setAttribute('data-hk-y', y);
    cal.setAttribute('data-hk-m', m);
    var head = cal.parentNode.querySelector('.hk-cal-title');
    if (head) head.textContent = MONTHS[m] + ' ' + y;
  }

  /* Installer: twenty blocks fill, hold, and start again */
  var LOGS = ['unpacking fonts.zip', 'loading dogica.ttf', 'copying renders...', 'linking forums...', 'brewing tea...', 'almost there...'];
  setInterval(function () {
    all('.hk-blocks').forEach(function (b) {
      if (b.closest('.hk-still')) return;
      var spans = all('span', b), step = b._hkStep == null ? spans.filter(function (s) { return s.classList.contains('hk-on'); }).length : b._hkStep;
      if (step > 26) step = 0;
      var n = Math.min(step, 20), bot = b.parentNode;
      spans.forEach(function (s, i) { s.classList.toggle('hk-on', i < n); });
      var pct = bot.querySelector('.hk-install-pct'), log = bot.querySelector('.hk-install-log');
      if (pct) pct.textContent = (n * 5) + '%';
      if (log) log.textContent = n === 0 ? 'preparing...' : n === 20 ? 'complete!' : LOGS[Math.floor(n / 20 * LOGS.length)];
      b._hkStep = step + 1;
    });
  }, 280);

  /* Clock */
  function tick() { all('.hk-clock').forEach(function (c) { c.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }); }
  tick(); setInterval(tick, 5000);

  /* Shutdown */
  function shutdown() {
    var l = layer('shutdown');
    l.innerHTML = '<div class="hk-shutdown hk-on"><div>it\\'s now safe to<br>turn off your computer</div>click anywhere to reboot</div>';
  }

  document.addEventListener('click', function (e) {
    var t = e.target, b, w;
    if (!t.closest) return;
    // An open start menu closes on any click outside it (its own START toggles it below)
    all('.hk-startmenu.hk-open').forEach(function (m) {
      var bar = m.closest('.hk-taskbar'), start = t.closest('.hk-start');
      if (!m.contains(t) && !(start && start.closest('.hk-taskbar') === bar)) m.classList.remove('hk-open');
    });
    if (!t.closest('.hk')) return;
    if ((b = t.closest('[data-hk-toast]'))) toast(b.getAttribute('data-hk-toast'));
    if ((b = t.closest('.hk-startmenu .hk-ic-x'))) { b.closest('.hk-startmenu').classList.remove('hk-open'); return; }
    if ((b = t.closest('.hk-window-top .hk-ic')) && (w = b.closest('.hk-window.hk-mod'))) {
      if (b.classList.contains('hk-ic-minus')) w.classList.toggle('hk-min');
      else if (b.classList.contains('hk-ic-cards')) replay(w, 'hk-wiggle');
      else if (b.classList.contains('hk-ic-x')) closeWin(w);
      return;
    }
    if ((b = t.closest('[data-hk-close]')) && (w = b.closest('.hk-window'))) { closeWin(w); return; }
    if ((b = t.closest('.hk-task-item'))) {
      if (b._hkWin) { restore(b._hkWin); b._hkWin.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      b.remove();
      return;
    }
    if ((b = t.closest('.hk-desk > div'))) {
      all(':scope > div', b.parentNode).forEach(function (d) { d.classList.toggle('hk-sel', d === b); });
      return;
    }
    if ((b = t.closest('.hk-music-ctrl .hk-play, .hk-music-ctrl .hk-ic'))) {
      var m = b.closest('.hk-music-ctrl').parentNode.querySelector('.hk-music');
      if (!m) return;
      if (b.classList.contains('hk-play')) setPlaying(m, m.classList.contains('hk-paused'));
      else if (b.classList.contains('hk-mus-next')) next(m);
      else if (b.classList.contains('hk-mus-prev')) { if ((+m.getAttribute('data-hk-sec') || 0) > 3) { m.setAttribute('data-hk-sec', 0); drawMusic(m); } else load(m, (+m.getAttribute('data-hk-track') || 0) - 1); }
      else if (b.classList.contains('hk-mus-shuf') || b.classList.contains('hk-mus-rep')) b.classList.toggle('hk-on');
      return;
    }
    if ((b = t.closest('.hk-cal-prev, .hk-cal-next'))) {
      var cal = b.closest('.hk-window-bot').querySelector('.hk-cal');
      var y = +cal.getAttribute('data-hk-y'), mo = +cal.getAttribute('data-hk-m') + (b.classList.contains('hk-cal-next') ? 1 : -1);
      if (isNaN(y)) { var n = new Date(); y = n.getFullYear(); mo = n.getMonth(); }
      drawCal(cal, y + Math.floor(mo / 12), (mo % 12 + 12) % 12);
      return;
    }
    if ((b = t.closest('.hk-start'))) {
      var menu = b.closest('.hk-taskbar') && b.closest('.hk-taskbar').querySelector('.hk-startmenu');
      if (menu) menu.classList.toggle('hk-open');
      return;
    }
    if ((b = t.closest('[data-hk-go]'))) {
      b.closest('.hk-startmenu').classList.remove('hk-open');
      var target = document.querySelector(b.getAttribute('data-hk-go'));
      if (!target) return;
      w = target.closest('.hk-window') || target;
      if (w.style.display === 'none') {
        all('.hk-task-item').forEach(function (c) { if (c._hkWin === w) c.remove(); });
        w.style.display = '';
      }
      w.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (w.classList.contains('hk-window')) replay(w, 'hk-flash');
      return;
    }
    if ((b = t.closest('[data-hk-shutdown]'))) { b.closest('.hk-startmenu').classList.remove('hk-open'); shutdown(); return; }
    if ((b = t.closest('.hk-shutdown'))) {
      if (b.classList.contains('hk-boxed')) { b.classList.remove('hk-on'); b.style.visibility = 'hidden'; setTimeout(function () { b.style.visibility = ''; b.classList.add('hk-on'); }, 1200); }
      else b.remove();
      toast('system rebooted!', 'power');
      return;
    }
  });

  document.addEventListener('dblclick', function (e) {
    var d = e.target.closest && e.target.closest('.hk-desk > div[data-hk-open]');
    if (d) toast('opening ' + d.getAttribute('data-hk-open') + '...', 'folder-open');
  });

  /* Forms never leave the page: the chat answers, the login greets */
  var REPLIES = ['omg yes!!', 'that sounds like a plot to me', 'check the guidebook for that one', 'lol same', 'you should post that in the ooc board', 'brb, the wifi is glitching again', 'welcome to the chaos :)', 'love that for you <3'];
  function addMsg(log, who, text, me) {
    var m = document.createElement('div');
    m.className = 'hk-msg' + (me ? ' hk-me' : '');
    m.innerHTML = '<b></b><p></p>';
    m.querySelector('b').textContent = who;
    m.querySelector('p').textContent = text;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f.closest || !f.closest('.hk')) return;
    e.preventDefault();
    if (f.classList.contains('hk-chat-input')) {
      var input = f.querySelector('input'), v = input.value.trim(), log = f.parentNode.querySelector('.hk-chat');
      if (!v || !log) return;
      addMsg(log, 'you', v, true);
      input.value = '';
      var typing = document.createElement('div');
      typing.className = 'hk-typing';
      typing.innerHTML = '<span></span><span></span><span></span>';
      log.appendChild(typing);
      log.scrollTop = log.scrollHeight;
      setTimeout(function () { typing.remove(); addMsg(log, 'pixel', REPLIES[Math.floor(Math.random() * REPLIES.length)]); }, 1200);
      return;
    }
    var u = f.querySelector('input:not([type])') || f.querySelector('input[type="text"]');
    var name = u ? u.value.trim() : '';
    toast(name ? 'welcome back, ' + name + '!' : 'please enter a username', name ? 'hand-waving' : 'warning');
  });

  /* Settings */
  var THEMES = {
    blue:  { '--hk-blue-deep': '#648ae3', '--hk-blue': '#87a8d4', '--hk-ink': '#435e99' },
    mint:  { '--hk-blue-deep': '#5fae8c', '--hk-blue': '#94cdb4', '--hk-ink': '#36604e' },
    grape: { '--hk-blue-deep': '#9a7fe0', '--hk-blue': '#b8a7e8', '--hk-ink': '#55438f' },
    peach: { '--hk-blue-deep': '#f0936b', '--hk-blue': '#f4b99a', '--hk-ink': '#8a4b3a' }
  };
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t.closest || !t.closest('.hk')) return;
    var set = t.getAttribute('data-hk-set');
    if (set === 'anim') rootOf(t).classList.toggle('hk-still', !t.checked);
    else if (set === 'notif') { notifOn = t.checked; if (notifOn) toast('notifications on!'); }
    else if (t.name && t.name.indexOf('hk-theme') === 0 && THEMES[t.value]) {
      var r = rootOf(t), th = THEMES[t.value];
      Object.keys(th).forEach(function (k) { r.style.setProperty(k, th[k]); });
      toast('theme set to ' + t.value, 'palette');
    }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t.classList || !t.classList.contains('hk-range')) return;
    t.style.setProperty('--hk-v', t.value + '%');
    var out = t.closest('.hk-range-wrap') && t.closest('.hk-range-wrap').querySelector('.hk-range-out');
    if (out) out.textContent = t.value + '%';
  });

  /* Stat tiles count up the first time they are seen */
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, target = +el.getAttribute('data-hk-count'), start = performance.now();
        (function step(now) {
          var p = Math.min((now - start) / 1400, 1), v = Math.round(target * (1 - Math.pow(1 - p, 3)));
          el.textContent = v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v;
          if (p < 1) requestAnimationFrame(step);
        })(start);
      });
    });
    all('[data-hk-count]').forEach(function (el) { io.observe(el); });
  }
})();`;

/* ── 7. The specimen page ────────────────────────────────────────────── */
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Silkscreen:wght@700&family=Pixelify+Sans:wght@700&display=swap" rel="stylesheet">';
const CHROME = `
body{margin:0;background:var(--hk-page)}
.hk{min-height:100vh}
.sp-top{padding:0 0 40px}
.sp-hero{display:flex;flex-direction:column;align-items:center;gap:20px;padding:56px 20px 0}
.sp-meta{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.sp-hero .hk-window{position:relative;width:min(560px,100%);box-sizing:border-box}
.sp-lede{margin:4px 20px 0;line-height:16px}
.sp-swatches{display:flex;flex-wrap:wrap;gap:8px;margin:18px 20px 4px}
.sp-swatches i{display:block;width:26px;height:26px;border:solid var(--hk-border) var(--hk-ink);border-radius:var(--hk-r-swatch);corner-shape:squircle}
.sp-main{max-width:1100px;margin:0 auto;padding:0 20px 120px}
.sp-sec{padding:56px 0;border-top:dashed var(--hk-border) var(--hk-blue);scroll-margin-top:12px}
.sp-head{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:10px 40px;margin-bottom:34px}
.sp-head h2{margin:12px 0 0;font:22px/1.1 var(--hk-font-title);color:var(--hk-blue-deep);-webkit-text-stroke:1.5px var(--hk-ink);letter-spacing:1px}
.sp-note{margin:0;max-width:640px;font:14px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;text-transform:none;color:var(--hk-ink)}
.sp-demo{position:relative}
.sp-demo > .hk-window.hk-mod{margin:0 auto}
@media (max-width:720px){.sp-head{grid-template-columns:minmax(0,1fr)}}
`;
const ic = (n, w) => `<i class="hk-ic hk-ic-${n}">${use(n, w)}</i>`;
const HERO = `
<header class="sp-top">
${C[0].markup}
<div class="sp-hero">
<div class="sp-meta"><span class="hk-chip hk-dark">InstaLanding design system</span><span class="hk-chip">hyperlink@${VERSION}</span><span class="hk-chip hk-g">${C.length} components</span></div>
<div class="hk-window hk-mod">
<div class="hk-window-top"><div>hyperlink_system.exe</div>${ic("minus", "bold")}${ic("cards", "bold")}${ic("x", "bold")}</div>
<div class="hk-window-bot">
<div class="hk-name"><div>hyper</div>link</div>
<p class="sp-lede">A pastel desktop os for communities: periwinkle wallpaper, paper windows with hard two-step drops, 8px pixel caps and outlined pixel titles. Every window opens, closes and plays.</p>
<div class="sp-swatches" aria-label="Core colours">${["paper", "ink", "blue", "blue-deep", "pink", "pink-deep", "mint", "mint-deep"].map((t) => `<i title="--hk-${t}" style="background:var(--hk-${t})"></i>`).join("")}</div>
</div>
</div>
</div>
</header>`;

const specimen = renderSpecimen({
  name: "Hyperlink",
  slug: "hyperlink",
  version: VERSION,
  prefix: P,
  rootClass: "hk",
  labelClass: "hk-label",
  script: "scripts/systems/hyperlink.mjs",
  source: SOURCE,
  metaDescription: "The Hyperlink design system: a pastel retro-desktop UI kit of windows, a taskbar, toasts and pixel type, with every component working.",
  defsNote: "the Phosphor icon glyphs (MIT) as symbols: <i class=\"hk-ic hk-ic-star\"><svg><use href=\"#hk-i-star-fill\"/></svg></i>",
  jsNote: "runs the window controls and taskbar, toasts, the radio, chat, calendar, installer, settings, desktop icons, the start menu and the shutdown screen",
  fonts: FONTS,
  tokens: TOKENS,
  componentsCss: componentCss,
  chromeCss: CHROME,
  defs: DEFS,
  heroHtml: HERO,
  components: C,
  js: JS,
});

/* ── 8. Write ────────────────────────────────────────────────────────── */
writeSystem({ slug: "hyperlink", prefix: P, rootClass: "hk", version: VERSION, tokens: TOKENS, componentsCss: componentCss, specimen, components: C,
  checkClasses: ["window", "window-top", "btn", "chip", "desk", "music", "chat", "taskbar", "toast", "ic"] });
