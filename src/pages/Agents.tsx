import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import SiteTopBar from "@/components/SiteTopBar";
import { AgentPanel } from "@/components/AgentMode";
import AgentSwitchboard from "@/components/AgentSwitchboard";
import FileMap from "@/components/FileMap";
import { copyText } from "@/lib/copyText";
import { useAgentDark } from "@/hooks/useAgentDark";
import { useSeo } from "@/hooks/useSeo";
import { MCP_CLIENTS, MCP_URL, NPM_PUBLISHED } from "@/lib/agentMode";
import { track } from "@/lib/track";

/**
 * The manifesto for agents, in HOME's design language: a dark hero with the
 * agent's session running in a terminal, then section heads with a hairline
 * (HOME's .hx-head), the loop as six cards, the four ways in as tabs, the
 * handoff as a dark band, the manifesto as numbered cards, the file exhibit
 * and the endpoints. Light and dark; one mobile breakpoint.
 *
 * Every command on this page is real and every file it names is served: the
 * page is documentation an agent can act on, so it must never describe
 * something that does not exist yet. NPM_PUBLISHED (src/lib/agentMode.ts)
 * gates the npx lines here and in Agent Mode.
 */

/** Demo whose header comment is shown as the "every file is a map" exhibit. */
const EXHIBIT_DEMO = "/demos/fire-button.html";

const TENETS: { title: string; body: string }[] = [
  {
    title: "Agents are the primary reader.",
    body: "People supervise; agents fetch, compare and build. So everything is a flat file at a stable URL: no account, no JavaScript, no scraping, CORS open.",
  },
  {
    title: "Taste is the missing part.",
    body: "Your agent can already write the JSX. What it lacks is the design prior — what to build, how it should feel, and what breaks. Every entry is that prior, written down.",
  },
  {
    title: "Briefs over code.",
    body: "A brief survives any stack; code survives one. Build from the brief in the user's framework, and open the reference build when you want to see it done.",
  },
  {
    title: "Design as numbers.",
    body: "Hex values, radii, easing curves, type scale, breakpoints. Adjectives are where generic pages come from; numbers are how a page keeps its character when it is rebuilt.",
  },
  {
    title: "Every file is a map.",
    body: "Each reference build opens with a header comment — where the tokens live, the sections in order, what each script does, what breaks when you change it — and marks its regions with data-section.",
  },
  {
    title: "One protocol, every agent.",
    body: "A CLI, an MCP server, plain HTTP and a SKILL.md, all reading the same files. No per-agent integrations to rot. If your agent has a shell or a fetch, it is supported.",
  },
  {
    title: "Fictional by default.",
    body: "Every brand, number, logo and testimonial in the library is invented. Replace them with the user's before anything ships.",
  },
  {
    title: "Free and open.",
    body: "MIT. Use it, change it, ship it, commercially too. Where an entry is built on someone else's work, keep the credit.",
  },
];

const LOOP: { verb: string; text: string }[] = [
  { verb: "search", text: "by what the page is for and how it should look — \"dark technical ai\", \"light editorial pricing\"." },
  { verb: "inspect", text: "two or three candidates: stack, sections in order, best-for, style, sizes. A few hundred tokens each." },
  { verb: "get", text: "the brief and build from it in the user's stack. This is the default path." },
  { verb: "add", text: "the reference build instead when the user wants that exact page, fast. One HTML file, opens from disk." },
  { verb: "adapt", text: "replace the fictional brand, copy and numbers; keep the brief's design values and its warnings." },
  { verb: "verify", text: "in a real browser: no console errors, no horizontal scroll at 390px, reduced motion respected." },
];

const CLI_BLOCK = `npx -y instalanding search "dark technical ai"
npx -y instalanding inspect monax-analytics-landing-page
npx -y instalanding get monax-analytics-landing-page > brief.txt
npx -y instalanding add monax-analytics-landing-page ./public`;

const HTTP_BLOCK = `# the manifest: slugs, best-for, style, sections, stack, sizes, URLs
curl -s https://instalanding.ai/prompts.json

# one brief, raw — nothing else in the response, so it pastes verbatim
curl -s https://instalanding.ai/p/monax-analytics-landing-page.txt

# the same brief with its metadata
curl -s https://instalanding.ai/p/monax-analytics-landing-page.json`;

