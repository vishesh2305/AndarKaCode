// Pure helpers for the VS Code-style Code & Sandbox workspace.

const LANG_MAP = {
  html: "HTML",
  htm: "HTML",
  js: "JavaScript",
  mjs: "JavaScript",
  jsx: "React JSX",
  css: "CSS",
  json: "JSON",
  md: "Markdown",
};

export function fileMeta(filePath) {
  const parts = String(filePath).split("/");
  const name = parts.at(-1) ?? filePath;
  const folder = parts.length > 1 ? parts.slice(0, -1).join("/") : "root";
  const ext = name.includes(".") ? name.split(".").pop().toLowerCase() : "txt";
  return {
    path: filePath,
    folder,
    name,
    ext,
    lang: LANG_MAP[ext] ?? ext.toUpperCase(),
    isHtml: ext === "html" || ext === "htm",
  };
}

/**
 * Builds a self-contained HTML srcDoc for the sandbox iframe, applying any
 * in-memory user edits to frontend CSS/JS files without touching the backend.
 */
export function buildSandboxDoc(html, edits = {}) {
  let out = String(html ?? "");

  // Inline edited frontend CSS files
  const cssEntries = Object.entries(edits).filter(([p]) => /\.(css)$/i.test(p));
  if (cssEntries.length) {
    const cssBlock = cssEntries.map(([p, code]) => `/* ${p} */\n${code}`).join("\n");
    const styleTag = `<style data-sandbox="edited">\n${cssBlock}\n</style>`;
    out = out.includes("</head>") ? out.replace("</head>", `${styleTag}\n</head>`) : `${styleTag}\n${out}`;
  }

  // Replace matching local <script src="..."> tags or append edited frontend JS
  const jsEntries = Object.entries(edits).filter(([p]) => /\.(m?js)$/i.test(p) && p.startsWith("frontend/"));
  for (const [p, code] of jsEntries) {
    const base = p.split("/").pop();
    const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const tagRe = new RegExp(`<script[^>]*src=["'](?:\\./)?${escaped}["'][^>]*>\\s*</script>`, "i");
    const inline = `<script data-sandbox="${base}">\n${code}\n</script>`;
    if (tagRe.test(out)) {
      out = out.replace(tagRe, inline);
    } else if (out.includes("</body>")) {
      out = out.replace("</body>", `${inline}\n</body>`);
    } else {
      out += `\n${inline}`;
    }
  }

  return out;
}
