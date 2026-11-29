/**
 * A route's view (GRID, or its immersive second view: CRATE on /pages, BOOK on
 * /systems, DECK on /motion). The GRID / second-view switch above the banner
 * was removed (Nov 29, 2026), so every route shows GRID; the second views stay
 * in the code, parked, and `pick` still works if a switch comes back.
 */
import { useState } from "react";

export function useViewPref<V extends string>(_key: string, _second: V) {
  const [view, setView] = useState<"grid" | V>("grid");
  return [view, setView] as const;
}
