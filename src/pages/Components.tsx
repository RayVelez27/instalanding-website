import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Check, Code2, Copy, Download, ExternalLink, Eye, PanelRight, X } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import SiteTopBar from "@/components/SiteTopBar";
import RouteBanner from "@/components/RouteBanner";
import LibraryCard from "@/components/LibraryCard";
import DemoCode from "@/components/DemoCode";
import { components, getComponentBySlug, type ComponentEntry } from "@/data/components";
import { asPage, fileSize, readableSource } from "@/lib/bigDemo";
import { loadDemoSource } from "@/lib/demoSource";
import { useCopyCode } from "@/lib/useCopyCode";
import { useOverlayNav } from "@/hooks/useOverlayNav";
import { useSeo } from "@/hooks/useSeo";
import { track } from "@/lib/track";
import { useIsCompact } from "@/hooks/useIsCompact";
import ItemSheet, { SheetCarousel, SheetRow } from "@/components/ItemSheet";
import { isRecent, shortDate } from "@/lib/sheetDates";
import ModalDesc from "@/components/ModalDesc";
import { shuffle } from "@/data/prompts";
import FilterRow from "@/components/FilterRow";
import { itemTagsOf, rankTags } from "@/lib/feedTags";

/* A new order on every page load, like GAMES. Kept for the visit, so closing a dialog
   (which changes the route) doesn't reshuffle the grid. */
let dealt: ComponentEntry[] | null = null;
const ordered = () => (dealt ??= shuffle(components));
const SKIP = ["component"];
const tagsOf = (e: { tags: readonly string[] }) => itemTagsOf(e, SKIP);

const BLURB = "UI components you can drop into any page: one HTML file each, every asset inside.";
const NOTE = "One HTML file, nothing to install. Fonts and art are inside the file, so it runs opened straight from disk.";

/**
 * /components and /components/:slug. A single UI component from one HTML file
 * (src/data/components.ts), built on GAMES: the dialog runs it live in a
 * sandboxed frame, with CODE, COPY CODE and DOWNLOAD as in VIDEOS. The
 * product-* / pmodal-* class names are PRODUCTS' styles, shared on purpose.
 */

/** The component laid out on a desktop-sized canvas and scaled to fit, so the dialog shows its desktop layout */
const DESK_W = 1440, DESK_H = 900;
const ComponentFrame = ({ src, title }: { src: string; title: string }) => {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = size.w && size.h ? Math.min(1, size.w / DESK_W, size.h / DESK_H) : 1;
  return (
    <div className="product-stage" ref={box}>
      {size.w > 0 && (
        <iframe
          src={src}
          title={title}
          sandbox="allow-scripts allow-downloads"
          style={k < 1 ? { width: size.w / k, height: size.h / k, transform: `scale(${k})`, transformOrigin: "0 0" } : undefined}
        />
      )}
    </div>
  );
};

