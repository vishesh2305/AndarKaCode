// The name in the header, with letters that play with each other: they drop in, then every few seconds act
// out a little scene together (wordmark.css). Hover a letter: it jumps and its neighbours lean away.
import { useEffect, useMemo, useState } from "react";
import "../wordmark.css";

const LETTERS = [..."AndarKaCode"].map((ch, i) => ({ ch, i, part: i < 5 ? "andar" : i < 7 ? "ka" : "code" }));
const COLORS = ["var(--sky)", "var(--bubblegum)", "var(--sunny)", "var(--mint)", "var(--lilac)"];
const SCENES = ["wave", "squeeze", "domino", "flip", "scatter", "peek"];
const EVERY_MS = 6000;
const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function Wordmark({ className = "" }) {
  const [run, setRun] = useState(0); // 0: drop in; then one scene after another
  const [poke, setPoke] = useState(null);

  useEffect(() => {
    if (calm()) return undefined;
    const timer = setInterval(() => setRun((r) => r + 1), EVERY_MS);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (poke === null) return undefined;
    const timer = setTimeout(() => setPoke(null), 600);
    return () => clearTimeout(timer);
  }, [poke]);

  const scene = calm() ? "still" : run === 0 ? "assemble" : SCENES[(run - 1) % SCENES.length];
  // Where each letter flies to in "scatter" (and its tilt when it drops in): new for every scene.
  const flung = useMemo(
    () => LETTERS.map(() => ({ dx: `${(Math.random() * 2 - 1) * 0.9}em`, dy: `${(Math.random() * 2 - 1) * 0.8}em`, r: `${Math.random() * 120 - 60}deg` })),
    [run]
  );
  const reaction = (i) => (poke === null ? "" : i === poke ? " wm-poke" : i === poke - 1 ? " wm-lean-l" : i === poke + 1 ? " wm-lean-r" : "");

  return (
    <span className={`wm wm--${scene} ${className}`.trim()} key={run}>
      <span className="wm-sr">AndarKaCode</span>
      {LETTERS.map(({ ch, i, part }) => (
        <span
          key={i}
          aria-hidden="true"
          className={`wm-l wm-${part}`}
          style={{ "--i": i, "--c": COLORS[i % COLORS.length], "--dx": flung[i].dx, "--dy": flung[i].dy, "--r": flung[i].r }}
          onMouseEnter={() => setPoke(i)}
        >
          <span className={`wm-g${reaction(i)}`}>{ch}</span>
        </span>
      ))}
    </span>
  );
}
