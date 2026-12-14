(() => {
  "use strict";

  const key = "engapp.patterns.v1";
  const intervals = [1, 2, 3, 5, 7];
  const stages = ["Recognition", "Recall", "Application", "Application", "Application"];
  const progress = new Map();
  const attempts = [];
  const marked = new Set();
  let temporary = false;

  function skill(kind) {
    if (["choose", "meaning", "sort", "same"].includes(kind)) return "Recognition";
    if (["build", "transform", "builder"].includes(kind)) return "Recall";
    return "Application";
  }

  function midnight(at, offset = 0) {
    const d = new Date(at);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset).getTime();
  }

  // Replay the same transitions on reload so history and progress stay in sync.
  function apply(event) {
    const { id, correct, hinted, at, taskIndex } = event;
    const item = progress.get(id) || { stage: 0, days: 0, seen: new Map() };
    item.error = !correct;
    if (!correct) {
      item.stage = Math.max(0, item.stage - 1);
      item.days = 0;
      item.lastDay = null;
    } else if (!hinted) {
      const today = midnight(at);
      if (item.lastDay !== today) item.days++;
      item.lastDay = today;
      // Repeating a multiple-choice exercise alone cannot establish mastery.
      const ceiling = {Recognition:1, Recall:2, Application:item.days >= 3 ? 4 : 3};
      const cap = ceiling[skill(event.kind)];
      if (item.stage < cap) item.stage++;
    }
    item.next = midnight(at, intervals[Math.max(0, Math.min(item.days, 5) - 1)]);
    attempts.push(event);
    item.last = attempts.length;
    item.seen.set(taskIndex, item.last);
    progress.set(id, item);
  }

  function restore() {
    let raw;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      temporary = true;
      return;
    }
    if (!raw) return;
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return;
    }
    if (Array.isArray(data?.marked)) {
      for (const id of data.marked) if (typeof id === "string") marked.add(id);
    }
    if (!Array.isArray(data?.history)) return;
    for (const e of data.history) {
      if (typeof e?.id === "string" && typeof e.kind === "string" &&
          typeof e.correct === "boolean" && typeof e.hinted === "boolean" &&
          Number.isFinite(e.at) && Number.isInteger(e.taskIndex)) apply(e);
    }
  }

  function save() {
    if (temporary) return;
    try {
      window.localStorage.setItem(key, JSON.stringify({ marked: [...marked], history: attempts }));
    } catch {
      temporary = true;
    }
  }

  function state(id) {
    const item = progress.get(id);
    const next = marked.has(id) ? 0 : item?.next || 0;
    return { stage: item?.stage || 0, marked: marked.has(id), due: next > 0 && next <= Date.now(),
      next, days: item?.days || 0 };
  }

  function mark(id, known) {
    if (known) marked.add(id);
    else marked.delete(id);
    save();
  }

  function record(id, kind, correct, hinted = false, taskIndex = -1) {
    apply({ id, kind, correct: !!correct, hinted: !!hinted, at: Date.now(), skill: skill(kind), taskIndex });
    save();
  }

  // Preserve task kinds for scheduling and history while grouping by response format.
  const formats = {
    selectForm:"Choose the form", writeForm:"Write the answer", meaning:"Choose the meaning",
    builder:"Build a sentence", sort:"Sort verbs"
  };
  function format(q) {
    if (["meaning","sort","builder"].includes(q.kind)) return q.kind;
    return q.choices?.length ? "selectForm" : "writeForm";
  }

  function queue(topicIds, modeIds, count = 10, focusId, scope, adaptive = false) {
    const topics = new Set(topicIds);
    const modes = [...new Set(modeIds)];
    const pool = [];
    for (const p of window.patterns) {
      if (!topics.has(p.topic) || marked.has(p.id) || (focusId && focusId !== p.id) ||
          (scope && !scope.has(p.id))) continue;
      const item = progress.get(p.id);
      const s = state(p.id);
      const rank = item?.error ? 0 : s.due ? 1 : !item ? 2 : 3;
      const tasks = p.tasks.map((q, i) => ({ q, last: item?.seen.get(i) || 0, tie: Math.random() }));
      tasks.sort((a, b) => a.last - b.last || a.tie - b.tie);
      pool.push({ p, tasks, rank, stage: s.stage, last: item?.last || 0, used: 0, tie: Math.random() });
    }

    const result = [];
    const prompts = new Set();
    count = Math.floor(count);
    while (result.length < count) {
      const before = result.length;
      for (const mode of modes) {
        const smart = adaptive || mode === "smart";
        // Give each construction a turn before drawing another variant.
        pool.sort((a, b) => a.used - b.used || (smart && a.rank - b.rank) ||
          a.last - b.last || a.tie - b.tie);
        for (const row of pool) {
          const { p, tasks, stage, used } = row;
          const eligible = tasks.filter(({ q }) => !prompts.has(q.prompt) && (mode === "smart" || format(q) === mode || q.kind === mode));
          if (!eligible.length) continue;
          const target = stages[Math.min(4, stage + used)];
          const { q } = (smart && eligible.find(t => skill(t.q.kind) === target && t.q.kind !== "sort")) ||
            (smart && eligible.find(t => skill(t.q.kind) === target)) || eligible[0];
          result.push({ p, q, intro: smart && stage === 0 && used === 0, smart });
          prompts.add(q.prompt);
          row.used++;
          break;
        }
        if (result.length >= count) break;
      }
      if (before === result.length) break;
    }
    return result;
  }

  function select(items, modes, picker) {
    const adaptive = picker.kind === "smart";
    const scope = new Set(items.map(p => p.id));
    const rows = queue(items.map(p => p.topic), modes, Infinity, null, scope, adaptive);
    // Two patterns can share a sorting prompt. Treat it as one question.
    const byPrompt = new Map(rows.map(row => {
      row.id = row.q.prompt;
      row.history = [];
      return [row.id, row];
    }));
    const patterns = new Map(window.patterns.map(p => [p.id, p]));
    for (const attempt of attempts) {
      const task = patterns.get(attempt.id)?.tasks[attempt.taskIndex];
      byPrompt.get(task?.prompt)?.history.push(attempt);
    }
    const introduced = new Set();
    return picker.select(rows).map(({p, q}) => {
      const intro = adaptive && !state(p.id).stage && !introduced.has(p.id);
      introduced.add(p.id);
      return {p, q, intro, smart:adaptive};
    });
  }

  restore();
  window.patternEngine = { state, mark, record, queue, select, format, formats, skill,
    temporary: () => temporary, history: () => attempts.map(e => ({ ...e })) };
})();
