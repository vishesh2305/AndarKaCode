import React from "react";
import { gatewayLight } from "../gateway-light.js";

// Custom vector SVGs (clean, no emojis, matching design-taste-frontend)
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
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="4" />
    <line x1="4.93" y1="4.93" x2="9.17" y2="9.17" />
    <line x1="14.83" y1="14.83" x2="19.07" y2="19.07" />
    <line x1="14.83" y1="9.17" x2="19.07" y2="4.93" />
    <line x1="4.93" y1="19.07" x2="9.17" y2="14.83" />
  </svg>
);

// High-visibility hardware indicator light with custom SVG icon
function HardwareLight({ icon, label, ok, detail }) {
  const statusClass = ok === null ? "light-unknown" : ok ? "light-ok" : "light-off";
  return (
    <div className={`laptop-light ${statusClass}`} title={`${label}: ${detail}`}>
      <span className="light-icon" aria-hidden="true">{icon}</span>
      <span className="light-dot" aria-hidden="true" />
      <span className="light-title">{label}</span>
      <span className="visually-hidden">: {detail}</span>
    </div>
  );
}

const MetroSlidesIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="4" width="20" height="14" rx="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="18" x2="12" y2="21" />
    <polyline points="8 11 11 8 14 13 17 10" />
  </svg>
);

const ZoomIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);

export function Header({ health, user, onSignOut, onKeys, onReport, onToggleLanding, onOpenPresentation, zoom, onToggleZoom }) {
  const { ok: gpuReady, detail: gpuDetail } = gatewayLight(health?.gateway);

  return (
    <header className="topbar">
      <button
        type="button"
        className="brand brand-btn"
        onClick={onToggleLanding}
        title="AndarKaCode • Go to Landing Page"
        aria-label="AndarKaCode - Go to Landing Page"
      >
        <svg className="brand-mascot" viewBox="-20 -18 40 36" aria-hidden="true">
          <rect x="-17" y="-15" width="34" height="30" rx="12" />
          <circle cx="-6" cy="-2" r="2.6" />
          <circle cx="6" cy="-2" r="2.6" />
          <path d="M-5 6 Q0 9 5 6" />
        </svg>
        <span className="brand-name">AndarKaCode</span>
        <span className="brand-hindi" lang="hi">
          अंदर का कोड
        </span>
      </button>

      <div className="lights">
        <HardwareLight
          icon={<MacServerIcon />}
          label="Mac"
          ok={health ? health.db : null}
          detail={health ? (health.db ? "Builder API and database ready" : "Database not connected") : "checking…"}
        />

        <HardwareLight
          icon={<GpuChipIcon />}
          label="Windows GPU"
          ok={gpuReady}
          detail={gpuDetail}
        />

        {onOpenPresentation && (
          <button
            type="button"
            className="header-btn header-btn--present"
            onClick={onOpenPresentation}
            title="Open step-by-step Metro Line presentation"
          >
            <MetroSlidesIcon />
            <span>Present</span>
          </button>
        )}

        {onToggleZoom && (
          <button
            type="button"
            className={`header-btn${zoom ? " header-btn--active" : ""}`}
            onClick={onToggleZoom}
            aria-pressed={Boolean(zoom)}
            title="Toggle larger projector-friendly text for the metro line and report"
          >
            <ZoomIcon />
            <span>{zoom ? "Zoom: On" : "Zoom"}</span>
          </button>
        )}

        <button
          type="button"
          className="header-btn header-btn--report"
          onClick={onReport}
          title="Report a problem or submit diagnostics"
        >
          <LifeBuoyIcon />
          <span>Report a problem</span>
        </button>

        {user && (
          <span className="account" title={user.email}>
            <span className="user-name">{user.name ?? user.email}</span>
            <button type="button" className="sign-out" onClick={onKeys}>
              Keys
            </button>
            <button type="button" className="sign-out" onClick={onSignOut}>
              Sign out
            </button>
          </span>
        )}
      </div>
    </header>
  );
}
