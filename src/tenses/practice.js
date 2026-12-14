(() => {
  function add(parent, tag, className = "", text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    parent.append(node);
    return node;
  }

  function drawPrompt(prompt, q, solution, mistake) {
    prompt.replaceChildren();
    const parts = q.sentence.split(/(___ \([^)]+\))/);
    parts.forEach((part, i) => {
      if (i === 1) {
        if (!solution) {
          add(prompt, "span", "gap", "___");
          prompt.append(" ");
          add(prompt, "span", "verb-cue", part.slice(4));
        } else {
          if (mistake) {
            add(prompt, "del", "", mistake);
            prompt.append(" ");
          }
          add(prompt, "ins", "", solution);
        }
        return;
      }
      if (solution && q.clue && part.includes(q.clue)) {
        const start = part.indexOf(q.clue);
        const before = part.slice(0,start), after = part.slice(start+q.clue.length);
        prompt.append(before);
        add(prompt, "mark", "", q.clue);
        prompt.append(after);
      } else prompt.append(part);
    });
  }

  function explain(feedback, q, selected, choiceOK, formOK, typed) {
    const correct = choiceOK && formOK;
    const target = q.answer ?? q.options?.indexOf(q.skill);
    const tense = q.tenses?.[target] || q.skill;
    const response = !choiceOK ? q.tenses?.[selected] || q.options?.[selected] : typed;
    let detail;
    if (!formOK && q.options) detail = choiceOK ? "You chose the right tense. Check the verb form." : "Check both the tense and the verb form.";
    if (formOK && !choiceOK && q.form) detail = "Your verb form is correct. Check the tense name.";
    if (!formOK && typed && Object.hasOwn(q.errors,typed) && !q.forms.includes(typed)) detail = q.errors[typed];
    window.showAnswer(feedback,q,correct,response,q.form || q.forms[target],tense,detail);
    const entry = window.lessons.find(l => l.name === tense)?.rules[q.rule ?? q.use];
    const [tag, title, rule, example] = entry ? ["Rule",entry.title,entry.why,entry.example] : q.note;
    const note = add(feedback, "aside", "practice-note");
    add(note, "span", "note-tag", tag);
    add(note, "strong", "", title);
    add(note, "p", "", rule);
    add(note, "em", "", example);
  }

  window.renderPractice = (root, modeOrArray, record, onFinish, onExit) => {
    const modes = Array.isArray(modeOrArray) ? modeOrArray : [modeOrArray];
    let queue = [];
    const rounds = Math.max(0, ...modes.map(mode => mode.questions.length));
    for (let round = 0; round < rounds; round++) {
      for (const mode of modes) {
        const q = mode.questions[round];
        if (q) queue.push({ mode, q });
      }
    }
    window.runTenseQueue(root,queue,record,onFinish,onExit,"practice");
  };

  window.runTenseQueue = (root,queue,record,onFinish,onExit,kind) => {
    const session = window.tenseResume?.open(kind, queue);
    if (session) queue = session.queue;
    const total = queue.length;
    if (!total) return onExit();
    let score = session?.score ?? 0;
    const missed = session?.missed || [];
    function results() {
      const mistakes = missed.map(i => queue[i]);
      onFinish(score, total, mistakes.length ? {
        count: mistakes.length,
        run: () => window.runTenseQueue(root, mistakes, record, onFinish, onExit, kind)
      } : null);
    }
    function show(index) {
      const entry = queue[index];
      const render = entry.q.prompt ? window.showExtraQuestion : showCore;
      render(root,entry,index,total,session,onExit,attempt=>{
        if (attempt.correct) score++;
        else if (!session) missed.push(index);
        record(attempt);
        session?.advance(score);
      },()=>index+1===total ? results() : show(index+1));
    }
    show(session?.index ?? 0);
  };

  function showCore(root,{mode,q:original},index,total,session,onExit,record,nextQuestion) {
      const q = window.tenseChoices(original,mode);
      root.replaceChildren();
      const panel = add(root, "section", "practice card");
      const bar = add(panel, "div", "practice-bar");
      add(bar, "p", "eyebrow", "Question " + (index + 1) + " of " + total);
      add(bar, "button", "practice-exit", "Exit").onclick = onExit;
      add(panel, "h1", "", mode.title);
      const instruction = !q.options ? "Write the verb in brackets in the " + q.skill + " tense."
        : q.answer !== undefined ? mode.description
        : q.form ? "Choose the tense, then fill the gap using all the words in brackets."
        : "Choose the tense for the verb in brackets. No typing needed.";
      add(panel, "p", "practice-hint", instruction);
      const prompt = add(panel, "p", "practice-prompt");
      drawPrompt(prompt, q);
      const form = add(panel, "form");
      const inputs = [];
      let selected, field, checked = false;
      const target = q.answer ?? q.options?.indexOf(q.skill);
      const order = session?.order ?? window.optionOrder;
      order(Object.keys(q.options || {}).map(Number)).forEach(i => {
        const option = q.options[i];
        const label = add(form, "label", "practice-choice");
        const radio = add(label, "input");
        radio.type = "radio";
        radio.name = "choice";
        radio.required = true;
        radio.onchange = () => { selected = i; };
        inputs[i] = radio;
        const caption = q.showForms && !q.form ? option + " — " + q.forms[i] : option;
        add(label, "span", "", caption);
      });
      if (q.form) {
        const label = add(form, "label", "practice-field", "Verb form");
        field = add(label, "input");
        field.type = "text";
        field.required = true;
        field.pattern = ".*\\S.*";
        field.autocomplete = "off";
        field.spellcheck = false;
        inputs.push(field);
      }
      const tools = add(form,"div","skill-tools");
      const hint = add(tools,"button","secondary","Hint");
      hint.type = "button";
      const lesson = window.lessons.find(l=>l.name===(q.tenses?.[q.answer] || q.skill));
      const hints = [q.clue && "Look at “"+q.clue+"”.",lesson?.rules[q.rule]?.title,
        lesson?.summary,lesson?.positive || q.note[2]].filter(Boolean);
      let used = 0;
      hint.onclick = () => {
        add(tools,"p","",hints[used++]);
        hint.disabled = used === hints.length;
      };
      const feedback = add(form, "div", "practice-feedback");
      feedback.setAttribute("role", "status");
      const check = add(form, "button", "primary", "Check answer");
      form.onsubmit = event => {
        event.preventDefault();
        if (checked) return;
        checked = true;
        const entry = field?.value.trim().replace(/\s+/g, " ");
        const typed = entry?.toLowerCase();
        const choiceOK = selected === target;
        const formOK = !field || [q.form, ...(q.accept || []),
          q.form.replace(/\bpractising$/, "practicing").replace(/\bqueuing$/, "queueing")]
          .some(expected => window.matchesVerbForm(entry, expected));
        const correct = choiceOK && formOK;
        inputs.forEach((input, i) => {
          input.disabled = true;
          if (q.showForms && field && input !== field) {
            input.parentElement.querySelector("span").textContent = q.options[i] + " — " + q.forms[i];
          }
          const state = input === field ? (formOK ? "is-right" : "is-wrong")
            : i === target ? "is-right" : i === selected ? "is-wrong" : "is-muted";
          input.parentElement.classList.add(state);
        });
        check.remove();
        const mistake = field ? (formOK ? null : entry) : (choiceOK ? null : q.forms[selected]);
        drawPrompt(prompt, q, q.form || q.forms[target], mistake);
        explain(feedback, q, selected, choiceOK, formOK, typed);
        window.addRuleReview(feedback, q);
        const last = index + 1 === total;
        const next = add(panel, "button", "primary", last ? "See results" : "Next question");
        next.onclick = nextQuestion;
        next.focus({ preventScroll: true });
        prompt.scrollIntoView({ block: "start" });
        const attempt = { modeId: mode.id, skill: q.skill, correct, at: Date.now(),
          hints:used,rule:q.rule ?? q.use ?? null,
          questionId:q.id || mode.id+"-"+q.sentence };
        if (!correct) {
          attempt.retry = q;
          attempt.response = [q.options?.[selected],entry].filter(Boolean).join(" · ");
        }
        tools.remove();
        const tenses = q.tenses || q.options;
        if (tenses) {
          attempt.expected = tenses[target];
          attempt.chosen = tenses[selected];
        }
        record(attempt);
      };
      session?.watch(form, hint, () => used);
      root.focus();
  }
})();
