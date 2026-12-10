// The robot's name: Krish, Trish or Balitboy, picked at random when a page opens and again each time
// someone interacts with it (never the same name twice in a row). The lines are written with "Andar";
// named() puts the current name in when they are shown ("AndarKaCode", the product, is never touched).
import { useCallback, useState } from "react";
import { DEMO } from "./demo-mode.js";

export const NAMES = ["Krish", "Trish", "Balitboy"];

/** A name other than `current`, at random. */
export function pickName(current = null, random = Math.random) {
  const others = NAMES.filter((n) => n !== current);
  return others[Math.floor(random() * others.length)];
}

/** The line with the robot's current name in place of "Andar". */
export const named = (text, name) => text.replace(/\bAndar\b/g, name);

/** [name, rename]: a random name now, and a new one at each rename(). Outside demo mode it is always Andar. */
export function useBotName() {
  const [name, setName] = useState(() => (DEMO ? pickName() : "Andar"));
  const rename = useCallback(() => DEMO && setName((n) => pickName(n)), []);
  return [name, rename];
}
