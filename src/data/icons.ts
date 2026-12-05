/**
 * ICONS: animated icon sets. Each set is one HTML file that shows every icon
 * (public/icon-sets/<slug>/index.html), plus one standalone file per icon in
 * the same folder, so an icon can be copied on its own or the whole set at
 * once. Never under /icons/, which is the dialog's URL.
 *
 * Like prompts.ts this file stays import-free, so build tooling can read it.
 */

export interface IconEntry {
  /** The artboard's name in the source file, and the file name */
  id: string;
  name: string;
  /** The standalone single-icon HTML file */
  file: string;
}

export interface IconSetEntry {
  slug: string;
  title: string;
  /** One sentence, like a PAGES description */
  description: string;
  added: string;
  /** The look in a few words: "glassmorphism" */
  kind: string;
  /** What it is made with */
  tech: string;
  tags: string[];
  /** How the icons respond */
  interaction: string;
  /** The note over the live set, when it isn't "LIVE · HOVER THE ICONS" (icons that loop by themselves) */
  hint?: string;
  /** How to use one icon file, after "Each icon is its own file" */
  single: string;
  /** Third-party assets and their licences */
  credits: string[];
  /** The whole set in one file */
  demo: string;
  /** 1200x600 still of the set */
  thumbnail: string;
  icons: IconEntry[];
}

const set = (slug: string, ids: [string, string][]) =>
  ids.map(([id, name]) => ({ id, name, file: `/icon-sets/${slug}/${id}.html` }));

