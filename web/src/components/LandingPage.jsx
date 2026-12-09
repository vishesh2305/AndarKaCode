// The landing page (Step D): the product explained by Andar, a robot guide. Andar talks in a speech
// bubble (and out loud, with Voice on), reacts to each section as it scrolls into view, and runs the
// demos: feed it a screenshot, X-ray vision, the metro line, the free-cloud map, the button checks, the zip.
// The words are in ../landing.js; the robot is Robot.jsx; the look is ../landing.css.
import { useCallback, useEffect, useRef, useState } from "react";
import "../landing.css";
import { CHECKS, FILES, FOUND, HELLO, PLAN_LINES, POKES, POWERS, QUESTIONS, RUN, SECTIONS, STATIONS, XRAY } from "../landing.js";
import { Robot, useTyped } from "./Robot.jsx";

// Timeouts that all stop when the component goes away or a demo starts again.
function useTimers() {
  const timers = useRef([]);
  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  const later = useCallback((ms, fn) => void timers.current.push(setTimeout(fn, ms)), []);
  useEffect(() => clear, [clear]);
  return { later, clear };
}

// Out loud, with the browser's own voice (Voice on): a little higher, like a small robot.
function speak(text) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  const words = new SpeechSynthesisUtterance(text.replace(/[^\p{L}\p{N}\s.,!?'%:/-]/gu, ""));
  const voices = synth.getVoices();
  words.voice = voices.find((v) => /en-IN/i.test(v.lang)) ?? voices.find((v) => /^en/i.test(v.lang)) ?? null;
  words.pitch = 1.5;
  words.rate = 1.05;
  synth.speak(words);
}

function Bubble({ text, onDone, side = "left" }) {
  const shown = useTyped(text, onDone);
  return (
    <div className={`bot-bubble bot-bubble--${side}`}>
      <p className="lp-sr" aria-live="polite">
        {text}
      </p>
      <p aria-hidden="true">
        {shown}
        <span className="bot-caret" />
      </p>
    </div>
  );
}

const START_ROWS = [
  { id: 1, name: "Aarav Patel", role: "Frontend Lead", salary: 92000 },
  { id: 2, name: "Diya Sharma", role: "Designer", salary: 78000 },
  { id: 3, name: "Kabir Mehta", role: "Backend Dev", salary: 85000 },
];
const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

// The working mini app at the end of the hero demo: add, search and delete really work.
function MiniApp() {
  const [rows, setRows] = useState(START_ROWS);
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState({ name: "", role: "", salary: "" });
  const add = (e) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    setRows((r) => [...r, { id: Date.now(), name: draft.name.trim(), role: draft.role.trim() || "New hire", salary: Number(draft.salary) || 50000 }]);
    setDraft({ name: "", role: "", salary: "" });
  };
  const shown = rows.filter((r) => `${r.name} ${r.role}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="lp-app">
      <div className="lp-app__bar">
        <strong>Staff Directory</strong>
        <span className="lp-live">● live</span>
      </div>
      <input className="lp-app__search" placeholder="Search staff…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search staff" />
      <table className="lp-app__table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>Salary</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {shown.map((r) => (
            <tr key={r.id} className="lp-row-in">
              <td>{r.name}</td>
              <td>{r.role}</td>
              <td>{rupees(r.salary)}</td>
              <td>
                <button type="button" className="lp-x" onClick={() => setRows((all) => all.filter((x) => x.id !== r.id))} aria-label={`Delete ${r.name}`}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {!shown.length && (
            <tr>
              <td colSpan={4} className="lp-muted">
                Nobody here. Add someone below!
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <form className="lp-app__add" onSubmit={add}>
        <input placeholder="Name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} aria-label="Name" />
        <input placeholder="Role" value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} aria-label="Role" />
        <input placeholder="Salary" inputMode="numeric" value={draft.salary} onChange={(e) => setDraft({ ...draft, salary: e.target.value.replace(/\D/g, "") })} aria-label="Salary" />
        <button type="submit" className="lp-btn lp-btn--mint lp-btn--small">
          + Add person
        </button>
      </form>
    </div>
  );
}

function Screenshot({ scanning, found }) {
  return (
    <div className={`lp-shot${scanning ? " lp-shot--scan" : ""}`}>
      <div className="lp-shot__tag">📷 screenshot.png</div>
      <div className="lp-shot__title">Staff Directory</div>
      <div className="lp-shot__row">
        <span className="lp-shot__search">Search…</span>
        <span className="lp-shot__btn">+ Add person</span>
      </div>
      <div className="lp-shot__table">
        {["Name", "Role", "Salary", ""].map((h, i) => (
          <b key={i}>{h}</b>
        ))}
        {START_ROWS.map((r) => [
          <span key={`n${r.id}`}>{r.name}</span>,
          <span key={`r${r.id}`}>{r.role}</span>,
          <span key={`s${r.id}`}>{rupees(r.salary)}</span>,
          <span key={`d${r.id}`} className="lp-shot__del">
            Delete
          </span>,
        ])}
      </div>
      {scanning && <div className="lp-scanline" />}
      {found > 0 && (
        <ul className="lp-found">
          {FOUND.slice(0, found).map((f) => (
            <li key={f}>✓ {f}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Hero demo: feed Andar the screenshot; it reads, builds both lanes at once, checks, and hands back the app.
function FeedDemo({ say, busy }) {
  const { later, clear } = useTimers();
  const [phase, setPhase] = useState("idle");
  const [found, setFound] = useState(0);
  const start = () => {
    clear();
    busy.current = true;
    setPhase("reading");
    setFound(0);
    say("Ooh, a staff directory! Reading it now...", "think");
    FOUND.forEach((_, i) => later(500 + i * 450, () => setFound(i + 1)));
    later(3000, () => {
      setPhase("building");
      say("Got it! Now the pages and the backend, both at the same time!", "talk");
    });
    later(6300, () => {
      setPhase("checking");
      say("Pressing every button in my sandbox...", "think");
    });
    later(8300, () => {
      setPhase("done");
      busy.current = false;
      say("Done! And it works for real. Add someone, search, delete. Go on, try it!", "proud");
    });
  };
  const running = phase !== "idle" && phase !== "done";
  return (
    <div className="lp-machine">
      <div className="lp-machine__head">
        <span className="lp-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>{phase === "done" ? "your-app · running" : "feed-the-robot.exe"}</span>
      </div>
      <div className="lp-stage">
        {(phase === "idle" || phase === "reading") && <Screenshot scanning={phase === "reading"} found={found} />}
        {phase === "building" && (
          <div className="lp-lanes">
            <p className="lp-lanes__title">Two lanes, side by side</p>
            <div className="lp-lane">
              <span>🎨 Pages · Windows GPU</span>
              <div className="lp-lane__bar">
                <i className="lp-fill lp-fill--slow" />
              </div>
            </div>
            <div className="lp-lane">
              <span>⚙️ Backend · templates + coding AI</span>
              <div className="lp-lane__bar">
                <i className="lp-fill lp-fill--fast" />
              </div>
            </div>
            <p className="lp-muted">The build takes as long as the slower lane, not both added up.</p>
          </div>
        )}
        {phase === "checking" && (
          <ul className="lp-ticks">
            {CHECKS.map((c, i) => (
              <li key={c.id} style={{ animationDelay: `${i * 0.32}s` }}>
                ✓ {c.label} <span className="lp-muted">· {c.result}</span>
              </li>
            ))}
          </ul>
        )}
        {phase === "done" && <MiniApp />}
      </div>
      <button type="button" className="lp-btn lp-btn--sunny lp-machine__go" onClick={start} disabled={running}>
        {running ? "Andar is working…" : phase === "done" ? "↺ Feed it again" : "▶ Feed it to Andar"}
      </button>
    </div>
  );
}

function Region({ id, on, active, onPick, className = "", children }) {
  return (
    <button
      type="button"
      className={`xr ${className}${on ? " xr--on" : ""}${active === id ? " xr--active" : ""}`}
      onMouseEnter={() => on && onPick(id)}
      onFocus={() => onPick(id)}
      onClick={() => onPick(id)}
    >
      {children}
      {on && <span className="xr-tag">{XRAY[id].label}</span>}
    </button>
  );
}

function XRaySection({ say }) {
  const [on, setOn] = useState(true);
  const [active, setActive] = useState(null);
  const pick = (id) => {
    if (id === active) return;
    setActive(id);
    say(XRAY[id].say, "think");
  };
  const props = { on, active, onPick: pick };
  const lines = active ? XRAY[active].plan : [];
  return (
    <div className="lp-split">
      <div className={`lp-xray${on ? " lp-xray--on" : ""}`}>
        <div className="lp-xray__top">
          <span className="lp-chip">screenshot.png</span>
          <button type="button" className={`lp-switch${on ? " lp-switch--on" : ""}`} onClick={() => setOn(!on)} aria-pressed={on}>
            <i /> X-ray vision {on ? "on" : "off"}
          </button>
        </div>
        <Region id="title" className="xr-title" {...props}>
          Staff Directory
        </Region>
        <div className="xr-row">
          <Region id="search" className="xr-search" {...props}>
            🔍 Search staff…
          </Region>
          <Region id="add" className="xr-add" {...props}>
            + Add person
          </Region>
        </div>
        <Region id="columns" className="xr-head" {...props}>
          <span>Name</span>
          <span>Role</span>
          <span>Salary</span>
        </Region>
        {START_ROWS.slice(0, 2).map((r, i) => (
          <div key={r.id} className="xr-line">
            <span>{r.name}</span>
            <span>{r.role}</span>
            <span>{rupees(r.salary)}</span>
            {i === 0 ? (
              <Region id="rowActions" className="xr-actions" {...props}>
                Edit · Delete
              </Region>
            ) : (
              <span className="xr-actions-plain">Edit · Delete</span>
            )}
          </div>
        ))}
        <Region id="raise" className="xr-raise" {...props}>
          💸 Give 10% raise
        </Region>
      </div>
      <div className="lp-plan">
        <div className="lp-plan__head">app-spec.json · what I understood</div>
        <pre>
          {PLAN_LINES.map((l, i) => (
            <span key={i} className={lines.includes(i) ? "lp-plan__hit" : undefined}>
              {l}
              {"\n"}
            </span>
          ))}
        </pre>
        <p className="lp-muted">Point at the screenshot: the matching part of my plan lights up.</p>
      </div>
    </div>
  );
}

function Metro({ say, busy }) {
  const { later, clear } = useTimers();
  const [done, setDone] = useState([]);
  const [running, setRunning] = useState([]);
  const [picked, setPicked] = useState(null);
  const run = () => {
    clear();
    busy.current = true;
    setPicked(null);
    for (const [ms, d, r] of RUN) {
      later(ms, () => {
        setDone(d);
        setRunning(r);
        if (r.length === 2) say("Now I split in two! The Windows GPU draws the pages while the backend is written, at the same time.", "wow");
        else if (r[0] === "pages") say("Backend done first! The GPU is still painting the pages...", "think");
        else if (!r.length) say(STATIONS.at(-1).say, "proud");
        else say(STATIONS.find((s) => s.id === r[0]).say, "talk");
      });
    }
    later(RUN.at(-1)[0] + 100, () => (busy.current = false));
  };
  const station = (s) => {
    const state = running.includes(s.id) ? "running" : done.includes(s.id) ? "done" : "idle";
    return (
      <button
        key={s.id}
        type="button"
        className={`lp-stn lp-stn--${state}${picked === s.id ? " lp-stn--picked" : ""}`}
        onClick={() => {
          setPicked(s.id);
          say(s.say, "talk");
        }}
      >
        <span className="lp-stn__dot">{state === "running" ? "🚃" : state === "done" ? "✓" : STATIONS.indexOf(s) + 1}</span>
        <strong>{s.title}</strong>
        <small>{s.where}</small>
      </button>
    );
  };
  return (
    <>
      <div className="lp-track">
        {STATIONS.slice(0, 3).map(station)}
        <div className="lp-fork">
          {station(STATIONS[3])}
          <span className="lp-fork__label">at the same time</span>
          {station(STATIONS[4])}
        </div>
        {STATIONS.slice(5).map(station)}
      </div>
      <div className="lp-metro__foot">
        <button type="button" className="lp-btn lp-btn--sunny" onClick={run}>
          ▶ Run a build
        </button>
        <span className="lp-stat">
          Pages lane <b>84 s</b>
        </span>
        <span className="lp-stat">
          Backend lane <b>52 s</b>
        </span>
        <span className="lp-stat lp-stat--big">
          Built in <b>149 s</b>
        </span>
        <span className="lp-muted">a real build · click any station</span>
      </div>
    </>
  );
}

const NODES = {
  you: { x: 15, y: 150, title: "You", sub: "any browser", fill: "#ffffff" },
  vercel: { x: 195, y: 150, title: "Vercel", sub: "the website", fill: "#ffffff" },
  render: { x: 375, y: 150, title: "Render", sub: "reads, plans, backend", fill: "#4cc9f0" },
  atlas: { x: 375, y: 300, title: "MongoDB Atlas", sub: "jobs + files", fill: "#3ddc97" },
  laptop: { x: 605, y: 300, title: "Windows laptop", sub: "GPU + Docker", fill: "#ffd166" },
  gemini: { x: 605, y: 20, title: "Gemini", sub: "cloud AI", fill: "#b9a7ff" },
};
const PATHS = {
  web: "M165 185 H195",
  api: "M345 185 H375",
  db: "M450 220 V300",
  laptop: "M525 335 H605",
  cloud: "M525 172 C 575 172, 570 55, 605 55",
};

function CloudMap({ say }) {
  const [awake, setAwake] = useState(true);
  const toggle = () => {
    setAwake(!awake);
    say(
      awake
        ? "Laptop asleep? No problem: Gemini in the cloud draws the pages. Only the app checks wait until the laptop wakes up."
        : "Laptop awake! The GPU draws the pages again, and Docker checks the apps. Free and fast.",
      awake ? "worried" : "proud"
    );
  };
  const packet = (d, dur, color) => (
    <circle r="7" fill={color} stroke="#1f2547" strokeWidth="2.5">
      <animateMotion dur={dur} repeatCount="indefinite" path={d} />
    </circle>
  );
  return (
    <div className="lp-map">
      <svg viewBox="0 0 780 400" role="img" aria-label="How AndarKaCode runs: your browser, Vercel, Render, MongoDB Atlas, a Windows laptop with a GPU, and Gemini">
        {Object.entries(PATHS).map(([k, d]) => (
          <path key={k} d={d} className={`lp-wire${(k === "laptop" && !awake) || (k === "cloud" && awake) ? " lp-wire--dim" : ""}${k === "cloud" && !awake ? " lp-wire--hot" : ""}`} />
        ))}
        {packet(PATHS.web, "1.4s", "#ff6b9a")}
        {packet(PATHS.api, "1.4s", "#ff6b9a")}
        {packet(PATHS.db, "1.8s", "#ffd166")}
        {awake ? packet(PATHS.laptop, "1.6s", "#4cc9f0") : packet(PATHS.cloud, "1.3s", "#b9a7ff")}
        {Object.entries(NODES).map(([k, n]) => {
          const asleep = k === "laptop" && !awake;
          return (
            <g key={k} className={`lp-node${asleep ? " lp-node--sleep" : ""}${k === "gemini" && !awake ? " lp-node--hot" : ""}`}>
              <rect x={n.x + 5} y={n.y + 5} width="150" height="70" rx="14" fill="#1f2547" />
              <rect x={n.x} y={n.y} width="150" height="70" rx="14" fill={asleep ? "#c9d2e8" : n.fill} stroke="#1f2547" strokeWidth="3" />
              <text x={n.x + 75} y={n.y + 31} textAnchor="middle" className="lp-node__title">
                {asleep ? "💤 " : ""}
                {n.title}
              </text>
              <text x={n.x + 75} y={n.y + 52} textAnchor="middle" className="lp-node__sub">
                {asleep ? "asleep: checks wait" : n.sub}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="lp-map__side">
        <button type="button" className="lp-btn lp-btn--lilac" onClick={toggle}>
          {awake ? "😴 Put the laptop to sleep" : "⏰ Wake the laptop up"}
        </button>
        <span className="lp-stat lp-stat--big">
          Hosting <b>₹0 / month</b>
        </span>
        <span className="lp-stat">
          Pages drawn by <b>{awake ? "the laptop's GPU" : "Gemini (cloud)"}</b>
        </span>
        <span className="lp-stat">
          Kept awake by <b>a ping every 10 min</b>
        </span>
      </div>
    </div>
  );
}

function Checks({ say, busy }) {
  const { later, clear } = useTimers();
  const stage = useRef(null);
  const targets = useRef({});
  const [step, setStep] = useState(-1);
  const [finger, setFinger] = useState(null);
  const STEP_MS = 1150;
  const run = () => {
    clear();
    busy.current = true;
    setStep(-1);
    say("Sandbox ready. Fresh database, no real data. Pressing...", "think");
    CHECKS.forEach((c, i) =>
      later(800 + i * STEP_MS, () => {
        const t = targets.current[c.id]?.getBoundingClientRect();
        const box = stage.current?.getBoundingClientRect();
        if (t && box) setFinger({ x: t.left - box.left + t.width / 2, y: t.top - box.top + t.height / 2 });
        setStep(i);
        say(`${c.label}: ${c.result}!`, "talk");
      })
    );
    later(800 + CHECKS.length * STEP_MS, () => {
      setStep(CHECKS.length);
      setFinger(null);
      busy.current = false;
      say("Every result reached the database. All checks passed! Now the app is yours.", "proud");
    });
  };
  const target = (id) => (el) => {
    targets.current[id] = el;
  };
  const cls = (id) => `lp-target${CHECKS[step]?.id === id ? " lp-target--press" : ""}`;
  const passed = (i) => i < step || step === CHECKS.length;
  return (
    <div className="lp-split">
      <div className="lp-sandbox" ref={stage}>
        <div className="lp-sandbox__bar">🧪 sandbox · throwaway database</div>
        <div className="lp-sandbox__row">
          <span ref={target("search")} className={`${cls("search")} lp-fake-input`}>
            🔍 Search…
          </span>
          <span ref={target("add")} className={`${cls("add")} lp-fake-btn lp-fake-btn--mint`}>
            + Add person
          </span>
        </div>
        <div className="lp-sandbox__line">
          <span>Aarav Patel</span>
          <span ref={target("edit")} className={`${cls("edit")} lp-fake-btn`}>
            Edit
          </span>
          <span ref={target("delete")} className={`${cls("delete")} lp-fake-btn lp-fake-btn--pink`}>
            Delete
          </span>
        </div>
        <span ref={target("raise")} className={`${cls("raise")} lp-fake-btn lp-fake-btn--sunny`}>
          💸 Give 10% raise
        </span>
        {finger && (
          <span className="lp-finger" style={{ left: finger.x, top: finger.y }} aria-hidden="true">
            👆
          </span>
        )}
      </div>
      <div className="lp-report">
        <div className="lp-plan__head">verify-report.md</div>
        <ul>
          {CHECKS.map((c, i) => (
            <li key={c.id} className={passed(i) ? "is-pass" : i === step ? "is-now" : ""}>
              <span>{passed(i) ? "✓" : i === step ? "…" : "○"}</span> {c.label}
              {passed(i) && <small> · {c.result}</small>}
            </li>
          ))}
        </ul>
        {step === CHECKS.length && <p className="lp-pass">ALL CHECKS PASSED</p>}
        <button type="button" className="lp-btn lp-btn--sunny" onClick={run}>
          ▶ Run the checks
        </button>
      </div>
    </div>
  );
}

function Download({ say }) {
  const [open, setOpen] = useState(FILES[0]);
  const choose = (f) => {
    setOpen(f);
    say(f.say, "happy");
  };
  const group = (prefix) => FILES.filter((f) => (prefix ? f.path.startsWith(prefix) : !f.path.includes("/")));
  const fileButton = (f) => (
    <li key={f.path}>
      <button type="button" className={open.path === f.path ? "is-open" : ""} onClick={() => choose(f)}>
        {f.path.endsWith("tests") ? "📁" : "📄"} {f.path.split("/").pop()}
      </button>
    </li>
  );
  return (
    <div className="lp-split">
      <div className="lp-tree">
        <div className="lp-plan__head">📦 staff-directory-v1.zip</div>
        <p className="lp-tree__dir">📁 frontend/</p>
        <ul>{group("frontend/").map(fileButton)}</ul>
        <p className="lp-tree__dir">📁 backend/</p>
        <ul>{group("backend/").map(fileButton)}</ul>
        <ul>{group(null).map(fileButton)}</ul>
      </div>
      <div className="lp-peek">
        <div className="lp-plan__head">{open.path}</div>
        <pre>{open.peek}</pre>
        <p>{open.say}</p>
      </div>
    </div>
  );
}

function Powers({ say }) {
  const [flipped, setFlipped] = useState({});
  return (
    <div className="lp-powers">
      {POWERS.map((p) => (
        <button
          key={p.title}
          type="button"
          className={`lp-card${flipped[p.title] ? " lp-card--flip" : ""}`}
          onClick={() => {
            if (!flipped[p.title]) say(p.back, "happy");
            setFlipped((f) => ({ ...f, [p.title]: !f[p.title] }));
          }}
          aria-pressed={Boolean(flipped[p.title])}
        >
          <span className="lp-card__inner">
            <span className="lp-card__front">
              <span className="lp-card__icon">{p.icon}</span>
              <strong>{p.title}</strong>
              <small>tap to flip</small>
            </span>
            <span className="lp-card__back">{p.back}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function Ask({ say }) {
  const [asked, setAsked] = useState(null);
  return (
    <div className="lp-ask">
      <div className="lp-ask__chips">
        {QUESTIONS.map((x) => (
          <button
            key={x.q}
            type="button"
            className={`lp-q${asked === x ? " lp-q--on" : ""}`}
            onClick={() => {
              setAsked(x);
              say(x.a, "happy");
            }}
          >
            {x.q}
          </button>
        ))}
      </div>
      {asked && (
        <div className="lp-answer" key={asked.q}>
          <strong>{asked.q}</strong>
          <p>{asked.a}</p>
        </div>
      )}
    </div>
  );
}

const Mascot = () => (
  <svg className="lp-mascot" viewBox="-20 -18 40 36" aria-hidden="true">
    <rect x="-17" y="-15" width="34" height="30" rx="12" />
    <circle cx="-6" cy="-2" r="2.6" />
    <circle cx="6" cy="-2" r="2.6" />
    <path d="M-5 6 Q0 9 5 6" />
  </svg>
);

function Section({ id, kicker, title, sub, color, children }) {
  return (
    <section id={id} className="lp-section" data-robot>
      <header className="lp-section__head">
        <span className={`lp-kicker lp-kicker--${color}`}>{kicker}</span>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </header>
      {children}
    </section>
  );
}

const NAV = [
  ["xray", "Read"],
  ["metro", "Build"],
  ["map", "Cloud"],
  ["checks", "Test"],
  ["download", "Download"],
  ["ask", "Ask"],
];

export function LandingPage({ onOpenStudio, onNewProject }) {
  const [speech, setSpeech] = useState({ text: HELLO, mood: "happy", id: 0 });
  const [talking, setTalking] = useState(true);
  const [voice, setVoice] = useState(false);
  const [heroSeen, setHeroSeen] = useState(true);
  const [docked, setDocked] = useState(true);
  const voiceOn = useRef(false);
  const busy = useRef(false); // a demo is talking: sections coming into view wait
  const lastSection = useRef(null);
  const pokes = useRef(0);
  const hero = useRef(null);

  const say = useCallback((text, mood = "talk") => {
    setSpeech((s) => ({ text, mood, id: s.id + 1 }));
    setTalking(true);
    if (voiceOn.current) speak(text);
  }, []);
  const stopTalking = useCallback(() => setTalking(false), []);

  const toggleVoice = () => {
    voiceOn.current = !voiceOn.current;
    setVoice(voiceOn.current);
    if (voiceOn.current) speak(speech.text);
    else window.speechSynthesis?.cancel();
  };
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const poke = () => {
    const n = pokes.current++ % POKES.length;
    say(POKES[n], n === POKES.length - 1 ? "wow" : "happy");
  };

  // The hero leaving the screen brings in the docked robot; a section reaching the middle of the screen
  // makes Andar talk about it, once, unless a demo is talking.
  useEffect(() => {
    const heroWatch = new IntersectionObserver(([e]) => setHeroSeen(e.isIntersecting), { threshold: 0.2 });
    if (hero.current) heroWatch.observe(hero.current);
    const sectionWatch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || busy.current || lastSection.current === e.target.id) continue;
          const s = SECTIONS.find((x) => x.id === e.target.id);
          if (!s) continue;
          lastSection.current = s.id;
          say(s.say, s.mood);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    document.querySelectorAll("[data-robot]").forEach((el) => sectionWatch.observe(el));
    return () => {
      heroWatch.disconnect();
      sectionWatch.disconnect();
    };
  }, [say]);

  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const nextStop = () => {
    const i = SECTIONS.findIndex((s) => s.id === lastSection.current);
    goTo(i === SECTIONS.length - 1 ? "start" : SECTIONS[i + 1].id);
  };

  const controls = (
    <div className="bot-controls">
      <button type="button" className="lp-btn lp-btn--small" onClick={nextStop}>
        Next stop ▶
      </button>
      <button type="button" className={`lp-btn lp-btn--small${voice ? " lp-btn--mint" : ""}`} onClick={toggleVoice} aria-pressed={voice}>
        {voice ? "🔊 Voice on" : "🔈 Voice off"}
      </button>
    </div>
  );

  return (
    <div className="lp">
      <header className="lp-top">
        <button type="button" className="lp-brand" onClick={() => goTo("top")}>
          <Mascot />
          <span>AndarKaCode</span>
          <small lang="hi">अंदर का कोड</small>
        </button>
        <nav className="lp-nav" aria-label="Sections">
          {NAV.map(([id, name]) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault();
                goTo(id);
              }}
            >
              {name}
            </a>
          ))}
        </nav>
        <button type="button" className="lp-btn lp-btn--ink" onClick={onOpenStudio}>
          Open Studio →
        </button>
      </header>

      <section className="lp-hero" id="top" ref={hero}>
        <div className="lp-hero__copy">
          <span className="lp-kicker lp-kicker--pink">Screenshot → working app</span>
          <h1>
            Show me a screenshot.
            <br />
            <mark>I'll build the app.</mark>
          </h1>
          <p className="lp-lead">Pages, backend, database and tests, from one picture of an app. Every button is pressed and checked before you download it.</p>
          <div className="lp-hero__ctas">
            <button type="button" className="lp-btn lp-btn--sunny lp-btn--big" onClick={onNewProject}>
              + Start building
            </button>
            <button type="button" className="lp-btn lp-btn--big" onClick={() => goTo("xray")}>
              Take Andar's tour ↓
            </button>
          </div>
          <div className="lp-guide">
            <Robot mood={talking ? "talk" : speech.mood} talking={talking} wave={speech.id === 0} size={150} onClick={poke} />
            <div className="lp-guide__talk">
              {heroSeen && <Bubble key={speech.id} text={speech.text} onDone={stopTalking} />}
              {controls}
            </div>
          </div>
        </div>
        <FeedDemo say={say} busy={busy} />
      </section>

      <Section id="xray" kicker="Station 2 · Read" color="sky" title="X-ray vision" sub="A vision AI reads your screenshot. Then plain rules turn it into a plan, and every line of the plan points at evidence in the picture.">
        <XRaySection say={say} />
      </Section>

      <Section id="metro" kicker="The pipeline" color="sunny" title="Nine stations, two lanes" sub="Pages and backend are built at the same time, on two different computers. Then they're wired together and tested.">
        <Metro say={say} busy={busy} />
      </Section>

      <Section id="map" kicker="Where Andar lives" color="mint" title="Free cloud + one GPU laptop" sub="The website, the brain and the database run on free plans. A Windows laptop's GPU draws the pages and Docker tests the apps.">
        <CloudMap say={say} />
      </Section>

      <Section id="checks" kicker="Station 8 · Check" color="pink" title="Every button, pressed" sub="The whole app runs in a sandbox with a throwaway database. A button only passes when its result really reaches the database.">
        <Checks say={say} busy={busy} />
      </Section>

      <Section id="download" kicker="Station 9 · Ready" color="lilac" title="A real project you own" sub="Download a zip: your pages, an Express + MongoDB backend, its tests, a README with the evidence, and Andar's report.">
        <Download say={say} />
      </Section>

      <Section id="powers" kicker="And more" color="sky" title="Andar's other powers">
        <Powers say={say} />
      </Section>

      <Section id="ask" kicker="Questions" color="sunny" title="Ask Andar">
        <Ask say={say} />
      </Section>

      <section className="lp-final" id="start">
        <Robot mood="proud" wave size={170} onClick={poke} />
        <div>
          <h2>Your screenshot is waiting.</h2>
          <p>Drop it in, watch the metro line, and download an app that has already passed its tests.</p>
          <div className="lp-hero__ctas">
            <button type="button" className="lp-btn lp-btn--sunny lp-btn--big" onClick={onNewProject}>
              + Start building
            </button>
            <button type="button" className="lp-btn lp-btn--big" onClick={onOpenStudio}>
              Open Studio →
            </button>
          </div>
        </div>
      </section>

      <footer className="lp-foot">
        <Mascot />
        <span>AndarKaCode · अंदर का कोड · the code inside your screenshot</span>
      </footer>

      {!heroSeen && (
        <aside className={`lp-dock${docked ? "" : " lp-dock--small"}`} aria-label="Andar, your guide">
          {docked && (
            <div className="lp-dock__talk">
              <Bubble key={speech.id} text={speech.text} onDone={stopTalking} side="right" />
              {controls}
            </div>
          )}
          <Robot mood={docked && talking ? "talk" : speech.mood} talking={docked && talking} size={docked ? 104 : 64} onClick={docked ? poke : () => setDocked(true)} />
          {docked && (
            <button type="button" className="lp-dock__hide" onClick={() => setDocked(false)} aria-label="Make Andar small">
              –
            </button>
          )}
        </aside>
      )}
    </div>
  );
}
