// Laptop B's light in the header. Screenshot-to-Code only has to be running when it is the Gateway's
// page builder; the single call (the default since Step 23b) needs only the model.
export function gatewayLight(gw) {
  if (!gw) return { ok: null, detail: "checking…" };
  if (!gw.reachable) return { ok: false, detail: `Not reachable: ${gw.error ?? "is the Gateway running?"}` };
  const s2c = (gw.pageBuilder ?? "s2c") === "s2c"; // an older Gateway has no pageBuilder: it uses S2C
  const pages = s2c ? `Screenshot-to-Code ${gw.s2cUp ? "up" : "down"}` : "Pages: one model call";
  return {
    ok: Boolean(gw.ollamaUp && (!s2c || gw.s2cUp)),
    detail: `${pages}, GPU model ${gw.ollamaUp ? "up" : "down"}, ${gw.queueLength ?? 0} job(s) waiting`,
  };
}

// Step C: in the cloud setup the laptop works through the queues, so its light is its services' last
// "alive" (GET /api/health laptop): the ui-worker draws pages, the verifier checks apps.
const ago = (s) => (s < 120 ? `${s} s` : s < 7200 ? `${Math.round(s / 60)} min` : `${Math.round(s / 3600)} h`);
// Phase 1: on a server that offers only cloud models (MODES=cloud, the VM) no GPU model is expected.
export function laptopLight({ uiWorker, verifier }, needsGpu = true) {
  const part = (name, row) => (!row ? `${name} never seen` : row.up ? `${name} up` : `${name} not seen for ${ago(row.secondsAgo)}`);
  const models = uiWorker?.up && needsGpu ? `, GPU model ${uiWorker.ollamaUp ? "up" : "down (pages use Gemini)"}` : "";
  return {
    ok: Boolean(uiWorker?.up && verifier?.up && (uiWorker.ollamaUp || !needsGpu)),
    detail: `${part("Page drawer", uiWorker)}${models}, ${part("app checker", verifier)}`,
  };
}

/** The Windows GPU light: the laptop's services when the server reports them, else the Gateway. */
export const gpuLight = (health) =>
  health?.laptop ? laptopLight(health.laptop, !health.modes || health.modes.some((m) => m !== "cloud")) : gatewayLight(health?.gateway);
