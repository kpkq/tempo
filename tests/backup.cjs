const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const code=require("node:fs").readFileSync(require.resolve("../src/progress/backup.js"),"utf8");

function device() {
  const values=new Map();
  const localStorage={
    getItem:k=>values.get(k)??null,
    setItem:(k,v)=>values.set(k,v),
    removeItem:k=>values.delete(k)
  };
  const window={};
  vm.runInNewContext(code,{window,localStorage,structuredClone});
  return {api:window.tempoBackup,values,localStorage};
}
const row={id:"zero",at:1000,correct:true};
const chunk={mode:"cloze",correct:0,attempts:1,days:0,next:0,last:100,closed:[],marked:true};
const chunkKey="engapp.chunks.v1";
test("partial and foreign backups are rejected before writes",()=>{
  const {api,values}=device();
  const b=api.read();
  for(const item of [{...b,app:"pappuga"},{...b,version:2},{...b,data:{}},
    {...b,data:{...b.data,articles:[{}]}}]) {
    assert.throws(()=>api.parse(JSON.stringify(item)));
    assert.throws(()=>api.apply(item,"replace"));
  }
  assert.throws(()=>api.parse("{"));
  assert.equal(values.size,0);
});
test("merge is repeatable and uses current phrase state, marks and preferences",()=>{
  const {api,values}=device();
  values.set(chunkKey,JSON.stringify({session:{index:1},items:[["one",chunk]]}));
  values.set("tempo.chunkTrainer.dailyLimit","8");
  const b=api.read();
  assert.ok(!("session" in b.data.chunks));
  b.data.limit=10;
  b.data.conditionals.push(row);
  b.data.chunks.items[0][1]={...chunk,last:200,attempts:2,marked:false};
  b.data.patterns.marked.push("gerund-avoid");
  for(let i=0;i<2;i++) api.apply(b,"merge");
  const d=api.read().data;
  assert.equal(d.limit,8);
  assert.equal(d.conditionals.length,1);
  assert.equal(d.patterns.marked.length,1);
  assert.equal(d.chunks.items[0][1].attempts,2);
  assert.equal(d.chunks.items[0][1].marked,true);
  assert.equal(JSON.parse(values.get(chunkKey)).session.index,1);
});
test("replacement removes stale local data and preserves unrelated keys",()=>{
  const {api,values}=device();
  const b=api.read();
  values.set("other-app","ok");
  values.set("tempo.chunkTrainer.dailyLimit","5");
  values.set(chunkKey,JSON.stringify({session:{index:1},items:[["one",chunk]]}));
  b.data["other-app"]="unexpected";
  api.apply(b,"replace");
  assert.equal(values.get("other-app"),"ok");
  assert.equal(values.has("tempo.chunkTrainer.dailyLimit"),false);
  assert.equal(JSON.parse(values.get(chunkKey)).session,null);
});
test("storage failure rolls back completed writes",()=>{
  const {api,localStorage,values}=device();
  values.set("tempo.chunkTrainer.dailyLimit","9");
  const b=api.read();
  b.data.limit=null;b.data.conditionals.push(row);
  const write=localStorage.setItem;
  let n=0;
  localStorage.setItem=(k,v)=>{if(++n===3)throw Error("quota");write(k,v)};
  assert.throws(()=>api.apply(b,"replace"),/restored/);
  assert.deepEqual([...values],[["tempo.chunkTrainer.dailyLimit","9"]]);
});

test("merging dated phrase attempts preserves both devices without duplicating them",()=>{
  const {api,values}=device();
  const local={...chunk,history:[{at:100,correct:false}]};
  values.set(chunkKey,JSON.stringify({items:[["one",local]]}));
  const backup=api.read();
  backup.data.chunks.items=[["one",{...chunk,last:200,correct:1,history:[{at:200,correct:true}]}]];
  api.apply(backup,"merge");
  api.apply(backup,"merge");
  const merged=JSON.parse(values.get(chunkKey)).items[0][1];
  assert.equal(merged.attempts,2);
  assert.equal(merged.correct,1);
  assert.deepEqual(merged.history.map(a=>a.at),[100,200]);
});
