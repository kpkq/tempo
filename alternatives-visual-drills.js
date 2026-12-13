(() => {
  const contrasts = {
    "Present Simple": {
      "Present Continuous": "One bar crossing Now would show a single activity happening at this moment.",
      "Past Simple": "An isolated past event would sit entirely to the left of Now. This pattern continues into the future.",
      "Present Perfect": "A link back from Now would highlight a result or experience up to the present. The repeated dots extend beyond Now."
    },
    "Past Simple": {
      "Past Continuous": "A bar crossing a marked past moment would show an action in progress.",
      "Present Perfect": "A dashed curve to Now would link the past event to a present result.",
      "Past Perfect": "That would need another point in the past from which to look back at the event."
    },
    "Future Simple": {
      "Future Continuous": "A bar crossing a future point would show an activity in progress then.",
      "Future Perfect": "That would place the dot before a second future point and link the two.",
      "Present Simple": "The routine diagram has repeated dots on both sides of Now. Here there is just one future event."
    },
    "Present Continuous": {
      "Present Simple": "A regular habit would have repeated dots. This is a snapshot of one activity.",
      "Present Perfect Continuous": "A duration measured up to Now would have a dashed curve ending there.",
      "Past Continuous": "A past snapshot would put the whole bar and its reference point to the left of Now."
    },
    "Past Continuous": {
      "Past Simple": "A single dot would present the event as a whole. The marked time falls inside an activity.",
      "Past Perfect Continuous": "A dashed curve and a bar leading up to the past marker would emphasise duration before that moment.",
      "Present Continuous": "A present snapshot would place Now inside the bar. This activity lies entirely in the past."
    },
    "Future Continuous": {
      "Future Simple": "One dot would present a whole future event. The marker here falls partway through it.",
      "Present Continuous": "A snapshot of what is happening now would put the bar across Now. Here the bar starts later.",
      "Future Perfect Continuous": "That diagram measures duration up to a future point. Here the marker falls in the middle of the activity."
    },
    "Present Perfect": {
      "Past Simple": "An isolated dot in the past would describe when the event happened. The curve adds a link to Now.",
      "Present Continuous": "A bar crossing Now would mean the action is happening as we speak.",
      "Present Perfect Continuous": "A bar would show time spent on an activity leading up to Now. The dot shows a result."
    },
    "Past Perfect": {
      "Past Simple": "A single past dot would report an event without looking back from another past point.",
      "Present Perfect": "The curve would end at Now. This one ends earlier.",
      "Past Perfect Continuous": "A bar would emphasise how long an activity lasted before the past marker. Here the earlier event is a dot."
    },
    "Future Perfect": {
      "Future Simple": "One future dot would simply predict an event. Here another future point sets a deadline.",
      "Future Continuous": "A bar crossing the future marker would show an activity still in progress at that time.",
      "Future Perfect Continuous": "A bar leading to the marker would measure time spent on an activity. The dot highlights completion."
    },
    "Present Perfect Continuous": {
      "Present Continuous": "A bar crossing Now without a curve would show what is happening this instant.",
      "Present Perfect": "A dot linked to Now would highlight a result. The bar focuses on time spent on an activity.",
      "Past Perfect Continuous": "A duration measured up to a past point would end to the left of Now."
    },
    "Past Perfect Continuous": {
      "Past Continuous": "A bar crossing the marker would show what was happening then. Here the curve measures the duration leading up to it.",
      "Past Perfect": "A dot linked to a past marker would highlight a completed result. The bar highlights an ongoing activity.",
      "Present Perfect Continuous": "The curve would reach Now. Here its endpoint is in the past."
    },
    "Future Perfect Continuous": {
      "Future Continuous": "A bar crossing the marker would show what will be happening then. The curve measures the duration leading up to it.",
      "Future Perfect": "A dot linked to a future marker would emphasise a completed result. The bar shows time spent on the activity.",
      "Present Perfect Continuous": "That duration would reach Now. Here the entire interval lies to the right of Now."
    }
  };
  const mode = window.extraModes.find(item => item.id === "visual");
  for (const q of mode.questions) q.contrasts = contrasts[q.skill];
})();
