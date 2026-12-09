// What Andar (the landing page's robot) says and shows. Every fact here is how the product works today
// (builder-api, stations.js, deploy/): keep it true when the product changes.

export const HELLO = "Hi! I'm Andar, the robot inside AndarKaCode. Give me a screenshot of an app, and I'll build you the working app: pages, backend, database and tests. Press the yellow button and watch me do it!";

export const POKES = [
  "Beep boop! I read pixels for breakfast.",
  "Fun fact: my pages and my backend are built at the same time, on two different computers.",
  "I press every button of your app before you get it. Every single one.",
  "New poke, new name! Call me Andar now.",
  "Okay okay, I'm ticklish! Scroll down, I'll show you how I work.",
];

/** The sections, in page order: what Andar says when each one comes into view. */
export const SECTIONS = [
  { id: "xray", mood: "think", say: "Step one, I READ. Switch on my X-ray vision and point at anything on this screenshot: I'll tell you what I understood." },
  { id: "metro", mood: "talk", say: "This is my metro line: nine stations from screenshot to app. Press 'Run a build' and ride along!" },
  { id: "map", mood: "proud", say: "Here's where I live: three free cloud services and one Windows laptop with a GPU. Try putting the laptop to sleep." },
  { id: "checks", mood: "talk", say: "I never hand you an app I haven't tested. Watch my finger press every button." },
  { id: "download", mood: "happy", say: "And this is what you download: a real project you own. Click the files to peek inside." },
  { id: "memory", mood: "think", say: "I never do the same work twice. Pick what you build next, and see what I take from my memory." },
  { id: "powers", mood: "wow", say: "A few more of my powers. Flip the cards!" },
  { id: "ask", mood: "happy", say: "Still curious? Ask me anything from the list." },
];

/** The hero demo: what Andar finds in the screenshot, in order. */
export const FOUND = ["a table: staff", "3 columns: Name, Role, Salary", "button: + Add person", "row button: Delete", "a search box"];

/** The X-ray: each part of the screenshot, what Andar says about it, and its lines in the plan (0-based). */
export const XRAY = {
  title: { label: "page title", say: "The title tells me what this app is about: a staff directory. So the records are 'staff'.", plan: [0, 1] },
  search: { label: "search box", say: "A search box! So the list needs a search: the backend gets a ?q= filter.", plan: [8] },
  add: { label: "button → create", say: "'Add person' means CREATE. I'll make a form, a POST /api/staff route and a test that the new row really lands in the database.", plan: [5] },
  columns: { label: "3 fields", say: "Three columns: Name and Role are text, Salary is a number. That's my data model.", plan: [2, 3, 4] },
  rowActions: { label: "update + delete", say: "Edit and Delete on each row: an UPDATE and a DELETE, by the row's id.", plan: [6, 7] },
  raise: { label: "custom button", say: "'Give 10% raise' is no standard button. A coding AI writes it, I check the code is safe, then press it once in a sandbox. Up to 3 tries.", plan: [9] },
};

export const PLAN_LINES = [
  '{ "page": "Staff Directory",',
  '  "entity": "staff",',
  '  "fields": [ "name: text",',
  '              "role: text",',
  '              "salary: number" ],',
  '  "create": "+ Add person",',
  '  "update": "Edit",',
  '  "delete": "Delete",',
  '  "search": true,',
  '  "custom": [ "Give 10% raise" ] }',
];

