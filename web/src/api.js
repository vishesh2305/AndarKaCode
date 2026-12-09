// Calls to the Builder API (same origin in production; proxied by Vite in development).
async function json(res) {
  // Step 29: the session ended (expired, or signed out in another tab): the app shows the sign-in again.
  if (res.status === 401) window.dispatchEvent(new Event("signed-out"));
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
  return body;
}

const send = (method, url, body) =>
  fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });

export const api = {
  // Step 29: { auth, user, workspace?, providers? }, and signing out.
  me: () => fetch("/api/me").then(json),
  signOut: () => fetch("/auth/logout", { method: "POST" }),
  health: () => fetch("/api/health").then(json),
  // Step 31b: the workspace's own AI keys and slots.
  keys: () => fetch("/api/keys").then(json),
  addKey: ({ provider, apiKey, label }) => send("POST", "/api/keys", { provider, apiKey, label }).then(json),
  deleteKey: (id) => send("DELETE", `/api/keys/${id}`).then((res) => (res.ok ? null : json(res))),
  setSlots: (slots) => send("PUT", "/api/keys/slots", slots).then(json),
  projects: () => fetch("/api/projects").then(json),
  samples: () => fetch("/api/samples").then(json), // "Try a sample" on the upload screen
  project: (id) => fetch(`/api/projects/${id}`).then(json),
  // Step 57: manage a build.
  rename: (id, name) => send("PATCH", `/api/projects/${id}`, { name }).then(json),
  remove: (id) => send("DELETE", `/api/projects/${id}`).then((res) => (res.ok ? null : json(res))),
  stop: (id) => send("POST", `/api/projects/${id}/stop`).then(json),
  retry: (id) => send("POST", `/api/projects/${id}/retry`).then(json),
  files: (id) => fetch(`/api/projects/${id}/files`).then(json),
  fileContent: (id, path) =>
    fetch(`/api/projects/${id}/files/content?path=${encodeURIComponent(path)}`).then(async (res) => {
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `HTTP ${res.status}`);
      return res.text();
    }),
  create: (files, { name, mode, fresh = false, brief = "" }) => {
    const form = new FormData();
    for (const file of files) form.append("image", file, file.name);
    if (name) form.append("name", name);
    if (brief.trim()) form.append("brief", brief.trim()); // Step 53a: what the screenshots can't show
    if (mode) form.append("mode", mode); // none: the server's DEFAULT_MODE
    if (fresh) form.append("fresh", "true"); // "Start fresh": don't reuse earlier work from memory
    return fetch("/api/projects", { method: "POST", body: form }).then(json);
  },
  screenshotUrl: (id, n) => `/api/projects/${id}/screenshots/${n}`,
  pageUrl: (id, n, { pick = false } = {}) => `/api/projects/${id}/frontend?page=${n}${pick ? "&pick=1" : ""}`,
  // Step 54a: fix one marked part of a page ({ kind, n | selector, label }, note), or undo the last fix.
  fixPart: (id, n, pick, note) => send("POST", `/api/projects/${id}/pages/${n}/fixes`, { pick, note }).then(json),
  undoFix: (id, n) => send("POST", `/api/projects/${id}/pages/${n}/undo`).then(json),
  downloadUrl: (id, { anyway = false } = {}) => `/api/projects/${id}/download${anyway ? "?anyway=1" : ""}`,
  // The live preview: { url (on its own local port), credentials (only for apps with a login screen) }.
  startPreview: (id) => fetch(`/api/projects/${id}/preview`, { method: "POST" }).then(json),
  stopPreview: (id) => fetch(`/api/projects/${id}/preview`, { method: "DELETE" }),
  // Memory (Step 14): { inventory, page, custom } counts, and forgetting it all (projects stay).
  memory: () => fetch("/api/memory").then(json),
  clearMemory: () => fetch("/api/memory", { method: "DELETE" }).then(json),
  // Step 35: "Report a problem" -> { id }.
  report: (body) => send("POST", "/api/reports", body).then(json),
};
