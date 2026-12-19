const fs=require("node:fs");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const {test}=require("node:test");

function setup(data=new Map()) {
  const element=()=>({
    children:[], style:{},
    append(...items){this.children.push(...items)},
    replaceChildren(...items){this.children=items},
    focus(){}, setAttribute(){},
    get text(){return this.children.map(item=>item.text ?? item).join(" ")}
  });
  const app={document:{createElement:element},chunks:[],scrollTo(){},
    localStorage:{getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)}};
  app.window=app;
  require("../tools/banks.cjs").load(app);
  app.chunks = [];
  for (const name of ["grammar","library","stats"])
    vm.runInNewContext(fs.readFileSync(require("./helpers/source.cjs")(name),"utf8"),app);
  return {app,root:element()};
}

test("each article and conditional rule supports a full ten-question session",()=>{
  const {app}=setup();
  for (const section of [...app.articles,...app.conditionals]) {
    section.rules.forEach((rule,index)=>{
      const prompts=new Set(section.questions.filter(q=>q.rule===index).map(q=>q.sentence));
      assert.ok(prompts.size>=10,section.id+" / "+rule);
    });
  }
});

test("all six conditional types have five distinct choices with aligned feedback",()=>{
  const {app}=setup();
  assert.equal(app.conditionals.length,6);
  for(const section of app.conditionals){

    for (const key of ["mood","when","then","note"]) assert.ok(section.timeline[key]?.trim());
    for(const q of section.questions){
      assert.match(q.verb,/^(?:not )?[a-z]+$/);
      assert.equal(q.options.length,5);
      assert.equal(new Set(q.options).size,5);
      assert.equal(q.errors.length,5);
      assert.ok(q.options[q.answer]);
      q.errors.forEach((reason,i)=>assert.equal(Boolean(reason),i!==q.answer));
    }
  }
});

function selectFormat(root, index) {
  const panel = root.children[0].children.at(-1);
  const input = panel.children.find(node=>node.className==='gr-formats').children[1].children[index].children.at(-1);
  assert.equal(input.type, "checkbox");
  assert.equal(input.checked, false);
  input.checked = true;
  input.onchange();
}

test("lesson links, mixed answers and weak-question links use the same question history",()=>{
  const {app,root}=setup();
  vm.runInNewContext(fs.readFileSync(require("./helpers/source.cjs")("selection"),"utf8"),app);
  const groups=[];
  app.taskPicker.mount=(_,options)=>({
    ...options,
    select(rows){
      const selected=app.taskPicker.pick(rows,this.kind,this.length);
      groups.push({kind:this.kind,rows,selected});
      return selected;
    }
  });
  for (const topic of ["articles","conditionals"]) {
    const [lesson]=app[topic];
    const question=lesson.questions[0].sentence;
    app.recordGrammar(topic,lesson.id,false,{question,mixed:true});
    app.renderGrammar(root,topic,"practice",lesson.id);
    selectFormat(root,0);
    const focused=groups.at(-1);
    assert.ok(focused.rows.every(row=>row.s===lesson));
    assert.equal(focused.selected.length,Math.min(5,lesson.questions.length));
    app.renderGrammar(root,topic,"practice","difficult");
    const weak=groups.at(-1);
    assert.equal(weak.kind,"difficult");
    assert.equal(weak.selected.length,1);
    assert.equal(weak.selected[0].q.sentence,question);
  }
});

test("rule chips isolate every rule, combine across groups and reset to the full bank",()=>{
  const {app,root}=setup();
  vm.runInNewContext(fs.readFileSync(require("./helpers/source.cjs")("selection"),"utf8"),app);
  let rows;
  app.taskPicker.mount=(_,options)=>({...options,select:items=>rows=items});
  for (const topic of ["articles","conditionals"]) {
    app.renderGrammar(root,topic,"practice");
    const panel=root.children[0].children.at(-1);
    const [heading,list]=panel.children[0].children;
    const reset=heading.children[1];
    const seen=new Set();
    const total=rows.length;
    for (const group of list.children) {
      const [header,chips]=group.children;
      const groupQuestions=new Set();
      for (const chip of chips.children) {
        chip.onclick();
        const {s,q}=rows[0];
        assert.equal(chip.title,s.rules[q.rule]);
        assert.equal(rows.length,s.questions.filter(item=>item.rule===q.rule).length);
        assert.ok(rows.every(row=>row.s===s && row.q.rule===q.rule));
        if (topic==="articles") {
          const article=header.children[0].text.toLowerCase();
          assert.ok(rows.every(({q})=>article.split(/ |·/).includes(q.options[q.answer].toLowerCase())));
        }
        for (const row of rows) {
          assert.ok(!seen.has(row.q));
          seen.add(row.q);
          groupQuestions.add(row.q);
        }
        chip.onclick();
        assert.equal(rows.length,total);
      }
      header.children[1].onclick();
      assert.deepEqual(new Set(rows.map(row=>row.q)),groupQuestions);
      reset.onclick();
    }
    assert.equal(seen.size,total);
    list.children[0].children[1].children[0].onclick();
    const first=Array.from(rows,row=>row.q);
    list.children[1].children[1].children[0].onclick();
    assert.ok(rows.length>first.length && first.every(q=>rows.some(row=>row.q===q)));
    reset.onclick();
    assert.equal(rows.length,total);
  }
});

test("conditional results survive reload and appear in overview and lesson stats",()=>{
  const data=new Map();
  const first=setup(data);
  first.app.renderGrammar(first.root,"conditionals","stats");
  assert.equal(first.root.text.match(/No answers yet/g).length,6);
  first.app.recordGrammar("conditionals","zero",true);
  first.app.recordGrammar("conditionals","zero",false,{smart:true});
  first.app.recordGrammar("conditionals","first",true,{mixed:true});
  const {app,root}=setup(data);
  app.moduleHistory=id=>id==="tenses"?app.tenseHistory():app.grammarHistory(id);
  app.addOverview(root,[{id:"tenses",label:"Tenses"},{id:"conditionals",label:"Conditionals"}],item=>"#stats/"+item.id);
  assert.match(root.children[0].innerHTML,/#stats\/conditionals.*Conditionals\s*[^]*2 of 3 correct/);
  app.renderGrammar(root,"conditionals","stats");
  assert.match(root.text,/2 of 3 correct/);
  assert.match(root.text,/Zero Conditional 1 of 2 correct\s+50%/);
  assert.match(root.text,/First Conditional 1 of 1 correct\s+100%/);
});

test("Smart starts with a question for multiple lessons, without a rule screen",()=>{
  const {app,root}=setup();
  vm.runInNewContext(fs.readFileSync(require("./helpers/source.cjs")("selection"),"utf8"),app);
  app.optionOrder=choices=>choices;
  app.taskPicker.mount=(_,options)=>({...options,select:rows=>app.taskPicker.pick(rows,options.kind,options.length)});
  for(const topic of ["conditionals","articles"]){
    app.renderGrammar(root,topic,"practice");
    const start=root.children[0].children.at(-1).children.at(-1);
    assert.equal(start.disabled,true);
    assert.equal(start.textContent,"Choose a format");
    selectFormat(root,0);
    selectFormat(root,1);
    assert.equal(start.disabled,false);
    assert.match(start.textContent,/Start practice/);
    start.onclick();
    assert.match(root.text,/Question 1 of 10/);
    assert.match(root.text,/Show hint/);
    assert.match(root.text,/Check answer/);
    assert.doesNotMatch(root.text,/Learn the rule|Try it/);
  }
});
