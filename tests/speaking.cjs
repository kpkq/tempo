const { test } = require("node:test");
const assert = require("node:assert/strict");
const app = global.window = { extraModes: [] };
require("../theory.js");
require("../speaking.js");
require("../alternatives-speaking.js");

test("Situation offers four complete replies and the retired mode is absent", () => {
  const names = new Set(app.lessons.map(l => l.name));
  assert.ok(!app.extraModes.some(m=>m.id==="same"));
  const mode = app.extraModes.find(m => m.id === "situation");
  assert.equal(mode.questions.length, 12);
  for (const q of mode.questions) {
    assert.ok(q.verb && !q.prompt.includes("___"), q.prompt);
    assert.equal(q.options.length, 4);
    assert.equal(q.optionTenses[q.answer], q.skill);
    const tenses = q.options.map(option => q.optionTenses[option]);
    assert.ok(tenses.every(t => names.has(t)));
    assert.equal(new Set(tenses).size, 4);
    assert.ok(q.options.every(o => o.includes(" ") && /[.!?]$/.test(o)));
  }
});
