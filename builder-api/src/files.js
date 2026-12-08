// Step A1 (STORAGE=mongo): a server whose disk is wiped (Render's free plan, on every sleep and deploy) keeps
// each project's folder under runs/ in MongoDB too. keepFiles packs it (screenshots, pages, app; never
// node_modules) whenever the project's state changes; restoreFiles unpacks it when the folder is gone.
// With STORAGE=local both do nothing: the disk keeps the files.
import { existsSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { gunzip, gzip } from "node:zlib";
import { log } from "./log.js";
import { ProjectFiles } from "./models/kept.js";
import { RUNS_DIR } from "./storage.js";
import { tarOf, untarTo } from "./verify/tar.js";

const ON = process.env.STORAGE === "mongo";
const MAX_BYTES = 15 * 1024 * 1024; // one MongoDB document holds at most 16 MB
const zip = promisify(gzip);
const unzip = promisify(gunzip);
const restoring = new Map(); // project id -> the unpacking under way (two requests at once wait for one)

export async function keepFiles(projectId) {
  if (!ON) return;
  const dir = path.join(RUNS_DIR, String(projectId));
  if (!existsSync(dir)) return;
  const tar = await zip(await tarOf(dir));
  if (tar.length > MAX_BYTES) return void log.error(`files too big to keep in MongoDB (${tar.length} bytes)`, { project: String(projectId) });
  await ProjectFiles.updateOne({ _id: projectId }, { $set: { tar, savedAt: new Date() } }, { upsert: true });
}

export function restoreFiles(projectId) {
  if (!ON) return Promise.resolve();
  const id = String(projectId);
  if (restoring.has(id)) return restoring.get(id); // first: the folder exists, half full, while it is unpacked
  const dir = path.join(RUNS_DIR, id);
  if (existsSync(dir)) return Promise.resolve();
  const work = (async () => {
    const kept = await ProjectFiles.findById(id);
    if (kept) await untarTo(await unzip(kept.tar), dir);
  })().finally(() => restoring.delete(id));
  restoring.set(id, work);
  return work;
}

export const forgetFiles = (projectId) => (ON ? ProjectFiles.deleteOne({ _id: projectId }) : Promise.resolve());
