// Step D3: the demo checklist (#/demo). Live checks every 10 s, and the things on stage ticked by hand.
import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { demoChecks, demoVerdict, TICKS } from "../demo-check.js";
import { Robot } from "./Robot.jsx";
import "../demo.css";

const EVERY_MS = 10_000;
const loadTicks = () => {
  try {
    return JSON.parse(localStorage.getItem("demo-ticks")) ?? [];
  } catch {
    return [];
  }
};

export function DemoCheck() {
  const [result, setResult] = useState(null); // { checks, at }
  const [busy, setBusy] = useState(false);
  const [ticks, setTicks] = useState(loadTicks);
  const [, tick] = useState(0); // re-render each second for "checked N s ago"

  const check = useCallback(async () => {
    setBusy(true);
    const started = performance.now();
    const health = await api.health().catch(() => null);
    const ms = performance.now() - started;
    const projects = await api.projects().catch(() => null);
    setResult({ checks: demoChecks({ health, ms, projects }), at: Date.now() });
    setBusy(false);
  }, []);

  useEffect(() => {
    check();
    const poll = setInterval(check, EVERY_MS);
    const clock = setInterval(() => tick((n) => n + 1), 1000);
    return () => (clearInterval(poll), clearInterval(clock));
  }, [check]);

  const toggle = (i) => {
    const next = ticks.includes(i) ? ticks.filter((t) => t !== i) : [...ticks, i];
    setTicks(next);
    localStorage.setItem("demo-ticks", JSON.stringify(next));
  };
  const clearTicks = () => (setTicks([]), localStorage.removeItem("demo-ticks"));

  const verdict = result ? demoVerdict(result.checks) : { mood: "think", text: "Checking everything…" };
  return (
    <main className="demo">
      <header className={`demo-head demo-head--${verdict.mood}`}>
        <Robot mood={verdict.mood} size={110} />
        <div className="demo-head__text">
          <h1>Demo check</h1>
          <p className="demo-verdict" aria-live="polite">{verdict.text}</p>
          <small>{result ? `Checked ${Math.round((Date.now() - result.at) / 1000)} s ago, again every 10 s` : "…"}</small>
        </div>
        <div className="demo-actions">
          <button className="btn" onClick={check} disabled={busy}>{busy ? "Checking…" : "Check again"}</button>
          <a className="btn" href="#/studio">Open Studio</a>
          <a className="btn" href="#/landing">Landing page</a>
        </div>
      </header>

      <section className="demo-card">
        <h2>Live</h2>
        <ul className="demo-list">
          {(result?.checks ?? []).map((c) => {
            const look = c.ok ? "ok" : c.must === false ? "warn" : "bad";
            return (
              <li key={c.id} className={`demo-item demo-item--${look}`}>
                <span className="demo-mark" aria-label={look === "ok" ? "OK" : look === "warn" ? "Warning" : "Not OK"}>{look === "ok" ? "✓" : look === "warn" ? "!" : "✗"}</span>
                <div>
                  <strong>{c.label}</strong>
                  <small>
                    {c.detail}
                    {c.link && <> · <a href={c.link}>open it</a></>}
                  </small>
                  {!c.ok && <small className="demo-fix">Fix: {c.fix}</small>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="demo-card">
        <h2>
          On stage <span className="demo-count">{ticks.length}/{TICKS.length}</span>
        </h2>
        <ul className="demo-list">
          {TICKS.map((t, i) => (
            <li key={t}>
              <label className={`demo-item demo-tick${ticks.includes(i) ? " demo-item--ok" : ""}`}>
                <input type="checkbox" checked={ticks.includes(i)} onChange={() => toggle(i)} />
                <span>{t}</span>
              </label>
            </li>
          ))}
        </ul>
        <button className="btn demo-clear" onClick={clearTicks} disabled={!ticks.length}>Clear ticks</button>
      </section>
    </main>
  );
}