const ComponentModal = ({ entry, onClose, onGo }: { entry: ComponentEntry; onClose: () => void; onGo: (slug: string) => void }) => {
  const page = useMemo(() => asPage(entry, "COMPONENTS"), [entry]);
  const { copy, copied, label: copyLabel, text: copyCaption, source, code } = useCopyCode(page, "component_modal");
  const [mode, setMode] = useState<"preview" | "code">("preview");
  const shown = useMemo(() => (code && mode === "code" ? readableSource(code) : null), [code, mode]);
  useEffect(() => setMode("preview"), [entry.slug]);
  /* The right-hand column, as on PAGES: more components to open, or how this one is built. */
  const [panel, setPanel] = useState<"more" | "about">("more");
  useEffect(() => setPanel("more"), [entry.slug]);
  const index = ordered().findIndex((p) => p.slug === entry.slug);
  const prev = index > 0 ? ordered()[index - 1] : null;
  const next = index < ordered().length - 1 ? ordered()[index + 1] : null;
  const others = ordered().filter((p) => p.slug !== entry.slug);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea")) return;
      if (event.key === "ArrowLeft" && prev) onGo(prev.slug);
      if (event.key === "ArrowRight" && next) onGo(next.slug);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="pmodal-overlay" />
        <Dialog.Content className="pmodal-dialog">
          <header className="pmodal-head">
            <div className="pmodal-headings">
              <p className="pmodal-kicker">
                COMPONENTS · {entry.kind.toUpperCase()} · ADDED {entry.added.toUpperCase()}
              </p>
              <Dialog.Title className="pmodal-title">{entry.title}</Dialog.Title>
              <ModalDesc text={entry.description} />
            </div>
            <Dialog.Close className="pmodal-close" aria-label="Close">
              <X size={18} />
            </Dialog.Close>
          </header>

          <div className="pmodal-main">
            <section className="pmodal-stage-col" aria-label="Component">
              <div className="pmodal-toolbar">
                <div className="pmodal-views" role="group" aria-label="Show">
                  <button className="pmodal-view" aria-pressed={mode === "preview"} onClick={() => setMode("preview")} title="Try it">
                    <Eye size={13} aria-hidden="true" />
                    <span className="pmodal-label">Preview</span>
                  </button>
                  <button className="pmodal-view" aria-pressed={mode === "code"} onClick={() => setMode("code")} title="Code">
                    <Code2 size={13} aria-hidden="true" />
                    <span className="pmodal-label">Code</span>
                  </button>
                </div>
                <span className="pmodal-note">
                  {mode === "preview"
                    ? "LIVE · HOVER AND CLICK TO TRY IT"
                    : code
                      ? `FULL FILE ${fileSize(code.length)} · BASE64 ASSETS SHOWN AS PLACEHOLDERS`
                      : "LOADING SOURCE"}
                </span>
                <div className="pmodal-actions">
                  <button className="pmodal-btn pmodal-btn--solid" onClick={copy} aria-live="polite" title={`${copyLabel} (the whole file)`}>
                    {copied === "done" ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                    <span className="pmodal-label">{copyCaption}</span>
                  </button>
                  <a
                    className="pmodal-btn"
                    href={entry.demo}
                    target="_blank"
                    rel="noreferrer"
                    title="Open in a new tab"
                    onClick={() => track("open_component", { component: entry.slug, from: "modal" })}
                  >
                    <span className="pmodal-label">NEW TAB</span> <ExternalLink size={12} aria-hidden="true" />
                  </a>
                  <a
                    className="pmodal-btn"
                    href={entry.demo}
                    download={`${entry.slug}.html`}
                    title="Download the single HTML file"
                    onClick={() => track("download_component", { component: entry.slug, from: "modal" })}
                  >
                    <Download size={12} aria-hidden="true" />
                    <span className="pmodal-label">DOWNLOAD</span>
                  </a>
                </div>
                <button
                  type="button"
                  className="pmodal-btn"
                  aria-pressed={panel === "about"}
                  aria-controls="component-side"
                  onClick={() => setPanel((p) => (p === "about" ? "more" : "about"))}
                  title="How this component is built"
                >
                  <PanelRight size={13} aria-hidden="true" />
                  <span className="pmodal-label">DETAILS</span>
                </button>
              </div>
              {mode === "code" ? (
                <div className="pmodal-stage pmodal-stage--code">
                  {shown ? (
                    <DemoCode code={shown} file={entry.demo.split("/").pop() ?? "index.html"} />
                  ) : (
                    <p className="pcode-status">
                      {source.status === "error" ? "Couldn't load the source. Try NEW TAB instead." : "Loading source…"}
                    </p>
                  )}
                </div>
              ) : (
                <ComponentFrame key={entry.slug} src={entry.demo} title={`${entry.title}, live`} />
              )}
            </section>

            <section id="component-side" className="pmodal-side pmodal-side--list" aria-label={panel === "about" ? "How it's built" : "More components"}>
              <div className="pmodal-body">
                {panel === "about" ? (
                  <>
                    <div className="pmodal-body-head">
                      <span>HOW IT'S BUILT</span>
                      <button type="button" className="pmodal-body-back" onClick={() => setPanel("more")}>
                        <ArrowLeft size={10} aria-hidden="true" /> MORE COMPONENTS
                      </button>
                    </div>
                    <div className="ecom-body">
                      <p className="ecom-note product-note">
                        <b>{entry.tech.toUpperCase()}</b>
                        {NOTE}
                      </p>
                      {entry.credits.length > 0 && (
                        <p className="ecom-note product-note">
                          <b>CREDITS</b>
                          {entry.credits.join(" · ")}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="pmodal-body-head">
                      <span>MORE COMPONENTS</span>
                      <span>
                        {others.length} OF {ordered().length}
                      </span>
                    </div>
                    <ul className="pmodal-more">
                      {others.map((o) => (
                        <li key={o.slug}>
                          <button className="pmodal-more-row" onClick={() => onGo(o.slug)}>
                            <span className="pmodal-more-thumb">
                              <img src={o.thumbnail} alt="" loading="lazy" decoding="async" />
                            </span>
                            <span className="pmodal-more-text">
                              <span className="pmodal-more-title">{o.title}</span>
                              <span className="pmodal-more-cat">{o.kind.toUpperCase()}</span>
                            </span>
                            <ArrowRight size={12} className="pmodal-more-go" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </section>
          </div>

          <footer className="pmodal-pager">
            {prev ? (
              <button className="pmodal-pager-btn" onClick={() => onGo(prev.slug)}>
                <ArrowLeft size={12} />
                <span>{prev.title}</span>
              </button>
            ) : (
              <span />
            )}
            <span className="pmodal-hint">← → browse · ESC close</span>
            {next ? (
              <button className="pmodal-pager-btn pmodal-pager-btn--next" onClick={() => onGo(next.slug)}>
                <span>{next.title}</span>
                <ArrowRight size={12} />
              </button>
            ) : (
              <span />
            )}
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

/** Phones and tablets: the component in the item sheet, live from the first frame */
const ComponentSheet = ({ entry, onClose, onGo }: { entry: ComponentEntry; onClose: () => void; onGo: (slug: string) => void }) => {
  const page = useMemo(() => asPage(entry, "COMPONENTS"), [entry]);
  const { copy, copied, code, source } = useCopyCode(page, "component_sheet");
  const [sub, setSub] = useState<null | "about" | "code">(null);
  useEffect(() => setSub(null), [entry.slug]);
  const index = ordered().findIndex((p) => p.slug === entry.slug);
  const prev = index > 0 ? ordered()[index - 1] : null;
  const next = index < ordered().length - 1 ? ordered()[index + 1] : null;
  const shown = useMemo(() => (code && sub === "code" ? readableSource(code) : null), [code, sub]);
  const file = entry.demo.split("/").pop() ?? "index.html";

  const subs = {
    about: {
      title: "How it's built",
      body: (
        <>
          <p className="isheet-p"><b>{entry.tech}.</b> {NOTE}</p>
          {entry.credits.length > 0 && <p className="isheet-p"><b>Credits.</b> {entry.credits.join(" · ")}</p>}
          <ul className="isheet-tags">{entry.tags.map((t) => <li key={t}>{t}</li>)}</ul>
        </>
      ),
    },
    code: {
      title: file,
      body: (
        <div className="isheet-code">
          {shown ? <DemoCode code={shown} file={file} /> : <p className="pcode-status">{source.status === "error" ? "Couldn't load the source." : "Loading source…"}</p>}
        </div>
      ),
    },
  };

  return (
    <ItemSheet
      kind="component"
      slug={entry.slug}
      theme="light"
      title={entry.title}
      summary={`${entry.description}.`}
      pills={[...(isRecent(entry.added) ? [{ label: "New", accent: true }] : []), { label: "Component" }, { label: entry.kind }, { label: shortDate(entry.added) }]}
      media={<iframe key={entry.slug} src={entry.demo} title={`${entry.title}, live`} sandbox="allow-scripts allow-downloads" />}
      mediaRatio="16 / 11"
      mediaHint="Live · tap to try"
      canFullScreen
      stats={[
        { value: "1", label: "HTML file" },
        { value: String(entry.tags.length), label: "Tags" },
        { value: String(entry.credits.length || "—"), label: entry.credits.length === 1 ? "Credit" : "Credits" },
      ]}
      primary={{ id: "open_demo", label: "Open", icon: <ExternalLink size={15} aria-hidden="true" />, href: entry.demo, onClick: () => track("open_component", { component: entry.slug, from: "sheet" }) }}
      secondary={{ id: "copy_code", label: copied === "done" ? "Copied" : "Copy", done: copied === "done", icon: <Copy size={15} aria-hidden="true" />, onClick: copy }}
      more={[
        { id: "code", label: "View code", onClick: () => setSub("code") },
        { id: "new_tab", label: "Open in a new tab", href: entry.demo },
        { id: "download", label: "Download the file", href: entry.demo, download: `${entry.slug}.html`, onClick: () => track("download_component", { component: entry.slug, from: "sheet" }) },
      ]}
      prev={prev && { title: prev.title, thumb: prev.thumbnail, go: () => onGo(prev.slug) }}
      next={next && { title: next.title, thumb: next.thumbnail, go: () => onGo(next.slug) }}
      sub={sub ? subs[sub] : null}
      onSubClose={() => setSub(null)}
      onClose={onClose}
    >
      <div className="isheet-rows">
        <SheetRow label="How it's built" value={entry.credits.length ? "Credits" : undefined} onClick={() => setSub("about")} />
        <SheetRow label="View the code" value={file} onClick={() => setSub("code")} />
      </div>
      <SheetCarousel
        title="More components"
        items={ordered().filter((o) => o.slug !== entry.slug).map((o) => ({ key: o.slug, title: o.title, sub: o.kind, thumb: o.thumbnail, onClick: () => onGo(o.slug) }))}
      />
    </ItemSheet>
  );
};

const ComponentTile = ({ entry }: { entry: ComponentEntry }) => (
  <LibraryCard
    kind="component"
    title={entry.title}
    sub={`${entry.kind.toLowerCase()} · ${tagsOf(entry).slice(0, 2).join(" · ")}`}
    to={`/components/${entry.slug}`}
    image={entry.thumbnail}
    copy={() => loadDemoSource(entry.demo)}
  />
);

const Components = ({ overlay }: { overlay?: boolean }) => {
  const { slug } = useParams<{ slug: string }>();
  const { close, go } = useOverlayNav(overlay, "/components");
  const open = getComponentBySlug(slug);
  const compact = useIsCompact();
  const [filter, setFilter] = useState("all");
  const tags = useMemo(() => rankTags(components.map(tagsOf), 2), []);
  const shown = filter === "all" ? ordered() : ordered().filter((e) => tagsOf(e).includes(filter));

  useSeo({
    title: open ? open.title : "Components",
    description: open ? `${open.description}. One HTML file you can drop into any page.` : BLURB,
    canonical: open ? `/components/${open.slug}` : "/components",
    image: open?.thumbnail,
    imageSize: open ? [1200, 600] : undefined,
  });

  if (slug && !open) return <Navigate to="/components" replace />;

  const dialogs = (
    <>
      {open && compact && <ComponentSheet entry={open} onClose={() => close()} onGo={(s) => go(`/components/${s}`)} />}
      {open && !compact && <ComponentModal entry={open} onClose={() => close()} onGo={(s) => go(`/components/${s}`)} />}
    </>
  );
  if (overlay) return dialogs;

  return (
    <div className="app-layout">
      <Sidebar />
      <main>
        <SiteTopBar />
        <RouteBanner tone="components" title="COMPONENTS" description={BLURB} />

        <div className="media-grid layer-grid">
          {components.length > 0 ? (
            <>
              <FilterRow tags={tags} total={components.length} active={filter} onPick={setFilter} label="Filter components" />
              <div className="card-grid">
                {shown.map((c) => (
                  <ComponentTile key={c.slug} entry={c} />
                ))}
              </div>
            </>
          ) : (
            <p className="components-empty">The first components are on their way. New drops land here first.</p>
          )}
          <p className="sys-list-foot">
            <span>One file each. Copy it, drop it in.</span>
            <span>More components are being built.</span>
          </p>
        </div>
      </main>
      {dialogs}
    </div>
  );
};

export default Components;
