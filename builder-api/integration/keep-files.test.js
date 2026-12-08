// Integration, Step A1: STORAGE=mongo, for a server whose disk is wiped (Render's free plan wipes it on every
// sleep and deploy). Memory's blobs live in MongoDB; each project's folder (screenshots, pages, app; never
// node_modules) is packed into MongoDB whenever its state changes and unpacked when it is needed again.
// Needs a MongoDB: TEST_MONGODB_URI=mongodb://127.0.0.1:27017/builder_test npm run test:integration
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { fakePage } from "./helpers/fake-s2c.js";
import { jsonServer, startSignedInApi, urlOf } from "./helpers/signed-in-api.js";

const MONGODB_URI = process.env.TEST_MONGODB_URI;
if (!MONGODB_URI) throw new Error("Set TEST_MONGODB_URI (a throwaway database; it is dropped before the tests)");
const MOCKS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../samples/mocks");
const RUNS_DIR = await mkdtemp(path.join(os.tmpdir(), "keep-runs-"));

// This process's own modules (blobs, files) read STORAGE and RUNS_DIR when they are first imported.
process.env.STORAGE = "mongo";
process.env.RUNS_DIR = RUNS_DIR;
const { blobs } = await import("../src/blobs.js");
const { keepFiles, restoreFiles } = await import("../src/files.js");

