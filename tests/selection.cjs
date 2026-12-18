const {test} = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const app = {localStorage:{getItem:()=>null}};
app.window = app;
require("../tools/banks.cjs").load(app);
for (const name of ["irregular", "practice", "integration", "skills", "selection"]) {
  vm.runInNewContext(fs.readFileSync(require("./helpers/source.cjs")(name), "utf8"), app);
}
app.prepareSkills();
const {pick, state, tenseRows} = app.taskPicker;
const answer = (day, correct = true) => ({at: new Date(2026, 2, day, 12).getTime(), correct});

test("Mistakes retains corrected items today and unresolved older errors only once",()=>{
  const start = new Date().setHours(0,0,0,0);
  const miss = {at:start,correct:false};
  const fix = {at:start+1,correct:true};
  const rows = [
    {history:[miss,miss,fix]},
    {history:[{...miss,at:start-1}]},
    {history:[{...miss,at:start-2},{...fix,at:start-1}]},
    {history:[fix]}
  ];
  assert.deepEqual([...pick(rows,"errors",10)],rows.slice(0,2));
  const tomorrow = new Date(start);
  tomorrow.setDate(tomorrow.getDate()+1);
  assert.equal(app.taskPicker.status(state(rows[0].history),+tomorrow),"learning");
  assert.equal(app.taskPicker.status(state(rows[1].history),+tomorrow),"mistakes");
});

test("picker badges show signed net changes for the selected bank and hide zeroes",()=>{
  function node() {
    return {children:[],style:{setProperty(){}},setAttribute(){},
      append(n){this.children.push(n);},replaceChildren(){this.children=[];},
      querySelectorAll(){return [node(),node()];},
      querySelector(key){return this[key]??=node();}};
  }
  app.document={createElement:node};
  try {
    const root=node();
    const picker=app.taskPicker.mount(root,{kind:"errors"});
    const day = new Date();
    const attempt=(offset,correct=true)=>({
      at:new Date(day.getFullYear(),day.getMonth(),day.getDate()+offset).getTime(),correct
    });
    const rows=[
      {history:[attempt(-2),attempt(-1),attempt(0)]},
      {history:[attempt(0,false),attempt(0)]},
      {history:[attempt(0)]},
      {history:[]}
    ];
    const labels=()=>root.children[0][".tp-key"].children.map(n=>
      n.textContent+(n.children[0]?.textContent||""));
    assert.equal(picker.select(rows).length,1);
    assert.deepEqual(labels(),["Learned 1+1","Learning 1","Mistakes 1+1","New 1−2"]);
    assert.equal(picker.select(rows.slice(2)).length,0);
    assert.deepEqual(labels(),["Learned 0","Learning 1+1","Mistakes 0","New 1−1"]);
  } finally {delete app.document;}
});

test("difficult items clear only after three separate unassisted days since the last error", () => {
  const history = [answer(1,false), answer(2), answer(2), {...answer(3),hinted:true}, answer(4)];
  assert.equal(state(history).days,2);
  assert.equal(state(history).difficult,true);
  history.push(answer(5));
  assert.equal(state(history).learned,true);
  assert.equal(state(history).difficult,false);
  history.push(answer(6,false));
  assert.equal(state(history).days,0);
  assert.equal(state(history).lastError,true);
});

test("smart allocates disjoint sets and fills spare slots without duplicates", () => {
  const rows = Array.from({length:60}, (_,id)=>({id,history:id < 20 ? [] : [answer(1,id >= 40)]}));
  const chosen = pick(rows,"smart",10);
  assert.equal(chosen.filter(r=>!r.history.length).length,2);
  assert.equal(chosen.filter(r=>state(r.history).difficult).length,3);
  assert.equal(chosen.filter(r=>r.history[0]?.correct).length,5);
  assert.equal(pick(rows,"review",30).length,30);
  assert.equal(pick(rows,"errors",30).length,20);
  assert.equal(pick(rows,"new",30).length,20);
  assert.equal(new Set(pick(rows.slice(0,20),"smart",30)).size,20);
});

test("tense session limit covers all modes together and matches both styles of saved question ID", () => {
  app.tenseHistory = () => [];
  const rows = tenseRows();
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
  for (const n of [5,10,20,30]) {
    const queue = pick(rows,"smart",n);
    assert.equal(queue.length,n);
    assert.equal(new Set(queue.map(r=>r.mode.id)).size,4);
  }
  const missed = rows.slice(0,4).map(r=>({...answer(1,false),questionId:r.id}));
  app.tenseHistory = () => missed;
  assert.equal(pick(tenseRows(),"difficult",10).length,4);
  assert.equal(pick(tenseRows(),"errors",10).length,4);
  assert.equal(pick(tenseRows({modes:app.practiceModes.slice(1,2)}),"new",10).length,10);
});

