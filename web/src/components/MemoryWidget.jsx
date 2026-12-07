// Circular Memory button with dustbin icon beside the download button that expands on hover.
import React, { useEffect, useState, useRef } from "react";
import { api } from "../api.js";
import { memoryWords } from "../stations.js";

const TrashIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);

export function MemoryWidget({ refreshKey }) {
  const [counts, setCounts] = useState(null);
  const [busy, setBusy] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const closeTimer = useRef(null);

  useEffect(() => {
    api.memory().then(setCounts, () => setCounts(null));
  }, [refreshKey]);

  async function clear() {
    if (!window.confirm("Forget everything in memory? Your projects stay; new projects are built from scratch.")) return;
    setBusy(true);
    try {
      await api.clearMemory();
      setCounts(await api.memory());
    } finally {
      setBusy(false);
    }
  }

  const handleMouseEnter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimer.current = setTimeout(() => {
      setIsOpen(false);
    }, 250);
  };

  const words = counts ? memoryWords(counts) : "nothing yet";
  const hasItems = words !== "nothing yet";

  return (
    <div
      className="memory-widget-wrap"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Pop-up memory card (visible on hover) */}
      <div
        className={`memory-popover-card ${isOpen ? "is-visible" : ""}`}
        role="dialog"
        aria-label="Project memory cache"
        aria-hidden={!isOpen}
      >
        <div className="memory-card-top">
          <div className="memory-card-title-group">
            <TrashIcon size={17} />
            <h2>Memory</h2>
          </div>
          <span className="memory-status-badge">REUSABLE CACHE</span>
        </div>

        <p className="memory-count-text">{words}</p>
        <p className="memory-desc-text">
          Work from Ready projects, reused when the same screenshot or button comes back.
        </p>

        <button
          type="button"
          className="btn-clear-memory"
          disabled={busy || !hasItems}
          onClick={clear}
        >
          {busy ? (
            "Clearing…"
          ) : (
            <>
              <TrashIcon size={14} />
              <span>Clear memory</span>
            </>
          )}
        </button>
      </div>

      {/* Circular black button with dustbin icon */}
      <button
        type="button"
        className={`btn-circle-memory ${isOpen ? "btn-active" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Clear project memory cache"
        title="Memory Cache (Hover for details, click to toggle)"
      >
        <TrashIcon size={20} />
        {hasItems && (
          <span className="memory-circle-dot" title="Active items in memory cache" />
        )}
      </button>
    </div>
  );
}
