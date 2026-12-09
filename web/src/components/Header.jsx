import React from "react";
import { gpuLight } from "../gateway-light.js";
import { Wordmark } from "./Wordmark.jsx";

// Custom vector SVGs (clean 2.2px stroke, no emojis)
const MacServerIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);

const GpuChipIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect x="9" y="9" width="6" height="6" />
    <line x1="9" y1="1" x2="9" y2="4" />
    <line x1="15" y1="1" x2="15" y2="4" />
    <line x1="9" y1="20" x2="9" y2="23" />
    <line x1="15" y1="20" x2="15" y2="23" />
    <line x1="20" y1="9" x2="23" y2="9" />
    <line x1="20" y1="14" x2="23" y2="14" />
    <line x1="1" y1="9" x2="4" y2="9" />
    <line x1="1" y1="14" x2="4" y2="14" />
  </svg>
);

const LifeBuoyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="4" />
    <line x1="4.93" y1="4.93" x2="9.17" y2="9.17" />
    <line x1="14.83" y1="14.83" x2="19.07" y2="19.07" />
    <line x1="14.83" y1="9.17" x2="19.07" y2="4.93" />
    <line x1="4.93" y1="19.07" x2="9.17" y2="14.83" />
  </svg>
);

const KeyIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="7.5" cy="15.5" r="4.5" />
    <path d="M11 12l9-9" />
    <path d="M18 5l2 2" />
    <path d="M15 8l2 2" />
  </svg>
);

const SignOutIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

function HardwareLight({ icon, label, ok, detail, what }) {
  const statusClass = ok === null ? "light-unknown" : ok ? "light-ok" : "light-off";
  return (
    <div className={`laptop-light ${statusClass}`} data-tip={`${what}\nNow: ${detail}`} tabIndex={0}>
      <span className="light-icon" aria-hidden="true">{icon}</span>
      <span className="light-dot" aria-hidden="true" />
      <span className="light-title">{label}</span>
      <span className="visually-hidden">: {detail}</span>
    </div>
  );
}

export function Header({ health, user, onSignOut, onKeys, onReport, onToggleLanding }) {
  const { ok: gpuReady, detail: gpuDetail } = gpuLight(health);
  const displayName = user?.name ?? user?.email ?? "";
  const initial = displayName.trim().charAt(0).toUpperCase() || "U";

  return (
    <header className="topbar">
      <button
        type="button"
        className="brand brand-btn"
        onClick={onToggleLanding}
        data-tip="Open the landing page: how AndarKaCode works"
        aria-label="AndarKaCode - Go to Landing Page"
      >
        <svg className="brand-mascot" viewBox="-20 -18 40 36" aria-hidden="true">
          <rect x="-17" y="-15" width="34" height="30" rx="12" />
          <circle cx="-6" cy="-2" r="2.6" />
          <circle cx="6" cy="-2" r="2.6" />
          <path d="M-5 6 Q0 9 5 6" />
        </svg>
        <Wordmark className="brand-name" />
      </button>

      <div className="lights">
        <HardwareLight
          icon={<MacServerIcon />}
          label="API"
          what="The server that builds your apps, and its database. Green: ready."
          ok={health ? health.db : null}
          detail={health ? (health.db ? "Builder API and database ready" : "Database not connected") : "checking…"}
        />

        <HardwareLight
          icon={<GpuChipIcon />}
          label="GPU"
          what="The laptop that draws your pages and checks your apps. Green: ready."
          ok={gpuReady}
          detail={gpuDetail}
        />

        <button
          type="button"
          className="header-icon-btn header-icon-btn--report"
          onClick={onReport}
          data-tip="Report a problem: tell the team what went wrong"
          aria-label="Report a problem"
        >
          <LifeBuoyIcon />
        </button>

        {user && (
          <div className="account-cluster">
            <span className="account-avatar" aria-label={`Signed in as ${displayName}`} data-tip={`Signed in as ${displayName}${user.email && user.email !== displayName ? `\n${user.email}` : ""}`} tabIndex={0}>
              {initial}
            </span>
            <button
              type="button"
              className="header-icon-btn"
              onClick={onKeys}
              data-tip="Your AI keys: add your own Gemini, OpenAI or other key"
              aria-label="Manage API Keys"
            >
              <KeyIcon />
            </button>
            <button
              type="button"
              className="header-icon-btn header-icon-btn--danger"
              onClick={onSignOut}
              data-tip={`Sign out (${displayName})`}
              aria-label="Sign out"
            >
              <SignOutIcon />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
