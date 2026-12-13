(() => {
  const lesson = name => window.lessons.find(item => item.name === name);
  const note = item => ["Remember", item.name, item.tip, item.example];
  window.statsModes = window.modes;
  const cases = { ...window.presentCases, ...window.pastCases, ...window.futureCases };
  // Indices into lesson.uses for the examples per tense.
  const caseUses = {
    "Present Simple":[0,1,2,null,0,null,0,1,2,0], "Present Continuous":[0,1,2,null,0,1,0,1,2,0],
    "Present Perfect":[3,5,2,1,0,1,6,2,3,1], "Present Perfect Continuous":[0,1,0,0,0,0,1,0,0,1],
    "Past Simple":[0,2,0,1,0,0,0,1,2,0], "Past Continuous":[0,0,0,1,null,1,2,0,1,2],
    "Past Perfect":[0,1,2,null,0,0,1,2,0,0], "Past Perfect Continuous":[0,1,0,0,0,0,0,1,0,1],
    "Future Simple":[1,2,1,0,0,1,0,1,2,1], "Future Continuous":[0,0,0,0,0,0,0,0,0,0],
    "Future Perfect":[0,1,2,0,1,0,0,1,2,1], "Future Perfect Continuous":[0,0,0,1,0,0,0,0,1,0]
  };

  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function question(skill, data, mode) {
    const [sentence, clue, form, rival, other, why, contrast] = data;
    const options = shuffle([skill, rival]);
    return {
      sentence, clue, skill, why, topic:data[11], use:caseUses[skill][cases[skill].indexOf(data)], note: note(lesson(skill)),
      options,
      form: mode === "combine" ? form : undefined,
      forms: options.map(name => name === skill ? form : other),
      errors: { [other]: contrast }, review: [skill, rival]
    };
  }

  const bank = Object.entries(cases).flatMap(([skill, rows]) => rows.map(data => ({ skill, data })));
  const bySentence = new Map(bank.map(({data}) => [data[0], data]));
  function caseChoices(q, row) {
    const [, , form, rival, other, , contrast, a, first, b, second] = row;
    const options = [...q.options, a, b];
    const forms = [...q.options.map(name => name === rival ? other : form), first, second];
    const errors = { [other]: contrast };
    const state = q.sentence.match(/___ \((know|own|belong|have|love)\)/)?.[1];
    for (const [name, value] of [[a, first], [b, second]]) {
      errors[value] = state && name.endsWith("Continuous")
        ? "Here " + state + " describes a state. A continuous form would treat it as an activity."
        : lesson(name).summary + " " + q.why;
    }
    return {...q, options, forms, errors, showForms:true};
  }
  const expanded = new Set(["combine"]);
  // Keep the authored rival and fill the remaining slots from the same
  // time frames and aspects. Rank by the whole pair so either can be correct.
  window.tenseChoices = (q,mode) => {
    if (!q.options || q.options.length >= 4) return q;
    if (q.alternatives && q.forms && !Array.isArray(q.alternatives)) {
      return {...q, options:[...q.options, ...Object.keys(q.alternatives)],
        forms:[...q.forms, ...Object.values(q.alternatives)], showForms:true};
    }
    const row = bySentence.get(q.sentence);
    if (row && q.options.length === 2 && q.options.includes(q.skill) && q.options.includes(row[3])) {
      return caseChoices(q, row);
    }
    if (!q.options.includes(q.skill)) {
      // Older drafts and saved mistakes can contain a previous option set.
      const source = [...window.modes,...(window.extraModes || [])].find(m=>m.id===mode.id);
      return source?.questions.find(item=>item.options?.length >= 4 &&
        (q.sentence ? item.sentence===q.sentence : item.prompt===q.prompt && item.answer===q.answer)) || q;
    }
    const options = [...q.options];
    const extraChoices = {};
    function score(name) {
      const [time,...aspect] = name.split(" ");
      return q.options.reduce((total,option)=>{
        const [other,...parts] = option.split(" ");
        return total + (time===other ? 3 : 0) + (aspect.join()===parts.join() ? 2 : 0)
          + aspect.filter(word=>parts.includes(word)).length;
      },0);
    }
    const candidates = window.lessons.filter(l=>!options.includes(l.name))
      .sort((a,b)=>score(b.name)-score(a.name));
    for (const other of candidates.slice(0,4-options.length)) {
      options.push(other.name);
      extraChoices[other.name] = other.summary + " Here the focus is different. " + lesson(q.skill).summary;
    }
    return {...q,options,extraChoices};
  };
  const filter = pool => window.irregularFilter ? window.irregularFilter(pool) : pool;
  window.roundCount = modes => modes.length ? Math.min(...modes.map(mode =>
    mode.id==="smart" ? 10 : expanded.has(mode.id) || mode.id === "battle" ? 6 : filter(mode.questions).length)) : 0;

  window.practiceSet = modes => {
    const rounds = window.roundCount(modes);
    const used = new Set();
    return modes.map(mode => {
      if (mode.id==="smart") return {...mode,questions:mode.entries().slice(0,rounds)};
      if (mode.id === "battle") {
        if (window.irregularMode && window.irregularMode() !== "mixed") {
          const pool = filter([...mode.questions,...window.comparisons.flatMap(battle),
            ...bank.map(({skill,data})=>question(skill,data,"battle"))]);
          const questions = [];
          for (const q of shuffle(pool)) {
            if (used.has(q.sentence)) continue;
            questions.push(window.tenseChoices(q,mode));
            used.add(q.sentence);
            if (questions.length===rounds) break;
          }
          return {...mode,questions};
        }
        const questions = [];
        for (const pair of shuffle(window.comparisons).slice(0, Math.ceil(rounds / 2))) {
          const pool = [...battle(pair), ...mode.questions.filter(q =>
            q.options.includes(pair.a) && q.options.includes(pair.b))];
          for (const name of [pair.a, pair.b]) {
            const q = shuffle(pool).find(item => item.skill === name && !used.has(item.sentence));
            questions.push(q);
            used.add(q.sentence);
          }
        }
        return {...mode, questions: shuffle(questions).slice(0,rounds).map(q=>window.tenseChoices(q,mode))};
      }
      if (!expanded.has(mode.id)) return {...mode,questions:shuffle(filter(mode.questions)).slice(0,rounds)};
      const pool = [...mode.questions, ...bank.map(({ skill, data }) => question(skill, data, mode.id))];
      const questions = [];
      const skills = new Set();
      const verbs = new Set();
      const topics = new Set();
      const eligible = shuffle(filter(pool));
      // Relax one constraint at a time for small filtered banks.
      for (let pass = 0; pass < 4 && questions.length < rounds; pass++) {
        for (const q of eligible) {
          if (questions.length === rounds) break;
          const verb = q.sentence.match(/___ \(([^)]+)\)/)?.[1];
          if (used.has(q.sentence) || (pass < 3 && skills.has(q.skill))
            || (pass < 2 && verbs.has(verb)) || (pass < 1 && topics.has(q.topic))) continue;
          questions.push(q);
          used.add(q.sentence);
          skills.add(q.skill);
          verbs.add(verb);
          topics.add(q.topic);
        }
      }
      return { ...mode, questions:questions.map(q=>window.tenseChoices(q,mode)) };
    });
  };

  function battle(pair) {
    const options = [pair.a, pair.b];
    return pair.drills.map(q => ({
      ...q, options, review: options,
      errors: { [q.forms[1 - options.indexOf(q.skill)]]: q.contrast },
      note: note(lesson(q.skill))
    }));
  }

  window.startDrill = (root, hash, record, finish, home) => {
    const pair = window.comparisons.find((_, i) => hash === "#pair/" + i);
    const [, encoded, requested] = hash.split("/");
    const item = window.lessons.find(l => encoded === encodeURIComponent(l.name));
    if (!pair && !item) return home();
    const title = pair ? pair.a + " vs " + pair.b : item.name;
    const id = pair ? "battle" : expanded.has(requested) ? requested : "combine";
    const mode = { ...window.modes.find(m => m.id === id) };
    if (pair) {
      mode.title = title;
      mode.description = "Choose the tense that fits the sentence.";
      mode.questions = filter(battle(pair));
    } else {
      const questions = filter(cases[item.name].map(data => question(item.name, data, id)));
      if (questions.length) {
        const contrasts = filter(bank.filter(({data})=>data[3]===item.name));
        for (const {skill,data} of shuffle(contrasts).slice(0,3)) questions.push(question(skill,data,id));
      }
      mode.questions = shuffle(questions);
    }
    const back = () => {
      location.hash = pair ? "learn/compare/" + window.comparisons.indexOf(pair)
        : "learn/tense/" + encodeURIComponent(item.name);
    };
    if (!mode.questions.length) return window.noVerbMatches(root);
    window.renderPractice(root, mode, attempt => record({ ...attempt,
      drill: pair || attempt.skill === item.name ? hash : undefined }),
      (score, total) => finish(title, score, total), back);
  };

  window.addRuleReview = (feedback, q) => {
    for (const name of q.review || q.skill.split(" vs ")) {
      const item = lesson(name);
      if (!item) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "review-rule";
      button.textContent = "Review rule · " + name;
      feedback.append(button);
      button.onclick = () => {
        const dialog = document.createElement("dialog");
        dialog.className = "rule-dialog";
        dialog.setAttribute("aria-label", name);
        dialog.innerHTML = `<button type="button" class="secondary">Resume practice</button>
          <h2>${name}</h2><p>${item.summary}</p>
          <p><strong>${item.positive}</strong></p>
          ${item.uses.map(use => `<h3>${use.title}</h3><p><em>${use.example}</em> ${use.why}</p>`).join("")}
          <p><strong>Remember</strong> · ${item.tip}</p>`;
        dialog.querySelectorAll("em").forEach(window.markTime);
        dialog.querySelector("h2").nextElementSibling.after(window.timeline(name));
        dialog.querySelector("button").onclick = () => dialog.close();
        dialog.onclose = () => dialog.remove();
        feedback.append(dialog);
        dialog.showModal();
      };
    }
  };
})();
