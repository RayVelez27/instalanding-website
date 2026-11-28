import { LABEL, type Item } from "@/lib/libraryItems";

/** The dropdown under a library search (hooks/useLibrarySearch): picture, title, line and kind per result */
const SearchResults = ({
  id,
  q,
  results,
  active,
  setActive,
  pick,
  className,
}: {
  id: string;
  q: string;
  results: Item[];
  active: number;
  setActive: (i: number) => void;
  pick: (it: Item) => void;
  className?: string;
}) => (
  <ul className={`home-search-results${className ? ` ${className}` : ""}`} id={id} role="listbox">
    {results.length ? (
      results.map((it, i) => (
        <li key={it.key} role="option" aria-selected={i === active}>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(it)} onMouseEnter={() => setActive(i)}>
            <img src={it.image} alt="" loading="lazy" />
            <span>
              <b>{it.title}</b>
              <small>{it.sub}</small>
            </span>
            <em className={`home-kind-tag home-kind-tag--${it.kind}`}>
              <i aria-hidden="true" />
              {LABEL[it.kind]}
            </em>
          </button>
        </li>
      ))
    ) : (
      <li className="home-search-empty">
        Nothing for “{q}”. Try a look (“dark”, “editorial”) or a kind (“carousel”).
      </li>
    )}
  </ul>
);

export default SearchResults;
