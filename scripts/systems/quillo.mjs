// Extracts the Quillo design system from its landing page.
//
//   node scripts/systems/quillo.mjs
//
// Reads public/demos/quillo-ai-tutor.html (never edits it) and writes
// public/systems/quillo/ (specimen.html, tokens.css, quillo.css) through the
// shared pipeline in lib.mjs. The page keeps one flat <style>; the system
// drops the document shell (html, the fixed header, the full-height hero) and
// the scroll machinery (the letter-split .split reveals, the .reveal fades and
// the statement's word-by-word lighting) and keeps every section's static
// form, which is what the page shows once those have run. The ambient loops
// (the sliding ruler, floating cursor tags, the spinning blob, blinking eyes,
// pulsing dots) stay as plain rules. The page's #loader becomes a reusable
// "thinking" bubble; its <header> and <footer> element selectors become
// classes so nothing reaches outside the root. The hero word's letter spans,
// which the page's script writes at boot, are written here, so the letters
// still hop on hover. What answers input stays in the component script: the
// mobile menu, the live clock, the draggable polaroids, the blob's eyes
// following the pointer and the reaction toggle.
import { readPage, sliceEl, normalizer, renderSpecimen, writeSystem } from "./lib.mjs";

const SOURCE = "public/demos/quillo-ai-tutor.html";
const { page, BODY, el, css: pageCss } = readPage(SOURCE);
const VERSION = "1.0.0";
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=DM+Mono:wght@400;500&family=Inter+Tight:wght@400;500;600&family=Just+Me+Again+Down+Here&display=swap" rel="stylesheet">';
if (!page.includes(FONTS.slice(0, 60))) throw new Error("font link changed on the page");

/* ── 1. Tokens ─────────────────────────────────────────────────────────
   Every value comes from the page's :root and rules. One declaration per
   line; the group comments are what the SYSTEMS board lays its panels out by. */
const TOKENS = `/* InstaLanding design system · Quillo · quillo@${VERSION}
   Extracted from https://instalanding.ai/demos/quillo-ai-tutor.html
   Fonts (Google Fonts): Archivo 900 at 118% width (display caps), Inter Tight 400-600 (text),
   DM Mono 500 (uppercase labels), Just Me Again Down Here (handwriting) */
:root {
  /* Color · core */
  --ql-ink: #111212;
  --ql-paper: #FFFFFF;
  --ql-grid: #ECECEC;
  --ql-muted: #767777;
  --ql-line: #C6C6C7;

  /* Color · accents */
  --ql-cyan: #36C5F0;
  --ql-yellow: #ECB22E;
  --ql-green: #2FBC81;
  --ql-pink: #E01E5A;
  --ql-brown: #522E29;

  /* Color · tints */
  --ql-cyan-l: #A4E5F8;
  --ql-green-l: #A1DFC5;
  --ql-pink-l: #FABED1;
  --ql-yellow-l: #F5DDA1;

  /* Color · ruler and chrome */
  --ql-chip: #E8E8E8;
  --ql-tick: #888888;
  --ql-tick-fine: #BBBBBB;
  --ql-rule: #E2E2E2;

  /* Type · families */
  --ql-font-display: "Archivo", system-ui, sans-serif;
  --ql-font-body: "Inter Tight", system-ui, sans-serif;
  --ql-font-mono: "DM Mono", ui-monospace, monospace;
  --ql-font-hand: "Just Me Again Down Here", cursive;

  /* Type · scale */
  --ql-name: clamp(72px, 14vw, 190px);
  --ql-display-xl: clamp(56px, 10vw, 120px);
  --ql-display-cta: clamp(56px, 9vw, 120px);
  --ql-statement: clamp(32px, 5.4vw, 68px);
  --ql-h3: clamp(34px, 5vw, 68px);
  --ql-lede: clamp(28px, 3.4vw, 40px);
  --ql-bubble: clamp(28px, 4vw, 40px);
  --ql-skill: clamp(22px, 3vw, 40px);
  --ql-scribble: 40px;
  --ql-scribble-sm: 32px;
  --ql-caption-hand: 24px;
  --ql-text: 16px;
  --ql-label: 15px;
  --ql-small: 14px;
  --ql-micro: 13px;
  --ql-tiny: 12px;

  /* Shape · radii */
  --ql-r-bubble: 18px;
  --ql-r-tag: 24px;
  --ql-r-avatar: 56px;
  --ql-r-panel: 32px;
  --ql-r-comment: 16px;
  --ql-r-eye: 40px;
  --ql-r-react: 4px;

  /* Shape · borders */
  --ql-hairline: 1px;
  --ql-stroke: 2px;
  --ql-select: 3px;
  --ql-handle: 16px;
  --ql-handle-sm: 12px;

  /* Depth · paper, glass and shadow */
  --ql-glass: blur(12px);
  --ql-shadow-sticker: 0 10px 24px -12px rgba(0,0,0,.35);
  --ql-shadow-note: 0 12px 24px -14px rgba(0,0,0,.4);
  --ql-shadow-photo: 0 1px 2px rgba(0,0,0,.12), 0 3px 8px -2px rgba(0,0,0,.12), 0 12px 30px -4px rgba(0,0,0,.16);
  --ql-shadow-lift: 0 30px 60px -12px rgba(0,0,0,.35);
  --ql-shadow-comment: 0 -10px 40px rgba(0,0,0,.1);

  /* Motion · easing */
  --ql-ease-spring: cubic-bezier(.34,1.56,.64,1);
  --ql-ease-swap: cubic-bezier(.76,0,.24,1);
  --ql-ease-out: cubic-bezier(.2,.7,.2,1);

  /* Motion · durations */
  --ql-dur-eye: .12s;
  --ql-dur-press: .2s;
  --ql-dur-fast: .25s;
  --ql-dur: .3s;
  --ql-dur-snap: .35s;
  --ql-dur-pop: .4s;
  --ql-dur-slide: .45s;
  --ql-dur-spring: .5s;
  --ql-dur-in: .7s;
  --ql-dur-zoom: 1.2s;
  --ql-loop-ruler: 8s;
  --ql-loop-float: 6s;
  --ql-loop-spin: 30s;

  /* Space · layout */
  --ql-pad: clamp(16px, 6vw, 100px);
  --ql-maxw: 1800px;
  --ql-nav-h: 64px;
  --ql-grid-size: 100px;
}`;

