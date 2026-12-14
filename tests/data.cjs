const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const banks = require("../tools/banks.cjs").load({});

test("every data bank is declared once and every browser dependency exists", () => {
  const files = Object.values(require("../data/manifest.json")).flat();
  const actual = fs.readdirSync(path.join(root,"data"),{recursive:true})
    .filter(f=>f.endsWith(".json") && f!=="manifest.json").map(f=>f.replaceAll("\\","/"));
  assert.deepEqual(files.sort(),actual.sort());
  for (const [,file] of read("index.html").matchAll(/(?:src|href)="(src\/.+?)"/g)) assert.ok(read(file));
  for (const [,file] of read("src/start.js").matchAll(/^import "(.+?)";/gm)) assert.ok(read("src/"+file));
});

test("lesson questions and vocabulary contain all fields needed by practice", () => {
  for (const topic of ["articles","conditionals"]) {
    const prompts = new Set();
    for (const lesson of banks[topic]) {
      if (topic==="conditionals") assert.ok(lesson.timeline);
      for (const q of lesson.questions) {
        assert.ok(!prompts.has(q.sentence));
        prompts.add(q.sentence);
        assert.equal(q.sentence.split("___").length,2);
        assert.ok(q.options[q.answer] && q.why);
        assert.equal(q.options.length,q.errors.length);
        if (topic==="conditionals") assert.ok(q.verb);
      }
    }
  }
  assert.equal(new Set(banks.chunks.map(c=>c.id)).size,banks.chunks.length);
  for (const c of banks.chunks) {
    assert.ok(c.pattern && c.note && c.phrase && c.meaning && c.variants[0].phrase);
    assert.equal(c.examples.length,2);
    for (const ex of c.examples) assert.ok(ex.answer && ex.text.includes("___"));
  }
});
