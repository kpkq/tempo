(() => {
  const mode = window.extraModes.find(m => m.id === "transform");
  const rows = [
    {
      "Does Eva drives to work on Mondays?":
        "Does already carries the -s ending for Eva. Use drive after it."
    },
    {
      "They didn't sold their car last week.":
        "Didn't already puts the sale in the past. Use sell after didn't."
    },
    {
      "Do your cousins staying with you this month?":
        "Staying needs a form of be. Start with are because your cousins is plural."
    },
    {
      "Liam doesn't have his keys.":
        "This says Liam has no keys with him. He may have found them and left them at home."
    },
    {
      "Did the tickets were expensive last year?":
        "Were can start the question on its own. Adding did gives the question two past tense verbs."
    },
    {
      "It won't be snow tonight.":
        "Snow is a verb in this prediction. Use it directly after won't. In won't be snowing, be needs the -ing form."
    },
    {
      "Is the band rehearsing since noon?":
        "Is the band rehearsing asks about now. Since noon connects a past starting time to now, so use has been rehearsing."
    },
    {
      "We didn't sleep at midnight.":
        "The original describes what was in progress at midnight. Didn't sleep changes the tense and loses that focus."
    },
    {
      "Had the guests leave before the concert ended?":
        "Had needs the past participle left to ask about the earlier event. Leave is the base form."
    },
    {
      "The museum isn't open at nine on Sundays.":
        "This says the museum is closed at nine. Saying it doesn't open at nine leaves another possibility. It might open earlier."
    },
    {
      "Will you use the meeting room this afternoon?":
        "Will you use can sound like a request. Will you be using asks about plans the other person already has."
    },
    {
      "She hasn't been working there for a full year when the office closed.":
        "Hasn't been working measures time up to now. The office closed in the past, so measure back from that day with hadn't been working."
    },
    {
      "Will they be repairing the bridge by June?":
        "This asks whether work will be underway by June. The original sentence says the repairs will be complete by then."
    },
    {
      "I don't join the tour tomorrow.":
        "Don't join sounds like a routine or a schedule. I'm not joining describes your personal arrangement for tomorrow."
    }
  ];

  mode.questions.forEach((q, i) => {
    q.contrasts = rows[i];
  });
})();