/* ── 2. Normalisation ────────────────────────────────────────────────── */
// The page's custom properties take their system names (--display -> --ql-font-display,
// the frame's local --bc/--bg -> --ql-frame-line/--ql-frame-bg, the cursor tag's --r -> --ql-tilt)
const VARS = { display: "font-display", body: "font-body", mono: "font-mono", hand: "font-hand", r: "tilt", bc: "frame-line", bg: "frame-bg", lt: "tab-left", c: "card", t: "card-ink" };
const renameVars = (s) => s.replace(/(?<![\w-])--([a-z][\w-]*)/g, (m, n) => (n.startsWith("ql-") ? m : `--ql-${VARS[n] ?? n}`));
const HEX = { "#111212": "ink", "#ececec": "grid", "#767777": "muted", "#c6c6c7": "line", "#e8e8e8": "chip", "#e2e2e2": "rule", "#fff": "paper", "#888": "tick", "#bbb": "tick-fine", "#222": "ink" };
const esc = (v) => v.replace(/[().,]/g, "\\$&");
const fs_ = (v, tok) => [new RegExp(`font-size:${esc(v)}(?=[;}])`, "g"), `font-size:var(--ql-${tok})`];
const DUR = { ".12s": "dur-eye", ".2s": "dur-press", ".25s": "dur-fast", ".3s": "dur", ".35s": "dur-snap", ".4s": "dur-pop", ".45s": "dur-slide", ".5s": "dur-spring", ".7s": "dur-in", "1.2s": "dur-zoom" };
const SWAPS = [
  fs_("clamp(72px,14vw,190px)", "name"), fs_("clamp(56px,10vw,120px)", "display-xl"), fs_("clamp(56px,9vw,120px)", "display-cta"),
  fs_("clamp(32px,5.4vw,68px)", "statement"), fs_("clamp(34px,5vw,68px)", "h3"), fs_("clamp(28px,3.4vw,40px)", "lede"),
  fs_("clamp(28px,4vw,40px)", "bubble"), fs_("clamp(22px,3vw,40px)", "skill"),
  fs_("40px", "scribble"), fs_("32px", "scribble-sm"), fs_("24px", "caption-hand"), fs_("16px", "text"), fs_("15px", "label"),
  fs_("14px", "small"), fs_("13px", "micro"), fs_("12px", "tiny"),
  [/border-radius:0 18px 18px 18px/g, "border-radius:0 var(--ql-r-bubble) var(--ql-r-bubble) var(--ql-r-bubble)"],
  [/border-radius:24px 0 24px 24px/g, "border-radius:var(--ql-r-tag) 0 var(--ql-r-tag) var(--ql-r-tag)"],
  [/border-radius:0 24px 24px 24px/g, "border-radius:0 var(--ql-r-tag) var(--ql-r-tag) var(--ql-r-tag)"],
  [/border-radius:56px 56px 56px 0/g, "border-radius:var(--ql-r-avatar) var(--ql-r-avatar) var(--ql-r-avatar) 0"],
  [/border-radius:32px/g, "border-radius:var(--ql-r-panel)"],
  [/border-radius:16px/g, "border-radius:var(--ql-r-comment)"],
  [/border-radius:40px/g, "border-radius:var(--ql-r-eye)"],
  [/border-radius:4px/g, "border-radius:var(--ql-r-react)"],
  // Selection handles: the hero box, the feature frames, then the small "hi, learner" box
  [/width:16px;height:16px;background:var\(--ql-cyan\)/g, "width:var(--ql-handle);height:var(--ql-handle);background:var(--ql-cyan)"],
  [/width:16px;height:16px;border:2px solid var\(--ql-frame-line\)/g, "width:var(--ql-handle);height:var(--ql-handle);border:2px solid var(--ql-frame-line)"],
  [/width:12px;height:12px;background:var\(--ql-paper\)/g, "width:var(--ql-handle-sm);height:var(--ql-handle-sm);background:var(--ql-paper)"],
  [/border:3px solid/g, "border:var(--ql-select) solid"],
  [/border:2px solid/g, "border:var(--ql-stroke) solid"],
  [/border(-bottom)?:1px solid/g, "border$1:var(--ql-hairline) solid"],
  [/backdrop-filter:blur\(12px\);-webkit-backdrop-filter:blur\(12px\)/g, "backdrop-filter:var(--ql-glass);-webkit-backdrop-filter:var(--ql-glass)"],
  [/box-shadow:0 10px 24px -12px rgba\(0,0,0,\.35\)/g, "box-shadow:var(--ql-shadow-sticker)"],
  [/box-shadow:0 12px 24px -14px rgba\(0,0,0,\.4\)/g, "box-shadow:var(--ql-shadow-note)"],
  [/box-shadow:0 1px 2px rgba\(0,0,0,\.12\),0 3px 8px -2px rgba\(0,0,0,\.12\),0 12px 30px -4px rgba\(0,0,0,\.16\)/g, "box-shadow:var(--ql-shadow-photo)"],
  [/box-shadow:0 30px 60px -12px rgba\(0,0,0,\.35\)/g, "box-shadow:var(--ql-shadow-lift)"],
  [/box-shadow:0 -10px 40px rgba\(0,0,0,\.1\)/g, "box-shadow:var(--ql-shadow-comment)"],
  [/cubic-bezier\(\.34,1\.56,\.64,1\)/g, "var(--ql-ease-spring)"],
  [/cubic-bezier\(\.76,0,\.24,1\)/g, "var(--ql-ease-swap)"],
  [/cubic-bezier\(\.2,\.7,\.2,1\)/g, "var(--ql-ease-out)"],
  [/transition:([^;}]*)/g, (m, v) => "transition:" + v.replace(/(^|[\s,])(1\.2s|\.\d+s)(?![\d])/g, (mm, pre, d) => pre + (DUR[d] ? `var(--ql-${DUR[d]})` : d))],
  [/animation:slide 8s/g, "animation:slide var(--ql-loop-ruler)"],
  [/animation:float 6s/g, "animation:float var(--ql-loop-float)"],
  [/animation:spin 30s/g, "animation:spin var(--ql-loop-spin)"],
  [/background-size:100px 100px/g, "background-size:var(--ql-grid-size) var(--ql-grid-size)"],
  [/height:64px;max-width:1800px/g, "height:var(--ql-nav-h);max-width:var(--ql-maxw)"],
  [/max-width:1800px/g, "max-width:var(--ql-maxw)"],
];

