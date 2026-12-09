// The robot's name: one of three, a different one at each interaction, and never inside "AndarKaCode".
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NAMES, named, pickName } from "../src/bot-name.js";

describe("the robot's name", () => {
  it("is Krish, Trish or Balitboy, and every one can come up", () => {
    assert.deepEqual(NAMES, ["Krish", "Trish", "Balitboy"]);
    assert.deepEqual([0, 0.5, 0.99].map((r) => pickName(null, () => r)), ["Krish", "Trish", "Balitboy"]);
  });

  it("changes at every pick: never the same name twice in a row", () => {
    let name = pickName();
    for (let i = 0; i < 50; i++) {
      const next = pickName(name);
      assert.ok(NAMES.includes(next));
      assert.notEqual(next, name);
      name = next;
    }
  });

  it("goes in place of Andar, but the product AndarKaCode stays", () => {
    assert.equal(named("Hi! I'm Andar, the robot inside AndarKaCode.", "Trish"), "Hi! I'm Trish, the robot inside AndarKaCode.");
    assert.equal(named("Take Andar's tour", "Krish"), "Take Krish's tour");
  });
});
