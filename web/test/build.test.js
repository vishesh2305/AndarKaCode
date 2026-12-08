// Step 57: notify when a build ends, find projects, time a build, and say plainly what went wrong.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildTiming, explainProblem, filterProjects, finishedNow, pageTitle, STOPPED } from "../src/build.js";

const at = (min) => new Date(Date.UTC(2026, 11, 8, 10, min)).toISOString();

describe("finishedNow (which builds just ended)", () => {
  it("a build that became READY or NEEDS_ATTENTION since the last look", () => {
    const before = [{ id: "a", state: "VERIFYING" }, { id: "b", state: "BUILDING" }, { id: "c", state: "BUILDING" }];
    const now = [{ id: "a", name: "Shop", state: "READY" }, { id: "b", name: "Staff", state: "NEEDS_ATTENTION" }, { id: "c", name: "Zoo", state: "BUILDING" }];
    assert.deepEqual(finishedNow(before, now), [
      { id: "a", name: "Shop", outcome: "ready" },
      { id: "b", name: "Staff", outcome: "failed" },
    ]);
  });

  it("nothing on the first look, for projects that were already done, or for one that was stopped", () => {
    assert.deepEqual(finishedNow(null, [{ id: "a", state: "READY" }]), []);
    assert.deepEqual(finishedNow([{ id: "a", state: "READY" }], [{ id: "a", state: "READY" }]), []);
    assert.deepEqual(finishedNow([{ id: "a", state: "BUILDING" }], [{ id: "a", state: "NEEDS_ATTENTION", error: STOPPED }]), []);
  });

  it("a region fix that ends counts too (REPAIRING -> READY)", () => {
    assert.equal(finishedNow([{ id: "a", state: "REPAIRING" }], [{ id: "a", name: "A", state: "READY" }]).length, 1);
  });
});

describe("pageTitle (the browser tab)", () => {
  it("says which build ended while you were away", () => {
    assert.equal(pageTitle({ projects: [], unseen: [{ name: "Shop", outcome: "ready" }] }), "✓ Shop is ready · AndarKaCode");
    assert.equal(pageTitle({ projects: [], unseen: [{ name: "Staff", outcome: "failed" }] }), "⚠ Staff needs attention · AndarKaCode");
  });

  it("shows a build is running, else just the name", () => {
    assert.equal(pageTitle({ projects: [{ state: "BUILDING" }], unseen: [] }), "⏳ Building… · AndarKaCode");
    assert.equal(pageTitle({ projects: [{ state: "READY" }], unseen: [] }), "AndarKaCode");
  });
});

describe("filterProjects (the sidebar search)", () => {
  const projects = [
    { id: "1", name: "Employee Portal", state: "READY" },
    { id: "2", name: "Shop", state: "NEEDS_ATTENTION" },
  ];
  it("matches the name or the state in words, ignoring case and spaces", () => {
    assert.deepEqual(filterProjects(projects, "  employee ").map((p) => p.id), ["1"]);
    assert.deepEqual(filterProjects(projects, "attention").map((p) => p.id), ["2"]);
    assert.deepEqual(filterProjects(projects, "ready").map((p) => p.id), ["1"]);
  });
  it("an empty search shows every project", () => {
    assert.equal(filterProjects(projects, "").length, 2);
  });
});

describe("buildTiming (how long, and about how long left)", () => {
  const done = (id, minutes, mode = "local") => ({ id, state: "READY", mode, createdAt: at(0), updatedAt: at(minutes) });

  it("time so far, the usual time (median of this mode's ready builds) and what is left", () => {
    const project = { id: "p", state: "BUILDING", mode: "local", createdAt: at(0) };
    const projects = [done("a", 4), done("b", 5), done("c", 30), done("d", 1, "cloud"), project];
    assert.deepEqual(buildTiming(project, projects, Date.parse(at(2))), { elapsed: 120, typical: 300, left: 180 });
  });

  it("past the usual time: nothing left to promise", () => {
    const project = { id: "p", state: "VERIFYING", mode: "local", createdAt: at(0) };
    assert.equal(buildTiming(project, [done("a", 4), done("b", 4)], Date.parse(at(9))).left, 0);
  });

  it("fewer than two earlier builds: no guess; a project that isn't building: nothing", () => {
    const project = { id: "p", state: "BUILDING", mode: "local", createdAt: at(0) };
    assert.deepEqual(buildTiming(project, [done("a", 4)], Date.parse(at(1))), { elapsed: 60, typical: null, left: null });
    assert.equal(buildTiming({ ...project, state: "READY" }, [], Date.now()), null);
  });
});

describe("explainProblem (what went wrong, in plain words)", () => {
  const status = (current, checks = []) => ({ current, stations: { verify: { checks } } });
  const failed = (error) => ({ state: "NEEDS_ATTENTION", error });

  it("nothing to explain unless the project needs attention", () => {
    assert.equal(explainProblem({ state: "READY" }, status("ready")), null);
  });

  it("a build you stopped", () => {
    assert.match(explainProblem(failed(STOPPED), status("pages")).title, /You stopped/);
  });

  it("checks that failed point to the report and Fix a part", () => {
    const problem = explainProblem(failed("Check: 2 failed"), status("verify", [{ status: "fail" }]));
    assert.match(problem.title, /some checks failed/);
    assert.ok(problem.tips.some((t) => /Fix a part/.test(t)));
  });

  it("the AI computer out of reach, the local models silent, a busy provider", () => {
    assert.match(explainProblem(failed("fetch failed: ECONNREFUSED 100.125.27.97:8787"), status("pages")).title, /reach the AI computer/);
    assert.match(explainProblem(failed("Gateway at http://b:8787 is not reachable: is Laptop B on"), status("pages")).title, /reach the AI computer/);
    assert.match(explainProblem(failed("Gateway unreachable for a minute: x"), status("pages")).title, /reach the AI computer/);
    assert.doesNotMatch(explainProblem(failed("Gateway returned a page for a different Contract"), status("pages")).title, /reach/);
    assert.match(explainProblem(failed("ollama: model not found"), status("read")).title, /local AI models/);
    assert.match(explainProblem(failed("gemini: 429 Too Many Requests"), status("read")).title, /busy/);
  });

  it("a reading that gave no plan; anything else", () => {
    assert.match(explainProblem(failed("Spec problems: no pages"), status("read")).title, /plan/);
    const other = explainProblem(failed("something odd"), status("backend"));
    assert.match(other.title, /went wrong/);
    assert.ok(other.tips.some((t) => /Retry/.test(t)));
  });
});
