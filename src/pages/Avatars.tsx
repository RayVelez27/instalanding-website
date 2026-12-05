import { useEffect, useMemo, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Check, Code2, Copy, Download, ExternalLink, Eye, PanelRight, X } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import SiteTopBar from "@/components/SiteTopBar";
import RouteBanner from "@/components/RouteBanner";
import LibraryCard from "@/components/LibraryCard";
import DemoCode from "@/components/DemoCode";
import { AgentPanel } from "@/components/AgentMode";
import { avatars, getAvatarBySlug, type AvatarEntry } from "@/data/avatars";
import { asPage, fileSize, readableSource } from "@/lib/bigDemo";
import { loadDemoSource } from "@/lib/demoSource";
import { useCopyCode } from "@/lib/useCopyCode";
import { copyTextLater } from "@/lib/copyText";
import { useOverlayNav } from "@/hooks/useOverlayNav";
import { useAgentDark } from "@/hooks/useAgentDark";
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
   doesn't reshuffle the grid, and previous / next follow the grid's order. */
let dealt: AvatarEntry[] | null = null;
const ordered = () => (dealt ??= shuffle(avatars));
const SKIP = ["character"];
const tagsOf = (e: { tags: readonly string[] }) => itemTagsOf(e, SKIP);

/** The file's name once downloaded, and the iframe that drops it into a page */
const fileOf = (e: AvatarEntry) => `${e.slug}.html`;
const embedOf = (e: AvatarEntry) =>
  `<iframe src="${fileOf(e)}?ui=0&bg=transparent" width="320" height="320"\n        style="border:0;background:transparent" title="${e.title}"></iframe>`;

/**
 * /avatars and /avatars/:slug. A character for any project, from one HTML file:
 * like SYSTEMS, the dialog is the character's spec (its states, its API, the
 * URL options, its palette and the embed), next to the live character. Built on
 * GAMES: the file runs in a sandboxed frame (no allow-same-origin), and CODE,
 * COPY CODE and DOWNLOAD work the same. The product-* class names are PRODUCTS'
 * styles, shared on purpose.
 */

