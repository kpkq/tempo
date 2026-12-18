(() => {
  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function mixedQuestions() {
    const pool = [];
    const engine = window.patternEngine;
    function add(item, history, matches, due = false) {
      if (item.marked) return;
      item.id = item.module + "|" + item.prompt;
      item.history = history.filter(matches);
      const last = item.history.at(-1);
      item.due = due || last?.due <= Date.now();
      pool.push(item);
    }

    // Only use questions that already have a choice format and a stable practice ID.
    const modes = window.practiceModes.filter(m => ["meaning","qa","situation"].includes(m.id));
    for (const {mode,q,id,history} of window.taskPicker.tenseRows({modes})) {
      if (!q.options) continue;
      const meaning = mode.id === "meaning";
      const answer = meaning ? q.options[q.answer] : q.answer;
      pool.push({
        clue:q.clue, ruleText:window.lessons.find(l=>l.name===(meaning?q.tenses[q.answer]:q.skill))?.rules[q.rule]?.title,
        module:"tenses", label:"Tenses", id, history, prompt:q.sentence || q.prompt,
        situation:mode.id === "situation", context:q.context, options:q.options, answer, why:q.why, contrasts:q.contrasts,
        forms:q.forms, tenses:q.tenses, errors:q.errors, incorrect:q.incorrect, optionTenses:q.optionTenses,
        skill:meaning ? q.tenses[q.answer] : q.skill,
        save(correct, response) {
          const attempt = {modeId:mode.id, questionId:id, skill:q.skill, rule:q.rule ?? q.use ?? null,
            hints:0, correct, response, at:Date.now()};
          if (meaning) {
            attempt.expected = q.tenses[q.answer];
            attempt.chosen = q.tenses[q.options.indexOf(response)];
          }
          if (!correct) attempt[meaning ? "retry" : "extraRetry"] = q;
          return window.recordAttempt(attempt);
        }
      });
    }

    for (const topic of ["articles", "conditionals"]) {
      const rows = window.grammarHistory(topic);
      for (const section of window[topic]) {
        const attempts = rows.filter(a => a.id === section.id);
        for (const q of section.questions) {
          add({
            clue:q.clue, ruleText:section.rules[q.rule], module:topic, label:topic === "articles" ? "Articles" : "Conditionals",
            prompt:q.sentence, options:q.options, answer:q.options[q.answer], errors:q.errors, why:q.why, incorrect:q.incorrect,
            save:correct => window.recordGrammar(topic, section.id, correct, { rule:q.rule, question:q.sentence, mixed:true })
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
          clue:q.clue, ruleText:p.rules[q.rule], module, label:window.patternModules[module].label, prompt:q.prompt, options:q.choices,
          answer:q.answer, why:q.why, marked:state.marked,
          save(correct) {
            engine.record(p.id, q.kind, correct, false, index);
            return !engine.temporary();
          }
        }, attempts, a => a.taskIndex === index, state.due);
      });
    }

    // Rotate topics before filtering so a large bank cannot crowd out smaller ones.
    const banks = new Map();
    for (const q of shuffle(pool)) {
      if (!banks.has(q.module)) banks.set(q.module, []);
      banks.get(q.module).push(q);
    }
    const groups = [...banks.values()];
    for (const group of groups) group.sort((a,b) => Number(!!b.due) - Number(!!a.due));
    const rows = [];
    for (let i=0; groups.some(group=>i<group.length); i++) {
      for (const group of groups) if (group[i]) rows.push(group[i]);
    }
    return rows;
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
        if (mistakes.length) actions.append(button("Retry mistakes (" + mistakes.length + ")", () => run(mistakes)));
        actions.append(button("New round", setup, mistakes.length ? "secondary" : "primary"));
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
        const prompt = el("h1", q.situation ? "situation-task" : "mix-prompt", q.prompt);
        if (!q.situation) window.styleExercisePrompt(prompt);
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
        const panel = el("section", "practice card mix exercise-card",
          el("div", "practice-bar", el("span", "eyebrow", "Mixed grammar"), back("Exit")),
          bar, el("p", "practice-hint", (index + 1) + " of " + round.length + " · " + q.label),
          ...(q.context ? [el("p",q.situation ? "extra-context situation-context" : "extra-context",q.context)] : []), prompt, form, feedback);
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
          if (q.ruleText) feedback.append(el("p", "", q.ruleText));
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
    function setup() {
      const rows = mixedQuestions();
      const panel = el("section","vp-config",back("← Grammar"),el("h1","","Mixed grammar"),
        el("p","","Choose answers across grammar topics. Your results count towards each topic."));
      let round;
      const picker = window.taskPicker.mount(panel, {onChange:update});
      const start = button("", () => run(round), "primary start-practice");
      function update() {
        round = picker.select(rows);
        start.disabled = !round.length;
        start.textContent = "Start practice · " + round.length + (round.length === 1 ? " question" : " questions");
      }
      panel.append(start);
      update();
      show(panel);
    }
    setup();
  };
})();
