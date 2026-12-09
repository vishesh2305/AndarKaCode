import React, { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api.js";
import { buildSandboxDoc, fileMeta } from "../sandbox-preview.js";

// Crisp vector icons (no emojis)
const PlayIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <polygon points="6 4 20 12 6 20 6 4" />
  </svg>
);

const SplitOffIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <line x1="12" y1="4" x2="12" y2="20" />
    <line x1="15" y1="9" x2="19" y2="13" />
    <line x1="19" y1="9" x2="15" y2="13" />
  </svg>
);

const CopyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const DownloadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const ResetIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
  </svg>
);

const RefreshIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
);

const ExpandIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);

const CompressIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="4 14 10 14 10 20" />
    <polyline points="20 10 14 10 14 4" />
    <line x1="14" y1="10" x2="21" y2="3" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);

export function CodeSandbox({ project, ready }) {
  const [files, setFiles] = useState(null);
  const [originals, setOriginals] = useState({});
  const [edits, setEdits] = useState({});
  const [openTabs, setOpenTabs] = useState([]);
  const [current, setCurrent] = useState(null);
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState({});
  const [showPreview, setShowPreview] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [previewTick, setPreviewTick] = useState(0);
  const [copied, setCopied] = useState(false);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [error, setError] = useState(null);
  const editorRef = useRef(null);
  const gutterRef = useRef(null);

  // Load file list when project is ready
  useEffect(() => {
    if (!ready) return;
    setError(null);
    api.files(project.id).then(
      (res) => {
        const list = (res.files ?? []).map((f) => (typeof f === "string" ? { path: f } : f));
        setFiles(list);
        setOriginals({});
        setEdits({});
        const initial =
          list.find((f) => f.path.startsWith("frontend/page-1"))?.path ??
          list.find((f) => f.path === "backend/server.js")?.path ??
          list[0]?.path ??
          null;
        setCurrent(initial);
        setOpenTabs(initial ? [initial] : []);
      },
      (e) => setError(e.message)
    );
  }, [project.id, project.contract?.hash, ready]);

  // Fetch file contents on demand
  useEffect(() => {
    if (!files || !current || originals[current] !== undefined) return;
    api.fileContent(project.id, current).then(
      (text) => setOriginals((prev) => ({ ...prev, [current]: text })),
      (e) => setOriginals((prev) => ({ ...prev, [current]: `// ${e.message}` }))
    );
  }, [project.id, files, current, originals]);

  // Preload first HTML page if user opens preview while editing another file
  const previewHtmlPath = useMemo(() => {
    if (!files) return null;
    if (current && fileMeta(current).isHtml) return current;
    return files.find((f) => fileMeta(f.path).isHtml)?.path ?? null;
  }, [files, current]);

  useEffect(() => {
    if (!showPreview || !previewHtmlPath || originals[previewHtmlPath] !== undefined) return;
    api.fileContent(project.id, previewHtmlPath).then(
      (text) => setOriginals((prev) => ({ ...prev, [previewHtmlPath]: text })),
      () => {}
    );
  }, [showPreview, previewHtmlPath, project.id, originals]);

  useEffect(() => {
    if (!fullscreen) return;
    const onEsc = (e) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [fullscreen]);

  const grouped = useMemo(() => {
    if (!files) return [];
    const q = query.trim().toLowerCase();
    const map = new Map();
    for (const f of files) {
      if (q && !f.path.toLowerCase().includes(q)) continue;
      const meta = fileMeta(f.path);
      if (!map.has(meta.folder)) map.set(meta.folder, []);
      map.get(meta.folder).push(meta);
    }
    return [...map.entries()];
  }, [files, query]);

  if (!ready) return <p className="empty">The Code &amp; Sandbox workspace appears here once the app is generated.</p>;
  if (error) return <p className="empty">{error}</p>;
  if (!files) return <p className="empty">Loading workspace files…</p>;

  const activeCode = current ? edits[current] ?? originals[current] ?? "" : "";
  const isDirty = Boolean(current && edits[current] !== undefined && edits[current] !== originals[current]);
  const activeMeta = current ? fileMeta(current) : null;
  const lineCount = Math.max(1, activeCode.split("\n").length);
  const dirtyCount = Object.keys(edits).filter((p) => edits[p] !== originals[p]).length;

  const openFile = (filePath) => {
    setCurrent(filePath);
    setOpenTabs((tabs) => (tabs.includes(filePath) ? tabs : [...tabs, filePath]));
  };

  const closeTab = (filePath, e) => {
    e.stopPropagation();
    setOpenTabs((tabs) => {
      const next = tabs.filter((t) => t !== filePath);
      if (current === filePath) setCurrent(next.at(-1) ?? null);
      return next;
    });
  };

  const updateCursor = (el) => {
    if (!el) return;
    const before = el.value.slice(0, el.selectionStart);
    const lines = before.split("\n");
    setCursor({ line: lines.length, col: (lines.at(-1)?.length ?? 0) + 1 });
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      setShowPreview(true);
      setPreviewTick((t) => t + 1);
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = `${activeCode.slice(0, start)}  ${activeCode.slice(end)}`;
      setEdits((prev) => ({ ...prev, [current]: next }));
      requestAnimationFrame(() => {
        if (editorRef.current) {
          editorRef.current.selectionStart = editorRef.current.selectionEnd = start + 2;
          updateCursor(editorRef.current);
        }
      });
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked in non-HTTPS/restricted context
    }
  };

  const handleDownloadFile = () => {
    if (!current) return;
    const blob = new Blob([activeCode], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = activeMeta?.name ?? "file.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetFile = () => {
    if (!current) return;
    setEdits((prev) => {
      const next = { ...prev };
      delete next[current];
      return next;
    });
    setPreviewTick((t) => t + 1);
  };

  const rawPreviewHtml = previewHtmlPath ? edits[previewHtmlPath] ?? originals[previewHtmlPath] ?? "" : "";
  const sandboxDoc = showPreview && rawPreviewHtml ? buildSandboxDoc(rawPreviewHtml, edits) : "";

  return (
    <div className={`vscode-shell${fullscreen ? " is-fullscreen" : ""}`} aria-label="Code and Sandbox editor">
      {/* Explorer Sidebar */}
      <aside className="vscode-explorer" aria-label="File explorer">
        <div className="vscode-explorer-head">
          <span>EXPLORER</span>
          {dirtyCount > 0 && <span className="vscode-dirty-pill">{dirtyCount} edited</span>}
        </div>
        <div className="vscode-search-wrap">
          <input
            type="search"
            className="vscode-search"
            placeholder="Filter files…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter files"
          />
        </div>
        <div className="vscode-tree">
          {grouped.map(([folder, items]) => {
            const isCollapsed = Boolean(collapsed[folder]);
            return (
              <div key={folder} className="vscode-folder">
                <button
                  type="button"
                  className="vscode-folder-btn"
                  onClick={() => setCollapsed((c) => ({ ...c, [folder]: !c[folder] }))}
                  aria-expanded={!isCollapsed}
                >
                  <span className="vscode-chevron">{isCollapsed ? "▸" : "▾"}</span>
                  <span>{folder}</span>
                </button>
                {!isCollapsed && (
                  <ul className="vscode-file-list">
                    {items.map((item) => {
                      const edited = edits[item.path] !== undefined && edits[item.path] !== originals[item.path];
                      return (
                        <li key={item.path}>
                          <button
                            type="button"
                            className={`vscode-file-btn${item.path === current ? " is-active" : ""}`}
                            onClick={() => openFile(item.path)}
                            title={item.path}
                          >
                            <span className={`vscode-ext vscode-ext--${item.ext}`}>{item.ext}</span>
                            <span className="vscode-file-name">{item.name}</span>
                            {edited && <span className="vscode-dot" title="Modified in sandbox" />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Editor + Optional Live Sandbox Split */}
      <div className="vscode-main">
        {/* Tabs + Icon Actions Bar */}
        <div className="vscode-topbar">
          <div className="vscode-tabs" role="tablist" aria-label="Open files">
            {openTabs.map((tabPath) => {
              const m = fileMeta(tabPath);
              const edited = edits[tabPath] !== undefined && edits[tabPath] !== originals[tabPath];
              return (
                <div
                  key={tabPath}
                  role="tab"
                  aria-selected={tabPath === current}
                  className={`vscode-tab${tabPath === current ? " is-active" : ""}`}
                  onClick={() => setCurrent(tabPath)}
                >
                  <span className="vscode-tab-name">{m.name}</span>
                  {edited && <span className="vscode-dot" title="Modified" />}
                  <button
                    type="button"
                    className="vscode-tab-close"
                    aria-label={`Close ${m.name}`}
                    onClick={(e) => closeTab(tabPath, e)}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>

          <div className="vscode-actions">
            {previewHtmlPath && (
              <button
                type="button"
                className={`vscode-icon-btn${showPreview ? " is-on" : ""}`}
                onClick={() => {
                  setShowPreview((v) => !v);
                  setPreviewTick((t) => t + 1);
                }}
                title={showPreview ? "Hide live sandbox preview" : "Run in Sandbox (Ctrl+S)"}
                aria-label={showPreview ? "Hide live sandbox preview" : "Run in Sandbox"}
              >
                {showPreview ? <SplitOffIcon /> : <PlayIcon />}
              </button>
            )}
            <button
              type="button"
              className={`vscode-icon-btn${copied ? " is-on" : ""}`}
              onClick={handleCopy}
              disabled={!current}
              title={copied ? "Copied to clipboard" : "Copy file contents"}
              aria-label={copied ? "Copied to clipboard" : "Copy file contents"}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
            </button>
            <button
              type="button"
              className="vscode-icon-btn"
              onClick={handleDownloadFile}
              disabled={!current}
              title="Download this file"
              aria-label="Download this file"
            >
              <DownloadIcon />
            </button>
            {isDirty && (
              <button
                type="button"
                className="vscode-icon-btn vscode-icon-btn--warn"
                onClick={resetFile}
                title="Reset file to original"
                aria-label="Reset file to original"
              >
                <ResetIcon />
              </button>
            )}
            <button
              type="button"
              className={`vscode-icon-btn${fullscreen ? " is-on" : ""}`}
              onClick={() => setFullscreen((f) => !f)}
              title={fullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen workspace"}
              aria-label={fullscreen ? "Exit Fullscreen" : "Fullscreen workspace"}
            >
              {fullscreen ? <CompressIcon /> : <ExpandIcon />}
            </button>
          </div>
        </div>

        {/* Workspace Split */}
        <div className={`vscode-workspace${showPreview ? " has-preview" : ""}`}>
          <div className="vscode-editor-pane">
            {current ? (
              <div className="vscode-editor-wrap">
                <div className="vscode-gutter" ref={gutterRef} aria-hidden="true">
                  {Array.from({ length: lineCount }, (_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </div>
                <textarea
                  ref={editorRef}
                  className="vscode-textarea"
                  value={activeCode}
                  spellCheck={false}
                  aria-label={`Edit ${current}`}
                  onChange={(e) => {
                    setEdits((prev) => ({ ...prev, [current]: e.target.value }));
                    updateCursor(e.target);
                  }}
                  onKeyDown={handleKeyDown}
                  onClick={(e) => updateCursor(e.currentTarget)}
                  onKeyUp={(e) => updateCursor(e.currentTarget)}
                  onScroll={(e) => {
                    if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
                  }}
                />
              </div>
            ) : (
              <div className="vscode-empty">Select a file from the Explorer to inspect or tweak it in the sandbox.</div>
            )}
          </div>

          {showPreview && (
            <div className="vscode-preview-pane">
              <div className="vscode-preview-head">
                <span>SANDBOX · {previewHtmlPath}</span>
                <button
                  type="button"
                  className="vscode-icon-btn"
                  onClick={() => setPreviewTick((t) => t + 1)}
                  title="Refresh sandbox preview"
                  aria-label="Refresh sandbox preview"
                >
                  <RefreshIcon />
                </button>
              </div>
              {sandboxDoc ? (
                <iframe
                  key={`${previewHtmlPath}-${previewTick}`}
                  title="Sandbox code preview"
                  srcDoc={sandboxDoc}
                  sandbox="allow-scripts"
                />
              ) : (
                <div className="vscode-empty">Loading preview…</div>
              )}
            </div>
          )}
        </div>

        {/* VS Code Status Bar */}
        <footer className="vscode-statusbar">
          <span>{current ?? "No file selected"}</span>
          <div className="vscode-statusbar-right">
            <span>{isDirty ? "Modified in browser sandbox" : "Synced with build"}</span>
            <span>Ln {cursor.line}, Col {cursor.col}</span>
            <span>Spaces: 2</span>
            <span>{activeMeta?.lang ?? "Text"}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