test("practice from a lesson respects the tense and optional rule before applying the limit",()=>{
  app.tenseHistory=()=>[];
  const lesson=encodeURIComponent("Present Perfect");
  const rows=tenseRows({lesson});
  assert.ok(rows.length>10);
  assert.ok(rows.every(({q})=>(q.tenses?.[q.answer] || q.skill)==="Present Perfect"));
  const group=tenseRows({lesson,rule:"2"});
  assert.ok(group.length>=10);
  assert.ok(group.every(({q})=>q.rule===2));
  assert.equal(pick(group,"smart",5).length,5);
});

test("the four live formats have full coverage and migrated answers keep their original ID",()=>{
  const question=app.combineCases.find(q=>q.id==="Present Simple-0-0");
  app.tenseHistory=()=>[{modeId:"use",questionId:question.id,...answer(1,false)}];
  const rows=tenseRows();
  assert.equal(rows.length,852);
  const review=pick(rows,"errors",5);
  assert.equal(review.length,1);
  assert.equal(review[0].mode.id,"combine");
  assert.equal(review[0].q.form,"collects");
  assert.equal(review[0].q.options.length,4);
  for (const id of ["meaning","qa","situation"]) {
    const subset=rows.filter(r=>r.mode.id===id);
    assert.equal(subset.length,120);
    for(const lesson of app.lessons) {
      assert.equal(subset.filter(({q})=>(q.tenses?.[q.answer]||q.skill)===lesson.name).length,10,lesson.name);
    }
    for (const {q} of subset) {
      if(id==="meaning"){
        assert.equal(q.tenses.length,4);
        assert.equal(new Set(q.options).size,4);
        assert.ok(q.options[q.answer] && q.forms[q.answer] && q.why);
        q.forms.forEach((f,i)=>{if (i!==q.answer) assert.ok(q.errors[f],q.sentence)});
      }
    }
  }
});

test("Grammar opens practice by default even after visiting a lesson", () => {
  const links = [];
  const node = () => ({
    append(){},
    insertAdjacentHTML(_, html) {
      if (html.includes("gc-topic")) links.push(html.match(/href="([^"]+)"/)[1]);
    }
  });
  const ctx = {patterns:[], document:{createElement:node}, localStorage:{getItem:()=>null,setItem(){}},
    tenseHistory:()=>[], grammarHistory:()=>[], patternEngine:{history:()=>[]}};
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(require("./helpers/source.cjs")("catalog"), "utf8"), ctx);
  const topics = ["tenses","articles","conditionals","gerunds","constructions"].map(id=>({id,label:id}));
  assert.equal(ctx.defaultPractice(topics), "#practice");
  ctx.renderCatalog(node(), topics);
  assert.deepEqual(links, ["#practice","#practice/articles","#practice/conditionals","#practice/gerunds","#practice/constructions"]);
  ctx.rememberTopic("articles", "#learn/articles");
  assert.equal(ctx.defaultPractice(topics), "#practice/articles");
  ctx.rememberTopic("obsolete", "#learn/obsolete");
  assert.equal(ctx.defaultPractice(topics), "#practice");
});

test("practice formats start empty and remember selections and clearing per topic", () => {
  const data = new Map();
  function reload() {
    const ctx = {localStorage:{getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)}};
    ctx.window=ctx;
    vm.runInNewContext(fs.readFileSync(require("./helpers/source.cjs")("selection"), "utf8"),ctx);
    return ctx.taskPicker.formatsFor;
  }
  const formats=reload();
  const box={};
  formats("tenses").bind(box,"combine",()=>{});
  assert.equal(box.checked,false);
  box.checked=true;
  box.onchange();
  assert.equal(formats("tenses").has("combine"),true);
  assert.equal(formats("gerunds").has("combine"),false);
  reload()("tenses").bind(box,"combine",()=>{});
  assert.equal(box.checked,true);
  box.checked=false;
  box.onchange();
  assert.equal(reload()("tenses").has("combine"),false);
});

test("multiple tense targets filter every format before picking a session",()=>{
  app.tenseHistory=()=>[];
  const names=["Present Perfect","Past Simple"];
  const lesson=names.map(encodeURIComponent).join(",");
  const rows=tenseRows({lesson});
  assert.equal(new Set(rows.map(r=>r.mode.id)).size,4);
  assert.equal(rows.length,names.reduce((sum,name)=>sum+tenseRows({lesson:encodeURIComponent(name)}).length,0));
  assert.ok(rows.every(({q})=>names.includes(q.tenses?.[q.answer]||q.skill)));
  assert.equal(pick(rows,"smart",20).length,20);
  assert.equal(tenseRows({lesson:""}).length,0);
  assert.equal(tenseRows({lesson:app.lessons.map(l=>encodeURIComponent(l.name)).join(",")}).length,852);
});

test("Saved Situation questions use neutral instructions without changing the options", () => {
  const mode = app.extraModes.find(m => m.id === "situation");
  for (const q of mode.questions) {
    const saved = {...q, prompt:"What will you be doing?", context:"Old context", options:[...q.options].reverse()};
    const restored = app.tenseChoices(saved, mode);
    assert.equal(restored.prompt, q.prompt);
    assert.equal(restored.context, q.context);
    assert.deepEqual(restored.options, saved.options);
  }
});
