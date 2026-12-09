// Step D2: Andar in the Studio. Above the metro line it says what the build is doing right now (from
// studio-andar.js), out loud with Voice on; when the watched build becomes READY it celebrates with
// confetti. Hide puts it away (remembered in this browser).
import { useEffect, useMemo, useState } from "react";
import { andarLine } from "../studio-andar.js";
import { Bubble, Robot, speak } from "./Robot.jsx";

const remembered = (name, fallback) => {
  try {
    return localStorage.getItem(name) ?? fallback;
  } catch {
    return fallback;
  }
};
const remember = (name, value) => {
  try {
    localStorage.setItem(name, value);
  } catch {
    // private mode: only for this visit
  }
};

const COLORS = ["#ff6b9a", "#ffd166", "#4cc9f0", "#3ddc97", "#b9a7ff"];

/** A burst of paper confetti over the whole window for a few seconds, each time `burst` changes. */
export function Confetti({ burst }) {
  const [shown, setShown] = useState(null);
  useEffect(() => {
    if (!burst || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    setShown(burst);
    const timer = setTimeout(() => setShown(null), 4200);
    return () => clearTimeout(timer);
  }, [burst]);
  const pieces = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.9,
        duration: 2.2 + Math.random() * 1.6,
        spin: Math.random() * 720 - 360,
        drift: Math.random() * 160 - 80,
        color: COLORS[i % COLORS.length],
        round: i % 4 === 0,
      })),
    [shown]
  );
  if (!shown) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <i
          key={i}
          className={p.round ? "confetti-dot" : undefined}
          style={{ left: `${p.left}%`, background: p.color, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`, "--spin": `${p.spin}deg`, "--drift": `${p.drift}px` }}
        />
      ))}
    </div>
  );
}

export function StudioAndar({ project, status, celebrate }) {
  const said = andarLine(project, status);
  const [hidden, setHidden] = useState(() => remembered("andar-hidden", "no") === "yes");
  const [voice, setVoice] = useState(() => remembered("andar-voice", "off") === "on");
  const [talking, setTalking] = useState(true);
  const key = said?.key;
  const text = said?.text;

  // A new line only when the build moves on (key), not at every poll.
  useEffect(() => {
    if (!text) return;
    setTalking(true);
    if (voice && !hidden) speak(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  if (!said) return null;
  const toggleVoice = () => {
    const on = !voice;
    setVoice(on);
    remember("andar-voice", on ? "on" : "off");
    if (on) speak(said.text);
    else window.speechSynthesis?.cancel();
  };
  const toggleHidden = () => {
    remember("andar-hidden", hidden ? "no" : "yes");
    if (!hidden) window.speechSynthesis?.cancel();
    setHidden(!hidden);
  };

  if (hidden)
    return (
      <button type="button" className="andar-peek" onClick={toggleHidden}>
        <Robot mood="happy" size={40} />
        <span>Show Andar</span>
      </button>
    );

  const celebrating = Boolean(celebrate) && project.state === "READY";
  return (
    <section className={`andar-studio${celebrating ? " andar-studio--party" : ""}`} aria-label="Andar explains the build">
      <Robot mood={talking ? "talk" : said.mood} talking={talking} wave={celebrating} size={92} />
      <div className="andar-studio__talk">
        <Bubble key={key} text={said.text} onDone={() => setTalking(false)} />
        <div className="bot-controls">
          <button type="button" className={`andar-btn${voice ? " andar-btn--on" : ""}`} onClick={toggleVoice} aria-pressed={voice}>
            {voice ? "🔊 Voice on" : "🔈 Voice off"}
          </button>
          <button type="button" className="andar-btn" onClick={toggleHidden}>
            Hide Andar
          </button>
        </div>
      </div>
    </section>
  );
}
