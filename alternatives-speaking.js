(() => {
  const rows = {
    situation: [
      {
        "is leaving": "This suggests a temporary change to the schedule. The tourist wants the usual time.",
        "will leave": "This can announce a future schedule. You're reading out the current timetable."
      },
      { "stay": "I stay with my cousin sounds like a routine. You're only there while the painters work." },
      {
        "lost": "Lost reports the event and is common in American English. Have lost highlights why you're locked out now.",
        "had lost": "Had lost looks back from a later past event. You're explaining why you can't get in now."
      },
      { "cycled": "This can sound as if the call made you start cycling. You were already on your bike when it came." },
      {
        "am getting": "I'm getting it suggests you're already on your way to the door. You're just volunteering.",
        "am going to get": "This announces your intention. I'll get it is the usual quick offer when the bell rings."
      },
      { "has already started": "Has already started describes the situation now. Your reference point is when you sat down at 7:10." },
      {
        "was baking": "Was baking looks back at a past stretch of time. You're counting the morning's work right up to now.",
        "have baked": "Have baked puts more weight on the work done. The continuous form draws attention to the hours of activity behind the mess."
      },
      { "will have taken": "That would put the end of the test before 10:30. You still have half an hour left at that point." },
      {
        "have walked": "Back then places the walks in a finished period. Have walked would connect them to the present.",
        "were walking": "Were walking can describe a temporary routine at that stage. Here you're summing up a long-standing school habit."
      },
      { "have been knowing": "Know describes a relationship here. Even with since 2018, use have known for this state." },
      {
        "will be finishing": "This puts the final work around the start of the meeting. The report will be ready two hours earlier.",
        "will finish": "Will finish can promise to meet a deadline. Will have finished looks back from two at a task already complete by then."
      },
      { "have been waiting": "This counts the waiting time up to now. The wait ended when the bus arrived at six." }
    ],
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
    same: [
      {
        "worked": "Worked places the shifts in a past period. This is still your regular Saturday job.",
        "am working": "This suggests a temporary run of Saturday shifts. The speaker describes a permanent routine."
      },
      { "work": "I work at the café usually identifies your regular workplace. You're only helping there this week." },
      {
        "was working": "Was working presents the job as an ongoing situation or background. Here you're reporting the full two years as one finished period.",
        "have worked": "Have worked can describe experience up to now. Before graduation places both years in a finished past period."
      },
      { "will have worked": "This looks back at work completed by noon. The question is about what you'll be doing halfway through the shift." },
      {
        "wrote": "Wrote presents writing the novel as a whole event. The power cut interrupted just one part of it.",
        "had been writing": "This looks back at the writing leading up to the power cut. The focus is on what Maya was doing at the instant the lights failed."
      },
      { "is writing": "Is writing shows the draft is in progress but doesn't cover the time from March until now. Since March needs a perfect form here." },
      {
        "has been writing": "This highlights Maya's recent activity and leaves it open whether the book is finished.",
        "wrote": "Wrote tells us about a past achievement. Has written links the finished book directly to Maya's search for a publisher now."
      },
      { "has already written": "Has already written looks back from today. The sentence looks back from the July meeting to the finished book in May." },
      {
        "were taking": "Were taking suggests a temporary travel pattern around the move. You're describing a settled habit over many years.",
        "have taken": "Have taken connects journeys to the present. Before the move sets a clear end to the train routine."
      },
      { "take": "We take works for several travellers. Sam is one person, so the Friday routine needs takes." },
      {
        "are taking": "This can sound like a firm arrangement. You haven't even checked which trains are available yet.",
        "are going to take": "This states an intention. We'll take captures the moment you choose the train in response to the cancellation."
      },
      { "have taken": "This counts ten trips up to today. The tenth trip is still ahead, so count forward to Sunday night." }
    ]
  };

  const extraChoices = {
    situation: {
      0: ["will be leaving", "This would describe departures expected during a coming period, such as next season. The tourist wants the standard timetable in force now."],
      2: ["have been losing", "This suggests a series of incidents, as if you keep misplacing your keys. One missing set is keeping you outside right now."],
      4: ["will be getting", "This sounds like an activity you already expect to be doing. The doorbell prompts a new offer to help."],
      6: ["am baking", "This could describe your plan for the whole morning. The flour on your hands points to the time you have already spent baking."],
      8: ["had walked", "Had walked would look back from another moment in the past, such as the day you moved away. Here the walks themselves are the story."],
      10: ["am finishing", "This would describe a current activity or an arrangement to finish the report. You want to look back from two and say the report will already be done."]
    },
    qa: {
      0: ["Did you ever go", "You might ask this about a finished period, such as the years your friend lived in Portugal. Have you ever been makes the whole period up to today clear."],
      2: ["were you holding", "This asks about an earlier moment. You can still see the ticket right next to your friend's face."],
      4: ["had you done", "This asks what was already complete by midnight. Your friend still had a suitcase to finish packing."],
      6: ["was leaving", "This would put you in the middle of leaving the wallet behind. At lunch the wallet was already at home."],
      8: ["Will you have used", "This asks whether a use of the car will be over by ten. You need to know if the other person will be using it at ten itself."],
      10: ["will be meeting", "This also works for an expected event in tomorrow's schedule. We're meeting puts the emphasis on the appointment you have already made."]
    },
    same: {
      0: ["have been working", "This looks back at a series of Saturdays leading up to today. Here you're stating your permanent work schedule."],
      2: ["had been working", "This stresses how long you had been doing the job when graduation came. The point here is to sum up the entire two-year job as a finished event."],
      4: ["had written", "This places the completed novel before the power cut. Maya was still halfway through chapter three."],
      6: ["was writing", "This shows Maya at work at some past moment. It leaves the reader wondering whether she ever finished the book."],
      8: ["had taken", "This could look back from the move at a record of earlier journeys. The order is already clear from before, and you're simply telling us about your old routine."],
      10: ["will be taking", "This sounds like an update on an expected journey. You're making the choice as you speak, before you even know the schedule."]
    }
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
