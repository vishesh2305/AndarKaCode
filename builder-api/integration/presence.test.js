// Step C: the laptop's ui-worker and verifier write "alive" rows, and GET /api/health's laptop part reads
// them for the Windows GPU light. Needs a MongoDB: TEST_MONGODB_URI=mongodb://127.0.0.1:27017/builder_test
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import mongoose from "mongoose";
import { Presence } from "../src/models/presence.js";
import { announce, laptopHealth, STALE_MS } from "../src/presence.js";
import { databaseUri } from "../src/verify/index.js";

if (!process.env.TEST_MONGODB_URI) throw new Error("Set TEST_MONGODB_URI (a throwaway database; it is dropped)");

describe("presence: the laptop's services say they are alive", () => {
  before(async () => {
    await mongoose.connect(databaseUri(process.env.TEST_MONGODB_URI, "presence_test"));
    await mongoose.connection.dropDatabase();
  });
  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it("never seen: both null", async () => {
    assert.deepEqual(await laptopHealth(), { uiWorker: null, verifier: null });
  });

  it("a ui-worker's beat is up with its Ollama state, and down once it is older than STALE_MS", async () => {
    const stop = announce({ role: "ui-worker", worker: "win:1:a", extra: async () => ({ ollamaUp: true }) });
    stop();
    for (let i = 0; i < 50 && !(await Presence.exists({ _id: "win:1:a" })); i++) await new Promise((r) => setTimeout(r, 20));
    const now = await laptopHealth();
    assert.equal(now.uiWorker.up, true);
    assert.equal(now.uiWorker.ollamaUp, true);
    assert.equal(now.verifier, null);
    const later = await laptopHealth({ now: Date.now() + STALE_MS + 5000 });
    assert.equal(later.uiWorker.up, false);
    assert.ok(later.uiWorker.secondsAgo >= 95);
  });

  it("the newest row of a role counts (a restarted service has a new name)", async () => {
    await Presence.create({ _id: "win:old", role: "verifier", seenAt: new Date(Date.now() - 600_000) });
    await Presence.create({ _id: "win:new", role: "verifier", seenAt: new Date() });
    assert.equal((await laptopHealth()).verifier.up, true);
  });
});
