import { useId, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Check, ChevronRight, Loader2, Sparkles, X } from "lucide-react";
import { track } from "@/lib/track";
import { submitNetlifyForm } from "@/lib/netlifyForms";
import { PRO_PREORDER_URL } from "@/lib/site";

/**
 * InstaLanding PRO: a fake-door test (started Dec 2026). PRO is not built yet.
 * The "Edit in PRO" button opens a mockup of the editor with two ways to say
 * yes: join the waitlist (Netlify form `pro-waitlist`, emailed later through
 * Resend) or pre-order at the founder price (Lemon Squeezy, refundable).
 *
 * Events: pro_intent (button), pro_waitlist (email sent), pro_preorder
 * (checkout opened; paid orders are counted in Lemon Squeezy).
 * Go/stop numbers: scripts/pro-fake-door-report.mjs.
 *
 * The pop-up says plainly that PRO isn't live, so nobody thinks they bought
 * or broke something.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Props {
  slug: string;
  title: string;
  thumb?: string;
  /** Where the button sits: sheet (phone/tablet), modal (desktop dialog), page (/prompt/:slug), home (strip under the hero) */
  from: "sheet" | "modal" | "page" | "home" | "home-cta";
  /** Trigger style: a dock-style row in the item sheet, a .pmodal-btn, or the home page's sponsor-style strip */
  look?: "btn" | "row" | "strip" | "cta";
}

