// A project (as GET /api/projects/:id returns it) -> what each metro station shows.
// Pure: no React, no network, so it can be tested on its own (web/test/pipeline.test.js).

export const STATION_IDS = ["upload", "read", "plan", "pages", "backend", "sync", "wire", "verify", "ready"];
const BUILD_STATES = ["CONTRACT_DRAFT", "BUILDING"];
const AFTER_SYNC = ["SYNCED", "INTEGRATING", "VERIFYING", "READY"];
const RANK = { fail: 0, warn: 1, note: 2, skip: 3, pass: 4 }; // the report shows problems first

const secondsOf = (job, now) =>
  job?.startedAt ? Math.round(((job.finishedAt ? Date.parse(job.finishedAt) : now) - Date.parse(job.startedAt)) / 1000) : null;

// Step 14: the time reused work took when it was first done (what memory saved).
const savedBy = (pieces) => pieces.reduce((sum, m) => sum + (m?.seconds ?? 0), 0);

const fromJob = (job) => (job?.status === "done" ? "done" : job?.status === "failed" ? "failed" : "active");

/** Which view the Pages tab opens on: the working app once it is Ready, otherwise Laptop B's drawing. */
export const startView = (project) => (project.state === "READY" ? "live" : "built");

export function pipelineStatus(project, now = Date.now()) {
  const jobs = project.jobs ?? [];
  const latest = (kind, match = () => true) => jobs.filter((j) => j.kind === kind && match(j)).at(-1);
  const spec = project.currentContractVersion > 0 && project.contract ? project.contract : null;
  const hash = spec?.hash;
  const state = project.state;
  const stations = {};

  stations.upload = { status: "done", screenshots: project.screenshots?.length ?? 1 };

  // Read: the vision AI lists what each screenshot shows. A spec the checker rejects means reading worked.
  const reading = latest("contract");
  const specRejected = reading?.status === "failed" && /^Spec problems/.test(reading.error ?? "");
  stations.read = {
    status: spec || specRejected || reading?.status === "done" ? "done" : reading?.status === "failed" ? "failed" : "active",
    seconds: secondsOf(reading, now),
    provider: reading?.provider ?? null,
    fallback: reading?.fallback ?? null, // the workspace's key failed; the local models read it (why)
    fromMemory: reading?.fromMemory ?? null,
    remembered: Boolean(reading?.fromMemory),
    saved: savedBy([reading?.fromMemory]),
  };

  // Plan: fixed rules turn the inventory into an App Spec.
  // Step 35: a spec that looks like a brand's login or payment page waits for a person (held).
  stations.plan = { status: state === "HELD" ? "held" : spec ? "done" : specRejected ? "failed" : "waiting", version: spec?.version ?? null, hash: hash ?? null };

  // Pages: one Gateway job per screenshot, for the CURRENT spec only.
  const specPages = spec?.body?.pages ?? [];
  const pages = specPages.map(({ screenshot }) => {
    const job = latest("frontend", (j) => j.contractHash === hash && j.page === screenshot);
    return { page: screenshot, status: job?.status ?? "waiting", ...(job?.fromMemory && { fromMemory: job.fromMemory }) };
  });
  const pageJobs = jobs.filter((j) => j.kind === "frontend" && j.contractHash === hash);
  let pagesStatus = "waiting";
  if (spec) {
    if (pages.some((p) => p.status === "failed")) pagesStatus = "failed";
    else if (pages.length && pages.every((p) => p.status === "done")) pagesStatus = "done";
    else if (BUILD_STATES.includes(state)) pagesStatus = "active";
    if (state === "REPAIRING") pagesStatus = "active"; // Step 54a: a person's region fix is being made
  }
  stations.pages = {
    status: pagesStatus,
    pages,
    seconds: pageJobs.length ? Math.max(...pageJobs.map((j) => secondsOf(j, now) ?? 0)) : null,
    provider: pageJobs.at(-1)?.provider ?? null,
    fallback: pageJobs.findLast((j) => j.fallback)?.fallback ?? null,
    fixed: pageJobs.reduce((n, j) => n + (j.fixes ?? []).filter((f) => f.status === "done").length, 0), // Step 54a
    remembered: pages.some((p) => p.fromMemory),
    saved: savedBy(pages.map((p) => p.fromMemory)),
  };

  // Backend: the template generator, then the coding AI for custom buttons, for the CURRENT spec only.
  const backend = hash ? latest("backend", (j) => j.contractHash === hash) : null;
  stations.backend = {
    status: backend ? fromJob(backend) : spec && BUILD_STATES.includes(state) ? "active" : "waiting",
    seconds: secondsOf(backend, now),
    note: backend?.note ?? null,
    custom: backend?.custom ?? [],
    remembered: (backend?.custom ?? []).some((c) => c.fromMemory),
    saved: savedBy((backend?.custom ?? []).map((c) => c.fromMemory)),
  };

  // Check (Step 16): the Verifier's job for the CURRENT spec, with its report.
  const verify = hash ? latest("verify", (j) => j.contractHash === hash) : null;
  const report = verify?.report ?? null;

  // Sync check: every page and the backend carry the current spec's fingerprint.
  const branchesDone = stations.pages.status === "done" && stations.backend.status === "done";
  const somethingFailed = ["read", "plan", "pages", "backend"].some((id) => stations[id].status === "failed");
  const pastSync = AFTER_SYNC.includes(state) || Boolean(verify);
  stations.sync = {
    status:
      pastSync ? "done"
      : state === "NEEDS_ATTENTION" && spec && !somethingFailed ? "failed"
      : branchesDone ? "active"
      : "waiting",
    hash: hash ?? null,
  };

  // Wire: the wired pages are written into the app folder, right after the sync check.
  stations.wire = { status: ["SYNCED", "INTEGRATING"].includes(state) ? "active" : pastSync ? "done" : "waiting" };

  // Check: the app is started on a throwaway database and used like a person would.
  stations.verify = {
    status:
      state === "READY" || report?.ok ? "done"
      : report && !report.ok ? "failed"
      : verify?.status === "failed" ? "failed"
      : state === "VERIFYING" || verify?.status === "running" ? "active"
      : "waiting",
    summary: report?.summary ?? null,
    seconds: report?.seconds ?? null,
    error: verify?.status === "failed" ? verify.error ?? null : null,
    checks: report ? [...report.checks].sort((a, b) => RANK[a.status] - RANK[b.status]) : [],
  };

  // Ready: every check passed; the app can be downloaded. Step 23d: how long it took from the upload,
  // and which lane the app waited for (both lanes start together; the later one decides).
  const isReady = state === "READY";
  const endOf = (list) => Math.max(...list.map((j) => Date.parse(j.finishedAt)));
  const laneStart = backend && pageJobs.length ? Math.min(...[backend, ...pageJobs].map((j) => Date.parse(j.startedAt))) : null;
  const lanes =
    isReady && laneStart !== null
      ? {
          pages: Math.round((endOf(pageJobs) - laneStart) / 1000),
          backend: Math.round((endOf([backend]) - laneStart) / 1000),
        }
      : null;
  if (lanes) lanes.slower = lanes.pages >= lanes.backend ? "pages" : "backend";
  // The build ends at the first Check that passed: later checks (after a region fix, Step 54a) aren't the build.
  const builtAt = jobs.find((j) => j.kind === "verify" && j.contractHash === hash && j.report?.ok)?.finishedAt ?? verify?.finishedAt;
  stations.ready = {
    status: isReady ? "done" : "waiting",
    builtIn: isReady && project.createdAt && builtAt ? Math.round((Date.parse(builtAt) - Date.parse(project.createdAt)) / 1000) : null,
    lanes,
  };

  const order = ["read", "plan", "pages", "backend", "sync", "wire", "verify"];
  const current =
    order.find((id) => stations[id].status === "failed") ??
    order.find((id) => stations[id].status === "held") ??
    order.find((id) => stations[id].status === "active") ??
    (state === "READY" ? "ready" : "upload");

  // Step 35: held for review, or blocked after one: why, in plain words.
  const underReview = ["HELD", "BLOCKED"].includes(state) && ["held", "blocked"].includes(project.review?.status);
  const review = underReview ? { status: project.review.status, reasons: (project.review.flags ?? []).map((f) => f.reason) } : null;

  return { stations, current, error: project.error ?? null, review, canDownloadAnyway: state === "NEEDS_ATTENTION" && Boolean(report) };
}

// B3 Ready card: concise summary once the app passes every check.
export function readySummary(project, status) {
  if (!project || project.state !== "READY" || !status) return null;
  const checks = status.stations?.verify?.checks ?? [];
  const passed = checks.filter((c) => c.status === "pass").length;
  const builtIn = status.stations?.ready?.builtIn;
  const pagesCount = project.screenshots?.length || 1;
  const costText = project.mode === "local" ? "₹0 (local models)" : project.mode === "cloud" ? "Cloud (Gemini)" : "Auto (Local + Cloud)";
  return {
    builtIn,
    passed,
    totalChecks: checks.length,
    pagesCount,
    costText,
  };
}
