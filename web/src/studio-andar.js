// Step D2: what Andar says in the Studio, from the real build (pipelineStatus): one line and a mood. `key`
// changes only when the build moves on, so Andar starts a new line only then.
import { explainProblem, RUNNING, STOPPED } from "./build.js";
import { secs } from "./stations.js";

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function andarLine(project, status) {
  if (!project || !status) return null;
  const { stations, current } = status;
  const state = project.state;
  const shots = project.screenshots?.length || 1;
  const pages = stations.pages.pages ?? [];
  const drawn = pages.filter((p) => p.status === "done").length;
  const line = (key, mood, text) => ({ key: `${project.id}:${key}`, mood, text });

  if (state === "READY") {
    const checks = stations.verify.checks ?? [];
    const passed = checks.filter((c) => c.status === "pass").length;
    const time = stations.ready.builtIn != null ? ` in ${secs(stations.ready.builtIn)}` : "";
    const tally = checks.length ? `, and ${passed} of ${checks.length} checks passed` : "";
    return line("ready", "proud", `Ready! I built your app${time}${tally}. Download it: it's yours.`);
  }
  if (status.review) return line("review", "worried", "A person looks at this one before I build it. That's usually within a day.");
  if (state === "NEEDS_ATTENTION") {
    if (project.error === STOPPED) return line("stopped", "happy", "You stopped me. Press Retry and I'll go on: the finished parts are kept.");
    const problem = explainProblem(project, status);
    return line(`problem:${current}`, "worried", `Oh no. ${problem?.title ?? "Something went wrong"}. ${problem?.tips?.[0] ?? ""}`.trim());
  }
  if (state === "REPAIRING") return line("repair", "think", "Fixing just the part you asked for. Everything else stays as it is.");
  if (!RUNNING.includes(state)) return line(`idle:${state}`, "happy", "Hi! I'm Andar. Upload a screenshot and I'll build the app.");

  switch (current) {
    case "read":
      return stations.read.remembered
        ? line("read", "wow", "I've seen a screen like this before! Reusing what I learned.")
        : line("read", "think", `Reading your ${plural(shots, "screenshot")}: every table, form and button.`);
    case "plan":
      return line("plan", "think", "Turning what I read into a plan, with plain rules. No guessing.");
    case "pages":
    case "backend": {
      const pagesOn = stations.pages.status === "active";
      const backendOn = stations.backend.status === "active";
      const total = pages.length || shots;
      if (pagesOn && backendOn) return line(`lanes:${drawn}`, "wow", `Two lanes at once! The Windows GPU draws your pages (${drawn} of ${total} done) while the backend is written.`);
      if (pagesOn) return line(`pages:${drawn}`, "think", `Backend done first! Still drawing pages: ${drawn} of ${total}.`);
      return line("backend", "think", "Pages done! Writing the last backend buttons.");
    }
    case "sync":
      return line("sync", "think", "Do the pages and the backend agree on every name and route? Checking.");
    case "wire":
      return line("wire", "talk", "Wiring every button on your pages to its backend route.");
    case "verify":
      return line("verify", "think", "Pressing every button in my sandbox. Every result must reach the database. Fingers crossed!");
    default:
      return line("start", "happy", "Getting started! First I read your screenshots.");
  }
}

/** The project being watched has just become READY (it was building a moment ago). */
export const justReady = (before, now) => Boolean(before && now && before.id === now.id && [...RUNNING, "REPAIRING"].includes(before.state) && now.state === "READY");
