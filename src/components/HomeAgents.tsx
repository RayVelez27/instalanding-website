import { useCallback, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { PAGES } from "@/lib/libraryItems";
import HtmlTypewriter from "@/components/HtmlTypewriter";
import WorksWith from "@/components/WorksWith";
import SignupField from "@/components/SignupField";

/**
 * HOME's "Built for agents" band, at the foot of the page: "Hand it to your
 * agent." On the left the promise, the agents it works with (as on the hero)
 * and the New drops email signup (the sidebar's, in the band's style); on the right a
 * terminal where the agent writes the page: the prompt, then index.html
 * streaming in line by line (syntax-coloured, following the line being
 * written) under a progress bar, then "index.html ready", and again.
 */
const DEMO = PAGES.find((p) => p.slug === "kairo-ai-time-assistant-page") ?? PAGES[0];
const TITLE = DEMO.title.replace(/ Landing Page$| Page$/, "");
const BRAND = TITLE.split(" ")[0];

const ASK = `build a landing page like ${BRAND} for my app`;

/* What the agent writes: the top of a single-file page in the demo's brand */
const FILE = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${BRAND} · Your time, handled</title>
  <style>
    :root { --ink: #0b0b0f; --flame: #ff8d5c; }
    .hero h1 {
      font: 600 clamp(56px, 9vw, 128px)/.9 "Inter Tight";
      animation: rise .8s ease-in-out both;
    }
    .btn { background: var(--flame); color: var(--ink); }
  </style>
</head>
<body>
  <section class="hero" data-section="hero">
    <h1>Meet ${BRAND}</h1>
    <p>Your calendar, handled while you sleep.</p>
    <a class="btn" href="#start">Start free</a>
  </section>
  <script>
    document.querySelector(".btn")
      .addEventListener("click", () => start());
  </script>
</body>
</html>`;
const FILE_LINES = FILE.split("\n").length;

const HomeAgents = () => {
  const location = useLocation();
  const [progress, setProgress] = useState(0);
  const onProgress = useCallback((p: number) => setProgress(p), []);
  const done = progress >= 1;

  return (
    <section className="hx-agents home-reveal" aria-labelledby="hx-agents-t">
      <div className="hx-agents-l">
        <h2 id="hx-agents-t">
          Hand it to{" "}
          <br />
          your agent.
        </h2>
        <p className="hx-agents-copy">Every design comes with a plain-text brief and the prompt that builds it.</p>
        <WorksWith className="hx-works" />
        <div className="hx-signup">
          <SignupField variant="band" />
        </div>
      </div>
      <div className="hx-agents-r">
        <div className="hx-term">
          <div className="hx-term-bar" aria-hidden="true">
            <i />
            <i />
            <i />
            <span>agent · ~/my-app</span>
          </div>
          <div className="hx-term-cmd">
            <b aria-hidden="true">›</b> {ASK}
          </div>
          <HtmlTypewriter
            snippet={FILE}
            className="hc hx-term-code"
            follow
            onProgress={onProgress}
            label={`The agent writing ${BRAND}'s index.html, one file, line by line`}
          />
          <div className={`hx-term-status${done ? " is-done" : ""}`} aria-live="polite">
            {done ? (
              <>
                <Check size={16} aria-hidden="true" /> index.html ready <span>· {FILE_LINES} lines · 1 file</span>
              </>
            ) : (
              <>
                <span className="hx-term-spin" aria-hidden="true" />
                writing index.html
                <span className="hx-term-bar-track" aria-hidden="true">
                  <i style={{ transform: `scaleX(${progress})` }} />
                </span>
                <span className="hx-term-pct">{Math.round(progress * 100)}%</span>
              </>
            )}
          </div>
          <div className="hx-term-foot">
            <span>
              <i aria-hidden="true" /> ONE FILE · NO DEPENDENCIES
            </span>
            <Link to={`/prompt/${DEMO.slug}`} state={{ backgroundLocation: location }}>
              {BRAND} template <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeAgents;
