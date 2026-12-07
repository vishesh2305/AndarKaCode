import React, { useState } from "react";
import "../landing.css";

// Clean bespoke SVG icons
const Icons = {
  Bolt: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Upload: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  Metro: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6" cy="6" r="3" />
      <circle cx="18" cy="18" r="3" />
      <path d="M6 9v3a6 6 0 0 0 6 6h3" />
    </svg>
  ),
  Studio: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="18" x2="12" y2="21" />
    </svg>
  ),
  Frontend: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="20" height="18" rx="3" />
      <path d="M2 8h20" />
      <circle cx="5" cy="5.5" r="0.75" fill="currentColor" />
      <circle cx="8" cy="5.5" r="0.75" fill="currentColor" />
      <circle cx="11" cy="5.5" r="0.75" fill="currentColor" />
      <path d="M6 13h4M6 17h8" />
    </svg>
  ),
  Backend: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="20" height="6" rx="2" />
      <rect x="2" y="15" width="20" height="6" rx="2" />
      <circle cx="6" cy="6" r="1" fill="currentColor" />
      <circle cx="6" cy="18" r="1" fill="currentColor" />
      <path d="M12 9v6" />
      <path d="M9 12h6" />
    </svg>
  ),
  ShieldCheck: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  CursorButton: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="9" rx="3" />
      <line x1="7" y1="8.5" x2="12" y2="8.5" />
      <path d="M13 13l3.2 6.8 1.8-3.4 3.8.4-5.8-6.3-1 2.5z" />
    </svg>
  ),
  Flask: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 2v5.5L4.5 18a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 7.5V2" />
      <line x1="8.5" y1="2" x2="15.5" y2="2" />
      <path d="M7 16h10" />
      <circle cx="10" cy="12" r="1" fill="currentColor" />
    </svg>
  ),
  Package: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16.5 9.4 7.55 4.24a1.8 1.8 0 0 0-1.8 0L3.5 5.5a1.8 1.8 0 0 0-.9 1.55v9.9a1.8 1.8 0 0 0 .9 1.55l2.25 1.3a1.8 1.8 0 0 0 1.8 0l8.95-5.16a1.8 1.8 0 0 0 .9-1.55v-2.1" />
      <polyline points="3.29 7 12 12 20.71 7" />
      <line x1="12" y1="22" x2="12" y2="12" />
      <circle cx="18" cy="16" r="3" />
      <path d="m17 16 1 1 2-2" />
    </svg>
  ),
  Check: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
};