const Embed = ({ entry, from }: { entry: AvatarEntry; from: string }) => {
  const [done, setDone] = useState(false);
  const code = embedOf(entry);
  const copy = async () => {
    try {
      await copyTextLater(Promise.resolve(code));
    } catch {
      return;
    }
    track("copy_avatar_embed", { avatar: entry.slug, from });
    setDone(true);
    window.setTimeout(() => setDone(false), 1600);
  };
  return (
    <div className="avatar-embed">
      <pre>{code}</pre>
      <button type="button" className="pmodal-btn" onClick={copy} aria-live="polite">
        {done ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
        <span className="pmodal-label">{done ? "COPIED" : "COPY EMBED"}</span>
      </button>
    </div>
  );
};

const Palette = ({ entry }: { entry: AvatarEntry }) => (
  <ul className="avatar-palette">
    {entry.palette.map((c) => (
      <li key={c.hex + c.name}>
        <i style={{ background: c.hex }} />
        <span>{c.name}</span>
        <code>{c.hex}</code>
      </li>
    ))}
  </ul>
);

const Rows = ({ rows }: { rows: { k: string; v: string }[] }) => (
  <dl className="product-controls avatar-rows">
    {rows.map((r) => (
      <div key={r.k}>
        <dt>{r.k}</dt>
        <dd>{r.v}</dd>
      </div>
    ))}
  </dl>
);

const AvatarModal = ({ entry, onClose, onGo }: { entry: AvatarEntry; onClose: () => void; onGo: (slug: string) => void }) => {
  const page = useMemo(() => asPage(entry, "AVATARS"), [entry]);
  const { copy, copied, label: copyLabel, text: copyCaption, source, code } = useCopyCode(page, "avatar_modal");
  const [mode, setMode] = useState<"preview" | "code">("preview");
  const shown = useMemo(() => (code && mode === "code" ? readableSource(code) : null), [code, mode]);
  useEffect(() => setMode("preview"), [entry.slug]);
  // The spec is the point of an avatar, so it starts open; it slides over the stage
  const [details, setDetails] = useState(true);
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
                AVATARS · {entry.kind.toUpperCase()} · ADDED {entry.added.toUpperCase()}
              </p>
              <Dialog.Title className="pmodal-title">{entry.title}</Dialog.Title>
              <ModalDesc text={entry.description} />
            </div>
            <Dialog.Close className="pmodal-close" aria-label="Close">
              <X size={18} />
            </Dialog.Close>
          </header>

          <div className="pmodal-main pmodal-main--wide">
            <section className="pmodal-stage-col" aria-label="Avatar">
              <div className="pmodal-toolbar">
                <div className="pmodal-views" role="group" aria-label="Show">
                  <button className="pmodal-view" aria-pressed={mode === "preview"} onClick={() => setMode("preview")} title="The character, live">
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
                    ? "LIVE · MOVE YOUR POINTER · CLICK THE CHARACTER"
                    : code
                      ? `FULL FILE ${fileSize(code.length)}`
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
                    title="Open full screen in a new tab"
                    onClick={() => track("open_avatar", { avatar: entry.slug, from: "modal" })}
                  >
                    <span className="pmodal-label">FULL SCREEN</span> <ExternalLink size={12} aria-hidden="true" />
                  </a>
                  <a
                    className="pmodal-btn"
                    href={entry.demo}
                    download={fileOf(entry)}
                    title="Download the single HTML file"
                    onClick={() => track("download_avatar", { avatar: entry.slug, from: "modal" })}
                  >
                    <Download size={12} aria-hidden="true" />
                    <span className="pmodal-label">DOWNLOAD</span>
                  </a>
                </div>
                <button
                  type="button"
                  className="pmodal-btn product-details-btn"
                  aria-expanded={details}
                  aria-controls="product-details"
                  onClick={() => setDetails((d) => !d)}
                >
                  <PanelRight size={13} aria-hidden="true" />
                  <span className="pmodal-label">{details ? "HIDE SPEC" : `SPEC · ${entry.states.length} STATES`}</span>
                </button>
              </div>
              {mode === "code" ? (
                <div className="pmodal-stage pmodal-stage--code">
                  {shown ? (
                    <DemoCode code={shown} file={fileOf(entry)} />
                  ) : (
                    <p className="pcode-status">
                      {source.status === "error" ? "Couldn't load the source. Try FULL SCREEN instead." : "Loading source…"}
                    </p>
                  )}
                </div>
              ) : (
                <div className={`product-stage avatar-stage${details ? " is-specced" : ""}`}>
                  <iframe key={entry.slug} src={entry.demo} title={`${entry.title}, live`} sandbox="allow-scripts allow-downloads" />
                </div>
              )}
            </section>

            <section id="product-details" className={`pmodal-side product-drawer${details ? " is-open" : ""}`} aria-label="Avatar spec" {...(details ? {} : { inert: "" })}>
              <button type="button" className="product-drawer-close" onClick={() => setDetails(false)} aria-label="Hide spec">
                <X size={15} aria-hidden="true" />
              </button>
              <div className="pmodal-body">
                <div className="pmodal-body-head">
                  <span>STATES</span>
                  <span>{entry.states.length}</span>
                </div>
                <div className="ecom-body">
                  <Rows rows={entry.states.map((s) => ({ k: s.state.toUpperCase(), v: s.how }))} />
                  <div className="pmodal-body-head">
                    <span>DROP IT IN</span>
                  </div>
                  <Embed entry={entry} from="modal" />
                  <div className="pmodal-body-head">
                    <span>URL OPTIONS</span>
                  </div>
                  <Rows rows={entry.params.map((p) => ({ k: `?${p.param}`, v: p.does }))} />
                  <div className="pmodal-body-head">
                    <span>API</span>
                  </div>
                  <Rows rows={entry.api.map((a) => ({ k: a.call, v: a.does }))} />
                  <div className="pmodal-body-head">
                    <span>PALETTE</span>
                    <span>{entry.palette.length} TOKENS</span>
                  </div>
                  <Palette entry={entry} />
                  <p className="ecom-note product-note">
                    <b>{entry.tech.toUpperCase()}</b>
                    One HTML file, nothing to install. The art, the rig and every state are in the file, so it runs
                    opened straight from disk.
                  </p>
                  {entry.credits.length > 0 && (
                    <p className="ecom-note product-note">
                      <b>CREDITS</b>
                      {entry.credits.join(" · ")}
                    </p>
                  )}
                  {others.length > 0 && (
                    <>
                      <div className="pmodal-body-head">
                        <span>MORE AVATARS</span>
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
            <span className="pmodal-hint">{others.length ? "← → browse · ESC close" : "ESC close"}</span>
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

/** Phones and tablets: the character in the item sheet, the spec a row away */
const AvatarSheet = ({ entry, onClose, onGo }: { entry: AvatarEntry; onClose: () => void; onGo: (slug: string) => void }) => {
  const page = useMemo(() => asPage(entry, "AVATARS"), [entry]);
  const { copy, copied, code, source } = useCopyCode(page, "avatar_sheet");
  const [sub, setSub] = useState<null | "states" | "embed" | "api" | "palette" | "code">(null);
  useEffect(() => setSub(null), [entry.slug]);
  const index = ordered().findIndex((p) => p.slug === entry.slug);
  const prev = index > 0 ? ordered()[index - 1] : null;
  const next = index < ordered().length - 1 ? ordered()[index + 1] : null;
  const shown = useMemo(() => (code && sub === "code" ? readableSource(code) : null), [code, sub]);
  const file = fileOf(entry);
  const dl = (rows: { k: string; v: string }[]) => (
    <dl className="isheet-dl">
      {rows.map((r) => (
        <div key={r.k}>
          <dt>{r.k}</dt>
          <dd>{r.v}</dd>
        </div>
      ))}
    </dl>
  );

  const subs = {
    states: { title: "States", body: dl(entry.states.map((s) => ({ k: s.state, v: s.how }))) },
    embed: {
      title: "Drop it in",
      body: (
        <>
          <Embed entry={entry} from="sheet" />
          {dl(entry.params.map((p) => ({ k: `?${p.param}`, v: p.does })))}
        </>
      ),
    },
    api: { title: "API", body: dl(entry.api.map((a) => ({ k: a.call, v: a.does }))) },
    palette: {
      title: "Palette",
      body: (
        <>
          <Palette entry={entry} />
          <p className="isheet-p"><b>{entry.tech}.</b> One HTML file, nothing to install.</p>
          {entry.credits.length > 0 && <p className="isheet-p"><b>Credits.</b> {entry.credits.join(" · ")}</p>}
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
      kind="avatar"
      slug={entry.slug}
      theme="light"
      title={entry.title}
      summary={`${entry.description}.`}
      pills={[...(isRecent(entry.added) ? [{ label: "New", accent: true }] : []), { label: "Avatar" }, { label: entry.kind }, { label: shortDate(entry.added) }]}
      media={<iframe key={entry.slug} src={entry.demo} title={`${entry.title}, live`} sandbox="allow-scripts allow-downloads" />}
      mediaRatio="1 / 1"
      mediaHint="Live · tap the character"
      canFullScreen
      stats={[
        { value: String(entry.states.length), label: "States" },
        { value: String(entry.palette.length), label: "Colours" },
        { value: "1", label: "HTML file" },
      ]}
      primary={{ id: "open_demo", label: "Open", icon: <ExternalLink size={15} aria-hidden="true" />, href: entry.demo, onClick: () => track("open_avatar", { avatar: entry.slug, from: "sheet" }) }}
      secondary={{ id: "copy_code", label: copied === "done" ? "Copied" : "Copy", done: copied === "done", icon: <Copy size={15} aria-hidden="true" />, onClick: copy }}
      more={[
        { id: "code", label: "View code", onClick: () => setSub("code") },
        { id: "new_tab", label: "Open in a new tab", href: entry.demo },
        { id: "download", label: "Download the file", href: entry.demo, download: file, onClick: () => track("download_avatar", { avatar: entry.slug, from: "sheet" }) },
      ]}
      prev={prev && { title: prev.title, thumb: prev.thumbnail, go: () => onGo(prev.slug) }}
      next={next && { title: next.title, thumb: next.thumbnail, go: () => onGo(next.slug) }}
      sub={sub ? subs[sub] : null}
      onSubClose={() => setSub(null)}
      onClose={onClose}
    >
      <div className="isheet-rows">
        <SheetRow label="States" value={String(entry.states.length)} onClick={() => setSub("states")} />
        <SheetRow label="Drop it in" value="Embed" onClick={() => setSub("embed")} />
        <SheetRow label="API" value={String(entry.api.length)} onClick={() => setSub("api")} />
        <SheetRow label="Palette" value={`${entry.palette.length} colours`} onClick={() => setSub("palette")} />
        <SheetRow label="View the code" value={file} onClick={() => setSub("code")} />
      </div>
      <SheetCarousel
        title="More avatars"
        items={ordered().filter((o) => o.slug !== entry.slug).map((o) => ({ key: o.slug, title: o.title, sub: o.kind, thumb: o.thumbnail, onClick: () => onGo(o.slug) }))}
      />
    </ItemSheet>
  );
};

const AvatarTile = ({ entry }: { entry: AvatarEntry }) => (
  <LibraryCard
    kind="avatar"
    title={entry.title}
    sub={`${entry.kind.toLowerCase()} · ${entry.states.length} states`}
    to={`/avatars/${entry.slug}`}
    image={entry.thumbnail}
    copy={() => loadDemoSource(entry.demo)}
  />
);

const Avatars = ({ overlay }: { overlay?: boolean }) => {
  const { slug } = useParams<{ slug: string }>();
  const { close, go } = useOverlayNav(overlay, "/avatars");
  const open = getAvatarBySlug(slug);
  const compact = useIsCompact();
  const [filter, setFilter] = useState("all");
  const tags = useMemo(() => rankTags(avatars.map(tagsOf), 2), []);
  const shown = filter === "all" ? ordered() : ordered().filter((e) => tagsOf(e).includes(filter));
  useAgentDark();

  useSeo({
    title: open ? `${open.title}, an avatar` : "Avatars",
    description: open
      ? `${open.description}. One HTML file with its states, an API and an embed snippet.`
      : "Characters for any project: one HTML file each, with the art, the rig, its states and a small API inside.",
    canonical: open ? `/avatars/${open.slug}` : "/avatars",
    image: open?.thumbnail,
    imageSize: open ? [1200, 600] : undefined,
  });

  if (slug && !open) return <Navigate to="/avatars" replace />;

  const dialogs = (
    <>
      {open && compact && <AvatarSheet entry={open} onClose={() => close()} onGo={(s) => go(`/avatars/${s}`)} />}
      {open && !compact && <AvatarModal entry={open} onClose={() => close()} onGo={(s) => go(`/avatars/${s}`)} />}
    </>
  );
  // Opened over another page (HOME's hero, search): the dialog alone
  if (overlay) return dialogs;

  return (
    <div className="app-layout">
      <Sidebar />
      <main>
        <SiteTopBar />
        <RouteBanner
          tone="avatars"
          title="AVATARS"
          description="Characters for any project, like a design system for one character: a single HTML file with the art, the rig, its states and a small API inside."
        />
        <AgentPanel />

        <div className="media-grid layer-grid">
          {tags.length > 0 && <FilterRow tags={tags} total={avatars.length} active={filter} onPick={setFilter} label="Filter avatars" />}
          <div className="card-grid">
            {shown.map((p) => (
              <AvatarTile key={p.slug} entry={p} />
            ))}
          </div>
          <p className="sys-list-foot">
            <span>Not stills. Every one moves and answers back.</span>
            <span>More characters are being drawn.</span>
          </p>
        </div>
      </main>
      {dialogs}
    </div>
  );
};

export default Avatars;
