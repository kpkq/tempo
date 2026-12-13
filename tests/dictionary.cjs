const {test} = require("node:test");
const assert = require("node:assert/strict");
const lookup = require("../dictionary");

test("word glosses handle inflections, apostrophes, and unknown text", () => {
  assert.equal(lookup("Ferry"), "паром");
  assert.equal(lookup("ferries"), "паром");
  assert.equal(lookup("timetable"), "расписание");
  assert.equal(lookup("walked"), lookup("walk"));
  assert.equal(lookup("can’t"), lookup("can't"));
  assert.equal(lookup("drummer's"), "барабанщик");
  assert.equal(lookup("constructor"), undefined);
  assert.equal(lookup("___"), undefined);
});

test("Russian glosses cover over 98% of tense prompt tokens, including situations", () => {
  const app = global.window = {};
  for (const file of ["skills", "practice", "theory", "stories", "speaking", "visual-drills", "corrections",
      "present", "past", "future", "uses-present", "uses-past", "uses-perfect", "uses-future"]) {
    require("../" + file);
  }
  const texts = [
    ...app.modes.flatMap(m => m.questions.map(q => q.sentence)),
    ...app.lessons.flatMap(l => [l.example, ...l.uses.map(u => u.example)]),
    ...app.extraModes.flatMap(m => m.questions.flatMap(q => [q.context, q.prompt])),
    ...Object.values({...app.presentCases, ...app.pastCases, ...app.futureCases}).flat().map(r => r[0]),
    ...Object.values(app.usageBank).flat(2).map(s => s.split("|").slice(0, 2).join(" "))
  ];
  const words = texts.join(" ").match(/[a-zé]+(?:['’][a-z]+)*/gi);
  const known = words.filter(w => /[а-яё]/i.test(lookup(w)));
  assert.ok(words.length > 9000);
  assert.ok(known.length / words.length > 0.98, known.length + "/" + words.length);
});
