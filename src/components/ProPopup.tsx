import { useEffect, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { track } from "@/lib/track";
import { PRO_PREORDER_URL } from "@/lib/site";
import { PAGE_ITEMS } from "@/lib/libraryItems";
import { PRO_JOINED_KEY, Waitlist } from "@/components/ProDoor";

/**
 * InstaLanding PRO scroll pop-ups, part of the fake-door test (see ProDoor).
 * Two different pitches, one per page:
 *
 *  - HOME, at 50% scrolled: "Variant shuffler". A dark card in the bottom
 *    right corner. One landing page cycles through palette variants A to D
 *    while the reader decides. The pitch: make a page yours. It slides out of
 *    the way while the end-of-page PRO call to action (.hx-pro) is in view.
 *  - PAGES, at 25% scrolled: "Export dock". A light, square-cornered bar along
 *    the bottom. A fan of three pages from the library and the two files PRO
 *    hands back. The pitch: remix before you copy. The form opens on a click.
 *
 * Each shows at most once a week per visitor, never to someone who already
 * joined, and never over an open dialog or item sheet. Neither one blocks the
 * page: no scrim, no focus trap; Esc or X closes it.
 *
 * Events: pro_popup_view / pro_popup_close {where}; sign-ups are pro_waitlist
 * with from "pop-home" or "pop-pages".
 */

type Where = "home" | "pages";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const seenKey = (where: Where) => `il-pro-pop-${where}`;

const blocked = (where: Where) => {
  try {
    if (localStorage.getItem(PRO_JOINED_KEY)) return true;
    const seen = Number(localStorage.getItem(seenKey(where)) || 0);
    return Date.now() - seen < WEEK;
  } catch {
    return false;
  }
};

/** Opens once the reader has scrolled past `share` of the page */
const useScrollPop = (where: Where, share: number) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (blocked(where)) return;
    let done = false;
    const check = () => {
      if (done) return;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (room <= 0 || window.scrollY / room < share) return;
      // Wait for a free moment: never on top of a dialog or the item sheet
      if (document.querySelector('[role="dialog"]:not(.propop)') || document.documentElement.classList.contains("isheet-open")) return;
      done = true;
      try {
        localStorage.setItem(seenKey(where), String(Date.now()));
      } catch {
        /* private mode */
      }
      track("pro_popup_view", { where });
      setOpen(true);
    };
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [where, share]);

  const close = () => {
    setOpen(false);
    track("pro_popup_close", { where });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return { open, close };
};

const pick = (key: string) => PAGE_ITEMS.find((p) => p.key === key) ?? PAGE_ITEMS[0];

const PreOrder = ({ where }: { where: Where }) =>
  PRO_PREORDER_URL ? (
    <a
      className="propop-pre"
      href={`${PRO_PREORDER_URL}${PRO_PREORDER_URL.includes("?") ? "&" : "?"}checkout[custom][template]=${where}&checkout[custom][from]=pop-${where}`}
      target="_blank"
      rel="noreferrer"
      onClick={() => track("pro_preorder", { template: where, from: `pop-${where}` })}
    >
      or pre-order at $39 <ArrowRight size={12} aria-hidden="true" />
    </a>
  ) : null;

/* ── HOME: the variant shuffler ── */

const VARIANTS = [
  { k: "A", tint: "transparent", name: "Original" },
  { k: "B", tint: "#ff5b2e", name: "Ember" },
  { k: "C", tint: "#2f6bff", name: "Cobalt" },
  { k: "D", tint: "#0aac8f", name: "Mint" },
];

export const ProPopupHome = () => {
  const { open, close } = useScrollPop("home", 0.5);
  const [v, setV] = useState(0);
  const page = pick("p:ghost-agent-landing-page");
  // Step aside while the page's own PRO call to action (.hx-pro) is on screen: one pitch at a time
  const [aside, setAside] = useState(false);

  useEffect(() => {
    const cta = open && document.querySelector(".hx-pro");
    if (!cta) return;
    const io = new IntersectionObserver(([e]) => setAside(e.isIntersecting), { threshold: 0.15 });
    io.observe(cta);
    return () => io.disconnect();
  }, [open]);

  useEffect(() => {
    if (!open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setV((n) => (n + 1) % VARIANTS.length), 1600);
    return () => window.clearInterval(t);
  }, [open]);

  if (!open) return null;
  const cur = VARIANTS[v];

  return (
    <aside className={`propop propop-home${aside ? " is-aside" : ""}`} aria-hidden={aside || undefined} role="dialog" aria-modal="false" aria-labelledby="propop-home-t">
      <button type="button" className="propop-x" onClick={close} aria-label="Close">
        <X size={15} aria-hidden="true" />
      </button>

      <div className="propop-shuffle" aria-hidden="true">
        {page?.image && <img src={page.image} alt="" loading="lazy" decoding="async" />}
        <span className="propop-tint" style={{ background: cur.tint }} />
        <span className="propop-frame">
          <i>
            HERO · {cur.k} · {cur.name.toUpperCase()}
          </i>
        </span>
        <span className="propop-keys">
          {VARIANTS.map((x, i) => (
            <b key={x.k} className={i === v ? "is-on" : undefined}>
              {x.k}
            </b>
          ))}
        </span>
      </div>

      <div className="propop-body">
        <p className="propop-kicker">INSTALANDING PRO · SOON</p>
        <h2 id="propop-home-t" className="propop-title">Like it? Make it yours.</h2>
        <p className="propop-desc">Swap palettes, type and section variants on any page here, or ask your own AI. Export one HTML file and its prompt.</p>
        <Waitlist meta={{ template: "home", from: "pop-home" }} label="JOIN" />
        <PreOrder where="home" />
        <button type="button" className="propop-later" onClick={close}>
          Not now
        </button>
      </div>
    </aside>
  );
};

/* ── PAGES: the export dock ── */

export const ProPopupPages = () => {
  const { open, close } = useScrollPop("pages", 0.25);
  const [form, setForm] = useState(false);
  const fan = PAGE_ITEMS.slice(0, 3);

  if (!open) return null;

  return (
    <aside className="propop propop-pages" role="dialog" aria-modal="false" aria-labelledby="propop-pages-t">
      <button type="button" className="propop-x" onClick={close} aria-label="Close">
        <X size={15} aria-hidden="true" />
      </button>

      <div className="propop-fan" aria-hidden="true">
        {fan.map((p) => (
          <span key={p.key}>{p.image && <img src={p.image} alt="" loading="lazy" decoding="async" />}</span>
        ))}
        <em>+ YOUR EDITS</em>
      </div>

      <div className="propop-dock-text">
        <p className="propop-kicker">PRO · COMING SOON</p>
        <h2 id="propop-pages-t" className="propop-title">Remix before you copy.</h2>
        <p className="propop-desc">
          Open any of these {PAGE_ITEMS.length} pages in an editor, change what you want, and take home two files:
        </p>
        <p className="propop-files" aria-label="index.html and prompt.md">
          <span>
            <Check size={11} aria-hidden="true" /> index.html
          </span>
          <span>
            <Check size={11} aria-hidden="true" /> prompt.md
          </span>
        </p>
      </div>

      <div className="propop-dock-act">
        {form ? (
          <Waitlist meta={{ template: "pages", from: "pop-pages" }} label="JOIN" autoFocus />
        ) : (
          <button type="button" className="propop-open" onClick={() => setForm(true)}>
            GET EARLY ACCESS <ArrowRight size={13} aria-hidden="true" />
          </button>
        )}
        <PreOrder where="pages" />
      </div>
    </aside>
  );
};
