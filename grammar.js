(() => {
  const selections = { articles: new Set(), conditionals: new Set() };
  const intervals = [1, 2, 3, 5, 7];
  const bases = {
    stops:"stop", are:"be", loses:"lose", detects:"detect", arrives:"arrive", is:"be",
    had:"have", were:"be", spoke:"speak", brought:"bring", won:"win", known:"know",
    answered:"answer", got:"get", taken:"take", lost:"lose", ordered:"order", asked:"ask", knew:"know"
  };
  function cue(answer) {
    const verb = answer.split(" ").filter(w => w !== "not").pop();
    return (answer.includes("not") ? "not " : "") + (bases[verb] || verb);
  }
  function normalize(value) {
    return value.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, " ")
      .replace(/^(would|had|were)n't\b/, "$1 not").replace(/^(?:0|none|no article)$/, "ø");
  }

  function plan(groups, history) {
    const now = Date.now();
    const pool = groups.flatMap(s => {
      const recent = history.filter(a => a.id === s.id).slice(-12);
      const weakness = (1 + recent.filter(a => !a.correct || a.hinted).length) / (recent.length + 2);
      return s.questions.map(q => {
        const last = history.findLast(a => a.id === s.id && a.question === q.sentence && a.smart);
        const due = last && last.due <= now;
        const rank = due ? (!last.correct || last.hinted ? 0 : 1) : !last ? 2 : 3;
        return { s, q, last, rank, weakness };
      });
    });
    pool.sort((a,b) => a.rank - b.rank || b.weakness - a.weakness ||
      (a.last?.due || 0) - (b.last?.due || 0));
    const earlyOnly = pool[0]?.rank === 3;
    const queue = [];
    while (pool.length && queue.length < 8) {
      const i = pool.findIndex(x => x.rank === pool[0].rank && x.s !== queue.at(-1)?.[0]);
      const { s, q, last, rank } = pool.splice(Math.max(i, 0), 1)[0];
      if (rank === 3 && !earlyOnly) break;
      queue.push([s, q, last]);
    }
    return queue;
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
    const selected = selections[topic];
    const path = "practice/" + topic;
    const hint = topic === "articles" ? "Choose Ø when no article is needed." : "Choose the form that fits the situation.";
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
      const [mood,when,then,note] = {
        zero:["Usual pattern","Every time","Every time","The same result follows each time the condition holds."],
        first:["Open possibility","Future","Future","The present form after if points to a possible future event."],
        second:["Imagined situation","Now","Now","The past form makes the situation hypothetical. It describes life now."],
        third:["Unreal past","Past","Past","Both events are over. Imagine changing the first one and its result."],
        "mixed-past-present":["Unreal past → present","Past","Now","An earlier choice would change where I live today."],
        "mixed-present-past":["Lasting state → past","Then & now","Past","My height was the same yesterday. Imagine a different height and a different outcome then."]
      }[s.id];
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
      const list = el("div", "card mode-list");
      const chosen = () => sections.filter(s => selected.has(s.id));
      const scope = p("");
      const smart = el("div", "card gr-smart", el("div", "", title("Smart Learning"), scope),
        button("Start Smart Learning", () => practice(plan(selected.size ? chosen() : sections, window.grammarHistory(topic)), true)));
      const start = button("", () => {
        const queue = [];
        const groups = chosen();
        for (let i = 0; groups.some(s => i < s.questions.length); i++) {
          for (const s of groups) if (s.questions[i]) queue.push([s, s.questions[i]]);
        }
        practice(queue);
      }, "primary start-practice");
      function update() {
        scope.textContent = (selected.size ? "Selected lessons" : "All lessons") +
          " · Review weak spots first, then try new examples. Up to 8 questions.";
        const count = chosen().reduce((n, s) => n + s.questions.length, 0);
        start.disabled = !count;
        start.textContent = "Start practice · " + count + (count === 1 ? " question" : " questions");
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
      show(intro(name, "Choose lessons below or start Smart Learning with all lessons."), smart, list, start);
    }
    function exit() {
      if (location.hash === "#" + path) picker();
      else location.hash = path;
    }
    function practice(queue, smart = false) {
      let index = 0;
      const introduced = new Set();
      function retry(items) {
        if (!smart) return practice(items);
        const history = window.grammarHistory(topic);
        practice(items.map(([s,q]) => [s,q,history.findLast(a => a.smart && a.id === s.id && a.question === q.sentence)]), true);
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
          show(el("article", "card gr-lesson", label("Smart Learning · Learn the rule"),
            title(section.title), p(section.rule), el("div", "gr-rule", el("em", "", section.example), p(section.why)),
            p(section.tip), el("div", "result-actions", button("Try it", question), button("Exit", exit, "secondary"))));
          return;
        }
        const level = lastAttempt?.level || 0;
        const typed = smart && level > 0;
        const answer = q.options[q.answer];
        const instruction = !typed ? hint : topic === "articles" ?
          "Type the missing article. Type 0 for no article." : "Use the correct form of “" + cue(answer) + "”.";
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
        else form.append(...choices);
        if (smart) {
          const help = button("Show hint", () => {
            hinted = true;
            help.replaceWith(el("p", "gr-help", section.tip + " " + section.rule));
          }, "gr-hint");
          form.append(help);
        }
        form.append(feedback, check);
        const card = el("div", "card practice",
          el("div", "practice-bar", label("Question " + (index + 1) + " of " + queue.length), button("Exit", exit, "practice-exit")),
          el("h1", "", smart ? name + " · " + (level === 0 ? "Choose" : level === 1 ? "Recall" : "Apply") : name),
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
          prompt.replaceChildren(before);
          if (!correct) prompt.append(el("del", "", typed ? field.value.trim() : q.options[picked]));
          if (word !== "Ø") prompt.append(el("ins", "", word));
          else if (!before.trim()) prompt.replaceChildren(after.trimStart().replace(/^./, c => c.toUpperCase()));
          if (word !== "Ø" || before.trim()) prompt.append(after);
          feedback.classList.add(correct ? "right" : "wrong");
          feedback.append(title(correct ? "Correct!" : "Incorrect"));
          if (!correct) {
            feedback.append(el("p", "", el("strong", "", "Correct answer · "), answer === "Ø" ? "No article" : answer));
            if (q.errors[picked]) feedback.append(p(q.errors[picked]));
          }
          feedback.append(el("p", "", el("strong", "", "Why · "), q.why),
            el("aside", "practice-note", el("span", "note-tag", "Rule"), el("strong", "", section.title),
              p(section.rule), el("em", "", section.example)));
          const last = index + 1 === queue.length;
          const next = button(last ? "See results" : "Next question", () => {
            index++;
            if (last) finish();
            else question();
          });
          card.append(next);
          next.focus({ preventScroll: true });
          prompt.scrollIntoView({ block: "start" });
          if (!smart) return window.recordGrammar(topic, section.id, correct);
          const early = lastAttempt?.due > Date.now();
          const nextLevel = !correct ? Math.max(0, level - 1) :
            hinted || early ? level : Math.min(intervals.length, level + 1);
          const days = intervals[Math.max(0, nextLevel - 1)];
          const due = correct && early ? lastAttempt.due : Date.now() + days * 86400000;
          feedback.append(el("p", "gr-review", (hinted ? "Hint used. " : "") +
            "Level " + nextLevel + " · Review " + new Date(due).toLocaleDateString("en-GB", { day:"numeric", month:"short" })));
          window.recordGrammar(topic, section.id, correct, { smart:true, question:q.sentence, level:nextLevel, due, hinted });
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
      show(intro(name, history.length ? "Your lowest scores come first. Pick a lesson to practice again." :
        "Practice a lesson to see your progress here."), list);
    }

    const section = sections.find(s => s.id === id);
    if (tab === "learn") learn();
    else if (tab === "stats") stats();
    else if (section) practice(section.questions.map(q => [section, q]));
    else picker();
  };
})();
