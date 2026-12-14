(() => {
  // Match time references in the question, never in the learner's input.
  const day = "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday";
  const month = "January|February|March|April|May|June|July|August|September|October|November|December";
  const number = "(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|a|an|several|many|half an)";
  const unit = "(?:seconds?|minutes?|hours?|days?|weeks?|months?|years?|decades?)";
  const point = "(?:the end of |the start of )?(?:(?:this |last |next )?(?:"+day+"|"+month+"|week|month|year|summer|winter|spring|autumn|morning|evening|night|weekend)|noon|midnight|dawn|sunrise|lunchtime|tomorrow|yesterday|then|now|\\d+(?::\\d+)?(?: ?[ap]m)?)";
  const patterns = [
    "by the time [^.,!?;_]{1,48}(?=[,.!?;]|$)", "by the time", "by this time (?:tomorrow|next year|next week)",
    "by the end of the (?:day|week|month|year)", "by (?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)",
    "in "+number+" "+unit, "one day", "I (?:think|promise|bet|believe)", "probably",
    "when (?:you arrive|we arrive|I was a child)", "for the past "+number+" "+unit,
    "(?:by|since|until|before|after|at) "+point, "(?:for )?"+number+" "+unit+" ago",
    "for "+number+" "+unit, "for (?:hours|years|days|weeks|months)", "in (?:19|20)\\d\\d",
    "this time tomorrow","(?:last|next|this|every|each) (?:"+day+"|"+month+"|day|week|month|year|night|weekend|morning|evening|summer|winter|spring|autumn)",
    "on (?:"+day+")s","(?:once|twice) a (?:week|month|day|year)","all (?:day|morning|night|week|evening)",
    "how long","so far","back then","at the moment","at that moment","right now","these days","the first time",
    "yesterday","tomorrow","now","already","still","ever","never","yet","recently","lately","usually","often","always","sometimes","while","since"
  ];
  const regex = new RegExp("\\b(?:"+patterns.join("|")+")\\b","gi");
  function mark(root) {
    const found = new Set();
    if (!root) return [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      if (node.parentElement.closest("ins,del,.gap,mark")) continue;
      const parts = [];
      let i = 0;
      for (const m of node.data.matchAll(regex)) {
        const tag = document.createElement("mark");
        tag.textContent = m[0];
        found.add(m[0]);
        parts.push(node.data.slice(i,m.index),tag);
        i = m.index + m[0].length;
      }
      if (i) node.replaceWith(...parts,node.data.slice(i));
    }
    return [...found];
  }
  window.markTime = mark;
  window.optionOrder = options => {
    const order = [...options];
    for (let i=order.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [order[i],order[j]] = [order[j],order[i]];
    }
    return order;
  };
  window.showAnswer = (box,q,correct,response,answer,tense,detail) => {
    function add(tag,cls,text,parent=box) {
      const n = document.createElement(tag);
      n.className = cls;
      n.textContent = text;
      parent.append(n);
      return n;
    }
    box.classList.add(correct ? "right" : "wrong");
    add("h2","",correct ? "Correct!" : "Not quite");
    if (!correct && response) add("del","fb-miss",response);
    add("span","fb-label",correct ? "Answer" : "Correct answer");
    add("strong","fb-answer",answer);
    if (tense && tense!==answer) add("span","fb-tense",tense);
    add("h3","fb-label","Why it works");
    const panel = box.closest(".practice");
    if (q.clue) {
      const line = add("div","fb-cues","Context clue");
      add("mark","",q.clue,line);
    } else if (tense && panel) {
      const cues = [...panel.querySelectorAll(".practice-prompt,.extra-context,.mix-prompt")].flatMap(mark);
      const clue = panel.querySelector(".practice-prompt mark")?.textContent;
      const labels = [...new Set([clue,...cues].filter(Boolean))];
      if (labels.length) {
        const line = add("div","fb-cues","Context clue"+(labels.length>1?"s":""));
        for (const label of labels) add("mark","",label,line);
      } else add("p","fb-context","Use the situation here. No single time word decides the tense.");
    }
    add("p","fb-why",q.why);
    if (detail) add("p","fb-why",detail);
    let rivals = Object.entries(q.contrasts || {});
    if (q.forms && q.errors) {
      q.forms.forEach((f,i)=>{
        const error = q.errors[f];
        if (!error || f===q.form || !Object.hasOwn(q.errors,f)) return;
        const name = q.tenses?.[i] || q.options?.[i] || q.review?.[1];
        rivals.push([name || f,error,f]);
      });
      rivals.push(...Object.entries(q.extraChoices || {}));
    } else if (q.errors && q.options) {
      q.options.forEach((o,i)=>{ if (q.errors[i] && i!==q.answer) rivals.push([o,q.errors[i]]); });
    }
    if (!rivals.length && tense) {
      const pair = window.useContrast?.[tense]?.[q.rule ?? q.use ?? q.drillUse];
      if (pair) rivals.push(pair);
    }
    const match = ([label,,form])=>!!response && (response===label || response===form);
    rivals.sort((a,b)=>Number(match(b))-Number(match(a)));
    rivals.forEach(([label,reason,form],i)=>{
      const row = add(i?"details":"div","fb-rival","");
      add(i?"summary":"strong","","Why not “"+label+"”?",row);
      if (form && form!==label) add("b","fb-form",form,row);
      add("p","",reason,row);
    });
  };
})();
