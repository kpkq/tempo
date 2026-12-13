(() => {
  const charts = [
    ["Present Simple", 0, "I swim every Monday as part of my normal weekly routine. Which tense presents it as a steady habit?", ["Present Continuous", "Present Perfect Continuous"],
      "The dots on both sides of now show that I swim regularly."],
    ["Past Simple", 0, "Yesterday I went for one swim. Which tense reports the whole event at that finished past time?", ["Past Continuous", "Present Perfect"],
      "The dot marks one completed event at a specific time in the past."],
    ["Future Simple", 0, "I haven't arranged anything yet. Which tense gives a simple prediction about whether I'll swim tomorrow?", ["Present Continuous", "Future Continuous"],
      "The dot is after now. We can use will and the base verb to make a prediction."],
    ["Present Continuous", 0, "You're watching me live. Which tense gives a snapshot of my swim at this exact moment?", ["Present Simple", "Present Perfect Continuous"],
      "The bar crosses the line marked Now. The swim is still in progress."],
    ["Past Continuous", 0, "Yesterday I started before eight and stopped after eight. Which tense shows the swim in progress at 8 am?", ["Past Simple", "Past Perfect Continuous"],
      "The swim began before 8 am and continued after it. The whole bar is in the past."],
    ["Future Continuous", 0, "Tomorrow I'll start before eight and stop after eight. Which tense shows the swim in progress at 8 am?", ["Present Continuous", "Future Simple"],
      "The bar crosses 8 am to the right of Now. The swim will be in progress then."],
    ["Present Perfect", 1, "My swim is over, so I can go home now. Which tense explicitly links finishing to this present result?", ["Past Simple", "Present Continuous"],
      "The dot shows a finished swim. The curve links it to a result in the present."],
    ["Past Perfect", 0, "The pool closed yesterday. Which tense makes it clear from the verb form alone that I finished my swim earlier?", ["Past Simple", "Past Continuous"],
      "Both events are in the past. The dot comes before closing time, so we use had finished for the earlier event."],
    ["Future Perfect", 0, "Imagine it's noon tomorrow and my swim is already over. Which tense looks back from noon at the completed swim?", ["Future Simple", "Future Continuous"],
      "The dot comes before a future deadline. Will have finished describes the result by noon."],
    ["Present Perfect Continuous", 0, "I'm still swimming. Which tense stresses the time spent swimming from an hour ago right up to now?", ["Present Continuous", "Present Perfect"],
      "The hour of swimming reaches Now. Have been swimming focuses on the time spent on the activity."],
    ["Past Perfect Continuous", 0, "When the pool closed yesterday, I was still swimming. Which tense stresses how long the activity had continued by then?", ["Past Continuous", "Past Perfect"],
      "The bar ends at a past event. Had been swimming tells us how long the activity lasted up to that point."],
    ["Future Perfect Continuous", 0, "At noon tomorrow I'll still be swimming. Which tense stresses the hour of activity leading up to that point?", ["Future Continuous", "Future Perfect"],
      "The bar covers the hour leading up to a future point. Will have been swimming highlights that duration."]
  ];

  const visual = charts.map(([skill, use, prompt, alternatives, why], index) => {
    const options = [...alternatives];
    options.splice((index * 2 + 1) % 3, 0, skill);
    return { skill, use, prompt, why, timeline: skill, answer: skill, options };
  });

  // Base form, past simple, past participle, then one sentence for each form.
  const verbs = [
    ["begin", "began", "begun", "The concert ___ at eight last night.", "The meeting has just ___."],
    ["break", "broke", "broken", "I ___ my glasses yesterday.", "Someone has ___ the lock."],
    ["bring", "brought", "brought", "Mia ___ a cake to the party last week.", "Have you ___ your passport?"],
    ["buy", "bought", "bought", "We ___ this sofa in May.", "I've already ___ the tickets."],
    ["catch", "caught", "caught", "He ___ the last train home yesterday.", "We've both ___ a cold."],
    ["choose", "chose", "chosen", "We ___ the blue curtains on Saturday.", "Have you ___ a topic yet?"],
    ["come", "came", "come", "My cousins ___ to visit last weekend.", "The neighbours have ___ over for dinner."],
    ["do", "did", "done", "I ___ the washing up after dinner last night.", "Have you ___ your homework?"],
    ["drink", "drank", "drunk", "She ___ two cups of tea yesterday morning.", "I've already ___ all my water."],
    ["drive", "drove", "driven", "We ___ to the coast last Sunday.", "I've never ___ a van before."],
    ["eat", "ate", "eaten", "They ___ lunch outside yesterday.", "Have you ever ___ fresh figs?"],
    ["fall", "fell", "fallen", "The temperature ___ sharply last night.", "All the leaves have ___ off the tree."],
    ["find", "found", "found", "I ___ an old photo yesterday.", "We've finally ___ a flat."],
    ["fly", "flew", "flown", "We ___ to Lisbon last April.", "She's never ___ alone before."],
    ["forget", "forgot", "forgotten", "I ___ my keys yesterday.", "I've ___ the code again."],
    ["give", "gave", "given", "He ___ me a lift last Friday.", "They've ___ us more time."],
    ["go", "went", "gone", "I ___ hiking last weekend.", "Tom isn't here. He's ___ home."],
    ["know", "knew", "known", "I ___ the answer straight away yesterday.", "We've ___ each other for years."],
    ["leave", "left", "left", "The bus ___ ten minutes ago.", "I've ___ my phone at home."],
    ["make", "made", "made", "We ___ soup last night.", "You've ___ a lot of progress."],
    ["meet", "met", "met", "We first ___ in 2019.", "Have you ___ our new manager?"],
    ["ride", "rode", "ridden", "I ___ my bike to work yesterday.", "Have you ever ___ a horse?"],
    ["run", "ran", "run", "She ___ five kilometres last Sunday.", "We've ___ out of milk."],
    ["see", "saw", "seen", "I ___ a fox last night.", "Have you ___ my wallet?"],
    ["send", "sent", "sent", "I ___ the parcel on Monday.", "She's already ___ the report."],
    ["sing", "sang", "sung", "We ___ together at school last year.", "I've never ___ in public."],
    ["speak", "spoke", "spoken", "I ___ to the landlord yesterday.", "Have you ___ to the team yet?"],
    ["swim", "swam", "swum", "We ___ across the lake last summer.", "I've never ___ in the ocean."],
    ["take", "took", "taken", "We ___ a taxi last night.", "Someone has ___ my seat."],
    ["teach", "taught", "taught", "My aunt ___ me to cook as a child.", "He has ___ English for ten years."],
    ["wear", "wore", "worn", "She ___ a red coat yesterday.", "I've only ___ these boots once."],
    ["write", "wrote", "written", "I ___ this story last winter.", "He's ___ three novels so far."]
  ];

  const forms = ["V2 (past simple)", "V3 (past participle)"];
  const questions = forms.flatMap((form, i) => verbs.map(([base, past, participle, simple, perfect]) => ({
    skill: "Irregular verbs",
    use: null,
    context: `Write the ${form} form of "${base}".`,
    prompt: i ? perfect : simple,
    answer: i ? participle : past,
    why: (i ? "Use V3 after have or has in the present perfect." : "Use V2 for this finished past event.") +
      ` The forms are ${base}, ${past}, ${participle}.`
  })));

  window.extraModes.push({
    id: "visual",
    title: "Timeline Challenge",
    description: "Read the dots and bars on each timeline and choose the tense.",
    questions: visual
  });
  window.extraModes.push({
    id: "verbs",
    title: "Irregular Verbs",
    description: "Practise the past simple and past participle of 32 irregular verbs in context.",
    questions
  });
})();
