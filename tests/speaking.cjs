const { test } = require("node:test");
const assert = require("node:assert/strict");
const app = global.window = { extraModes: [] };
require("../tools/banks.cjs").load(window);

test("Situation offers four complete replies and the retired mode is absent", () => {
  const names = new Set(app.lessons.map(l => l.name));
  assert.ok(!app.extraModes.some(m=>m.id==="same"));
  const mode = app.extraModes.find(m => m.id === "situation");
  assert.equal(mode.questions.length, 120);
  for (const q of mode.questions) {
    assert.ok(q.verb && !q.prompt.includes("___"), q.prompt);
    assert.doesNotMatch(q.prompt, /\?|\b(?:do|does|did|am|is|are|was|were|has|have|had|been|will)\b/i);
    if (q.clue) assert.ok(q.context.includes(q.clue), q.prompt);
    assert.equal(q.options.length, 4);
    assert.equal(q.optionTenses[q.answer], q.skill);
    const tenses = q.options.map(option => q.optionTenses[option]);
    assert.ok(tenses.every(t => names.has(t)));
    assert.equal(new Set(tenses).size, 4);
    assert.ok(q.options.every(o => o.includes(" ") && /[.!?]$/.test(o)));
  }
});

test("Situation instructions and hints never model the answer before checking", () => {
  const fs = require("node:fs");
  const vm = require("node:vm");
  const source = require("./helpers/source.cjs");
  const mode = app.extraModes.find(m => m.id === "situation");
  const nodes = [];
  const document = {
    createElement(tag) {
      const node = {tag, setAttribute() {}, append(text) {
        if (typeof text === "string") this.textContent += text;
      }};
      nodes.push(node);
      return node;
    }
  };
  const window = {...app, optionOrder:options => options};
  for (const file of ["integration","extra-ui"]) {
    vm.runInNewContext(fs.readFileSync(source(file),"utf8"), {window,document});
  }
  for (const q of mode.questions) {
    nodes.length = 0;
    const saved = {...q, prompt:"What will already have happened by noon?"};
    window.showExtraQuestion({append(){},replaceChildren(){}},{mode,q:saved},0,10);
    const task = nodes.find(n=>n.className === "situation-task");
    assert.equal(task.textContent, q.prompt);
    const hint = nodes.find(n=>n.className === "secondary");
    for (let i=0; i<5 && !hint.disabled; i++) hint.onclick();
    assert.ok(hint.disabled);
    const lines = nodes.filter(n=>n.tag === "li").map(n=>n.textContent);
    assert.ok(lines.length >= 2);
    const lesson = app.lessons.find(l=>l.name === q.skill);
    for (const line of lines) {
      for (const leak of [q.answer, q.skill, lesson.example, lesson.summary, lesson.rules[q.rule].title]) {
        assert.ok(!line.includes(leak), q.prompt + " / " + line);
      }
      assert.doesNotMatch(line,/\b(?:will|have|has|had|been|was|were|am|is|are)\b/i);
    }
    const words = s => s.toLowerCase().match(/[a-z]+/g);
    const given = words([q.context,task.textContent,...lines].join(" "));
    for (const aux of words(q.answer).filter(w=>/^(?:will|have|has|had|been|was|were|am|is|are)$/.test(w))) {
      if (q.options.filter(o=>words(o).includes(aux)).length === 1) {
        assert.ok(!given.includes(aux),q.prompt + " / " + aux);
      }
    }
  }
});

test("Train and studio prompts leave the sequence of events to the learner", () => {
  const {questions} = app.extraModes.find(m => m.id === "situation");
  const train = questions.find(q=>q.answer === "The train will have departed.");
  const studio = questions.find(q=>q.answer === "They were recording a podcast.");
  assert.match(train.context,/11:50/);
  assert.match(train.context,/noon tomorrow/);
  assert.match(studio.context,/REC light/);
  assert.match(studio.context,/Yesterday at noon/);
  for (const q of [train,studio]) {
    assert.doesNotMatch(q.context + " " + q.prompt,/\b(?:will|have|was|were|in progress|halfway through|already|had been)\b/i);
  }
});
