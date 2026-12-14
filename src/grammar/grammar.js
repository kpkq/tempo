(() => {
  const preferences = new Map();
  const intervals = [1, 2, 3, 5, 7];
  function normalize(value) {
    return value.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, " ")
      .replace(/^(would|had|were)n't\b/, "$1 not").replace(/^(?:0|none|no article)$/, "ø");
  }

  function plan(groups, history, picker) {
    const rows = [];
    for (let i = 0; groups.some(s => i < s.questions.length); i++) {
      for (const s of groups) {
        const q = s.questions[i];
        if (!q) continue;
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
        selected:new Set(section ? [section.id] : sections.map(s => s.id)),
        length:section ? 5 : 10, kind:id === "difficult" ? "difficult" : "smart", format:"both"
      };
      preferences.set(key,pref);
      const {selected} = pref;
      const list = el("div", "card mode-list");
      const chosen = () => sections.filter(s => selected.has(s.id));
      const formats = el("fieldset", "gr-formats", el("legend", "", "Answer format"));
      for (const [value,name] of [["both","Choices, then typing"],["choose","Choose an answer"],["type","Type an answer"]]) {
        const input = el("input", "");
        input.type = "radio";
        input.name = "format";
        input.checked = value === pref.format;
        input.onchange = () => { pref.format = value; };
        formats.append(el("label", "", input, name));
      }
      const controls = el("div", "");
      const selection = window.taskPicker.mount(controls, {length:pref.length, kind:pref.kind, onChange:update});
      let queue;
      const start = button("", () => practice(queue, pref.format, pref.kind === "smart"), "primary start-practice");
      const toggle = button("", () => {
        const check = selected.size !== sections.length;
        for (const box of list.querySelectorAll("input")) box.checked = check;
        selected.clear();
        if (check) sections.forEach(s => selected.add(s.id));
        update();
      }, "vp-toggle");
      function update() {
        pref.kind = selection.kind;
        pref.length = selection.length;
        toggle.textContent = selected.size === sections.length ? "Clear all" : "Select all";
        queue = plan(chosen(), window.grammarHistory(topic), selection);
        const count = queue.length;
        start.disabled = !count;
        start.textContent = !selected.size ? "Choose a lesson" : !count ? "No questions match this selection" :
          "Start practice · " + count + (count === 1 ? " question" : " questions");
      }
      for (const s of sections) {
        const box = el("input", "");
        box.type = "checkbox";
        box.checked = selected.has(s.id);
        box.onchange = () => {
          if (box.checked) selected.add(s.id);
          else selected.delete(s.id);
          update();
        };
        list.append(el("label", "mode-row", el("span", "", el("strong", "", s.title), el("small", "", s.summary)), box));
      }
      update();
      show(intro(name, "Practise one or more lessons. With both formats, you start with choices and type answers on later reviews."),
        el("div", "gr-config", el("div", "vp-heading", title("Lessons"), toggle), list, formats, controls, start));
    }
    function exit() {
      if (location.hash === "#" + path) picker();
      else location.hash = path;
    }
    function practice(queue, format, smart) {
      let index = 0;
      const introduced = new Set();
      function retry(items) {
        const history = window.grammarHistory(topic);
        practice(items.map(([s,q]) => [s,q,history.findLast(a => Number.isInteger(a.level) && a.id === s.id && a.question === q.sentence)]), format, smart);
      }
      const mistakes = [];
      function finish() {
        const actions = el("div", "result-actions");
        if (mistakes.length) actions.append(button("Review mistakes (" + mistakes.length + ")", () => retry(mistakes)));
        actions.append(button("Try again", () => retry(queue), mistakes.length ? "secondary" : "primary"),
          button("Choose lessons", exit, "secondary"));
        show(el("div", "card result", label(name),
          el("h1", "", (queue.length - mistakes.length) + " out of " + queue.length + " correct"),
          p(mistakes.length ? "Try the questions you missed again." : "Great work! You got every answer right."), actions));
      }
      function question() {
        const [section, q, lastAttempt] = queue[index];
        if (smart && !lastAttempt && !introduced.has(section)) {
          introduced.add(section);
          show(el("article", "card gr-lesson", label("Learn the rule"),
            title(section.title), p(section.rule), el("div", "gr-rule", el("em", "", section.example), p(section.why)),
            p(section.tip), el("div", "result-actions", button("Try it", question), button("Exit", exit, "secondary"))));
          return;
        }
        const level = lastAttempt?.level || 0;
        const typed = format === "type" || (format === "both" && level > 0);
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
          help.replaceWith(el("p", "gr-help", section.tip + " " + section.rule));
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
          if (!correct) mistakes.push(queue[index]);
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
              p(section.rule), el("em", "", section.example), p(section.tip)));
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
          window.recordGrammar(topic, section.id, correct, { smart, question:q.sentence, level:nextLevel, due, hinted });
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
      show(summary, list);
    }

    const section = sections.find(s => s.id === id);
    if (tab === "learn") learn();
    else if (tab === "stats") stats();
    else picker();
  };
})();
