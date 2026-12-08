import mongoose from "mongoose";

// Step A1 (STORAGE=mongo): what a server whose disk is wiped keeps in MongoDB instead.
// A blob (src/blobs.js): gzip content named by its SHA-256, stored once.
export const Blob = mongoose.model("Blob", new mongoose.Schema({ _id: String, data: { type: Buffer, required: true } }, { versionKey: false }), "blobs");

// A project's folder under runs/ (screenshots, pages, app; never node_modules) as a gzip tar (src/files.js).
export const ProjectFiles = mongoose.model(
  "ProjectFiles",
  new mongoose.Schema({ _id: mongoose.Schema.Types.ObjectId, tar: { type: Buffer, required: true }, savedAt: Date }, { versionKey: false }),
  "projectfiles"
);
