// gatewayLight: Laptop B's light in the header. Since Step 23b pages are drawn by the single call by
// default, so Screenshot-to-Code only has to be running when the Gateway's page builder is "s2c".
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { gatewayLight, gpuLight, laptopLight } from "../src/gateway-light.js";

const up = { reachable: true, ollamaUp: true, s2cUp: false, queueLength: 2 };

describe("gatewayLight: Laptop B's light", () => {
  it("is grey while the first health check is on its way", () => {
    assert.deepEqual(gatewayLight(undefined), { ok: null, detail: "checking…" });
  });

  it("is green with the single call even when Screenshot-to-Code is not running", () => {
    const light = gatewayLight({ ...up, pageBuilder: "single" });
    assert.equal(light.ok, true);
    assert.match(light.detail, /Pages: one model call/);
    assert.match(light.detail, /2 job\(s\) waiting/);
  });

  it("needs Screenshot-to-Code when it is the page builder", () => {
    assert.equal(gatewayLight({ ...up, pageBuilder: "s2c" }).ok, false);
    assert.equal(gatewayLight({ ...up, pageBuilder: "s2c", s2cUp: true }).ok, true);
    assert.match(gatewayLight({ ...up, pageBuilder: "s2c" }).detail, /Screenshot-to-Code down/);
  });

  it("treats an older Gateway (no pageBuilder) as Screenshot-to-Code, as before", () => {
    assert.equal(gatewayLight(up).ok, false);
  });

  it("is red when the GPU model is down, or the Gateway can't be reached", () => {
    assert.equal(gatewayLight({ ...up, pageBuilder: "single", ollamaUp: false }).ok, false);
    const unreachable = gatewayLight({ reachable: false, error: "connect ECONNREFUSED" });
    assert.equal(unreachable.ok, false);
    assert.match(unreachable.detail, /Not reachable: connect ECONNREFUSED/);
  });
});

// Step C: the cloud setup's light, from the laptop services' "alive" rows (GET /api/health laptop).
describe("laptopLight and gpuLight: the laptop on the queues", () => {
  const ui = { up: true, secondsAgo: 10, ollamaUp: true };
  const checker = { up: true, secondsAgo: 5 };

  it("is green with both services up and the GPU model answering", () => {
    assert.deepEqual(laptopLight({ uiWorker: ui, verifier: checker }), { ok: true, detail: "Page drawer up, GPU model up, app checker up" });
  });

  it("says which part is down, in words", () => {
    assert.equal(laptopLight({ uiWorker: { ...ui, ollamaUp: false }, verifier: checker }).ok, false);
    assert.match(laptopLight({ uiWorker: { ...ui, ollamaUp: false }, verifier: checker }).detail, /GPU model down \(pages use Gemini\)/);
    assert.match(laptopLight({ uiWorker: { up: false, secondsAgo: 300 }, verifier: checker }).detail, /Page drawer not seen for 5 min/);
    assert.match(laptopLight({ uiWorker: ui, verifier: null }).detail, /app checker never seen/);
  });

  it("on a cloud-only server (the VM, no Ollama) is green with both services up, and names no GPU model", () => {
    const health = { modes: ["cloud"], laptop: { uiWorker: { ...ui, ollamaUp: false }, verifier: checker } };
    assert.deepEqual(gpuLight(health), { ok: true, detail: "Page drawer up, app checker up" });
    assert.equal(gpuLight({ ...health, modes: ["auto", "cloud"] }).ok, false);
  });

  it("uses the laptop when the server reports it, else the Gateway", () => {
    assert.equal(gpuLight({ laptop: { uiWorker: ui, verifier: checker }, gateway: { reachable: false } }).ok, true);
    assert.equal(gpuLight({ gateway: { reachable: false, error: "x" } }).ok, false);
    assert.deepEqual(gpuLight(null), { ok: null, detail: "checking…" });
  });
});
