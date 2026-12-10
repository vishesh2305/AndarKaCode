// AndarKaCode UI: projects on the left; for the selected one, the metro line, how the current
// station works, and four views (screenshots, plan, pages, backend). Polls the Builder API.
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api.js";
import { Header } from "./components/Header.jsx";
import { Keys } from "./components/Keys.jsx";
import { MetroLine } from "./components/MetroLine.jsx";
import { NewProject } from "./components/NewProject.jsx";
import { ReportProblem } from "./components/ReportProblem.jsx";
import { ProjectList, ago } from "./components/ProjectList.jsx";
import { StationInfo } from "./components/StationInfo.jsx";
import { Backend, Pages, Plan, Screenshots } from "./components/Tabs.jsx";
import { SignIn } from "./components/SignIn.jsx";
import { LandingPage } from "./components/LandingPage.jsx";
import { MemoryWidget } from "./components/MemoryWidget.jsx";
import { ReadyCard } from "./components/ReadyCard.jsx";
import { BuildBar, ProjectTitle } from "./components/BuildBar.jsx";
import { finishedNow, pageTitle } from "./build.js";
import { justReady } from "./studio-andar.js";
import { Confetti, StudioAndar } from "./components/StudioAndar.jsx";
import { DemoCheck } from "./components/DemoCheck.jsx";
import { DEMO } from "./demo-mode.js";
import { pipelineStatus } from "./pipeline.js";
import { signInView } from "./sign-in.js";

const TABS = ["Screenshots", "Plan", "Pages", "Code & Sandbox"];

const TAB_ICONS = {
  Screenshots: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  ),
  Plan: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  Pages: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
      <rect x="2" y="3" width="20" height="18" rx="3" />
      <line x1="2" y1="8" x2="22" y2="8" />
    </svg>
  ),
  "Code & Sandbox": (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  ),
};

// Links to a view: #/landing, #/studio, #/signin, #/new, #/keys, #/demo, #/p/<projectId>, #/p/<projectId>/<tab>
function readHash() {
  const hash = window.location.hash;
  const [, kind, id, tab] = hash.split("/");
  const normalizedTab = (tab ?? "").toLowerCase();
  const named =
    normalizedTab === "backend" || normalizedTab === "code" || normalizedTab === "code & sandbox"
      ? "Code & Sandbox"
      : TABS.find((t) => t.toLowerCase() === normalizedTab);
  const signin = kind === "signin" || hash === "#signin" || hash === "#/signin";
  const creating = kind === "new";
  const keys = kind === "keys";
  const demo = DEMO && kind === "demo"; // Step D3: the demo checklist (demo mode only)
  const selectedId = kind === "p" ? id ?? null : null;
  const studio = kind === "studio" || creating || keys || demo || Boolean(selectedId);
  return {
    signin,
    landing: kind === "landing" || hash === "#landing" || hash === "#/landing" || (!studio && !signin),
    studio,
    creating,
    keys,
    demo,
    selectedId,
    tab: named ?? "Screenshots"
  };
}
const SETTLED = ["READY", "NEEDS_ATTENTION", "HELD", "BLOCKED"]; // Step 35: held and blocked wait for a person

