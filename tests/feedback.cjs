const assert = require("node:assert/strict");
const {test} = require("node:test");
global.window = global;
require("../tools/banks.cjs").load(window);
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
test("All tense rules have a different, valid comparison",()=>{
  for (const l of lessons) {
    assert.equal(useContrast[l.name].length,l.rules.length);
    for(const [name,reason] of useContrast[l.name]) {
      assert.ok(lessons.some(item=>item.name===name) && name!==l.name);
      assert.ok(reason.length>20);
    }
  }
});

require("../src/shared/feedback.js");
function element(tag) {
  return {tag, children:[], classList:{add(){}}, closest:()=>null,
    append(node){this.children.push(node);}};
}
function render(q, response, tense=q.skill) {
  global.document={createElement:element};
  const box=element("section");
  const answer=Number.isInteger(q.answer)?q.options[q.answer]:q.answer||q.form;
  showAnswer(box,q,response===answer,response,answer,tense);
  const rows=box.children.filter(n=>n.className==="fb-rival");
  for(const row of rows) {
    assert.equal(row.tag,"details");
    assert.ok(!row.open);
    assert.equal(row.children[0].tag,"summary");
    assert.ok(row.children.at(-1).textContent.length>15);
  }
  return rows.map(row=>row.children.map(n=>n.textContent).join(" "));
}
test("The move sets the cutoff, even when the learner chose Past Simple",()=>{
  const q=extraModes.find(m=>m.id==="situation").questions.find(q=>q.answer==="We had worked in two countries.");
  const rows=render(q,"We worked in two countries.");
  assert.equal(rows.length,3);
  assert.match(rows[0],/Past Simple.*Different meaning or emphasis.*2018/);
  assert.ok(rows.every(row=>row.includes("2018")));
  assert.equal(render(q,q.answer).length,3);
});
test("Meaning choices retain their sentence and priority with either answer format",()=>{
  for(const q of modes.find(m=>m.id==="meaning").questions){
    const i=(q.answer+1)%q.options.length;
    for(const answer of [q.answer,q.options[q.answer]]){
      const rows=render({...q,answer},q.options[i],q.tenses[q.answer]);
      assert.equal(rows.length,3);
      assert.ok(rows[0].includes(q.options[i]));
    }
  }
});
test("All authored alternatives render their own explanation and category",()=>{
  const tasks=[...combineCases,...extraModes.flatMap(m=>m.questions),
    ...[...articles,...conditionals].flatMap(s=>s.questions)];
  for(const q of tasks){
    const reasons=q.contrasts||q.errors;
    const entries=Object.entries(reasons).filter(([,v])=>v).map(([k,v])=>[Array.isArray(reasons)?q.options[k]:k,v]);
    const rows=render(q,entries[0][0]);
    assert.equal(rows.length,entries.length,q.prompt||q.sentence);
    for(const [key,reason] of entries){
      const category=q.incorrect?.includes(key)?"Grammatically incorrect here":"Different meaning or emphasis";
      assert.ok(rows.some(row=>row.includes(reason)&&row.includes(category)),key);
    }
    for(const key of q.incorrect||[])assert.ok(entries.some(([f])=>f===key));
  }
});
test("A malformed typed answer gets its own collapsed explanation",()=>{
  const q=modes.find(m=>m.id==="combine").questions.find(q=>q.errors.buyed);
  assert.match(render(q,"buyed")[0],/buyed.*Grammatically incorrect here.*irregular/);
});
