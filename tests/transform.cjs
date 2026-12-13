const { test } = require("node:test");
const assert = require("node:assert/strict");

test("transformation tiles reproduce all original answers with distinct distractors", () => {
  const app = global.window = { extraModes: [] };
  require("../corrections.js");
  require("../transform-bank.js");
  const questions = app.extraModes.find(mode => mode.id === "transform").questions;
  assert.equal(questions.length, 14);
  assert.deepEqual(Object.keys(app.transformBank).sort(), questions.map(q => q.prompt).sort());
  for (const q of questions) {
    const { parts, traps } = app.transformBank[q.prompt];
    assert.equal(parts.join(" ") + (q.context.includes("question") ? "?" : "."), q.answer);
    assert.ok(traps.length >= 3 && traps.length <= 4, q.prompt);
    const tiles = [...parts, ...traps];
    for (const tile of tiles) assert.match(tile, /^[A-Za-z]+(?: [A-Za-z]+)*$/);
    const unique = new Set(tiles.map(tile => tile.toLowerCase().trim().replace(/\s+/g, " ")));
    assert.equal(unique.size, tiles.length, q.prompt);
  }
});
