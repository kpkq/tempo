const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const code=id=>fs.readFileSync(require("./helpers/source.cjs")(id),"utf8");
function load(mode) {
  const app={localStorage:{getItem:key=>key==="tempo.tenses.irregular.v1"?mode:null}};
  app.window=app;
  require("../tools/banks.cjs").load(app);
  for (const id of ["irregular","practice","integration","skills"]) {

    vm.runInNewContext(code(id),app);
  }
  return app;
}
const mixed=load(null),off=load("off"),only=load("only");
test("all four modes rotate in a single session for each verb filter",()=>{
  for (const app of [load("mixed"),load("only"),load("off")]) {
    app.tenseHistory=()=>[];
    app.prepareSkills();
    const modes=app.practiceModes;
    assert.deepEqual(Array.from(modes,m=>m.id),["combine","meaning","situation","qa"]);
    app.runTenseQueue=(_,queue)=>{
      assert.equal(queue.length,app.roundCount(modes)*modes.length);
      queue.forEach(({mode,q},i)=>{
        const id=modes[i%modes.length].id;
        assert.equal(mode.id,id);
        assert.equal(app.irregularFilter([q]).length,1);
      });
    };
    app.renderPractice(null,app.practiceSet(modes));
  }
});
test("verb filtering follows the main verb and preserves order",()=>{
  assert.equal(mixed.irregularMode(),"mixed");
  assert.equal(load("unknown").irregularMode(),"mixed");
  const a={prompt:"What ___ (you / do) when he arrived?"},
    b={sentence:"They ___ (not play) when I saw them."},
    c={q:{prompt:"The guests had left before the concert ended."}},
    d={skill:"Past Simple",data:["I ___ (not see) him."]},
    e={prompt:"I ___ (already / finish) before the bell rang."};
  const pool=[a,b,c,d,e];
  assert.deepEqual(mixed.irregularFilter(pool),pool);
  assert.deepEqual(only.irregularFilter(pool),[a,c,d]);
  assert.deepEqual(off.irregularFilter(pool),[b,e]);
  assert.equal(pool.length,5);
});
test("every tense exercise has exactly one verb category except diagram-only tasks",()=>{
  const all=[
    ...mixed.modes.flatMap(m=>m.questions),
    ...mixed.extraModes.flatMap(m=>m.questions),
    ...mixed.lessons.map(l=>l.drill),
    ...mixed.comparisons.flatMap(c=>c.drills),
    ...Object.values({...mixed.presentCases,...mixed.pastCases,...mixed.futureCases}).flat(),
    ...mixed.combineCases
  ];
  for(const q of all) {
    const count=off.irregularFilter([q]).length+only.irregularFilter([q]).length;
    assert.equal(count,q.timeline?2:1,JSON.stringify(q));
  }
  const meaning=mixed.modes.find(m=>m.id==="meaning");
  assert.ok(only.irregularFilter(meaning.questions).length >= 30);
  assert.ok(off.irregularFilter(meaning.questions).length >= 30);
});
test("filtered mixed sessions preserve the selected modes and expected length",()=>{
  for (const app of [off,only,mixed]) {
    for (let mask=1;mask<2**app.modes.length;mask++) {
      const modes=app.modes.filter((m,i)=>mask&(1<<i));
      const rounds=app.roundCount(modes);
      assert.ok(rounds>0);
      const session=app.practiceSet(modes);
      assert.equal(session.length,modes.length);
      for (const {id,questions} of session) {
        assert.equal(questions.length,rounds,id);
        assert.equal(app.irregularFilter(questions).length,rounds,id);
      }
    }
  }
});