export const iconSets: IconSetEntry[] = [
  {
    slug: "saas-icons",
    title: "SaaS Icons",
    description:
      "Six flat badge icons for SaaS dashboards and settings screens (cloud sync, analytics, settings, security, notifications and messages), each a round dial in blue, slate, gray and mustard with a soft offset shadow, its glyph looping on its own and its face spinning a full turn when clicked",
    added: "Dec 5, 2026",
    kind: "Flat badges",
    tech: "Inline SVG built by a small script · requestAnimationFrame · no libraries, no images",
    tags: ["saas", "dashboard", "badge", "flat", "svg", "animated", "loop", "light"],
    interaction:
      "Every glyph loops on its own, one eased cycle every two seconds: the sync arrows turn round the cloud, the bars of the chart rise and fall, the gear ticks round, a glow pulses behind the lock, the bell rings and the dots in the message bubble bounce. Click an icon and its dial (the rings, ticks and markers around the glyph) spins one full turn.",
    hint: "LIVE · EACH ICON LOOPS · CLICK ONE TO SPIN IT",
    single:
      "with a transparent background, framed on the badge and its shadow: size the page or its frame to place it. A press anywhere on it spins the dial.",
    credits: ["Drawn as SVG paths and shapes by a small script in the file; no icon font or image."],
    demo: "/icon-sets/saas-icons/index.html",
    thumbnail: "/icon-sets/saas-icons.jpg",
    icons: set("saas-icons", [
      ["cloud-sync", "Cloud sync"],
      ["analytics", "Analytics"],
      ["settings", "Settings"],
      ["security", "Security"],
      ["notifications", "Notifications"],
      ["messages", "Messages"],
    ]),
  },
  {
    slug: "ecommerce-illustrations",
    title: "Animated E-commerce Illustrations",
    description:
      "Eight flat, hand-drawn shopping and money scenes on soft pastel blobs (a shopping basket, a piggy bank, a wallet, credit cards, a bank, a paper shopping bag, a barcode scanner and a shopping cart), each looping its own little story for checkout pages, empty states and fintech onboarding",
    added: "Dec 2, 2026",
    kind: "Flat illustrations",
    tech: "Decoded Rive · Canvas 2D · bones and trim paths · no libraries",
    tags: ["illustration", "e-commerce", "shopping", "fintech", "flat", "pastel", "animated", "loop", "light"],
    interaction:
      "No pointer needed: every scene loops on its own. A hand swings the basket, a coin drops into the piggy bank, notes slide in and out of the wallet, a hand shuffles its credit cards, dollar signs rise over the bank as its doors swing, the goods jostle in the bag, the scanner reads a box's barcode and the cart rolls along with speed lines.",
    hint: "LIVE · EVERY SCENE LOOPS ON ITS OWN",
    single: "with a transparent canvas: size the canvas to place it. The pastel blob behind each scene is part of the illustration.",
    credits: ["Decoded from a Rive file and redrawn by a small Canvas 2D engine inlined in each file; no Rive runtime."],
    demo: "/icon-sets/ecommerce-illustrations/index.html",
    thumbnail: "/icon-sets/ecommerce-illustrations.jpg",
    icons: set("ecommerce-illustrations", [
      ["basket", "Shopping basket"],
      ["piggy-bank", "Piggy bank"],
      ["wallet", "Wallet"],
      ["cards", "Credit cards"],
      ["bank", "Bank"],
      ["bag", "Shopping bag"],
      ["scanner", "Barcode scanner"],
      ["cart", "Shopping cart"],
    ]),
  },
  {
    slug: "faux-3d-game-icons",
    title: "Faux 3D Game Icons",
    description:
      "Six chunky game-reward icons drawn flat but moving as if in 3D (a gold skull coin, a jewelled crown, a faceted diamond, a red heart, a bone-white skull and a gold star), each turning, rocking or spinning in its own loop and bobbing above a soft coloured glow on a dark field",
    added: "Dec 2, 2026",
    kind: "Faux 3D",
    tech: "Decoded Rive · Canvas 2D · no libraries",
    tags: ["faux 3d", "game", "rewards", "gradient", "animated", "loop", "dark", "app icons"],
    interaction:
      "No pointer needed: every icon loops on its own. The coin spins on its edge to flash its skull face, the crown rocks from side to side, the diamond tilts while its sparkles twinkle, the heart turns in 3D, the skull looks left and right, and the star spins, all bobbing over glows that pulse in the icon's colour.",
    hint: "LIVE · EVERY ICON LOOPS ON ITS OWN",
    single: "with a transparent canvas: size the canvas to place it, and keep a dark page behind it, which the glow is tuned for.",
    credits: ["Decoded from a Rive file and redrawn by a small Canvas 2D engine inlined in each file; no Rive runtime."],
    demo: "/icon-sets/faux-3d-game-icons/index.html",
    thumbnail: "/icon-sets/faux-3d-game-icons.jpg",
    icons: set("faux-3d-game-icons", [
      ["coin", "Skull coin"],
      ["crown", "Crown"],
      ["diamond", "Diamond"],
      ["heart", "Heart"],
      ["skull", "Skull"],
      ["star", "Star"],
    ]),
  },
  {
    slug: "textured-mask-icons",
    title: "Textured Mask Icons",
    description:
      "Nine glossy icons cut from inline SVG masks over pure-CSS materials (a blue whirl cloud, a wooden apple, a brushed-metal robot, a velvet heart, a gold bell, a paper envelope, a lunar moon, a steel lock and a metal battery) that tilt toward the pointer, reveal a hidden detail on hover and loop it while you hold them down",
    added: "Nov 27, 2026",
    kind: "Textured masks",
    tech: "HTML + CSS masks · inline SVG · a few lines of JavaScript for the tilt",
    tags: ["css masks", "svg", "textures", "hover", "press", "3d tilt", "animated", "app icons"],
    interaction:
      "Hover an icon and it rises, tilts toward the pointer and catches a moving highlight while its hidden detail slides in: the cloud's upload arrow, the apple's sparkle, the robot's antenna, the heart's pulse line, the bell's clapper, the mail's notification dot, the moon's crescent shadow, the lock's open shackle and the battery's bolt. Hold it down and it loops: the arrow keeps lifting, the rainbow scrolls through the apple, the robot shakes, the heart beats, the bell rings, the dot bounces, the moon eclipses, the shackle rattles and the battery charges.",
    single:
      "with its masks and textures as CSS variables on :root and the tilt in a short script: size it with zoom on .tile, and keep the light page background, which the shadows and gloss are tuned for.",
    credits: ["Hand-drawn inline SVG masks and CSS gradient textures; no fonts, images or libraries."],
    demo: "/icon-sets/textured-mask-icons/index.html",
    thumbnail: "/icon-sets/textured-mask-icons.jpg",
    icons: set("textured-mask-icons", [
      ["cloud", "Cloud upload"],
      ["apple", "Apple"],
      ["robot", "Robot"],
      ["heart", "Heart"],
      ["bell", "Bell"],
      ["mail", "Mail"],
      ["moon", "Moon"],
      ["lock", "Lock"],
      ["battery", "Battery"],
    ]),
  },
  {
    slug: "healthcare-buttons",
    title: "Healthcare Buttons",
    description:
      "Six animated buttons for a patient portal (find a doctor, schedule, virtual care, refill prescription, online check-in and lab results), teal glass tiles with flat illustrations that pop a pill, bandage or syringe label on hover and act out their task on click",
    added: "Nov 26, 2026",
    kind: "Illustrated buttons",
    tech: "Decoded Rive · Canvas 2D · no libraries",
    tags: ["healthcare", "medical", "buttons", "hover", "click", "animated", "illustration"],
    interaction:
      "Hover a button and its label slides out on a capsule, bandage or syringe. Click it and it acts: the doctor becomes a map pin, the calendar gets a date circled, the laptop opens a video call, the pill bottle pops its cap, the check-in board flips, and the centrifuge lifts out a sample vial.",
    single:
      "with the button fitted to its canvas, label included: size the canvas to place it and change the page background to yours.",
    credits: [
      "Decoded from a Rive file and redrawn by a small Canvas 2D engine inlined in each file; no Rive runtime.",
      "Label font: Sofia Sans Extra Condensed, SIL Open Font License.",
    ],
    demo: "/icon-sets/healthcare-buttons/index.html",
    thumbnail: "/icon-sets/healthcare-buttons.jpg",
    icons: set("healthcare-buttons", [
      ["doctor", "Find a doctor"],
      ["schedule", "Schedule an appointment"],
      ["virtual-care", "Virtual care"],
      ["refill", "Refill prescription"],
      ["check-in", "Online check-in"],
      ["lab-results", "Lab results"],
    ]),
  },
  {
    slug: "css-software-icons",
    title: "Pure CSS Software Icons",
    description:
      "Nine software icons drawn in nothing but CSS (cloud upload, settings, terminal, code, sun, database, sync, lock and chat), white on near-black with a cyan accent, each idling on its own loop and doing its job when the pointer lands on it",
    added: "Nov 26, 2026",
    kind: "Pure CSS",
    tech: "HTML + CSS · no SVG, no JavaScript",
    tags: ["css only", "line icons", "hover", "animated", "developer", "app icons"],
    interaction:
      "Hover an icon and it performs its action: the cloud uploads, the gears whir, the terminal types a command, the code brackets spring apart, the sun blooms, the database streams data, sync spins double time, the lock opens and the chat bubble pops a reply.",
    single:
      "made of plain divs: size it with font-size on .icon, and set color on the page to your background, since the shapes are cut out of it.",
    credits: ["Hand-built CSS shapes and keyframes; no fonts, images or scripts."],
    demo: "/icon-sets/css-software-icons/index.html",
    thumbnail: "/icon-sets/css-software-icons.jpg",
    icons: set("css-software-icons", [
      ["cloud", "Cloud upload"],
      ["settings", "Settings"],
      ["terminal", "Terminal"],
      ["code", "Code"],
      ["sun", "Sun"],
      ["database", "Database"],
      ["sync", "Sync"],
      ["lock", "Lock"],
      ["chat", "Chat"],
    ]),
  },
  {
    slug: "glassmorphism-material",
    title: "Glassmorphism Material Icons",
    description:
      "Nine frosted-glass icons on a deep violet field (account, lock, picture, location pin, plant, credit card, calendar, clock and documents), each lit by a neon gradient behind the glass, that lift, glow and catch a sheen of light as the pointer passes over them",
    added: "Nov 26, 2026",
    kind: "Glassmorphism",
    tech: "Decoded Rive · Canvas 2D · no libraries",
    tags: ["glass", "gradient", "hover", "animated", "app icons"],
    interaction:
      "Hover an icon and it lifts on a soft violet halo: a spotlight follows the pointer across the glass, a sheen sweeps over it once and the rim catches the light. Each icon also plays its own state-machine animation.",
    single: "with a transparent canvas: size the canvas to place it.",
    credits: ["Decoded from a Rive file and redrawn by a small Canvas 2D engine inlined in each file; no Rive runtime."],
    demo: "/icon-sets/glassmorphism-material/index.html",
    thumbnail: "/icon-sets/glassmorphism-material.jpg",
    icons: set("glassmorphism-material", [
      ["pin", "Location pin"],
      ["card", "Credit card"],
      ["docs", "Documents"],
      ["account", "Account"],
      ["time", "Clock"],
      ["calendar", "Calendar"],
      ["key", "Lock"],
      ["pic", "Picture"],
      ["plant", "Plant"],
    ]),
  },
];

export const getIconSetBySlug = (slug?: string) => iconSets.find((s) => s.slug === slug);
