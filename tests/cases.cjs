// Run with node tests/cases.cjs from the project root.
const assert = require("node:assert/strict");
global.window = global;
require("../tools/banks.cjs").load(window);
require("../src/tenses/practice.js");
require("../src/tenses/integration.js");
const cases = { ...presentCases, ...pastCases, ...futureCases };
const names = lessons.map(l => l.name);
assert.deepEqual(Object.keys(cases).sort(), names.slice().sort());
const sentences = new Set(lessons.map(l => l.drill.sentence));
const verbCounts = new Map();
const situations = new Set();
for (const [skill, rows] of Object.entries(cases)) {
  assert.ok(rows.length >= 10, skill);
  const lesson = lessons.find(l => l.name === skill);
  window.renderPractice = (_, mode) => {
    const own = mode.questions.filter(q => q.skill === skill);
    assert.equal(own.length, rows.length, skill);
    for (const q of own) {
      const full = tenseChoices(q, mode);
      const row = rows.find(r => r[0] === q.sentence);
      assert.equal(new Set(full.options).size, 4, q.sentence);
      assert.equal(new Set(full.forms).size, 4, q.sentence);
      assert.equal(full.forms[full.options.indexOf(skill)], row[2]);
      assert.equal(full.forms[full.options.indexOf(row[3])], row[4]);
      for (const [i, name] of full.options.entries()) {
        assert.ok(names.includes(name), q.sentence);
        if (name !== skill) assert.ok(full.errors[full.forms[i]]?.length > 15, q.sentence);
      }
      if (/___ \((know|own|belong|have|love)\)/.test(q.sentence)) {
        const continuous = skill.replace(" Simple", "") + " Continuous";
        assert.match(full.forms[full.options.indexOf(continuous)], /ing$/, q.sentence);
      }
      assert.ok((Number.isInteger(q.rule) && lesson.rules[q.rule]), q.sentence);
    }
  };
  startDrill(null, "#drill/" + encodeURIComponent(skill) + "/combine");
  const verbs = new Set();
  const topics = new Set();
  for (const row of rows) {
    const [sentence, clue, form, rival, other] = row;
    assert.equal(row.length, 14, sentence);
    assert.deepEqual(Object.keys(row[13].errors).sort(),[row[8],row[10]].sort());
    assert.ok(row[13].incorrect.every(f=>[row[4],row[8],row[10]].includes(f)));
    assert.ok(lesson.rules[row[12]], sentence);
    const verb = sentence.match(/___ \(([a-z]+)\)/)[1];
    const topic = row[11];
    assert.ok(!verbs.has(verb), skill + " repeats " + verb);
    verbs.add(verb);
    topics.add(topic);
    verbCounts.set(verb, (verbCounts.get(verb) || 0) + 1);
    const key = sentence.toLowerCase().replace(/___ \([^)]+\)/, "").replace(/[^a-z]+/g, " ");
    assert.ok(!situations.has(key), sentence);
    situations.add(key);
    assert.ok(row.slice(0,12).every((s,i) => (i === 1 && s === null) || (typeof s === "string" && s.trim())), sentence);
    assert.ok(!sentences.has(sentence), sentence);
    sentences.add(sentence);
    const parts = sentence.split(/___ \([^)]+\)/);
    assert.equal(parts.length, 2, sentence);
    assert.ok(clue === null || parts.some(s => s.includes(clue)), sentence);
    assert.ok(names.includes(rival) && rival !== skill, sentence);
    assert.notEqual(form, other, sentence);
    assert.equal(form, form.trim().toLowerCase(), sentence);
  }
  assert.ok(topics.size >= 8, skill);
}
assert.ok(Math.max(...verbCounts.values()) <= 3);
const combine = modes.find(m => m.id === "combine");
const [round] = practiceSet([combine]);
for (const get of [q => q.skill, q => q.topic, q => q.sentence.match(/\(([^)]+)\)/)?.[1]]) {
  assert.equal(new Set(round.questions.map(get)).size, round.questions.length);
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
