(() => {
  const story = [
    // The photo in the piano
    {
      "fixed": "This tells us the repair happened as a whole at that point. The photo interrupted Rosa halfway through the job.",
      "had fixed": "This puts the completed repair before the photo fell out. Rosa was still working on the key."
    },
    {
      "has never seen": "This covers Rosa's life up to now, but she saw the face when she found the photo.",
      "was never seeing": "This suggests a repeated situation. Rosa is looking back over all her experience before a single past moment."
    },
    {
      "was showing": "This would put us in the middle of showing the photo. The narrator lists three complete steps in order.",
      "had shown": "This looks back to an earlier action. Showing the photo is the next step after entering the room."
    },
    {
      "was playing": "This could describe a temporary run of shows. The teacher is describing her regular habit throughout her time in the band.",
      "has played": "This could describe regular performances up to now. 'Back in those days' limits them to her years in the band."
    },
    {
      "had": "This places ownership in the past. Grandma still owns the drums and is counting the years since she was sixteen.",
      "have been having": "A continuous form fits repeated activities such as having lessons. Here 'have' means 'own', a state."
    },

    // The midnight bakery
    {
      "has been working": "This counts four hours back from now. Leo's four hours ended at midnight on Friday when the lights went out.",
      "was working": "This would describe what Leo was doing at midnight. We also need to count the four hours leading up to that moment."
    },
    {
      "has already taken": "This reports where the bread is now. Leo felt relieved at a past moment because the bread was already out then.",
      "was already taking": "This would show Leo in the middle of taking the bread out. The batch was already safe on the counter."
    },
    {
      "called": "This can report the calls as a completed task. Here we want a snapshot of both jobs in progress together.",
      "had called": "This looks back at earlier calls. The assistant was still making them as Leo packed."
    },
    {
      "will be switching": "This sounds like an activity already planned for later. The owner is making a spontaneous offer.",
      "have switched": "This would tell Leo the oven is already on. The owner has just decided to switch it on for him."
    },
    {
      "has arrived": "This works for news such as 'The box has arrived!' Here the speaker gives a finished past time, 6:55 that morning.",
      "had arrived": "This looks back from a later past point. Here the arrival at 6:55 is the next event in the story."
    },

    // A garden above the city
    {
      "is watering": "This suggests a temporary arrangement or an action happening now. The speaker describes a permanent Sunday routine.",
      "has watered": "This looks back at completed watering up to today. The speaker is stating a standing routine."
    },
    {
      "took": "This could describe the moment you took over. The focus here is on doing your brother's job throughout this week.",
      "take": "This sounds like a regular duty. The speaker is covering for just one week."
    },
    {
      "am digging": "This puts you in the middle of digging. You have already left the garden, and the mud shows what you were doing.",
      "had been digging": "This would explain why you were dirty at a past moment. Your neighbour is looking at the mud now."
    },
    {
      "had collected": "This gives a total up to a past point, such as last Wednesday. 'So far this week' counts up to today.",
      "have been collecting": "The continuous form emphasises ongoing collection. Twelve kilos is the exact total already weighed."
    },
    {
      "will have been digging up": "This emphasises time spent digging. Here the important point is that every potato will already be out of the ground.",
      "will be digging up": "This means the digging will still be in progress when cooking starts. The plan is to finish the night before."
    }
  ];

  const dialogue = [
    // At the ticket office
    {
      "did": "This asks about an earlier timetable. You want the current Sunday schedule.",
      "will": "This asks about a future departure. The clerk is explaining a regular timetable that applies every Sunday."
    },
    {
      "meet": "This sounds like a timetable or a routine. You are describing one personal arrangement with your sister.",
      "have met": "This could tell the clerk you have met someone before. The station meeting is still ahead."
    },
    {
      "Will you work": "This can sound like a request to take a shift. You only want to check the clerk?s existing plans.",
      "Will you have worked": "This looks back at work completed by a future point. You want to know whether the clerk will be on duty that evening."
    },
    {
      "will be taking": "This sounds like an existing plan. The price has just prompted you to choose the return.",
      "have taken": "This presents the choice as already made. 'Oh, in that case' signals that you are deciding as you speak."
    },
    {
      "had just appeared": "This would mean the email appeared just before another past event. The clerk is asking what you can see now.",
      "is just appearing": "This shows the email coming into view. You can already open and read the complete message."
    },

    // The radio interview
    {
      "had never been": "This would fit a story about a past first interview. The guest is speaking live for the first time now.",
      "am never": "This describes how rarely you appear on air in general. The question asks about your entire experience before today."
    },
    {
      "have started": "The present perfect can announce a new club, but 'two years ago' gives a specific finished time.",
      "had started": "This looks back from a later past event. The host asks directly when the club began."
    },
    {
      "am teaching": "This describes your current assignment. The question asks how long it has continued since it began.",
      "had been teaching": "This counts six months up to another past event. The interviewer's question counts up to today."
    },
    {
      "were putting": "This describes an earlier scene. 'As we speak' tells listeners what is happening live.",
      "have put": "This describes a completed repair. The students are still fitting the wheel."
    },
    {
      "will have come": "This looks back on a completed return from a future deadline. The guest is promising a visit next month.",
      "will be coming": "This would typically announce an expected arrangement. Here the guest makes a new commitment in response to the host."
    },

    // The missing suitcase
    {
      "waited": "This presents the wait as a whole event. The agent needs a snapshot from the middle of it.",
      "had waited": "This looks back at an earlier wait. At six you were still at the belt and had another hour to go."
    },
    {
      "has already taken": "This would report a missing case now. You are working out what had happened by 5:55 yesterday.",
      "was already taking": "This suggests the passenger was still taking the suitcase when you arrived. The camera shows the action was already complete."
    },
    {
      "had found": "This would place the discovery before another past moment. You are reacting to the news and the photo right now.",
      "are finding": "This sounds like a process in progress. The photo shows that the case has already been located."
    },
    {
      "will work": "This could announce a decision to work at noon. You are describing a shift already in progress then.",
      "will have worked": "This would focus on work completed by noon. The shift will still have five hours left."
    },
    {
      "will be finishing": "This puts you near the end of the shift at seven. You will have been off duty for two hours.",
      "am finishing": "This could give your scheduled finishing time, as in 'I'm finishing at five'. Here you want to say the shift will already be over by seven."
    }
  ];

  const extra = {
    story: [
      ["has been fixing", "This connects recent work to the present. The interruption took place last Saturday."],
      ["will never have seen", "This predicts someone's experience by a future point. Rosa is looking back from a moment last Saturday."],
      ["has shown", "This reports a result now. The story follows what Rosa did next after walking into the room."],
      ["has been playing", "This suggests a routine continuing until recently. Grandma left the band in 1974."],
      ["had had", "This would count years of ownership up to a past point. Grandma is counting up to the moment she speaks."],
      ["worked", "This could report a complete four-hour shift. Here the blackout interrupts work already in progress."],
      ["had already been taking", "This focuses on an ongoing or repeated action. The single batch was completely out of the oven."],
      ["had been calling", "This would look back on calls leading up to a past moment. The narrator is describing two actions side by side."],
      ["will have switched", "This predicts completion by a future deadline. The owner is offering to do something immediately."],
      ["was arriving", "This would show the delivery in progress. The story gives the exact point when the box reached the hotel."],
      ["has been watering", "This could describe a recent pattern continuing up to now. The speaker is stating a permanent routine."],
      ["had taken", "This looks back from a later past event. You are covering for your brother at present."],
      ["have dug", "This would focus on a result such as a pile of potatoes. The question is what activity left soil on your clothes."],
      ["will have collected", "This would count the harvest up to a future point. 'So far' sets the endpoint at the present."],
      ["had dug up", "This looks back from a past event. The Sunday cooking is still ahead."]
    ],
    dialogue: [
      ["has", "A perfect question would need 'left' after the subject. Here 'leave' asks about the regular schedule."],
      ["will have met", "This would look back at a completed meeting from a future point. Nine is the appointment time itself."],
      ["Have you been working", "This asks about recent work leading up to now. You want to check a shift tomorrow evening."],
      ["take", "This could describe which ticket you usually buy. Hearing the price prompts a new choice."],
      ["will have appeared", "This predicts the email's arrival by a future time. You can already read it."],
      ["will never have been", "This would look back from a future first appearance. The guest is already on air now."],
      ["was starting", "This would put the club launch in progress. The host asks for the date the club began."],
      ["was teaching", "This describes classes during a past period. The guest is counting six months up to today."],
      ["have been putting", "This would focus on work leading up to now. The host asks for a live snapshot of the action."],
      ["came", "This reports an earlier visit. The promise concerns next month."],
      ["have been waiting", "This connects the wait to the present. You left the belt yesterday evening."],
      ["had already been taking", "This suggests an ongoing or repeated activity. The camera recorded a single completed event at 5:50."],
      ["will find", "This suggests the search is still ahead. The photo confirms the agent already has the case."],
      ["will have been working", "This would look back at time spent working by noon. The question asks what you will be doing at noon itself."],
      ["had finished", "This would fit a past delivery. The driver is coming tomorrow evening."]
    ]
  };

  for (const [id, rows] of [["story", story], ["dialogue", dialogue]]) {
    const mode = window.extraModes.find(item => item.id === id);
    mode.questions.forEach((question, index) => {
      const [option, reason] = extra[id][index];
      question.options.push(option);
      question.contrasts = {...rows[index], [option]: reason};
    });
  }
})();

