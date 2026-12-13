// Run with node tests/coverage.cjs
global.window = global;
window.usageBank = {};
window.extraModes = [];
require("../theory.js");

let failures = 0;
function check(ok, where, reason) {
  if (!ok) {
    failures++;
    console.error(where, reason);
  }
  return ok;
}
function load(file) {
  try {
    require("../" + file + ".js");
    return true;
  } catch (error) {
    return check(false, file, error.message);
  }
}
const filled = value => typeof value === "string" && value.trim().length > 0;
function unique(map, value, where) {
  const key = value.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").trim();
  if (check(!map.has(key), where, "duplicates " + map.get(key))) map.set(key, where);
}
const names = new Set(lessons.map(l => l.name));
const expected = lessons.reduce((n, l) => n + l.uses.length, 0);
check(expected === 37 && names.size === lessons.length, "theory", "expected 37 uses and distinct lessons");
for (const part of ["present", "past", "future", "perfect"]) {
  const before = new Map(Object.entries(usageBank));
  if (!load("uses-" + part)) continue;
  for (const [name, groups] of Object.entries(usageBank)) {
    check(names.has(name), name, "unknown lesson");
    check(!before.has(name) || before.get(name) === groups, name, "overwritten by " + part);
  }
}
const sentences = new Map();
const prompts = new Map();
let complete = 0;
for (const { name, uses } of lessons) {
  const groups = usageBank[name];
  if (!check(Array.isArray(groups), name, "missing groups")) continue;
  check(groups.length === uses.length, name, "expected " + uses.length + " groups, got " + groups.length);
  for (const [i, use] of uses.entries()) {
    const label = name + " / " + use.title;
    const rows = groups[i];
    if (!check(Array.isArray(rows), label, "missing group")) continue;
    const start = failures;
    check(rows.length === 10, label, "expected 10 rows, got " + rows.length);
    for (const [j, row] of rows.entries()) {
      const where = label + " #" + (j + 1);
      if (!check(filled(row), where, "empty or invalid row")) continue;
      const fields = row.split("|");
      if (!check(fields.length === 3 && fields.every(filled), where, row)) continue;
      const [sentence, verb] = fields;
      const parts = /^([^\[\]]*)\[([^\[\]]+)\]([^\[\]]*)$/u.exec(sentence);
      if (!check(parts && filled(parts[2]) && /[a-z]/i.test(parts[2]), where, sentence)) continue;
      check(/^[a-z]+(?:[ -][a-z]+)*$/i.test(verb), where, "invalid verb " + verb);
      unique(sentences, parts.slice(1).join(""), where);
      unique(prompts, parts[1] + "___" + parts[3] + "|" + verb, where);
    }
    if (start === failures) complete++;
  }
}
console.log(complete + "/" + expected + " valid groups,", sentences.size, "distinct sentences");

const ids = new Map();
const sources = {
  corrections: ["transform"],
  stories: ["story", "dialogue"],
  speaking: ["situation", "qa", "same"],
  "visual-drills": ["visual", "verbs"]
};
for (const [file, required] of Object.entries(sources)) {
  const start = extraModes.length;
  if (load(file)) for (const id of required) {
    check(extraModes.slice(start).some(m => m.id === id), file, "missing mode " + id);
  }
}
for (const mode of extraModes) {
  const { id, title, description, questions } = mode;
  if (!check([id, title, description].every(filled), id, "invalid mode metadata")) continue;
  unique(ids, id, id);
  if (!check(Array.isArray(questions) && questions.length, id, "missing questions")) continue;
  const seen = new Map();
  for (const [i, q] of questions.entries()) {
    const where = id + " #" + (i + 1);
    if (!check(q && [q.prompt, q.answer, q.why].every(filled), where, "missing prompt, answer or explanation")) continue;
    unique(seen, q.prompt, where);
    const lesson = lessons.find(l => l.name === q.skill);
    if (id === "verbs") {
      check(q.skill === "Irregular verbs" && q.use === null, where, "invalid verb category");
    } else {
      check(lesson && Number.isInteger(q.use) && lesson.uses[q.use], where, "invalid skill/use " + q.skill + "/" + q.use);
    }
    if (q.accept !== undefined) check(Array.isArray(q.accept) && q.accept.every(filled), where, "invalid alternatives");
    if (id === "visual") check(q.timeline === q.skill && q.answer === q.skill, where, "timeline mismatch");
    if (["story", "dialogue", "same"].includes(id)) check(filled(q.group), where, "missing group");
    if (id !== "visual") check(filled(q.context), where, "missing context");
    if (["story", "dialogue", "visual"].includes(id) || q.options !== undefined) {
      check(Array.isArray(q.options) && q.options.length >= 2 && q.options.every(filled) &&
        new Set(q.options).size === q.options.length && q.options.includes(q.answer), where, "invalid options");
    }
  }
  console.log(id, questions.length, "questions");
}
console.log(ids.size, "modes,", failures, "errors");
if (failures) process.exitCode = 1;
