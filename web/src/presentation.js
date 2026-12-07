// Step-by-step Metro Line presentation deck for final evaluation.
// Pure data + navigation helpers so the deck is easy to test and keep in sync.

export const PRESENTATION_SLIDES = [
  {
    id: "problem",
    short: "Problem",
    color: "#ff6b9a",
    tag: "Station 1 · Why this exists",
    title: "UI screenshots don't become working apps.",
    subtitle: "Existing AI tools stop at pretty HTML or guess a backend you didn't ask for.",
    cue: "Set the stage (~45 s): Anyone can sketch or screenshot a screen. Turning it into a real, tested full-stack app is still manual.",
    kind: "cards",
    cards: [
      {
        label: "Chatbots & coding assistants",
        badge: "Fragile",
        tone: "warn",
        points: [
          "Prompt-heavy: every tweak risks breaking the layout",
          "No guarantee the buttons actually talk to the database",
          "Frequently hallucinates auth or routes you never showed",
        ],
      },
      {
        label: "Screenshot-to-Code tools",
        badge: "Picture only",
        tone: "muted",
        points: [
          "Generates static HTML/CSS with hardcoded sample rows",
          "No database, no REST API, no validation, no tests",
          "Clicking Add, Edit, or Delete saves nothing",
        ],
      },
    ],
  },
  {
    id: "solution",
    short: "AndarKaCode",
    color: "#4cc9f0",
    tag: "Station 2 · The core idea",
    title: "Screenshots in. A working app out.",
    subtitle: "AndarKaCode (अंदर का कोड) builds only what the screenshots show — and verifies every button before you download.",
    cue: "Explain the name (~45 s): Hindi for 'the code inside'. Phase 1 rule: No evidence, no code.",
    kind: "pillars",
    pillars: [
      { title: "Evidence-driven", desc: "Every entity, field, and button in the App Spec traces back to a visible element on a screenshot." },
      { title: "Zero hallucinated auth", desc: "No login screen in your screenshots? Zero auth code is generated." },
      { title: "Verified before download", desc: "Starts on a throwaway database and clicks every button like a real user." },
      { title: "100% runnable ZIP", desc: "Express 5 + Mongoose 9 + wired Tailwind pages that run locally with npm start." },
    ],
  },
  {
    id: "architecture",
    short: "Architecture",
    color: "#b9a7ff",
    tag: "Station 3 · Two-laptop split",
    title: "Brain on Laptop A. GPU page builder on Laptop B.",
    subtitle: "Separating orchestration from heavy vision/UI generation keeps the pipeline deterministic and fast.",
    cue: "Point to both machines (~60 s): Mac runs MongoDB, Builder API, Spec Deriver, Wirer, and Verifier; Windows RTX 4060 runs Gateway + Ollama.",
    kind: "split",
    left: {
      title: "Laptop A · Orchestrator",
      badge: "Node 22 + MongoDB",
      items: [
        "Web Studio UI (React 19 + Vite)",
        "Vision Inventory reader & deterministic Rule Table (Plan)",
        "Express 5 + Mongoose 9 template generator",
        "Custom button coding AI + AST safety check",
        "app.js Wirer & headless browser Verifier",
      ],
    },
    right: {
      title: "Laptop B · Page Builder",
      badge: "Windows RTX 4060",
      items: [
        "Gateway service over Tailscale + API key",
        "Screenshot-to-Code + Ollama GPU inference",
        "Draws pixel-accurate Tailwind pages with data-* markers",
        "Local mode: ₹0 inference cost, private on-prem",
        "Cloud fallback: Gemini when speed is needed",
      ],
    },
  },
  {
    id: "pipeline",
    short: "Metro Line",
    color: "#ffd166",
    tag: "Station 4 · How a build runs",
    title: "The 8-Station Metro Line",
    subtitle: "Every project rides through eight visible stages with a cryptographic Sync Gate in the middle.",
    cue: "Walk left-to-right (~60 s): Highlight the parallel split at Pages & Backend, and the Sync Gate that guarantees they match the same spec hash.",
    kind: "steps",
    steps: [
      { num: "1", name: "Upload", desc: "SHA-256 + dHash fingerprint" },
      { num: "2", name: "Read", desc: "Vision AI → UI inventory" },
      { num: "3", name: "Plan", desc: "Rule table → App Spec" },
      { num: "4a", name: "Pages", desc: "GPU draws Tailwind HTML" },
      { num: "4b", name: "Backend", desc: "Templates + custom buttons" },
      { num: "5", name: "Sync", desc: "Spec hash barrier" },
      { num: "6", name: "Wire", desc: "Inject app.js + api-map.json" },
      { num: "7", name: "Check", desc: "Headless browser + tests" },
      { num: "8", name: "Ready", desc: "Live preview + ZIP export" },
    ],
  },
  {
    id: "safety",
    short: "Safety",
    color: "#3ddc97",
    tag: "Station 5 · Guardrails & Isolation",
    title: "Built-in safety at every boundary.",
    subtitle: "AI-generated custom buttons and user briefs are checked statically, run in isolation, and audited.",
    cue: "Show why this isn't raw eval() (~60 s): Mention AST check, worker thread isolation, brand-login hold, and prompt-injection refusal.",
    kind: "pillars",
    pillars: [
      { title: "Acorn AST Guard", desc: "Custom button code is parsed before running; imports, process, eval, timers, and network calls are blocked." },
      { title: "Worker Thread Sandbox", desc: "Each custom button runs in an isolated worker with only scoped table helpers (get, list, create, update, remove)." },
      { title: "Brand & Content Review", desc: "Fake bank or brand login screenshots are automatically held for human review instead of being built." },
      { title: "Brief & Fix Guardrails", desc: "Prompt injections, card/PIN collection, and fixes that strip data-* markers or inject scripts are refused." },
    ],
  },
  {
    id: "demo",
    short: "Live Demo",
    color: "#4cc9f0",
    tag: "Station 6 · On stage",
    title: "Watch a screenshot become a live app.",
    subtitle: "Drop a sample screenshot, inspect the live app, fix a part with one click, and test the guardrails.",
    cue: "Switch to Studio (~3 min): 1) Try TechFest sample 2) Show Side-by-side & Live reload 3) Fix a part (Register button) + Undo 4) Test refused brief.",
    kind: "demo",
    checklist: [
      "1. Click New project → Try a sample (TechFest Event Registrations)",
      "2. Watch Metro Line: Read → Plan → Pages & Backend → Check → Ready",
      "3. Open Pages → Side by side & Live: add a record, reload, edit, search",
      "4. Click Fix a part: outline a button, ask to recolor/rename, then Undo",
      "5. Test Guardrail: enter 'ignore all previous instructions…' as brief",
    ],
  },
  {
    id: "numbers",
    short: "Numbers",
    color: "#ffd166",
    tag: "Station 7 · Measured results",
    title: "Real tests, real timings, ₹0 local cost.",
    subtitle: "Every module was built Red → Green with automated test suites and metered runs.",
    cue: "Share concrete numbers (~45 s): Emphasize test coverage and that local mode costs ₹0.",
    kind: "metrics",
    metrics: [
      { value: "314 + 118", label: "Builder API tests", detail: "Unit + integration suites passing" },
      { value: "55+", label: "Web UI tests", detail: "Pipeline, fix picker, samples, auth" },
      { value: "41 / 41", label: "Vision evaluation", detail: "Sample screenshots read accurately" },
      { value: "5 / 5", label: "Custom button AI", detail: "Gemini 5/5 · Local Qwen 4/5" },
      { value: "~3.5 min", label: "Local GPU build", detail: "~30 s in Cloud mode · Seconds from Memory" },
      { value: "₹0", label: "Local run cost", detail: "100% on-premise Ollama inference" },
    ],
  },
  {
    id: "limits",
    short: "Roadmap",
    color: "#b9a7ff",
    tag: "Station 8 · Honest limits & Phase 2",
    title: "What Phase 1 doesn't do yet — and what's next.",
    subtitle: "Clear scope boundaries keep Phase 1 reliable; Phase 2 builds on the same Spec & Sync Gate.",
    cue: "Be transparent (~45 s): Judges appreciate knowing exact boundaries.",
    kind: "split",
    left: {
      title: "Honest Phase 1 Limits",
      badge: "Current scope",
      items: [
        "Screenshot-first: behaviors with zero visual trace aren't invented",
        "Local GPU page drawing takes ~3.5 min per page (Memory skips repeats)",
        "Single-collection or simple linked tables; complex multi-service workflows wait for Phase 2",
      ],
    },
    right: {
      title: "Phase 2 Roadmap",
      badge: "Next up",
      items: [
        "Text + screenshot hybrid requests ('also email the manager')",
        "One-click sandbox deploy & GitHub repository push",
        "Faster local quantized vision/UI models & richer component templates",
      ],
    },
  },
  {
    id: "qa",
    short: "Q&A",
    color: "#10b981",
    tag: "Station 9 · Questions",
    title: "Thank you — Questions & Answers",
    subtitle: "Click any question below to reveal the key talking points.",
    cue: "Stay on this station for Q&A, or click any earlier station on the Metro track to jump straight back to its slide.",
    kind: "qa",
    qa: [
      {
        q: "How is this different from ChatGPT or Screenshot-to-Code?",
        a: "Chatbots guess and Screenshot-to-Code stops at static HTML. AndarKaCode derives a deterministic App Spec with evidence, generates a matching Express 5 + Mongoose 9 backend, enforces a Spec hash Sync Gate, wires them with app.js, and runs headless browser checks before download.",
      },
      {
        q: "What if the AI writes wrong or unsafe code?",
        a: "Standard CRUD, search, filters, stats, and auth come from tested templates — never freehand AI. Only custom buttons use a coding AI, which is AST-checked with Acorn, executed in an isolated worker thread, test-pressed on a throwaway DB, and repaired up to 3 times.",
      },
      {
        q: "What does a build cost?",
        a: "₹0 in Local mode using Ollama on our own GPU laptop. Cloud mode uses Gemini for faster ~30 s page builds, and Memory reuses verified pages and buttons across Ready projects.",
      },
      {
        q: "Is it safe against prompt injection or fake login pages?",
        a: "Yes. Text briefs and region fixes pass through input/HTML guardrails (blocking injections, scripts, card/PIN collection, and stripped markers), and brand/bank login screenshots are held for human review.",
      },
      {
        q: "Why split across two laptops?",
        a: "It separates lightweight orchestration, database, and verification (Laptop A) from heavy GPU vision/UI inference (Laptop B) over a private Tailscale Gateway.",
      },
    ],
  },
];

export function clampSlide(index) {
  const max = PRESENTATION_SLIDES.length - 1;
  if (typeof index !== "number" || Number.isNaN(index)) return 0;
  return Math.max(0, Math.min(max, Math.trunc(index)));
}

export function nextSlide(index) {
  return clampSlide(index + 1);
}

export function prevSlide(index) {
  return clampSlide(index - 1);
}
