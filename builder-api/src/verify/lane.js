// Step 33c: how the orchestrator runs a generated app. VERIFY_LANE=inline (the default): here, in a box
// (box.js). VERIFY_LANE=queue: through the box queue, run by the verifier service (ROLE=verifier), the one
// service that may start sandboxes. Either way the answer is the same: verify -> the report, press -> null
// or the problem.
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pressOnce } from "../custom/tester.js";
import { submitBoxJob, waitBoxJob } from "../box-queue.js";
import { verifyApp } from "./index.js";
import { tarOf, untarTo } from "./tar.js";

const RUN = { verify: verifyApp, press: pressOnce };
const queued = () => process.env.VERIFY_LANE === "queue";

// Step A4: a job carries the app's files (as a tar, without node_modules), not a path: the verifier may be on
// another machine (the laptop, with the server on Render) with no disk in common.
async function viaQueue(kind, { priority = 0, appDir, ...input }) {
  if (kind === "press") {
    // Like pressOnce: the code tried last stays in this app (orchestrator.js keeps it, or removes it if it failed).
    const file = path.join(appDir, "backend", "custom", `${input.op.name}.js`);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, input.code);
  }
  const files = (await tarOf(appDir)).toString("base64");
  return waitBoxJob(await submitBoxJob({ kind, input: { ...input, files }, priority }));
}

export const lane = {
  /** { spec, appDir, customWritten, mongoUri, testsMongoUri, priority? } -> the Verifier's report */
  verify: ({ priority, ...input }) => (queued() ? viaQueue("verify", { priority, ...input }) : verifyApp(input)),
  /** { spec, op, appDir, mongoUri, code, priority? } -> null when the button answers, else the problem */
  press: ({ priority, ...input }) => (queued() ? viaQueue("press", { priority, ...input }) : pressOnce(input)),
};

/** The verifier service runs a claimed job with this. */
export async function runBoxJob({ kind, input }) {
  if (!RUN[kind]) throw new Error(`Unknown kind of box job "${kind}"`);
  if (!input.files) return RUN[kind](input); // queued before Step A4: the app's folder is on this disk
  const { files, ...rest } = input;
  const appDir = await mkdtemp(path.join(os.tmpdir(), `box-${kind}-`));
  try {
    await untarTo(Buffer.from(files, "base64"), appDir);
    return await RUN[kind]({ ...rest, appDir });
  } finally {
    await rm(appDir, { recursive: true, force: true });
  }
}
