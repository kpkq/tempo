const {test} = require("node:test");
const assert = require("node:assert/strict");
const banks = require("../tools/banks.cjs").load({});
function check(q, rules) {
  const label = q.sentence || q.prompt;
  assert.ok(Number.isInteger(q.rule) && rules?.[q.rule], label);
  assert.equal(q.use, undefined, label);
  if (q.clue === null) {
    assert.ok(q.why?.trim(), label);
    return;
  }
  assert.ok(q.clue.split(/\s+/).length <= 4, label + " / " + q.clue);
  assert.ok(q.clue?.trim() && !q.clue.includes("___"), label);
  const sources = [label, q.context];
  assert.ok(sources.some(s => s?.includes(q.clue)), label + " / " + q.clue);
}
test("Each grammar task has a concrete rule and any clue is short and literal", () => {
  for (const section of [...banks.articles, ...banks.conditionals, ...banks.patterns]) {
    assert.ok(section.rules.length && section.rules.every(r => r.trim()));
    for (const q of section.tasks || section.questions) check(q, section.rules);
  }
  const questions = [...banks.combineCases, ...banks.comparisons.flatMap(p => p.drills),
    ...[...banks.modes,...banks.extraModes].flatMap(m => m.questions)];
  for (const bank of [banks.presentCases,banks.pastCases,banks.futureCases,banks.pairExtras]) {
    for (const [skill,rows] of Object.entries(bank)) {
      for (const row of rows) questions.push({skill,sentence:row[0],clue:row[1],why:row[bank===banks.pairExtras?3:5],rule:row[bank===banks.pairExtras?4:12]});
    }
  }
  for (const q of questions) {
    const skill = q.tenses?.[q.answer] || q.skill;
    check(q, banks.lessons.find(l => l.name === skill)?.rules);
  }
});

test("Schedule and arrangement clues show the time and explain the choice", () => {
  const tv = banks.combineCases.find(q => q.sentence.includes("TV guide says"));
  assert.equal(tv.clue, "at ten tonight");
  assert.match(tv.why, /schedule/i);
  const dessert = banks.extraModes.flatMap(m => m.questions)
    .find(q => q.answer === "They are bringing dessert tonight.");
  assert.equal(dessert.clue, "this evening");
  assert.match(dessert.why, /arrangement/i);
});

test("Timeline explanations are never quoted as clues", () => {
  const visual = banks.extraModes.find(m => m.id === "visual");
  for (const q of visual.questions) assert.equal(q.clue, null);
});

test("Lesson drills use short clues from the sentence or an explanation alone", () => {
  for (const {drill} of banks.lessons) {
    assert.ok(drill.why.trim());
    if (drill.clue === null) continue;
    assert.ok(drill.sentence.includes(drill.clue));
    assert.ok(drill.clue.trim() && drill.clue.split(/\s+/).length <= 4);
  }
});
