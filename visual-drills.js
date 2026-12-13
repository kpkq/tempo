(() => {
  const charts = [
    ["Present Simple",0,"The dots repeat on both sides of Now. Together they show a regular routine.",["Present Continuous","Past Simple","Present Perfect"]],
    ["Past Simple",0,"One dot to the left of Now shows a single past event, viewed as a whole.",["Past Continuous","Present Perfect","Past Perfect"]],
    ["Future Simple",0,"One dot to the right of Now shows a future event viewed as a whole.",["Future Continuous","Future Perfect","Present Simple"]],
    ["Present Continuous",0,"The bar crosses Now, showing an activity in progress at the moment of speaking.",["Present Simple","Present Perfect Continuous","Past Continuous"]],
    ["Past Continuous",0,"The bar crosses a marked point in the past. The action was already happening then and continued afterwards.",["Past Simple","Past Perfect Continuous","Present Continuous"]],
    ["Future Continuous",0,"The future marker sits inside the bar. The activity will already be happening at that moment.",["Future Simple","Present Continuous","Future Perfect Continuous"]],
    ["Present Perfect",1,"The dashed curve links an earlier event to Now. The focus is its present result.",["Past Simple","Present Continuous","Present Perfect Continuous"]],
    ["Past Perfect",0,"The curve connects an earlier event to a later point, both before Now. The event was already complete at that point.",["Past Simple","Present Perfect","Past Perfect Continuous"]],
    ["Future Perfect",0,"Both points are after Now. The curve shows a result that will already be complete by the later point.",["Future Simple","Future Continuous","Future Perfect Continuous"]],
    ["Present Perfect Continuous",0,"The curve spans a bar leading up to Now. The focus is how long the activity has been going on.",["Present Continuous","Present Perfect","Past Perfect Continuous"]],
    ["Past Perfect Continuous",0,"The curve spans a bar leading up to a past marker. It measures the time spent on an activity before that moment.",["Past Continuous","Past Perfect","Present Perfect Continuous"]],
    ["Future Perfect Continuous",0,"The curve spans a bar leading up to a future marker. It shows how long an activity will have been going on by then.",["Future Continuous","Future Perfect","Present Perfect Continuous"]]
  ];

  const visual = charts.map(([skill, use, why, alternatives], index) => ({
    skill, use, why, timeline: skill, answer: skill, options: [skill, ...alternatives],
    // Stable identifier for saved attempts. The challenge itself only displays the diagram.
    prompt: "Timeline " + (index + 1)
  }));

  window.extraModes.push({
    id: "visual",
    title: "Timeline Challenge",
    description: "Read the dots and bars on each timeline and choose the tense.",
    questions: visual
  });

})();
