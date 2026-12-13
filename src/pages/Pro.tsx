import { useState } from "react";
import { ArrowRight, Bot, Download, FileCode2, FileText, Lock, MousePointerClick, Palette, Sparkles } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import SiteTopBar from "@/components/SiteTopBar";
import SiteFooter from "@/components/SiteFooter";
import { Waitlist } from "@/components/ProDoor";
import { PAGE_ITEMS } from "@/lib/libraryItems";
import { PRO_PREORDER_URL } from "@/lib/site";
import { track } from "@/lib/track";
import { useSeo } from "@/hooks/useSeo";

/**
 * /pro: InstaLanding PRO, explained, with the waitlist. PRO isn't built yet;
 * this page is part of the fake-door test (see ProDoor and
 * scripts/pro-fake-door-report.mjs). It took SPONSOR's place in the menu.
 *
 * The middle of the page is a small working demo of the idea: pick a palette,
 * a type pairing and a hero variant, and the prompt.md on the right rewrites
 * itself. Sign-ups go to the `pro-waitlist` Netlify form with from "pro-page"
 * (hero) or "pro-page-end" (the form at the foot).
 */

const PAGE = PAGE_ITEMS.find((p) => p.key === "p:ghost-agent-landing-page") ?? PAGE_ITEMS[0];
const PAGE_NAME = (PAGE?.title ?? "Ghost Agents").replace(/ Landing Page$| Page$/, "");

const PALETTES = [
  { id: "original", name: "Original", tint: "transparent", sw: ["#1b1033", "#ff4fa3", "#f5f4f0"] },
  { id: "ember", name: "Ember", tint: "#ff5b2e", sw: ["#1a0d08", "#ff5b2e", "#fff3ea"] },
  { id: "cobalt", name: "Cobalt", tint: "#2f6bff", sw: ["#0b1430", "#2f6bff", "#eef2ff"] },
  { id: "mint", name: "Mint", tint: "#0aac8f", sw: ["#06201b", "#0aac8f", "#ecfbf7"] },
] as const;

const TYPES = [
  { id: "grotesk", name: "Inter Tight / Plex Mono", css: "'Inter Tight', system-ui, sans-serif" },
  { id: "serif", name: "Editorial serif / Inter", css: "Georgia, 'Times New Roman', serif" },
  { id: "mono", name: "Plex Mono / Plex Mono", css: "'IBM Plex Mono', monospace" },
] as const;

const HEROES = [
  { id: "A", name: "Split, art right" },
  { id: "B", name: "Centered, big type" },
  { id: "C", name: "Full-bleed image" },
  { id: "D", name: "Terminal demo" },
] as const;

const STEPS = [
  { Icon: MousePointerClick, title: "Open any page", body: "Every page in the library gets an Edit in PRO button. It opens in an editor that runs in your browser." },
  { Icon: Palette, title: "Pick from curated choices", body: "Palettes, type pairings and section variants that were designed to work together, like a good template, but with more interesting options." },
  { Icon: Bot, title: "Rewrite it, or ask your AI", body: "Click any text to change it. Connect your own model with your own key and ask for edits in plain words." },
  { Icon: Download, title: "Export two files", body: "One index.html with every change applied, and a prompt.md that rebuilds your version from scratch in any agent." },
];

const FAQ = [
  { q: "Is PRO live?", a: "Not yet. Join the waitlist and you'll hear first, with the founder price." },
  { q: "Does anything stay free?", a: "Yes. Every page, prompt and file that's free today stays free and MIT. PRO adds the editor." },
  { q: "Do you host my page?", a: "No. Nothing is hosted and there's no account to keep paying for. You download the files and put them wherever you want." },
  { q: "What happens to my AI key?", a: "It stays in your browser and the editor calls your provider directly. It is never sent to InstaLanding." },
  { q: "What will it cost?", a: "A one-time license, not a subscription. $39 for founders, $79 after launch." },
];

