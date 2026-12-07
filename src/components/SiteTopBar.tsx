import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import GithubButton from "@/components/GithubButton";
import ThemeToggle from "@/components/ThemeToggle";
import LibrarySearch from "@/components/LibrarySearch";
import { EVERYTHING } from "@/lib/libraryItems";

/**
 * The bar at the top of every library page: a search icon, GitHub and the
 * light/dark toggle, at the right. The icon (or ⌘K / Ctrl+K) opens the full
 * search across the library in its place; it folds back to the icon when a
 * result is picked, on Escape, or when focus leaves it with nothing typed.
 * Sticky on desktop; phones have their own search in the header.
 */
const SiteTopBar = () => {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const focusInput = () => window.requestAnimationFrame(() => wrap.current?.querySelector("input")?.focus());
  const empty = () => !wrap.current?.querySelector("input")?.value;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
        focusInput();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) window.requestAnimationFrame(() => button.current?.focus());
  };

  return (
    <div className="home-top">
      <div className="library-intro-actions">
        <div
          ref={wrap}
          className={`top-search${open ? " is-open" : ""}`}
          onBlur={(e) => {
            if (open && !e.currentTarget.contains(e.relatedTarget) && empty()) close(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && empty()) close(true);
          }}
        >
          {open ? (
            <LibrarySearch items={EVERYTHING} autoFocus onDone={() => close(false)} />
          ) : (
            <button
              ref={button}
              type="button"
              className="theme-toggle top-search-btn"
              onClick={() => {
                setOpen(true);
                focusInput();
              }}
              aria-label="Search the library"
              aria-keyshortcuts="Meta+K Control+K"
              title="Search (⌘K)"
            >
              <Search size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <GithubButton />
        <ThemeToggle />
      </div>
    </div>
  );
};

export default SiteTopBar;
