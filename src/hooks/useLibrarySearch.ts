import { useMemo, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { Item } from "@/lib/libraryItems";

/**
 * Search across the whole library, as the top bar does it, for any input: every
 * word must match somewhere in an item (title hits rank higher), up to eight
 * results, arrow keys move through them, Enter opens the highlighted one (a page
 * opens as the dialog over the current page), Escape closes. The top bar's
 * LibrarySearch and HOME's hero box both use it, so they behave the same.
 */
export const searchLibrary = (items: readonly Item[], q: string, limit = 8): Item[] => {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return items
    .filter((it) => terms.every((t) => it.words.includes(t) || it.title.toLowerCase().includes(t)))
    .map((it) => ({ it, score: terms.reduce((n, t) => n + (it.title.toLowerCase().includes(t) ? 3 : 1), 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.it);
};

/** `overlay`: every kind opens as its dialog over the current page, not only landing pages (HOME's hero) */
export const useLibrarySearch = (items: readonly Item[], onDone?: () => void, overlay = false) => {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  const results = useMemo(() => searchLibrary(items, q), [q, items]);

  const pick = (it: Item) => {
    setOpen(false);
    setQ("");
    onDone?.();
    navigate(it.to, { state: overlay || it.kind === "page" ? { backgroundLocation: location } : undefined });
  };

  /** Spread on the <input> */
  const inputProps = {
    value: q,
    role: "combobox" as const,
    "aria-expanded": open && results.length > 0,
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      setQ(e.target.value);
      setOpen(true);
      setActive(0);
    },
    onFocus: () => setOpen(true),
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => Math.min(a + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => Math.max(a - 1, 0));
      } else if (e.key === "Enter" && open && results[active]) {
        e.preventDefault();
        pick(results[active]);
      } else if (e.key === "Escape") {
        setOpen(false);
        e.currentTarget.blur();
        onDone?.();
      }
    },
  };

  return { q, setQ, open, setOpen, active, setActive, results, pick, inputProps };
};
