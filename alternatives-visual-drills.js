(() => {
  const rows = [
    {
      "Present Continuous": "'I'm swimming every Monday' suggests a temporary arrangement. This is my usual weekly routine.",
      "Present Perfect Continuous": "'I've been swimming every Monday' looks back at a series of recent swims. Here I'm describing a steady habit."
    },
    {
      "Past Continuous": "'I was swimming' takes us inside the activity. The single dot represents the whole swim.",
      "Present Perfect": "'I've swum' can describe experience up to now. Yesterday gives a specific, finished past time."
    },
    {
      "Present Continuous": "'I'm swimming tomorrow' suggests I've made a plan. So far I'm only guessing.",
      "Future Continuous": "'I'll be swimming tomorrow' presents the swim as part of the expected course of the day. Here I'm simply guessing whether it will happen."
    },
    {
      "Present Simple": "'I swim' usually tells you what I do regularly. You're watching one swim live.",
      "Present Perfect Continuous": "'I've been swimming' looks back at recent activity. I could even be out of the water already."
    },
    {
      "Past Simple": "'I swam at eight' could mean I started at eight. The bar shows I was already in the water.",
      "Past Perfect Continuous": "'I had been swimming' looks back at the time before eight. The question asks what was happening at eight itself."
    },
    {
      "Present Continuous": "'I'm swimming at eight tomorrow' describes an arrangement. It could mean eight is my start time.",
      "Future Simple": "'I'll swim at eight' can be a decision to start at eight. The chart puts eight halfway through my swim."
    },
    {
      "Past Simple": "'I finished my swim' reports a past event. The listener needs the context to see why it matters now.",
      "Present Continuous": "'I'm finishing my swim' means I'm still on the last part. I'm already free to go home."
    },
    {
      "Past Simple": "'I finished before the pool closed' works because 'before' gives the order. 'Finished' alone doesn't show which event came first.",
      "Past Continuous": "'I was finishing my swim when the pool closed' puts me on the last part of the swim at closing time. I was already done."
    },
    {
      "Future Simple": "'I'll finish by noon' can promise the same deadline. It predicts the finish from now instead of looking back from noon.",
      "Future Continuous": "'I'll be finishing my swim at noon' puts the final part of the swim at noon. The chart shows an earlier finish."
    },
    {
      "Present Continuous": "'I'm swimming' describes this moment. 'I'm swimming for an hour' can give my planned session length, even if I've just started.",
      "Present Perfect": "'I've swum for an hour' can sound like I've reached my target and stopped. Here the activity is still going on."
    },
    {
      "Past Continuous": "'I was swimming when the pool closed' says what I was doing then. It leaves out the hour leading up to closing time.",
      "Past Perfect": "'I had swum for an hour' gives a total and could describe a completed session. I was still swimming when the pool closed."
    },
    {
      "Future Continuous": "'I'll be swimming at noon' shows what I'll be doing then. I could have started just a minute earlier.",
      "Future Perfect": "'I'll have swum for an hour by noon' can give a total across several swims. The bar shows one continuous effort still in progress at noon."
    }
  ];

  const extraChoices = [
    ["Present Perfect", "'I've swum every Monday' counts a run of Mondays up to today. Here the Mondays are part of my normal schedule."],
    ["Past Perfect", "'I had swum' would look back from a later past event. Yesterday's swim is the only event on this timeline."],
    ["Present Simple", "'I swim tomorrow' could describe a scheduled race. There's no timetable here, just a prediction."],
    ["Present Perfect", "'I've swum' reports a swim or a distance already covered. The live view shows what I'm doing this very second."],
    ["Past Perfect", "'I had swum by eight' puts the swim before eight. The bar continues past eight."],
    ["Future Perfect", "'I'll have swum by eight' looks back at a swim already completed by eight. I'll still be in the water then."],
    ["Present Perfect Continuous", "'I've been swimming' can explain why my hair is wet now. It leaves open whether the swim is over."],
    ["Past Perfect Continuous", "'I had been swimming' shows activity leading up to a past point. I could still have been in the pool when it closed."],
    ["Future Perfect Continuous", "'I'll have been swimming' stresses the time spent in the water before noon. It doesn't tell us that I'll be out by then."],
    ["Past Continuous", "'I was swimming an hour ago' describes a single moment in the past. It leaves out the stretch from then to now."],
    ["Present Perfect Continuous", "'I've been swimming for an hour' measures time up to now. The end of the hour in this story was yesterday, when the pool closed."],
    ["Present Perfect Continuous", "'I've been swimming for an hour' counts back from the moment I speak. Here we need to count back from noon tomorrow."]
  ];
  const mode = window.extraModes.find(mode => mode.id === "visual");
  mode.questions.forEach((question, index) => {
    question.contrasts = rows[index];
    const [choice, reason] = extraChoices[index];
    question.options.push(choice);
    question.contrasts[choice] = reason;
  });
})();
