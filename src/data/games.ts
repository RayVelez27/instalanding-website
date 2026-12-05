/**
 * GAMES: small browser games you can play right here. Each entry is one HTML
 * file under public/game-demos/ (never under /games/, which is the dialog's
 * URL) with every asset inlined, so it runs opened straight from disk.
 *
 * Like prompts.ts this file stays import-free, so build tooling can read it.
 */

export interface GameEntry {
  slug: string;
  title: string;
  /** One sentence, like a PAGES description */
  description: string;
  added: string;
  /** What kind of game: "Arcade driving game"… */
  kind: string;
  /** What it is made with */
  tech: string;
  tags: string[];
  /** The game's controls and what each does, shown beside the live game */
  controls: { control: string; does: string }[];
  /** Third-party assets and marks, and their licences or disclaimers */
  credits: string[];
  /** The single HTML file */
  demo: string;
  /** 1200x600 still of the game */
  thumbnail: string;
}

export const games: GameEntry[] = [
  {
    slug: "the-keeper-below",
    title: "The Keeper Below",
    description:
      "A quiet pixel-art descent in a raycast 3D dungeon: walk a caped wanderer with a swinging lantern down through torchlit stone halls, gather the embers glowing in the dark, and reach the old skull that keeps the bottom, whose words change with how many embers you carried, with a minimap of where you've been and your time kept",
    added: "Dec 5, 2026",
    kind: "Exploration game",
    tech: "Canvas 2D raycaster with per-pixel lantern and torch light · pixel-art sprites · procedural Web Audio · no libraries",
    tags: ["game", "exploration", "dungeon", "pixel art", "raycaster", "3d", "story", "dark", "moody"],
    controls: [
      { control: "W ↑ · S ↓", does: "Walk forward, and step back" },
      { control: "A D · ← →", does: "Turn; click the game for mouse look" },
      { control: "Q · E", does: "Strafe left and right" },
      { control: "SHIFT", does: "Run" },
      { control: "M", does: "Show or hide the map of the halls you've seen" },
      { control: "EMBERS", does: "Walk into them to pick them up: 11 in all, and the keeper notices how many you bring" },
      { control: "SPACE · ENTER · CLICK", does: "Read on through the keeper's words; on touch, use the pad and drag to turn" },
    ],
    credits: [
      "The wanderer, the skull, its hands and the floating platform are pixel art inlined in the file; walls, floors, embers and braziers are generated in code.",
      "The drone, footsteps and chimes are synthesised with Web Audio.",
    ],
    demo: "/game-demos/the-keeper-below.html",
    thumbnail: "/game-demos/the-keeper-below.jpg",
  },
  {
    slug: "skull-and-mouse",
    title: "Skull & Mouse",
    description:
      "A moody hand-drawn arcade catch on a dark grainy field: steer a little mouse along the ground under an old horned skull whose eye reacts when a red leaf is close, catch the pale leaves and dodge the red ones as they sway down, faster and redder every fifteen seconds, with a script-lettered title menu and your best score kept",
    added: "Dec 5, 2026",
    kind: "Arcade catch game",
    tech: "Decoded Rive artwork and title menu · Canvas 2D · film grain · no libraries",
    tags: ["game", "arcade", "catch", "hand-drawn", "dark", "moody", "red"],
    controls: [
      { control: "← → · A D", does: "Run left and right" },
      { control: "DRAG · HOLD", does: "The mouse runs toward your finger or pointer" },
      { control: "PALE LEAVES", does: "Catch them: one point each" },
      { control: "RED LEAVES", does: "Dodge them: one touch ends the run. Every 15 seconds the leaves fall faster, and more of them are red" },
      { control: "P · ESC", does: "Pause; Enter or Space plays again after a run" },
    ],
    credits: [
      "The skull, the mouse, the leaves and the title menu are a Rive file decoded and drawn by a small Canvas 2D runtime in the file; no Rive runtime.",
      "Lettering in Nothing You Could Do by Kimberly Geswein (SIL Open Font License 1.1), inlined in the file.",
    ],
    demo: "/game-demos/skull-and-mouse.html",
    thumbnail: "/game-demos/skull-and-mouse.jpg",
  },
  {
    slug: "thaw-the-cube",
    title: "Thaw the Cube",
    description:
      "A ray-traced puzzle against the clock: Pipit, a round tangerine bird, is frozen in a block of glassy ice, and you turn the cube so the sun rays melt every face three times, keeping fully melted faces away from the sun and blocking the frost, across levels that get faster, with three lives and your best score kept",
    added: "Dec 5, 2026",
    kind: "3D puzzle game",
    tech: "WebGL2 ray-traced ice (refraction, Fresnel, glints) · embedded GLB model in a BVH · Web Audio · no libraries",
    tags: ["game", "puzzle", "3d", "ray tracing", "webgl", "ice", "character", "dark"],
    controls: [
      { control: "DRAG · SWIPE", does: "Turn the cube freely" },
      { control: "← ↑ → ↓ · WASD", does: "Turn the cube a quarter turn" },
      { control: "Q · E", does: "Roll it a quarter turn" },
      { control: "☀ SUN RAYS", does: "Each ray melts the face it hits: melt all six faces 3 times to free Pipit; a fully melted face lets the sun through and scorches Pipit" },
      { control: "❄ FROST", does: "Refreezes the face it hits, from level 2; block it with a face that's still frozen" },
      { control: "P · M", does: "Pause, and mute" },
    ],
    credits: [
      "Pipit is an original character, built for this game as a procedural 3D model with painted textures, in place of the third-party character in the source.",
      "The ice, the sun rays and the glints are ray traced in a WebGL2 fragment shader; the sounds are synthesised with Web Audio.",
    ],
    demo: "/game-demos/thaw-the-cube.html",
    thumbnail: "/game-demos/thaw-the-cube.jpg",
  },
  {
    slug: "fetch-run",
    title: "Fetch Run",
    description:
      "A cheerful top-down arcade drive down a painted forest road: steer a purple car with a dog hanging out of the window, scoop up the tennis balls it spots, chase golden ones and streak multipliers, and dodge the oncoming traffic across rounds that get faster, with three paw-print lives and your best score kept",
    added: "Dec 4, 2026",
    kind: "Arcade driving game",
    tech: "Decoded Rive scene and cars · Canvas 2D · inline MP3 and Web Audio · no libraries",
    tags: ["game", "arcade", "driving", "dog", "top-down", "cute", "colorful"],
    controls: [
      { control: "↑ ↓ · MOUSE · DRAG", does: "Steer across the road" },
      { control: "→ · SPACE · CLICK", does: "Floor it; ← brakes" },
      { control: "TENNIS BALLS", does: "Grab them: every 5 in a row ups your multiplier, golden balls are worth more, and a round with none missed is a perfect fetch" },
      { control: "ONCOMING CARS", does: "Dodge them: three bumps and you're out" },
      { control: "SOUND BUTTON", does: "Mute or unmute, bottom right" },
    ],
    credits: [
      "The forest road, the cars and the dog are a Rive file decoded and drawn by a small Canvas 2D runtime in the file; no Rive runtime.",
      "The ambient loop, the crash and the pass-by recordings are inline MP3, each pass-by timed to peak as the car meets yours; the ball chirps and the woof are synthesised with Web Audio.",
    ],
    demo: "/game-demos/fetch-run.html",
    thumbnail: "/game-demos/fetch-run.jpg",
  },
  {
    slug: "night-house",
    title: "Night House: Orb Hunt",
    description:
      "A cosy night-time explore in a cutaway CSS 3D house: walk a rigged cartoon hero through the living room, kitchen, bedroom and garden, with a follow camera that tilts toward your pointer, fireflies, a glowing pool and lamps, and eight floating orbs to find",
    added: "Dec 3, 2026",
    kind: "Exploration game",
    tech: "HTML + CSS 3D transforms · decoded Rive character on WebGL · procedural walk cycle · no libraries",
    tags: ["game", "explore", "isometric", "css 3d", "character", "dark", "cosy"],
    controls: [
      { control: "WASD · ← ↑ → ↓", does: "Walk, relative to the camera" },
      { control: "CLICK · TAP", does: "Walk to that spot on the floor; a ring marks where you are heading" },
      { control: "SCROLL · + −", does: "Zoom in and out, also the zoom panel in the corner; 0 resets" },
      { control: "MOUSE", does: "The camera follows you and tilts toward the pointer" },
      { control: "8 ORBS", does: "Find every glowing orb around the house and garden; trees and lamps fade when you walk behind them" },
    ],
    credits: [
      "The house grows out of Ricardo Oliva Alonso's pure-CSS 3D room (CodePen, MIT).",
      "The character is a rigged 2D figure decoded from a Rive file and drawn by a small WebGL renderer in the file; no Rive runtime.",
      "The wall prints and the TV picture are original inline SVG.",
    ],
    demo: "/game-demos/night-house.html",
    thumbnail: "/game-demos/night-house.jpg",
  },
  {
    slug: "corgi-pilot",
    title: "Corgi Pilot",
    description:
      "A cosy 3D flight down a low-poly cherry-blossom road: pick one of four corgi pilots, take the stick of their toy biplane and fly through all 24 glowing petals against the clock, with swaying trees, falling blossom, smoke puffs, a tilt-shift diorama look and your best run remembered",
    added: "Dec 3, 2026",
    kind: "3D flying game",
    tech: "HTML + CSS + three.js 0.170 (WebGL) · bloom + tilt-shift · Web Audio · everything generated in code",
    tags: ["game", "3d", "flying", "three.js", "webgl", "light", "cosy", "sound"],
    controls: [
      { control: "FLY · ENTER", does: "Takes off from the title card and starts the clock" },
      { control: "PILOT PICKER", does: "Choose Mochi, Kinako, Azuki or Yuki: the pilot's coat and the plane's paint change live" },
      { control: "W · ↑", does: "Faster" },
      { control: "S · ↓", does: "Slower" },
      { control: "A D · ← →", does: "Bank left and right" },
      { control: "SHIFT", does: "Boost" },
      { control: "ALL 24 PETALS", does: "Stops the clock and keeps your best time, then the petals return for another run" },
      { control: "M · ESC", does: "Sound on and off; Esc lands and goes back to the title card" },
      { control: "TOUCH", does: "On phones and tablets an on-screen pad appears while you fly" },
    ],
    credits: [
      "Built from the playable hero of the Game Dev Agent Landing Page in PAGES.",
      "three.js 0.170 (MIT), loaded from jsDelivr, so the game needs a connection.",
      "Fredoka and Nunito, under the SIL Open Font License.",
    ],
    demo: "/game-demos/corgi-pilot.html",
    thumbnail: "/game-demos/corgi-pilot.jpg",
  },
  {
    slug: "lighthouse",
    title: "Lighthouse: Pack the Island",
    description:
      "A cosy stacking puzzle on a tiny island at sunset: drop houses, sheds, towers, glasshouses, windmills and gardens into a 14 by 16 grid before the two-and-a-half-minute day runs out, fill whole rows to string up festoon lights, and stack house, shed, house, shed into a lone column to raise a lighthouse whose beam sweeps the sea, while the sky turns gold, rose and starry and every window lights up",
    added: "Dec 2, 2026",
    kind: "Puzzle game",
    tech: "HTML + CSS + Canvas 2D · procedural buildings · water reflections · Web Audio · no libraries",
    tags: ["game", "puzzle", "stacking", "canvas", "dark", "sunset", "cosy", "sound"],
    controls: [
      { control: "BEGIN · ENTER", does: "Starts a day from the intro card, and another one when night falls" },
      { control: "CLICK · TAP", does: "Drops the chosen building into the column you point at; the dashed ghost shows where it will land" },
      { control: "1 – 6 · SCROLL · SPACE", does: "Pick house, shed, tower, glasshouse, windmill or garden, or cycle through them" },
      { control: "RIGHT-CLICK", does: "Drops a shed, the one piece that can hang off a single neighbour" },
      { control: "HOUSE · SHED · HOUSE · SHED", does: "Stacked alone in one column, they become a lighthouse: +25, and the day ends safe instead of in a shipwreck" },
      { control: "Z · BACKSPACE", does: "Undo the last drop, also the ↶ button" },
      { control: "M · ✦", does: "Sound on and off; the ✦ button switches to lighter graphics" },
    ],
    credits: [
      "Gloock and Familjen Grotesk, under the SIL Open Font License.",
    ],
    demo: "/game-demos/lighthouse.html",
    thumbnail: "/game-demos/lighthouse.jpg",
  },
  {
    slug: "sky-dreams",
    title: "Sky Dreams",
    description:
      "An endless neon leap across a red city of black monoliths: steer from platform to platform as the speed builds, land dead centre to grow a streak and a score multiplier up to ×10, grab floating orbs in mid-air and drift through seven dream zones, from Back to the Red to Blood Moon, every 350 m, all glowing with bloom and its own synth sound",
    added: "Dec 1, 2026",
    kind: "Arcade game",
    tech: "HTML + CSS + Canvas 2D · bloom post-processing · Web Audio · no libraries",
    tags: ["game", "arcade", "endless runner", "canvas", "dark", "neon", "sound"],
    controls: [
      { control: "SPACE · CLICK · TAP", does: "Starts a run from the menu, and another one when the dream fades" },
      { control: "MOUSE · DRAG", does: "Steer left and right with the pointer, or drag on a touch screen" },
      { control: "← → · A D", does: "Steer with the keys instead" },
      { control: "LAND IN THE CENTRE", does: "A dead-centre landing builds the streak; every two in a row raise the multiplier, an off-centre one resets it" },
      { control: "M", does: "Sound on and off, also the speaker button in the corner" },
    ],
    credits: [
      "Remixed from Frank Force's JS1024 2026 entry (js1024.fun).",
      "Audiowide and Chakra Petch, under the SIL Open Font License.",
    ],
    demo: "/game-demos/sky-dreams.html",
    thumbnail: "/game-demos/sky-dreams.jpg",
  },
  {
    slug: "vespa-city",
    title: "Vespa Ride: City",
    description:
      "A side-scrolling scooter game in flat yellow and ink: book a rider from the animated intro, weave through three lanes of traffic, cones and potholes, pick riders up on the sidewalk and drop them off before your 75-second shift runs out, with every drop-off paying a fare, a fast-ride bonus and 14 more seconds, sound included and your best shift remembered",
    added: "Nov 30, 2026",
    kind: "Arcade game",
    tech: "HTML + CSS + Canvas · vector scene engine · Web Audio · no libraries",
    tags: ["game", "arcade", "driving", "canvas", "light", "sound"],
    controls: [
      { control: "ENTER · CLICK", does: "Books your first ride from the intro, and starts another shift when one ends" },
      { control: "← → · A D", does: "Ride left and right: hold to speed up, let go to slow down" },
      { control: "↑ ↓ · W S", does: "Change lanes; riders wait on the sidewalk, so pick up and drop off from the top lane, slowly" },
      { control: "SPACE", does: "Honk" },
      { control: "P · ESC", does: "Pause and resume" },
      { control: "TOUCH", does: "On phones and tablets, on-screen arrows and a Beep button appear once you ride" },
    ],
    credits: [
      "Inter, under the SIL Open Font License.",
      "The intro's book button is replayed from a Rive scene.",
      "A fan-made game: Vespa is a trademark of Piaggio & C. S.p.A., which has no connection with it.",
    ],
    demo: "/game-demos/vespa-city.html",
    thumbnail: "/game-demos/vespa-city.jpg",
  },
];

export const getGameBySlug = (slug?: string) => games.find((g) => g.slug === slug);
