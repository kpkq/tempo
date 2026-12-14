(() => {
  const key = "tense.attempts.v1";
  let attempts = [];
  let temporary = false;

  // Match authored choices by value, independent of how the UI shuffled them.
  // "Going to" and agreement mistakes have no distinct cell in the 12-tense map.
  const normalize = s => s.toLowerCase().trim().replace(/’/g,"'").replace(/\s+/g," ");
  // Only for curated alternatives, never guess from arbitrary user text.
  function optionTense(form) {
    if (/\bgoing to\b/.test(form)) return;
    if (/^(do|does) /.test(form) || /^(shows|plays|arrives|start|work|stay|don't tell|take|meet|am never)$/.test(form)) return "Present Simple";
    if (/^did( |$)/.test(form) || /^(had|took|met|came|lost|left|wrote|swam|\w+ed)$/.test(form)) return "Past Simple";
    if (/^(am|is|are) .*ing$/.test(form)) return "Present Continuous";
    if (/^(was|were) .*ing$/.test(form)) return "Past Continuous";
    if (/^will (you )?be .*ing( up)?$/.test(form)) return "Future Continuous";
    const continuous = /\bbeen .*ing( up)?$/.test(form);
    if (/^will (you |never )?have /.test(form)) return continuous ? "Future Perfect Continuous" : "Future Perfect";
    if (/^will( |$)/.test(form)) return "Future Simple";
    if (/^had /.test(form)) return continuous ? "Past Perfect Continuous" : "Past Perfect";
    if (/^(has( |$)|have |haven't$)/.test(form)) return continuous ? "Present Perfect Continuous" : "Present Perfect";
  }

  // Only infer a typed contrast from the same verb's known forms. Don't turn
  // spelling errors or an arbitrary free-text answer into a tense choice.
  const byVerb = new Map();
  const verbOf = prompt => prompt?.match(/___\s*\((?:[^)]*\/\s*)?([a-z]+)\)/i)?.[1]?.toLowerCase();
  function remember(verb, form, tense) {
    if (!verb || !form) return;
    if (!byVerb.has(verb)) byVerb.set(verb, new Map());
    const table = byVerb.get(verb);
    const key = normalize(form);
    table.set(key, table.has(key) && table.get(key) !== tense ? null : tense);
  }
  function indexForms() {
    for (const bank of [window.presentCases,window.pastCases,window.futureCases]) {
      for (const [tense,rows] of Object.entries(bank || {})) {
        for (const [sentence,,form,rival,other] of rows) {
          const verb = verbOf(sentence);
          remember(verb,form,tense);
          remember(verb,other,rival);
        }
      }
    }
    for (const q of window.combineCases || []) remember(q.verb,q.form,q.skill);
  }

  function identify(a) {
    // Meaning Difference presents full sentences. Recover archived mistakes
    // by their original option order, even after the question bank changes.
    if (a.modeId === "meaning") {
      const q = a.retry;
      const names = q?.tenses;
      if (!a.correct && Array.isArray(names) && Array.isArray(q.options) &&
          names.length === q.options.length && names.every(name => window.lessons.some(l => l.name === name))) {
        const expected = names[q.answer];
        const chosen = names[q.options.indexOf(a.response)];
        if (expected && chosen) return {...a, skill:expected, expected, chosen};
      }
      if (window.lessons.some(l => l.name === a.expected)) return {...a, skill:a.expected};
    }
    if (a.correct || a.chosen || typeof a.response !== "string") return a;
    const q = a.extraRetry || a.retry;
    if (!q || !window.lessons.some(l => l.name === a.skill)) return a;
    const value = normalize(a.response);
    let chosen;
    if (Array.isArray(q.options)) {
      const option = q.options.includes(a.response) ? a.response : a.response.split(" · ")[0];
      if (!q.options.includes(option)) return a;
      chosen = q.optionTenses ? q.optionTenses[option]
        : window.lessons.find(l => l.name === option)?.name || optionTense(value);
    } else if (a.modeId === "build" && Array.isArray(q.review) && q.review.length === 2 &&
               Object.keys(q.errors || {}).some(form => normalize(form) === value)) {
      chosen = q.review.find(name => name !== a.skill);
    } else if (["build","use","qa","situation","same"].includes(a.modeId)) {
      if (!byVerb.size) indexForms();
      chosen = byVerb.get(verbOf(q.prompt || q.sentence))?.get(value);
      if (!chosen && [...(Array.isArray(q.forms) ? q.forms : []), ...Object.keys(q.contrasts || {})]
          .some(form => typeof form === "string" && normalize(form) === value)) chosen = optionTense(value);
    }
    return chosen !== a.skill && window.lessons.some(l => l.name === chosen) ? {...a, expected:a.skill, chosen} : a;
  }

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
    attempts.push(identify({ ...attempt }));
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
  window.ruleScore = items => {
    const errors = items.length - count(items);
    return percent(items) + " · " + errors + "/" + items.length + " missed";
  };

  // Old histories identify the task by its sentence or position in the pattern.
  window.ruleGroups = (sections, history) => sections.map(section => {
    const groups = section.rules.map(name => ({name, items:[]}));
    for (const a of history) {
      if (a.id !== section.id) continue;
      const rule = a.rule ?? section.tasks?.[a.taskIndex]?.rule ??
        section.questions?.find(q => q.sentence === a.question)?.rule;
      if (Number.isInteger(rule)) groups[rule]?.items.push(a);
    }
    return {title:section.title, groups:groups.sort(weakestFirst)};
  }).sort((a,b) => weakestFirst(a.groups[0], b.groups[0]));

  window.addRuleStats = (parent, sections, history) => {
    const card = add(parent, "section", "card skill-summary");
    add(card, "h2", "", "By rule");
    add(card, "p", "", "Lowest accuracy first. Counts show mistakes out of all answers.");
    for (const {title,groups} of window.ruleGroups(sections, history)) {
      const block = add(card, "details", "");
      const tried = groups.filter(g => g.items.length).length;
      add(block, "summary", "", title + " · " + tried + "/" + groups.length + " tried");
      for (const {name,items} of groups) {
        const row = add(block, "div", "rule-result");
        add(row, "span", "", name);
        add(row, "b", "", items.length ? window.ruleScore(items) : "No answers yet");
      }
    }
  };

  function add(parent, tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    if (text !== undefined) el.textContent = text;
    parent.append(el);
    return el;
  }

  // Group legacy typing-only answers with the same question in Choose & Build.
  function currentAttempt(attempt) {
    const a = identify(attempt);
    const question = a.retry || a.extraRetry;
    const rule = a.rule ?? a.use ?? question?.rule ?? question?.use;
    if (rule != null) return {...a, rule, modeId:a.modeId === "use" ? "combine" : a.modeId};
    if (a.modeId === "meaning") {
      const q = window.modes?.find(m => m.id === "meaning")?.questions.find(q =>
        "meaning-" + q.sentence === a.questionId || q.sentence === question?.sentence);
      if (q && q.tenses[q.answer] === a.skill) return {...a, rule:q.rule};
    }
    return a.modeId === "use" ? {...a,modeId:"combine"} : a;
  }
  window.tenseHistory = () => { read(); return attempts.map(currentAttempt); };
  window.addStatsReset = (page, tensesOnly) => {
    const label = tensesOnly ? "Clear tense statistics" : "Clear grammar statistics";
    const reset = add(page, "button", "secondary ts-reset", label);
    reset.type = "button";
    reset.onclick = () => {
      const scope = tensesOnly ? "tense" : "grammar";
      if (!window.confirm(label + "?\n\nThis permanently deletes " + scope +
        " answers, review history and the unfinished tense session on this device. Vocabulary progress, known marks and settings stay saved.")) return;
      try {
        window.tempoBackup.clearGrammar(tensesOnly);
        window.tenseResume?.clear();
        location.reload();
      } catch (e) {
        window.alert(e.message || "Could not clear statistics. Check browser storage.");
      }
    };
  };

  window.renderStats = (root, modes, startMode) => {
    read();
    root.replaceChildren();
    const page = add(root, "section", "tense-stats");
    add(page, "h1", "", "Tenses");
    window.addStatsReset(page, true);
    if (temporary) add(page, "p", "ts-warning", "New answers will be lost when you reload this page.");
    window.renderTrends(page, [{id:"tenses", label:"Tenses"}]);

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
    const history = attempts.map(currentAttempt);
    window.renderHeatmap(page, history);
    if (location.hash === "#stats/grammar") window.skillStats(page, history);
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
      mode, name: mode.title, items: history.filter(a => a.modeId === mode.id)
    }));
    if (byMode.length) list("By mode", byMode);
    const skills = new Map();
    for (const a of history) {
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
