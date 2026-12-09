import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildSandboxDoc, fileMeta } from "../src/sandbox-preview.js";

describe("fileMeta (VS Code explorer metadata)", () => {
  it("parses folder, name, extension, language, and HTML flag", () => {
    assert.deepEqual(fileMeta("frontend/page-1.html"), {
      path: "frontend/page-1.html",
      folder: "frontend",
      name: "page-1.html",
      ext: "html",
      lang: "HTML",
      isHtml: true,
    });
    assert.deepEqual(fileMeta("backend/routes/items.js"), {
      path: "backend/routes/items.js",
      folder: "backend/routes",
      name: "items.js",
      ext: "js",
      lang: "JavaScript",
      isHtml: false,
    });
  });
});

describe("buildSandboxDoc", () => {
  it("inlines edited CSS and replaces matching frontend script tags", () => {
    const html = `<html><head><title>Test</title></head><body><h1>Hi</h1><script src="app.js"></script></body></html>`;
    const out = buildSandboxDoc(html, {
      "frontend/custom.css": "h1 { color: purple; }",
      "frontend/app.js": "console.log('edited');",
    });
    assert.match(out, /<style data-sandbox="edited">[\s\S]*color: purple/);
    assert.match(out, /<script data-sandbox="app\.js">[\s\S]*console\.log\('edited'\);/);
    assert.doesNotMatch(out, /<script src="app\.js">/);
  });
});
