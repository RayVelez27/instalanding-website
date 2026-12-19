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
