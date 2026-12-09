// Step D: the landing page's words and demos stay consistent with each other.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CHECKS, FILES, MEMORY_CASES, MEMORY_PARTS, PLAN_LINES, RUN, SECTIONS, STATIONS, XRAY } from "../src/landing.js";

describe("landing page content", () => {
  it("the metro run only names real stations, goes forward in time and ends with every station done", () => {
    const ids = new Set(STATIONS.map((s) => s.id));
    let last = -1;
    for (const [ms, done, running] of RUN) {
      assert.ok(ms > last, `time ${ms} goes forward`);
      last = ms;
      for (const id of [...done, ...running]) assert.ok(ids.has(id), `${id} is a station`);
      assert.ok(!running.some((id) => done.includes(id)), "a station is not running and done at once");
    }
    assert.deepEqual([...RUN.at(-1)[1]].sort(), [...ids].sort());
    assert.deepEqual(RUN.find(([, , r]) => r.length === 2)[2], ["pages", "backend"], "pages and backend run side by side");
  });

  it("every X-ray part lights real lines of the plan", () => {
    for (const [id, part] of Object.entries(XRAY)) {
      assert.ok(part.plan.length, `${id} lights something`);
      for (const line of part.plan) assert.ok(PLAN_LINES[line], `${id}: line ${line} exists`);
    }
  });

  it("every memory case says what happens to each of the three parts", () => {
    for (const c of MEMORY_CASES) {
      assert.deepEqual(Object.keys(c.parts).sort(), MEMORY_PARTS.map((p) => p.id).sort(), c.id);
      for (const [state] of Object.values(c.parts)) assert.ok(["hit", "near", "miss"].includes(state), `${c.id}: ${state}`);
    }
  });

  it("sections, checks and files have unique ids and something to say", () => {
    for (const list of [SECTIONS.map((s) => s.id), CHECKS.map((c) => c.id), FILES.map((f) => f.path)]) assert.equal(new Set(list).size, list.length);
    for (const s of [...SECTIONS, ...STATIONS, ...FILES]) assert.ok(s.say.length > 10);
  });
});
