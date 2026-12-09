// Step D3: the demo checklist (#/demo): what must be green before presenting, from GET /api/health and the
// projects. No AI call: the newest finished build is the proof that the AI answers, and it costs no tokens.
const SETTLED = ["READY", "NEEDS_ATTENTION", "HELD", "BLOCKED"];
const LAPTOP_FIX = "On the Windows laptop: start Docker Desktop, then run scripts\\start-laptop-cloud.ps1";

const since = (date, now) => {
  const s = Math.max(0, Math.round((now - Date.parse(date)) / 1000));
  return s < 3600 ? `${Math.floor(s / 60)} min ago` : s < 86400 ? `${Math.floor(s / 3600)} h ago` : `${Math.floor(s / 86400)} d ago`;
};
const seen = (name, row) => (!row ? `${name}: never seen` : row.up ? `${name}: alive ${row.secondsAgo} s ago` : `${name}: last seen ${Math.round(row.secondsAgo / 60)} min ago`);

/**
 * The live checks. health: GET /api/health's answer, or null when it did not answer; ms: how long it took;
 * projects: GET /api/projects (newest first), or null. A check with must: false only warns.
 */
export function demoChecks({ health, ms = 0, projects, now = Date.now() }) {
  const ui = health?.laptop?.uiWorker;
  const verifier = health?.laptop?.verifier;
  const latest = (projects ?? []).find((p) => SETTLED.includes(p.state));
  const ready = (projects ?? []).find((p) => p.state === "READY");
  return [
    {
      id: "api",
      label: "Server is awake",
      ok: Boolean(health),
      detail: health ? `answered in ${(ms / 1000).toFixed(1)} s${ms > 5000 ? " (it was asleep, now it is awake)" : ""}` : "no answer",
      fix: "Render's free server sleeps. Keep this page open a minute: it wakes up.",
    },
    { id: "db", label: "Database (Atlas)", ok: health?.db === true, detail: health?.db ? "connected" : "not connected", fix: "Check MongoDB Atlas is running, and MONGODB_URI on Render." },
    { id: "pages", label: "Windows laptop: page drawer", ok: Boolean(ui?.up), detail: seen("ui-worker", ui), fix: LAPTOP_FIX },
    { id: "checker", label: "Windows laptop: app checker", ok: Boolean(verifier?.up), detail: seen("verifier", verifier), fix: LAPTOP_FIX },
    {
      id: "gpu",
      label: "GPU model (Ollama)",
      must: false,
      ok: Boolean(ui?.ollamaUp),
      detail: ui?.ollamaUp ? "up" : "down",
      fix: "Start Ollama on the Windows laptop. Without it, pages are still drawn, by Gemini.",
    },
    {
      id: "latest",
      label: "Latest build worked (the AI answers)",
      ok: latest?.state === "READY",
      detail: latest ? `${latest.name}: ${latest.state === "READY" ? "READY" : "needs attention"}, ${since(latest.createdAt, now)}` : "no finished build yet",
      fix: "Run one build now, in Auto mode, and watch Andar.",
      link: latest && `#/p/${latest.id}`,
    },
    {
      id: "backup",
      label: "A finished app to fall back on",
      ok: Boolean(ready),
      detail: ready ? ready.name : "none yet",
      fix: "Finish one build and download its zip.",
      link: ready && `#/p/${ready.id}`,
    },
  ];
}

/** What Andar says about the checks: go, go with a warning, or how many things to fix. */
export function demoVerdict(checks) {
  const bad = checks.filter((c) => !c.ok && c.must !== false);
  if (bad.length) return { mood: "worried", text: `${bad.length} thing${bad.length > 1 ? "s" : ""} to fix first: ${bad.map((c) => c.label).join(", ")}.` };
  if (checks.some((c) => !c.ok)) return { mood: "happy", text: "Good to go. The GPU model is off, so Gemini draws the pages." };
  return { mood: "proud", text: "All green. Go and wow them!" };
}

/** Things on stage no server can check: ticked by hand, kept in this browser. */
export const TICKS = [
  "Windows laptop plugged in, sleep turned off",
  "Both laptops on the internet",
  "Backup app downloaded and running on the Mac",
  "Mac: Do Not Disturb on, other apps closed",
  "Browser zoom big enough for the back row",
  "Volume up (Andar's voice)",
  "Landing page in one tab, Studio in another",
  "Start the live build first, present the landing page while it runs",
];
