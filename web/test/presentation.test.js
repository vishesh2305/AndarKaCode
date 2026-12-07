import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pipelineStatus, readySummary } from "../src/pipeline.js";
import { PRESENTATION_SLIDES, clampSlide, nextSlide, prevSlide } from "../src/presentation.js";

describe("readySummary (B3 Ready card)", () => {
  it("returns null before the project is READY", () => {
    const project = { id: "p1", state: "BUILDING", mode: "local", screenshots: [{ page: 1 }], jobs: [] };
    assert.equal(readySummary(project, pipelineStatus(project)), null);
  });

  it("summarizes build time, checks passed, pages, and local cost when READY", () => {
    const project = {
      id: "p1",
      state: "READY",
      mode: "local",
      createdAt: "2026-11-25T10:00:00.000Z",
      currentContractVersion: 1,
      screenshots: [{ page: 1 }, { page: 2 }],
      contract: { hash: "h1" },
      jobs: [
        {
          kind: "verify",
          contractHash: "h1",
          status: "done",
          finishedAt: "2026-11-25T10:03:12.000Z",
          report: {
            ok: true,
            checks: [
              { id: "c1", status: "pass", title: "Add" },
              { id: "c2", status: "pass", title: "Search" },
            ],
          },
        },
      ],
    };
    const status = pipelineStatus(project);
    const summary = readySummary(project, status);
    assert.deepEqual(summary, {
      builtIn: 192,
      passed: 2,
      totalChecks: 2,
      pagesCount: 2,
      costText: "₹0 (local models)",
    });
  });
});

describe("MetroPresentation deck", () => {
  it("has 9 stations covering the full evaluation story", () => {
    assert.equal(PRESENTATION_SLIDES.length, 9);
    assert.equal(PRESENTATION_SLIDES[0].id, "problem");
    assert.equal(PRESENTATION_SLIDES[8].id, "qa");
  });

  it("clamps and steps slides safely within bounds", () => {
    assert.equal(clampSlide(-5), 0);
    assert.equal(clampSlide(99), 8);
    assert.equal(prevSlide(0), 0);
    assert.equal(nextSlide(0), 1);
    assert.equal(nextSlide(8), 8);
    assert.equal(prevSlide(8), 7);
  });
});
