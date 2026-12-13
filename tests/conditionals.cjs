const fs=require("node:fs");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const {test}=require("node:test");

function setup(data=new Map()) {
  const element=()=>({
    children:[], style:{},
    append(...items){this.children.push(...items)},
    replaceChildren(...items){this.children=items},
    focus(){},
    get text(){return this.children.map(item=>item.text ?? item).join(" ")}
  });
  const app={document:{createElement:element},chunks:[],scrollTo(){},
    localStorage:{getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)}};
  app.window=app;
  for(const name of ["conditionals","grammar","library","stats"])
    vm.runInNewContext(fs.readFileSync(require.resolve("../"+name+".js"),"utf8"),app);
  return {app,root:element()};
}

test("all six conditional types have five distinct choices with aligned feedback",()=>{
  const {app}=setup();
  assert.equal(app.conditionals.length,6);
  for(const section of app.conditionals){
    assert.equal(section.questions.length,5);
    for(const q of section.questions){
      assert.equal(q.options.length,5);
      assert.equal(new Set(q.options).size,5);
      assert.equal(q.errors.length,5);
      assert.ok(q.options[q.answer]);
      q.errors.forEach((reason,i)=>assert.equal(Boolean(reason),i!==q.answer));
    }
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
