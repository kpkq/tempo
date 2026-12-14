const {test} = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const code = require("node:fs").readFileSync(require.resolve("../src/tenses/resume.js"), "utf8");

function device() {
  const values = new Map();
  const localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
  function load(hash,practiceModes) {
    const window = {optionOrder: options => [...options].reverse(),practiceModes};
    vm.runInNewContext(code, {window, localStorage, location: {hash}});
    return window.tenseResume;
  }
  return {values, load};
}

const queue = ["one", "two", "three"].map(prompt => ({
  mode: {id:"use", title:"In context", questions:["whole bank"]},
  q: {skill:"Past Simple", prompt, answer:"walked"}
}));

test("a new release refreshes explanations without replacing progress or changed questions",()=>{
  const {load}=device();
  const hash="#mode/situation";
  const mode={id:"situation",title:"Situation"};
  const entries=queue.map(({q})=>({mode,q:{...q,why:"old",options:["walked","walk"]}}));
  const first=load(hash).open("extra",entries);
  first.advance(1);
  const questions=entries.map(({q})=>({...q,why:"new",contrasts:{walk:"habit"}}));
  questions[2].answer="walk";
  const next=load(hash,[{...mode,questions}]).open("extra",[]);
  assert.equal(next.index,1);
  assert.equal(next.score,1);
  assert.equal(next.queue[1].q.why,"new");
  assert.equal(next.queue[1].q.contrasts.walk,"habit");
  assert.equal(next.queue[2].q.why,"old");
});

test("reload keeps order, score and next unanswered question without copying mode banks", () => {
  const {values, load} = device();
  const reopen = () => load("#train/smart").open("extra", [...queue].reverse());
  const first = load("#train/smart").open("extra", queue);
  first.order(["one", "two"]);
  assert.equal(reopen().order(["two", "one"])[0], "two");
  first.advance(1);
  const second = reopen();
  assert.equal(second.index, 1);
  assert.equal(second.score, 1);
  assert.equal(second.queue[2].q.prompt, "three");
  assert.equal(second.queue[0].mode.questions, undefined);
  second.advance(1);
  assert.equal(reopen().index, 2);
  reopen().advance(2);
  assert.equal(values.size, 0);
});

test("expanding a saved pair preserves the selected option, typed form and confidence", () => {
  const {values,load} = device();
  const api = load("#train/smart");
  api.open("extra",queue).order([0,1]);
  const key = [...values.keys()][0];
  const state = JSON.parse(values.get(key));
  state.draft = {values:[true,false,"has saved",false,true,false],hints:1};
  values.set(key,JSON.stringify(state));
  api.open("extra",queue).order([0,1,2,3]);
  assert.deepEqual(JSON.parse(values.get(key)).draft.values,[false,false,true,false,"has saved",false,true,false]);
});

test("previewing a different mode preserves progress, clearing it removes the checkpoint", () => {
  const {load} = device();
  const api = load("#train/smart");
  api.open("extra", queue).advance(1);
  load("#train/situation").open("extra", queue);
  assert.equal(api.open("extra", queue).index, 1);
  api.clear();
  assert.equal(api.open("extra", queue).index, 0);
});

test("malformed checkpoints and single mistake retries cannot replace a live practice session", () => {
  const {load, values} = device();
  const api = load("#mode/battle");
  const pair = queue.map(({mode, q}) => ({mode, q: {...q, sentence:q.prompt, note:[], forms:[]}}));
  api.open("practice", pair).advance(1);
  assert.equal(load("#train/retry/1").open("extra", queue), undefined);
  assert.equal(api.open("practice", pair).index, 1);
  values.set([...values.keys()][0], "{");
  assert.equal(api.open("practice", pair).index, 0);
});

test("a filtered session resumes its saved queue even when no new candidates match", () => {
  const {values} = device();
  const window = {practiceModes:[{id:"use"}]};
  const location = {hash:"#mode/use/errors/5"};
  const localStorage = {getItem:k => values.get(k),setItem:(k,v) => values.set(k,v)};
  vm.runInNewContext(code,{window,location,localStorage});
  window.tenseResume.open("practice",queue).advance(1);
  const resumed = window.tenseResume.open("practice",[]);
  assert.equal(resumed.index,1);
  assert.equal(resumed.queue.length,3);
  assert.equal(resumed.score,1);
  location.hash = "#mode/use/review/10";
  assert.equal(window.tenseResume.open("practice",[]),undefined);
});

test("retry uses only missed entries, including those before reload, until none remain", () => {
  const {load} = device();
  const questions = Array.from({length:7}, (_,i)=>({
    mode:{id:i%2?"qa":"situation",title:"Test"},
    q:{skill:"Past Simple",prompt:String(i),answer:"went"}
  }));
  let current, result;
  const seen=[];
  const attempts=[];
  function start(entries) {
    const window={tenseResume:load("#mode/qa,situation/smart/10"),
      showExtraQuestion(root,entry,index,total,session,exit,record,next){
        seen.push(entry.q.prompt);
        current=correct=>{record({correct});next()};
      }};
    vm.runInNewContext(require("node:fs").readFileSync(require.resolve("../src/tenses/practice.js"),"utf8"),{window});
    window.runTenseQueue({},entries,a=>attempts.push(a), (score,total,retry)=>{
      result={score,total,retry};
    },()=>assert.fail("unexpected exit"),"practice");
  }
  start(questions);
  current(false);
  current(true);
  start([...questions].reverse());
  for(const correct of [false,false,true,false,false]) current(correct);
  assert.equal(result.retry.count,5);
  seen.length=0;
  result.retry.run();
  for(const correct of [true,false,true,false,true]) current(correct);
  assert.deepEqual(seen,["0","2","3","5","6"]);
  assert.equal(result.retry.count,2);
  seen.length=0;
  result.retry.run();
  current(true);
  current(true);
  assert.deepEqual(seen,["2","5"]);
  assert.deepEqual(result,{score:2,total:2,retry:null});
  assert.equal(attempts.length,14);
});
