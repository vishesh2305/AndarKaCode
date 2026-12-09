// The "Andar's other powers" cards' icons, drawn in the page's neobrutalism: thick ink lines, flat colours
// from the palette, and a hard offset shadow (landing.css .lp-card__icon).
const INK = "#1f2547";
const SUNNY = "#ffd166";
const MINT = "#3ddc97";
const SKY = "#4cc9f0";
const PINK = "#ff6b9a";
const LILAC = "#b9a7ff";
const WHITE = "#ffffff";

const DRAWINGS = {
  key: (
    <>
      <path d="M34 27v7h4v-7M40 27v9h4v-9" fill={SUNNY} />
      <rect x="22" y="20.5" width="22" height="7" rx="2" fill={SUNNY} />
      <circle cx="15" cy="24" r="10" fill={SUNNY} />
      <circle cx="12.5" cy="24" r="3" fill={WHITE} />
    </>
  ),
  memory: (
    <>
      <path d="M24 8c-6-2-12 1-12 6-5 1-7 6-4 10-3 4 0 10 5 10 1 5 7 7 11 4z" fill={PINK} />
      <path d="M24 8c6-2 12 1 12 6 5 1 7 6 4 10 3 4 0 10-5 10-1 5-7 7-11 4z" fill={PINK} />
      <path d="M24 8v30M15 19c3 0 5 2 4 5M33 19c-3 0-5 2-4 5M13 29c3 1 6 0 7-2M35 29c-3 1-6 0-7-2" fill="none" />
    </>
  ),
  fix: (
    <path
      transform="translate(3 3) scale(1.75)"
      strokeWidth="1.7"
      d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
      fill={LILAC}
    />
  ),
  brief: (
    <>
      <rect x="8" y="5" width="26" height="34" rx="3" fill={WHITE} />
      <path d="M14 13h14M14 19h14M14 25h8" fill="none" />
      <path d="M25 37l12-12 5 5-12 12z" fill={SUNNY} />
      <path d="M37 25l3-3 5 5-3 3z" fill={PINK} />
      <path d="M25 37l-2 7 7-2z" fill={WHITE} />
    </>
  ),
  guard: (
    <>
      <path d="M24 5l15 5v12c0 10-7 17-15 21-8-4-15-11-15-21V10z" fill={MINT} />
      <path d="M17 24l5 5 9-11" fill="none" />
    </>
  ),
  retry: (
    <>
      <path d="M38 24a14 14 0 1 1-7-12.12" fill="none" />
      <path d="M33.25 7.98l2.95 6.9-7.45.9z" fill={INK} />
      <rect x="18" y="18" width="12" height="12" rx="2" fill={SKY} />
    </>
  ),
};

/** One power's drawing by name (POWERS[].icon in landing.js). */
export function PowerIcon({ name }) {
  return (
    <svg viewBox="0 0 48 48" width="64" height="64" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {DRAWINGS[name]}
    </svg>
  );
}
