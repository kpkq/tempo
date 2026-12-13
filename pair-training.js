(() => {
  // Each prompt makes the intended reading explicit, even for closely related tenses.
  const extra = {
    "Present Simple": [
      ["This is a permanent rule. Each visitor ___ (show) a pass every time they enter.", "every time they enter", "shows",
        "The rule applies on every visit. Use the simple form for a regular action."],
      ["Here’s a fact about shapes. A triangle ___ (have) three sides.", "a fact about shapes", "has",
        "Three sides are a basic property of every triangle. The fact is always true."]
    ],
    "Present Continuous": [
      ["Look at the live video right now. A diver ___ (feed) the sharks. You can see her hand moving.", "right now", "is feeding",
        "We are watching the action as it happens. The focus is on this moment."],
      ["What’s happening in the lab at this very moment? Two students ___ (test) a robot.", "at this very moment", "are testing",
        "The question asks what we can see in progress now. It gives no starting time or duration."]
    ],
    "Present Perfect": [
      ["Here’s our total so far today. We ___ (collect) exactly 82 bags of rubbish.", "our total so far today", "have collected",
        "We are counting completed bags up to now. The result is what matters."],
      ["This is the first time I ___ (taste) fresh coconut in my life.", "This is the first time", "have tasted",
        "We count experiences from the start of my life up to this first taste now."]
    ],
    "Present Perfect Continuous": [
      ["My arms are tired. I ___ (scrub) this one pan for twenty minutes now, and it’s still dirty.", "for twenty minutes now", "have been scrubbing",
        "The effort started twenty minutes ago and continues now. The focus is on time spent on an unfinished job."],
      ["How long has the noise been going on? The neighbours ___ (drill) since dawn and they’re still at it.", "since dawn", "have been drilling",
        "We want the duration of a noisy activity from dawn up to the present."]
    ],
    "Past Simple": [
      ["The race ended yesterday. In the final second, Kim ___ (win) the gold medal.", "In the final second", "won",
        "Winning was a single event at a specific point in yesterday’s race."],
      ["What happened next? The magician waved his hand. A white rabbit suddenly ___ (appear) and the crowd cheered.", "What happened next?", "appeared",
        "The rabbit appeared in an instant. This event moves the past story forward."]
    ],
    "Past Continuous": [
      ["What was happening at the exact moment the camera flashed yesterday? I ___ (jump) over a puddle, still in the air.", "still in the air", "was jumping",
        "The photo caught the middle of the jump. My feet had left the ground but had yet to land."],
      ["At noon yesterday, the parade was halfway down the street. The musicians ___ (march) past my window just then.", "just then", "were marching",
        "This is a view of the parade in progress at one past moment."]
    ],
    "Past Perfect": [
      ["It was the first time Luis ___ (wear) a suit in his life. That was back in 2015.", "It was the first time", "had worn",
        "We look back over Luis’s experience up to his first day in a suit in 2015."],
      ["At the start of the final round yesterday, the score was 3–0. Our team ___ (score) all three goals by then.", "by then", "had scored",
        "The three goals were complete before the final round started. We look back from that past point."]
    ],
    "Past Perfect Continuous": [
      ["When the rope snapped yesterday, we ___ (pull) on it for ten minutes and the boat still hadn’t moved.", "for ten minutes", "had been pulling",
        "We measure the time spent pulling up to the moment the rope broke. The job was unfinished."],
      ["By the time the vet arrived last night, the dog ___ (bark) without a break since sunset.", "since sunset", "had been barking",
        "The barking continued from sunset up to the vet’s arrival in the past."]
    ],
    "Future Simple": [
      ["The doorbell’s ringing. I’ve just decided. I ___ (get) it!", "I’ve just decided", "will get",
        "The speaker makes a quick offer at the moment of speaking. Use will and the base verb."],
      ["Here’s my prediction for next year’s final. I think Japan ___ (win) by one point.", "my prediction", "will win",
        "This is a prediction about one future result. We are guessing who wins the match."]
    ],
    "Future Continuous": [
      ["Picture the middle of tomorrow’s race. At exactly noon, the runners ___ (run) through the park, with half the race still ahead.", "half the race still ahead", "will be running",
        "The aim is to picture the race in progress at noon tomorrow. The finish is still ahead."],
      ["What will be happening on stage at nine tomorrow night? The choir ___ (sing) the second verse just then.", "just then", "will be singing",
        "We are imagining a moment inside tomorrow’s performance. The second verse will be in progress."]
    ],
    "Future Perfect": [
      ["Think of the finished result. By noon tomorrow the builders ___ (install) all ten windows. None will be left to fit.", "all ten windows", "will have installed",
        "We look back from noon tomorrow at a completed total of ten windows."],
      ["By our next anniversary, we ___ (know) each other for exactly fifteen years.", "By our next anniversary", "will have known",
        "We measure a state up to a future date. Know describes a state and normally takes a simple form."]
    ],
    "Future Perfect Continuous": [
      ["How long will the swim have been going on by noon tomorrow? Jo ___ (swim) for five hours by then, with miles still to go.", "for five hours by then", "will have been swimming",
        "We count five hours of activity up to a future moment while the swim is still in progress."],
      ["The concert starts at six tomorrow. By eight the drummer ___ (play) without a break for two hours, with another hour ahead.", "for two hours", "will have been playing",
        "The focus is on how long the drummer will have been active by eight. The concert will still be going on."]
    ]
  };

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
    function add(sentence, clue, form, other, why, contrast, note) {
      const options = shuffle([skill, rival.name]);
      questions.set(sentence, {
        skill, sentence, clue, why, options,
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
          q.forms[names.indexOf(rival.name)], q.why, q.contrast);
      }
    }
    for (const bank of [window.presentCases, window.pastCases, window.futureCases]) {
      for (const [sentence, clue, form, name, other, why, contrast] of bank[skill] || []) {
        if (name === rival.name) add(sentence, clue, form, other, why, contrast);
      }
    }
    for (const mode of window.modes) {
      for (const q of mode.questions) {
        if (q.skill !== skill || !q.options?.includes(rival.name) || !q.options.includes(skill)) continue;
        const other = q.forms[q.options.indexOf(rival.name)];
        add(q.sentence, q.clue, q.forms[q.options.indexOf(skill)], other, q.why, q.errors[other], q.note);
      }
    }

    const exact = shuffle([...questions.values()]);
    for (const [sentence, clue, form, why] of shuffle([...extra[skill]])) {
      add(sentence, clue, form, null, why, rival.name + " — " + rival.summary);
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
