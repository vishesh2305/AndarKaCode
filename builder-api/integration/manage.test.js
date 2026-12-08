// Integration, Step 57: a person manages their builds.
// - Stop: a running build becomes NEEDS_ATTENTION ("Stopped by you") at once, and stays so when the work
//   already under way ends. Retry: it goes on from the step that stopped or failed, reusing finished parts.
// - Rename: a new name (trimmed, 1-100 characters). Delete: a project that isn't building, with its jobs,
//   contracts and files; audited.
// Needs a MongoDB: TEST_MONGODB_URI=mongodb://127.0.0.1:27017/builder_test npm run test:integration
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { AuditEvent } from "../src/models/audit-event.js";
import { Contract } from "../src/models/contract.js";
import { Job } from "../src/models/job.js";
import { fakePage } from "./helpers/fake-s2c.js";
import { jsonServer, startSignedInApi, urlOf } from "./helpers/signed-in-api.js";

const MONGODB_URI = process.env.TEST_MONGODB_URI;
if (!MONGODB_URI) throw new Error("Set TEST_MONGODB_URI (a throwaway database; it is dropped before the tests)");
const MOCKS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../samples/mocks");
const GATEWAY_KEY = randomBytes(16).toString("hex");
const RUNS_DIR = await mkdtemp(path.join(os.tmpdir(), "manage-runs-"));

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
const fakeOllama = await jsonServer(async (req) => (req.method === "GET" ? { json: { models: [] } } : { json: { message: { content: JSON.stringify(screen) } } }));

// Laptop B's Gateway: keeps drawing (running) until the test lets the page finish.
const submissions = [];
const gatewayJobs = new Map();
let drawing = true;
const fakeGateway = await jsonServer(async (req, text) => {
  if (req.headers["x-api-key"] !== GATEWAY_KEY) return { status: 401, json: { error: "bad key" } };
  if (req.method === "POST" && req.url === "/v1/generations") {
    const body = JSON.parse(text);
    const jobId = randomUUID();
    submissions.push(jobId);
    gatewayJobs.set(jobId, { jobId, provider: "local", contractHash: body.contractHash, html: fakePage(body.instructions) });
    return { status: 202, json: { jobId, status: "running" } };
  }
  const job = gatewayJobs.get(req.url.split("/").pop());
  return job ? { json: { ...job, status: drawing ? "running" : "done" } } : { status: 404, json: { error: "no such job" } };
});

