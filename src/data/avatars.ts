/**
 * AVATARS: characters to drop into any project. Like a design system, but for
 * one character: each entry is one HTML file (public/avatar-demos/<slug>.html,
 * never under /avatars/, which is the dialog's URL) with the art, the rig, its
 * states and a small API inside, so it runs opened straight from disk, in an
 * iframe or driven from the page around it.
 *
 * Like prompts.ts this file stays import-free, so build tooling can read it.
 */

export interface AvatarEntry {
  slug: string;
  /** The character's name */
  title: string;
  /** One sentence, like a PAGES description */
  description: string;
  added: string;
  /** What it is: "Rigged 2D mascot" */
  kind: string;
  /** What it is made with */
  tech: string;
  tags: string[];
  /** What the character does, and what sets it off */
  states: { state: string; how: string }[];
  /** Calls on the window object of the page the file runs in */
  api: { call: string; does: string }[];
  /** Query-string options on the file's URL */
  params: { param: string; does: string }[];
  /** The character's colours, as design tokens */
  palette: { name: string; hex: string }[];
  /** Third-party assets and their licences */
  credits: string[];
  /** The single HTML file */
  demo: string;
  /** 1200x600 still of the character */
  thumbnail: string;
}

export const avatars: AvatarEntry[] = [
  {
    slug: "pipit",
    title: "Pipit",
    description:
      "A round tangerine bird on a bone rig, with a leafy crest, plum legs and a golden beak, that breathes, blinks, sways, dances and looks up, its eyes following your pointer, for onboarding, empty states, chat and game UIs",
    added: "Dec 4, 2026",
    kind: "Rigged 2D mascot",
    tech: "Clay-shaded inline SVG parts on a decoded Rive rig · bones, IK and a state machine · Canvas 2D · no libraries",
    tags: ["mascot", "bird", "character", "rigged", "cute", "animated", "warm", "light"],
    states: [
      { state: "Idle", how: "The default: breathes, sways its wings and crest, shifts its weight and blinks now and then" },
      { state: "Dance", how: "A slow two-step with the wings out; a toggle, on until you turn it off" },
      { state: "Look up", how: "A one-shot glance up with closed, happy eyes, then back to what it was doing; also a click on the bird" },
      { state: "Blink", how: "A quick blink on demand, over any state" },
      { state: "Gaze", how: "The eyes and beak follow the pointer, easing back to centre when it leaves" },
    ],
    api: [
      { call: "Pipit.dance(true)", does: "Dance on; dance(false) stops" },
      { call: "Pipit.lookUp()", does: "Play the look-up glance once" },
      { call: "Pipit.blink()", does: "Blink now" },
      { call: "Pipit.look(x, y)", does: "Hold the gaze, -1..1 each way; look(null) follows the pointer again" },
      { call: "Pipit.state", does: "\"idle\", \"dance\" or \"lookUp\"" },
      { call: "postMessage({ pipit: \"dance\", value: true })", does: "The same calls from a parent page into the iframe: \"dance\", \"lookUp\", \"blink\", \"look\"" },
      { call: "{ pipit: \"state\", value }", does: "Posted to the parent page whenever the state changes, after { pipit: \"ready\" }" },
    ],
    params: [
      { param: "bg=transparent", does: "Page colour: any CSS colour, or transparent to sit on your own background" },
      { param: "ui=0", does: "Hide the control dock, for embeds" },
      { param: "dance=1", does: "Start dancing" },
      { param: "look=0", does: "Don't follow the pointer" },
      { param: "shadow=0", does: "No ground shadow" },
    ],
    palette: [
      { name: "Body", hex: "#ff9447" },
      { name: "Body light", hex: "#ffd9ad" },
      { name: "Body shade", hex: "#d9531c" },
      { name: "Wing", hex: "#f9752e" },
      { name: "Belly", hex: "#fff4e8" },
      { name: "Beak", hex: "#ffbe2e" },
      { name: "Blush", hex: "#ff6f86" },
      { name: "Legs", hex: "#57336f" },
      { name: "Eyes", hex: "#160c1c" },
      { name: "Paper", hex: "#f6efe6" },
    ],
    credits: [
      "Original character: every part is inline SVG drawn for this file, lit like soft clay with SVG filters (core shadow, bounce, rim, specular, grain) and rasterised once at 3x.",
      "The bone rig, its animations and the state machine are decoded from a Rive community file and played by a small Canvas 2D runtime in the file; no Rive runtime.",
    ],
    demo: "/avatar-demos/pipit.html",
    thumbnail: "/avatar-demos/pipit.jpg",
  },
];

export const getAvatarBySlug = (slug: string | undefined) => avatars.find((a) => a.slug === slug);
