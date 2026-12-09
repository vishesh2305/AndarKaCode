// Step 57: a build's progress, end and problems, for people. Pure: no React, no network (web/test/build.test.js).

// The server's words for a build a person stopped (builder-api/src/orchestrator.js STOPPED); both must match.
export const STOPPED = "Stopped by you. Press Retry to go on: finished parts are kept.";

// What the server is doing to a project, as the sidebar says it.
export const STATE_WORDS = {
  UPLOADED: "Reading",
  CONTRACT_DRAFT: "Planning",
  BUILDING: "Building",
  SYNCED: "Wiring",
  INTEGRATING: "Wiring",
  VERIFYING: "Checking",
  REPAIRING: "Fixing a part",
  READY: "Ready to download",
  NEEDS_ATTENTION: "Needs attention",
  HELD: "Held for review", // Step 35
  BLOCKED: "Blocked",
};

// States in which a build is running (and Stop applies); a region fix (REPAIRING) has its own Undo.
export const RUNNING = ["UPLOADED", "CONTRACT_DRAFT", "BUILDING", "SYNCED", "INTEGRATING", "VERIFYING"];
const WORKING = [...RUNNING, "REPAIRING"];

/** Builds that ended between two looks at the project list: [{ id, name, outcome: "ready" | "failed" }]. */
export function finishedNow(before, now) {
  if (!before) return []; // the first look: nothing "just" ended
  const was = new Map(before.map((p) => [p.id, p.state]));
  return now
    .filter((p) => WORKING.includes(was.get(p.id)) && (p.state === "READY" || (p.state === "NEEDS_ATTENTION" && p.error !== STOPPED)))
    .map((p) => ({ id: p.id, name: p.name, outcome: p.state === "READY" ? "ready" : "failed" }));
}

/** The browser tab's title: a build that ended while you were away, else whether one is running. */
export function pageTitle({ projects, unseen }) {
  const last = unseen.at(-1);
  if (last) return `${last.outcome === "ready" ? `✓ ${last.name} is ready` : `⚠ ${last.name} needs attention`} · AndarKaCode`;
  return projects.some((p) => WORKING.includes(p.state)) ? "⏳ Building… · AndarKaCode" : "AndarKaCode";
}

/** The sidebar search: by name, or by where the project is ("ready", "attention"). */
export function filterProjects(projects, query) {
  const q = query.trim().toLowerCase();
  if (!q) return projects;
  return projects.filter((p) => `${p.name} ${STATE_WORDS[p.state] ?? p.state}`.toLowerCase().includes(q));
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2);
};

/** While building: seconds so far, the usual seconds for this AI mode, and about how many are left (0 = past
 *  the usual time). Null when not building. typical/left are null with fewer than two earlier ready builds. */
export function buildTiming(project, projects, now = Date.now()) {
  if (!RUNNING.includes(project.state)) return null;
  const elapsed = Math.round((now - Date.parse(project.createdAt)) / 1000);
  // shortcut: a ready project's last change stands for when it was built (a later fix moves it; the median
  // keeps such outliers out). Upgrade to a stored readyAt if the estimate turns out too rough.
  const past = projects
    .filter((p) => p.id !== project.id && p.state === "READY" && p.mode === project.mode)
    .map((p) => Math.round((Date.parse(p.updatedAt) - Date.parse(p.createdAt)) / 1000));
  if (past.length < 2) return { elapsed, typical: null, left: null };
  const typical = median(past);
  return { elapsed, typical, left: Math.max(0, typical - elapsed) };
}

/** NEEDS_ATTENTION in plain words: { title, tips }. Null for any other state. */
export function explainProblem(project, status) {
  if (project.state !== "NEEDS_ATTENTION") return null;
  const error = project.error ?? "";
  const retry = "Press Retry: the parts that finished are kept, so it starts again from the step that failed.";
  if (error === STOPPED) return { title: "You stopped this build", tips: [retry] };
  if (status.current === "verify" && status.stations.verify.checks.some((c) => c.status === "fail"))
    return {
      title: "Your app was built, but some checks failed",
      tips: [
        "The list of checks below says what failed and which part to fix.",
        "Use Fix a part on the Pages tab: only that part changes, then the app is checked again.",
        "Or use Download anyway to get the app with the check report.",
      ],
    };
  // builder-api/src/gateway-client.js and orchestrator.js pollGateway's words for a Gateway out of reach
  if (/ECONNREFUSED|EHOSTUNREACH|ENOTFOUND|fetch failed|timed? ?out|not reachable|unreachable|did not answer/i.test(error))
    return {
      title: "We couldn't reach the AI computer",
      tips: ["Point at the Windows GPU light at the top: it says which part is down.", "On the laptop: Docker Desktop and Ollama running, and scripts\\start-laptop-cloud.ps1 started (or, with two laptops, the Gateway on Laptop B).", retry],
    };
  if (/ollama/i.test(error)) return { title: "The local AI models didn't answer", tips: ["Check Ollama is running: ollama list shows the models.", retry] };
  if (/\b429\b|quota|rate.?limit|too many requests/i.test(error))
    return { title: "The AI service is busy or out of quota", tips: ["Wait a minute, then press Retry.", "Or pick another key under AI keys."] };
  if (status.current === "read" || /^Spec problems/.test(error))
    return {
      title: "We couldn't turn the screenshots into a plan",
      tips: [retry, "If it fails again: use sharper screenshots, or add a brief that says what the app is for."],
    };
  return { title: "Something went wrong", tips: [retry, "If it keeps failing, use Report a problem at the top."] };
}
