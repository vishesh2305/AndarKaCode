// Step D3: the demo checklist says go only when what the demo needs is up.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { demoChecks, demoVerdict } from "../src/demo-check.js";

const NOW = Date.parse("2026-12-09T12:00:00Z");
const alive = { up: true, secondsAgo: 12 };
const health = (over = {}) => ({ db: true, laptop: { uiWorker: { ...alive, ollamaUp: true }, verifier: alive }, ...over });
const projects = [
  { id: "p3", name: "Still building", state: "BUILDING", createdAt: "2026-12-09T11:59:00Z" },
  { id: "p2", name: "TechFest", state: "READY", createdAt: "2026-12-09T10:00:00Z" },
];
const byId = (checks) => Object.fromEntries(checks.map((c) => [c.id, c]));

describe("demoChecks and demoVerdict", () => {
  it("all green: go, with the newest finished build as the proof the AI answers", () => {
    const checks = demoChecks({ health: health(), ms: 300, projects, now: NOW });
    assert.ok(checks.every((c) => c.ok));
    const c = byId(checks);
    assert.equal(c.latest.detail, "TechFest: READY, 2 h ago"); // the build still running is skipped
    assert.equal(c.backup.link, "#/p/p2");
    assert.equal(demoVerdict(checks).mood, "proud");
  });

  it("no answer from the server: everything that needs it is red, and the verdict counts them", () => {
    const checks = demoChecks({ health: null, projects: null, now: NOW });
    const c = byId(checks);
    assert.equal(c.api.ok, false);
    assert.equal(c.pages.detail, "ui-worker: never seen");
    const v = demoVerdict(checks);
    assert.equal(v.mood, "worried");
    assert.match(v.text, /^6 things to fix first: Server is awake/);
  });

  it("a slow first answer is a server waking up; a stale laptop and a failed latest build say so", () => {
    const stale = health({ laptop: { uiWorker: { up: false, secondsAgo: 600, ollamaUp: false }, verifier: alive } });
    const failed = [{ id: "p4", name: "Orders", state: "NEEDS_ATTENTION", createdAt: "2026-12-09T11:30:00Z" }, ...projects];
    const c = byId(demoChecks({ health: stale, ms: 41_000, projects: failed, now: NOW }));
    assert.match(c.api.detail, /41\.0 s \(it was asleep/);
    assert.equal(c.pages.detail, "ui-worker: last seen 10 min ago");
    assert.equal(c.latest.ok, false);
    assert.equal(c.latest.detail, "Orders: needs attention, 30 min ago");
    assert.equal(c.backup.ok, true); // an older READY one is still there to show
  });

  it("only the GPU model down: good to go, with a warning", () => {
    const checks = demoChecks({ health: health({ laptop: { uiWorker: { ...alive, ollamaUp: false }, verifier: alive } }), projects, now: NOW });
    assert.deepEqual(demoVerdict(checks), { mood: "happy", text: "Good to go. The GPU model is off, so Gemini draws the pages." });
  });
});