const ProDoor = ({ slug, title, thumb, from, look = "btn" }: Props) => {
  const [open, setOpen] = useState(false);
  const meta = { template: slug, from };

  const trigger =
    look === "strip" ? (
      <button type="button" className="prodoor-strip" onClick={() => onOpen()}>
        <span className="prodoor-strip-art" aria-hidden="true">
          {thumb && <img src={thumb} alt="" loading="lazy" decoding="async" />}
          <i />
        </span>
        <span className="prodoor-strip-text">
          <small>
            INSTALANDING PRO <b className="prodoor-badge">SOON</b>
          </small>
          <span>Edit any page here, then export one HTML file and the prompt that rebuilds it.</span>
        </span>
        <span className="prodoor-strip-go">
          Join the waitlist <ArrowRight size={13} aria-hidden="true" />
        </span>
        <span className="prodoor-strip-tag" aria-hidden="true">FROM US</span>
      </button>
    ) : look === "cta" ? (
      <button type="button" className="prodoor-big" onClick={() => onOpen()}>
        Join the PRO waitlist <ArrowRight size={16} aria-hidden="true" />
      </button>
    ) : look === "row" ? (
      <button type="button" className="isheet-row prodoor-row" onClick={() => onOpen()}>
        <span>
          Edit in PRO <b className="prodoor-badge">SOON</b>
        </span>
        <span className="isheet-row-end">
          <ChevronRight size={15} aria-hidden="true" />
        </span>
      </button>
    ) : (
      <button type="button" className="pmodal-btn prodoor-btn" onClick={() => onOpen()} title="Edit this page and export it as one HTML file plus its prompt">
        <Sparkles size={12} aria-hidden="true" />
        <span className="pmodal-label">EDIT IN PRO</span>
        <b className="prodoor-badge">SOON</b>
      </button>
    );

  function onOpen() {
    track("pro_intent", meta);
    setOpen(true);
  }

  return (
    <>
      {trigger}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="prodoor-scrim" />
          <Dialog.Content className="prodoor" aria-describedby="prodoor-desc">
            <Dialog.Close className="prodoor-x" aria-label="Close">
              <X size={16} aria-hidden="true" />
            </Dialog.Close>

            <p className="prodoor-kicker">INSTALANDING PRO · COMING SOON</p>
            <Dialog.Title className="prodoor-title">{from.startsWith("home") ? "Edit any page" : "Edit this page"}. Export one file and its prompt.</Dialog.Title>
            <p id="prodoor-desc" className="prodoor-desc">
              Open <b>{title}</b> in a visual editor. Choose from curated palettes, type pairings and section variants, click any text to change it, or ask your own AI model for a rewrite. Then download a single HTML file plus a prompt that rebuilds it. Nothing is hosted, so there's no lock-in.
            </p>

            <Mockup thumb={thumb} />

            <Waitlist meta={meta} />

            {PRO_PREORDER_URL && (
              <div className="prodoor-pre">
                <a
                  className="prodoor-cta"
                  href={`${PRO_PREORDER_URL}${PRO_PREORDER_URL.includes("?") ? "&" : "?"}checkout[custom][template]=${encodeURIComponent(slug)}&checkout[custom][from]=${from}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track("pro_preorder", meta)}
                >
                  PRE-ORDER · $39 FOUNDER PRICE <ArrowRight size={13} aria-hidden="true" />
                </a>
                <p className="prodoor-fine">A lifetime license, $79 after launch. Fully refundable until PRO ships.</p>
              </div>
            )}

            <p className="prodoor-fine prodoor-foot">PRO isn't live yet. Everything that's free today stays free.</p>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
};

/** A static picture of the editor: the page on the left, the decisions on the right */
const Mockup = ({ thumb }: { thumb?: string }) => (
  <div className="prodoor-mock" aria-hidden="true">
    <div className="prodoor-canvas">
      {thumb ? <img src={thumb} alt="" loading="lazy" decoding="async" /> : <span className="prodoor-canvas-blank" />}
      <span className="prodoor-select">
        <i>HERO · VARIANT B</i>
      </span>
    </div>
    <div className="prodoor-panel">
      <span className="prodoor-h">PALETTE</span>
      <span className="prodoor-swatches">
        <i style={{ background: "#141518" }} />
        <i style={{ background: "#ff5b2e" }} />
        <i style={{ background: "#2f6bff" }} />
        <i style={{ background: "#0aac8f" }} />
        <i style={{ background: "#f2efe8" }} />
      </span>
      <span className="prodoor-h">TYPE</span>
      <span className="prodoor-chip is-on">Inter Tight / Plex Mono</span>
      <span className="prodoor-h">HERO</span>
      <span className="prodoor-chips">
        <span className="prodoor-chip">A</span>
        <span className="prodoor-chip is-on">B</span>
        <span className="prodoor-chip">C</span>
        <span className="prodoor-chip">D</span>
      </span>
      <span className="prodoor-ask">
        <Sparkles size={11} /> rewrite for a vector DB…
      </span>
      <span className="prodoor-h">EXPORT</span>
      <span className="prodoor-chips">
        <span className="prodoor-chip is-on">index.html</span>
        <span className="prodoor-chip is-on">prompt.md</span>
      </span>
    </div>
  </div>
);

/** Set once someone joins, so the scroll pop-ups (ProPopup) stop asking */
export const PRO_JOINED_KEY = "il-pro-joined";

export const Waitlist = ({ meta, label = "JOIN THE WAITLIST", autoFocus }: { meta: { template: string; from: string }; label?: string; autoFocus?: boolean }) => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const inputId = useId();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setStatus("error");
      setError("Enter a valid email.");
      return;
    }
    setStatus("loading");
    setError("");
    try {
      await submitNetlifyForm("pro-waitlist", { email: value, ...meta });
      setStatus("done");
      track("pro_waitlist", meta);
      try {
        localStorage.setItem(PRO_JOINED_KEY, "1");
      } catch {
        /* private mode: the pop-ups may ask again, nothing breaks */
      }
    } catch {
      setStatus("error");
      setError("Something went wrong. Try again.");
    }
  };

  if (status === "done")
    return (
      <p className="prodoor-done" role="status">
        <Check size={14} aria-hidden="true" /> YOU'RE ON THE PRO LIST. You'll hear first, with the founder price.
      </p>
    );

  return (
    <form className="prodoor-form" onSubmit={submit} noValidate>
      <label htmlFor={inputId} className="sr-only">
        Email
      </label>
      <input
        id={inputId}
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="your email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (status === "error") setStatus("idle");
        }}
        aria-invalid={status === "error"}
        autoFocus={autoFocus}
      />
      <button type="submit" disabled={status === "loading"}>
        {status === "loading" ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : label}
      </button>
      {error && (
        <p className="prodoor-err" role="alert">
          {error}
        </p>
      )}
    </form>
  );
};

export default ProDoor;