const Pro = () => {
  useSeo({
    title: "InstaLanding PRO — Edit any page, export one file and its prompt",
    description:
      "InstaLanding PRO is a browser-only editor for the library: curated palettes, type and section variants, inline text edits and your own AI model. Export one HTML file plus the prompt that rebuilds it. Join the waitlist.",
    canonical: "/pro",
  });

  const [pal, setPal] = useState<(typeof PALETTES)[number]>(PALETTES[1]);
  const [type, setType] = useState<(typeof TYPES)[number]>(TYPES[0]);
  const [hero, setHero] = useState<(typeof HEROES)[number]>(HEROES[1]);
  const [headline, setHeadline] = useState("AI agents that work like ghosts.");

  const pickDemo = (what: string, value: string) => track("pro_page_demo", { what, value });

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="pro">
        <SiteTopBar />

        {/* ── hero ── */}
        <section className="pro-hero" aria-labelledby="pro-t">
          <p className="pro-k">
            INSTALANDING PRO <b className="prodoor-badge">COMING SOON</b>
          </p>
          <h1 id="pro-t">
            Make any page yours.
            <br />
            Keep it one file.
          </h1>
          <p className="pro-lede">
            A visual editor for every page in the library. Change the palette, the type and the sections, rewrite the copy or ask your own AI, then export one HTML file and the prompt that rebuilds it.
          </p>
          <div className="pro-join">
            <Waitlist meta={{ template: "pro-page", from: "pro-page" }} />
            <p className="pro-fine">No spam. One email when it opens, with the founder price.</p>
          </div>
        </section>

        {/* ── how it works ── */}
        <section className="pro-sec" aria-labelledby="pro-how">
          <h2 id="pro-how" className="pro-h">How it works</h2>
          <ol className="pro-steps">
            {STEPS.map(({ Icon, title, body }, i) => (
              <li key={title}>
                <span className="pro-step-n">0{i + 1}</span>
                <Icon size={22} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ── try it: the demo ── */}
        <section className="pro-sec" aria-labelledby="pro-try">
          <h2 id="pro-try" className="pro-h">
            Try the idea <small>Pick anything and watch the prompt change.</small>
          </h2>
          <div className="pro-demo">
            <div className="pro-demo-canvas">
              {PAGE?.image && <img src={PAGE.image} alt={`${PAGE_NAME}, a page from the library`} loading="lazy" decoding="async" />}
              <span className="pro-demo-tint" style={{ background: pal.tint }} aria-hidden="true" />
              <span className={`pro-demo-sel is-${hero.id}`} aria-hidden="true">
                <i>HERO · {hero.id}</i>
                <b style={{ fontFamily: type.css }}>{headline || " "}</b>
              </span>
            </div>

            <div className="pro-demo-panel">
              <fieldset>
                <legend>PALETTE</legend>
                <div className="pro-opts">
                  {PALETTES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`pro-pal${p.id === pal.id ? " is-on" : ""}`}
                      aria-pressed={p.id === pal.id}
                      onClick={() => {
                        setPal(p);
                        pickDemo("palette", p.id);
                      }}
                    >
                      <span aria-hidden="true">
                        {p.sw.map((c) => (
                          <i key={c} style={{ background: c }} />
                        ))}
                      </span>
                      {p.name}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>TYPE</legend>
                <div className="pro-opts">
                  {TYPES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`pro-chip${t.id === type.id ? " is-on" : ""}`}
                      aria-pressed={t.id === type.id}
                      onClick={() => {
                        setType(t);
                        pickDemo("type", t.id);
                      }}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>HERO</legend>
                <div className="pro-opts">
                  {HEROES.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      className={`pro-chip pro-chip-sq${h.id === hero.id ? " is-on" : ""}`}
                      aria-pressed={h.id === hero.id}
                      title={h.name}
                      onClick={() => {
                        setHero(h);
                        pickDemo("hero", h.id);
                      }}
                    >
                      {h.id}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="pro-field">
                <span>HEADLINE</span>
                <input value={headline} maxLength={60} onChange={(e) => setHeadline(e.target.value)} />
              </label>
              <p className="pro-ai">
                <Sparkles size={12} aria-hidden="true" /> With your own model: “make it sound less salesy”
              </p>
            </div>

            <div className="pro-demo-out" aria-live="polite">
              <p className="pro-demo-files">
                <span>
                  <FileCode2 size={13} aria-hidden="true" /> index.html
                </span>
                <span className="is-on">
                  <FileText size={13} aria-hidden="true" /> prompt.md
                </span>
              </p>
              <pre>
                <code>
                  {`# ${PAGE_NAME}, your version\n\nBuild one HTML file, no dependencies.\nStart from the ${PAGE_NAME} page, then:\n\n`}
                  <mark>{`- Palette: ${pal.name} (${pal.sw.join(", ")})`}</mark>
                  {"\n"}
                  <mark>{`- Type: ${type.name}`}</mark>
                  {"\n"}
                  <mark>{`- Hero: variant ${hero.id}, ${hero.name.toLowerCase()}`}</mark>
                  {"\n"}
                  <mark>{`- Headline: "${headline.trim() || "…"}"`}</mark>
                  {"\n\nKeep every section, animation and\ninteraction from the original."}
                </code>
              </pre>
            </div>
          </div>
          <p className="pro-note">A preview of the idea, not the editor itself. The real one edits the live page.</p>
        </section>

        {/* ── the promises ── */}
        <section className="pro-sec pro-promises" aria-label="What PRO is and isn't">
          <div>
            <FileCode2 size={20} aria-hidden="true" />
            <h3>Nothing hosted</h3>
            <p>You leave with files, not an account. Put them on any host, in any repo, in any agent.</p>
          </div>
          <div>
            <Lock size={20} aria-hidden="true" />
            <h3>Your key stays with you</h3>
            <p>Bring your own AI model. Your key stays in your browser and is never sent to us.</p>
          </div>
          <div>
            <Sparkles size={20} aria-hidden="true" />
            <h3>Free stays free</h3>
            <p>The library, the prompts and the files stay free and MIT. PRO is the editor on top.</p>
          </div>
        </section>

        {/* ── price ── */}
        <section className="pro-sec pro-price" aria-labelledby="pro-price-t">
          <div>
            <h2 id="pro-price-t" className="pro-h">One price, once</h2>
            <p>A lifetime license, not a subscription.</p>
          </div>
          <div className="pro-price-tags">
            <p className="is-on">
              <small>FOUNDERS</small>
              <b>$39</b>
              <span>for people on the waitlist</span>
            </p>
            <p>
              <small>AFTER LAUNCH</small>
              <b>$79</b>
              <span>one time</span>
            </p>
          </div>
          {PRO_PREORDER_URL && (
            <a
              className="prodoor-cta pro-pre"
              href={`${PRO_PREORDER_URL}${PRO_PREORDER_URL.includes("?") ? "&" : "?"}checkout[custom][template]=pro-page&checkout[custom][from]=pro-page`}
              target="_blank"
              rel="noreferrer"
              onClick={() => track("pro_preorder", { template: "pro-page", from: "pro-page" })}
            >
              PRE-ORDER · $39 FOUNDER PRICE <ArrowRight size={13} aria-hidden="true" />
            </a>
          )}
        </section>

        {/* ── FAQ ── */}
        <section className="pro-sec" aria-labelledby="pro-faq">
          <h2 id="pro-faq" className="pro-h">Questions</h2>
          <div className="pro-faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ── the second ask ── */}
        <section className="pro-end" aria-labelledby="pro-end-t">
          <h2 id="pro-end-t">Be first in line.</h2>
          <p>One email when PRO opens, with the founder price.</p>
          <div className="pro-join">
            <Waitlist meta={{ template: "pro-page", from: "pro-page-end" }} />
          </div>
        </section>

        <SiteFooter />
      </main>
    </div>
  );
};

export default Pro;
