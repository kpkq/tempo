const assert = require("node:assert/strict");
const {test} = require("node:test");
global.window = global;
for (const file of ["theory","skills","stories","speaking","visual-drills","corrections",
  "alternatives-stories","alternatives-speaking","alternatives-visual-drills","alternatives-corrections","use-contrast"]) require("../"+file);
test("Each distractor has its own explanation",()=>{
  for (const mode of extraModes) for (const q of mode.questions) {
    if (q.options) {
      assert.ok(q.options.length>=4,q.prompt);
      assert.equal(new Set(q.options).size,q.options.length);
      assert.ok(q.options.includes(q.answer));
      assert.deepEqual(Object.keys(q.contrasts).sort(),q.options.filter(o=>o!==q.answer).sort(),q.prompt);
    }
    if (q.options || mode.id==="transform") for (const reason of Object.values(q.contrasts)) assert.ok(reason.length>15);
  }
});
test("All tense uses have a different, valid comparison",()=>{
  for (const l of lessons) {
    assert.equal(useContrast[l.name].length,l.uses.length);
    for(const [name,reason] of useContrast[l.name]) {
      assert.ok(lessons.some(item=>item.name===name) && name!==l.name);
      assert.ok(reason.length>20);
    }
  }
});
