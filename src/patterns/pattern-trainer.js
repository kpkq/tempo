(() => {
  function normalize(value) {
    return value.toLowerCase().replace(/[‘’]/g, "'").trim()
      .replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim()
      .replace(/\bwon't\b/g, "will not").replace(/\b(can't|cannot)\b/g, "can not")
      .replace(/\bshan't\b/g, "shall not").replace(/n't\b/g, " not")
      .replace(/'m\b/g, " am").replace(/'ll\b/g, " will")
      .replace(/'re\b/g, " are").replace(/'ve\b/g, " have")
      .replace(/\b(i|you|he|she|it|we|they)'d (?=better\b)/g, "$1 had ")
      .replace(/\b(i|you|he|she|it|we|they)'d (?=rather\b)/g, "$1 would ");
  }

  // Resolve ambiguous contractions against the expected wording.
  function matches(input, expected) {
    const a = normalize(input).split(" ");
    const b = normalize(expected).split(" ");
    const short = { "he's":1, "she's":1, "it's":1, "that's":1, "there's":1, "what's":1 };
    function expands(word, words, i) {
      const ending = word.slice(-2);
      return word.slice(0, -2) === words[i] &&
        ((Object.hasOwn(short, word) && ["is", "has"].includes(words[i+1])) ||
         (ending === "'d" && ["would", "had"].includes(words[i+1])));
    }
    let i = 0, j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; }
      else if (expands(a[i], b, j)) { i++; j += 2; }
      else if (expands(b[j], a, i)) { i += 2; j++; }
      else return false;
    }
    return i === a.length && j === b.length;
  }

  function shuffled(answer) {
    const words = answer.trim().split(/\s+/);
    for (let i = words.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [words[i], words[j]] = [words[j], words[i]];
    }
    if (words.join(" ") === answer.trim()) words.push(words.shift());
    return words;
  }

  function add(parent, tag, cls, text) {
    const node = document.createElement(tag);
    node.className = cls;
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  function button(parent, label, action, cls = "") {
    const node = add(parent, "button", cls, label);
    node.type = "button";
    node.onclick = action;
    return node;
  }

  window.runPatterns = function (root, entries, exit) {
    const engine = window.patternEngine;
    const panel = document.createElement("section");
    panel.className = "pt-session exercise-card";
    root.replaceChildren(panel);
    const introduced = new Set(), known = new Set();
    let queue = entries.slice(), mistakes = [], done = 0, correct = 0, hints = 0;

    function frame(label, title, progress) {
      panel.replaceChildren();
      const bar = add(panel, "header", "pt-row");
      add(bar, "span", "pt-label", label);
      button(bar, "Exit", () => exit(), "pt-link");
      if (progress) {
        const meter = add(panel, "progress", "");
        meter.max = done + queue.length;
        meter.value = done + 1;
        meter.setAttribute("aria-label", "Question number");
      }
      if (engine.temporary()) add(panel, "p", "pt-note", "Progress is temporary. Keep this page open.");
      const heading = add(panel, "h1", "", title);
      if (title.includes("___")) window.styleExercisePrompt(heading);
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView();
    }

    function rule(p) {
      const box = add(panel, "div", "pt-rule");
      add(box, "strong", "", p.title);
      add(box, "p", "", p.rule);
      add(box, "p", "pt-example", p.example);
      add(box, "p", "", p.guide);
      return box;
    }

    function actions(p, label, action) {
      const row = add(panel, "div", "pt-row pt-actions");
      button(row, "I know this", () => {
        engine.mark(p.id, true);
        known.add(p.id);
        queue = queue.filter(e => e.p.id !== p.id);
        mistakes = mistakes.filter(e => e.p.id !== p.id);
        next();
      }, "pt-link");
      return button(row, label, action, "pt-main");
    }

    function next() {
      if (!queue.length) return finish();
      const {p, q, intro} = queue[0];
      if (intro && !introduced.has(p.id)) {
        introduced.add(p.id);
        frame("New pattern · " + window.patternTopics[p.topic], p.title, true);
        add(panel, "p", "", p.rule);
        const box = add(panel, "div", "pt-rule");
        add(box, "p", "pt-example", "✓ " + p.example);
        add(box, "p", "", p.guide);
        add(panel, "p", "pt-note", p.tip);
        actions(p, "Try it", next);
        return;
      }
      introduced.add(p.id);
      frame("Question " + (done + 1) + " of " + (done + queue.length) + " · " +
        engine.formats[engine.format(q)], q.prompt, true);
      if (q.kind === "sort") add(panel,"p","pt-note","Which verb form can follow this verb? Think about whether the meaning changes.");
      let hinted = false, answer = "", check;
      const task = add(panel, "div", "pt-task");
      function update(value) {
        answer = value;
        check.disabled = !value.trim();
      }
      function submit() {
        if (!answer.trim() || check.disabled) return;
        check.disabled = true;
        const ok = [q.answer, ...(q.accept || [])].some(v => matches(answer, v));
        engine.record(p.id, q.kind, ok, hinted, p.tasks.indexOf(q));
        const entry = queue.shift();
        done++;
        if (ok) correct++;
        else mistakes.push(entry);
        if (hinted) hints++;
        frame(ok ? "Correct" : "Review the pattern", q.prompt, false);
        const feedback = add(panel, "div", ok ? "pt-good" : "pt-fix");
        if (!ok) add(feedback, "p", "", "Your answer · " + answer);
        add(feedback, "strong", "", (ok ? "✓ " : "Correct answer · ") + q.answer);
        add(feedback, "p", "", q.why);
        rule(p);
        button(add(panel, "div", "pt-end"), queue.length ? "Next" : "See results", next, "pt-main").focus({preventScroll:true});
      }
      if (q.kind === "builder") {
        const words = shuffled(q.answer), order = [];
        const line = add(task, "div", "pt-words pt-line");
        line.setAttribute("aria-live", "polite");
        const bank = add(task, "div", "pt-words");
        const tiles = words.map((word, i) => button(bank, word, () => {
          order.push(i);
          draw();
        }));
        const undo = button(task, "Undo", () => { order.pop(); draw(); }, "pt-link");
        function draw() {
          line.replaceChildren();
          if (!order.length) add(line, "span", "", "Tap the words in order.");
          order.forEach((i, pos) => {
            const tile = button(line, words[i], () => { order.splice(pos, 1); draw(); });
            tile.setAttribute("aria-label", "Remove " + words[i]);
          });
          tiles.forEach((tile, i) => tile.disabled = order.includes(i));
          undo.disabled = !order.length;
          answer = order.map(i => words[i]).join(" ");
          if (check) check.disabled = order.length !== words.length;
        }
        draw();
      } else if (q.choices?.length) {
        const options = q.choices.slice();
        if (q.kind !== "sort") {
          for (let i=options.length-1;i>0;i--) {
            const j=Math.floor(Math.random()*(i+1));
            [options[i],options[j]]=[options[j],options[i]];
          }
        }
        const choices = options.map(value => {
          const choice = button(task, value, () => {
            choices.forEach(node => node.setAttribute("aria-pressed", String(node === choice)));
            update(value);
          }, "pt-choice");
          choice.setAttribute("aria-pressed", "false");
          return choice;
        });
      } else {
        const input = add(task, "input", "");
        input.placeholder = "Type your answer";
        input.setAttribute("aria-label", "Your answer");
        input.autocomplete = "off";
        input.spellcheck = false;
        input.oninput = () => update(input.value);
        input.onkeydown = event => {
          if (event.key === "Enter" && !event.isComposing && !event.repeat) {
            event.preventDefault();
            submit();
          }
        };
      }
      const hint = button(panel, "Show hint", () => {
        hinted = true;
        hint.hidden = true;
        add(task, "p", "pt-note", p.tip || p.rule).setAttribute("role", "status");
      }, "pt-link");
      check = actions(p, "Check answer", submit);
      check.disabled = true;
    }

    function finish() {
      frame("Verb patterns", done ? "Practice complete" : "No questions left");
      if (done) {
        add(panel, "p", "pt-score", correct + " / " + done + " correct");
        add(panel, "p", "pt-note", "Questions with hints · " + hints);
      }
      if (known.size) add(panel, "p", "", "Marked as known · " + known.size);
      const row = add(panel, "div", "pt-row pt-actions");
      button(row, "Done", () => exit(), mistakes.length ? "" : "pt-main");
      if (mistakes.length) button(row, "Retry mistakes (" + mistakes.length + ")", () => {
        queue = mistakes;
        mistakes = [];
        done = correct = hints = 0;
        next();
      }, "pt-main");
    }
    next();
  };
})();
