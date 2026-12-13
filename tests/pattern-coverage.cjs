// Run with node tests/pattern-coverage.cjs
const fs = require("node:fs");
const path = require("node:path");
global.window = global;
require("../pattern-data.js");
const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["'](?:\.\/)?(vp-[\w-]+\.js)["']/gi)].map(m => m[1]);
let errors = 0;
function check(ok, label, detail) {
  if (!ok) {
    console.error(label, detail);
    errors++;
  }
  return ok;
}
check(new Set(scripts).size === scripts.length, "index.html", "duplicate data script");
for (const file of scripts) {
  const before = patterns.length;
  try {
    require("../" + file);
    check(patterns.length > before, file, "no patterns registered");
  } catch (e) {
    check(false, file, e.message.split("\n")[0]);
  }
}
const topics = ["gerund", "habits", "adapt", "future", "advice", "cause", "modal", "object", "prep"];
const base = ["choose", "build", "meaning", "situation", "transform", "builder", "dialogue"];
const categories = { doing: "+ doing", "to do": "+ to do", both: "Both · similar meaning", meaning: "Both · different meanings" };
const filled = s => typeof s === "string" && s.trim().length > 0;
const key = s => s.trim().toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ").replace(/[.!?]+$/, "");
const counts = new Map(), ids = new Set(), prompts = new Map(), totals = new Map();
check(patterns.length === 65, "Expected 65 patterns, got", patterns.length);
check(new Set(patterns.filter(p=>p.topic==="gerund").map(p=>p.verb)).size === 30, "Verb Sorting", "Expected 30 verbs");
check(Object.keys(patternTopics).length === 9, "Expected 9 topics, got", Object.keys(patternTopics).length);
for (const mode of [...base, "sort", "same", "smart"]) check(filled(patternModes[mode]), mode, "missing mode");
for (const p of patterns) {
  for (const field of ["id", "topic", "title", "level", "rule", "example", "wrong", "tip"]) {
    check(filled(p[field]), p.id, "invalid " + field);
  }
  check(!ids.has(p.id), p.id, "duplicate id");
  ids.add(p.id);
  check(topics.includes(p.topic), p.id, "unknown topic " + p.topic);
  counts.set(p.topic, (counts.get(p.topic) || 0) + 1);
  check(p.example !== p.wrong, p.id, "example and mistake are identical");
  const required = new Set(base);
  if (["gerund", "habits", "adapt"].includes(p.topic)) required.add("same");
  if (p.topic === "gerund") {
    required.add("sort");
    check(filled(p.verb) && Object.hasOwn(categories, p.category), p.id, "invalid sorting metadata");
  }
  if (!check(Array.isArray(p.tasks), p.id, "missing tasks")) continue;
  const seen = new Set();
  for (const [i, q] of p.tasks.entries()) {
    const label = p.id + " #" + (i + 1) + " " + q.kind;
    check(required.has(q.kind), label, "unexpected kind");
    seen.add(q.kind);
    totals.set(q.kind, (totals.get(q.kind) || 0) + 1);
    if (!check([q.prompt, q.answer, q.why].every(filled), label, "invalid prompt, answer or explanation")) continue;
    const previous = prompts.get(key(q.prompt));
    // Paired constructions can share a sorting card for the same verb.
    check(!previous || (q.kind === "sort" && previous.kind === "sort" && previous.answer === q.answer &&
      previous.id !== p.id), label, "duplicate prompt from " + previous?.label);
    prompts.set(key(q.prompt), { label, id: p.id, kind: q.kind, answer: q.answer });
    if (q.kind === "sort") check(q.prompt === p.verb && q.answer === categories[p.category], label, "wrong sort card");
    if (q.kind === "builder") check(!q.choices?.length && /\S\s+\S/.test(q.answer), label, "invalid sentence builder");
    const accept = q.accept ?? [];
    if (!check(Array.isArray(accept) && accept.every(filled), label, "invalid alternatives")) continue;
    // The trainer treats [] as a text field with optional accepted answers.
    if (q.choices !== undefined && !Array.isArray(q.choices)) {
      check(false, label, "choices must be an array");
    } else if (q.choices?.length || ["choose", "meaning", "same", "sort"].includes(q.kind)) {
      const options = q.choices;
      if (!check(Array.isArray(options) && options.length >= 2 && options.every(filled), label, "invalid choices")) continue;
      check(new Set(options.map(key)).size === options.length, label, "duplicate choices");
      const valid = new Set([q.answer, ...accept].map(key));
      check(options.includes(q.answer) && options.filter(s => valid.has(key(s))).length === 1, label, "expected exactly one correct choice");
    }
  }
  for (const kind of required) check(seen.has(kind), p.id, "missing " + kind);
}
for (const topic of topics) check(filled(patternTopics[topic]) && counts.has(topic), topic, "missing topic or patterns");
console.log(patterns.length, "patterns", Object.fromEntries(counts));
console.log([...totals.values()].reduce((a, b) => a + b, 0), "tasks", Object.fromEntries(totals));
console.log(prompts.size, "distinct prompts,", errors, "errors");
if (errors) process.exitCode = 1;
