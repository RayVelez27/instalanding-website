import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowUpRight } from "lucide-react";
import { useDemoSource } from "@/lib/demoSource";

/**
 * AGENTS, "Every file is a map": one reference build taken apart from its own
 * header comment, read live from the file so it can't drift. Left, a wireframe
 * of the page built from its `sections` line, one region lit at a time with its
 * data-section tag; right, the map (identity, then tokens, sections, scripts,
 * assets) and the first warnings from ADAPTING, under "What breaks".
 */
interface Parsed {
  title: string;
  fields: Record<string, string>;
  map: { key: string; value: string }[];
  adapting: string[];
}

/** The header's layout: "  key   value" rows, deeper-indented continuations, MAP / ADAPTING blocks, "- " bullets */
function parseHeader(code: string): Parsed | null {
  const header = code.match(/<!--([\s\S]*?)-->/)?.[1];
  if (!header || !header.includes("INSTALANDING.AI")) return null;
  const out: Parsed = { title: "", fields: {}, map: [], adapting: [] };
  let block: "top" | "map" | "adapting" = "top";
  let last: { key: string; value: string } | null = null;
  for (const raw of header.split("\n")) {
    const line = raw.replace(/\s+$/, "");
    if (!line.trim()) continue;
    if (line.includes("INSTALANDING.AI")) {
      out.title = line.replace(/.*INSTALANDING\.AI\s*·\s*/, "").trim();
      continue;
    }
    if (/^\s{2}MAP$/.test(line)) { block = "map"; last = null; continue; }
    if (/^\s{2}ADAPTING$/.test(line)) { block = "adapting"; last = null; continue; }
    if (block === "adapting") {
      const b = line.match(/^\s{2}-\s+(.*)$/);
      if (b) out.adapting.push(b[1]);
      else if (out.adapting.length) out.adapting[out.adapting.length - 1] += " " + line.trim();
      continue;
    }
    const kv = line.match(/^\s{2}([a-z]+)\s{2,}(.*)$/);
    if (kv) {
      last = { key: kv[1], value: kv[2] };
      if (block === "map") out.map.push(last);
      else out.fields[kv[1]] = kv[2];
    } else if (last && /^\s{4,}/.test(line)) {
      last.value += " " + line.trim();
    }
  }
  return out;
}

const FileMap = ({ src, name }: { src: string; name: string }) => {
  const state = useDemoSource(src, true);
  const parsed = useMemo(() => (state.status === "ready" ? parseHeader(state.code) : null), [state]);
  const sectionsRow = parsed?.map.find((m) => m.key === "sections");
  const sections = useMemo(
    () => (sectionsRow ? sectionsRow.value.split(/\s{2,}|\(/)[0].split(",").map((s) => s.trim()).filter(Boolean) : []),
    [sectionsRow],
  );
  const [lit, setLit] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held || sections.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setLit((i) => (i + 1) % sections.length), 1700);
    return () => window.clearInterval(t);
  }, [held, sections.length]);

  if (state.status === "error") return null;
  if (!parsed) return <div className="ag-fm ag-fm--wait" aria-hidden="true" />;

  return (
    <div className="ag-fm">
      <div className="ag-fm-bar">
        <span className="ag-fm-tab">
          <i aria-hidden="true" />
          {name}
        </span>
        <span className="ag-fm-title">{parsed.title}</span>
        <a href={src} target="_blank" rel="noreferrer" className="ag-fm-open">
          Open the file <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>

      <div className="ag-fm-body">
        {/* the page, region by region */}
        <div className="ag-fm-page" onPointerLeave={() => setHeld(false)}>
          <div className="ag-fm-chrome" aria-hidden="true">
            <i />
            <i />
            <i />
            <span>{parsed.fields.page?.replace(/^https?:\/\//, "") ?? name}</span>
          </div>
          <ol className="ag-fm-regions" aria-label="The page's sections, in order">
            {sections.map((s, i) => (
              <li
                key={s}
                className={`ag-fm-region ag-fm-region--${["nav", "hero", "footer"].includes(s) ? s : "body"}${i === lit ? " is-lit" : ""}`}
                onPointerEnter={() => {
                  setLit(i);
                  setHeld(true);
                }}
              >
                <span className="ag-fm-sk" aria-hidden="true">
                  <b />
                  <b />
                  <b />
                </span>
                <code>data-section="{s}"</code>
              </li>
            ))}
          </ol>
        </div>

        {/* the map, as the file states it */}
        <div className="ag-fm-map">
          <dl className="ag-fm-id">
            {(["slug", "license"] as const).map((k) =>
              parsed.fields[k] ? (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{parsed.fields[k]}</dd>
                </div>
              ) : null,
            )}
          </dl>
          <p className="ag-fm-k">MAP</p>
          <dl className="ag-fm-rows">
            {parsed.map.map((m) => (
              <div key={m.key}>
                <dt>{m.key}</dt>
                <dd>
                  {m.key === "sections" ? (
                    <span className="ag-fm-chips">
                      {sections.map((s, i) => (
                        <span key={s} className={i === lit ? "is-lit" : undefined}>
                          {s}
                        </span>
                      ))}
                    </span>
                  ) : (
                    <span className="ag-fm-clamp" title={m.value}>
                      {m.value}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {parsed.adapting.length > 0 && (
            <>
              <p className="ag-fm-k">WHAT BREAKS</p>
              <ul className="ag-fm-warn">
                {parsed.adapting.slice(0, 2).map((a) => (
                  <li key={a}>
                    <AlertTriangle size={15} aria-hidden="true" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileMap;
