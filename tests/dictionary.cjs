const {test} = require("node:test");
const assert = require("node:assert/strict");
const lookup = require("../src/vocabulary/dictionary");

test("word glosses handle inflections, apostrophes, and unknown text", () => {
  assert.equal(lookup("Ferry"), "паром");
  assert.equal(lookup("ferries"), "паром");
  assert.equal(lookup("timetable"), "расписание");
  assert.equal(lookup("drummer's"), "барабанщик");
  assert.equal(lookup("constructor"), undefined);
  assert.equal(lookup("___"), undefined);
});

test("basic words and grammatical cues do not trigger a translation", () => {
  for (const word of ["Which","says","say","the","last","I","can't","can’t","walked","when","since","now","will","have","every","night"]) {
    assert.equal(lookup(word),undefined,word);
  }
  assert.equal(lookup("goalkeeper"),"вратарь");
  assert.ok(lookup("penalties").includes("пенальти"));
});
