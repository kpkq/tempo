(() => {
  const lengths = [5, 10, 20, 30];
  const choices = {
    smart:["Smart", "Aim for 30% difficult items, 50% other review and 20% new. Available items fill any gaps."],
    new:["New", "Only items you haven’t tried."],
    errors:["Mistakes", "Items missed today, even if corrected, plus earlier mistakes still unanswered correctly."],
    review:["Review", "All items you’ve tried before, including mistakes."],
    difficult:["Difficult", "After a mistake, answer correctly without hints on three different days to clear it."],
    all:["All", "Choose from everything in your selection."]
  };

  function state(history = []) {
    const days = new Set();
    let missed = false, lastErrorAt;
    for (const a of history) {
      if (!a.correct) {
        days.clear();
        missed = true;
        lastErrorAt = a.at;
      } else if (!a.hinted && !a.hints) {
        days.add(new Date(a.at).toDateString());
      }
    }
    const last = history.at(-1);
    return {
      seen: !!last, lastError: last?.correct === false, lastErrorAt, days: days.size,
      difficult: missed && days.size < 3, learned: days.size >= 3,
      recentErrors: history.slice(-5).filter(a => !a.correct).length
    };
  }

  function status(entry, start) {
    if (!entry.seen) return "new";
    if (entry.lastError || entry.lastErrorAt >= start) return "mistakes";
    return entry.learned ? "learned" : "learning";
  }

  function groups(rows, start = new Date().setHours(0,0,0,0)) {
    const entries = rows.map(row => ({row, ...state(row.history)}));
    return {
      smart: entries,
      new: entries.filter(e => !e.seen),
      errors: entries.filter(e => status(e,start)==="mistakes"),
      review: entries.filter(e => e.seen),
      difficult: entries.filter(e => e.difficult).sort((a,b) =>
        b.lastError - a.lastError || b.recentErrors - a.recentErrors || a.days - b.days),
      all: entries
    };
  }

  function progress(entries, start) {
    const empty = () => ({learned:0, learning:0, mistakes:0, new:0});
    const current = empty(), before = empty();
    for (const entry of entries) {
      const history = entry.row.history || [];
      const prior = history.some(a=>a.at>=start) ? state(history.filter(a=>a.at<start)) : entry;
      current[status(entry,start)]++;
      before[status(prior,start)]++;
    }
    return {current, before};
  }

  function select(pool, kind, length) {
    const limit = lengths.includes(length) ? length : 10;
    if (kind !== "smart" && Object.hasOwn(choices, kind)) {
      return pool[kind].slice(0, limit).map(e => e.row);
    }
    // Disjoint pools avoid counting a recent mistake twice as both difficult and review.
    const review = pool.review.filter(e => !e.difficult);
    const fresh = Math.round(limit * .2);
    const hard = Math.round(limit * .3);
    const chosen = new Set();
    function take(entries, count) {
      for (const entry of entries) {
        if (chosen.size === limit || !count) break;
        if (!chosen.has(entry)) {
          chosen.add(entry);
          count--;
        }
      }
    }
    take(pool.difficult, hard);
    take(review, limit - hard - fresh);
    take(pool.new, fresh);
    for (const group of [review, pool.difficult, pool.new]) take(group, limit);
    // Keep the order supplied by each trainer, e.g. alternating formats.
    return pool.all.filter(entry => chosen.has(entry)).map(entry => entry.row);
  }

  function mount(parent, options = {}) {
    const card = document.createElement("section");
    card.className = "task-picker card";
    card.innerHTML = `
      <div class="tp-count"><strong>Session length</strong><div role="group" aria-label="Session length"></div></div>
      <strong>What to practise</strong>
      <div role="group" aria-label="What to practise"></div>
      <p class="tp-help" aria-live="polite"></p>
      <div class="tp-bar" aria-hidden="true"></div>
      <div class="tp-key"></div>`;
    parent.append(card);
    const [lengthsBox, kindsBox] = card.querySelectorAll("[role=group]");
    const help = card.querySelector(".tp-help");
    const bar = card.querySelector(".tp-bar");
    const key = card.querySelector(".tp-key");
    const picker = {
      kind: Object.hasOwn(choices, options.kind) ? options.kind : "smart",
      length: lengths.includes(options.length) ? options.length : 10,
      select(rows) {
        const start = new Date().setHours(0,0,0,0);
        const pool = groups(rows,start);
        for (const [kind, button] of buttons) {
          button.textContent = choices[kind][0] + " " + pool[kind].length;
        }
        const {current,before} = progress(pool.all,start);
        bar.replaceChildren();
        key.replaceChildren();
        for (const [id, label, color] of [
          ["learned","Learned","var(--accent)"], ["learning","Learning","#b0a7ff"],
          ["mistakes","Mistakes","#e07f27"], ["new","New","#dce1ed"]
        ]) {
          const count = current[id];
          const segment = document.createElement("span");
          segment.style.flexGrow = count;
          segment.style.background = color;
          if (count) bar.append(segment);
          const legend = document.createElement("span");
          legend.style.setProperty("--dot", color);
          legend.textContent = label + " " + count;
          const change = count - before[id];
          if (change) {
            const badge = document.createElement("b");
            badge.title = "Change today";
            badge.textContent = (change > 0 ? "+" : "−") + Math.abs(change);
            badge.setAttribute("aria-label", "Change today " + badge.textContent);
            legend.append(badge);
          }
          key.append(legend);
        }
        const queue = select(pool, picker.kind, picker.length);
        help.textContent = !rows.length ? "No items available. Check your selection."
          : !queue.length ? "No matching items yet. Choose another set." : choices[picker.kind][1];
        return queue;
      }
    };
    function chip(box, field, value, text) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text;
      button.setAttribute("aria-pressed", String(picker[field] === value));
      button.onclick = () => {
        if (picker[field] === value) return;
        picker[field] = value;
        for (const item of box.children) item.setAttribute("aria-pressed", String(item === button));
        options.onChange?.(picker);
      };
      box.append(button);
      return button;
    }
    for (const n of lengths) chip(lengthsBox, "length", n, n);
    const buttons = Object.keys(choices).map(k => [k, chip(kindsBox, "kind", k, choices[k][0])]);
    return picker;
  }

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i],items[j]] = [items[j],items[i]];
    }
    return items;
  }

  function tenseRows({modes = window.practiceModes, all = false, lesson, rule} = {}) {
    const history = new Map();
    for (const attempt of window.tenseHistory()) {
      if (!attempt.questionId) continue;
      if (!history.has(attempt.questionId)) history.set(attempt.questionId, []);
      history.get(attempt.questionId).push(attempt);
    }
    const targets = lesson === undefined ? null : new Set(lesson.split(","));
    const banks = modes.map(mode => {
      const questions = mode.id === "combine" ? [...mode.questions, ...window.combineBank()] : mode.questions;
      const scoped = targets ? questions.filter(q =>
        targets.has(encodeURIComponent(q.tenses?.[q.answer] || q.skill)) &&
        (rule === undefined || String(q.rule) === rule)) : questions;
      return shuffle((all ? scoped : window.irregularFilter(scoped)).map(q => {
        const id = q.id || mode.id + "-" + q.sentence;
        return {id, mode, q, history:history.get(id) || []};
      }));
    });
    const rows = [];
    // A short bank must never cap the other formats in a mixed session.
    for (let index = 0; banks.some(bank => index < bank.length); index++) {
      for (const bank of banks) if (bank[index]) rows.push(bank[index]);
    }
    return rows;
  }

  const formatsByTopic = new Map();
  function formatsFor(topic, defaults = []) {
    if (formatsByTopic.has(topic)) return formatsByTopic.get(topic);
    const key = "tempo.practice.formats.v1." + topic;
    const selected = new Set(defaults);
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved) && saved.every(id => typeof id === "string")) {
        selected.clear();
        for (const id of saved) selected.add(id);
      }
    } catch { /* Storage may be unavailable. Keep choices in memory. */ }
    function save() {
      try { localStorage.setItem(key, JSON.stringify([...selected])); } catch {}
    }
    const formats = {
      replace(ids) {
        selected.clear();
        for (const id of ids) selected.add(id);
        save();
      },
      has: id => selected.has(id),
      bind(box, id, update) {
        box.type = "checkbox";
        box.value = id;
        box.checked = selected.has(id);
        box.onchange = () => {
          if (box.checked) selected.add(id);
          else selected.delete(id);
          save();
          update();
        };
      }
    };
    formatsByTopic.set(topic, formats);
    return formats;
  }

  window.taskPicker = {formatsFor, mount, state, status, tenseRows,
    pick:(rows,kind,length) => select(groups(rows),kind,length)};
})();
