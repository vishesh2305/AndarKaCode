// Demo mode: the presentation extras (the #/demo checklist, the robot's random names). On in development
// (npm run dev, the e2e tests) and wherever the build sets VITE_DEMO=on; off in a production build, and
// VITE_DEMO=off turns it off in development too.
export const demoOn = (env = {}) => env.VITE_DEMO === "on" || (Boolean(env.DEV) && env.VITE_DEMO !== "off");

export const DEMO = demoOn(import.meta.env);
