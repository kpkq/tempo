const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const when = (offset, hour = 12) => new Date(2026, 2, 31 + offset, hour).getTime();
function setup() {
  const history = {articles:[], tenses:[], constructions:[]};
  const marked = new Set();
  const app = {
    moduleHistory:id => history[id], tenseHistory:() => history.tenses,
    patternEngine:{state:id=>({marked:marked.has(id)})},
    irregularFilter:items=>items
  };
  app.window = app;
  require("../tools/banks.cjs").load(app);
  for (const id of ["selection", "trends"]) {
    vm.runInNewContext(fs.readFileSync(require("./helpers/source.cjs")(id),"utf8"),app);
  }
  app.practiceModes = [app.modes.find(m => m.id !== "combine" && m.questions.length)];
  const report = () => app.grammarTrends(Object.keys(history).map(id => ({id})),new Date(when(0)));
  return {app,history,marked,report};
}

test("30 local days include prior learning, repeated answers, hints and mistakes",()=>{
  const {app,history,report} = setup();
  const s = app.articles[0];
  const attempt = (day, correct, hinted=false) => ({
    at:when(day), id:s.id, question:s.questions[0].sentence, correct, hinted
  });
  history.articles.push(attempt(-45,false),attempt(-4,true),attempt(-4,true),
    attempt(-3,true,true),attempt(-2,true),attempt(-1,true));
  const {days,weak} = report();
  assert.equal(days.length,30);
  assert.equal(days[0].progress.mistakes,1);
  assert.equal(days[0].activity.mistakes,0);
  assert.equal(days.at(-5).activity.correct,2);
  assert.equal(days.at(-3).progress.learning,1);
  assert.equal(days.at(-2).progress.learned,1);
  assert.equal(days.at(-1).progress.learned,1);
  assert.equal(weak.length,0);
  history.articles.push(attempt(0,false));
  const changed = report();
  assert.equal(changed.days.at(-1).progress.mistakes,1);
  assert.equal(changed.weak[0].days,0);
  assert.equal(changed.weak[0].errors,1);
});

test("corrected mistakes expire overnight even without another attempt",()=>{
  const {app,history,report}=setup();
  const section=app.articles[0];
  for (const correct of [false,false,true]) history.articles.push({
    at:when(-1),correct,id:section.id,question:section.questions[0].sentence
  });
  const {days}=report();
  assert.equal(days.at(-2).activity.mistakes,2);
  assert.equal(days.at(-2).progress.mistakes,1);
  assert.equal(days.at(-1).progress.mistakes,0);
  assert.equal(days.at(-1).progress.learning,1);
});

test("difficult sets match the picker, while archived attempts still count for activity",()=>{
  const {app,history,marked,report} = setup();
  const mode = app.practiceModes[0];
  const q = mode.questions[0];
  const p = app.patterns.find(p=>p.topic === "modal");
  history.tenses.push({at:when(0,0),correct:false,questionId:mode.id+"-"+q.sentence});
  history.constructions.push({at:when(0),correct:false,id:p.id,taskIndex:0});
  history.articles.push({at:when(0),correct:false,id:app.articles[0].id});
  const data = report();
  assert.equal(data.days.at(-1).activity.mistakes,3);
  assert.equal(data.days.at(-1).progress.mistakes,2);
  assert.equal(data.weak.length,2);
  assert.equal(data.weak.filter(item=>item.module.id==="tenses").length,
    app.taskPicker.pick(app.taskPicker.tenseRows(),"difficult",10).length);
  marked.add(p.id);
  assert.equal(report().weak.length,1);
  app.irregularFilter = () => [];
  const filtered = report();
  assert.equal(filtered.weak.length,0);
  assert.equal(filtered.days.at(-1).progress.mistakes,2);
});
