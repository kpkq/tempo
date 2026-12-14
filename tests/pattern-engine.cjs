const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const source = require("node:fs").readFileSync(require.resolve("../src/patterns/pattern-engine.js"), "utf8");
const kinds = ["choose", "choose", "meaning", "sort", "same", "build", "transform", "builder", "situation", "dialogue"];
const patterns = [..."abcde"].map(id => ({
  id, topic: id === "e" ? "future" : "adapt",
  tasks: kinds.map((kind, i) => ({ kind, prompt: id + i }))
}));

function setup() {
  let now = new Date(2026, 2, 28, 18).getTime();
  const storage = new Map();
  const boot = (localStorage = {
    getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)
  }) => {
    const window = { patterns, localStorage };
    vm.runInNewContext(source, { window, Date: class extends Date { static now() { return now; } } });
    return window.patternEngine;
  };
  return { boot, advance(days) { now = new Date(2026, 2, 28 + days).getTime(); } };
}

test("smart progression, hints, mastery on separate days and regression", () => {
  const { boot, advance } = setup();
  const e = boot();
  const pick = () => e.queue(["adapt"], ["smart"], 1, "a")[0];
  assert.ok(pick().q && !pick().intro);
  for (const [stage, skill] of ["Recognition", "Recall", "Application", "Application"].entries()) {
    assert.equal(e.state("a").stage, stage);
    const { p, q } = pick();
    assert.equal(e.skill(q.kind), skill);
    e.record(p.id, q.kind, true, false, p.tasks.indexOf(q));
  }
  assert.equal(e.state("a").stage, 3);
  assert.equal(e.state("a").days, 1);
  advance(1);
  e.record("a", "dialogue", true, true, 9);
  assert.equal(e.state("a").stage, 3);
  e.record("a", "dialogue", true, false, 9);
  assert.equal(e.state("a").stage, 3);
  advance(3);
  e.record("a", "situation", true, false, 8);
  assert.equal(boot().state("a").stage, 4);
  e.record("a", "build", false, false, 5);
  assert.equal(e.state("a").stage, 3);
  assert.equal(e.state("a").days, 0);
});

test("calendar intervals, due and persistent marks", () => {
  const { boot, advance } = setup();
  const e = boot();
  let day = 0;
  for (const gap of [1, 2, 3, 5, 7, 7]) {
    e.record("a", "choose", true, false, 1);
    day += gap;
    assert.equal(e.state("a").next, new Date(2026, 2, 28 + day).getTime());
    assert.equal(e.state("a").due, false);
    advance(day);
    assert.equal(e.state("a").due, true);
  }
  e.mark("a", true);
  const restored = boot();
  assert.equal(restored.state("a").due, false);
  assert.equal(restored.queue(["adapt"], ["smart"], 3, "a").length, 0);
  restored.mark("a", false);
  assert.equal(boot().state("a").due, true);
});

test("errors, due, new, rest", () => {
  const { boot, advance } = setup();
  const e = boot();
  e.record("b", "choose", true);
  advance(1);
  e.record("d", "choose", true);
  e.record("a", "choose", false);
  assert.equal(e.queue(["adapt"], ["smart"], 4).map(x => x.p.id).join(""), "abcd");
});

test("mode rotation, filters, unique prompts and exhaustion", () => {
  const e = setup().boot();
  const rows = e.queue(["adapt"], ["choose", "build", "choose"], 50, "b");
  assert.equal(rows.map(x => x.q.kind).join(), "choose,build,choose");
  assert.ok(rows.every(x => x.p.id === "b" && !x.smart && !x.intro && x.p.tasks.includes(x.q)));
  assert.equal(e.queue(["future"], ["smart"], 2, "a").length, 0);
  const mixed = e.queue(["adapt"], ["smart", ...kinds], 100);
  assert.equal(new Set(mixed.map(x => x.q.prompt)).size, mixed.length);
  assert.equal(mixed.length, 40);
});

test("unseen variant after reload and isolated history", () => {
  const { boot } = setup();
  const e = boot();
  const pick = engine => engine.queue(["adapt"], ["choose"], 1, "a")[0].q;
  const first = pick(e);
  e.record("a", first.kind, true, false, patterns[0].tasks.indexOf(first));
  assert.notEqual(pick(boot()), first);
  e.history()[0].correct = false;
  assert.equal(e.history()[0].correct, true);
  assert.equal(boot().history()[0].skill, "Recognition");
});

test("blocked reads, quota errors and malformed JSON", () => {
  const { boot } = setup();
  for (const storage of [{}, { getItem: () => null, setItem() { throw Error(); } }]) {
    const e = boot(storage);
    e.record("a", "build", false);
    e.mark("a", true);
    assert.ok(e.temporary() && e.state("a").marked);
    assert.equal(e.history().length, 1);
  }
  assert.equal(boot({ getItem: () => "{" }).history().length, 0);
});

test("practice formats keep every variant and separate typed answers from options", () => {
  const window = {};
  window.window = window;
  require("../tools/banks.cjs").load(window);
  vm.runInNewContext(source, window);
  const engine = window.patternEngine;
  const seen = new Set();
  for (const p of window.patterns) {
    for (const mode of Object.keys(engine.formats)) {
      for (const {q} of engine.queue([p.topic], [mode], 30, p.id)) {
        assert.ok(!seen.has(q));
        seen.add(q);
        if (mode === "writeForm") assert.ok(!q.choices?.length);
        if (mode === "selectForm") assert.ok(q.choices?.length);
        if (["meaning","sort","builder"].includes(mode)) assert.equal(q.kind, mode);
      }
    }
  }
  assert.equal(seen.size, window.patterns.flatMap(p => p.tasks).length);
});

test("question sets respect format filters, distinct histories and known marks", () => {
  const { boot } = setup();
  const e = boot();
  const picker = {kind:"smart",select:rows=>rows.slice(0,5)};
  const select = () => e.select(patterns, ["writeForm"], picker);
  const first = select();
  assert.equal(first.length,5);
  assert.ok(first.every(({q,intro})=>e.format(q)==="writeForm" && !intro));
  const {p,q}=first[0];
  e.record(p.id,q.kind,false,false,p.tasks.indexOf(q));
  picker.kind="errors";
  picker.select=rows=>rows.filter(r=>r.history.at(-1)?.correct===false);
  assert.deepEqual([...select()].map(x=>x.q.prompt),[q.prompt]);
  assert.equal(e.select(patterns, ["builder"], picker).length,0);
  e.mark(p.id,true);
  assert.equal(select().length,0);
});
