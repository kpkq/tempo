const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const key="tense.attempts.v1";
function setup() {
  const data=new Map();
  const localStorage={
    getItem:k=>data.get(k)??null,
    setItem:(k,v)=>data.set(k,v),
    removeItem:k=>data.delete(k)
  };
  const app={localStorage,structuredClone};
  app.window=app;
  require("../tools/banks.cjs").load(app);
  for (const id of ["stats","backup"]) {

    vm.runInNewContext(fs.readFileSync(require("./helpers/source.cjs")(id),"utf8"),app);
  }
  return {app,data};
}
const miss=(modeId,q,response)=>({modeId,skill:q.skill,at:1,correct:false,extraRetry:q,response});
test("the heatmap and smart practice recover archived form choices without rewriting backups",()=>{
  const {app,data}=setup();
  const rows=[];
  const excluded=new Set(["Have you just been","Are you going to use","are going to meet"]);
  for (const mode of app.extraModes) for (const q of mode.questions) {
    for (const form of q.options || []) if (q.answer!==form) rows.push(miss(mode.id,q,form));
  }
  rows.push(miss("situation",{skill:"Past Simple",answer:"walked",options:["walked","were walking"]},"were walking"));
  const archived={skill:"Future Continuous",answer:"will be working",options:[
    "will be working","will have been working","will never have worked","will work"]};
  for (const response of archived.options.slice(1)) rows.push(miss("situation",archived,response));
  data.set(key,JSON.stringify(rows));
  const history=app.tenseHistory();
  for (const a of history) {
    if (excluded.has(a.response)) assert.equal(a.chosen,undefined,a.response);
    else {
      assert.equal(a.expected,a.skill,a.response);
      assert.ok(app.lessons.some(l=>l.name===a.chosen),a.response);
      assert.notEqual(a.expected,a.chosen);
      if (a.extraRetry.optionTenses) assert.equal(a.chosen,a.extraRetry.optionTenses[a.response]);
    }
  }
  assert.equal(history.find(a=>a.response==="were walking").chosen,"Past Continuous");
  assert.equal(history.find(a=>a.response==="will have been working").chosen,"Future Perfect Continuous");
  assert.equal(history.find(a=>a.response==="will never have worked").chosen,"Future Perfect");
  assert.equal(history.find(a=>/^did you ever go$/i.test(a.response)).chosen,"Past Simple");
  assert.equal(data.get(key),JSON.stringify(rows));
});
test("meaning answers use the saved option order, including choices three and four",()=>{
  const {app,data}=setup();
  const retry={
    skill:"Past Simple vs Present Perfect", sentence:"Which event comes first?", answer:3,
    options:["It rained.","It has rained.","It is raining.","It had rained."],
    forms:["rained","has rained","is raining","had rained"],
    tenses:["Past Simple","Present Perfect","Present Continuous","Past Perfect"],
    why:"The event happened before another past event.",note:[],errors:{}
  };
  const row={modeId:"meaning",at:1,correct:false,skill:retry.skill,retry,response:retry.options[2]};
  data.set(key,JSON.stringify([row]));
  const api=app.tempoBackup;
  const backup=api.parse(JSON.stringify(api.read()));
  api.apply(backup,"replace");
  const [a]=app.tenseHistory();
  assert.equal(a.expected,"Past Perfect");
  assert.equal(a.skill,a.expected);
  assert.equal(a.chosen,"Present Continuous");
  for (const invalid of [{answer:4},{tenses:retry.tenses.slice(1)},{forms:[]}]) {
    backup.data.tenses[0].retry={...retry,...invalid};
    assert.throws(()=>api.apply(backup,"replace"),/damaged progress/);
  }
});
test("recorded tense mix-ups include known typed forms and exclude typos",()=>{
  const {app,data}=setup();
  const q={skill:"Present Perfect",prompt:"I ___ (lose) my keys."};
  for (const value of ["lost","LOST","l0st","took",""]) app.recordAttempt(miss("use",q,value));
  const retry={skill:"Past Continuous",forms:["swam","were swimming"],errors:{swam:"Past Simple"}};
  app.recordAttempt({modeId:"build",at:2,skill:retry.skill,correct:false,retry,response:"swam"});
  const rows=JSON.parse(data.get(key));
  assert.deepEqual(rows.map(a=>a.chosen),["Past Simple","Past Simple",undefined,undefined,undefined,"Past Simple"]);
});
test("clear statistics preserves known marks, vocabulary, other sites and preferences",()=>{
  const {app,data}=setup();
  const kept={"tempo.chunkTrainer.dailyLimit":"7","engapp.chunks.v1":'{"items":[],"session":{"index":2}}',other:"x"};
  for (const [k,v] of Object.entries(kept)) data.set(k,v);
  data.set(key,"[{}]");
  data.set("engapp.patterns.v1",'{"history":[{}],"marked":["x"]}');
  data.set("tempo.grammar.articles.v1","[{}]");
  app.tempoBackup.clearGrammar(true);
  assert.equal(data.get(key),"[]");
  assert.equal(data.get("tempo.grammar.articles.v1"),"[{}]");
  app.tempoBackup.clearGrammar();
  assert.equal(data.get("tempo.grammar.articles.v1"),"[]");
  assert.deepEqual(JSON.parse(data.get("engapp.patterns.v1")),{history:[],marked:["x"]});
  for (const [k,v] of Object.entries(kept)) assert.equal(data.get(k),v);
});

test("older use attempts join Choose & Build in reports without changing storage",()=>{
  const {app,data}=setup();
  const old=JSON.stringify([{modeId:"use",questionId:"Present Simple-0-0",skill:"Present Simple",at:123,correct:false}]);
  data.set(key,old);
  assert.equal(app.tenseHistory()[0].modeId,"combine");
  assert.equal(data.get(key),old);
});

test("Rule groups preserve older attempts and isolate lessons with the same rule number",()=>{
  const {app,data}=setup();
  const q=app.modes.find(m=>m.id==="meaning").questions[0];
  const base={modeId:"combine",skill:"Past Simple",at:1,correct:true};
  data.set(key,JSON.stringify([{...base,use:0},{...base,rule:1},
    {...base,modeId:"meaning",expected:q.tenses[q.answer],questionId:"meaning-"+q.sentence}]));
  const rows=app.tenseHistory();
  assert.equal(rows[0].rule,0);
  assert.equal(rows[1].rule,1);
  assert.equal(rows[2].rule,q.rule);
  assert.equal(rows[2].skill,q.tenses[q.answer]);
  const s=app.articles[0], p=app.patterns[0];
  const groups=app.ruleGroups([s,p],[
    {id:s.id,question:s.questions[0].sentence,correct:false},
    {id:s.id,rule:s.questions[0].rule,correct:true},
    {id:p.id,taskIndex:0,correct:true},
    {id:s.id,question:"unknown",correct:false}
  ]);
  assert.equal(groups[0].groups[0].name,s.rules[s.questions[0].rule]);
  assert.equal(app.ruleScore(groups[0].groups[0].items),"50% · 1/2 missed");
  assert.equal(groups[1].groups[0].items.length,1);
});