/** The metro line's stations (as the studio's pipeline, stations.js). lane: the two that run side by side. */
export const STATIONS = [
  { id: "upload", title: "Upload", where: "you", say: "Upload! I keep your screenshots, one page each." },
  { id: "read", title: "Read", where: "a vision AI", say: "Read: a vision AI looks at every table, form and button and writes down what it sees." },
  { id: "plan", title: "Plan", where: "rules only", say: "Plan: plain rules, no AI, turn that into a spec. Every field and route must point at evidence in the screenshot." },
  { id: "pages", title: "Pages", where: "Windows GPU", lane: "top", say: "Now I split in two! The Windows GPU draws the pages..." },
  { id: "backend", title: "Backend", where: "templates + a coding AI", lane: "bottom", say: "...while the backend is written from templates, at the same time." },
  { id: "sync", title: "Sync check", where: "rules", say: "Sync check: do the pages and the backend agree on every name and route?" },
  { id: "wire", title: "Wire", where: "app.js", say: "Wire: one small script connects every button on the page to its backend route." },
  { id: "check", title: "Check", where: "a sandbox", say: "Check: the whole app runs in a sandbox and I press every button. Every result must reach the database." },
  { id: "ready", title: "Ready", where: "your zip", say: "READY! A real build of mine took 149 seconds: pages 84 s and backend 52 s, side by side." },
];

/** The run: [ms after start, stations done, stations running]. Pages and Backend run together; the backend ends first. */
export const RUN = [
  [0, [], ["upload"]],
  [900, ["upload"], ["read"]],
  [2300, ["upload", "read"], ["plan"]],
  [3400, ["upload", "read", "plan"], ["pages", "backend"]],
  [5600, ["upload", "read", "plan", "backend"], ["pages"]],
  [7000, ["upload", "read", "plan", "backend", "pages"], ["sync"]],
  [8000, ["upload", "read", "plan", "backend", "pages", "sync"], ["wire"]],
  [9000, ["upload", "read", "plan", "backend", "pages", "sync", "wire"], ["check"]],
  [10600, STATIONS.map((s) => s.id), []],
];

/** The checks demo: each button pressed, in order, and what came back. */
export const CHECKS = [
  { id: "add", label: "+ Add person", result: "row saved in the database" },
  { id: "search", label: "Search", result: "list filtered by the backend" },
  { id: "edit", label: "Edit", result: "change saved" },
  { id: "delete", label: "Delete", result: "row gone, also after a reload" },
  { id: "raise", label: "Give 10% raise", result: "custom code works (written by a coding AI)" },
];

/** What is in the zip (builder-api/src/package-app.js). The peeks are short examples. */
export const FILES = [
  { path: "README.md", say: "How to run it, and the evidence: which part of your screenshot asked for each field and route.", peek: "## Staff\n- field `salary` (number): column \"Salary\"\n- create: button \"+ Add person\"" },
  { path: "frontend/page-1.html", say: "Your page. It looks like your screenshot, because it was drawn from it.", peek: '<table data-list="staff">\n  <button data-action="create">+ Add person</button>' },
  { path: "frontend/app.js", say: "The wire: it connects the page's buttons to the backend. The page's look doesn't change.", peek: "bind('[data-action=create]', () =>\n  api.post('/api/staff', form))" },
  { path: "frontend/api-map.json", say: "Which button calls which backend address. Nothing hidden.", peek: '{ "+ Add person": "POST /api/staff",\n  "Delete": "DELETE /api/staff/:id" }' },
  { path: "backend/server.js", say: "An Express server with MongoDB. Run npm start and it's yours.", peek: "app.use('/api/staff', staffRoutes)\napp.listen(process.env.PORT)" },
  { path: "backend/tests", say: "The app's own tests, so you can check it again after you change it.", peek: "✓ POST /api/staff saves a row\n✓ DELETE removes it" },
  { path: "verify-report.md", say: "My report: every check I ran, and if something failed, which part to blame.", peek: "Every check passed\n- Delete: removed, and gone after a reload" },
  { path: "app-spec.json", say: "The plan I built from. Same plan, same app.", peek: '{ "version": 1, "hash": "9f2c…", "spec": { … } }' },
];

/**
 * Memory (builder-api/src/memory): the three kinds of AI work kept for reuse, and what each one's key is a
 * hash of (memory/keys.js). Change anything in the key and the old work simply stops matching.
 */
