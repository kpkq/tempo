// Run with node tests/cases.cjs from the project root.
const assert = require("node:assert/strict");
global.window = global;
for (const file of ["practice", "theory", "comparisons", "present", "past", "future", "integration"]) {
  require("../" + file + ".js");
}
const cases = { ...presentCases, ...pastCases, ...futureCases };
const names = lessons.map(l => l.name);
assert.deepEqual(Object.keys(cases).sort(), names.slice().sort());
const sentences = new Set(lessons.map(l => l.drill.sentence));
for (const [skill, rows] of Object.entries(cases)) {
  assert.ok(rows.length >= 10, skill);
  const lesson = lessons.find(l => l.name === skill);
  window.renderPractice = (_, mode) => {
    const own = mode.questions.filter(q => q.skill === skill);
    assert.equal(own.length, rows.length, skill);
    for (const q of own) {
      // Some original examples cover uses outside the lesson.
      assert.ok(q.use === null || (Number.isInteger(q.use) && lesson.uses[q.use]), q.sentence);
    }
  };
  startDrill(null, "#drill/" + encodeURIComponent(skill) + "/combine");
  for (const row of rows) {
    const [sentence, clue, form, rival, other] = row;
    assert.equal(row.length, 7, sentence);
    assert.ok(row.every(s => typeof s === "string" && s.trim()), sentence);
    assert.ok(!sentences.has(sentence), sentence);
    sentences.add(sentence);
    const parts = sentence.split(/___ \([^)]+\)/);
    assert.equal(parts.length, 2, sentence);
    assert.ok(parts.some(s => s.includes(clue)), sentence);
    assert.ok(names.includes(rival) && rival !== skill, sentence);
    assert.notEqual(form, other, sentence);
    assert.equal(form, form.trim().toLowerCase(), sentence);
  }
}
for (let mask = 1; mask < 2 ** modes.length; mask++) {
  const selected = modes.filter((_, i) => mask & (1 << i));
  const set = practiceSet(selected);
  const seen = new Set();
  for (const mode of set) {
    assert.equal(mode.questions.length, roundCount(selected));
    if (mode.id === "battle") {
      const pairs = new Set(mode.questions.map(q=>q.options.slice(0,2).sort().join("|")));
      assert.equal(pairs.size,mode.questions.length/2);
    }
    for (const q of mode.questions) {
      if (q.options) assert.equal(new Set(q.options).size,4);
      assert.ok(!seen.has(q.sentence), q.sentence);
      seen.add(q.sentence);
      if (q.options && q.answer === undefined) {
        assert.ok(q.options.includes(q.skill));
        if (q.form) assert.equal(q.forms[q.options.indexOf(q.skill)], q.form);
      }
    }
  }
}
console.log("Passed", sentences.size - lessons.length, "cases and all mode combinations");