export function LandingPage({ onOpenStudio, onNewProject, onOpenPresentation }) {
  const scrollTo = (id) => (e) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };
  // Live mock state in Hero
  const [searchTerm, setSearchTerm] = useState("");
  const [mockRows, setMockRows] = useState([
    { id: 1, name: "Aarav Patel", role: "Frontend Lead", dept: "Engineering", status: "Active" },
    { id: 2, name: "Diya Sharma", role: "Product Designer", dept: "Design", status: "Active" },
    { id: 3, name: "Kabir Mehta", role: "Backend Architect", dept: "Engineering", status: "Pending" },
  ]);

  const filteredRows = mockRows.filter(
    (r) =>
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleStatus = (id) => {
    setMockRows((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: r.status === "Active" ? "Pending" : "Active" } : r
      )
    );
  };

  const stations = [
    { num: 1, name: "Upload", place: "Laptop A", badgeClass: "a", desc: "Fingerprinted with SHA-256 and visual dHash to reuse previous verified builds." },
    { num: 2, name: "Read", place: "Laptop A", badgeClass: "a", desc: "Vision AI extracts every table, form, button, search box, filter, and stat card." },
    { num: 3, name: "Plan", place: "Laptop A", badgeClass: "a", desc: "Deterministic rule table derives the App Spec with visible evidence links. No guessing." },
    { num: 4, name: "Pages & Backend", place: "Split A & B", badgeClass: "both", desc: "Windows GPU draws pixel-exact Tailwind pages; Mac generates Express 5 backend templates." },
    { num: 5, name: "Sync Check", place: "Laptop A", badgeClass: "a", desc: "Cryptographic hash barrier: integration only starts when pages and backend match the spec." },
    { num: 6, name: "Wire", place: "Laptop A", badgeClass: "a", desc: "Zero-dependency app.js binder connects data-field and data-action markers to endpoints." },
    { num: 7, name: "Verify", place: "Laptop A", badgeClass: "a", desc: "Spins up on a throwaway database. Headless browser clicks every button like a human." },
    { num: 8, name: "Ready", place: "Laptop A", badgeClass: "a", desc: "Live preview opens on port 4001, and you download a clean ZIP that runs with npm start." },
  ];

  const features = [
    {
      icon: <Icons.Frontend />,
      iconClass: "sky",
      title: "Wired Frontend",
      desc: "Pixel-accurate HTML styled with Tailwind CSS, mapped with exact data markers for add, edit, delete, and search.",
      pill: "Tailwind CSS + Plain JS Binder"
    },
    {
      icon: <Icons.Backend />,
      iconClass: "mint",
      title: "Express 5 Backend",
      desc: "Clean, documented REST API with Mongoose 9 models, input validation, RegExp search, and pagination built from templates.",
      pill: "Express 5 + Mongoose 9"
    },
    {
      icon: <Icons.ShieldCheck />,
      iconClass: "bubblegum",
      title: "Zero Hallucinated Auth",
      desc: "If your screenshot doesn't show a login screen, no auth code is generated. Every single line of code must trace to visible evidence.",
      pill: "No Evidence, No Code"
    },
    {
      icon: <Icons.CursorButton />,
      iconClass: "sunny",
      title: "AI For Custom Buttons",
      desc: "Buttons that templates don't cover ('Give 10% Raise', 'Approve') are coded by a specialized model, AST checked, and test-pressed in a sandbox.",
      pill: "Acorn AST Safety Check"
    },
    {
      icon: <Icons.Flask />,
      iconClass: "lilac",
      title: "Automated Pre-Flight Tests",
      desc: "Before you download, the app runs against a throwaway database. Headless browser clicks every button and verifies state changes.",
      pill: "Built-in node:test Suite"
    },
    {
      icon: <Icons.Package />,
      iconClass: "mint",
      title: "100% Runnable ZIP",
      desc: "Download the complete source code as a ZIP archive. Unzip, run npm install && npm start, and open your working app on port 3000.",
      pill: "npm start Ready"
    }
  ];

  return (
    <div className="landing-viewport">
      {/* FLOATING DECORATIVE BACKGROUND SVGS */}
      <svg className="bg-decor bg-decor--star-1" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 2 Q20 20 38 20 Q20 20 20 38 Q20 20 2 20 Q20 20 20 2 Z" fill="#ffd166" stroke="#1f2547" strokeWidth="2.5" />
      </svg>

      <svg className="bg-decor bg-decor--brackets" viewBox="0 0 60 40" aria-hidden="true">
        <rect x="2" y="2" width="56" height="36" rx="10" fill="#b9a7ff" stroke="#1f2547" strokeWidth="2.5" />
        <path d="M18 14 L12 20 L18 26 M42 14 L48 20 L42 26 M32 12 L28 28" fill="none" stroke="#1f2547" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      <svg className="bg-decor bg-decor--squiggle" viewBox="0 0 100 40" aria-hidden="true">
        <path d="M5 20 Q20 5 35 20 T65 20 T95 20" fill="none" stroke="#4cc9f0" strokeWidth="4" strokeLinecap="round" />
      </svg>

      <svg className="bg-decor bg-decor--star-2" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 2 Q20 20 38 20 Q20 20 20 38 Q20 20 2 20 Q20 20 20 2 Z" fill="#ff6b9a" stroke="#1f2547" strokeWidth="2.5" />
      </svg>

      <svg className="bg-decor bg-decor--metro-track" viewBox="0 0 80 80" aria-hidden="true">
        <path d="M10 70 Q40 70 70 40 L70 10" fill="none" stroke="#3ddc97" strokeWidth="5" strokeLinecap="round" />
        <circle cx="10" cy="70" r="7" fill="#ffd166" stroke="#1f2547" strokeWidth="2.5" />
        <circle cx="70" cy="10" r="7" fill="#4cc9f0" stroke="#1f2547" strokeWidth="2.5" />
      </svg>

      <svg className="bg-decor bg-decor--code-pill" viewBox="0 0 70 34" aria-hidden="true">
        <rect x="2" y="2" width="66" height="30" rx="15" fill="#ffd166" stroke="#1f2547" strokeWidth="2.5" />
        <circle cx="22" cy="17" r="3.5" fill="#1f2547" />
        <circle cx="35" cy="17" r="3.5" fill="#1f2547" />
        <circle cx="48" cy="17" r="3.5" fill="#1f2547" />
      </svg>

      <svg className="bg-decor bg-decor--star-3" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 2 Q20 20 38 20 Q20 20 20 38 Q20 20 2 20 Q20 20 20 2 Z" fill="#4cc9f0" stroke="#1f2547" strokeWidth="2.5" />
      </svg>

      {/* SINGLE UNIFIED TOP NAVIGATION BAR */}
      <header className="landing-topbar" id="top">
        <div className="landing-wrap landing-topbar__inner">
          <button
            type="button"
            className="landing-brand"
            onClick={onOpenStudio}
            style={{ background: "none", border: 0, padding: 0, font: "inherit" }}
          >
            <svg className="brand-mascot" viewBox="-20 -18 40 36" aria-hidden="true" style={{ width: 34, height: 30 }}>
              <rect x="-17" y="-15" width="34" height="30" rx="12" />
              <circle cx="-6" cy="-2" r="2.6" />
              <circle cx="6" cy="-2" r="2.6" />
              <path d="M-5 6 Q0 9 5 6" />
            </svg>
            <span className="brand-name">AndarKaCode</span>
            <span className="brand-hindi" lang="hi">अंदर का कोड</span>
          </button>

          <nav className="landing-topbar__links">
            <a href="#pipeline" onClick={scrollTo("pipeline")} className="landing-topbar__link">The Metro Line</a>
            <a href="#features" onClick={scrollTo("features")} className="landing-topbar__link">What You Get</a>
          </nav>

          <div className="landing-topbar__actions" style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {onOpenPresentation && (
              <button
                type="button"
                className="landing-btn landing-btn--secondary"
                style={{ padding: "8px 16px", fontSize: "0.95rem" }}
                onClick={onOpenPresentation}
              >
                <Icons.Metro />
                <span>Present</span>
              </button>
            )}
            <button
              type="button"
              className="landing-btn landing-btn--primary"
              style={{ padding: "8px 18px", fontSize: "0.95rem" }}
              onClick={onOpenStudio}
            >
              <Icons.Studio />
              <span>Open Studio →</span>
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="landing-hero">
        <div className="landing-wrap">
          <div className="landing-hero__grid">
            <div className="landing-hero__copy">
              <div className="landing-badge">
                <Icons.Bolt />
                <span>Phase 1 • Screenshot-Only Synthesis</span>
              </div>
              <h1 className="landing-hero__title">
                Screenshots in.<br />
                <span className="highlight">A working app out.</span>
              </h1>
              <p className="landing-hero__lead">
                Upload screenshots of an app's UI. AndarKaCode reads the visible elements, derives the App Spec with strict evidence, generates Tailwind pages and an Express 5 backend, and wires them together.
              </p>

              <div className="landing-hero__cta-group">
                <button type="button" className="landing-btn landing-btn--primary" onClick={onNewProject}>
                  <Icons.Upload />
                  <span>Upload Screenshots &amp; Build</span>
                </button>
                <a href="#pipeline" onClick={scrollTo("pipeline")} className="landing-btn landing-btn--secondary">
                  <Icons.Metro />
                  <span>The Metro Line</span>
                </a>
              </div>

              <div className="landing-hero__proof">
                <div className="landing-hero__proof-item">
                  <Icons.Check />
                  <span>No evidence, no code</span>
                </div>
                <div className="landing-hero__proof-item">
                  <Icons.Check />
                  <span>Pre-flight verification</span>
                </div>
                <div className="landing-hero__proof-item">
                  <Icons.Check />
                  <span>Runnable ZIP export</span>
                </div>
              </div>
            </div>

            {/* Interactive Hero Card */}
            <div className="hero-card">
              <div className="hero-card__header">
                <div className="stage-dots">
                  <span className="stage-dot red"></span>
                  <span className="stage-dot yellow"></span>
                  <span className="stage-dot green"></span>
                </div>
                <span style={{ fontFamily: "var(--mono)", fontSize: "0.8rem", fontWeight: 700 }}>
                  andarkacode://live-preview
                </span>
                <span className="demo-badge active">WIRED &amp; READY</span>
              </div>

              <div className="hero-card__body">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <input
                    type="text"
                    placeholder="Search mock table..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      padding: "6px 12px",
                      border: "1.5px solid var(--ink)",
                      borderRadius: 6,
                      fontFamily: "var(--body)",
                      fontSize: "0.85rem",
                      width: 170
                    }}
                  />
                  <span className="hero-card__label output">PORT 4001: LIVE</span>
                </div>

                <table className="demo-table">
                  <thead>
                    <tr>
                      <th>NAME</th>
                      <th>ROLE</th>
                      <th>STATUS</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row) => (
                      <tr key={row.id}>
                        <td style={{ fontWeight: 700 }}>{row.name}</td>
                        <td>{row.role}</td>
                        <td>
                          <span className={`demo-badge ${row.status === "Active" ? "active" : "pending"}`}>
                            {row.status}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => toggleStatus(row.id)}
                            style={{
                              background: "#fff",
                              border: "1px solid var(--ink)",
                              borderRadius: 4,
                              padding: "2px 8px",
                              fontSize: "0.72rem",
                              cursor: "pointer",
                              boxShadow: "1px 1px 0 var(--ink)"
                            }}
                          >
                            Toggle
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", fontSize: "0.78rem", color: "var(--ink-soft)" }}>
                  <span>⚡ Real-time binding via <code className="code">app.js</code></span>
                  <span>{filteredRows.length} rows • 0 errors</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* METRO LINE SECTION (The 8 Real Stations) */}
      <section className="landing-pipeline-section" id="pipeline">
        <div className="landing-wrap">
          <div className="section-head">
            <span className="section-tag">Pipeline</span>
            <h2 className="section-h2">The 8-Station Metro Line</h2>
            <p className="section-sub">
              Watch every stage of your application build in real-time. The mascot rides along the track as your app progresses from screenshot to production.
            </p>
          </div>

          <div className="metro-stations-grid">
            {stations.map((st) => (
              <div key={st.num} className="metro-card">
                <span className="metro-card__num">{st.num}</span>
                <h4 className="metro-card__title">{st.name}</h4>
                <span className={`metro-card__badge ${st.badgeClass}`}>{st.place}</span>
                <p className="metro-card__desc">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT YOU GET (Actual Features from the README) */}
      <section className="landing-features-section" id="features">
        <div className="landing-wrap">
          <div className="section-head">
            <span className="section-tag" style={{ background: "var(--mint)" }}>Real Output</span>
            <h2 className="section-h2">What You Download</h2>
            <p className="section-sub">
              No partial prototypes or fake buttons. AndarKaCode delivers a production-grade codebase with zero unnecessary dependencies.
            </p>
          </div>

          <div className="features-grid">
            {features.map((feat, idx) => (
              <div key={idx} className="feature-box">
                <div className={`feature-box__icon ${feat.iconClass}`}>{feat.icon}</div>
                <h3 className="feature-box__title">{feat.title}</h3>
                <p className="feature-box__text">{feat.desc}</p>
                <span className="feature-box__pill">{feat.pill}</span>
              </div>
            ))}
          </div>

          {/* Quick Call to Action Banner */}
          <div className="landing-cta">
            <h2 className="landing-cta__title">Start with a screenshot.</h2>
            <p className="landing-cta__text">
              Drop 1 to 10 screenshots into the Studio and get your full-stack app in minutes.
            </p>
            <button
              type="button"
              className="landing-btn landing-btn--primary"
              style={{ fontSize: "1.15rem", padding: "14px 32px" }}
              onClick={onNewProject}
            >
              <Icons.Upload />
              <span>Launch Project Builder</span>
            </button>
          </div>
        </div>
      </section>

      {/* PROMINENT FOOTER */}
      <footer className="landing-footer">
        <div className="landing-wrap">
          <div className="landing-footer__grid">
            <div>
              <div className="landing-footer__brand-title">
                <svg className="brand-mascot" viewBox="-20 -18 40 36" aria-hidden="true" style={{ width: 32, height: 28 }}>
                  <rect x="-17" y="-15" width="34" height="30" rx="12" />
                  <circle cx="-6" cy="-2" r="2.6" />
                  <circle cx="6" cy="-2" r="2.6" />
                  <path d="M-5 6 Q0 9 5 6" />
                </svg>
                <span>AndarKaCode</span>
                <span className="brand-hindi" lang="hi" style={{ fontSize: "0.85rem" }}>अंदर का कोड</span>
              </div>
              <p className="landing-footer__desc">
                Screenshots in, a working app out. Building the code that is hidden inside your screenshots.
              </p>
            </div>

            <div>
              <h4 className="landing-footer__col-title">Navigation</h4>
              <ul className="landing-footer__links">
                <li><a href="#pipeline" onClick={scrollTo("pipeline")} className="landing-footer__link">The Metro Line</a></li>
                <li><a href="#features" onClick={scrollTo("features")} className="landing-footer__link">What You Get</a></li>
                <li><a href="#top" onClick={(e) => { e.preventDefault(); onOpenStudio(); }} className="landing-footer__link">Open Studio</a></li>
                {onOpenPresentation && (
                  <li><a href="#/present" onClick={(e) => { e.preventDefault(); onOpenPresentation(); }} className="landing-footer__link">Metro Presentation</a></li>
                )}
              </ul>
            </div>

            <div>
              <h4 className="landing-footer__col-title">About Phase 1</h4>
              <ul className="landing-footer__links">
                <li><span style={{ color: "var(--ink-soft)" }}>Screenshot-only synthesis</span></li>
                <li><span style={{ color: "var(--ink-soft)" }}>Node 22 + React 19 + Express 5</span></li>
                <li><span style={{ color: "var(--ink-soft)" }}>Tested Red → Green</span></li>
              </ul>
            </div>
          </div>

          <div className="landing-footer__bottom">
            <span>© AndarKaCode • Phase 1</span>
            <span>Evidence-driven app synthesis • Node 22</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
