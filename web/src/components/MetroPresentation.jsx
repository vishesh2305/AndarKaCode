import React, { useEffect, useState } from "react";
import { PRESENTATION_SLIDES, clampSlide, nextSlide, prevSlide } from "../presentation.js";

export function MetroPresentation({ onExit, onOpenStudio, onNewProject }) {
  const [index, setIndex] = useState(0);
  const [showCue, setShowCue] = useState(false);
  const [openQa, setOpenQa] = useState(0);

  const slide = PRESENTATION_SLIDES[index];
  const total = PRESENTATION_SLIDES.length;

  useEffect(() => {
    const onKey = (e) => {
      if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        setIndex((i) => nextSlide(i));
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        setIndex((i) => prevSlide(i));
      } else if (e.key === "Home") {
        e.preventDefault();
        setIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        setIndex(total - 1);
      } else if (e.key === "Escape") {
        e.preventDefault();
        onExit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onExit, total]);

  return (
    <div className="present-viewport">
      {/* Top presentation bar */}
      <header className="present-topbar">
        <div className="present-brand">
          <svg className="brand-mascot" viewBox="-20 -18 40 36" aria-hidden="true" style={{ width: 32, height: 28 }}>
            <rect x="-17" y="-15" width="34" height="30" rx="12" />
            <circle cx="-6" cy="-2" r="2.6" />
            <circle cx="6" cy="-2" r="2.6" />
            <path d="M-5 6 Q0 9 5 6" />
          </svg>
          <span className="brand-name">AndarKaCode</span>
          <span className="present-pill">METRO DECK</span>
        </div>

        <div className="present-top-actions">
          <span className="present-counter" aria-live="polite">
            Station {index + 1} / {total}
          </span>
          <button
            type="button"
            className={`btn btn-quiet${showCue ? " chip-on" : ""}`}
            onClick={() => setShowCue((v) => !v)}
          >
            {showCue ? "Hide speaker cue" : "Speaker cue"}
          </button>
          <button type="button" className="btn btn-quiet" onClick={onOpenStudio}>
            Open Studio
          </button>
          <button type="button" className="btn btn-quiet" onClick={onExit}>
            Exit (Esc)
          </button>
        </div>
      </header>

      {/* Interactive Metro Line Track */}
      <nav className="present-track" aria-label="Presentation stations">
        <div className="present-track-line" aria-hidden="true">
          <div
            className="present-track-fill"
            style={{ width: `${(index / Math.max(1, total - 1)) * 100}%` }}
          />
        </div>
        {PRESENTATION_SLIDES.map((s, i) => {
          const state = i < index ? "done" : i === index ? "active" : "waiting";
          return (
            <button
              key={s.id}
              type="button"
              className={`present-stop present-stop--${state}`}
              onClick={() => setIndex(clampSlide(i))}
              aria-current={i === index ? "step" : undefined}
              title={`Station ${i + 1}: ${s.title}`}
            >
              {i === index && (
                <svg className="present-mascot" viewBox="-20 -18 40 36" aria-hidden="true">
                  <rect x="-17" y="-15" width="34" height="30" rx="12" fill="#4cc9f0" stroke="#1f2547" strokeWidth="3" />
                  <circle cx="-6" cy="-2" r="2.6" fill="#1f2547" />
                  <circle cx="6" cy="-2" r="2.6" fill="#1f2547" />
                  <path d="M-5 6 Q0 9 5 6" fill="none" stroke="#1f2547" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              )}
              <span className="present-stop-dot" style={{ background: i <= index ? s.color : "#fff" }}>
                {i + 1}
              </span>
              <span className="present-stop-label">{s.short}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Slide Card */}
      <main className="present-stage">
        <article className="present-slide" key={slide.id}>
          <div className="present-slide-head">
            <span className="present-tag" style={{ background: slide.color }}>
              {slide.tag}
            </span>
            <h1 className="present-title">{slide.title}</h1>
            <p className="present-subtitle">{slide.subtitle}</p>
          </div>

          {showCue && (
            <div className="present-cue" role="note">
              <strong>Speaker cue:</strong> {slide.cue}
            </div>
          )}

          <div className="present-body">
            {slide.kind === "cards" && (
              <div className="present-grid-2">
                {slide.cards.map((c) => (
                  <div key={c.label} className="present-box">
                    <div className="present-box-head">
                      <h2>{c.label}</h2>
                      <span className={`present-badge present-badge--${c.tone}`}>{c.badge}</span>
                    </div>
                    <ul className="present-list">
                      {c.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {slide.kind === "pillars" && (
              <div className="present-grid-2">
                {slide.pillars.map((p) => (
                  <div key={p.title} className="present-box">
                    <h2>{p.title}</h2>
                    <p>{p.desc}</p>
                  </div>
                ))}
              </div>
            )}

            {slide.kind === "split" && (
              <div className="present-grid-2">
                {[slide.left, slide.right].map((col) => (
                  <div key={col.title} className="present-box">
                    <div className="present-box-head">
                      <h2>{col.title}</h2>
                      <span className="present-badge">{col.badge}</span>
                    </div>
                    <ul className="present-list">
                      {col.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {slide.kind === "steps" && (
              <div className="present-steps-grid">
                {slide.steps.map((st) => (
                  <div key={st.num} className="present-step-card">
                    <span className="present-step-num">{st.num}</span>
                    <h3>{st.name}</h3>
                    <p>{st.desc}</p>
                  </div>
                ))}
              </div>
            )}

            {slide.kind === "demo" && (
              <div className="present-demo-wrap">
                <div className="present-box">
                  <h2>Live Demo Runbook</h2>
                  <ul className="present-list">
                    {slide.checklist.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="present-demo-actions">
                  <button type="button" className="landing-btn landing-btn--primary" onClick={onNewProject}>
                    Launch New Project (Try a Sample) →
                  </button>
                  <button type="button" className="landing-btn landing-btn--secondary" onClick={onOpenStudio}>
                    Open Existing Projects in Studio
                  </button>
                </div>
              </div>
            )}

            {slide.kind === "metrics" && (
              <div className="present-metrics-grid">
                {slide.metrics.map((m) => (
                  <div key={m.label} className="present-metric-card">
                    <div className="present-metric-val">{m.value}</div>
                    <div className="present-metric-label">{m.label}</div>
                    <div className="present-metric-detail">{m.detail}</div>
                  </div>
                ))}
              </div>
            )}

            {slide.kind === "qa" && (
              <div className="present-qa-list">
                {slide.qa.map((item, i) => {
                  const isOpen = openQa === i;
                  return (
                    <div key={item.q} className={`present-qa-item${isOpen ? " is-open" : ""}`}>
                      <button
                        type="button"
                        className="present-qa-q"
                        aria-expanded={isOpen}
                        onClick={() => setOpenQa(isOpen ? -1 : i)}
                      >
                        <span>{item.q}</span>
                        <span>{isOpen ? "−" : "+"}</span>
                      </button>
                      {isOpen && <p className="present-qa-a">{item.a}</p>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </article>
      </main>

      {/* Bottom PPT Controls */}
      <footer className="present-footer">
        <button
          type="button"
          className="btn btn-quiet present-nav-btn"
          disabled={index === 0}
          onClick={() => setIndex((i) => prevSlide(i))}
        >
          ← Previous
        </button>

        <span className="present-hint">Use ← / → or Space to step · Click any station above · Esc to exit</span>

        <button
          type="button"
          className="btn btn-primary present-nav-btn"
          disabled={index === total - 1}
          onClick={() => setIndex((i) => nextSlide(i))}
        >
          {index === total - 1 ? "End of deck" : "Next station →"}
        </button>
      </footer>
    </div>
  );
}
