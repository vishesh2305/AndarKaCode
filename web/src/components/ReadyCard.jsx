import React from "react";
import { api } from "../api.js";
import { readySummary } from "../pipeline.js";
import { secs } from "../stations.js";

export function ReadyCard({ project, status, onOpenLive }) {
  const summary = readySummary(project, status);
  if (!summary) return null;

  return (
    <section className="ready-card" aria-label="Build summary">
      <div className="ready-card-main">
        <span className="ready-card-badge">READY</span>
        <div className="ready-card-stats">
          {summary.builtIn != null && (
            <span>
              Built in <strong>{secs(summary.builtIn)}</strong>
            </span>
          )}
          {summary.totalChecks > 0 && (
            <span>
              <strong>{summary.passed}/{summary.totalChecks}</strong> checks passed
            </span>
          )}
          <span>
            <strong>{summary.pagesCount}</strong> {summary.pagesCount === 1 ? "page" : "pages"}
          </span>
          <span>
            <strong>{summary.costText}</strong>
          </span>
        </div>
      </div>
      <div className="ready-card-actions">
        <button type="button" className="btn btn-quiet" onClick={onOpenLive}>
          Open live
        </button>
        <a className="btn btn-download" href={api.downloadUrl(project.id)} download>
          Download (.zip)
        </a>
      </div>
    </section>
  );
}
