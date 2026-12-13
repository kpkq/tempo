(() => {
  const rows = {
    qa: [
      {
        "Had you ever been": "This asks about visits before a past point, such as a move abroad. You're counting visits up to today.",
        "Have you just been": "Just asks about a very recent trip. You want to include visits made years ago."
      },
      { "hidden": "Hidden needs a helper such as have. For yesterday's action, the past form on its own is hid." },
      {
        "do you hold": "This asks about a usual way of holding tickets. You've only noticed this one occasion.",
        "have you been holding": "This suggests you've noticed the position over a period of time. You just looked up and saw it."
      },
      { "don't": "Don't goes with I, you, we or they. The question begins with Does your brother, so reply with he doesn't." },
      {
        "did you do": "This asks what action you took at midnight. The reply describes packing that was already under way.",
        "had you been doing": "This looks back at the activity leading up to midnight. You want a picture of that exact moment."
      },
      { "am learning": "I'm learning it for six months can describe a planned course length. Six months have already passed here." },
      {
        "left": "Left can work in casual speech when the order is clear. Had left explicitly puts the mistake before the discovery.",
        "have left": "I've left my wallet at home fits a discovery you make now. Here you're recalling what you realised at lunch."
      },
      { "don't tell": "I don't tell describes your usual behaviour. Your friend wants a promise about what you'll do with this secret." },
      {
        "Will you use": "This can sound like a request to use the car or a question about a decision. You're checking whether it will be free.",
        "Are you going to use": "This asks about an intention. Will you be using focuses on whether the car will be in use at ten."
      },
      { "haven't": "No, I haven't would deny any flight experience up to now. The trip to Rome was your first flight." },
      {
        "will meet": "Will meet states a future fact. Are meeting makes the agreed appointment sound like an entry in your diary.",
        "are going to meet": "This stresses your plan to meet. The focus here is the time and place you've agreed with the designer."
      },
      { "will have ran": "Ran is the simple past, as in I ran yesterday. After will have, use the participle run." }
    ],
  };

  const extraChoices = {
    qa: {
      0: ["Did you ever go", "You might ask this about a finished period, such as the years your friend lived in Portugal. Have you ever been makes the whole period up to today clear."],
      2: ["were you holding", "This asks about an earlier moment. You can still see the ticket right next to your friend's face."],
      4: ["had you done", "This asks what was already complete by midnight. Your friend still had a suitcase to finish packing."],
      6: ["was leaving", "This would put you in the middle of leaving the wallet behind. At lunch the wallet was already at home."],
      8: ["Will you have used", "This asks whether a use of the car will be over by ten. You need to know if the other person will be using it at ten itself."],
      10: ["will be meeting", "This also works for an expected event in tomorrow's schedule. We're meeting puts the emphasis on the appointment you have already made."]
    },
  };
  for (const [id, contrasts] of Object.entries(rows)) {
    const mode = window.extraModes.find(m => m.id === id);
    mode.questions.forEach((q, i) => {
      q.contrasts = contrasts[i];
      if (!q.options) return;
      const [choice, reason] = extraChoices[id][i];
      q.options.push(choice);
      q.contrasts[choice] = reason;
    });
  }
})();
