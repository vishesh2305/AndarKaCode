// Step 20: every setting is checked once, at start-up. A wrong setting stops the Builder API with a clear
// message naming the setting and the file, instead of a silent fallback or a confusing error later.
// Every problem is listed at once, and a secret is never printed.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { describe, it } from "node:test";
import { checkConfig, loadConfig } from "../src/config.js";

const KEY = "k".repeat(24);
const problemsOf = (env) => checkConfig(env).problems;

describe("checkConfig: the defaults", () => {
  it("runs on this computer only, with a local database, local models and no Gateway", () => {
    const { config, problems } = checkConfig({});
    assert.deepEqual(problems, []);
    assert.equal(config.port, 4000);
    assert.equal(config.host, "127.0.0.1");
    assert.equal(config.previewPort, 4001, "PORT + 1");
    assert.equal(config.mongodbUri, "mongodb://127.0.0.1:27017/builder_db");
    assert.equal(config.defaultMode, "local");
    assert.equal(config.gateway, null);
  });

  it("takes a full, valid set of settings", () => {
    const { config, problems } = checkConfig({
      PORT: "5000",
      PREVIEW_PORT: "5100",
      HOST: "0.0.0.0",
      MONGODB_URI: "mongodb+srv://cluster0.example.net/builder",
      GATEWAY_URL: "http://100.125.27.97:8787",
      GATEWAY_API_KEY: KEY,
      DEFAULT_MODE: "cloud",
      GEMINI_API_KEY: "g-key",
      READ_PARALLEL: "4",
      CUSTOM_PARALLEL: "2",
    });
    assert.deepEqual(problems, []);
    assert.equal(config.port, 5000);
    assert.equal(config.previewPort, 5100);
    assert.deepEqual(config.gateway, { url: "http://100.125.27.97:8787", apiKey: KEY });
    assert.equal(config.defaultMode, "cloud");
  });
});

