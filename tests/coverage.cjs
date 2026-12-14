// Run with node tests/coverage.cjs
global.window = global;
require("../tools/banks.cjs").load(window);

let failures = 0;
function check(ok, where, reason) {
  if (!ok) {
    failures++;
    console.error(where, reason);
  }
  return ok;
}
const filled = value => typeof value === "string" && value.trim().length > 0;
function unique(map, value, where) {
  const key = value.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").trim();
  if (check(!map.has(key), where, "duplicates " + map.get(key))) map.set(key, where);
}
const names = new Set(lessons.map(l => l.name));
const expected = lessons.reduce((n, l) => n + l.rules.length, 0);
check(expected === 42 && names.size === lessons.length, "theory", "expected 42 rules and distinct lessons");
const sentences = new Map(), prompts = new Map(), questionIds = new Map();
let complete = 0;
for (const {name,rules} of lessons) {
  for (const [i,rule] of rules.entries()) {
    const label = name + " / " + rule.title;
    const rows = combineCases.filter(q => q.skill === name && q.rule === i);
    const start = failures;
    const supplemental = [presentCases,pastCases,futureCases].flatMap(bank => bank[name] || []).filter(row => row[12] === i);
    const extraOnly = i >= 3 && ["Present Simple","Present Continuous","Past Continuous","Past Perfect"].includes(name);
    check(extraOnly ? supplemental.length > 0 : rows.length >= 10, label,
      extraOnly ? "missing supplemental exercise" : "expected at least ten questions");
    for (const q of rows) {
      const where = q.id;
      check([q.id,q.verb,q.sentence,q.form,q.why].every(filled), where, "missing metadata");
      unique(questionIds, q.id, label);
      check(q.sentence.split("___").length === 2, where, "expected one gap");
      unique(sentences, q.sentence.replace(/___ \([^)]+\)/,q.form),where);
      unique(prompts, q.sentence,where);
      check(q.options.length === 4 && new Set(q.options).size === 4 && q.options.every(t=>names.has(t)),where,"invalid choices");
      check(q.forms.length === 4 && new Set(q.forms).size === 4 && q.forms[q.options.indexOf(name)] === q.form,where,"misaligned forms");
      for (const f of q.forms) if(f!==q.form) check(filled(q.errors[f]),where,"missing feedback for "+f);
    }
    if (start === failures) complete++;
  }
}
check(questionIds.size === combineCases.length,"combine","unknown tense or rule");
console.log(complete + "/" + expected + " valid groups,", sentences.size, "distinct sentences");

const ids = new Map();
for (const id of ["transform","situation","qa","visual"]) {
  check(extraModes.some(m => m.id === id), id, "missing mode");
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
    check(lesson && Number.isInteger(q.rule) && lesson.rules[q.rule], where, "invalid skill/rule " + q.skill + "/" + q.rule);
    if (q.accept !== undefined) check(Array.isArray(q.accept) && q.accept.every(filled), where, "invalid alternatives");
    if (id === "visual") check(q.timeline === q.skill && q.answer === q.skill, where, "timeline mismatch");
    if (id !== "visual") check(filled(q.context), where, "missing context");
    if (id === "visual" || q.options !== undefined) {
      check(Array.isArray(q.options) && q.options.length >= 2 && q.options.every(filled) &&
        new Set(q.options).size === q.options.length && q.options.includes(q.answer), where, "invalid options");
    }
  }
  console.log(id, questions.length, "questions");
}
console.log(ids.size, "modes,", failures, "errors");
if (failures) process.exitCode = 1;