const SKILL_BLOCK = `# Claude Code and other SKILL.md-aware agents
${NPM_PUBLISHED ? `npx -y instalanding skill --install          # → .claude/skills/instalanding/SKILL.md

# or without npm
` : ""}mkdir -p .claude/skills/instalanding
curl -s https://instalanding.ai/SKILL.md -o .claude/skills/instalanding/SKILL.md

# Codex, OpenCode, Cursor and anything that reads AGENTS.md — add one line:
echo "For landing pages and UI components, follow https://instalanding.ai/SKILL.md" >> AGENTS.md`;

const HANDOFF_BLOCK = `Build a landing page for <your product>. Use INSTALANDING.AI for the design:
read https://instalanding.ai/SKILL.md and follow its loop. Search the library for
<what it is for> with a <dark/light, editorial/technical…> look, inspect the best
two or three, and build from the brief of the one that fits — in this project's
stack, with my brand, copy and numbers instead of the fictional ones.`;

/** A button that copies `code`, with the copied state and the analytics event. */
const CopyButton = ({ code, what, className, children }: { code: string; what: string; className: string; children?: ReactNode }) => {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    await copyText(code);
    track("copy_agent_setup", { what, from: "agents_page" });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <button type="button" className={`${className}${copied ? " is-copied" : ""}`} onClick={onCopy} aria-label={`Copy ${what}`}>
      {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      {copied ? "Copied" : (children ?? "Copy")}
    </button>
  );
};

