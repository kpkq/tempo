(() => {
  function add(parent, tag, className = "", text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    parent.append(node);
    return node;
  }

  // Keep ambiguous contractions local to one word so "is" never matches "has".
  function words(value) {
    return value.toLowerCase().replace(/[‘’ʼ]/g, "'")
      .replace(/\bwon't\b/g, "will not").replace(/\bcan't\b|\bcannot\b/g, "can not")
      .replace(/\bshan't\b/g, "shall not").replace(/n't\b/g, " not")
      .replace(/'ll\b/g, " will").replace(/'ve\b/g, " have")
      .replace(/'re\b/g, " are").replace(/'m\b/g, " am")
      .replace(/'(s|d)\b/g, " '$1")
      .match(/'[sd]\b|[\p{L}\p{N}]+/gu) || [];
  }

  function matches(input, expected) {
    const a = words(input), b = words(expected);
    const expands = (x, y) => x === "'s" && (y === "has" || y === "is")
      || x === "'d" && (y === "had" || y === "would");
    return a.length > 0 && a.length === b.length &&
      a.every((x, i) => x === b[i] || expands(x, b[i]) || expands(b[i], x));
  }

  window.matchesVerbForm = matches;

  function clues(q, lesson) {
    const hints = q.hints?.slice(0, 4) || [];
    if (lesson && window.transformBank[q.prompt]) {
      const question = q.answer.endsWith("?");
      return [
        question ? "Move be or the first auxiliary before the subject. Otherwise, use do, does or did."
          : "Put not after the first auxiliary. If there is none, use do, does or did before not.",
        q.skill + " · " + (question ? lesson.question : lesson.negative),
        "Start with “" + window.transformBank[q.prompt].parts[0] + "”."
      ];
    }
    const fallback = lesson ? [
      q.clue ? "Is the time reference in the past, present or future?" : lesson.rules[q.rule]?.title || lesson.summary,
      lesson.summary,
      q.options ? "Compare this example with the situation above. " + lesson.example
        : /\?\s*$/.test(q.prompt) ? lesson.question : /\bnot\b|n[\x27\u2019]t\b/i.test(q.answer) ? lesson.negative : lesson.positive
    ] : [
      "Find the base verb and decide which form you need.",
      "Check the spelling. The past form and the past participle can be different.",
      "The answer starts with “" + q.answer[0] + "” and has " + q.answer.length + " characters."
    ];
    return hints.concat(fallback.slice(hints.length));
  }

  window.renderExtra = (root, entries, record, finish, exit) => {
    window.runTenseQueue(root,entries,record,finish,exit,"extra");
  };
  window.showExtraQuestion = (root,{mode,q:original},index,total,session,exit,record,nextQuestion) => {
      const q = window.tenseChoices(original,mode);
      const lesson = window.lessons?.find(item => item.name === q.skill);
      const situation = mode.id === "situation";
      // The rule and its worked example belong in feedback, after submission.
      const hints = situation ? [
        "Pick a reference point in the story. Place the action before, at or after that point.",
        "Compare the meanings of the options. Look for a routine, an activity, a result or a length of time."
      ] : clues(q, lesson);
      if (q.clue) hints.unshift("Look at “" + q.clue + "”.");
      let used = 0, checked = false;
      root.replaceChildren();
      const panel = add(root, "section", "practice card extra-ui");
      const bar = add(panel, "div", "practice-bar");
      add(bar, "p", "eyebrow", "Question " + (index + 1) + " of " + total);
      add(bar, "button", "practice-exit", "Exit").onclick = () => exit();
      add(panel, "h1", "", mode.title);
      const tiles = mode.id === "transform" && window.transformBank[q.prompt];
      const visual = mode.id === "visual";
      const instruction = tiles ? "Tap or drag tiles in order. Tap again to remove. Keep the details in their original order. Some tiles are extra."
        : mode.description;
      if (!visual) add(panel, "p", "practice-hint", instruction);
      if (!visual && q.group) add(panel, "h2", "extra-group", q.group);
      if (!visual && q.context) add(panel, "p", situation ? "extra-context situation-context" : "extra-context", q.context);
      if (q.timeline && window.timeline) {
        const chart = window.timeline(q.timeline,{challenge:visual});
        chart.querySelector("figcaption")?.remove();
        const svg = chart.querySelector("svg");
        if (svg) {
          svg.setAttribute("aria-label", (svg.getAttribute("aria-label") || "").replace(q.timeline + ". ", ""));
          panel.append(chart);
        }
      }
      if (!visual) {
        const prompt = add(panel, "p", situation ? "situation-task" : "practice-prompt");
        q.prompt.split("___").forEach((part, i) => {
          if (i) add(prompt, "span", "gap", "___");
          prompt.append(part);
        });
      }
      const form = add(panel, "form");
      const choices = q.options?.length;
      const order = session?.order ?? window.optionOrder;
      const inputs = tiles ? [] : (choices ? order(q.options) : ["Your answer"]).map(option => {
        const label = add(form, "label", choices ? "practice-choice" : "practice-field");
        if (!choices) label.append(option);
        const input = add(label, "input");
        input.required = true;
        input.name = "answer";
        if (choices) {
          input.type = "radio";
          input.value = option;
          add(label, "span", "", option);
        } else {
          input.type = "text";
          input.pattern = ".*\\S.*";
          input.autocomplete = "off";
          input.spellcheck = false;
        }
        return input;
      });
      const tools = add(form, "div", "extra-tools");
      const hint = add(tools, "button", "secondary", "Hint 1 of " + hints.length);
      hint.type = "button";
      if (visual) tools.remove();
      const list = add(form, "ol", "extra-hints");
      list.setAttribute("aria-live", "polite");
      hint.onclick = () => {
        add(list, "li", "", hints[used++]);
        hint.disabled = used === hints.length;
        hint.textContent = hint.disabled ? "All hints shown" : "Hint " + (used + 1) + " of " + hints.length;
      };
      const feedback = add(form, "div", "practice-feedback");
      feedback.setAttribute("role", "status");
      const check = add(form, "button", "primary", "Check answer");
      const board = tiles && window.sentenceTiles(form,tools,check,tiles,order,q.answer.slice(-1));
      form.onsubmit = event => {
        event.preventDefault();
        if (checked || check.disabled) return;
        checked = true;
        const data = new FormData(form);
        const value = data.get("answer").trim();
        const accepted = [q.answer, ...(q.accept || [])];
        const correct = choices ? accepted.includes(value) : accepted.some(answer => matches(value, answer));
        if (board) board.finish(correct);
        inputs.forEach(input => {
          input.disabled = true;
          const right = choices ? accepted.includes(input.value) : correct;
          if (right || !choices || input.checked) input.parentElement.classList.add(right ? "is-right" : "is-wrong");
        });
        tools.remove();
        check.remove();
        window.showAnswer(feedback,q,correct,value,q.answer,visual ? undefined : lesson?.name);
        const rule = lesson?.rules[q.rule ?? q.use];
        if (rule) add(feedback, "p", "fb-why", rule.title);
        if (lesson) window.addRuleReview?.(feedback, q);
        const attempt = {
          modeId: mode.id, questionId: q.id, skill: q.skill, rule: q.rule ?? q.use ?? null,
          response:value, correct, at: Date.now(), hints: used,
          extraRetry: correct ? undefined : q
        };
        if (choices && q.options.every(option => window.lessons?.some(item => item.name === option))) {
          attempt.expected = q.answer;
          attempt.chosen = value;
        }
        const last = index + 1 === total;
        const next = add(panel, "button", "primary", last ? "See results" : "Next question");
        next.onclick = nextQuestion;
        record(attempt);
        next.focus({ preventScroll: true });
        feedback.scrollIntoView({ block: "nearest" });
      };
      session?.watch(form, hint, () => used, board || undefined);
      if (index) {
        panel.tabIndex = -1;
        panel.focus({ preventScroll: true });
        panel.scrollIntoView({ block: "start" });
      }
  };
})();
