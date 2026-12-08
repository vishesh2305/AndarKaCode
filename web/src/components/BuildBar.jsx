// Step 57: while it builds, how long so far and about how long left, with Stop; when it needs attention, what
// went wrong in plain words, with Retry; and the project's name, with Rename and Delete.
import { useState } from "react";
import { api } from "../api.js";
import { buildTiming, explainProblem, RUNNING, STOPPED } from "../build.js";
import { secs } from "../stations.js";

// Runs a call to the server, keeping the button busy meanwhile and the error, if any, for the person.
function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const run = async (call) => {
    setBusy(true);
    setError(null);
    try {
      await call();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

export function BuildBar({ project, projects, status, onChange }) {
  const { busy, error, run } = useAction();
  const timing = buildTiming(project, projects);
  const problem = explainProblem(project, status);
  if (!timing && !problem) return null;

  if (timing)
    return (
      <section className="build-bar" aria-label="Build progress">
        <span className="build-bar-time" aria-live="off">
          Building for <strong>{secs(timing.elapsed)}</strong>
          {timing.typical != null &&
            (timing.left > 0 ? (
              <span className="muted"> · usually {secs(timing.typical)}, about {secs(timing.left)} left</span>
            ) : (
              <span className="muted"> · taking longer than usual ({secs(timing.typical)})</span>
            ))}
        </span>
        <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => run(() => api.stop(project.id).then(onChange))}>
          {busy ? "Stopping…" : "Stop build"}
        </button>
        {error && <p className="build-bar-error" role="alert">{error}</p>}
      </section>
    );

  return (
    <section className="problem-card" aria-label="What went wrong" role="status">
      <div className="problem-card-text">
        <h2>{problem.title}</h2>
        <ul>
          {problem.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        {project.error && project.error !== STOPPED && (
          <details>
            <summary>Details</summary>
            <code>{project.error}</code>
          </details>
        )}
        {error && <p className="build-bar-error" role="alert">{error}</p>}
      </div>
      <button type="button" className="btn btn-go" disabled={busy} onClick={() => run(() => api.retry(project.id).then(onChange))}>
        {busy ? "Starting…" : "Retry"}
      </button>
    </section>
  );
}

export function ProjectTitle({ project, onRenamed, onDeleted }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(project.name);
  const { busy, error, run } = useAction();
  const building = [...RUNNING, "REPAIRING"].includes(project.state);

  const save = (e) => {
    e.preventDefault();
    if (name.trim() === project.name) return setEditing(false);
    run(() => api.rename(project.id, name).then(() => (setEditing(false), onRenamed())));
  };
  const remove = () => {
    const sure = window.confirm(`Delete “${project.name}”? Its screenshots, pages and app files are removed. This can't be undone.`);
    if (sure) run(() => api.remove(project.id).then(onDeleted));
  };

  return (
    <div className="project-title">
      {editing ? (
        <form className="rename-form" onSubmit={save}>
          <input
            aria-label="Project name"
            value={name}
            maxLength={100}
            required
            autoFocus
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && (setName(project.name), setEditing(false))}
          />
          <button type="submit" className="btn btn-quiet" disabled={busy || !name.trim()}>Save</button>
          <button type="button" className="btn btn-quiet" onClick={() => (setName(project.name), setEditing(false))}>Cancel</button>
        </form>
      ) : (
        <div className="project-title-row">
          <h1>{project.name}</h1>
          <button type="button" className="btn btn-quiet btn-small" onClick={() => (setName(project.name), setEditing(true))}>Rename</button>
          <button
            type="button"
            className="btn btn-quiet btn-small btn-danger"
            disabled={busy || building}
            title={building ? "Stop the build first" : undefined}
            onClick={remove}
          >
            Delete
          </button>
        </div>
      )}
      {error && <p className="build-bar-error" role="alert">{error}</p>}
    </div>
  );
}