/* ── 3. Component CSS: the page's one <style>, minus the shell and the scroll machinery ── */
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
// Page-only parts: the document shell, the full-screen loader's own box, and the scroll reveals
const DROP = /^(:root|html|#loader|#loader\.done)$|^\.split|^\.reveal|^\.statement \.w/;
function scopeSelector(sel) {
  if (sel === "*") return ":where(.ql, .ql *)";
  if (sel === "*::before" || sel === "*::after") return `:where(.ql, .ql *)${sel.slice(1)}`;
  if (sel === "body") return ".ql";
  return sel;
}
function keep(css) {
  return splitRules(css).map((rule) => {
    const at = rule.indexOf("{");
    const prelude = rule.slice(0, at).trim();
    let body = rule.slice(at + 1, -1);
    if (prelude.startsWith("@media") || prelude.startsWith("@supports")) {
      const inner = keep(body);
      return inner ? `${prelude} {\n${inner}\n}` : "";
    }
    if (prelude.startsWith("@keyframes")) return rule;
    // The page clips sideways overflow on <body>; the root must not, or sticky cards stop sticking
    if (prelude === "body") body = body.replace(/;?overflow-x:hidden/, "");
    const parts = splitSelectors(prelude).filter((s) => !DROP.test(s)).map(scopeSelector);
    return parts.length ? `${parts.join(",\n")} {${body}}` : "";
  }).filter(Boolean).join("\n");
}
// The page styles its <header> and <footer> elements and the loader by id; the system names them by class
const pageRules = pageCss
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/#loader \./g, ".")
  .replace(/(^|[}\s,])header(?=[.{\s])/g, "$1.hdr")
  .replace(/footer \.base/g, ".base");
const base = renameVars(keep(pageRules));

/* ── 4. Markup ───────────────────────────────────────────────────────── */
// Section anchors become "#"; the script's ids become data hooks; every other id
// (the SVG sprite, each feature scene's gradients and filters) moves under ql-
const ANCHORS = "top|about|work|contact|statement|blob|panel";
const unhook = (html) => html
  .replace(/ data-(section|split)(="[^"]*")?(?=[\s>/])/g, "")
  .replace(/ class="([^"]*)"/g, (_, list) => ` class="${list.split(/\s+/).filter((c) => c && !["split", "up", "reveal"].includes(c)).join(" ")}"`)
  .replace(/ id="clock"/g, " data-clock").replace(/ id="react"/g, " data-react").replace(/ id="rc"/g, " data-count")
  .replace(new RegExp(` id="(${ANCHORS})"`, "g"), "")
  .replace(new RegExp(` href="#(${ANCHORS})"`, "g"), ' href="#"')
  .replace(/ href="mailto:[^"]*"/g, ' href="#"')
  .replace(/ id="(?!ql-)([^"]+)"/g, ' id="ql-$1"')
  .replace(/(href|xlink:href)="#(?!ql-)([^"]+)"/g, '$1="#ql-$2"')
  .replace(/url\(#(?!ql-)([^)]+)\)/g, "url(#ql-$1)")
  // inline loops on the CTA panel's shapes use the page's keyframe names
  .replace(/animation:(spin)(?=\s)/g, "animation:ql-$1")
  .replace(/var\(--([a-z][\w-]*)/g, (m) => renameVars(m));
const piece = (html, marker) => sliceEl(html, marker).html;
const asDiv = (html) => html.replace(/^<(section|footer|header)/, "<div").replace(/<\/(section|footer|header)>$/, "</div>");
const drop = (html, marker) => { const p = sliceEl(html, marker); return html.slice(0, html.indexOf(marker)) + html.slice(p.end); };

const C = [];
const add = (id, label, note, markup, opts = {}) => C.push({ id, label, note, raw: unhook(markup), ...opts });

const HEADER = el('<header id="top"');
const HERO = el('<section class="hero"');
const ABOUT = el('<section id="about"');
const WORK = el('<section class="work"');
const FOOT = el('<footer class="cta grid-bg"');
const PANEL = piece(FOOT, '<div class="panel"');

const nav = HEADER.replace(/^<header[^>]*>/, '<header class="hdr">').replace('<button class="menu-btn mono" aria-label="Menu">', '<button class="menu-btn mono" aria-label="Menu" aria-expanded="false">');
add("nav", "Header", "A frosted white bar (88% paper, 12px blur) on a hairline: the rainbow-arc logo and a divider, mono uppercase links with small glyphs that wash light cyan on hover (the current one solid cyan), round grey chips that tip and turn yellow, the owl avatar in a cyan ring and an outlined Start free button that inverts to ink with a pink heart. Under 980px the links fold into a sheet behind a Menu button whose two bars cross.",
  nav, { js: true, defs: true });

const btnMain = piece(HERO, '<a href="#contact" class="btn-main');
const btnOutline = piece(HEADER, '<a href="#contact" class="btn-outline');
const chips = HEADER.match(/<a class="chip"[^>]*>[^<]*<\/a>/g).join("");
const view = piece(WORK, '<a href="#contact" class="view');
const tags = piece(WORK, '<div class="tags mono">');
const react = piece(PANEL, '<button class="react');
add("buttons", "Buttons, chips & tags", "The main button is an ink bar with a cyan icon well: on hover a chevron slides out as its twin slides in and two pink four-point sparks spring out of opposite corners. The outline button inverts to ink. A text link is mono on a rule and opens up on hover as its arrow turns level. Tags are mono labels under a notched tab; chips are round and tip on hover; the reaction is a cyan-ringed bolt with a count that toggles.",
  `<div class="demo-pad">
<div class="demo-row">${btnMain}${btnOutline}${chips}</div>
<div class="demo-row">${view}${tags}${react}</div>
</div>`, { js: true, defs: true });

const myName = piece(HERO, '<div class="my-name hand">');
const avail = piece(HERO, '<div class="available mono">');
const clock = piece(HERO, '<div class="clock">');
const lede = piece(HERO, '<p class="lede');
const workHead = piece(WORK, '<div class="work-head">');
add("type", "Type & hand notes", "Four voices. Archivo 900 stretched to 118% in tight uppercase for the big words; Inter Tight 500 at -.03em for ledes and statements, with small drawn icons set inline at 1em; DM Mono 500 uppercase for labels, clocks and status lines (a pulsing dot); and Just Me Again Down Here for the handwritten asides, each underlined with three loose pen strokes. A yellow sticky note, tipped a few degrees, carries the one-line promise.",
  `<div class="demo-pad demo-stack">
${clock}
${myName}
${lede}
${avail}
${workHead}
</div>`, { defs: true });

const whatsUp = piece(ABOUT, '<div class="whats-up');
const nameBox = piece(HERO, '<div class="name-box">');
const handles = '<i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i>';
add("selection", "Selection boxes", "The signature: words sit inside a design tool's selection. The large box is a 3px cyan frame with four cyan handles outlined in ink; the small one is a 2px ink frame with white handles, tipped -10deg. Feature pictures take the same frame (.frame .bd) in the card's own colours. Anything can be selected: a heading, a lede, a sticker.",
  `<div class="demo-pad demo-stack">
<div class="demo-row demo-row--center">${whatsUp}<div class="name-box demo-box">${handles}<p class="lede">AI that teaches students how to think.</p></div></div>
</div>`);

// The hero word's letters, which the page's script wraps one by one at boot (they hop on hover)
const heroStatic = asDiv(HERO).replace(/(<h1 class="name display[^"]*"[^>]*>)([^<]+)(<\/h1>)/, (m, a, word, b) => a + [...word].map((ch) => `<span class="ch">${ch}</span>`).join("") + b);
add("hero", "Hero canvas", "A ruler that slides along the top, a live study clock, a handwritten greeting, then the giant wordmark in a cyan selection box with two tilted stickers on its edge; each letter hops and turns pink on hover. Below: an availability line, a lede with inline drawn icons and the main button. Two cursor tags (the yellow one pointed from the right, the pink one from the left) and two owl avatars in speech-bubble frames float around it, all on the graph-paper grid.",
  `<div class="grid-bg">${heroStatic}</div>`, { js: true, defs: true });

const tagsFloat = [piece(HERO, '<div class="cursor-tag t1'), piece(HERO, '<div class="cursor-tag t2'), piece(HERO, '<div class="bubble-avatar b1"'), piece(HERO, '<div class="bubble-avatar b2"')].join("\n");
const stickers = [piece(nameBox, '<div class="sticker s1"'), piece(nameBox, '<div class="sticker s2"')].join("\n");
add("cursors", "Cursor tags & stickers", "Multiplayer cursors from a design tool: a mono label in a bold colour block with three rounded corners and the pointer at the fourth, outlined in ink, floating slowly. The owl sits in a light speech-bubble frame. Stickers are soft tint rectangles with a drop, tipped either way, that straighten on hover. The page hides these below 980px; on their own they wrap.",
  `<div class="grid-bg demo-pad"><div class="demo-float">
${tagsFloat}
${stickers}
</div></div>`, { defs: true });

add("thinking", "Thinking bubble", "The assistant's chat bubble: cyan, a 2px ink outline, square at the top-left where the speaker is, with three ink dots bouncing in turn. The page shows it while it loads; it reads as any 'Quillo is typing' state.",
  `<div class="demo-pad demo-row demo-row--center">${el('<div class="bubble">')}</div>`);

// The page's script wraps every word of the statement in its own box, so the closing icon and its
// full stop never part; without that script they can, so they are kept together here
const aboutBoard = asDiv(drop(ABOUT, '<div class="skills')).replace(/(<span class="inl">(?:(?!<span class="inl">)[\s\S])*?<\/span>)\.(\s*<\/p>)/, '<span style="white-space:nowrap">$1.</span>$2');
add("polaroids", "Polaroid board", "A wavy pen line, a handwritten heading with an arrow, the small selection box saying hello, and two polaroids pinned at angles on the grid with handwritten captions; grab one and drag it anywhere (it straightens while carried and settles back to its tilt). The statement below sets the brand, the owl, a star and a tick inline in the sentence. Below 809px the polaroids sit side by side.",
  `<div class="grid-bg">${aboutBoard}</div>`, { js: true, defs: true });

add("skills", "Skill stickers", "Flat colour blocks in the four accents, Inter Tight 500 at up to 40px, that tip and grow on hover, alternating with square icon tiles: a dashed-border pointer, a turning dashed ring, an eye and four breathing dots.",
  `<div class="demo-pad demo-stack">${piece(ABOUT, '<div class="skills')}</div>`);

add("features", "Feature tabs", "A handwritten kicker, a giant two-line display head and a sticky note, then full-height colour cards that stack as you scroll. Each one hangs from a tab with inverted curved corners, set further right on every card (cyan, ink, yellow, pink), and holds a mono kicker, a big 500 heading, a short line, an arrow link and notched tags beside a picture drawn in SVG inside a selection frame with a file-name chip.",
  `<div class="grid-bg">${asDiv(WORK)}</div>`, { defs: true });

add("blob", "Googly blob", "A green four-lobed blob with an ink outline turns slowly; its two tall ink eyes blink every few seconds and follow the pointer anywhere on the page. Beside it a display head and a short paragraph close the page.",
  `<div class="grid-bg demo-pad">${piece(FOOT, '<div class="cta-head">')}</div>`, { js: true });

// The comment card pops in when the page's observer sees the panel; the system shows it in place
const panelStatic = PANEL.replace('<div class="panel" id="panel">', '<div class="panel in">');
add("panel", "Start panel", "A deep brown panel with a dot grid and two soft glows (yellow, pink), loose shapes turning in it, a white comment card from the owl with a reaction button, and the call to action: a huge display word in a tilted cyan selection box between two ink tiles of turning pink diamonds. On hover the box straightens, grows and its handles swell.",
  `<div class="demo-pad">${panelStatic}</div>`, { js: true, defs: true });

add("footer", "Ruler footer", "The closing strip: the sliding ruler again, then a mono base row with the copyright, a sign-off and a back-to-top link.",
  `<div class="grid-bg">${sliceEl(FOOT, '<div>\n    <div class="ruler"></div>').html}</div>`);

/* ── 5. Prefixing ────────────────────────────────────────────────────── */
// A host that sets a face on heading tags (0,0,1) would beat inheritance: match it, and every class (0,1,0) stays above it.
const EXTRA = `
h1, h2, h3, h4, h5, h6 { font-family: inherit; }
.hdr { position: relative; }
/* The page pads the hero under its fixed header; the system's header sits in flow */
.hero { padding-top: 0; }
.proj { top: 0; }
.work { padding-top: clamp(56px, 6vw, 96px); }
.demo-pad { padding: clamp(28px, 4vw, 56px) clamp(16px, 4vw, 56px); }
.demo-row { display: flex; flex-wrap: wrap; align-items: center; gap: 18px 26px; }
.demo-row + .demo-row { margin-top: 28px; }
.demo-row--center { justify-content: center; gap: 48px 64px; }
.demo-stack { display: flex; flex-direction: column; align-items: center; gap: 28px; text-align: center; }
.demo-box { padding: 24px 28px; }
.demo-stack .whats-up { margin-top: 0; }
.demo-float { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 56px 64px; padding: 36px 0; }
.demo-float .cursor-tag, .demo-float .sticker { position: relative; display: block; left: auto; right: auto; top: auto; }
.demo-float .bubble-avatar { position: relative; display: flex; left: auto; right: auto; top: auto; }
.demo-float .sticker.s1:hover, .demo-float .sticker.s2:hover { transform: rotate(0) scale(1.05); }
`;
const CLASSES = new Set();
const allCss = base + EXTRA;
for (const [, sel] of allCss.replace(/url\([^)]*\)/g, "").replace(/path\("[^"]*"\)/g, "").matchAll(/([^{};]+)\{/g)) {
  if (sel.trim().startsWith("@")) continue;
  for (const m of sel.matchAll(/\.([a-zA-Z][\w-]*)/g)) if (m[1] !== "ql" && !m[1].startsWith("ql-")) CLASSES.add(m[1]);
}
for (const c of C) for (const m of c.raw.matchAll(/ class="([^"]*)"/g)) for (const n of m[1].split(/\s+/)) if (n && !n.startsWith("ql-")) CLASSES.add(n);
// Set by the component script, not present in the markup
["open", "is-held"].forEach((c) => CLASSES.add(c));
const KEYFRAMES = ["bounce", "slide", "pulse", "ring", "float", "spin", "blink"];
const ATTRS = ["clock", "react", "count"];
const { tokenize, prefixCss, prefixMarkup: prefixRaw } = normalizer({ prefix: "ql", hex: HEX, swaps: SWAPS, classes: [...CLASSES], keyframes: KEYFRAMES, attrs: ATTRS });
const prefixMarkup = (html) => prefixRaw(html.replace(/ style="([^"]*)"/g, (_, css) => ` style="${renameVars(css)}"`));
for (const c of C) { c.markup = prefixMarkup(c.raw); delete c.raw; }

// Every selector sits under the root: .ql itself, or :where(.ql) in front
const ROOTED = /(^|[\s,(>+~])\.ql(?![\w-])/;
function rootEvery(css) {
  return splitRules(css).map((rule) => {
    const at = rule.indexOf("{");
    const prelude = rule.slice(0, at).trim();
    const body = rule.slice(at + 1, -1);
    if (prelude.startsWith("@media") || prelude.startsWith("@supports")) return `${prelude} {\n${rootEvery(body)}\n}`;
    if (prelude.startsWith("@keyframes")) return rule;
    return `${splitSelectors(prelude).map((s) => (ROOTED.test(s) ? s : `:where(.ql) ${s}`)).join(",\n")} {${body}}`;
  }).join("\n");
}
const componentCss = rootEvery(prefixCss(tokenize(base + "\n" + EXTRA))).replace(/\n{3,}/g, "\n\n").trim();

/* ── 6. The sprite ───────────────────────────────────────────────────── */
const SPRITE = sliceEl(page, '<svg width="0" height="0"', BODY).html;
const DEFS = unhook(SPRITE).replace(/^<svg /, '<svg id="ql-defs" ');

/* ── 7. Component script ─────────────────────────────────────────────── */
const JS = `(function () {
  'use strict';
  /* Quillo components, no libraries. The header menu and the reaction answer
     clicks; study clocks tick; polaroids drag with the pointer and settle back
     to their tilt; the googly blob's eyes follow the pointer. With
     prefers-reduced-motion the loops stop and every component is complete. */
  function each(scope, sel, fn) { [].forEach.call(scope.querySelectorAll(sel), fn); }

  /* Study clock: every [data-ql-clock] shows the local time */
  var fmt = window.Intl ? new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }) : null;
  function tick() { each(document, '[data-ql-clock]', function (el) { el.textContent = fmt ? fmt.format(new Date()) : new Date().toLocaleTimeString(); }); }
  tick();
  setInterval(tick, 1000);

  /* Polaroids: drag anywhere; carried at a third of their tilt, dropped back at the full tilt */
  function tilt(el) {
    var t = getComputedStyle(el).transform, m = /matrix\\(([^)]+)\\)/.exec(t);
    if (!m) return 0;
    var v = m[1].split(',').map(parseFloat);
    return Math.round(Math.atan2(v[1], v[0]) * 180 / Math.PI);
  }
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest && e.target.closest('.ql-polaroid');
    if (!el || e.button > 0) return;
    if (el._ql == null) el._ql = { x: 0, y: 0, rot: tilt(el) };
    var s = el._ql, sx = e.clientX - s.x, sy = e.clientY - s.y;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    el.style.zIndex = 10;
    function move(ev) { s.x = ev.clientX - sx; s.y = ev.clientY - sy; el.style.transform = 'translate(' + s.x + 'px,' + s.y + 'px) rotate(' + s.rot * 0.3 + 'deg)'; }
    function up() {
      el.style.transform = 'translate(' + s.x + 'px,' + s.y + 'px) rotate(' + s.rot + 'deg)';
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
    }
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });

  /* Googly eyes: each eye leans up to 10px toward the pointer */
  var frame = 0, px = 0, py = 0;
  addEventListener('pointermove', function (e) {
    px = e.clientX; py = e.clientY;
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      each(document, '.ql .ql-eye', function (eye) {
        var r = eye.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var a = Math.atan2(py - cy, px - cx), d = Math.min(10, Math.hypot(px - cx, py - cy) / 30);
        eye.style.transform = 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px)';
      });
    });
  }, { passive: true });

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest || !t.closest('.ql')) return;

    /* Header: Menu opens the links as a sheet; a link closes it */
    var menu = t.closest('.ql-menu-btn');
    if (menu) {
      var hdr = menu.closest('.ql-hdr');
      var open = hdr && hdr.classList.toggle('ql-open');
      menu.setAttribute('aria-expanded', String(!!open));
      return;
    }
    var link = t.closest('.ql-hdr.ql-open .ql-links a');
    if (link) {
      var h = link.closest('.ql-hdr'), b = h.querySelector('.ql-menu-btn');
      h.classList.remove('ql-open');
      if (b) b.setAttribute('aria-expanded', 'false');
    }

    /* Reaction: toggles your +1 on the count */
    var react = t.closest('[data-ql-react]');
    if (react) {
      var on = react.getAttribute('aria-pressed') !== 'true', count = react.querySelector('[data-ql-count]');
      if (count) {
        if (count._ql == null) count._ql = parseInt(count.textContent, 10) || 0;
        count.textContent = count._ql + (on ? 1 : 0);
      }
      react.setAttribute('aria-pressed', String(on));
      return;
    }

    var a = t.closest('a[href="#"]');
    if (a) e.preventDefault();
  });
})();`;

/* ── 8. The specimen page ────────────────────────────────────────────── */
const logo = prefixMarkup(unhook(piece(HEADER, '<a href="#top" class="logo"')));
const CHROME = `
body{margin:0;background:var(--ql-paper)}
.sp-top{padding:22px clamp(16px,4vw,56px) 72px;color:var(--ql-ink);background-image:linear-gradient(var(--ql-grid) 1px,transparent 1px),linear-gradient(90deg,var(--ql-grid) 1px,transparent 1px);background-size:var(--ql-grid-size) var(--ql-grid-size);background-position:-1px -1px}
.sp-meta{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px 24px;padding-bottom:16px;border-bottom:1px solid var(--ql-line)}
.sp-meta>span{font-family:var(--ql-font-mono);font-size:var(--ql-small);font-weight:500;letter-spacing:-.02em;text-transform:uppercase}
.sp-hero{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:40px 56px;align-items:center;margin-top:clamp(48px,7vw,96px)}
.sp-sel{position:relative;justify-self:start;border:3px solid var(--ql-cyan);padding:20px 24px 6px}
.sp-sel i{position:absolute;width:16px;height:16px;background:var(--ql-cyan);border:2px solid var(--ql-ink)}
.sp-sel i:nth-child(1){top:-9px;left:-9px}.sp-sel i:nth-child(2){top:-9px;right:-9px}.sp-sel i:nth-child(3){bottom:-9px;left:-9px}.sp-sel i:nth-child(4){bottom:-9px;right:-9px}
.sp-hero h1{margin:0;font-family:var(--ql-font-display);font-size:clamp(46px,6.6vw,104px);font-weight:900;font-stretch:118%;text-transform:uppercase;letter-spacing:-.03em;line-height:.86}
.sp-hand{display:block;margin:0 0 14px;font-family:var(--ql-font-hand);font-size:clamp(28px,2.6vw,40px);line-height:1}
.sp-hero p{margin:0;max-width:46ch;font-family:var(--ql-font-body);font-size:18px;font-weight:500;line-height:1.45;letter-spacing:-.01em}
.sp-swatches{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:24px}
.sp-swatches i{display:block;height:52px;border:2px solid var(--ql-ink)}
.sp-main{padding:0 clamp(16px,4vw,56px) 120px}
.sp-sec{padding:72px 0 0;scroll-margin-top:12px}
.sp-head{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:8px 40px;align-items:end;margin-bottom:20px}
.sp-head h2{margin:10px 0 0;font-family:var(--ql-font-display);font-size:clamp(28px,2.8vw,40px);font-weight:900;font-stretch:118%;text-transform:uppercase;line-height:.92;letter-spacing:-.03em;color:var(--ql-ink)}
.sp-label{display:inline-flex;align-items:center;gap:8px;margin:0;font-family:var(--ql-font-mono);font-size:var(--ql-small);font-weight:500;letter-spacing:-.02em;text-transform:uppercase;color:var(--ql-muted)}
.sp-label::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--ql-pink)}
.sp-note{margin:0;max-width:680px;font-family:var(--ql-font-body);font-size:15px;line-height:1.5;color:var(--ql-muted)}
.sp-demo{--ql-pad:clamp(16px,4vw,56px);position:relative;overflow:clip;background:var(--ql-paper);border:1px solid var(--ql-line)}
/* the header's sheet drops below the bar, as it does under the page's fixed header */
#c-nav .sp-demo{overflow:visible;z-index:5}
@media (max-width:900px){.sp-hero,.sp-head{grid-template-columns:minmax(0,1fr)}}
`;
const HEROHTML = `
<header class="sp-top">
<div class="sp-meta">${logo}<span>Design system · quillo@${VERSION} · ${C.length} components</span></div>
<div class="sp-hero">
<div><span class="sp-hand">a hand-made study canvas</span><div class="sp-sel"><i></i><i></i><i></i><i></i><h1>Graph paper, handles &amp; googly eyes</h1></div></div>
<div>
<p>A bright, made-by-hand learning language: white graph paper on a 100px grid, ink lines, four bold accents (cyan, yellow, green, pink) with light tints and a deep brown, wide Archivo caps held in a design tool's selection box, mono labels, handwritten asides, multiplayer cursor tags, draggable polaroids and a googly-eyed blob. Extracted from the Quillo AI Tutor page.</p>
<div class="sp-swatches" aria-label="Core colours">
<i title="--ql-cyan" style="background:var(--ql-cyan)"></i><i title="--ql-yellow" style="background:var(--ql-yellow)"></i><i title="--ql-green" style="background:var(--ql-green)"></i><i title="--ql-pink" style="background:var(--ql-pink)"></i><i title="--ql-brown" style="background:var(--ql-brown)"></i>
</div>
</div>
</div>
</header>`;
const specimen = renderSpecimen({
  name: "Quillo",
  slug: "quillo",
  version: VERSION,
  prefix: "ql",
  rootClass: "ql",
  labelClass: "sp-label",
  script: "scripts/systems/quillo.mjs",
  source: SOURCE,
  metaDescription: "The Quillo design system: tokens and working components extracted from the Quillo AI Tutor page.",
  defsNote: "the shared sprite (the owl mascot, chevron, four-point spark, steps, arrow, cursor pointer, file icon, heart; ids under ql-)",
  jsNote: "the header menu, the study clock, the draggable polaroids, the blob's pointer-following eyes and the reaction toggle",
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
writeSystem({ slug: "quillo", prefix: "ql", rootClass: "ql", version: VERSION, tokens: TOKENS, componentsCss: componentCss, specimen, components: C,
  checkClasses: ["btn-main", "btn-outline", "name-box", "polaroid", "sticker", "cursor-tag", "proj", "card", "frame", "tab", "panel", "eye", "blob", "grid-bg", "display", "mono", "hand"] });
