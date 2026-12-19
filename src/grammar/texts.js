(() => {
  const key = "tempo.texts.tenses.v1";
  const settings = { focus:"common", format:"choose", pair:0 };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (["common","pair","mixed"].includes(saved?.focus)) settings.focus = saved.focus;
    if (saved?.format === "type") settings.format = "type";
    if (Number.isInteger(saved?.pair) && window.comparisons[saved.pair]) settings.pair = saved.pair;
  } catch { /* Settings are optional in private browsing. */ }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(settings)); } catch { /* Keep in memory. */ }
  }

  function add(parent, tag, cls, label) {
    const el = document.createElement(tag);
    el.className = cls;
    if (label !== undefined) el.textContent = label;
    parent.append(el);
    return el;
  }

  function switcher(root, texts = false) {
    const bar = add(root, "nav", "text-switch" + (texts ? " right" : ""));
    bar.setAttribute("aria-label","Practice type");
    const exercises = add(bar,"a","","Exercises");
    exercises.href = "#practice";
    const stories = add(bar,"a","","Texts");
    stories.href = "#practice/tenses/texts";
    (texts ? stories : exercises).setAttribute("aria-current","page");
    root.querySelector(".hero").after(bar);
  }

  function setup(root, record) {
    const hero = root.querySelector(".hero");
    root.replaceChildren(hero);
    hero.querySelector("p:last-child").textContent = "Complete one story at a time. Use the context to choose each verb form.";
    switcher(root,true);
    add(root,"h2","choose","Practice focus");
    const list = add(root,"div","mode-list card");
    const pairs = add(root,"select","text-pairs");
    pairs.setAttribute("aria-label","Tense pair");
    window.comparisons.forEach(({a,b},i) => pairs.add(new Option(a + " vs " + b,i)));
    pairs.value = settings.pair;
    pairs.hidden = settings.focus !== "pair";
    pairs.onchange = () => { settings.pair = Number(pairs.value); save(); };
    for (const [id,label,description] of [
      ["common","Commonly confused","Practise a surprise pair of tenses. See the pair after checking."],
      ["pair","Specific pair","Pick two tenses to compare in a story."],
      ["mixed","Mixed tenses","Follow the story across several tenses."]
    ]) {
      const row = add(list,"label","mode-row");
      const copy = add(row,"span","");
      add(copy,"strong","",label);
      add(copy,"small","",description);
      const input = add(row,"input","");
      input.type = "radio";
      input.name = "text-focus";
      input.checked = settings.focus === id;
      input.onchange = () => {
        settings.focus = id;
        pairs.hidden = id !== "pair";
        save();
      };
    }
    add(root,"h2","choose","Answer format");
    const formats = add(root,"div","text-switch");
    for (const name of ["Choose","Type"]) {
      const button = add(formats,"button","",name);
      button.onclick = () => { settings.format = name.toLowerCase(); save(); update(); };
    }
    function update() {
      formats.classList.toggle("right",settings.format === "type");
      for (const btn of formats.children) btn.setAttribute("aria-pressed",btn.textContent.toLowerCase() === settings.format);
    }
    update();
    add(root,"button","primary start-practice","Start practice →").onclick = () => start(root,record);
  }

  function pick(bank, config, history) {
    const pair = window.comparisons[config.pair];
    const pool = bank.filter(s => config.focus === "mixed" ? !s.pair :
      s.pair && (config.focus === "common" || (s.pair.includes(pair.a) && s.pair.includes(pair.b))));
    const last = new Map();
    for (const a of history) if (a.modeId === "texts") last.set(a.storyId,a.at);
    const oldest = Math.min(...pool.map(s => last.get(s.id) || 0));
    const candidates = pool.filter(s => (last.get(s.id) || 0) === oldest);
    return candidates[Math.floor(Math.random()*candidates.length)];
  }

  function start(root,record) {
    const story = pick(window.tenseTexts,settings,window.tenseHistory());
    play(root,story,settings,record,() => setupFromStory(root,record),() => start(root,record));
  }

  function setupFromStory(root,record) {
    root.replaceChildren(document.getElementById("home").content.cloneNode(true));
    setup(root,record);
    window.scrollTo(0,0);
  }

  function review(root,record,attempt,back) {
    const story = window.tenseTexts.find(s => s.id === attempt.storyId);
    if (!story || !story.gaps[attempt.gap]) return back();
    play(root,story,{format:attempt.format,focus:"common"},record,back,null,[attempt.gap]);
  }

  const structure = {
    "Present Simple":"base form / verb + s", "Present Continuous":"am / is / are + verb-ing",
    "Present Perfect":"have / has + past participle", "Present Perfect Continuous":"have / has been + verb-ing",
    "Past Simple":"past form", "Past Continuous":"was / were + verb-ing",
    "Past Perfect":"had + past participle", "Past Perfect Continuous":"had been + verb-ing",
    "Future Simple":"will + base form", "Future Continuous":"will be + verb-ing",
    "Future Perfect":"will have + past participle", "Future Perfect Continuous":"will have been + verb-ing"
  };
  const clean = value => value.trim().toLowerCase().replace(/\s+/g," ").replace(/’/g,"'");
  function grade(q,entry) {
    if (clean(entry) === clean(q.formError.form)) return {correct:false,formError:q.formError.why};
    const correct = [q.form,...(q.accept || [])].some(v => clean(v) === clean(entry));
    const chosen = correct ? q.skill : Object.entries(q.options).find(([v]) => clean(v) === clean(entry))?.[1];
    return {correct,chosen};
  }

  function choices(q) {
    return window.optionOrder([q.form, ...Object.keys(q.options), q.formError.form]);
  }

  function play(root,story,config,record,back,next,indices = story.gaps.map((_,i)=>i)) {
    root.replaceChildren();
    window.scrollTo(0,0);
    const panel = add(root,"section","card text-panel");
    add(panel,"button","text-back",next ? "← Back to practice" : "← Back to stats").onclick = back;
    const topic = add(panel,"p","eyebrow",config.focus === "pair" ? story.pair.join(" vs ") :
      config.focus === "mixed" ? "Mixed tenses" : "Tenses in context");
    add(panel,"h1","",story.title);
    const tools = add(panel,"div","text-tools");
    const count = add(tools,"strong","");
    count.setAttribute("role","status");
    const hint = add(tools,"button","secondary");
    const message = add(tools,"p","");
    message.setAttribute("aria-live","polite");
    const passage = add(panel,"div","text-body");
    const check = add(panel,"button","primary start-practice","Check answers");
    const fields = [], hints = story.gaps.map(()=>0);
    const fragments = story.text.split("___");
    let active = indices[0];
    const rule = q => window.lessons.find(l => l.name === q.skill).rules[q.rule].title;
    function showHint() {
      const q = story.gaps[active];
      const n = hints[active];
      hint.disabled = n === 3;
      hint.textContent = "Hint · " + (active+1) + " (" + n + "/3)";
      message.textContent = ["","Look at “" + q.clue + "”.",rule(q),structure[q.skill]][n];
      for (const mark of passage.querySelectorAll("mark")) mark.replaceWith(mark.textContent);
      for (const span of passage.querySelectorAll(".text-fragment")) {
        const pos = span.textContent.indexOf(q.clue);
        if (!n || pos < 0) continue;
        const text = span.textContent;
        span.replaceChildren(text.slice(0,pos));
        add(span,"mark","",q.clue);
        span.append(text.slice(pos+q.clue.length));
      }
      for (const i of indices) fields[i].classList.toggle("current",i === active);
    }
    hint.onclick = () => { hints[active]++; showHint(); };
    function update() {
      const filled = indices.filter(i=>fields[i].value.trim()).length;
      count.textContent = filled + " / " + indices.length + " completed";
      check.disabled = filled !== indices.length;
    }
    const typing = config.format === "type";
    story.gaps.forEach((q,i) => {
      add(passage,"span","text-fragment",fragments[i]);
      if (!indices.includes(i)) return add(passage,"strong","text-fixed",q.form);
      const label = add(passage,"label","text-gap");
      add(label,"small","",i+1 + " · " + q.verb);
      const input = fields[i] = add(label,typing ? "input" : "select","");
      input.setAttribute("aria-label","Gap " + (i+1) + " · " + q.verb);
      if (typing) {
        input.autocomplete = "off";
        input.spellcheck = false;
        input.setAttribute("autocapitalize","off");
        input.maxLength = 80;
      } else {
        input.add(new Option("Choose…",""));
        for (const value of choices(q)) input.add(new Option(value,value));
      }
      input.onfocus = () => { active = i; showHint(); };
      input.oninput = update;
      function advance() {
        update();
        const remaining = indices.filter(j => !fields[j].value.trim());
        const target = remaining.find(j=>j>i) ?? remaining[0];
        (fields[target] || check).focus();
      }
      if (typing) input.onkeydown = e => { if (e.key === "Enter" && !e.isComposing) advance(); };
      else input.onchange = advance;
    });
    add(passage,"span","text-fragment",fragments.at(-1));
    showHint();
    update();

    check.onclick = () => {
      check.disabled = true;
      tools.remove();
      check.remove();
      for (const mark of passage.querySelectorAll("mark")) mark.replaceWith(mark.textContent);
      if (story.pair) topic.textContent = story.pair.join(" vs ");
      const result = add(panel,"div","text-result");
      const mistakes = [];
      for (const i of indices) {
        const q = story.gaps[i];
        const entry = fields[i].value.trim();
        const {correct,chosen,formError} = grade(q,entry);
        const attempt = {modeId:"texts",storyId:story.id,gap:i,format:config.format,
          questionId:"texts-"+story.id+"-"+i,skill:q.skill,expected:q.skill,chosen,rule:q.rule,
          correct,hints:hints[i],at:Date.now()};
        if (!correct) {
          mistakes.push(i);
          attempt.response = entry;
          attempt.extraRetry = {skill:q.skill,prompt:story.title+" · Gap "+(i+1)+" ("+q.verb+")",
            answer:q.form,why:q.why};
        }
        record(attempt);
        const label = fields[i].parentNode;
        const answer = document.createElement("button");
        label.replaceWith(answer);
        answer.className = correct ? "text-ok" : "text-error";
        answer.append((correct ? "✓ " : "✗ ") + (i+1) + " ");
        if (!correct) add(answer,"s","",entry);
        answer.append(correct ? entry : " → "+q.form);
        const detail = add(panel,"details","text-detail");
        detail.open = !correct;
        add(detail,"summary","",(correct ? "✓ " : "✗ ")+(i+1)+" · "+q.form+" · "+q.skill);
        if (!correct) add(detail,"p","","Your answer · "+entry+(chosen ? " ("+chosen+")" : ""));
        if (formError) add(detail,"p","","Verb form · "+formError);
        add(detail,"p","","“"+q.clue+"” — "+q.why);
        add(detail,"p","text-rule",rule(q)+" · "+structure[q.skill]);
        add(detail,"a","","View theory →").href = "#learn/tense/"+encodeURIComponent(q.skill);
        answer.onclick = () => { detail.open = true; detail.querySelector("summary").focus(); detail.scrollIntoView({block:"center"}); };
      }
      const score = indices.length - mistakes.length;
      const used = hints.reduce((a,b)=>a+b,0);
      add(result,"h2","",score+" / "+indices.length+" correct · "+Math.round(score/indices.length*100)+"%");
      add(result,"p","",used+" hint"+(used===1?"":"s")+" used");
      const actions = add(result,"div","text-actions");
      if (next) add(actions,"button","primary","Next text →").onclick = next;
      if (mistakes.length) add(actions,"button","secondary","Retry mistakes").onclick =
        () => play(root,story,config,record,back,next,mistakes);
      add(actions,"button","secondary",next ? "Back to practice" : "Back to stats").onclick = back;
      result.tabIndex = -1;
      result.focus({preventScroll:true});
      panel.scrollIntoView({block:"start"});
    };
  }
  window.textPractice = {setup,switcher,review,pick,grade,choices};
})();
