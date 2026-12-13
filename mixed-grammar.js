(() => {
  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildRound() {
    const pool = [];
    const engine = window.patternEngine;
    const now = Date.now();
    function add(item, history, matches, due = false) {
      const recent = history.slice(-10);
      const last = history.findLast(matches);
      const weak = recent.filter(a => !a.correct || a.hinted).length / (recent.length + 2);
      const review = due || last?.due <= now || (last && !last.due && now - last.at >= 86400000);
      item.fresh = !last;
      item.priority = (!last || last.correct ? 0 : 4) + (review ? 2 : 0) + weak + Math.random() * .1;
      pool.push(item);
    }

    const choose = window.modes.find(m => m.id === "choose");
    const history = window.tenseHistory();
    const questions = new Map(choose.questions.map(q => [q.sentence, q]));
    for (const q of window.practiceSet([choose])[0].questions) questions.set(q.sentence, q);
    for (const a of history.slice(-60)) {
      if (a.modeId === choose.id && a.retry?.options?.includes(a.skill)) questions.set(a.retry.sentence, a.retry);
    }
    for (const original of window.irregularFilter([...questions.values()])) {
      const q = window.tenseChoices(original,choose);
      const questionId = choose.id + "-" + q.sentence;
      add({
        module:"tenses", label:"Tenses", prompt:q.sentence, options:q.options, answer:q.skill, why:q.why,
        skill:q.skill, forms:q.forms, errors:q.errors, extraChoices:q.extraChoices, solution:q.forms?.[q.options.indexOf(q.skill)],
        save(correct, chosen) {
          return window.recordAttempt({ modeId:choose.id, skill:q.skill, correct, at:Date.now(),
            expected:q.skill, chosen, questionId, use:q.use ?? null, hints:0,
            ...(!correct && { retry:q, response:chosen }) });
        }
      }, history.filter(a => a.skill === q.skill), a => a.questionId === questionId);
    }

    for (const topic of ["articles", "conditionals"]) {
      const rows = window.grammarHistory(topic);
      for (const section of window[topic]) {
        const attempts = rows.filter(a => a.id === section.id);
        for (const q of section.questions) {
          add({
            module:topic, label:topic === "articles" ? "Articles" : "Conditionals",
            prompt:q.sentence, options:q.options, answer:q.options[q.answer], errors:q.errors, why:q.why,
            save:correct => window.recordGrammar(topic, section.id, correct, { question:q.sentence, mixed:true })
          }, attempts, a => a.question === q.sentence);
        }
      }
    }

    const patterns = engine.history();
    for (const p of window.patterns) {
      const module = window.moduleForPattern(p);
      const state = engine.state(p.id);
      if (!window.patternModules[module]) continue;
      const attempts = patterns.filter(a => a.id === p.id);
      p.tasks.forEach((q, index) => {
        if (!["choose","meaning","dialogue"].includes(q.kind) || !q.choices?.includes(q.answer)) return;
        add({
          module, label:window.patternModules[module].label, prompt:q.prompt, options:q.choices,
          answer:q.answer, why:q.why, marked:state.marked,
          save(correct) {
            engine.record(p.id, q.kind, correct, false, index);
            return !engine.temporary();
          }
        }, attempts, a => a.taskIndex === index, state.due);
      });
    }

    pool.sort((a,b) => a.priority === b.priority ? 0 : b.priority - a.priority);
    const round = [];
    const used = new Set();
    const counts = new Map();
    function pick(filter, cap = 2) {
      const item = pool.find(q => !q.marked && !used.has(q.prompt) &&
        (counts.get(q.module) || 0) < cap && filter(q));
      if (!item) return false;
      counts.set(item.module, (counts.get(item.module) || 0) + 1);
      used.add(item.prompt);
      round.push(item);
      return true;
    }
    for (const module of ["tenses","articles","conditionals", ...Object.keys(window.patternModules)]) {
      const match = q => q.module === module;
      pick(match);
    }
    for (const fresh of [false, true, false, true]) {
      if (!pick(q => q.fresh === fresh)) pick(() => true);
    }
    // Relax the limit only when some modules have no eligible questions left.
    for (let cap = 3; cap <= 10 && round.length < 10; cap++) {
      while (round.length < 10 && pick(() => true, cap)) {}
    }
    return shuffle(round);
  }

  function el(tag, cls, ...children) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...children);
    return node;
  }
  function button(text, action, cls = "primary") {
    const b = el("button", cls, text);
    b.type = "button";
    b.onclick = action;
    return b;
  }
  function back(text) {
    const link = el("a", "mix-back", text);
    link.href = "#grammar";
    return link;
  }
  const format = answer => answer === "Ø" ? "Ø · No article" : answer;

  window.runMixedGrammar = root => {
    function show(panel) {
      root.replaceChildren(panel);
      root.focus({ preventScroll:true });
      window.scrollTo(0,0);
    }
    function run(round) {
      let index = 0;
      const mistakes = [];
      function finish() {
        const actions = el("div", "result-actions");
        if (mistakes.length) actions.append(button("Review mistakes (" + mistakes.length + ")", () => run(shuffle(mistakes))));
        actions.append(button("New round", () => run(buildRound()), mistakes.length ? "secondary" : "primary"));
        show(el("section", "card result mix", el("p", "eyebrow", "Mixed grammar"),
          el("h1", "", (round.length - mistakes.length) + " out of " + round.length + " correct"),
          el("p", "", mistakes.length ? "Try the questions you missed again." : "You got every answer right!"),
          actions, back("Back to grammar")));
      }
      function next() {
        if (index === round.length) return finish();
        const q = round[index];
        const bar = el("progress", "mix-progress");
        bar.max = round.length;
        bar.value = index + 1;
        bar.setAttribute("aria-label", "Question number");
        const prompt = el("h1", "mix-prompt", q.prompt);
        const feedback = el("div", "practice-feedback");
        feedback.setAttribute("role","status");
        const form = el("form", "");
        const choices = shuffle(q.options).map(value => {
          const input = el("input", "");
          input.type = "radio";
          input.name = "choice";
          input.required = true;
          input.value = value;
          return el("label", "practice-choice", input, el("span", "", format(value)));
        });
        const check = el("button", "primary", "Check answer");
        form.append(...choices, check);
        const panel = el("section", "practice card mix",
          el("div", "practice-bar", el("span", "eyebrow", "Mixed grammar"), back("Exit")),
          bar, el("p", "practice-hint", (index + 1) + " of " + round.length + " · " + q.label),
          prompt, form, feedback);
        form.onsubmit = event => {
          event.preventDefault();
          const picked = choices.find(row => row.firstChild.checked);
          if (!picked || check.disabled) return;
          check.disabled = true;
          check.remove();
          const value = picked.firstChild.value;
          const correct = value === q.answer;
          if (!correct) mistakes.push(q);
          for (const row of choices) {
            row.firstChild.disabled = true;
            if (row.firstChild.value === q.answer) row.classList.add("is-right");
            else if (row === picked) row.classList.add("is-wrong");
          }
          window.showAnswer(feedback,q,correct,value,q.solution || format(q.answer),q.skill);
          if (q.save(correct, value) === false) feedback.append(el("p", "", "Your progress may be lost when you leave."));
          index++;
          const advance = button(index === round.length ? "See results" : "Next question", next);
          panel.append(advance);
          advance.focus({ preventScroll:true });
          prompt.scrollIntoView({ block:"start" });
        };
        show(panel);
      }
      next();
    }
    run(buildRound());
  };
})();
