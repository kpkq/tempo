const assert = require("node:assert/strict");
const { test } = require("node:test");
const vm = require("node:vm");
const source = require("node:fs").readFileSync(require.resolve("../src/vocabulary/chunk-engine.js"), "utf8");
const ids = ["a", "b", "c", "d", "e", "f"];
const chunks = ids.map(id => ({
  id, phrase: "take a break", meaning: "stop working for a short time",
  examples: [
    { text: "Let's ___.", answer: "take a break" },
    { text: "She ___ at noon.", answer: "took a break" }
  ],
  variants: [{ phrase: "have a rest", meaning: "relax for a while" }]
}));

function setup() {
  let now = new Date(2026, 2, 28, 23, 59).getTime();
  const storage = {
    getItem(key) { return this[key] ?? null; },
    setItem(key, value) { this[key] = value; }
  };
  function boot() {
    const window = { chunks, localStorage: storage };
    vm.runInNewContext(source, { window, Date: class extends Date { static now() { return now; } } });
    return window.chunkEngine;
  }
  const engine = boot();
  return {
    engine, boot, storage,
    day: n => { now = new Date(2026, 2, 28 + n).getTime(); },
    answer: (id, correct = true, hinted = false) => engine.record(engine.task(id), correct, hinted)
  };
}

test("hints hold the stage, errors reset it and examples alternate", () => {
  const { engine: e, answer } = setup();
  assert.equal(e.state("a").status, "new");
  assert.equal(e.task("a").prompt, "Let's ___.");
  answer("a", true, true);
  assert.equal(e.state("a").days, 0);
  assert.equal(e.state("a").due, true);
  assert.equal(e.task("a").answer, "took a break");
  answer("a");
  assert.equal(e.task("a").prompt, chunks[0].meaning);
  answer("a", false);
  assert.equal(e.state("a").status, "error");
  assert.equal(e.state("a").mode, "cloze");
  assert.equal(e.state("a").days, 0);
  answer("a");
  assert.equal(e.state("a").days, 1);
  assert.equal(e.state("a").correct, 3);
  assert.equal(e.state("a").attempts, 4);
});

test("both forms must be produced unaided and stay closed", () => {
  const { engine: e, answer, day, boot } = setup();
  answer("a");
  answer("a");
  assert.equal(e.state("a").days, 1);
  assert.equal(e.task("a").answer, "have a rest");
  day(1);
  answer("a", true, true);
  assert.equal(e.state("a").days, 1);
  assert.equal(e.task("a").variant, 1);
  answer("a");
  day(3);
  answer("a", true, true);
  answer("a");
  assert.equal(boot().state("a").status, "known");
  answer("a", true, true);
  assert.equal(e.state("a").status, "learning");
  assert.equal(e.task("a").variant, 1);
  answer("a");
  assert.equal(e.state("a").status, "known");
});

test("local midnight intervals cap at one week", () => {
  const { engine: e, day, answer } = setup();
  let n = 0;
  for (const interval of [1, 2, 3, 5, 7, 7]) {
    answer("a");
    n += interval;
    assert.equal(e.state("a").next, new Date(2026, 2, 28 + n).getTime());
    assert.equal(e.state("a").due, false);
    day(n);
    assert.equal(e.state("a").due, true);
  }
});

test("smart reserves new slots, counts globally and prioritizes errors then reviews", () => {
  const { engine: e, day, answer, boot } = setup();
  answer("a", false);
  answer("b");
  assert.equal(e.queue(["c"], "smart", 2, 2).length, 0);
  assert.equal(e.queue(["c"], "new", 2, 2).length, 1);
  day(1);
  answer("c");
  assert.equal(e.queue(ids, "smart", 1, 0)[0], "a");
  assert.equal(e.queue(ids, "due", 1)[0], "b");
  assert.equal(e.queue(ids, "due", 2).length, 2);
  const picked = e.queue(ids, "smart", 3, 2);
  assert.ok(picked.includes("a") && picked.includes("b") && !picked.includes("c"));
  assert.equal(picked.length, 3);
  e.mark("a", true);
  assert.equal(boot().state("a").status, "known");
  assert.equal(e.queue([...ids, "b", "missing"], "all", 20).length, 5);
  e.mark("a", false);
  assert.equal(e.queue(ids, "errors", 10)[0], "a");
});

test("session snapshots survive reload, edits and clearing", () => {
  const { engine: e, boot } = setup();
  const session = { tasks: [e.task("a")], index: 0 };
  e.save(session);
  session.index++;
  e.load().tasks.pop();
  assert.equal(e.load().tasks.length, 1);
  assert.equal(boot().load().index, 0);
  e.save(null);
  assert.equal(boot().load(), null);
});

test("invalid storage and read/write failures leave practice functional", () => {
  const { storage, boot } = setup();
  storage.getItem = () => "{";
  assert.equal(boot().load(), null);
  storage.setItem = () => { throw Error("quota"); };
  const e = boot();
  e.record(e.task("a"), true, false);
  assert.equal(e.temporary(), true);
  assert.equal(e.state("a").days, 1);
  storage.getItem = () => { throw Error("blocked"); };
  const memory = boot();
  memory.save({ index: 2 });
  assert.equal(memory.temporary(), true);
  assert.equal(memory.load().index, 2);
});
test("mix rotates in selection order and skips exhausted pools", () => {
  const { engine: e, answer } = setup();
  answer("a", false);
  answer("b");
  answer("c");
  const result = e.mix(ids, ["errors", "new", "due"], 5);
  assert.deepEqual(Array.from(result, id => e.state(id).status),
    ["error", "new", "learning", "new", "learning"]);
  assert.equal(e.mix(ids, [], 5).length, 0);
  assert.equal(e.mix(ids, ["new", "due"], 0).length, 0);
});

test("mix skips duplicates across overlapping queues and fills remaining slots", () => {
  const { engine: e } = setup();
  e.mark("f", true);
  const modes = ["errors", "new", "smart", "all"];
  assert.deepEqual([...e.mix(ids, modes, 10)].sort(), ids.slice(0, 5));
  const limited = e.mix(ids, modes, 3);
  assert.equal(limited.length, 3);
  assert.equal(new Set(limited).size, 3);
});

test("mix keeps the daily cap specific to smart, including single-mode sessions", () => {
  const { engine: e, answer } = setup();
  answer("a", false);
  assert.deepEqual([...e.mix(ids, ["smart"], 5, 1)], ["a"]);
  assert.deepEqual([...e.mix(ids, ["smart", "errors"], 5, 1)], ["a"]);
  assert.equal(e.mix(ids, ["smart", "new"], 5, 1).length, 5);
  assert.equal(e.mix(ids, ["new"], 5, 1).length, 5);
});

test("shared picker retains item histories through reload, filters marks and caps smart only", () => {
  const { engine:e,boot,answer }=setup();
  answer("a",false);
  answer("a",true,true);
  e.mark("b",true);
  const restored=boot();
  const picker={kind:"smart",select:rows=>{
    assert.equal(rows.length,1);
    assert.deepEqual([...rows[0].history].map(a=>[a.correct,a.hinted]),[[false,false],[true,true]]);
    return rows;
  }};
  assert.deepEqual([...restored.select(ids,picker,1)],["a"]);
  assert.equal(restored.select(ids,{kind:"all",select:rows=>rows},1).length,5);
});
