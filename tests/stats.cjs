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
  const app={extraModes:[],usageBank:{},localStorage,structuredClone};
  app.window=app;
  for (const id of ["theory","present","past","future","uses-present","uses-perfect",
                    "uses-past","uses-future","speaking","stories","visual-drills","stats","backup"]) {
    vm.runInNewContext(fs.readFileSync(require.resolve("../"+id+".js"),"utf8"),app);
  }
  return {app,data};
}
const miss=(modeId,q,response)=>({modeId,skill:q.skill,at:1,correct:false,extraRetry:q,response});
test("the heatmap and smart practice recover archived form choices without rewriting backups",()=>{
  const {app,data}=setup();
  const rows=[];
  const excluded=new Set(["is watered","water","do","is","is putting","put","Have you just been",
    "am going to get","Are you going to use","are going to meet","are going to take"]);
  for (const mode of app.extraModes) for (const q of mode.questions) {
    for (const form of q.options || []) if (q.answer!==form) rows.push(miss(mode.id,q,form));
  }
  data.set(key,JSON.stringify(rows));
  const history=app.tenseHistory();
  for (const a of history) {
    if (excluded.has(a.response)) assert.equal(a.chosen,undefined,a.response);
    else {
      assert.equal(a.expected,a.skill,a.response);
      assert.ok(app.lessons.some(l=>l.name===a.chosen),a.response);
      assert.notEqual(a.expected,a.chosen);
    }
  }
  assert.equal(history.find(a=>a.response==="were walking").chosen,"Past Continuous");
  assert.equal(history.find(a=>a.response==="will have been digging up").chosen,"Future Perfect Continuous");
  assert.equal(history.find(a=>a.response==="did").chosen,"Past Simple");
  assert.equal(data.get(key),JSON.stringify(rows));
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
