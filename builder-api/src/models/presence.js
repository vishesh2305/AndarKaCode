import mongoose from "mongoose";

// Step C: "I'm alive" from each queue service (ui-worker, verifier), one row per process, written every
// 30 s. The api can't reach the laptop, but it reads these to show the Windows GPU light. Rows of services
// that stopped go after a day.
const presenceSchema = new mongoose.Schema(
  {
    _id: String, // the worker's name: host:pid:random
    role: { type: String, enum: ["ui-worker", "verifier"], required: true },
    seenAt: { type: Date, required: true, expires: 86_400 },
    ollamaUp: Boolean, // the ui-worker's local models answered at its last word
  },
  { versionKey: false }
);
presenceSchema.index({ role: 1, seenAt: -1 });

export const Presence = mongoose.model("Presence", presenceSchema, "presence");