let api;
let me;
before(async () => {
  await mongoose.connect(MONGODB_URI);
  await mongoose.connection.dropDatabase();
  api = await startSignedInApi({
    ROLE: "all",
    MONGODB_URI,
    RUNS_DIR,
    OLLAMA_URL: urlOf(fakeOllama),
    GATEWAY_URL: urlOf(fakeGateway),
    GATEWAY_API_KEY: GATEWAY_KEY,
    GATEWAY_POLL_MS: "100",
    DEFAULT_MODE: "local",
    PREVIEW: "off", // Step A2
    TRUST_PROXY: "1", // Step A3: the address a proxy in front saw
  });
  me = await api.signIn("manage@example.com");
});
after(async () => {
  api?.stop();
  fakeOllama.close();
  fakeGateway.close();
  await rm(RUNS_DIR, { recursive: true, force: true });
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

const send = (method, p, body) => api.get(p, me, { method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
const projectOf = async (id) => (await api.get(`/api/projects/${id}`, me)).json();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(what, check) {
  for (let i = 0; i < 400; i++) {
    const value = await check();
    if (value) return value;
    await sleep(150);
  }
  assert.fail(`Timed out waiting for ${what}\n${api.log().slice(-2000)}`);
}

describe("stop, retry, rename, delete", () => {
  let id;
  before(async () => {
    const form = new FormData();
    form.append("fresh", "true");
    form.append("image", new Blob([await readFile(path.join(MOCKS, "m7-custom-buttons.png"))], { type: "image/png" }), "m7.png");
    const res = await api.get("/api/projects", me, { method: "POST", body: form });
    assert.equal(res.status, 201, await res.clone().text());
    id = (await res.json()).id;
    await until("the page to be sent to the Gateway", () => submissions.length === 1 && projectOf(id).then((p) => p.state === "BUILDING"));
  });

  it("delete while building: 409, nothing removed", async () => {
    const res = await send("DELETE", `/api/projects/${id}`);
    assert.equal(res.status, 409);
    assert.equal((await api.get(`/api/projects/${id}`, me)).status, 200);
  });

  it("stop: NEEDS_ATTENTION at once, and it stays stopped when the page under way ends", async () => {
    const res = await send("POST", `/api/projects/${id}/stop`);
    assert.equal(res.status, 200, await res.clone().text());
    assert.equal((await res.json()).state, "NEEDS_ATTENTION");
    drawing = false; // the Gateway finishes the page it had
    await until("the page job to end", () => projectOf(id).then((p) => p.jobs.some((j) => j.kind === "frontend" && j.status === "done")));
    await sleep(800);
    const project = await projectOf(id);
    assert.equal(project.state, "NEEDS_ATTENTION");
    assert.match(project.error, /^Stopped by you/);
    assert.ok(!project.jobs.some((j) => j.kind === "verify"), "nothing after the stop was started");
    assert.doesNotMatch(api.log(), /pipeline crashed/);
  });

  it("stop on a project that isn't building: 409", async () => {
    assert.equal((await send("POST", `/api/projects/${id}/stop`)).status, 409);
  });

  it("retry: goes on from where it stopped (the page isn't drawn again) to READY", async () => {
    const res = await send("POST", `/api/projects/${id}/retry`);
    assert.equal(res.status, 202, await res.clone().text());
    const project = await until("READY", () => projectOf(id).then((p) => ["READY", "NEEDS_ATTENTION"].includes(p.state) && p.jobs.some((j) => j.kind === "verify") && p));
    assert.equal(project.state, "READY", `${project.error}\n${api.log().slice(-1500)}`);
    assert.equal(submissions.length, 1, "the finished page was kept");
  });

  it("Step A2: with the live preview off, Preview says so plainly (503) and Download still works", async () => {
    const res = await api.get(`/api/projects/${id}/preview`, me, { method: "POST" });
    assert.equal(res.status, 503);
    assert.match((await res.json()).error, /Live preview is off on this server.*Download/);
    assert.equal((await api.get(`/api/projects/${id}/download`, me)).status, 200);
  });

  it("retry on a project that doesn't need attention: 409", async () => {
    assert.equal((await send("POST", `/api/projects/${id}/retry`)).status, 409);
  });

  it("rename: trimmed; empty or too long: 400", async () => {
    const res = await send("PATCH", `/api/projects/${id}`, { name: "  Staff list  " });
    assert.equal(res.status, 200, await res.clone().text());
    assert.equal((await res.json()).name, "Staff list");
    assert.equal((await send("PATCH", `/api/projects/${id}`, { name: "   " })).status, 400);
    assert.equal((await send("PATCH", `/api/projects/${id}`, { name: "x".repeat(101) })).status, 400);
    assert.equal((await projectOf(id)).name, "Staff list");
  });

  it("delete: 204, then 404; its jobs, contracts and files are gone; audited", async () => {
    assert.ok(existsSync(path.join(RUNS_DIR, id)));
    const res = await api.get(`/api/projects/${id}`, me, { method: "DELETE", headers: { "X-Forwarded-For": "203.0.113.9" } });
    assert.equal(res.status, 204, await res.clone().text());
    const event = await AuditEvent.findOne({ action: "project.delete", "target.id": id }).lean();
    assert.equal(event?.actor?.ip, "203.0.113.9", "behind a proxy (TRUST_PROXY), the person's address, not the proxy's");
    assert.equal((await api.get(`/api/projects/${id}`, me)).status, 404);
    assert.equal(await Job.countDocuments({ projectId: id }), 0);
    assert.equal(await Contract.countDocuments({ projectId: id }), 0);
    assert.ok(!existsSync(path.join(RUNS_DIR, id)), "its files are removed");
    assert.ok(await AuditEvent.exists({ action: "project.delete", "target.id": id }));
    assert.equal((await send("DELETE", `/api/projects/${id}`)).status, 404);
  });
});
