(() => {
  const topic = "gerund";
  const category = "meaning";

  window.addPattern({
    id: "gerund-remember-doing", topic, category, verb: "remember",
    title: "Remember doing", level: "B1",
    rule: "Use remember + -ing when you look back on something you did or experienced.",
    example: "I remember seeing the sea for the first time.",
    wrong: "I remember to see the sea for the first time.",
    tip: "Ask yourself what scene you can picture. Remember + to describes a task you keep in mind.",
    tasks: [
      ["choose", "I still remember ___ on my grandfather's shoulders at the parade.", "sitting", "The parade is a scene from the speaker's childhood.", ["to sit", "sitting", "sit"]],
      ["build", "I remember ___ (hear) that song on our first date.", "hearing", "The song brings back a past experience."],
      ["meaning", "What does ‘I remember meeting Jo’ mean?", "I can recall our meeting.", "The meeting has already happened.", ["I need to arrange a meeting.", "I can recall our meeting."]],
      ["situation", "You can still picture your first solo flight. Use fly. I remember ___ alone for the first time.", "flying", "You are describing a memory of the flight."],
      ["transform", "Rewrite ‘I can clearly picture the moment I signed the contract.’ Keep the verb sign. I clearly remember ___ the contract.", "signing", "Signing is the event you recall.", [], ["having signed"]],
      ["builder", "Build a statement starting with I. Describe a memory of the day you lost your keys. Use remember and lose.", "I remember losing my keys.", "Losing the keys happened before you recalled it."],
      ["dialogue", "A: Do you know this village?\nB: Yes, I remember ___ here as a child.", "staying", "B recognises the village from a childhood visit.", ["staying", "to stay", "stay"]],
      ["same", "I remember ___ the gate. I can still hear the click in my head.", "locking", "The sound is part of a memory of the action.", ["to lock", "locking"]]
    ]
  });

  window.addPattern({
    id: "gerund-remember-to-do", topic, category, verb: "remember",
    title: "Remember to do", level: "B1",
    rule: "Use remember + to + verb to keep a task in mind and do it when needed.",
    example: "Please remember to bring your passport tomorrow.",
    wrong: "Please remember bringing your passport tomorrow.",
    tip: "Even in the past, remembered to means the task came to mind in time and you did it.",
    tasks: [
      ["choose", "Before you leave tonight, remember ___ the lights.", "to switch off", "This is a reminder about a task for tonight.", ["switching off", "switch off", "to switch off"]],
      ["build", "Please remember ___ (feed) the cat after lunch.", "to feed", "Feeding the cat is a task for later."],
      ["meaning", "What does ‘Max remembered to pay the bill’ tell us?", "Max paid the bill as planned.", "Max thought of the task in time and completed it.", ["Max paid the bill as planned.", "Max still needs to pay the bill.", "Max only planned to pay the bill."]],
      ["situation", "Remind a friend about tomorrow's trip. Use pack. Remember ___ a raincoat tonight.", "to pack", "Packing is the action your friend needs to do."],
      ["transform", "Rewrite ‘Make sure you call Mum.’ Start with Remember. Remember ___ Mum.", "to call", "Both instructions ask someone to make the call."],
      ["builder", "Build a polite reminder starting with Please. Remind someone about the file. Use remember and save.", "Please remember to save the file.", "The reminder comes before the file is saved."],
      ["dialogue", "A: The library closes at six.\nB: Thanks! I'll remember ___ the books before then.", "to return", "B promises to take care of a future task.", ["returning", "to return", "return"]],
      ["same", "The gate must be secure tonight. When you leave, remember ___ it.", "to lock", "The speaker wants the listener to act on the reminder.", ["locking", "to lock"]]
    ]
  });

  window.addPattern({
    id: "gerund-stop-doing", topic, category, verb: "stop",
    title: "Stop doing", level: "B1",
    rule: "Use stop + -ing to name the activity that ends.",
    example: "The baby stopped crying and fell asleep.",
    wrong: "The baby stopped to cry and fell asleep.",
    tip: "The activity can end for a moment or for good. Stop + to gives the purpose of a pause.",
    tasks: [
      ["choose", "The audience stopped ___ when the film began. The room was silent.", "talking", "The talking ended, so the room became quiet.", ["talking", "to talk", "talk"]],
      ["build", "The printer stopped ___ (work) halfway through the report.", "working", "The printer was working and then it failed."],
      ["meaning", "What happened when ‘Lena stopped eating meat’?", "She gave up meat.", "Eating meat is the habit that ended.", ["She took a break for a meal.", "She gave up meat."]],
      ["situation", "Your neighbour's music is keeping you awake. Use play. Could you stop ___ music for tonight?", "playing", "You want the music that is already playing to end."],
      ["transform", "Rewrite ‘We no longer use plastic bags.’ Use stopped and use. We stopped ___ plastic bags.", "using", "Using plastic bags was a habit that ended."],
      ["builder", "Build a past statement starting with The children. Say their laughter ended. Use laugh.", "The children stopped laughing.", "Laughing is what the children were doing before they fell quiet."],
      ["dialogue", "A: Why is the floor dry now?\nB: The pipe finally stopped ___ after the repair.", "leaking", "The repair ended the leak.", ["to leak", "leak", "leaking"]],
      ["same", "We stopped ___ photos when the camera battery died.", "taking", "The dead battery brought the activity to an end.", ["to take", "taking"]]
    ]
  });

  window.addPattern({
    id: "gerund-stop-to-do", topic, category, verb: "stop",
    title: "Stop to do", level: "B1",
    rule: "Use stop + to + verb to explain why you pause one activity to do something else.",
    example: "We were walking home when we stopped to tie our shoes.",
    wrong: "We were walking home when we stopped tying our shoes.",
    tip: "Ask why you paused. The verb after to names the new action you paused for.",
    tasks: [
      ["choose", "Halfway up the hill, we stopped ___ our breath before climbing on.", "to catch", "We paused the climb so we could recover.", ["catching", "to catch", "catch"]],
      ["build", "On the drive home, I stopped ___ (buy) some milk at a shop.", "to buy", "Buying milk was the reason for interrupting the drive."],
      ["meaning", "What does ‘The runners stopped to drink’ mean?", "They paused their run for a drink.", "Drinking was the purpose of the pause.", ["They finished drinking.", "They paused their run for a drink."]],
      ["situation", "You pause your bike ride because a tourist needs directions. Use help. I stopped ___ a tourist.", "to help", "You interrupted the ride so you could help."],
      ["transform", "Rewrite ‘She paused because she wanted a look at the sign.’ Use read to express purpose. She stopped ___ the sign.", "to read", "The short infinitive still expresses purpose."],
      ["builder", "Build a past statement starting with We. Say you paused your journey because you needed the map. Use stop and check.", "We stopped to check the map.", "Checking the map explains the pause in the journey."],
      ["dialogue", "A: Why did you pause your talk?\nB: I stopped ___ a question from the audience.", "to answer", "B interrupted the talk so someone could get an answer.", ["to answer", "answering", "answer"]],
      ["same", "The view was beautiful, so we stopped ___ photos before continuing our walk.", "to take", "The walk paused so the group could take photos.", ["taking", "to take"]]
    ]
  });

  window.addPattern({
    id: "gerund-try-doing", topic, category, verb: "try",
    title: "Try doing", level: "B1",
    rule: "Use try + -ing to suggest or test a method and see whether it helps.",
    example: "As an experiment, try adding a little salt to the soup.",
    wrong: "As an experiment, try add a little salt to the soup.",
    tip: "The action itself may be easy. The question is whether it will solve the problem.",
    tasks: [
      ["choose", "If the room feels dark, try ___ the desk closer to the window and see if that helps.", "moving", "A different desk position is a possible solution.", ["move", "moving", "moved"]],
      ["build", "As a quick experiment, try ___ (change) the font and see which version looks clearer.", "changing", "You can test the effect of a different font."],
      ["meaning", "What does ‘I tried using a timer to focus’ suggest?", "I tested a method for improving my focus.", "The timer was a possible solution to a problem.", ["I found it hard to start the timer.", "I tested a method for improving my focus."]],
      ["situation", "Suggest an experiment for a friend who sleeps badly. Use avoid. Try ___ coffee after lunch and see if you sleep better.", "avoiding", "The experiment tests whether less caffeine helps."],
      ["transform", "Rewrite as a suggestion for an experiment. ‘What if you take a different route?’ Use take. Try ___ a different route.", "taking", "A new route is one option to test."],
      ["builder", "Build a suggestion starting with Try. Suggest testing whether a restart helps. Use restart and the router.", "Try restarting the router.", "A restart is a possible fix to test."],
      ["dialogue", "A: This sauce tastes a bit flat.\nB: Try ___ some lemon juice and see what you think.", "adding", "B suggests a taste test with a new ingredient.", ["add", "added", "adding"]],
      ["same", "To test a simple way to cool the room, we tried ___ the window. It opened easily, but the room stayed hot.", "opening", "They opened the window to test its effect on the temperature.", ["opening", "to open"]]
    ]
  });

  window.addPattern({
    id: "gerund-try-to-do", topic, category, verb: "try",
    title: "Try to do", level: "B1",
    rule: "Use try + to + verb to describe an effort to achieve a goal.",
    example: "I tried to lift the box, but it was too heavy.",
    wrong: "I tried lift the box, but it was too heavy.",
    tip: "Trying tells us about the effort. Look at the rest of the sentence to find out if it worked.",
    tasks: [
      ["choose", "I tried my best ___ awake, but I fell asleep before the end.", "to stay", "Staying awake took effort and the speaker failed.", ["staying", "stay", "to stay"]],
      ["build", "She tried hard ___ (reach) the top shelf, but she was too short.", "to reach", "The shelf was difficult to reach despite her effort."],
      ["meaning", "What do we know from ‘Dan tried to win the race’?", "Dan made an effort to win.", "The sentence tells us his goal but leaves the result open.", ["Dan definitely lost.", "Dan made an effort to win.", "Dan definitely won."]],
      ["situation", "You ran as fast as you could but missed the bus. Use catch. I tried my best ___ the bus.", "to catch", "Catching the bus was your goal."],
      ["transform", "Rewrite ‘It took a lot of effort for them to remain calm.’ Use stay. They tried hard ___ calm.", "to stay", "Staying calm was difficult and required effort."],
      ["builder", "Build a past statement starting with I. Describe an effort you made with the puzzle. Use solve. Include hard immediately after tried.", "I tried hard to solve the puzzle.", "Hard stresses the effort made to solve the puzzle."],
      ["dialogue", "A: Did you manage to move the piano?\nB: No. We tried ___ it, but it wouldn't move an inch.", "to push", "They made an effort but could not move the piano.", ["push", "to push", "pushed"]],
      ["same", "We tried ___ the window, but the lock was broken and we couldn't get it open.", "to open", "Opening the window was the goal they could not achieve.", ["opening", "to open"]]
    ]
  });

  window.addPattern({
    id: "gerund-forget-doing", topic, category, verb: "forget",
    title: "Forget doing", level: "B2",
    rule: "Use forget + -ing when an experience has happened and you are talking about the memory of it.",
    example: "I'll never forget hearing my daughter's first words.",
    wrong: "I'll never forget to hear my daughter's first words.",
    tip: "I'll never forget + -ing is common for vivid memories. In a positive sentence, forgot + -ing means the memory was lost.",
    tasks: [
      ["choose", "I'll never forget ___ the northern lights for the first time.", "seeing", "The first sight of the lights made a lasting impression.", ["to see", "seeing", "see"]],
      ["build", "I'll never forget ___ (hold) my baby brother for the first time.", "holding", "Holding the baby was a memorable experience."],
      ["meaning", "What does ‘I'd completely forgotten meeting Eva before’ mean?", "We had met, but I had lost the memory of it.", "The meeting happened before the speaker forgot about it.", ["I missed a meeting with Eva.", "We had met, but I had lost the memory of it."]],
      ["situation", "Your team won a final last year. Use win to describe a lasting memory. I'll never forget ___ that match.", "winning", "You still remember the victory clearly."],
      ["transform", "Rewrite ‘I will always remember my first swim with dolphins.’ Use swim. I will never forget ___ with dolphins for the first time.", "swimming", "Never forgetting the swim means the memory stays with you."],
      ["builder", "Build a statement starting with I will never. Describe a lasting memory of a trip to Rome. Use forget and visit.", "I will never forget visiting Rome.", "The visit happened and the memory will last."],
      ["dialogue", "A: You told me that story yesterday.\nB: Did I? I'd completely forgotten ___ you!", "telling", "B told the story but no longer remembered doing so.", ["telling", "to tell", "tell"]],
      ["same", "I had forgotten ___ the email until I found a copy in my Sent folder.", "sending", "The copy shows that the email went out. Only the memory was missing.", ["to send", "sending"]]
    ]
  });

  window.addPattern({
    id: "gerund-forget-to-do", topic, category, verb: "forget",
    title: "Forget to do", level: "B1",
    rule: "Use forget + to + verb when a task slips your mind and you miss it.",
    example: "I forgot to set my alarm, so I woke up late.",
    wrong: "I forgot setting my alarm, so I woke up late.",
    tip: "Ask whether the task happened. If you forgot to do it, it was still undone at the time.",
    tasks: [
      ["choose", "I forgot ___ my phone last night, so the battery is dead.", "to charge", "The phone got no power because the task slipped the speaker's mind.", ["charging", "charge", "to charge"]],
      ["build", "Don't forget ___ (bring) your ticket to the concert.", "to bring", "The speaker reminds you about a task before the concert."],
      ["meaning", "What does ‘Sara forgot to book a table’ mean?", "She made no reservation because it slipped her mind.", "The booking was a task Sara missed.", ["She booked a table and lost the details.", "She made no reservation because it slipped her mind."]],
      ["situation", "You left your umbrella at home by mistake. Use take. I forgot ___ my umbrella with me.", "to take", "You meant to take the umbrella but left without it."],
      ["transform", "Rewrite ‘Ben didn't water the plants because it slipped his mind.’ Use water. Ben forgot ___ the plants.", "to water", "Ben missed the task, so the plants got no water."],
      ["builder", "Build a past statement starting with Mia. Say the letter went unposted because it slipped her mind. Use forget and post.", "Mia forgot to post the letter.", "Posting was the intended action that Mia missed."],
      ["dialogue", "A: Where's the attachment?\nB: Sorry, I forgot ___ it. I'll send it now.", "to include", "The attachment was missing from the first message.", ["including", "to include", "include"]],
      ["same", "I forgot ___ the email. It's still in my Drafts folder.", "to send", "The draft is still there because the intended action never happened.", ["to send", "sending"]]
    ]
  });
})();
