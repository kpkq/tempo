(() => {
  "use strict";

  const key = "engapp.chunks.v1";
  const intervals = [1, 2, 3, 5, 7];
  const progress = new Map();
  let session = null;
  let temporary = false;

  function persist() {
    if (temporary) return;
    try {
      window.localStorage.setItem(key, JSON.stringify({ items: [...progress], session }));
    } catch {
      temporary = true;
    }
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
    if (!Array.isArray(data?.items)) return;
    for (const pair of data.items) {
      if (!Array.isArray(pair)) continue;
      const [id, p] = pair;
      if (Array.isArray(p?.closed) && [p.attempts, p.correct, p.days, p.next].every(Number.isFinite)
          && ["cloze", "produce"].includes(p.mode)) progress.set(id, p);
    }
    session = data.session ?? null;
  }
  restore();

  function entry(id) {
    return progress.get(id) || {
      attempts: 0, correct: 0, days: 0, next: 0, mode: "cloze",
      closed: [], marked: false, error: false
    };
  }

  function midnight(ts, offset = 0) {
    const d = new Date(ts);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset).getTime();
  }

  function state(id) {
    const p = entry(id);
    const { days, attempts, correct, mode } = p;
    let status = "learning";
    if (p.marked) status = "known";
    else if (!attempts) status = "new";
    else if (p.error) status = "error";
    else if (days >= 3 && p.closed[0] && p.closed[1]) status = "known";
    const next = p.marked ? 0 : p.next;
    const due = !p.marked && attempts > 0 && Date.now() >= next;
    return { status, due, days, next, attempts, correct, mode };
  }

  function task(id) {
    const chunk = window.chunks.find(c => c.id === id);
    if (!chunk) return null;
    const { mode, closed, lastVariant, lastExample } = entry(id);
    if (mode === "cloze") {
      const example = lastExample === 0 ? 1 : 0;
      const { text, answer } = chunk.examples[example];
      return { id, mode, prompt: text, answer, variant: 0, example };
    }
    // With two forms, alternating after both close gives the full review cycle.
    const variant = !closed[0] ? 0 : !closed[1] ? 1 : 1 - lastVariant;
    const target = variant ? chunk.variants[0] : chunk;
    return { id, mode, prompt: target.meaning, answer: target.phrase, variant, example: 0 };
  }

  function history(p) {
    if (Array.isArray(p.history)) return p.history.filter(a =>
      Number.isFinite(a?.at) && typeof a.correct === "boolean");
    // Older versions only saved the last result and aggregate counters.
    return p.attempts && Number.isFinite(p.last) ? [{at:p.last, correct:!p.error}] : [];
  }

  function record({ id, mode, example, variant }, correct, hinted = false) {
    const p = entry(id);
    const now = Date.now();
    const today = midnight(now);
    p.history = history(p);
    p.history.push({at:now, correct, hinted});
    if (!p.attempts) p.first = now;
    p.last = now;
    p.attempts++;
    p.error = !correct;
    if (mode === "produce") {
      p.lastVariant = variant;
      p.closed[variant] = correct && !hinted;
    } else {
      p.lastExample = example;
    }
    if (!correct) {
      p.mode = "cloze";
      p.days = 0;
      p.next = 0;
    } else {
      p.correct++;
      p.mode = hinted ? mode : "produce";
      if (!hinted && (!p.days || p.lastSuccess !== today)) {
        p.days++;
        p.lastSuccess = today;
      }
      const interval = intervals[Math.min(p.days, intervals.length) - 1] || 0;
      p.next = midnight(now, interval);
    }
    progress.set(id, p);
    persist();
  }

  function mark(id, known) {
    const p = entry(id);
    p.marked = known;
    progress.set(id, p);
    persist();
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function queue(ids, kind = "smart", count = 10, dailyLimit = 0) {
    const available = new Set(window.chunks.map(c => c.id));
    const candidates = [...new Set(ids)].filter(id => available.has(id) && !progress.get(id)?.marked);
    count = Math.max(0, Math.floor(count));
    if (kind === "all") return shuffle(candidates).slice(0, count);
    const fresh = [], errors = [], due = [], rest = [];
    for (const id of shuffle(candidates)) {
      const s = state(id);
      if (s.status === "new") fresh.push(id);
      else if (s.status === "error") errors.push(id);
      else if (s.due) due.push(id);
      else rest.push(id);
    }
    if (kind === "new") return fresh.slice(0, count);
    if (kind === "errors") return errors.slice(0, count);
    rest.sort((a, b) => progress.get(a).last - progress.get(b).last);
    if (kind === "due") return shuffle(due.concat(rest).slice(0, count));

    if (dailyLimit > 0) {
      const today = midnight(Date.now());
      let left = dailyLimit;
      for (const p of progress.values()) if (p.first >= today) left--;
      fresh.splice(Math.max(0, left));
    }
    const reserved = fresh.splice(0, Math.min(5, Math.floor(count / 2)));
    return shuffle(reserved.concat(errors, due, fresh, rest).slice(0, count));
  }

  function mix(ids, kinds, count = 10, dailyLimit = 0) {
    const modes = [...new Set(kinds)];
    if (modes.length === 1) return queue(ids, modes[0], count, dailyLimit);
    count = Math.max(0, Math.floor(count));
    const pools = modes.map(kind => queue(ids, kind, count, dailyLimit).values());
    const picked = new Set();
    while (picked.size < count) {
      const before = picked.size;
      for (const pool of pools) {
        let item = pool.next();
        while (!item.done && picked.has(item.value)) item = pool.next();
        if (!item.done) picked.add(item.value);
        if (picked.size === count) break;
      }
      if (picked.size === before) break;
    }
    return [...picked];
  }

  function select(ids, picker, dailyLimit = 0) {
    // Queue the entire eligible bank before applying the shared session size and mix.
    const smart = picker.kind === "smart";
    const candidates = queue(ids, smart ? "smart" : "all", ids.length, dailyLimit);
    const rows = candidates.map(id => ({ id, history:history(entry(id)), due:state(id).due }));
    if (smart || picker.kind === "review") rows.sort((a,b) => Number(b.due) - Number(a.due));
    return picker.select(rows).map(row => row.id);
  }

  const copy = value => JSON.parse(JSON.stringify(value));
  function save(value) {
    session = copy(value);
    persist();
  }

  window.chunkEngine = {
    state, queue, mix, select, task, record, mark, save,
    history: id => history(entry(id)).map(a => ({...a})),
    isMarked: id => !!entry(id).marked,
    load: () => copy(session),
    temporary: () => temporary
  };
})();
