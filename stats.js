(() => {
  const key = "tense.attempts.v1";
  let attempts = [];
  let temporary = false;

  function valid(a) {
    return a && typeof a.modeId === "string" && typeof a.skill === "string" &&
      typeof a.correct === "boolean" && Number.isFinite(a.at);
  }

  function read() {
    if (temporary) return;
    try {
      const saved = JSON.parse(window.localStorage.getItem(key) ?? "[]");
      if (!Array.isArray(saved)) throw new Error("Invalid history");
      attempts = saved.filter(valid);
    } catch {
      temporary = true;
    }
  }

  window.recordAttempt = attempt => {
    if (!valid(attempt)) return false;
    read();
    attempts.push({ ...attempt });
    if (temporary) return false;
    try {
      window.localStorage.setItem(key, JSON.stringify(attempts));
      return true;
    } catch {
      temporary = true;
      return false;
    }
  };

  const count = items => items.filter(a => a.correct).length;
  const rate = items => items.length ? count(items) / items.length : Infinity;
  const weakestFirst = (a, b) => rate(a.items) - rate(b.items) || b.items.length - a.items.length;
  const percent = items => Math.round(100 * rate(items)) + "%";

  function add(parent, tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    if (text !== undefined) el.textContent = text;
    parent.append(el);
    return el;
  }

  window.tenseHistory = () => { read(); return attempts.slice(); };
  window.renderStats = (root, modes, startMode) => {
    read();
    root.replaceChildren();
    const page = add(root, "section", "tense-stats");
    add(page, "h1", "", "Your progress");
    if (temporary) add(page, "p", "ts-warning", "New answers will be lost when you reload this page.");

    function action(parent, mode, label, style, drill) {
      const button = add(parent, "button", style, label);
      button.type = "button";
      button.setAttribute("aria-label", label + " · " + mode.title);
      button.onclick = () => {
        if (drill && /^#(drill|pair|confusion)\//.test(drill)) location.hash = drill;
        else startMode(mode.id);
      };
    }

    if (!attempts.length) {
      const empty = add(page, "div", "card ts-empty");
      add(empty, "h2", "", "No answers yet");
      add(empty, "p", "", "Answer your first question to see how you’re doing in each mode and tense.");
      if (modes.length) action(empty, modes[0], "Start practice", "primary");
      window.renderHeatmap(page, attempts);
      if (location.hash === "#stats/grammar") window.skillStats(page, attempts);
      return;
    }

    const summary = add(page, "div", "card ts-summary");
    for (const [label, value] of [["Accuracy", percent(attempts)], ["Correct", count(attempts)], ["Answers", attempts.length]]) {
      const cell = add(summary, "div", "");
      add(cell, "span", "eyebrow", label);
      add(cell, "strong", "", value);
    }
    window.renderHeatmap(page, attempts);
    if (location.hash === "#stats/grammar") window.skillStats(page, attempts);
    add(page, "p", "ts-note", "Lowest accuracy first. Results can change quickly after just a few answers.");

    function list(title, rows) {
      const card = add(page, "section", "card ts-list");
      add(card, "h2", "", title);
      for (const { name, items, mode } of rows.sort(weakestFirst)) {
        const row = add(card, "div", "ts-row");
        const info = add(row, "div", "ts-info");
        add(info, "strong", "", name);
        const detail = items.length ? count(items) + " of " + items.length + " correct" : "No answers yet";
        add(info, "span", "", detail);
        if (mode && title === "By tense") add(info, "span", "", "Try " + mode.title);
        if (items.length) {
          const track = add(info, "div", "ts-track");
          add(track, "div", "").style.width = percent(items);
          add(row, "strong", "ts-rate", percent(items));
        }
        if (mode) {
          let drill = title === "By tense" && items.filter(a => a.modeId === mode.id).at(-1)?.drill;
          if (!drill && title === "By tense" && ["choose", "combine", "build"].includes(mode.id)) {
            drill = "#drill/" + encodeURIComponent(name) + "/" + mode.id;
          }
          action(row, mode, "Practice", "secondary", drill);
        }
      }
    }

    const byMode = modes.map(mode => ({
      mode, name: mode.title, items: attempts.filter(a => a.modeId === mode.id)
    }));
    if (byMode.length) list("By mode", byMode);
    const skills = new Map();
    for (const a of attempts) {
      if (!skills.has(a.skill)) skills.set(a.skill, []);
      skills.get(a.skill).push(a);
    }
    list("By tense", Array.from(skills, ([name, items]) => {
      const matches = byMode.map(({ mode }) => ({
        mode, items: items.filter(a => a.modeId === mode.id)
      })).filter(group => group.items.length);
      return { name, items, mode: matches.sort(weakestFirst)[0]?.mode };
    }));
  };
})();
