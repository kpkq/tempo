(() => {
  function item(skill, use, prompt, answer, why, ...accept) {
    return { skill, use, prompt, answer, why, accept };
  }

  function transform(task, ...args) {
    return { ...item(...args), context: task };
  }

  const question = "Make a yes/no question.";
  const negative = "Make the sentence negative.";

  window.extraModes.push({
    id: "transform",
    title: "Sentence Transformation",
    description: "Rewrite each sentence as a yes/no question or a negative sentence. Keep the original subject, tense and details. Full forms and contractions are welcome.",
    questions: [
      transform(question, "Present Simple", 0, "Eva drives to work on Mondays.",
        "Does Eva drive to work on Mondays?",
        "Start with does for Eva and change drives to drive."),
      transform(negative, "Past Simple", 0, "They sold their car last week.",
        "They did not sell their car last week.",
        "Did carries the past tense, so sold becomes sell.",
        "They didn't sell their car last week."),
      transform(question, "Present Continuous", 1, "Your cousins are staying with you this month.",
        "Are your cousins staying with you this month?",
        "Move are before your cousins and keep staying in the -ing form."),
      transform(negative, "Present Perfect", 1, "Liam has found his keys.",
        "Liam has not found his keys.",
        "Put not after has. The past participle found stays the same.",
        "Liam hasn't found his keys.", "Liam's not found his keys."),
      transform(question, "Past Simple", 0, "The tickets were expensive last year.",
        "Were the tickets expensive last year?",
        "With the verb be, move were before the subject. You do not need did."),
      transform(negative, "Future Simple", 0, "It will snow tonight.",
        "It will not snow tonight.",
        "Add not after will. The short form of will not is won't.",
        "It won't snow tonight.", "It'll not snow tonight."),
      transform(question, "Present Perfect Continuous", 0, "The band has been rehearsing since noon.",
        "Has the band been rehearsing since noon?",
        "Move only has to the front. Keep been rehearsing together."),
      transform(negative, "Past Continuous", 0, "We were sleeping at midnight.",
        "We were not sleeping at midnight.",
        "Put not between were and sleeping.",
        "We weren't sleeping at midnight."),
      transform(question, "Past Perfect", 0, "The guests had left before the concert ended.",
        "Had the guests left before the concert ended?",
        "Move had before the guests. Leave the clause beginning with before unchanged."),
      transform(negative, "Present Simple", 2, "The museum opens at nine on Sundays.",
        "The museum does not open at nine on Sundays.",
        "Use does not with the singular subject the museum, then use open.",
        "The museum doesn't open at nine on Sundays."),
      transform(question, "Future Continuous", 1, "You will be using the meeting room this afternoon.",
        "Will you be using the meeting room this afternoon?",
        "Start with will you be using to ask politely about someone's plans."),
      transform(negative, "Past Perfect Continuous", 0, "She had been working there for a full year when the office closed.",
        "She had not been working there for a full year when the office closed.",
        "Put not after had to show that she had worked there for less than a year.",
        "She hadn't been working there for a full year when the office closed.",
        "She'd not been working there for a full year when the office closed."),
      transform(question, "Future Perfect", 0, "They will have repaired the bridge by June.",
        "Will they have repaired the bridge by June?",
        "Move will before they and leave have repaired together."),
      transform(negative, "Present Continuous", 2, "I am joining the tour tomorrow.",
        "I am not joining the tour tomorrow.",
        "Put not after am. You can shorten I am to I'm.",
        "I'm not joining the tour tomorrow.")
    ]
  });
})();
