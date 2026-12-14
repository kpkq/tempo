const {test} = require("node:test");
const assert = require("node:assert/strict");
const banks = require("../tools/banks.cjs").load({});
function check(q, rules) {
  const label = q.sentence || q.prompt;
  assert.ok(Number.isInteger(q.rule) && rules?.[q.rule], label);
  assert.equal(q.use, undefined, label);
  assert.ok(q.clue?.trim() && !q.clue.includes("___"), label);
  const sources = q.timeline && !q.context ? [q.why] : [label, q.context];
  assert.ok(sources.some(s => s?.includes(q.clue)), label + " / " + q.clue);
}
test("Each grammar task has a concrete rule and a literal clue", () => {
  for (const section of [...banks.articles, ...banks.conditionals, ...banks.patterns]) {
    assert.ok(section.rules.length && section.rules.every(r => r.trim()));
    for (const q of section.tasks || section.questions) check(q, section.rules);
  }
  const questions = [...banks.combineCases, ...banks.comparisons.flatMap(p => p.drills),
    ...[...banks.modes,...banks.extraModes].flatMap(m => m.questions)];
  for (const bank of [banks.presentCases,banks.pastCases,banks.futureCases,banks.pairExtras]) {
    for (const [skill,rows] of Object.entries(bank)) {
      for (const row of rows) questions.push({skill,sentence:row[0],clue:row[1],rule:row[bank===banks.pairExtras?4:12]});
    }
  }
  for (const q of questions) {
    const skill = q.tenses?.[q.answer] || q.skill;
    check(q, banks.lessons.find(l => l.name === skill)?.rules);
  }
});
