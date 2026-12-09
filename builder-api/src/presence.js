// Step C: the laptop's services say they are alive (models/presence.js), and the api reads it for the
// Windows GPU light: a service not seen for STALE_MS is down.
import { Presence } from "./models/presence.js";

export const EVERY_MS = 30_000;
export const STALE_MS = 90_000;

/** Write "alive" now and every EVERY_MS; `extra()` adds fields (the ui-worker: ollamaUp). Returns stop(). */
export function announce({ role, worker, extra = async () => ({}) }) {
  const beat = async () => {
    try {
      await Presence.updateOne({ _id: worker }, { role, seenAt: new Date(), ...(await extra()) }, { upsert: true });
    } catch {
      // the next beat tries again; a missed one only makes the light late
    }
  };
  beat();
  const timer = setInterval(beat, EVERY_MS);
  timer.unref();
  return () => clearInterval(timer);
}

/** { uiWorker, verifier }: each null (never seen) or { secondsAgo, up, ollamaUp? } from its newest row. */
export async function laptopHealth({ now = Date.now() } = {}) {
  const newest = (role) => Presence.findOne({ role }).sort({ seenAt: -1 }).lean();
  const [ui, verifier] = await Promise.all([newest("ui-worker"), newest("verifier")]);
  const view = (row) => row && { secondsAgo: Math.round((now - row.seenAt.getTime()) / 1000), up: now - row.seenAt.getTime() < STALE_MS };
  return { uiWorker: ui && { ...view(ui), ollamaUp: Boolean(ui.ollamaUp) }, verifier: view(verifier) };
}
