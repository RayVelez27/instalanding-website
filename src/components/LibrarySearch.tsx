import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import type { Item } from "@/lib/libraryItems";
import { useLibrarySearch } from "@/hooks/useLibrarySearch";
import SearchResults from "@/components/SearchResults";

/* ── search across the whole library, ⌘K / Ctrl+K (the behaviour lives in useLibrarySearch) ── */
const LibrarySearch = ({ items, autoFocus, onDone }: { items: Item[]; autoFocus?: boolean; onDone?: () => void }) => {
  const s = useLibrarySearch(items, onDone);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="home-search" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && s.setOpen(false)}>
      <Search size={15} aria-hidden="true" />
      <input
        ref={input}
        autoFocus={autoFocus}
        type="search"
        placeholder="Search pages, motion, systems…"
        aria-label="Search pages, motion and design systems"
        aria-controls="home-search-results"
        {...s.inputProps}
      />
      <kbd className="home-search-kbd" aria-hidden="true">
        ⌘ K
      </kbd>
      {s.open && s.q && (
        <SearchResults id="home-search-results" q={s.q} results={s.results} active={s.active} setActive={s.setActive} pick={s.pick} />
      )}
    </div>
  );
};

export default LibrarySearch;
