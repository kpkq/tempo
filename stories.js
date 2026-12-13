(() => {
  function scene(group, steps) {
    return steps.map(([skill, use, context, prompt, answer, second, third, why], index) => {
      const options = [second, third];
      options.splice((index + group.length) % 3, 0, answer);
      return { group, context, prompt, skill, use, answer, options, why };
    });
  }

  window.extraModes.push({
    id: "story",
    title: "Story Mode",
    description: "Follow three short stories and choose the verb that fits each moment.",
    questions: [
      ...scene("The photo in the piano", [
        ["Past Continuous", 1, "Last Saturday, a loose key on the school piano led Rosa to a surprise. Rosa was only halfway through the repair.",
          "Rosa ___ the key when a photo fell out.", "was fixing", "fixed", "had fixed",
          "The repair was already in progress when the photo fell out."],
        ["Past Perfect", 2, "The photo showed a young band on the school stage. Rosa recognised everyone except the drummer.",
          "Until that moment, she ___ the drummer's face.", "had never seen", "has never seen", "was never seeing",
          "Rosa is looking back over her experience up to the moment she found the photo."],
        ["Past Simple", 1, "Rosa wanted to identify the drummer. Her music teacher was in the next room. Describe her next three steps in order.",
          "She picked up the photo, walked next door and ___ it to him.", "showed", "was showing", "had shown",
          "Showing the photo was the third action in a series of finished steps."],
        ["Past Simple", 2, "The teacher laughed. The drummer was Rosa's grandmother, who had left the band in 1974. Describe her regular Friday routine throughout her years in the band.",
          "Back in those days, she ___ with the band every Friday.", "played", "was playing", "has played",
          "Every Friday describes a habit during a period that ended in 1974."],
        ["Present Perfect", 2, "That evening Rosa called her grandmother. 'Do you still have your drums?' she asked.",
          "Grandma replied, 'Of course! I ___ them since I was sixteen. Come over for a lesson!'", "have had", "had", "have been having",
          "Grandma got the drums at sixteen and still owns them as she speaks."]
      ]),
      ...scene("The midnight bakery", [
        ["Past Perfect Continuous", 0, "At midnight on Friday, the power went out at Leo's bakery. His shift had started at eight that evening.",
          "By the time the lights went out, Leo ___ for four hours without a break.", "had been working", "has been working", "was working",
          "The four hours of work lead up to a specific moment in the past."],
        ["Past Perfect", 1, "The bakery ovens went cold, but the first batch of bread was safe on the counter.",
          "Leo was relieved because he ___ the first batch out before the power cut.", "had already taken", "has already taken", "was already taking",
          "Taking the bread out earlier explains Leo's relief during the power cut."],
        ["Past Continuous", 2, "Leo and his assistant split the work during the blackout. Both tasks took the same ten minutes. Describe both jobs in progress halfway through those ten minutes.",
          "While Leo was packing the bread, his assistant ___ nearby cafés for help.", "was calling", "called", "had called",
          "The packing and the phone calls were in progress at the same time."],
        ["Future Simple", 1, "One café still had power. When the owner heard about the unbaked rolls, she made a decision on the spot.",
          "'Tell you what, I ___ my oven on for you right now.'", "will switch", "will be switching", "have switched",
          "The owner uses will to offer help as the idea occurs to her."],
        ["Past Simple", 0, "Leo baked the rolls at the café. The breakfast delivery was due at seven on Saturday morning. Describe the next event in the story.",
          "At exactly 6:55 that morning, the last box ___ at the hotel.", "arrived", "has arrived", "had arrived",
          "The exact time on Saturday places the delivery in the finished past."]
      ]),
      ...scene("A garden above the city", [
        ["Present Simple", 0, "Our block has a rooftop garden. Each family takes a regular turn looking after it. This is our permanent routine.",
          "Every Sunday, my brother ___ the tomatoes before breakfast.", "waters", "is watering", "has watered",
          "Every Sunday marks a routine. My brother takes the verb ending -s."],
        ["Present Continuous", 1, "My brother is away for just this week. Today is my third day on garden duty. Describe the temporary arrangement in progress.",
          "I ___ his place this week, just until he gets back.", "am taking", "took", "take",
          "The change in duties is temporary and is happening around now."],
        ["Present Perfect Continuous", 1, "I come downstairs covered in soil. My neighbour points at my muddy sleeves.",
          "'I ___ up potatoes,' I explain. 'That's why I'm so dirty.'", "have been digging", "am digging", "had been digging",
          "The soil on my sleeves is visible evidence of recent digging."],
        ["Present Perfect", 3, "We weigh the potatoes after each visit to the roof. It's only Wednesday and we still have half the beds to dig. Give the exact total already weighed.",
          "So far this week, we ___ twelve kilos of potatoes.", "have collected", "had collected", "have been collecting",
          "So far gives the total for a week that is still in progress."],
        ["Future Perfect", 0, "The neighbours plan to cook soup on Sunday. We expect to finish digging on Saturday night. Focus on the completed harvest.",
          "By the time the cooking starts, we ___ the last of the potatoes.", "will have dug up", "will have been digging up", "will be digging up",
          "The digging will be complete before the cooking begins on Sunday."]
      ])
    ]
  }, {
    id: "dialogue",
    title: "Dialogue Mode",
    description: "Choose your replies in three five-step conversations.",
    questions: [
      ...scene("At the ticket office", [
        ["Present Simple", 2, "Clerk: Are you asking about the regular timetable for York?",
          "You: Yes. What time ___ the first train leave on Sundays?", "does", "did", "will",
          "A regular timetable takes the present simple. Use does with the first train."],
        ["Present Continuous", 2, "Clerk: The first train leaves at seven. Have you made any plans in York tomorrow? Describe a one-off personal arrangement.",
          "You: Yes, I ___ my sister outside the station at nine tomorrow. We've agreed on the time.", "am meeting", "meet", "have met",
          "The meeting is a future arrangement with a time and place already agreed."],
        ["Future Continuous", 1, "Clerk: The seven o'clock train gets in at 8:45. I sometimes work at the York office too. Ask about the clerk?s plans without requesting a change of shift.",
          "You: ___ at the York office tomorrow evening? I might need your help there.", "Will you be working", "Will you work", "Will you have worked",
          "The traveller uses the future continuous to ask politely about an existing plan."],
        ["Future Simple", 1, "Clerk: Yes, I will. By the way, a return costs just two pounds more than a single. Which would you like?",
          "You: Oh, in that case, I ___ a return, please.", "will take", "will be taking", "have taken",
          "You decide which ticket to buy when you hear the price."],
        ["Present Perfect", 1, "Clerk: Your ticket is on its way by email. Can you see it yet? You have already opened the message.",
          "You: Yes, it ___ in my inbox. Thanks for your help!", "has just appeared", "had just appeared", "is just appearing",
          "The email has arrived and you can see the ticket now."]
      ]),
      ...scene("The radio interview", [
        ["Present Perfect", 0, "Host: Welcome to City Radio! Is this your first time on air?",
          "Guest: Yes, I ___ on the radio before.", "have never been", "had never been", "am never",
          "The guest is talking about their experience up to the present interview."],
        ["Past Simple", 0, "Host: You run a free bike repair club. When did you start it?",
          "Guest: I ___ the club two years ago.", "started", "have started", "had started",
          "Two years ago gives a finished time in the past."],
        ["Present Perfect Continuous", 0, "Host: How long have you been teaching the Saturday classes at the club?",
          "Guest: I ___ them for six months now, and I still love it.", "have been teaching", "am teaching", "had been teaching",
          "The classes began six months ago and continue today. The focus is on duration."],
        ["Present Continuous", 0, "Host: We're live at the club. What's happening behind you right now? The wheel is still loose.",
          "Guest: Two students ___ a wheel back on a bike as we speak.", "are putting", "were putting", "have put",
          "As we speak means right now. Two students takes are."],
        ["Future Simple", 2, "Host: We're out of time. We haven't arranged another interview yet. Can you promise to come back and tell us how the students get on?",
          "Guest: Absolutely. I promise I ___ back next month!", "will come", "will have come", "will be coming",
          "The guest uses will to make a promise about next month."]
      ]),
      ...scene("The missing suitcase", [
        ["Past Continuous", 0, "Agent: We're checking the airport cameras. Where were you at exactly six yesterday evening? You reached the belt at 5:55. Describe what was in progress at six.",
          "You: At six I ___ for my suitcase at belt four. I stayed there until seven.", "was waiting", "waited", "had waited",
          "Six o'clock falls inside the time you spent waiting yesterday."],
        ["Past Perfect", 0, "Agent: According to the camera, another passenger took your case at 5:50. You reached the belt at 5:55, right?",
          "You: Right. So by the time I got there, someone ___ my case.", "had already taken", "has already taken", "was already taking",
          "The passenger took the case five minutes before you arrived."],
        ["Present Perfect", 1, "Agent: Good news! The passenger has returned your case. Can you check the photo I sent?",
          "You: Yes, that's mine! I'm so glad you ___ it.", "have found", "had found", "are finding",
          "The search is over and the case is available now."],
        ["Future Continuous", 0, "Agent: Our driver can deliver your suitcase at noon tomorrow. Will you be home then? Describe what will be in progress at the time of delivery.",
          "You: I'm afraid I ___ at noon. My shift runs from nine to five tomorrow.", "will be working", "will work", "will have worked",
          "Noon is in the middle of tomorrow's shift, so the work will be in progress."],
        ["Future Perfect", 0, "Agent: How about seven tomorrow evening? Will your shift be over by then?",
          "You: Yes, I ___ my shift by then. Seven is perfect, thanks!", "will have finished", "will be finishing", "am finishing",
          "The shift ends at five, two hours before the planned delivery."]
      ])
    ]
  });
})();


