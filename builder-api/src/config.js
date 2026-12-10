// Step 20: every Builder API setting, checked once at start-up. A wrong setting stops the start with a
// message naming the setting and the file; every problem is listed at once; a secret is never printed.
import { sameSite } from "./sites.js";

const FILE = "builder-api/.env";
const MODES = ["local", "cloud", "auto"];
const ROLES = ["all", "api", "orchestrator", "ui-worker", "verifier", "preview"]; // Step 24: one process, or the services (ui-worker: Step 26; verifier: Step 33c; preview: Step 34a)
const PAGE_LANES = ["gateway", "queue"];
const MIN_GATEWAY_KEY = 16; // what the Gateway itself accepts (gateway/src/server.js)
const SANDBOXES = ["process", "docker"]; // Step 33b: where generated apps run
const VERIFY_LANES = ["inline", "queue"]; // Step 33c: the orchestrator runs apps itself, or the verifier service does
const REACHES = ["door", "network"]; // Step 33c: how we reach a sandbox

/** { config, problems }: the settings read from env, and what is wrong with them (plain sentences). */
export function checkConfig(env) {
  const problems = [];
  const has = (name) => env[name] !== undefined && env[name] !== "";

  const wholeNumber = (name, fallback, { min, max }) => {
    if (!has(name)) return fallback;
    const n = Number(env[name]);
    if (Number.isInteger(n) && n >= min && (max === undefined || n <= max)) return n;
    const range = max === undefined ? `a whole number of at least ${min}` : `a whole number from ${min} to ${max}`;
    problems.push(`${name} in ${FILE} must be ${range} (it is "${env[name]}")`);
    return fallback;
  };

  const port = wholeNumber("PORT", 4000, { min: 1, max: 65535 });
  const previewPort = wholeNumber("PREVIEW_PORT", port + 1, { min: 0, max: 65535 }); // 0 = any free port
  if (has("PREVIEW_PORT") && previewPort === port) problems.push(`PREVIEW_PORT in ${FILE} must be different from PORT (both are ${port})`);

  const mongodbUri = has("MONGODB_URI") ? env.MONGODB_URI : "mongodb://127.0.0.1:27017/builder_db";
  if (!/^mongodb(\+srv)?:\/\//.test(mongodbUri)) problems.push(`MONGODB_URI in ${FILE} must start with mongodb:// or mongodb+srv://`);

  const defaultMode = has("DEFAULT_MODE") ? env.DEFAULT_MODE : "local";
  if (!MODES.includes(defaultMode)) problems.push(`DEFAULT_MODE in ${FILE} must be one of ${MODES.join(", ")} (it is "${defaultMode}")`);
  else if (defaultMode === "cloud" && !has("GEMINI_API_KEY")) problems.push(`DEFAULT_MODE=cloud needs GEMINI_API_KEY in ${FILE}`);
  // Step C: the modes this server offers. MODES=auto,cloud where no local models answer it (Render): there
  // "local" would fail at the first step, so the UI doesn't offer it.
  const modes = has("MODES") ? env.MODES.split(",").map((m) => m.trim()).filter(Boolean) : MODES;
  if (!modes.length || modes.some((m) => !MODES.includes(m))) problems.push(`MODES in ${FILE} must list some of ${MODES.join(", ")}, with commas (it is "${env.MODES}")`);
  else if (MODES.includes(defaultMode) && !modes.includes(defaultMode)) problems.push(`DEFAULT_MODE in ${FILE} must be one of MODES (${modes.join(", ")}); it is "${defaultMode}"`);

  let gateway = null;
  if (has("GATEWAY_URL") !== has("GATEWAY_API_KEY")) {
    problems.push(`GATEWAY_URL and GATEWAY_API_KEY go together in ${FILE}: set both (to use Laptop B) or neither`);
  } else if (has("GATEWAY_URL")) {
    if (!/^https?:\/\//.test(env.GATEWAY_URL)) problems.push(`GATEWAY_URL in ${FILE} must start with http:// or https:// (for example http://100.x.y.z:8787)`);
    if (env.GATEWAY_API_KEY.length < MIN_GATEWAY_KEY) problems.push(`GATEWAY_API_KEY in ${FILE} must be at least ${MIN_GATEWAY_KEY} characters, like the one in gateway/.env`);
    gateway = { url: env.GATEWAY_URL, apiKey: env.GATEWAY_API_KEY };
  }

  // Behind a container HOST is 0.0.0.0, which a browser can't open: PREVIEW_ORIGIN says where the browser
  // finds the live preview (Step 24). Without it, the address is worked out when the preview listens.
  const previewOrigin = has("PREVIEW_ORIGIN") ? env.PREVIEW_ORIGIN.replace(/\/$/, "") : null;
  if (previewOrigin && !/^https?:\/\//.test(previewOrigin)) problems.push(`PREVIEW_ORIGIN in ${FILE} must start with http:// or https:// (for example http://127.0.0.1:4001)`);

  const storage = has("STORAGE") ? env.STORAGE : "local";
  if (storage === "r2") problems.push(`STORAGE=r2 comes with the servers and Cloudflare (Step 46): use STORAGE=local for now`);
  // Step A1: mongo keeps memory's blobs and each project's folder in MongoDB, for a server whose disk is wiped
  else if (!["local", "mongo"].includes(storage)) problems.push(`STORAGE in ${FILE} must be local or mongo (it is "${storage}")`);

  wholeNumber("READ_PARALLEL", 6, { min: 1, max: 20 });
  wholeNumber("CUSTOM_PARALLEL", 3, { min: 1, max: 20 });
  wholeNumber("GATEWAY_POLL_MS", 2000, { min: 100 });
  wholeNumber("PREVIEW_IDLE_MS", 15 * 60_000, { min: 1000 });
  wholeNumber("PREVIEW_MAX_MS", 4 * 60 * 60_000, { min: 60_000 }); // Step 33b: a sandboxed preview's time limit
  wholeNumber("LEASE_MS", 60_000, { min: 1000 }); // how long a project's lease lasts without renewal (Step 22)
  wholeNumber("PICKUP_MS", 20_000, { min: 100 }); // how often the orchestrator looks for new work (Step 24)
  wholeNumber("UI_PARALLEL", 4, { min: 1, max: 20 }); // pages one ui-worker draws at the same time (Step 26)
  const placementMs = wholeNumber("PLACEMENT_MS", 5, { min: 1, max: 1000 }); // a ui-worker warns past this round trip to MongoDB (Step 28)

  // Step 26: where pages are drawn. Laptop B's Gateway when it is set (development), else the page queue
  // for ui-worker services (production, no Laptop B).
  const pageLane = has("PAGE_LANE") ? env.PAGE_LANE : gateway ? "gateway" : "queue";
  if (!PAGE_LANES.includes(pageLane)) problems.push(`PAGE_LANE in ${FILE} must be one of ${PAGE_LANES.join(", ")} (it is "${pageLane}")`);
  else if (pageLane === "gateway" && !has("GATEWAY_URL")) problems.push(`PAGE_LANE=gateway needs GATEWAY_URL and GATEWAY_API_KEY in ${FILE} (or PAGE_LANE=queue with a ui-worker)`);

  const role = has("ROLE") ? env.ROLE : "all";
  if (!ROLES.includes(role)) problems.push(`ROLE in ${FILE} must be one of ${ROLES.join(", ")} (it is "${role}")`);

  // Step 29: sign-in. Off: this computer only, as before. On: GitHub and/or Google, invited accounts only.
  const authSetting = has("AUTH") ? env.AUTH : "off";
  if (!["on", "off"].includes(authSetting)) problems.push(`AUTH in ${FILE} must be on or off (it is "${authSetting}")`);
  const pair = (prefix) => {
    const [id, secret] = [`${prefix}_CLIENT_ID`, `${prefix}_CLIENT_SECRET`];
    if (has(id) !== has(secret)) problems.push(`${id} and ${secret} go together in ${FILE}: set both (from the provider's OAuth app) or neither`);
    return has(id) && has(secret) ? { clientId: env[id], clientSecret: env[secret] } : null;
  };
  const github = pair("GITHUB");
  const google = pair("GOOGLE");
  const publicUrl = has("PUBLIC_URL") ? env.PUBLIC_URL.replace(/\/$/, "") : null;
  if (publicUrl && !/^https?:\/\//.test(publicUrl)) problems.push(`PUBLIC_URL in ${FILE} must start with http:// or https:// (the address people open, for example https://andarkacode.com)`);
  const sessionDays = wholeNumber("SESSION_DAYS", 14, { min: 1, max: 90 });
  const authOn = authSetting === "on";
  if (authOn && !publicUrl) problems.push(`AUTH=on needs PUBLIC_URL in ${FILE}: the address people open (the providers send them back there)`);
  // Step 34b: the live preview on another site, which the browser never sends the session cookie.
  if (authOn && publicUrl && previewOrigin && /^https?:\/\//.test(publicUrl) && /^https?:\/\//.test(previewOrigin) && sameSite(publicUrl, previewOrigin)) {
    problems.push(`PREVIEW_ORIGIN in ${FILE} must be another site than PUBLIC_URL (not the same host, nor a subdomain of it): the browser would send it the session cookie. For example https://andarkacode-preview.app, or on one computer http://127.0.0.1:4001 when people open http://localhost:4000`);
  }
  if (authOn && !github && !google) problems.push(`AUTH=on needs GitHub or Google sign-in in ${FILE}: GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET, or GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET`);
  const auth = {
    on: authOn,
    publicUrl,
    sessionDays,
    secureCookie: Boolean(publicUrl?.startsWith("https://")),
    // The providers' addresses can change for GitHub Enterprise or another OpenID issuer (and for the tests).
    github: github && { ...github, url: (env.GITHUB_URL || "https://github.com").replace(/\/$/, ""), apiUrl: (env.GITHUB_API_URL || "https://api.github.com").replace(/\/$/, "") },
    google: google && { ...google, issuer: (env.GOOGLE_ISSUER || "https://accounts.google.com").replace(/\/$/, "") },
  };

  // Step 31b: the secret the key vault encrypts users' AI keys with. Without it, nobody can save keys.
  const keyVaultSecret = has("KEY_VAULT_SECRET") ? env.KEY_VAULT_SECRET : null;
  if (keyVaultSecret && !/^[0-9a-f]{64}$/i.test(keyVaultSecret)) problems.push(`KEY_VAULT_SECRET in ${FILE} must be 64 hex characters (32 bytes): make one with: openssl rand -hex 32`);

  // Step 32b: builds per plan in a window of days (a new project is a build), and projects built at once by
  // one orchestrator (the rest wait, pro first). In development (NODE_ENV not production) there is no limit
  // unless FREE_BUILDS / PRO_BUILDS set one: testing builds many apps.
  const production = env.NODE_ENV === "production";
  const quotas = {
    free: { builds: wholeNumber("FREE_BUILDS", production ? 5 : 10000, { min: 0, max: 10000 }), days: wholeNumber("FREE_BUILDS_DAYS", 30, { min: 1, max: 365 }) },
    pro: { builds: wholeNumber("PRO_BUILDS", production ? 50 : 10000, { min: 0, max: 10000 }), days: wholeNumber("PRO_BUILDS_DAYS", 1, { min: 1, max: 365 }) },
  };
  const buildParallel = wholeNumber("BUILD_PARALLEL", 4, { min: 1, max: 50 });
  // Step A3: how many proxies stand in front (Vercel, then Render's: 2), so rate limits and the audit log see the
  // person's address (X-Forwarded-For), not a proxy's. 0: none; the header is then ignored (it could be forged).
  const trustProxy = wholeNumber("TRUST_PROXY", 0, { min: 0, max: 5 });

  // Step 33b: where generated apps run (the Verifier, the button tester, the live preview). docker: each in
  // its own sandbox (Step 33a; SANDBOX_RUNTIME=runsc for gVisor). process: on this computer, for development.
  // Outside users (NODE_ENV=production with sign-in on) only with the sandbox, wherever apps run.
  // Step 33c: VERIFY_LANE=queue hands "verify" and "press" to the verifier service (ROLE=verifier); a
  // verifier in a container reaches its sandboxes by joining their networks (SANDBOX_REACH=network).
  const verifyLane = has("VERIFY_LANE") ? env.VERIFY_LANE : "inline";
  if (!VERIFY_LANES.includes(verifyLane)) problems.push(`VERIFY_LANE in ${FILE} must be one of ${VERIFY_LANES.join(", ")} (it is "${verifyLane}")`);
  const sandbox = { mode: has("SANDBOX") ? env.SANDBOX : "process", runtime: has("SANDBOX_RUNTIME") ? env.SANDBOX_RUNTIME : null, reach: has("SANDBOX_REACH") ? env.SANDBOX_REACH : "door" };
  if (!REACHES.includes(sandbox.reach)) problems.push(`SANDBOX_REACH in ${FILE} must be one of ${REACHES.join(", ")} (it is "${sandbox.reach}")`);
  // Step A2: PREVIEW=off: no live preview here (Download still works). With checks in the verifier service too,
  // ROLE=all then runs no generated app, so a server without Docker (Render's free plan) can host it.
  const preview = has("PREVIEW") ? env.PREVIEW : "on";
  if (!["on", "off"].includes(preview)) problems.push(`PREVIEW in ${FILE} must be on or off (it is "${preview}")`);
  const runsApps =
    ["verifier", "preview"].includes(role) ||
    (role === "all" && (verifyLane === "inline" || preview === "on")) ||
    (role === "orchestrator" && verifyLane === "inline");
  // Step 34a: the api service hosts no preview; the browser finds the preview service at PREVIEW_ORIGIN.
  if (role === "api" && !previewOrigin) problems.push(`ROLE=api needs PREVIEW_ORIGIN in ${FILE}: the address where browsers reach the preview service (ROLE=preview)`);
  if (!SANDBOXES.includes(sandbox.mode)) problems.push(`SANDBOX in ${FILE} must be one of ${SANDBOXES.join(", ")} (it is "${sandbox.mode}")`);
  else if (sandbox.mode === "process" && runsApps && authOn && env.NODE_ENV === "production") problems.push(`SANDBOX=docker is needed in ${FILE} with NODE_ENV=production and sign-in on: generated apps of outside users must run in their sandbox, not as processes on this server (Step 33)`);
  if (sandbox.runtime && sandbox.mode !== "docker") problems.push(`SANDBOX_RUNTIME in ${FILE} needs SANDBOX=docker (it picks the sandbox's container runtime)`);
  else if (sandbox.runtime && !/^[a-z][a-z0-9_.-]*$/i.test(sandbox.runtime)) problems.push(`SANDBOX_RUNTIME in ${FILE} must be the name of a Docker runtime, for example runsc (it is "${sandbox.runtime}")`);

  const config = { port, host: has("HOST") ? env.HOST : "127.0.0.1", previewPort, mongodbUri, defaultMode, gateway, storage, role, previewOrigin, pageLane, placementMs, auth, keyVaultSecret, quotas, buildParallel, sandbox, verifyLane, preview, trustProxy, modes };
  return { config, problems };
}

/** The settings, or one error listing every problem. */
export function loadConfig(env) {
  const { config, problems } = checkConfig(env);
  if (problems.length) throw new Error(`The Builder API can't start, fix these settings first:\n- ${problems.join("\n- ")}`);
  return config;
}
