// The Builder API, mocked for the end-to-end tests: the same paths as src/api.js, answered from fixtures.
// installApi(page, options) also records every call ("GET /api/health"), to check what the UI asked for.
// fixtures/ready-project.json is a real READY project with its screenshot's rows and key replaced.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
export const READY = JSON.parse(readFileSync(here("./fixtures/ready-project.json"), "utf8"));
const PNG = readFileSync(here("../../samples/mocks/m7-custom-buttons.png"));

export const HEALTHY = {
  db: true,
  gateway: { reachable: false },
  laptop: { uiWorker: { up: true, secondsAgo: 5, ollamaUp: true }, verifier: { up: true, secondsAgo: 7 } },
  modes: ["auto", "cloud"],
  defaultMode: "auto",
};
const SAMPLES = [
  { id: "techfest", name: "TechFest Registrations", about: "Student registrations", images: ["/api/samples/techfest/1.png"] },
  { id: "departments", name: "Staff & Departments", about: "Two pages", images: ["/api/samples/departments/1.png", "/api/samples/departments/2.png"] },
];
const PREVIEW_OFF = "Live preview is off on this server. Use Download to get the app and run it on your computer.";

/** health: GET /api/health's answer (null: no answer); project(): GET /api/projects/:id; projects(): the list; me: GET /api/me. */
export async function installApi(page, { health = HEALTHY, project = () => READY, projects = () => [READY], me = { auth: false, user: null } } = {}) {
  const calls = [];
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const method = request.method();
    const { pathname } = new URL(request.url());
    calls.push(`${method} ${pathname}`);
    const get = (re) => method === "GET" && re.test(pathname);
    const json = (body, status = 200) => route.fulfill({ status, json: body });
    const png = () => route.fulfill({ status: 200, contentType: "image/png", body: PNG });

    if (get(/^\/api\/me$/)) return json(me);
    if (get(/^\/api\/health$/)) return health === null ? route.abort() : json(health);
    if (get(/^\/api\/memory$/)) return json({ inventory: 0, page: 0, custom: 0 });
    if (get(/^\/api\/samples$/)) return json(SAMPLES);
    if (get(/^\/api\/samples\/[\w-]+\/\d+\.png$/)) return png();
    if (get(/^\/api\/projects$/)) return json(projects());
    if (get(/^\/api\/projects\/[\w-]+$/)) return json(project());
    if (get(/^\/api\/projects\/[\w-]+\/screenshots\/\d+$/)) return png();
    if (get(/^\/api\/projects\/[\w-]+\/frontend$/)) return route.fulfill({ status: 200, contentType: "text/html", body: "<h1>Staff list</h1>" });
    if (get(/^\/api\/projects\/[\w-]+\/files$/)) return json({ files: [] });
    if (method === "POST" && /^\/api\/projects\/[\w-]+\/preview$/.test(pathname)) return json({ error: PREVIEW_OFF }, 503);
    return json({ error: `not mocked: ${method} ${pathname}` }, 404);
  });
  return calls;
}
