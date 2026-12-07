import { useEffect, useState } from "react";

/**
 * The AGENTS hero's diagram: every agent (left) wired through the ways in
 * (middle) to the one library (right). One way is lit at a time, cycling on its
 * own; pointing at a way lights it, and clicking it opens that way's tab below.
 * Signals run along the lit route (none under reduced motion).
 * Drawn in one SVG on a fixed grid, so the wires always meet their nodes.
 */
export type WayName = "HTTP" | "SKILL.md" | "CLI";

const AGENTS = [
  { id: "claude", name: "Claude" },
  { id: "codex", name: "Codex" },
  { id: "gemini", name: "Gemini" },
  { id: "cursor", name: "Cursor" },
  { id: "grokbot", name: "Grokbot" },
];
const W = 640;
const H = 408;
const A = { x: 8, w: 138, h: 44, cy: (i: number) => 52 + i * 76 };
const M = { x: 252, w: 142, h: 56, gap: 76 };
const L = { x: 494, w: 138, y: 70, h: 268 };
const FILES = ["SKILL.md", "prompts.json", "/p/<slug>.txt", "/demos/*.html"];

/** The ways stack centred on the board, and land on the library centred too */
const wayY = (i: number, n: number) => H / 2 + (i - (n - 1) / 2) * M.gap;
const libY = (j: number, n: number) => L.y + L.h / 2 + (j - (n - 1) / 2) * 24;

const curve = (x1: number, y1: number, x2: number, y2: number) => {
  const mx = (x1 + x2) / 2;
  return `M${x1} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
};

const AgentSwitchboard = ({ ways, onPick }: { ways: { name: WayName; note: string }[]; onPick: (w: WayName) => void }) => {
  const [lit, setLit] = useState(0);
  const [held, setHeld] = useState(false);
  const [motion, setMotion] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setMotion(!mq.matches);
  }, []);
  // Cycle through the ways until someone points at one
  useEffect(() => {
    if (held || !motion) return;
    const t = window.setInterval(() => setLit((i) => (i + 1) % ways.length), 2600);
    return () => window.clearInterval(t);
  }, [held, motion, ways.length]);

  return (
    <svg className="ag-board" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Every agent reaches the library through the same ways in">
      {/* wires: agents to every way, then every way to the library */}
      <g className="ag-wires" aria-hidden="true">
        {AGENTS.map((a, i) =>
          ways.map((_, j) => (
            <path key={`${a.id}-${j}`} className={j === lit ? "is-lit" : undefined} d={curve(A.x + A.w, A.cy(i), M.x, wayY(j, ways.length))} />
          )),
        )}
        {ways.map((_, j) => (
          <path key={`out-${j}`} id={`ag-out-${j}`} className={j === lit ? "is-lit is-out" : "is-out"} d={curve(M.x + M.w, wayY(j, ways.length), L.x, libY(j, ways.length))} />
        ))}
      </g>

      {/* signals along the lit route */}
      {motion && (
        <g className="ag-sparks" aria-hidden="true" key={lit}>
          {AGENTS.map((a, i) => (
            <circle key={a.id} r="3.2">
              <animateMotion dur="1.6s" begin={`${i * 0.22}s`} repeatCount="indefinite" path={curve(A.x + A.w, A.cy(i), M.x, wayY(lit, ways.length))} />
            </circle>
          ))}
          <circle r="4" className="is-out">
            <animateMotion dur="1.1s" begin="0.4s" repeatCount="indefinite" path={curve(M.x + M.w, wayY(lit, ways.length), L.x, libY(lit, ways.length))} />
          </circle>
        </g>
      )}

      {/* agents */}
      {AGENTS.map((a, i) => (
        <g key={a.id} className="ag-node ag-node--agent" transform={`translate(${A.x} ${A.cy(i) - A.h / 2})`}>
          <rect width={A.w} height={A.h} rx="12" />
          <image href={`/agents/${a.id}.png`} x="10" y="9" width="26" height="26" />
          <text x="46" y={A.h / 2 + 5}>{a.name}</text>
        </g>
      ))}

      {/* the ways in */}
      {ways.map((w, j) => (
        <g
          key={w.name}
          className={`ag-node ag-node--way${j === lit ? " is-lit" : ""}`}
          transform={`translate(${M.x} ${wayY(j, ways.length) - M.h / 2})`}
          role="button"
          tabIndex={0}
          aria-label={`${w.name}: ${w.note}. Show how to connect`}
          onPointerEnter={() => {
            setLit(j);
            setHeld(true);
          }}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => {
            setLit(j);
            setHeld(true);
          }}
          onBlur={() => setHeld(false)}
          onClick={() => onPick(w.name)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onPick(w.name);
            }
          }}
        >
          <rect width={M.w} height={M.h} rx="14" />
          <text className="ag-way-name" x="18" y="25">
            {w.name}
          </text>
          <text className="ag-way-note" x="18" y="43">
            {w.note}
          </text>
          <path className="ag-way-arrow" d={`M${M.w - 26} ${M.h / 2 - 5} l5 5 -5 5`} />
        </g>
      ))}

      {/* the library */}
      <g className="ag-node ag-node--lib" transform={`translate(${L.x} ${L.y})`}>
        <rect width={L.w} height={L.h} rx="16" />
        <text className="ag-lib-k" x="16" y="30">
          ONE LIBRARY
        </text>
        <text className="ag-lib-t" x="16" y="56">
          instalanding
        </text>
        <text className="ag-lib-t" x="16" y="76">
          .ai
        </text>
        {FILES.map((f, i) => (
          <g key={f} transform={`translate(12 ${112 + i * 36})`}>
            <rect className="ag-lib-file" width={L.w - 24} height="28" rx="7" />
            <text className="ag-lib-f" x="10" y="18.5">
              {f}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
};

export default AgentSwitchboard;