describe("checkConfig: what is refused", () => {
  it("a port that is not a whole number from 1 to 65535, naming the setting, the file and the value", () => {
    for (const bad of ["abc", "0", "70000", "40.5"]) {
      const [problem] = problemsOf({ PORT: bad });
      assert.match(problem, /PORT in builder-api\/\.env must be a whole number from 1 to 65535/, bad);
      assert.ok(problem.includes(`"${bad}"`), problem);
    }
  });

  it("allows PREVIEW_PORT=0: any free port (the integration tests use it)", () => {
    const { config, problems } = checkConfig({ PREVIEW_PORT: "0" });
    assert.deepEqual(problems, []);
    assert.equal(config.previewPort, 0);
  });

  it("the live preview on the same port as the Builder API", () => {
    assert.match(problemsOf({ PORT: "4000", PREVIEW_PORT: "4000" })[0], /PREVIEW_PORT.*different from PORT/);
  });

  it("an unknown default mode (it used to become local without a word)", () => {
    assert.match(problemsOf({ DEFAULT_MODE: "clod" })[0], /DEFAULT_MODE.*local, cloud, auto.*"clod"/);
  });

  it("MODES: the modes this server offers (Step C), all three by default", () => {
    assert.deepEqual(checkConfig({}).config.modes, ["local", "cloud", "auto"]);
    const { config, problems } = checkConfig({ MODES: "auto, cloud", DEFAULT_MODE: "auto" });
    assert.deepEqual(problems, []);
    assert.deepEqual(config.modes, ["auto", "cloud"]);
    assert.match(problemsOf({ MODES: "auto,clod", DEFAULT_MODE: "auto" })[0], /MODES.*local, cloud, auto.*"auto,clod"/);
    assert.match(problemsOf({ MODES: "auto,cloud" })[0], /DEFAULT_MODE.*one of MODES \(auto, cloud\); it is "local"/);
  });

  it("cloud as the default mode without a Gemini key", () => {
    assert.match(problemsOf({ DEFAULT_MODE: "cloud" })[0], /DEFAULT_MODE=cloud needs GEMINI_API_KEY/);
  });

  it("a Gateway address without its key, or a key without an address", () => {
    assert.match(problemsOf({ GATEWAY_URL: "http://x:8787" })[0], /GATEWAY_URL and GATEWAY_API_KEY go together/);
    assert.match(problemsOf({ GATEWAY_API_KEY: KEY })[0], /GATEWAY_URL and GATEWAY_API_KEY go together/);
  });

  it("a Gateway address that is not http(s), and a key shorter than the Gateway accepts", () => {
    assert.match(problemsOf({ GATEWAY_URL: "100.125.27.97:8787", GATEWAY_API_KEY: KEY })[0], /GATEWAY_URL in builder-api\/\.env must start with http:\/\/ or https:\/\//);
    assert.match(problemsOf({ GATEWAY_URL: "http://x:8787", GATEWAY_API_KEY: "short" })[0], /GATEWAY_API_KEY in builder-api\/\.env must be at least 16 characters/);
  });

  it("a database address that is not a MongoDB address", () => {
    assert.match(problemsOf({ MONGODB_URI: "postgres://localhost/db" })[0], /MONGODB_URI in builder-api\/\.env must start with mongodb:\/\/ or mongodb\+srv:\/\//);
  });

  it("how many at once, outside 1 to 20, and a Gateway poll faster than 100 ms", () => {
    assert.match(problemsOf({ READ_PARALLEL: "0" })[0], /READ_PARALLEL in builder-api\/\.env must be a whole number from 1 to 20/);
    assert.match(problemsOf({ CUSTOM_PARALLEL: "x" })[0], /CUSTOM_PARALLEL in builder-api\/\.env must be a whole number from 1 to 20/);
    assert.match(problemsOf({ GATEWAY_POLL_MS: "50" })[0], /GATEWAY_POLL_MS in builder-api\/\.env must be a whole number of at least 100/);
  });

  it("storage: local, or mongo (Step A1: a server whose disk is wiped); R2 comes with the servers (Step 46)", () => {
    assert.equal(checkConfig({}).config.storage, "local");
    assert.equal(checkConfig({ STORAGE: "mongo" }).config.storage, "mongo");
    assert.deepEqual(problemsOf({ STORAGE: "mongo" }), []);
    assert.match(problemsOf({ STORAGE: "r2" })[0], /STORAGE=r2.*Step 46.*local/);
    assert.match(problemsOf({ STORAGE: "s3" })[0], /STORAGE in builder-api\/\.env must be local or mongo/);
  });

  it("TRUST_PROXY: how many proxies stand in front (Step A3: Vercel, then Render: 2); none by default", () => {
    assert.equal(checkConfig({}).config.trustProxy, 0);
    assert.equal(checkConfig({ TRUST_PROXY: "2" }).config.trustProxy, 2);
    assert.match(problemsOf({ TRUST_PROXY: "yes" })[0], /TRUST_PROXY in builder-api\/\.env must be a whole number from 0 to 5/);
  });

  it("a project lease shorter than a second (Step 22)", () => {
    assert.match(problemsOf({ LEASE_MS: "500" })[0], /LEASE_MS in builder-api\/\.env must be a whole number of at least 1000/);
  });

  it("which service this process is: all (default), api or orchestrator (Step 24)", () => {
    assert.equal(checkConfig({}).config.role, "all");
    assert.equal(checkConfig({ ROLE: "orchestrator" }).config.role, "orchestrator");
    assert.match(problemsOf({ ROLE: "worker" })[0], /ROLE in builder-api\/\.env must be one of all, api, orchestrator.*"worker"/);
  });

  it("how often the orchestrator looks for new work: at least 100 ms (Step 24)", () => {
    assert.match(problemsOf({ PICKUP_MS: "10" })[0], /PICKUP_MS in builder-api\/\.env must be a whole number of at least 100/);
  });

  it("the live preview's address for the browser: from HOST, or PREVIEW_ORIGIN behind a container (Step 24)", () => {
    assert.equal(checkConfig({}).config.previewOrigin, null, "worked out when the preview listens");
    assert.equal(checkConfig({ PREVIEW_ORIGIN: "http://127.0.0.1:4001" }).config.previewOrigin, "http://127.0.0.1:4001");
    assert.match(problemsOf({ PREVIEW_ORIGIN: "127.0.0.1:4001" })[0], /PREVIEW_ORIGIN in builder-api\/\.env must start with http:\/\/ or https:\/\//);
  });

  it("where pages are drawn: Laptop B's Gateway when it is set, else the page queue for ui-workers (Step 26)", () => {
    assert.equal(checkConfig({}).config.pageLane, "queue");
    assert.equal(checkConfig({ GATEWAY_URL: "http://x:8787", GATEWAY_API_KEY: KEY }).config.pageLane, "gateway");
    assert.equal(checkConfig({ GATEWAY_URL: "http://x:8787", GATEWAY_API_KEY: KEY, PAGE_LANE: "queue" }).config.pageLane, "queue");
    assert.match(problemsOf({ PAGE_LANE: "gateway" })[0], /PAGE_LANE=gateway needs GATEWAY_URL and GATEWAY_API_KEY/);
    assert.match(problemsOf({ PAGE_LANE: "s3" })[0], /PAGE_LANE in builder-api\/\.env must be one of gateway, queue/);
  });

  it("a ui-worker draws 1 to 20 pages at once, and is a role of its own", () => {
    assert.equal(checkConfig({ ROLE: "ui-worker" }).config.role, "ui-worker");
    assert.match(problemsOf({ UI_PARALLEL: "0" })[0], /UI_PARALLEL in builder-api\/\.env must be a whole number from 1 to 20/);
  });

  it("how far MongoDB may be from a ui-worker before it warns: 5 ms, from 1 to 1000 (Step 28)", () => {
    assert.equal(checkConfig({}).config.placementMs, 5);
    assert.equal(checkConfig({ PLACEMENT_MS: "20" }).config.placementMs, 20);
    assert.match(problemsOf({ PLACEMENT_MS: "0" })[0], /PLACEMENT_MS in builder-api\/\.env must be a whole number from 1 to 1000/);
  });

  it("lists every problem at once, not only the first", () => {
    assert.equal(problemsOf({ PORT: "abc", DEFAULT_MODE: "clod", MONGODB_URI: "x" }).length, 3);
  });
});

describe("loadConfig: start, or stop with every problem", () => {
  it("gives the settings when they are fine", () => {
    assert.equal(loadConfig({ PORT: "4100" }).port, 4100);
  });

  it("throws one error that lists every problem", () => {
    assert.throws(() => loadConfig({ PORT: "abc", DEFAULT_MODE: "clod" }), (err) => /PORT/.test(err.message) && /DEFAULT_MODE/.test(err.message));
  });

  it("never prints a secret, not even a wrong one", () => {
    const secret = randomBytes(5).toString("hex"); // shorter than allowed, made up at every run
    try {
      loadConfig({ GATEWAY_URL: "ftp://x", GATEWAY_API_KEY: secret.slice(0, 10), DEFAULT_MODE: "cloud" });
      assert.fail("should have thrown");
    } catch (err) {
      assert.ok(!err.message.includes(secret), err.message);
    }
  });
});

describe("checkConfig: where generated apps run (Step 33b)", () => {
  const signIn = { AUTH: "on", PUBLIC_URL: "https://andarkacode.com", GITHUB_CLIENT_ID: "id", GITHUB_CLIENT_SECRET: "secret" };

  it("defaults to a process on this computer (development), with Docker's default runtime", () => {
    assert.deepEqual(checkConfig({}).config.sandbox, { mode: "process", runtime: null, reach: "door" });
  });

  it("SANDBOX=docker puts each app in its own sandbox; SANDBOX_RUNTIME=runsc makes it gVisor", () => {
    const { config, problems } = checkConfig({ SANDBOX: "docker", SANDBOX_RUNTIME: "runsc" });
    assert.deepEqual(problems, []);
    assert.deepEqual(config.sandbox, { mode: "docker", runtime: "runsc", reach: "door" });
  });

  it("refuses an unknown SANDBOX, and a runtime without Docker or with a strange name", () => {
    assert.match(problemsOf({ SANDBOX: "vm" })[0], /SANDBOX in builder-api\/\.env must be one of process, docker \(it is "vm"\)/);
    assert.match(problemsOf({ SANDBOX_RUNTIME: "runsc" })[0], /SANDBOX_RUNTIME.*needs SANDBOX=docker/);
    assert.match(problemsOf({ SANDBOX: "docker", SANDBOX_RUNTIME: "runsc; rm -rf /" })[0], /SANDBOX_RUNTIME.*name of a Docker runtime/);
  });

  it("outside users (NODE_ENV=production with sign-in on) only with the sandbox", () => {
    assert.deepEqual(problemsOf({ ...signIn }), [], "sign-in on this computer (development): allowed, with a warning at start");
    assert.match(problemsOf({ ...signIn, NODE_ENV: "production" }).join("\n"), /SANDBOX=docker is needed.*outside users/);
    assert.deepEqual(problemsOf({ ...signIn, NODE_ENV: "production", SANDBOX: "docker" }), []);
  });
});

describe("checkConfig: the verifier service (Step 33c)", () => {
  const outside = { AUTH: "on", PUBLIC_URL: "https://andarkacode.com", GITHUB_CLIENT_ID: "id", GITHUB_CLIENT_SECRET: "secret", NODE_ENV: "production" };

  it("ROLE=verifier is a service; VERIFY_LANE is inline (in the orchestrator) unless set to queue", () => {
    assert.deepEqual(problemsOf({ ROLE: "verifier" }), []);
    assert.equal(checkConfig({}).config.verifyLane, "inline");
    assert.equal(checkConfig({ VERIFY_LANE: "queue" }).config.verifyLane, "queue");
    assert.match(problemsOf({ VERIFY_LANE: "later" })[0], /VERIFY_LANE in builder-api\/\.env must be one of inline, queue \(it is "later"\)/);
  });

  it("SANDBOX_REACH: door (a service on this computer) or network (a service in a container joins each sandbox's network)", () => {
    assert.equal(checkConfig({ SANDBOX: "docker" }).config.sandbox.reach, "door");
    assert.equal(checkConfig({ SANDBOX: "docker", SANDBOX_REACH: "network" }).config.sandbox.reach, "network");
    assert.match(problemsOf({ SANDBOX: "docker", SANDBOX_REACH: "wall" })[0], /SANDBOX_REACH.*door, network/);
  });

  it("outside users need the sandbox only where generated apps run: not in an orchestrator that hands them to the verifier, nor in a ui-worker", () => {
    assert.match(problemsOf({ ...outside, ROLE: "verifier" }).join("\n"), /SANDBOX=docker is needed/);
    assert.match(problemsOf({ ...outside, ROLE: "orchestrator" }).join("\n"), /SANDBOX=docker is needed/, "an orchestrator verifying inline runs apps");
    assert.deepEqual(problemsOf({ ...outside, ROLE: "orchestrator", VERIFY_LANE: "queue" }), []);
    assert.deepEqual(problemsOf({ ...outside, ROLE: "ui-worker" }), []);
  });

  it("Step A2: one free server (ROLE=all) runs no generated app when checks go to the verifier and the live preview is off", () => {
    assert.match(problemsOf({ ...outside }).join("\n"), /SANDBOX=docker is needed/, "all, checking inline: runs apps");
    assert.match(problemsOf({ ...outside, VERIFY_LANE: "queue" }).join("\n"), /SANDBOX=docker is needed/, "the live preview still runs apps");
    assert.deepEqual(problemsOf({ ...outside, VERIFY_LANE: "queue", PREVIEW: "off" }), []);
    assert.equal(checkConfig({}).config.preview, "on");
    assert.equal(checkConfig({ PREVIEW: "off" }).config.preview, "off");
    assert.match(problemsOf({ PREVIEW: "no" })[0], /PREVIEW in builder-api\/\.env must be on or off/);
  });
});

describe("checkConfig: the preview service (Step 34a)", () => {
  const outside = { AUTH: "on", PUBLIC_URL: "https://andarkacode.com", GITHUB_CLIENT_ID: "id", GITHUB_CLIENT_SECRET: "secret", NODE_ENV: "production" };

  it("ROLE=preview is a service; an api service (which hosts no preview) needs PREVIEW_ORIGIN, the preview service's address", () => {
    assert.deepEqual(problemsOf({ ROLE: "preview" }), []);
    assert.match(problemsOf({ ROLE: "api" }).join("\n"), /ROLE=api needs PREVIEW_ORIGIN/);
    assert.deepEqual(problemsOf({ ROLE: "api", PREVIEW_ORIGIN: "https://andarkacode-preview.app" }), []);
  });

  it("outside users: the preview service runs apps, so it needs the sandbox; the api service runs none", () => {
    assert.match(problemsOf({ ...outside, ROLE: "preview" }).join("\n"), /SANDBOX=docker is needed/);
    assert.deepEqual(problemsOf({ ...outside, ROLE: "api", PREVIEW_ORIGIN: "https://andarkacode-preview.app" }), []);
  });
});

describe("checkConfig: the preview on a site of its own (Step 34b)", () => {
  const signIn = { AUTH: "on", PUBLIC_URL: "https://andarkacode.com", GITHUB_CLIENT_ID: "id", GITHUB_CLIENT_SECRET: "secret" };

  it("with sign-in on, PREVIEW_ORIGIN on the same site as PUBLIC_URL is refused: the browser would send it the session cookie", () => {
    for (const same of ["https://andarkacode.com:4001", "https://preview.andarkacode.com"]) {
      assert.match(problemsOf({ ...signIn, PREVIEW_ORIGIN: same }).join("\n"), /PREVIEW_ORIGIN.*another site than PUBLIC_URL/, same);
    }
    assert.deepEqual(problemsOf({ ...signIn, PREVIEW_ORIGIN: "https://andarkacode-preview.app" }), []);
  });

  it("with sign-in off there is no session cookie to keep apart", () => {
    assert.deepEqual(problemsOf({ PREVIEW_ORIGIN: "http://127.0.0.1:4001" }), []);
  });
});