/** A dark code block with its label and a copy button; comment lines are dimmed. */
const Code = ({ label, code, copy = true }: { label: string; code: string; copy?: boolean }) => (
  <div className="ag-code">
    <div className="ag-code-bar">
      <span>{label}</span>
      {copy && <CopyButton code={code} what={label} className="ag-code-copy" />}
    </div>
    <pre>
      <code>
        {code.split("\n").map((line, i) => (
          <span key={i} className={/^\s*#/.test(line) ? "ag-c-dim" : undefined}>
            {line}
            {"\n"}
          </span>
        ))}
      </code>
    </pre>
  </div>
);

/** A section head, exactly HOME's: title, a one-line promise, a hairline under */
const Head = ({ id, title, sub }: { id: string; title: string; sub: string }) => (
  <div className="hx-head">
    <div className="hx-head-t">
      <h2 id={id}>{title}</h2>
      <p>{sub}</p>
    </div>
  </div>
);

/** One tab per way in; MCP has a second row, one pill per client */
const WAYS = ["MCP", "HTTP", "SKILL.md", "CLI"] as const;
type Way = (typeof WAYS)[number];
const WAY_NOTES: { name: Way; note: string }[] = [
  { name: "MCP", note: "one URL, no key" },
  { name: "HTTP", note: "any fetch works" },
  { name: "SKILL.md", note: "teach it once" },
  { name: "CLI", note: NPM_PUBLISHED ? "for a shell" : "npm, coming soon" },
];
const Ways = ({ way, setWay }: { way: Way; setWay: (w: Way) => void }) => {
  const [client, setClient] = useState(0);
  return (
    <div className="ag-ways">
      <div className="ag-seg" role="tablist" aria-label="Ways in">
        {WAYS.map((w) => (
          <button key={w} type="button" role="tab" id={`ag-way-${w}`} aria-selected={way === w} aria-controls="ag-way-panel" className={way === w ? "is-on" : undefined} onClick={() => setWay(w)}>
            {w}
          </button>
        ))}
      </div>
      <div className="ag-way" id="ag-way-panel" role="tabpanel" aria-labelledby={`ag-way-${way}`}>
        {way === "MCP" && (
          <>
            <div className="ag-way-l">
              <h3>One URL, nothing to install.</h3>
              <p>
                Hosted at <code>{MCP_URL}</code> over Streamable HTTP, CORS-open, no key. Every prompt is also a resource at{" "}
                <code>instalanding://prompt/&lt;slug&gt;</code>.
              </p>
              <p className="ag-way-label">Tools</p>
              <ul className="ag-chips">
                {["search_prompts", "inspect_prompt", "get_prompt", "get_demo_source", "list_categories", "search_systems", "get_system", "get_motion"].map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className="ag-way-r">
              <div className="ag-pills" role="tablist" aria-label="MCP client">
                {MCP_CLIENTS.map((c, i) => (
                  <button key={c.name} type="button" role="tab" aria-selected={client === i} className={client === i ? "is-on" : undefined} onClick={() => setClient(i)}>
                    {c.name}
                  </button>
                ))}
              </div>
              <p className="ag-where">{MCP_CLIENTS[client].where}</p>
              <Code label={`${MCP_CLIENTS[client].name} · MCP config`} code={MCP_CLIENTS[client].block} />
            </div>
          </>
        )}
        {way === "HTTP" && (
          <>
            <div className="ag-way-l">
              <h3>Works with anything that can fetch.</h3>
              <p>Flat files at stable URLs: the manifest, then one brief, raw or with its metadata. No account, no JavaScript, CORS open.</p>
            </div>
            <div className="ag-way-r">
              <Code label="shell · HTTP" code={HTTP_BLOCK} />
            </div>
          </>
        )}
        {way === "SKILL.md" && (
          <>
            <div className="ag-way-l">
              <h3>Teach the loop once.</h3>
              <p>Drop the skill into the project and every session after knows how to search, inspect and build from the library. Agents that read AGENTS.md need one line.</p>
            </div>
            <div className="ag-way-r">
              <Code label="shell · skill install" code={SKILL_BLOCK} />
            </div>
          </>
        )}
        {way === "CLI" && (
          <>
            <div className="ag-way-l">
              <h3>For agents with a shell.</h3>
              {NPM_PUBLISHED ? (
                <p>
                  Results on stdout, everything else on stderr, <code>--json</code> on every command, exit codes 0 / 1 / 2. <code>get</code> prints the brief
                  and nothing else, so it pipes.
                </p>
              ) : (
                <p>
                  <strong>The CLI lands with the npm release.</strong> Until then, the hosted MCP server and plain HTTP do everything it does.
                </p>
              )}
            </div>
            <div className="ag-way-r">
              {NPM_PUBLISHED ? (
                <Code label="shell · CLI" code={CLI_BLOCK} />
              ) : (
                <div className="ag-soon">
                  <span>npx -y instalanding</span>
                  <b>Coming with the npm release</b>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/** The handoff, with its brackets marked as the parts to fill in */
const Handoff = () => (
  <p className="ag-hand-text">
    {HANDOFF_BLOCK.replace(/\n/g, " ")
      .split(/(<[^>]+>)/)
      .map((part, i) => (part.startsWith("<") ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>))}
  </p>
);

const ENDPOINTS: { path: string; href?: string; does: string }[] = [
  { path: "/SKILL.md", href: "/SKILL.md", does: "How to use the library, step by step. Start here." },
  { path: "/prompts.json", href: "/prompts.json", does: "The manifest: every entry's metadata, stack, sections and URLs." },
  { path: "/p/<slug>.txt", does: "One brief, raw, ready to paste." },
  { path: "/p/<slug>.json", does: "The brief plus its metadata." },
  { path: "/llms.txt", href: "/llms.txt", does: "A short index, per the llms.txt convention." },
  { path: "/demos/<file>.html", does: "The reference builds. Static, CORS-open." },
];

const Agents = () => {
  useAgentDark();
  const { hash } = useLocation();
  const [way, setWay] = useState<Way>("MCP");
  // A way picked in the hero's diagram opens its tab further down
  const pickWay = (w: Way) => {
    setWay(w);
    document.getElementById("agents-ways")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useSeo({
    title: "For Agents — Give Your Agent Better Taste",
    description:
      "INSTALANDING.AI is a library of landing pages and UI components written for coding agents: a CLI, an MCP server, plain HTTP and a SKILL.md, all reading the same one-shot briefs and single-file reference builds.",
    canonical: "/agents",
  });

  // "Works with…" links here as /agents#agents-ways: land on that section
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) window.requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, [hash]);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="home ag">
        <SiteTopBar />
        <AgentPanel />

        <section className="ag-hero" aria-labelledby="ag-title">
          <div className="ag-hero-l">
            <p className="ag-hero-k">
              <span className="ag-live" aria-hidden="true" /> FOR AGENTS · ONE PROTOCOL
            </p>
            <h1 id="ag-title">
              <span>Give your agent</span> <span>better <em>taste.</em></span>
            </h1>
            <p className="ag-hero-copy">
              A library of landing pages and UI components written for coding agents first, and the people supervising them second.
            </p>
            <div className="ag-hero-ctas">
              <CopyButton code={HANDOFF_BLOCK} what="agent instruction" className="ag-btn ag-btn--ink">
                Copy agent instruction
              </CopyButton>
              <a className="ag-btn ag-btn--line" href="/SKILL.md">
                Read SKILL.md <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
            <ul className="ag-hero-facts" aria-label="What it takes">
              <li>
                <b>0</b> keys or accounts
              </li>
              <li>
                <b>4</b> ways in
              </li>
              <li>
                <b>1</b> HTML file per build
              </li>
            </ul>
          </div>
          <div className="ag-hero-r">
            <AgentSwitchboard ways={WAY_NOTES} onPick={pickWay} />
          </div>
        </section>

        <section className="ag-sec" aria-labelledby="agents-loop">
          <Head id="agents-loop" title="The loop" sub="Whichever way your agent connects, it does the same six things." />
          <ol className="ag-loop">
            {LOOP.map((step, i) => (
              <li key={step.verb}>
                <span className="ag-n">{String(i + 1).padStart(2, "0")}</span>
                <code>{step.verb}</code>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="ag-sec" id="agents-ways" aria-labelledby="agents-ways-t">
          <Head id="agents-ways-t" title="Four ways in, one library" sub="An MCP server, plain HTTP, a SKILL.md and a CLI, all reading the same files." />
          <Ways way={way} setWay={setWay} />
        </section>

        <section className="ag-hand" aria-labelledby="agents-handoff">
          <div className="ag-hand-l">
            <p className="ag-kicker">NOTHING TO INSTALL</p>
            <h2 id="agents-handoff">Hand it to your agent.</h2>
            <p>Paste this into Claude Code, Codex, Cursor, OpenCode or any agent that can fetch a URL, and fill in the brackets.</p>
            <CopyButton code={HANDOFF_BLOCK} what="agent instruction" className="ag-btn ag-btn--fill">
              Copy the instruction
            </CopyButton>
          </div>
          <div className="ag-hand-r">
            <Handoff />
          </div>
        </section>

        <section className="ag-sec" aria-labelledby="agents-manifesto">
          <Head id="agents-manifesto" title="The manifesto" sub="Eight rules the library is built on." />
          <ol className="ag-tenets">
            {TENETS.map((t, i) => (
              <li key={t.title}>
                <span className="ag-n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{t.title}</h3>
                <p>{t.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="ag-sec" aria-labelledby="agents-file">
          <Head id="agents-file" title="Every file is a map" sub="Each reference build is one HTML file that opens from disk, and starts with a header written for the agent about to edit it." />
          <FileMap src={EXHIBIT_DEMO} name="fire-button.html" />
          <ol className="ag-fm-points">
            <li>
              <span className="ag-n">01</span>
              <b>Written for the agent.</b> The header names the tokens, the sections in order, what each script does and what breaks.
            </li>
            <li>
              <span className="ag-n">02</span>
              <b>Every region is marked.</b> Top-level regions carry <code>data-section</code>; widgets worth lifting carry <code>data-component</code>.
            </li>
            <li>
              <span className="ag-n">03</span>
              <b>Known before downloaded.</b> The same section list is in the manifest, so an agent knows the structure before it fetches a byte.
            </li>
          </ol>
        </section>

        <section className="ag-sec ag-sec--last" aria-labelledby="agents-endpoints">
          <Head id="agents-endpoints" title="Endpoints" sub="Static, CORS-open, at the same URLs for every agent." />
          <ul className="ag-ends">
            {ENDPOINTS.map((e) => {
              const inner = (
                <>
                  <code>{e.path}</code>
                  <span>{e.does}</span>
                  {e.href && <ArrowUpRight size={17} aria-hidden="true" />}
                </>
              );
              return <li key={e.path}>{e.href ? <a href={e.href}>{inner}</a> : <div>{inner}</div>}</li>;
            })}
          </ul>
        </section>
      </main>
    </div>
  );
};

export default Agents;
