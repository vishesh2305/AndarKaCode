// Step D2: what Andar says in the Studio follows the real build, and READY is celebrated once.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { STOPPED } from "../src/build.js";
import { andarLine, justReady } from "../src/studio-andar.js";

const stations = (over = {}) => ({
  read: { status: "done" },
  pages: { status: "waiting", pages: [] },
  backend: { status: "waiting" },
  verify: { checks: [] },
  ready: { builtIn: null },
  ...over,
});
const project = (state, extra = {}) => ({ id: "p1", state, screenshots: [{}, {}], ...extra });

describe("andarLine: Andar in the Studio", () => {
  it("reads, then both lanes at once with pages counted, then the lane left over", () => {
    assert.match(andarLine(project("CONTRACT_DRAFT"), { current: "read", stations: stations({ read: { status: "active" } }) }).text, /Reading your 2 screenshots/);
    const pages = [{ status: "done" }, { status: "active" }];
    const both = andarLine(project("BUILDING"), { current: "pages", stations: stations({ pages: { status: "active", pages }, backend: { status: "active" } }) });
    assert.match(both.text, /Two lanes at once.*1 of 2 done/);
    assert.equal(both.mood, "wow");
    assert.match(andarLine(project("BUILDING"), { current: "pages", stations: stations({ pages: { status: "active", pages }, backend: { status: "done" } }) }).text, /Backend done first/);
    assert.match(andarLine(project("BUILDING"), { current: "backend", stations: stations({ pages: { status: "done", pages }, backend: { status: "active" } }) }).text, /Pages done/);
  });

  it("a new key only when the build moves on (a page drawn is news, the same poll is not)", () => {
    const at = (drawn) => andarLine(project("BUILDING"), { current: "pages", stations: stations({ pages: { status: "active", pages: [{ status: drawn ? "done" : "active" }, { status: "active" }] }, backend: { status: "active" } }) }).key;
    assert.equal(at(false), at(false));
    assert.notEqual(at(false), at(true));
  });

  it("READY says the real time and checks; a problem is worried; Stop is calm", () => {
    const ready = andarLine(project("READY"), { current: "ready", stations: stations({ verify: { checks: [{ status: "pass" }, { status: "pass" }, { status: "warn" }] }, ready: { builtIn: 149 } }) });
    assert.match(ready.text, /in 2 min 29 s, and 2 of 3 checks passed/);
    assert.equal(ready.mood, "proud");
    assert.equal(andarLine(project("NEEDS_ATTENTION", { error: "fetch failed" }), { current: "read", stations: stations() }).mood, "worried");
    assert.match(andarLine(project("NEEDS_ATTENTION", { error: STOPPED }), { current: "pages", stations: stations() }).text, /Press Retry/);
  });

  it("justReady: only a build seen running that is now READY, for the same project", () => {
    assert.equal(justReady({ id: "p1", state: "VERIFYING" }, { id: "p1", state: "READY" }), true);
    assert.equal(justReady({ id: "p1", state: "READY" }, { id: "p1", state: "READY" }), false);
    assert.equal(justReady({ id: "p2", state: "VERIFYING" }, { id: "p1", state: "READY" }), false);
    assert.equal(justReady(null, { id: "p1", state: "READY" }), false);
  });
});
