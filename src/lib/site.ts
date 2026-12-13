/** Agents are handed production URLs, never the dev server's origin. */
export const SITE_URL = "https://instalanding.ai";

/**
 * The CLI ships as the npm package `instalanding`. Until it is published, the
 * npx lines would fail, so they stay hidden. Flip this when the package is live.
 */
export const NPM_PUBLISHED = false;

/**
 * InstaLanding PRO fake-door test (src/components/ProDoor.tsx): the Lemon Squeezy
 * checkout link for the $39 refundable founder pre-order. While it is empty, the
 * pop-up offers only the waitlist.
 */
export const PRO_PREORDER_URL: string = "";