export const MEMORY_PARTS = [
  { id: "read", title: "Reading", what: "what the vision AI saw", key: "sha256(screenshot + reading prompt)" },
  { id: "page", title: "Page", what: "the HTML the GPU drew", key: "sha256(screenshot + page instructions)" },
  { id: "code", title: "Button code", what: "what the coding AI wrote", key: "sha256(button + table fields + runtime)" },
];

/** What a next build takes from memory (orchestrator.js). state: "hit" exact, "near" close match, "miss" the AI works. */
export const MEMORY_CASES = [
  {
    id: "same",
    label: "The same screenshot again",
    say: "Same picture, same plan: everything comes from memory. The page is ready in 0 seconds instead of 84.",
    parts: {
      read: ["hit", "exact match: no vision AI call"],
      page: ["hit", "exact match: no GPU call"],
      code: ["hit", "exact match, then pressed again in the sandbox"],
    },
  },
  {
    id: "copy",
    label: "A resized copy of it",
    say: "The bytes changed, so I read it again. But my picture fingerprint (dHash) says it's the same page, so I reuse it.",
    parts: {
      read: ["miss", "the bytes changed: read again"],
      page: ["near", "picture fingerprint at most 6 of 64 bits apart"],
      code: ["hit", "same button, same fields: exact match"],
    },
  },
  {
    id: "other",
    label: "A new app with the same button",
    say: "A new screenshot is read and drawn fresh. Its button can borrow verified code, if every field the code uses fits the new table.",
    parts: {
      read: ["miss", "new screenshot: read fresh"],
      page: ["miss", "new screenshot: drawn fresh"],
      code: ["near", "from the library: the fields it uses fit, and it must pass the sandbox"],
    },
  },
];

/** Flip cards: what else Andar can do. */
export const POWERS = [
  { icon: "key", title: "Your own AI key", back: "Add a Gemini, OpenAI, Anthropic, Groq or OpenRouter key. It's checked, stored encrypted, and only its last 4 characters are ever shown." },
  { icon: "memory", title: "Memory", back: "Built a similar screen before? I reuse the work that matches, so the next build is faster. 'Start fresh' turns it off." },
  { icon: "fix", title: "Fix a part", back: "Don't like one table or button? Fix just that part: only it changes, then the app is checked again." },
  { icon: "brief", title: "A brief", back: "Tell me what the screenshot can't show, like 'salary is in rupees'. It goes into the plan." },
  { icon: "guard", title: "Guardrails", back: "Screenshots and briefs are checked first. Copies of real brands or unsafe requests are held for review." },
  { icon: "retry", title: "Stop and Retry", back: "Stop a build any time. Retry goes on from the step that stopped: finished parts are kept." },
];

/** Ask the robot. */
export const QUESTIONS = [
  { q: "Is it free?", a: "Yes! I run on free plans: Vercel, Render and MongoDB Atlas, plus one laptop's GPU. The pages are drawn on that GPU for free, and Gemini helps when it's asleep." },
  { q: "What if the AI gets it wrong?", a: "That's why I test. Every button is pressed in a sandbox, every result must reach the database, and the report says which part failed. Then you fix just that part." },
  { q: "Do I really get the code?", a: "Yes. Download the zip: HTML pages, an Express and MongoDB backend, tests, a README. No lock-in. It's yours." },
  { q: "Which AI models do you use?", a: "A vision model reads, a GPU model on the laptop draws pages, Gemini helps in the cloud. Or bring your own key for OpenAI, Anthropic, Groq or OpenRouter." },
  { q: "Is my key safe?", a: "Keys are checked with their provider, then sealed with encryption on the server. Nobody sees more than the last 4 characters. Not even me." },
  { q: "Why two computers?", a: "Speed! The GPU draws the pages while the cloud writes the backend, at the same time. A build takes as long as the slower lane, not both added up." },
];
