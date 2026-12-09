// The landing page's guide: "Andar", a small robot that looks at the cursor, blinks, talks (its mouth
// moves while its words are typed) and changes face with its mood. Pure SVG + CSS (landing.css .bot-*).
import { useEffect, useRef, useState } from "react";
import "../robot.css";

export function Robot({ mood = "happy", talking = false, wave = false, size = 160, onClick, label = "Andar the robot" }) {
  const ref = useRef(null);
  const [look, setLook] = useState({ x: 0, y: 0 });

  // The eyes follow the cursor (at most 4 units), once per frame.
  useEffect(() => {
    let frame = 0;
    const move = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = ref.current?.getBoundingClientRect();
        if (!box) return;
        const dx = e.clientX - (box.left + box.width / 2);
        const dy = e.clientY - (box.top + box.height * 0.35);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 300) * 4;
        setLook({ x: (dx / d) * k, y: (dy / d) * k });
      });
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  const eyes = mood === "think" ? { x: 3, y: -3 } : look;
  const Wrapper = onClick ? "button" : "div";
  return (
    <Wrapper
      ref={ref}
      type={onClick ? "button" : undefined}
      className={`bot bot--${mood}${talking ? " bot--talking" : ""}${wave ? " bot--wave" : ""}`}
      style={{ width: size, height: size * 1.2 }}
      onClick={onClick}
      aria-label={onClick ? `${label}: click me` : undefined}
      aria-hidden={onClick ? undefined : true}
    >
      <svg viewBox="0 0 200 240" width="100%" height="100%" aria-hidden="true">
        <ellipse className="bot-shadow" cx="100" cy="232" rx="46" ry="6" />
        <g className="bot-float">
          <path className="bot-jet" d="M86 206 Q100 236 114 206 Z" />
          <line x1="100" y1="42" x2="100" y2="18" stroke="#1f2547" strokeWidth="5" strokeLinecap="round" />
          <circle className="bot-bulb" cx="100" cy="14" r="9" stroke="#1f2547" strokeWidth="4" />
          <rect x="28" y="70" width="16" height="30" rx="6" fill="#ffd166" stroke="#1f2547" strokeWidth="4" />
          <rect x="156" y="70" width="16" height="30" rx="6" fill="#ffd166" stroke="#1f2547" strokeWidth="4" />
          <rect x="40" y="40" width="120" height="92" rx="28" fill="#4cc9f0" stroke="#1f2547" strokeWidth="5" />
          <rect x="54" y="55" width="92" height="62" rx="18" fill="#1f2547" />
          <g transform={`translate(${eyes.x} ${eyes.y})`}>
            <g className="bot-eyes">
              {mood === "happy" || mood === "proud" ? (
                <>
                  <path d="M70 86 Q80 74 90 86" className="bot-line" />
                  <path d="M110 86 Q120 74 130 86" className="bot-line" />
                </>
              ) : mood === "worried" ? (
                <>
                  <ellipse cx="80" cy="85" rx="8" ry="9" className="bot-eye" />
                  <ellipse cx="120" cy="85" rx="8" ry="9" className="bot-eye" />
                  <path d="M70 70 L90 74 M130 70 L110 74" className="bot-line" />
                </>
              ) : (
                <>
                  <ellipse cx="80" cy="83" rx={mood === "wow" ? 11 : 8} ry={mood === "wow" ? 13 : 11} className="bot-eye" />
                  <ellipse cx="120" cy="83" rx={mood === "wow" ? 11 : 8} ry={mood === "wow" ? 13 : 11} className="bot-eye" />
                  <circle cx="83" cy="79" r="2.6" fill="#ffffff" />
                  <circle cx="123" cy="79" r="2.6" fill="#ffffff" />
                </>
              )}
            </g>
          </g>
          {talking ? (
            <ellipse className="bot-mouth-talk" cx="100" cy="104" rx="9" ry="5" />
          ) : mood === "wow" ? (
            <ellipse cx="100" cy="105" rx="5" ry="6" fill="none" stroke="#3ddc97" strokeWidth="3.5" />
          ) : mood === "worried" ? (
            <path d="M88 108 Q100 100 112 108" className="bot-line" />
          ) : mood === "think" ? (
            <path d="M90 105 L110 103" className="bot-line" />
          ) : (
            <path d="M86 101 Q100 113 114 101" className="bot-line" />
          )}
          <circle cx="64" cy="104" r="5" fill="#ff6b9a" opacity="0.8" />
          <circle cx="136" cy="104" r="5" fill="#ff6b9a" opacity="0.8" />
          <rect x="88" y="130" width="24" height="12" fill="#b9a7ff" stroke="#1f2547" strokeWidth="4" />
          <g className="bot-arm bot-arm--left">
            <rect x="30" y="146" width="30" height="14" rx="7" fill="#b9a7ff" stroke="#1f2547" strokeWidth="4" />
            <circle cx="28" cy="153" r="10" fill="#ffd166" stroke="#1f2547" strokeWidth="4" />
          </g>
          <g className="bot-arm bot-arm--right">
            <rect x="140" y="146" width="30" height="14" rx="7" fill="#b9a7ff" stroke="#1f2547" strokeWidth="4" />
            <circle cx="172" cy="153" r="10" fill="#ffd166" stroke="#1f2547" strokeWidth="4" />
          </g>
          <rect x="56" y="140" width="88" height="66" rx="20" fill="#ffd166" stroke="#1f2547" strokeWidth="5" />
          <rect x="72" y="154" width="56" height="30" rx="8" fill="#ffffff" stroke="#1f2547" strokeWidth="3.5" />
          <circle className="bot-led bot-led--1" cx="86" cy="169" r="5" />
          <circle className="bot-led bot-led--2" cx="100" cy="169" r="5" />
          <circle className="bot-led bot-led--3" cx="114" cy="169" r="5" />
          <path d="M80 194 H120" stroke="#1f2547" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      </svg>
    </Wrapper>
  );
}

/** Types `text` out, two characters every 22 ms; calls onDone at the end. Instant with reduced motion. */
export function useTyped(text, onDone) {
  const [shown, setShown] = useState("");
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !text) {
      setShown(text);
      done.current?.();
      return undefined;
    }
    let i = 0;
    setShown("");
    const timer = setInterval(() => {
      i += 2;
      setShown(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(timer);
        done.current?.();
      }
    }, 22);
    return () => clearInterval(timer);
  }, [text]);
  return shown;
}

// Out loud, with the browser's own voice: a little higher, like a small robot.
export function speak(text) {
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

/** Andar's speech bubble: the words typed out (read whole by screen readers). Remount it (key) for a new line. */
export function Bubble({ text, onDone, side = "left" }) {
  const shown = useTyped(text, onDone);
  return (
    <div className={`bot-bubble bot-bubble--${side}`}>
      <p className="bot-sr" aria-live="polite">
        {text}
      </p>
      <p aria-hidden="true">
        {shown}
        <span className="bot-caret" />
      </p>
    </div>
  );
}
