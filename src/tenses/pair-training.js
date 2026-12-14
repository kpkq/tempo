(() => {
  const extra = window.pairExtras;
  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function direction(lesson, rival) {
    const skill = lesson.name;
    const questions = new Map();
    function add(sentence, clue, form, other, why, contrast, rule, note, incorrect) {
      const options = shuffle([skill, rival.name]);
      questions.set(sentence, {
        skill, sentence, clue, rule, why, options, incorrect,
        forms: options.map(name => name === skill ? form : other),
        errors: { [other]: contrast }, review: [skill, rival.name],
        note: note || ["Remember", skill, lesson.tip, lesson.example]
      });
    }

    for (const pair of window.comparisons) {
      const names = [pair.a, pair.b];
      if (!names.includes(skill) || !names.includes(rival.name)) continue;
      for (const q of pair.drills) {
        if (q.skill === skill) add(q.sentence, q.clue, q.forms[names.indexOf(skill)],
          q.forms[names.indexOf(rival.name)], q.why, q.contrast, q.rule, null, q.incorrect);
      }
    }
    for (const bank of [window.presentCases, window.pastCases, window.futureCases]) {
      for (const [sentence, clue, form, name, other, why, contrast,,,,,,rule,feedback] of bank[skill] || []) {
        if (name === rival.name) add(sentence, clue, form, other, why, contrast, rule, null, feedback.incorrect);
      }
    }
    for (const mode of window.modes) {
      for (const q of mode.questions) {
        if (q.skill !== skill || !q.options?.includes(rival.name) || !q.options.includes(skill)) continue;
        const other = q.forms[q.options.indexOf(rival.name)];
        add(q.sentence, q.clue, q.forms[q.options.indexOf(skill)], other, q.why, q.errors[other], q.rule, q.note, q.incorrect);
      }
    }

    const exact = shuffle([...questions.values()]);
    for (const [sentence, clue, form, why, rule] of shuffle([...extra[skill]])) {
      add(sentence, clue, form, null, why, rival.summary + " " + why, rule);
      exact.push(questions.get(sentence));
    }
    return exact;
  }

  window.makePairMode = (a, b) => {
    const first = window.lessons.find(item => item.name === a);
    const second = window.lessons.find(item => item.name === b);
    const left = direction(first, second);
    const right = direction(second, first);
    const count = Math.min(3, left.length, right.length);
    return {
      id: "battle", title: a + " vs " + b,
      description: "Choose the tense that best fits the meaning.",
      questions: shuffle([...left.slice(0, count), ...right.slice(0, count)])
    };
  };
})();
