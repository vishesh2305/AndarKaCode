import React from "react";

// Official vector logos (clean, no emojis)
const GitHubIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z" />
    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.99 0 12s.45 3.85 1.24 5.42l4.04-3.15z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
  </svg>
);

const BackArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const AlertTriangleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

export function SignIn({ view, onBack }) {
  const buttons = view?.buttons && view.buttons.length > 0 ? view.buttons : [
    { provider: "github", label: "Sign in with GitHub", href: "/auth/github/start" },
    { provider: "google", label: "Sign in with Google", href: "/auth/google/start" }
  ];

  return (
    <main className="sign-in-viewport">
      {onBack && (
        <button
          type="button"
          className="btn-back-to-studio"
          onClick={onBack}
          title="Return to Builder Studio"
        >
          <BackArrowIcon />
          <span>Back to Studio</span>
        </button>
      )}

      {/* Floating neo-brutalist decorative sticker SVGs */}
      <svg className="bg-decor bg-decor--star-1" viewBox="0 0 40 40" aria-hidden="true" style={{ top: "12%", left: "8%" }}>
        <path d="M20 2 Q20 20 38 20 Q20 20 20 38 Q20 20 2 20 Q20 20 20 2 Z" fill="#ffd166" stroke="#1f2547" strokeWidth="2.5" />
      </svg>
      <svg className="bg-decor bg-decor--brackets" viewBox="0 0 60 40" aria-hidden="true" style={{ top: "18%", right: "10%" }}>
        <rect x="2" y="2" width="56" height="36" rx="10" fill="#b9a7ff" stroke="#1f2547" strokeWidth="2.5" />
        <path d="M18 14 L12 20 L18 26 M42 14 L48 20 L42 26" fill="none" stroke="#1f2547" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      <div className="sign-in-card-neo">
        <div className="sign-in-mascot-wrap">
          <svg className="brand-mascot" viewBox="-20 -18 40 36" aria-hidden="true" style={{ width: 68, height: 60 }}>
            <rect x="-17" y="-15" width="34" height="30" rx="12" fill="#4cc9f0" stroke="#1f2547" strokeWidth="3" />
            <circle cx="-6" cy="-2" r="2.8" fill="#1f2547" />
            <circle cx="6" cy="-2" r="2.8" fill="#1f2547" />
            <path d="M-5 6 Q0 10 5 6" fill="none" stroke="#1f2547" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="0" y1="-15" x2="0" y2="-21" stroke="#1f2547" strokeWidth="2.5" />
            <circle cx="0" cy="-23" r="3" fill="#ffd166" stroke="#1f2547" strokeWidth="2" />
          </svg>
        </div>

        <div className="sign-in-badge">
          <span>ANDAR KA CODE</span>
        </div>

        <h1 className="sign-in-title">Sign in to AndarKaCode</h1>
        <p className="sign-in-sub">
          Screenshots in, a working app out. Sign in with your invited GitHub or Google account to access the Builder Studio.
        </p>

        {view?.message && (
          <div className="sign-in-alert" role="alert">
            <AlertTriangleIcon />
            <span>{view.message}</span>
          </div>
        )}

        <div className="sign-in-btn-stack">
          {buttons.map((b) => (
            <a
              key={b.provider}
              className={`sign-in-oauth-btn btn-${b.provider}`}
              href={b.href}
            >
              {b.provider === "github" ? <GitHubIcon /> : <GoogleIcon />}
              <span>{b.label}</span>
            </a>
          ))}
        </div>

        <div className="sign-in-footer-note">
          <span>Phase 1 • Evidence-driven app generator</span>
        </div>
      </div>
    </main>
  );
}
