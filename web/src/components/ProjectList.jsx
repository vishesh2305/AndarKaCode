// Your projects, newest first, with where each one is; Step 57: a search by name or state.
import { useState } from "react";
import { filterProjects, STATE_WORDS } from "../build.js";

const STATE_LOOK = { READY: "done", NEEDS_ATTENTION: "failed", HELD: "held", BLOCKED: "failed" };

export function ago(date) {
  const s = Math.max(0, Math.round((Date.now() - Date.parse(date)) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export function ProjectList({ projects, selectedId, onSelect, onNew, creating }) {
  const [query, setQuery] = useState("");
  const shown = filterProjects(projects, query);
  return (
    <nav className="sidebar" aria-label="Projects">
      <button className={`btn btn-new${creating ? " btn-current" : ""}`} onClick={onNew} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        <span>New project</span>
      </button>
      {projects.length > 0 && (
        <input
          type="search"
          className="project-search"
          placeholder="Search projects"
          aria-label="Search projects by name or state"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}
      {projects.length === 0 ? (
        <p className="sidebar-empty">No projects yet. Drop a screenshot to start one.</p>
      ) : shown.length === 0 ? (
        <p className="sidebar-empty">No project matches “{query.trim()}”.</p>
      ) : (
        <ul className="project-list">
          {shown.map((p) => (
            <li key={p.id}>
              <button className={`project-item${p.id === selectedId ? " project-current" : ""}`} onClick={() => onSelect(p.id)}>
                <span className={`state-dot state-${STATE_LOOK[p.state] ?? "active"}`} aria-hidden="true" />
                <span className="project-name" style={{ fontWeight: 800 }}>{p.name}</span>
                <span className="project-meta">
                  <span style={{
                    display: "inline-block",
                    padding: "1px 6px",
                    borderRadius: 4,
                    fontSize: "0.72rem",
                    fontWeight: 800,
                    border: "1px solid var(--ink)",
                    background:
                      p.state === "READY"
                        ? "var(--mint)"
                        : p.state === "BUILDING"
                          ? "var(--sunny)"
                          : p.state === "HELD"
                            ? "#ffe5b4"
                            : p.state === "NEEDS_ATTENTION" || p.state === "BLOCKED"
                              ? "#ffccd5"
                              : "var(--lilac)",
                    marginRight: 6
                  }}>
                    {STATE_WORDS[p.state] ?? p.state}
                  </span>
                  <span>{ago(p.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
