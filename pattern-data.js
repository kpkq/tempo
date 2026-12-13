(() => {
  window.patternTopics = {
    gerund:"Gerund & Infinitive", habits:"Past Habits", adapt:"Getting Used To",
    future:"Future Constructions", advice:"Preferences & Advice", cause:"Causative",
    modal:"Modal Constructions", object:"Verb + Object", prep:"Prepositional Patterns"
  };
  window.patternModes = {
    smart:"Smart Learning", choose:"Choose the Form", build:"Build the Pattern",
    meaning:"Meaning Battle", situation:"Situation → Pattern", sort:"Verb Sorting",
    transform:"Pattern Transformation", builder:"Pattern Builder",
    same:"Same Verb, Different Context", dialogue:"Dialogue"
  };
  const categories = {
    doing:"+ doing", "to do":"+ to do", both:"Both · similar meaning", meaning:"Both · different meanings"
  };
  window.patterns = [];
  window.addPattern = p => {
    p.tasks = p.tasks.map(([kind,prompt,answer,why,choices,accept]) =>
      ({kind,prompt,answer,why,choices:choices || undefined,accept:accept || []}));
    if (p.category) {
      p.tasks.push({kind:"sort",prompt:p.verb,answer:categories[p.category],
        choices:Object.values(categories),why:p.rule+" "+p.example});
    }
    window.patterns.push(p);
  };
})();
