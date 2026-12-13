const {test} = require("node:test");
const assert = require("node:assert/strict");
const element = tag => ({
  tag, attrs: {}, children: [],
  setAttribute(name, value) { this.attrs[name] = value; },
  append(...items) { this.children.push(...items); }
});
global.document = {createElement: element, createElementNS: (_, tag) => element(tag)};
global.window = {extraModes: []};
for (const name of ["theory", "visual-drills", "alternatives-visual-drills", "timeline"]) require("../" + name);

test("Timeline Challenge has twelve distinct diagrams with axis labels only", () => {
  const {questions} = window.extraModes.find(mode => mode.id === "visual");
  const names = window.lessons.map(l => l.name);
  assert.deepEqual(questions.map(q => q.answer).sort(), [...names].sort());
  const descriptions = new Set();
  for (const q of questions) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.every(name => names.includes(name)));
    assert.equal(q.timeline, q.answer);
    assert.equal(q.context, undefined);
    const diagram = window.timeline(q.timeline, {challenge: true});
    assert.equal(diagram.children.length, 1);
    const [svg] = diagram.children;
    assert.equal(svg.tag, "svg");
    const description = svg.attrs["aria-label"];
    assert.ok(description && !names.some(name => description.includes(name)));
    descriptions.add(description);
    assert.deepEqual(svg.children.filter(el => el.tag === "text").map(el => el.textContent), ["Past","Now","Future"]);
    assert.equal(window.timeline(q.timeline).children[1].tag, "figcaption");
  }
  assert.equal(descriptions.size, 12);
});
