/**
 * COMPONENTS: single UI components you can drop into a page (a button, a card,
 * a nav, a pricing table…). Each entry is one HTML file under
 * public/component-demos/ (never under /components/, which is the section's
 * URL) with every asset inlined, so it runs opened straight from disk.
 *
 * Like prompts.ts this file stays import-free, so build tooling can read it.
 */

export interface ComponentEntry {
  slug: string;
  title: string;
  /** One sentence, like a PAGES description */
  description: string;
  added: string;
  /** What kind of component: "Button", "Pricing table"… */
  kind: string;
  /** What it is made with */
  tech: string;
  tags: string[];
  /** Third-party assets and marks, and their licences or disclaimers */
  credits: string[];
  /** The single HTML file */
  demo: string;
  /** 1200x600 still of the component */
  thumbnail: string;
}

export const components: ComponentEntry[] = [
  {
    slug: "agent-layer-stack",
    title: "Agent Layer Stack",
    description:
      "An exploded 3D stack of five plates that explains what an AI agent does after the prompt (intent, planning, reasoning, memory, action): a tour lifts each plate in turn with light pulses running between them while its headline rolls in word by word; hover or click a layer to pin it, pause the tour, or switch between dark and light",
    added: "Dec 19, 2026",
    kind: "Feature explainer",
    tech: "Canvas 2D isometric plates on a damped spring · word-by-word text reveal in CSS · auto tour with pause · dark and light themes · Archivo variable font inlined · no libraries",
    tags: ["component", "explainer", "ai", "agents", "3d", "canvas", "dark", "steps"],
    credits: ["Archivo variable font by The Archivo Project Authors (Omnibus-Type), SIL Open Font License"],
    demo: "/component-demos/agent-layer-stack.html",
    thumbnail: "/component-demos/agent-layer-stack.jpg",
  },
  {
    slug: "vertical-reel-gallery",
    title: "Vertical Reel Gallery",
    description:
      "A vertical reel of seven landscapes painted live by shaders beside a typeset index of their titles: scroll, drag or use the arrow keys and the reel springs to the next picture as it widens and the title turns bold, then click to open it full screen with its caption and prev / next",
    added: "Dec 19, 2026",
    kind: "Gallery",
    tech: "WebGL2 shaders paint every picture (two of them move) into 2D canvases · spring-driven reel with wheel, drag and keys · full-screen viewer · Fragment Mono inlined · no image files, no libraries",
    tags: ["component", "gallery", "reel", "webgl", "shader", "scroll", "lightbox", "light"],
    credits: [],
    demo: "/component-demos/vertical-reel-gallery.html",
    thumbnail: "/component-demos/vertical-reel-gallery.jpg",
  },
  {
    slug: "painted-bento-gallery",
    title: "Painted Bento Gallery",
    description:
      "A filterable portfolio gallery of fifteen architecture, interior, travel and product pictures, all painted in code: pill filters with a sliding indicator, search, sort and a bento, grid, masonry or list switch; cards tilt toward the cursor under a spotlight and open into a lightbox with arrows and swipe",
    added: "Dec 19, 2026",
    kind: "Gallery",
    tech: "Plain HTML, CSS and JS · every picture painted on canvas in web workers · bento layout with dense grid flow · 3D tilt, spotlight and clip-path reveals · Inter inlined · no image files, no libraries",
    tags: ["component", "gallery", "portfolio", "bento", "filter", "lightbox", "canvas", "light"],
    credits: [],
    demo: "/component-demos/painted-bento-gallery.html",
    thumbnail: "/component-demos/painted-bento-gallery.jpg",
  },
  {
    slug: "select-page-pagination",
    title: "Select Page Pagination",
    description:
      "A soft grey \"Select page\" control: tap the number and a white strip of page chips springs up above it with an elastic bounce; the arrows slide the strip along while the dark selected chip passes to its neighbour and the digits in the button roll to the new page",
    added: "Dec 19, 2026",
    kind: "Pagination",
    tech: "Canvas 2D on a 1080 artboard · keyframed timelines and a small state machine · elastic easing · pre-blurred layered shadows · digits as vector outlines · no libraries",
    tags: ["component", "pagination", "select", "chips", "canvas", "elastic", "light", "navigation"],
    credits: [],
    demo: "/component-demos/select-page-pagination.html",
    thumbnail: "/component-demos/select-page-pagination.jpg",
  },
  {
    slug: "leather-cardholder",
    title: "Leather Cardholder",
    description:
      "A black leather cardholder with three payment cards tucked into a stitched pocket above the running total; press a card and it slides up out of the pocket, let go or move away and it drops back in with a few small bounces",
    added: "Dec 19, 2026",
    kind: "Wallet",
    tech: "Canvas 2D on a 1080 artboard · keyframed timelines with custom easing per card · leather textures inlined · pointer and touch · no libraries",
    tags: ["component", "wallet", "cards", "fintech", "canvas", "bounce", "press", "payments"],
    credits: [],
    demo: "/component-demos/leather-cardholder.html",
    thumbnail: "/component-demos/leather-cardholder.jpg",
  },
  {
    slug: "auto-wrapping-pill-menu",
    title: "Auto-Wrapping Pill Menu",
    description:
      "A dark card of coloured pill buttons that wrap into rows like flex-wrap: tap a pill and its plus turns to a cross with an elastic snap, its rounded corners swell, and themed child pills with icons slide up into the gaps while the rows reflow and bounce",
    added: "Dec 19, 2026",
    kind: "Menu",
    tech: "One SVG built in script · labels set as Inter glyph outlines with kerning · elastic easing and staggered slide-ins · pointer and keyboard · no libraries",
    tags: ["component", "menu", "pills", "chips", "svg", "elastic", "dark", "wrap"],
    credits: [],
    demo: "/component-demos/auto-wrapping-pill-menu.html",
    thumbnail: "/component-demos/auto-wrapping-pill-menu.jpg",
  },
  {
    slug: "ai-agent-cards",
    title: "AI Agent Cards",
    description:
      "Three black folder-tab feature cards for an AI agent product, each topped with its own 3D scene in blue, red or purple; hover, tap or focus one and the picture swells and dims while a coloured light sweeps across the card",
    added: "Dec 19, 2026",
    kind: "Card set",
    tech: "CSS folder shapes and hover light · 3D scenes drawn once by a tiny software renderer into canvases · no image files · no libraries",
    tags: ["component", "cards", "features", "ai", "agents", "3d", "canvas", "hover"],
    credits: [],
    demo: "/component-demos/ai-agent-cards.html",
    thumbnail: "/component-demos/ai-agent-cards.jpg",
  },
  {
    slug: "whirl-slideshow",
    title: "Whirl Slideshow",
    description:
      "A 3D card carousel on a dark stage: five shader-painted cards fan out on a curved ring, the far ones fading and blurring, with a springy autoplay you can take over by dragging, swiping, clicking a card, scrubbing the arc below or pressing the arrow keys",
    added: "Dec 19, 2026",
    kind: "Carousel",
    tech: "CSS 3D ring driven by a spring · card art painted once by a WebGL2 shader · drag, swipe, scrub and keys · no libraries",
    tags: ["component", "carousel", "slideshow", "3d", "webgl", "shader", "dark", "drag"],
    credits: [],
    demo: "/component-demos/whirl-slideshow.html",
    thumbnail: "/component-demos/whirl-slideshow.jpg",
  },
  {
    slug: "moodboard-assembly",
    title: "Moodboard Assembly",
    description:
      "A brand moodboard that builds itself as three collaborators work live: colour-tagged cursors draw boxes, drop in gradient-mesh artwork, drag tiles into place with snapping guides and size labels, set the headline type, then hand the board over so every tile can be dragged",
    added: "Dec 19, 2026",
    kind: "Animated board",
    tech: "Timeline-driven DOM and SVG · gradient meshes drawn in code (Delaunator inlined) · drag to rearrange · nothing to install",
    tags: ["component", "moodboard", "multiplayer", "cursors", "design tool", "gradient", "drag", "animation"],
    credits: ["Delaunator 5 by Mapbox (ISC licence) triangulates the gradient meshes; its notice is kept in the file"],
    demo: "/component-demos/moodboard-assembly.html",
    thumbnail: "/component-demos/moodboard-assembly.jpg",
  },
  {
    slug: "folder-cards",
    title: "Folder Cards",
    description:
      "Three feature cards shaped like file folders, each with a tabbed paper front over its own woven-gradient cloth; hover one and a spring slides the folder down, swells the cloth and lifts a ray-marched glass or chrome shape out of it",
    added: "Dec 19, 2026",
    kind: "Card set",
    tech: "Canvas 2D woven gradients · ray-marched glass and chrome in a Web Worker · spring hover · no libraries",
    tags: ["component", "cards", "hover", "glass", "3d", "gradient", "folder", "spring"],
    credits: [],
    demo: "/component-demos/folder-cards.html",
    thumbnail: "/component-demos/folder-cards.jpg",
  },
];

export const getComponentBySlug = (slug?: string) => components.find((c) => c.slug === slug);
