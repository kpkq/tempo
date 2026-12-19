(() => {
  const preferences = new Map();
  const intervals = [1, 2, 3, 5, 7];
  function normalize(value) {
    return value.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, " ")
      .replace(/^(would|had|were)n't\b/, "$1 not").replace(/^(?:0|none|no article)$/, "ø");
  }

  const ruleKey = (s, index) => s.id + "/" + index;
  const articleGroups = [
    ["A / An", [
      ["first-repeat", 1, "First mention"],
      ["sound", 1, "Consonant sounds"],
      ["sound", 0, "Vowel sounds"]
    ]],
    ["The", [
      ["first-repeat", 0, "Repeat mention"],
      ["shared", 0, "Shared context"],
      ["shared", 1, "Superlatives"],
      ["general", 2, "Specific groups or amounts"],
      ["geography", 1, "Rivers, seas and oceans"],
      ["geography", 2, "Plural country names"],
      ["institutions", 1, "Specific buildings"]
    ]],
    ["Ø · No article", [
      ["general", 0, "Plurals in general"],
      ["general", 1, "Uncountable nouns in general"],
      ["geography", 0, "Cities"],
      ["geography", 3, "Mount + name"],
      ["institutions", 0, "School, hospital and prison"]
    ]]
  ];

  function rulePicker(topic, sections, selected, update) {
    const groups = topic === "articles" ? articleGroups : sections.map(s =>
      [s.title, s.rules.map((_, i) => [s.id, i, ["If-clause", "Result", "Advice · If I were you"][i]])]);
    const list = el("div", "card gr-rules");
    const reset = button("All rules", () => { selected.clear(); update(); }, "vp-toggle");
    const summary = title("");
    const buttons = new Map();
    const toggles = [];
    for (const [name, rules] of groups) {
      const chips = el("div", "gr-chips");
      chips.setAttribute("role", "group");
      chips.setAttribute("aria-label", name);
      const keys = [];
      for (const [id, index, text] of rules) {
        const s = sections.find(s => s.id === id);
        const key = ruleKey(s, index);
        keys.push(key);
        const count = s.questions.filter(q => q.rule === index).length;
        const chip = button(text, () => {
          if (selected.has(key)) selected.delete(key);
          else selected.add(key);
          update();
        }, "gr-chip");
        chip.title = s.rules[index];
        chip.append(el("small", "", String(count)));
        buttons.set(key, chip);
        chips.append(chip);
      }
      const toggle = button("", () => {
        const clear = keys.every(key => selected.has(key));
        for (const key of keys) clear ? selected.delete(key) : selected.add(key);
        update();
      }, "vp-toggle");
      list.append(el("div", "gr-group", el("div", "vp-heading", el("h3", "", name), toggle), chips));
      toggles.push({name, keys, toggle});
    }
    return {
      node: el("div", "", el("div", "vp-heading", summary, reset), list),
      refresh() {
        summary.textContent = selected.size ? "Rules · " + selected.size + " selected" : "Rules · All";
        reset.hidden = !selected.size;
        for (const [key, chip] of buttons) chip.setAttribute("aria-pressed", String(selected.has(key)));
        for (const {name, keys, toggle} of toggles) {
          const action = keys.every(key => selected.has(key)) ? "Clear group" : "Select group";
          toggle.textContent = action;
          toggle.setAttribute("aria-label", action + " · " + name);
        }
      }
    };
  }

  function plan(groups, history, picker, selected) {
    const rows = [];
    for (let i = 0; groups.some(s => i < s.questions.length); i++) {
      for (const s of groups) {
        const q = s.questions[i];
        if (!q || (selected.size && !selected.has(ruleKey(s, q.rule)))) continue;
        const attempts = history.filter(a => a.id === s.id && a.question === q.sentence);
        const last = attempts.findLast(a => Number.isInteger(a.level));
        rows.push({ id:q.sentence, history:attempts, s, q, last });
      }
    }
    // Break ties randomly so short sessions don't always start on the same lesson.
    for (let i = rows.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rows[i],rows[j]] = [rows[j],rows[i]];
    }
    if (picker.kind === "smart" || picker.kind === "review") {
      rows.sort((a,b) => (a.last?.due || 0) - (b.last?.due || 0));
    }
    return picker.select(rows).map(({s,q,last}) => [s,q,last]);
  }

  function el(tag, cls, ...children) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...children);
    return node;
  }
  const p = text => el("p", "", text);
  const title = text => el("h2", "", text);
  const label = text => el("span", "eyebrow", text);
  function button(text, action, cls = "primary") {
    const node = el("button", cls, text);
    node.type = "button";
    node.onclick = action;
    return node;
  }

  window.renderGrammar = (root, topic, tab, id) => {
    const sections = window[topic];
    const name = topic === "articles" ? "Articles" : "Conditionals";
    const path = "practice/" + topic;
    const hint = topic === "articles"
      ? "Look at the noun. Can the listener tell which one you mean? Choose Ø for no article."
      : "Find the condition and the result. When does each happen? Is the situation real or imagined?";
    function link(section, text = "Practice") {
      const node = el("a", "secondary", text);
      node.href = "#" + path + "/" + section.id;
      return node;
    }
    function show(...items) {
      root.replaceChildren(el("section", "gr", ...items));
      root.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    function intro(heading, text) {
      return el("div", "gr-intro", el("h1", "", heading), p(text));
    }
    function conditionMap(s) {
      // Times refer to the displayed example, not to the names of the verb forms.
      const {mood,when,then,note} = s.timeline;
      const [condition,result]=s.example.split(", ");
      const node=el("div","condition-map");
      const track=el("div","cm-track");
      for (const [label,time,line] of [["If",when,condition],["Result",then,result]]) {
        if (track.childElementCount) track.append(el("span","cm-arrow","→"));
        track.append(el("div","cm-clause",el("small","",label+" · "+time),el("strong","",line)));
      }
      node.append(el("b","cm-mood",mood),track,p(note));
      return node;
    }
    function learn() {
      const cards = sections.map((s, i) => el("article", "card gr-lesson",
        label("Lesson " + (i + 1)), title(s.title), p(s.summary),
        el("div", "gr-rule", el("strong", "", s.rule),
          topic==="conditionals" ? conditionMap(s) : el("em", "", s.example), p(s.why)),
        el("p", "gr-tip", el("strong", "", "Tip · "), s.tip), link(s, "Practice this lesson →")));
      show(intro(name, topic === "articles" ? "When do you need a, an, the or no article?" :
        "Explore real and imagined situations and their results."), el("div", "gr-grid", ...cards));
    }
    function picker() {
      const key = topic + "/" + (id || "");
      const pref = (id !== "difficult" && preferences.get(key)) || {
        selected:new Set(section?.rules.map((_, i) => ruleKey(section, i))),
        length:section ? 5 : 10, kind:id === "difficult" ? "difficult" : "smart"
      };
      preferences.set(key,pref);
      const {selected} = pref;
      const rules = rulePicker(topic, sections, selected, update);
      const options = el("div", "mode-list card");
      const formats = el("fieldset", "gr-formats", el("legend", "", "Question formats"), options);
      const selectedFormats = window.taskPicker.formatsFor(topic);
      const answerFormat = () => selectedFormats.has("choose") ? (selectedFormats.has("type") ? "both" : "choose") : selectedFormats.has("type") ? "type" : null;
      for (const [value,name] of [["choose","Choose an answer"],["type","Type an answer"]]) {
        const input = el("input", "");
        selectedFormats.bind(input, value, update);
        options.append(el("label", "mode-row", el("strong", "", name), input));
      }
      const controls = el("div", "");
      const selection = window.taskPicker.mount(controls, {length:pref.length, kind:pref.kind, onChange:update});
      let queue;
      const start = button("", () => practice(queue, answerFormat(), pref.kind === "smart"), "primary start-practice");
      function update() {
        pref.kind = selection.kind;
        pref.length = selection.length;
        rules.refresh();
        queue = plan(sections, window.grammarHistory(topic), selection, selected);
        const count = queue.length;
        start.disabled = !answerFormat() || !count;
        start.textContent = !answerFormat() ? "Choose a format" : !count ? "No questions match this selection" :
          "Start practice · " + count + (count === 1 ? " question" : " questions");
      }
      update();
      show(intro(name, "Pick one or more rules, or leave all unselected to practise everything. Numbers show question counts."),
        el("div", "gr-config", rules.node, formats, controls, start));
    }
    function exit() {
      if (location.hash === "#" + path) picker();
      else location.hash = path;
    }
    function practice(queue, format, smart) {
      let index = 0;
      function retry(items) {
        const history = window.grammarHistory(topic);
        practice(items.map(([s,q,last,typed]) => [s,q,history.findLast(a => Number.isInteger(a.level) && a.id === s.id && a.question === q.sentence),typed]), format, smart);
      }
      const mistakes = [];
      function finish() {
        const actions = el("div", "result-actions");
        if (mistakes.length) actions.append(button("Retry mistakes (" + mistakes.length + ")", () => retry(mistakes)));
        actions.append(button("Try again", () => retry(queue), mistakes.length ? "secondary" : "primary"),
          button("Choose rules", exit, "secondary"));
        show(el("div", "card result", label(name),
          el("h1", "", (queue.length - mistakes.length) + " out of " + queue.length + " correct"),
          p(mistakes.length ? "Try the questions you missed again." : "Great work! You got every answer right."), actions));
      }
      function question() {
        const [section, q, lastAttempt] = queue[index];
        const level = lastAttempt?.level || 0;
        const typed = queue[index][3] ?? (format === "type" || (format === "both" && level > 0));
        const answer = q.options[q.answer];
        const instruction = !typed ? hint : topic === "articles" ?
          "Type the missing article. Type 0 for no article." : "Use the correct form of “" + q.verb + "”.";
        const field = el("input", "");
        field.required = true;
        field.pattern = ".*\\S.*";
        field.autocomplete = "off";
        field.spellcheck = false;
        const entry = el("label", "practice-field", "Your answer", field);
        if (level === 1) field.placeholder = topic === "articles" ? "a / an / the / 0" :
          answer.split(" ").map(w => "•".repeat(w.length)).join(" ");
        let hinted = false;
        const [before, after] = q.sentence.split("___");
        const prompt = el("p", "practice-prompt", before, el("span", "gap", "___"), after);
        const form = el("form", "");
        const choices = q.options.map((option, i) => {
          const radio = el("input", "");
          radio.type = "radio";
          radio.name = "answer";
          radio.value = i;
          radio.required = true;
          return el("label", "practice-choice", radio, el("span", "", option === "Ø" ? "Ø · No article" : option));
        });
        const check = el("button", "primary", "Check answer");
        const feedback = el("div", "practice-feedback");
        feedback.setAttribute("role", "status");
        if (typed) form.append(entry);
        else form.append(...(topic === "conditionals" ? window.optionOrder(choices) : choices));
        const help = button("Show hint", () => {
          hinted = true;
          help.replaceWith(el("p", "gr-help", (q.clue ? "Look at “" + q.clue + "”. " : "") + section.rules[q.rule]));
        }, "gr-hint");
        form.append(help);
        form.append(feedback, check);
        const meter = el("progress", "");
        meter.max = queue.length;
        meter.value = index + 1;
        meter.setAttribute("aria-label", "Question number");
        const card = el("div", "card practice exercise-card",
          el("div", "practice-bar", label("Question " + (index + 1) + " of " + queue.length), button("Exit", exit, "practice-exit")), meter,
          el("h1", "", name + " · " + (typed ? "Type the answer" : "Choose the answer")),
          el("p", "practice-hint", instruction), prompt, form);
        form.onsubmit = event => {
          event.preventDefault();
          const picked = typed ? q.options.findIndex(x => normalize(x) === normalize(field.value)) :
            choices.findIndex(row => row.firstChild.checked);
          if ((!typed && picked < 0) || check.disabled) return;
          form.querySelector(".gr-hint")?.remove();
          check.disabled = true;
          check.remove();
          const correct = picked === q.answer;
          field.disabled = true;
          entry.classList.add(correct ? "is-right" : "is-wrong");
          if (!correct) mistakes.push([section,q,lastAttempt,typed]);
          choices.forEach((row, i) => {
            row.firstChild.disabled = true;
            if (i === q.answer) row.classList.add("is-right");
            else if (i === picked) row.classList.add("is-wrong");
          });
          const word = before.trim() ? answer : answer.charAt(0).toUpperCase() + answer.slice(1);
          if (word === "Ø") {
            const sentence = (before + after).trim().replace(/ +/g, " ");
            prompt.replaceChildren(sentence.replace(/^./, c => c.toUpperCase()));
          } else {
            prompt.replaceChildren(before, el("ins", "", word), after);
          }
          window.showAnswer(feedback,q,correct,typed ? field.value.trim() : q.options[picked],
            answer === "Ø" ? "No article" : answer);
          feedback.append(el("aside", "practice-note", el("span", "note-tag", "Rule"), el("strong", "", section.title),
              p(section.rules[q.rule]), el("em", "", section.example), p(section.tip)));
          const last = index + 1 === queue.length;
          const next = button(last ? "See results" : "Next question", () => {
            index++;
            if (last) finish();
            else question();
          });
          card.append(next);
          next.focus({ preventScroll: true });
          prompt.scrollIntoView({ block: "start" });
          const early = lastAttempt?.due > Date.now();
          const nextLevel = !correct ? Math.max(0, level - 1) :
            hinted || early ? level : Math.min(intervals.length, level + 1);
          const days = intervals[Math.max(0, nextLevel - 1)];
          const due = correct && early ? lastAttempt.due : Date.now() + days * 86400000;
          feedback.append(el("p", "gr-review", (hinted ? "Hint used. " : "") +
            "Level " + nextLevel + " · Review " + new Date(due).toLocaleDateString("en-GB", { day:"numeric", month:"short" })));
          window.recordGrammar(topic, section.id, correct, { smart, rule:q.rule, question:q.sentence, level:nextLevel, due, hinted });
        };
        show(card);
      }
      question();
    }
    function stats() {
      const history = window.grammarHistory(topic);
      const rows = sections.map(s => {
        const answers = history.filter(a => a.id === s.id);
        const total = answers.length;
        const hits = answers.filter(a => a.correct).length;
        return { s, hits, total, rate: total ? hits / total : 2 };
      }).sort((a, b) => a.rate - b.rate || b.total - a.total);
      const list = el("div", "card gr-progress");
      for (const { s, hits, total, rate } of rows) {
        const info = el("div", "", title(s.title), p(total ? hits + " of " + total + " correct" : "No answers yet"));
        if (total) {
          const bar = el("div", "gr-bar");
          bar.style.width = Math.round(rate * 100) + "%";
          info.append(el("div", "gr-track", bar));
        }
        list.append(el("div", "gr-row", info, el("strong", "", total ? Math.round(rate * 100) + "%" : ""), link(s)));
      }
      const summary = intro(name, history.length ? history.filter(a => a.correct).length + " of " + history.length + " correct. Your lowest scores come first." :
        "Practice a lesson to see your progress here.");
      window.renderTrends?.(summary, [{id:topic,label:name}]);
      window.addRuleStats(list, sections, history);
      show(summary, list);
    }

    const section = sections.find(s => s.id === id);
    if (tab === "learn") learn();
    else if (tab === "stats") stats();
    else picker();
  };
})();