function usePolling(load, ms, deps) {
  useEffect(() => {
    let alive = true;
    let timer;
    const tick = async () => {
      await load().catch(() => {});
      if (alive) timer = setTimeout(tick, typeof ms === "function" ? ms() : ms);
    };
    tick();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

// Landing page is always the entry page; entering the Studio checks sign-in when AUTH=on.
export function App() {
  const [me, setMe] = useState(null);
  const initial = readHash();
  const hasAuthParam = window.location.search.includes("auth=");
  const [showLanding, setShowLanding] = useState(initial.landing && !hasAuthParam);
  const [previewSignIn, setPreviewSignIn] = useState(initial.signin);
  const [intentNew, setIntentNew] = useState(initial.creating);
  const [demo, setDemo] = useState(initial.demo);
  const loadMe = useCallback(() => api.me().then(setMe, () => setMe({ auth: false, user: null })), []);

  useEffect(() => {
    const onHashChange = () => {
      const h = readHash();
      if (h.signin !== previewSignIn) setPreviewSignIn(h.signin);
      if (h.landing !== showLanding) setShowLanding(h.landing);
      if (h.creating) setIntentNew(true);
      if (h.demo !== demo) setDemo(h.demo);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [previewSignIn, showLanding, demo]);

  useEffect(() => {
    loadMe();
    window.addEventListener("signed-out", loadMe);
    return () => window.removeEventListener("signed-out", loadMe);
  }, [loadMe]);

  const enterStudio = useCallback((startNew = false) => {
    setPreviewSignIn(false);
    setShowLanding(false);
    setIntentNew(startNew);
    window.location.hash = startNew ? "#/new" : "#/studio";
  }, []);

  const goLanding = useCallback(() => {
    setPreviewSignIn(false);
    setIntentNew(false);
    setShowLanding(true);
    window.location.hash = "#/landing";
  }, []);

  if (showLanding && !previewSignIn) {
    return (
      <LandingPage
        onOpenStudio={() => enterStudio(false)}
        onNewProject={() => enterStudio(true)}
      />
    );
  }

  const view = signInView(me, window.location.search);
  if (!previewSignIn && view.show === "loading") return <p className="empty">Loading…</p>;
  if (previewSignIn || view.show === "sign-in") {
    return <SignIn view={view} onBack={goLanding} />;
  }
  if (demo) return <DemoCheck />;
  const signOut = () => api.signOut().finally(() => (window.history.replaceState(null, "", "/#/landing"), goLanding(), loadMe()));
  return <Builder user={view.user} onSignOut={signOut} onGoLanding={goLanding} initialCreating={intentNew} />;
}

function Builder({ user, onSignOut, onGoLanding, initialCreating }) {
  const [health, setHealth] = useState(null);
  const [projects, setProjects] = useState([]);
  const initial = readHash();
  const [selectedId, setSelectedId] = useState(initial.selectedId);
  const [creating, setCreating] = useState(initial.creating || initialCreating);
  const [showKeys, setShowKeys] = useState(initial.keys && Boolean(user)); // Step 31b
  const [showReport, setShowReport] = useState(false); // Step 35
  const [project, setProject] = useState(null);
  const [station, setStation] = useState(null); // null = follow the current station
  const [tab, setTab] = useState(initial.tab);

  usePolling(() => api.health().then(setHealth, () => setHealth({ db: false, gateway: null })), 5000, []);
  usePolling(() => api.projects().then(setProjects), 4000, []);
  usePolling(
    () => (selectedId ? api.project(selectedId).then(setProject) : Promise.resolve()),
    () => (project && SETTLED.includes(project.state) ? 8000 : 2000),
    [selectedId, project?.state]
  );

  // Open the newest project on first load; start with the upload form when there are none.
  useEffect(() => {
    if (selectedId || creating) return;
    if (projects.length) setSelectedId(projects[0].id);
  }, [projects, selectedId, creating]);

  const select = useCallback((id) => {
    setShowKeys(false);
    setCreating(false);
    setSelectedId(id);
    setProject(null);
    setStation(null);
    setTab("Screenshots");
  }, []);

  // Step 57: a build that ends while you are in another tab shows in this tab's title (until you come back),
  // and as a notification if you allowed them (asked when you press Build).
  const lastLook = useRef(null);
  const [unseen, setUnseen] = useState([]);
  useEffect(() => {
    const ended = finishedNow(lastLook.current, projects);
    lastLook.current = projects;
    if (!ended.length || !document.hidden) return;
    setUnseen((u) => [...u, ...ended]);
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    for (const e of ended) {
      const note = new Notification(e.outcome === "ready" ? `${e.name} is ready` : `${e.name} needs attention`, {
        body: e.outcome === "ready" ? "Every check passed: open it, or download the app." : "Open it to see what went wrong, and Retry.",
        tag: e.id,
      });
      note.onclick = () => (window.focus(), select(e.id), note.close());
    }
  }, [projects, select]);
  useEffect(() => {
    const back = () => !document.hidden && setUnseen([]);
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, []);
  useEffect(() => {
    document.title = pageTitle({ projects, unseen });
  }, [projects, unseen]);

  const reload = () => Promise.all([api.project(selectedId).then(setProject), api.projects().then(setProjects)]);
  const deleted = (id) => {
    setProjects((ps) => ps.filter((p) => p.id !== id)); // first, so the newest one left is opened, not this one
    setSelectedId(null);
    setProject(null);
  };

  // Keep the address bar in step with what is shown.
  useEffect(() => {
    const hash = showKeys
      ? "#/keys"
      : creating
        ? "#/new"
        : selectedId
          ? `#/p/${selectedId}/${tab.toLowerCase()}`
          : "#/studio";
    if (hash && window.location.hash !== hash) window.history.replaceState(null, "", hash);
  }, [showKeys, creating, selectedId, tab]);

  const status = project ? pipelineStatus(project) : null;

  // Step D2: the build on screen has just become READY: confetti, and Andar celebrates.
  const [celebrate, setCelebrate] = useState(null);
  const seen = useRef(null);
  useEffect(() => {
    if (justReady(seen.current, project)) setCelebrate(Date.now());
    else if (seen.current?.id !== project?.id) setCelebrate(null);
    seen.current = project && { id: project.id, state: project.state };
  }, [project?.id, project?.state]);
  const shown = station ?? status?.current;
  const showForm = creating || (!selectedId && projects.length === 0);

  return (
    <div className="app">
      <Header
        health={health}
        user={user}
        onSignOut={onSignOut}
        onKeys={() => setShowKeys(true)}
        onReport={() => setShowReport(true)}
        onToggleLanding={onGoLanding}
      />
      {showReport && <ReportProblem projectId={selectedId} onClose={() => setShowReport(false)} />}
      <div className="layout">
        <ProjectList projects={projects} selectedId={selectedId} onSelect={select} onNew={() => (setShowKeys(false), setCreating(true))} creating={showForm} />
        {/* Scrolls on its own on wide screens, so the sidebar never makes the page taller (styles.css). */}
        <div className="main-scroll">
          <main className="main">
            {showKeys ? (
              <Keys />
            ) : showForm ? (
              <NewProject modes={health?.modes} defaultMode={health?.defaultMode} onCreated={(id) => (api.projects().then(setProjects), select(id))} />
            ) : !project ? (
              <p className="empty">Loading…</p>
            ) : (
              <>
                <div className="project-head">
                  <div>
                    <ProjectTitle key={project.id} project={project} onRenamed={reload} onDeleted={() => deleted(project.id)} />
                    <p className="muted">
                      Started {ago(project.createdAt)} with {project.screenshots?.length || 1} screenshot
                      {(project.screenshots?.length || 1) === 1 ? "" : "s"}, AI mode {project.mode}
                    </p>
                  </div>
                  <div className="download">
                    <div className="download-row">
                      {project.state === "READY" ? (
                        <a className="btn btn-download" href={api.downloadUrl(project.id)} download>
                          Download app (.zip)
                        </a>
                      ) : (
                        <span className="btn btn-download btn-disabled" aria-disabled="true" title="Available once every check passes">
                          Download app (.zip)
                        </span>
                      )}
                      <MemoryWidget refreshKey={project ? `${project.id}:${project.state}` : "empty"} />
                    </div>
                    {status.canDownloadAnyway && (
                      <a className="download-anyway" href={api.downloadUrl(project.id, { anyway: true })} download>
                        Download anyway, with the check report
                      </a>
                    )}
                  </div>
                </div>

                {status.review && (
                  <p className={`review-banner review-${status.review.status}`} role="status">
                    {status.review.status === "held"
                      ? "Held for review: a person looks at it before it is built (usually within a day). "
                      : "Blocked after a review: it can no longer be previewed or downloaded. "}
                    {project.error}
                  </p>
                )}

                <BuildBar project={project} projects={projects} status={status} onChange={reload} />
                <ReadyCard project={project} status={status} onOpenLive={() => setTab("Pages")} />

                <StudioAndar project={project} status={status} celebrate={celebrate} />
                <Confetti burst={celebrate} />
                <div className="metro-wrap">
                  <MetroLine status={status} selected={shown} onSelect={setStation} />
                </div>
                <StationInfo id={shown} project={project} status={status} />

                <div className="tabs" role="tablist" aria-label="Project views">
                  {TABS.map((t) => (
                    <button
                      key={t}
                      role="tab"
                      aria-selected={tab === t}
                      className={`tab${tab === t ? " tab-on" : ""}`}
                      onClick={() => setTab(t)}
                      style={{ display: "inline-flex", alignItems: "center" }}
                    >
                      {TAB_ICONS[t]}
                      <span>{t}</span>
                    </button>
                  ))}
                </div>
                <div className="tab-panel" role="tabpanel" aria-label={tab}>
                  {tab === "Screenshots" && <Screenshots project={project} />}
                  {tab === "Plan" && <Plan project={project} />}
                  {tab === "Pages" && <Pages project={project} pages={status.stations.pages.pages} wired={status.stations.wire.status === "done"} onChange={() => api.project(project.id).then(setProject)} />}
                  {tab === "Code & Sandbox" && <Backend project={project} ready={status.stations.backend.status === "done"} />}
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
