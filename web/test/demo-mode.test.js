// Demo mode: on in development and with VITE_DEMO=on, off in a production build.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { demoOn } from "../src/demo-mode.js";

describe("demo mode", () => {
  it("is off in a production build unless VITE_DEMO=on", () => {
    assert.equal(demoOn({ DEV: false }), false);
    assert.equal(demoOn({ DEV: false, VITE_DEMO: "on" }), true);
    assert.equal(demoOn(undefined), false);
  });

  it("is on in development unless VITE_DEMO=off", () => {
    assert.equal(demoOn({ DEV: true }), true);
    assert.equal(demoOn({ DEV: true, VITE_DEMO: "off" }), false);
  });
});
