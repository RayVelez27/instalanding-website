/**
 * HOME's "Most Popular" block: one big tile and two beside it. The three items
 * the most people opened since launch, from PostHog (people who opened each
 * item's page or dialog, bots and MCP clients left out), as of Nov 28, 2026:
 * Brand Identity 157, Event Horizon Orbital 122, Geometry Madness 117.
 * Keys are `<kind letter>:<slug>`: v video, d product, p page, m motion,
 * s system, i icon set. A key that no longer exists is skipped and the block
 * fills up with the newest video, product and page.
 */
export const HOME_PICKS: string[] = [
  "v:brand-identity",
  "p:event-horizon-orbital-page",
  "v:geometry-madness",
];
