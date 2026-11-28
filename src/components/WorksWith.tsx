import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/**
 * "Works with Claude, Codex, Gemini, Cursor, Grokbot & more": the agents' logos
 * in an overlapping stack, then their names, linking to how to connect them
 * (the Agents page). On HOME's hero and in the band at the foot of the page.
 * Logos live in public/agents/<id>.png (96x96).
 */
const AGENTS = [
  { id: "claude", name: "Claude" },
  { id: "codex", name: "Codex" },
  { id: "gemini", name: "Gemini" },
  { id: "cursor", name: "Cursor" },
  { id: "grokbot", name: "Grokbot" },
];
const NAMES = AGENTS.map((a) => a.name);

const WorksWith = ({ className }: { className?: string }) => (
  <Link
    to="/agents#agents-ways"
    className={`hh-works${className ? ` ${className}` : ""}`}
    aria-label={`Works with ${NAMES.join(", ")} and more: see how to connect`}
  >
    <span className="hh-works-logos" aria-hidden="true">
      {AGENTS.map((a) => (
        <img key={a.id} src={`/agents/${a.id}.png`} alt="" width={96} height={96} className={`hh-works-${a.id}`} />
      ))}
    </span>
    <span className="hh-works-text">
      Works with <b>{NAMES.join(", ")}</b> &amp; more
    </span>
    <ArrowRight size={17} aria-hidden="true" />
  </Link>
);

export default WorksWith;
