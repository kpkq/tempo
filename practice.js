(() => {
  const battle = ["Past Simple", "Present Perfect"];
  const present = ["Present Simple", "Present Continuous", "Present Perfect"];
  window.modes = [
    {
      id: "choose", title: "Choose the Tense", description: "Pick the tense that fits the context.",
      questions: [
        { sentence: "Mia can’t come to the phone. She ___ (pack) her bag right now.", options: present, skill: "Present Continuous",
          clue: "right now", forms: ["packs","is packing","has packed"],
          why: "Mia is busy at this moment, so we use the Present Continuous.",
          errors: {
            "packs": "“Packs” describes a habit. Here we can see what Mia is doing now.",
            "has packed": "“Has packed” suggests the bag is ready. Mia is still busy packing it."
          },
          note: ["Rule","Actions in progress","Use am, is or are with the -ing form.","I’m making lunch right now."] },
        { sentence: "My brother lives near a bus stop. He ___ (take) the bus every morning.", options: present, skill: "Present Simple",
          clue: "every morning", forms: ["takes","is taking","has taken"],
          why: "The Present Simple describes his regular morning bus ride.",
          errors: {
            "is taking": "“Is taking” suggests a temporary change. The sentence describes his usual routine.",
            "has taken": "“Has taken” would look back over a period up to now. We want his usual routine."
          },
          note: ["Remember","He, she and it","Add -s to most verbs in the Present Simple after he, she or it.","She walks to school every day."] }
      ]
    },
    {
      id: "battle", title: "Tense Battle", description: "Practise commonly confused pairs with four choices per question.",
      questions: [
        { sentence: "We ___ (meet) at a concert last Friday.", options: battle, skill: "Past Simple",
          clue: "last Friday", forms: ["met","have met"],
          why: "“Last Friday” tells us exactly when the meeting happened. Use the Past Simple.",
          errors: {
            "have met": "“Have met” works for an experience when we leave out the finished past time."
          },
          note: ["Irregular verb","Meet → met → met","The past form and the past participle are the same.","I met Sam in May."] },
        { sentence: "I ___ (know) Leo since 2018. We’re still friends.", options: battle, skill: "Present Perfect",
          clue: "since 2018", forms: ["knew","have known"],
          why: "I first met Leo in 2018 and I still know him. The Present Perfect connects then and now.",
          errors: {
            "knew": "“Knew” describes a past situation. Here the friendship continues today."
          },
          note: ["Remember","Since or for?","“Since” gives the starting point. “For” tells us how long.","I’ve known Ana since June. I’ve known Ben for years."] }
      ]
    },
    {
      id: "build", title: "Build the Tense", description: "Write the verb in the given tense.",
      questions: [
        { sentence: "They ___ (swim) when it started to rain.", skill: "Past Continuous", form: "were swimming",
          clue: "when it started to rain", forms: ["were swimming","was swimming","swam","were swiming","swimming"],
          why: "They were in the water before the rain started. The Past Continuous shows the action in progress.",
          errors: {
            "was swimming": "Use “were” with “they”.",
            "swam": "“Swam” is Past Simple. We need the action in progress when the rain started.",
            "were swiming": "Double the m before adding -ing.",
            "swimming": "Add “were” before “swimming” to show past time."
          },
          note: ["Spelling","Swim → swimming","Double the final m in swim before adding -ing.","We were swimming in the lake."] },
        { sentence: "Sara ___ (write) three books so far.", skill: "Present Perfect", form: "has written",
          clue: "so far", forms: ["has written","has wrote","wrote","have written","written"],
          why: "“So far” counts Sara’s books up to now. Use the Present Perfect for this total.",
          errors: {
            "has wrote": "“Wrote” is Past Simple. After “has”, use “written”.",
            "wrote": "“Wrote” places the books in a finished past period. The total is up to now.",
            "have written": "Sara is one person, so use “has”.",
            "written": "Add “has” before the past participle."
          },
          note: ["Irregular verb","Write → wrote → written","Use the third form after has or have.","He has written two emails today."] }
      ]
    },
    {
      id: "combine", title: "Choose & Build", description: "Choose a tense, then write the verb form.",
      questions: [
        { sentence: "Look! The dog ___ (chase) its tail right now.", options: present,
          skill: "Present Continuous", form: "is chasing",
          clue: "right now", forms: ["chases","is chasing","has chased"],
          why: "“Look!” invites us to watch an action in progress. Use the Present Continuous.",
          errors: {
            "chases": "“Chases” describes what the dog usually does.",
            "has chased": "“Has chased” reports an event that has already happened. Look invites us to watch it in progress.",
            "is chaseing": "Drop the final e before adding -ing.",
            "chasing": "Add “is” before “chasing” for one dog.",
            "are chasing": "One dog takes “is”."
          },
          note: ["Spelling","Chase → chasing","Drop the silent e in chase before adding -ing.","The cat is chasing a leaf."] },
        { sentence: "Yesterday, I ___ (buy) a new bike.", options: battle,
          skill: "Past Simple", form: "bought",
          clue: "Yesterday", forms: ["bought","have bought"],
          why: "Yesterday is over. Use the Past Simple for the purchase.",
          errors: {
            "have bought": "“Have bought” can announce news, but “yesterday” gives a finished past time.",
            "buyed": "Buy is irregular. Adding -ed does not work here.",
            "brought": "“Brought” comes from “bring”. The past of “buy” is “bought”."
          },
          note: ["Irregular verb","Buy → bought → bought","Use bought for both the past form and the past participle.","We bought tickets last night."] }
      ]
    },
    {
      id: "meaning", title: "Meaning Difference", description: "See how a change of tense changes the meaning.",
      questions: [
        { sentence: "Which sentence says I still live in Rome?", skill: "Past Simple vs Present Perfect",
          options: ["I lived in Rome for six years.", "I have lived in Rome for six years.", "I had lived in Rome for six years before moving away.", "I will live in Rome for six years starting next summer."], answer: 1,
          clue: "still live", forms: ["lived","have lived","had lived","will live"], tenses: ["Past Simple", "Present Perfect","Past Perfect","Future Simple"],
          why: "“Have lived” means the six years lead up to now. Rome is still my home.",
          errors: {
            "lived": "“Lived” presents those six years as a finished period in my life.",
            "had lived": "The six years ended before I moved away.",
            "will live": "The stay begins next summer. It has not started yet."
          },
          note: ["Remember","A period that continues","Use the Present Perfect with for to say how long a situation has lasted so far.","We’ve lived here for ten years."] },
        { sentence: "Which sentence says dinner was already cooking when I got home?", skill: "Past Simple vs Past Continuous",
          options: ["Dad was cooking dinner when I got home.", "Dad cooked dinner when I got home.", "Dad had cooked dinner by the time I got home.", "Dad is cooking dinner now that I’m home."], answer: 0,
          clue: "already cooking", forms: ["was cooking","cooked","had cooked","is cooking"], tenses: ["Past Continuous", "Past Simple","Past Perfect","Present Continuous"],
          why: "“Was cooking” means Dad started before I arrived and was still cooking when I came in.",
          errors: {
            "cooked": "“Cooked” suggests Dad started cooking when I arrived.",
            "had cooked": "Dinner was already finished when I arrived.",
            "is cooking": "This describes what Dad is doing now. It does not say he was cooking at the moment I arrived."
          },
          note: ["Rule","Two past actions","Use the Past Continuous for the action in progress and the Past Simple for the event that happens during it.","I was reading when the phone rang."] }
      ]
    }
  ];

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
      if (solution && part.includes(q.clue)) {
        const [before, after] = part.split(q.clue);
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
    const [tag, title, rule, example] = q.note;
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
    const session = window.tenseResume?.open("practice", queue);
    if (session) queue = session.queue;
    const total = queue.length;
    if (!total) return onExit();
    let score = session?.score ?? 0;
    function show(index) {
      const { mode } = queue[index];
      const q = window.tenseChoices(queue[index].q,mode);
      root.replaceChildren();
      const panel = add(root, "section", "practice card");
      const bar = add(panel, "div", "practice-bar");
      add(bar, "p", "eyebrow", "Question " + (index + 1) + " of " + total);
      add(bar, "button", "practice-exit", "Exit").onclick = onExit;
      add(panel, "h1", "", mode.title);
      const instruction = !q.options ? "Write the verb in brackets in the " + q.skill + " tense."
        : q.answer !== undefined ? mode.description
        : q.form ? "Choose the tense, then type the correct form of the verb in brackets."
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
        add(label, "span", "", option);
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
      const lesson = window.lessons.find(l=>l.name===q.skill);
      const hints = [q.clue && "Look at “"+q.clue+"”.",lesson?.uses[q.use]?.title,
        lesson?.summary,lesson?.positive || q.note[2]].filter(Boolean);
      let used = 0;
      hint.onclick = () => {
        add(tools,"p","",hints[used++]);
        hint.disabled = used === hints.length;
      };
      for (const value of ["Guessed","Not sure","Confident"]) {
        const label = add(tools,"label");
        const radio = add(label,"input");
        radio.name = "confidence";
        radio.type = "radio";
        radio.value = value;
        label.append(" "+value);
      }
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
        const formOK = typed === q.form || (q.form && typed === q.form
          .replace(/\bpractising$/, "practicing").replace(/\bqueuing$/, "queueing"));
        const correct = choiceOK && formOK;
        if (correct) score++;
        inputs.forEach((input, i) => {
          input.disabled = true;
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
        next.onclick = () => last ? onFinish(score, total) : show(index + 1);
        next.focus({ preventScroll: true });
        prompt.scrollIntoView({ block: "start" });
        const attempt = { modeId: mode.id, skill: q.skill, correct, at: Date.now(),
          hints:used,confidence:tools.querySelector(":checked")?.value||"",use:q.use??null,
          questionId:mode.id+"-"+q.sentence };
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
        session?.advance(score);
      };
      session?.watch(form, hint, () => used);
      root.focus();
    }
    show(session?.index ?? 0);
  };
})();