before(async () => {
  await mongoose.connect(MONGODB_URI);
  await mongoose.connection.dropDatabase();
});
after(async () => {
  await rm(RUNS_DIR, { recursive: true, force: true });
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe("memory's blobs in MongoDB", () => {
  it("put gives the content's SHA-256 name; get gives it back; the same content is kept once; nothing on disk", async () => {
    const key = await blobs.put("<p>hello</p>");
    assert.match(key, /^[0-9a-f]{64}$/);
    assert.equal(await blobs.put(Buffer.from("<p>hello</p>")), key);
    assert.equal((await blobs.get(key)).toString("utf8"), "<p>hello</p>");
    assert.deepEqual(await blobs.getJson(await blobs.putJson({ a: 1 })), { a: 1 });
    assert.equal(await mongoose.connection.collection("blobs").countDocuments({ _id: key }), 1);
    assert.ok(!existsSync(path.join(RUNS_DIR, "blobs")), "no blob files on the disk");
  });

  it("a name that was never stored: the same error as on disk", async () => {
    await assert.rejects(blobs.get("0".repeat(64)), /blob 0{64} is missing/);
  });
});

describe("a project's folder kept in MongoDB", () => {
  const id = new mongoose.Types.ObjectId().toString();
  const dir = path.join(RUNS_DIR, id);
  const png = randomBytes(300);

  it("packed, wiped, unpacked: every file back, byte for byte, without node_modules", async () => {
    await mkdir(path.join(dir, "frontend/v1"), { recursive: true });
    await mkdir(path.join(dir, "app/v1/backend"), { recursive: true });
    await mkdir(path.join(dir, "app/v1/node_modules/x"), { recursive: true });
    await writeFile(path.join(dir, "screenshot-1.png"), png);
    await writeFile(path.join(dir, "frontend/v1/page-1.html"), "<h1>Employees</h1>");
    await writeFile(path.join(dir, "app/v1/backend/server.js"), "export {};\n");
    await writeFile(path.join(dir, "app/v1/node_modules/x/index.js"), "big");

    await keepFiles(id);
    await rm(dir, { recursive: true });
    await restoreFiles(id);

    assert.deepEqual(await readFile(path.join(dir, "screenshot-1.png")), png);
    assert.equal(await readFile(path.join(dir, "frontend/v1/page-1.html"), "utf8"), "<h1>Employees</h1>");
    assert.equal(await readFile(path.join(dir, "app/v1/backend/server.js"), "utf8"), "export {};\n");
    assert.ok(!existsSync(path.join(dir, "app/v1/node_modules")), "packages are installed, not kept");
  });

  it("a folder that is there is left as it is; a project never kept gets no folder", async () => {
    await writeFile(path.join(dir, "frontend/v1/page-1.html"), "<h1>changed here</h1>");
    await restoreFiles(id);
    assert.equal(await readFile(path.join(dir, "frontend/v1/page-1.html"), "utf8"), "<h1>changed here</h1>");
    const other = new mongoose.Types.ObjectId().toString();
    await restoreFiles(other);
    assert.ok(!existsSync(path.join(RUNS_DIR, other)));
  });
});

describe("a whole build, then the disk is wiped", () => {
  const GATEWAY_KEY = randomBytes(16).toString("hex");
  const screen = {
    title: "Employees",
    kind: "list",
    tables: [{ entityHint: { singular: "employee", plural: "employees" }, columns: [{ label: "Full Name", values: ["Ann Lee"], badge: false }], rowActions: ["Edit", "Delete"] }],
    forms: [],
    buttons: [],
    search: true,
    filters: [],
    pagination: false,
    statCards: [],
    auth: { loginForm: false, signupLink: false, userMenu: false, roleIndicators: [] },
  };
  let fakeOllama;
  let fakeGateway;
  const submissions = [];
  let api;
  let me;

  before(async () => {
    fakeOllama = await jsonServer(async (req) => (req.method === "GET" ? { json: { models: [] } } : { json: { message: { content: JSON.stringify(screen) } } }));
    const jobs = new Map();
    fakeGateway = await jsonServer(async (req, text) => {
      if (req.headers["x-api-key"] !== GATEWAY_KEY) return { status: 401, json: { error: "bad key" } };
      if (req.method === "POST") {
        const body = JSON.parse(text);
        const jobId = randomUUID();
        submissions.push(jobId);
        jobs.set(jobId, { jobId, status: "done", provider: "local", contractHash: body.contractHash, html: fakePage(body.instructions) });
        return { status: 202, json: { jobId, status: "running" } };
      }
      const job = jobs.get(req.url.split("/").pop());
      return job ? { json: job } : { status: 404, json: { error: "no such job" } };
    });
    api = await startSignedInApi({
      ROLE: "all",
      MONGODB_URI,
      RUNS_DIR,
      STORAGE: "mongo",
      OLLAMA_URL: urlOf(fakeOllama),
      GATEWAY_URL: urlOf(fakeGateway),
      GATEWAY_API_KEY: GATEWAY_KEY,
      GATEWAY_POLL_MS: "100",
      DEFAULT_MODE: "local",
    });
    me = await api.signIn("keep@example.com");
  });
  after(() => {
    api?.stop();
    fakeOllama?.close();
    fakeGateway?.close();
  });

  const upload = async () => {
    const form = new FormData();
    form.append("image", new Blob([await readFile(path.join(MOCKS, "m7-custom-buttons.png"))], { type: "image/png" }), "m7.png");
    const res = await api.get("/api/projects", me, { method: "POST", body: form });
    assert.equal(res.status, 201, await res.clone().text());
    return (await res.json()).id;
  };
  async function settled(id) {
    for (let i = 0; i < 400; i++) {
      const project = await (await api.get(`/api/projects/${id}`, me)).json();
      if (["READY", "NEEDS_ATTENTION"].includes(project.state)) return project;
      await new Promise((r) => setTimeout(r, 150));
    }
    assert.fail(`Timed out\n${api.log().slice(-2000)}`);
  }

  it("after the wipe: the page, the screenshot and the download still work; memory still reuses the page", async () => {
    const id = await upload();
    const project = await settled(id);
    assert.equal(project.state, "READY", `${project.error}\n${api.log().slice(-1500)}`);
    const page = await (await api.get(`/api/projects/${id}/frontend?page=1`, me)).text();
    const shot = Buffer.from(await (await api.get(`/api/projects/${id}/screenshots/1`, me)).arrayBuffer());

    await rm(RUNS_DIR, { recursive: true, force: true }); // what Render does when the service sleeps

    assert.equal(await (await api.get(`/api/projects/${id}/frontend?page=1`, me)).text(), page);
    assert.deepEqual(Buffer.from(await (await api.get(`/api/projects/${id}/screenshots/1`, me)).arrayBuffer()), shot);
    const zip = await api.get(`/api/projects/${id}/download`, me);
    assert.equal(zip.status, 200, await zip.clone().text());

    // The same screenshot again: its page comes from memory, whose blobs were never on the disk.
    const again = await settled(await upload());
    assert.equal(again.state, "READY", again.error);
    assert.ok(again.jobs.some((j) => j.kind === "frontend" && j.fromMemory), "the page was reused");
    assert.equal(submissions.length, 1, "the Gateway drew the page once");
  });
});
