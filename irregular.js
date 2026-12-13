(() => {
  const key = "tempo.tenses.irregular.v1";
  const labels = {off:"Off", mixed:"Mixed", only:"Only"};
  const help = {
    off:"Regular verbs only, such as walk and play.",
    mixed:"Practise both regular and irregular verbs.",
    only:"Irregular verbs only, such as go and write."
  };
  let mode = "mixed";
  try {
    const saved = window.localStorage.getItem(key);
    if (Object.hasOwn(labels, saved)) mode = saved;
  } catch { /* Continue in memory when storage is disabled. */ }

  // Classify the main verb, even when the answer uses its base or -ing form.
  // Include British variants used by the lessons, e.g. learn → learnt.
  const irregular = new Set(`arise awake be bear beat become begin bend bet bind bite bleed blow
    break breed bring build burn burst buy catch choose come cost cut deal dig do draw dream drink
    drive eat fall feed feel fight find fly forbid forget forgive freeze get give go grow hang have
    hear hide hit hold hurt keep know lay lead learn leave lend let lie light lose make mean meet
    mistake pay put quit read ride ring rise run say see seek sell send set shake shine shoot show
    shut sing sink sit sleep slide smell speak spell spend spill split spread spring stand steal stick
    strike swear swim take teach tear tell think throw understand wake wear win write`.split(/\s+/));

  // Authored exercises without a verb cue, including older saved questions.
  // Only inspect the solution. A different verb in the context is irrelevant.
  const bases = new Map(Object.entries({
    "live":"lived|have lived",
    "cook":"was cooking|doesn't",
    "leave":"leaves|had left|does",
    "lose":"have lost", "get":"will get", "bake":"have been baking", "walk":"walked",
    "finish":"will have finished", "be":"have you ever been|have never been",
    "hold":"are you holding", "do":"were you doing", "use":"will you be using",
    "fly":"hadn't", "meet":"are meeting|am meeting",
    "work":"work|worked|had been working|will you be working|will be working",
    "write":"was writing|has written", "take":"took|will take|had already taken|am taking",
    "fix":"was fixing", "see":"had never seen", "show":"showed", "play":"played",
    "have":"have had", "call":"was calling", "switch":"will switch", "arrive":"arrived",
    "water":"waters", "dig":"have been digging|will have dug up", "collect":"have collected",
    "appear":"has just appeared", "start":"started", "teach":"have been teaching",
    "put":"are putting", "come":"will come", "wait":"was waiting", "find":"have found"
  }).flatMap(([base, forms]) => forms.split("|").map(form => [form, base])));
  const transforms = new Map([
    ["Eva drives", "drive"], ["They sold", "sell"], ["Your cousins are staying", "stay"],
    ["Liam has found", "find"], ["The tickets were", "be"], ["It will snow", "snow"],
    ["The band has been rehearsing", "rehearse"], ["We were sleeping", "sleep"],
    ["The guests had left", "leave"], ["The museum opens", "open"],
    ["You will be using", "use"], ["She had been working", "work"],
    ["They will have repaired", "repair"], ["I am joining", "join"]
  ]);
  function baseVerb(q) {
    if (q.verb) return q.verb.toLowerCase();
    if (typeof q === "string") return q.split("|")[1]?.trim();
    const prompt = q.sentence || q.prompt || q.data?.[0] || q[0] || "";
    const cue = prompt.match(/___\s*\(([^)]+)\)/);
    if (cue) return cue[1].trim().toLowerCase().split(/[\s/]+/).at(-1);
    const form = typeof q.answer === "number" ? q.forms?.[q.answer] : q.answer;
    const base = bases.get(form?.toLowerCase());
    if (base) return base;
    for (const [prefix, verb] of transforms) if (prompt.startsWith(prefix)) return verb;
  }

  window.irregularMode = () => mode;
  window.irregularFilter = pool => pool.filter(item => {
    const q = item.q || item;
    if (mode === "mixed" || q.timeline || item.mode?.id === "visual") return true;
    const verb = baseVerb(q);
    if (!verb && q.skill !== "Irregular verbs") return false;
    return (q.skill === "Irregular verbs" || irregular.has(verb)) === (mode === "only");
  });

  let sequence = 0;
  window.irregularSettings = (parent, onchange) => {
    const card = document.createElement("section");
    card.className = "card irregular-settings";
    const id = "irregular-" + (++sequence);
    card.innerHTML = `<div><h2 id="${id}">Irregular verbs</h2><p aria-live="polite"></p></div>
      <div role="radiogroup" aria-labelledby="${id}"></div>`;
    const group = card.lastElementChild;
    const description = card.querySelector("p");
    description.textContent = help[mode];
    for (const [value, title] of Object.entries(labels)) {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = id;
      input.value = value;
      input.checked = value === mode;
      input.onchange = () => {
        if (!input.checked) return;
        mode = value;
        description.textContent = help[mode];
        try { window.localStorage.setItem(key, mode); }
        catch { description.textContent += " This setting applies until you reload."; }
        onchange?.(mode);
      };
      label.append(input, title);
      group.append(label);
    }
    parent.append(card);
    return card;
  };
})();
