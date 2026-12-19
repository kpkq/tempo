(() => {
  const root = document.getElementById("app");
  const icon = d => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  window.prepareSkills();
  const startMode = id => {
    location.hash = id === "texts" ? "practice/tenses/texts" :
      (window.practiceModes.some(m=>m.id===id) ? "mode/" : "train/") + encodeURIComponent(id);
  };
  const home = () => { location.hash = "practice"; };
  window.practiceConfusion = (expected, chosen) => {
    location.hash = "confusion/" + [expected, chosen].map(encodeURIComponent).join("/");
  };

  function trainConfusion(parts) {
    const back = () => { location.hash = "stats/grammar"; };
    const [a, b] = parts.map(id => window.lessons.find(l => encodeURIComponent(l.name) === id)?.name);
    if (!a || !b || a === b) return back();
    const mode = window.makePairMode(a, b);
    mode.questions = window.irregularFilter(mode.questions);
    if (!mode.questions.length) return window.noVerbMatches(root);
    const drill = location.hash;
    window.renderPractice(root, mode, attempt => record({ ...attempt, drill }), (score, total, retry) => {
      finish(mode.title, score, total, retry);
      const button = root.querySelector(".secondary");
      button.textContent = "Back to stats";
      button.onclick = back;
    }, back);
  }
  const preferences = {length:10, kind:"smart"};


  window.noVerbMatches = parent => {
    parent.innerHTML = '<section class="card practice"><h1>No matching exercises</h1><p>Change the irregular verb setting to practise this topic.</p><a href="#practice">Back to practice</a></section>';
    window.irregularSettings(parent,render);
  };

  function tenseSelector(update) {
    const names = window.lessons.map(l => l.name);
    const selection = window.taskPicker.formatsFor("tense-targets", names);
    const section = document.createElement("section");
    section.className = "tense-targets";
    section.innerHTML = '<div class="vp-heading"><h2 id="tense-title">Tenses to practise</h2><button class="vp-toggle"></button></div>' +
      '<div class="card tense-grid" role="group" aria-labelledby="tense-title"></div>';
    const toggle = section.querySelector("button");
    const grid = section.querySelector(".tense-grid");
    const boxes = names.map(name => {
      const row = document.createElement("label");
      row.className = "mode-row";
      const box = document.createElement("input");
      selection.bind(box, name, refresh);
      row.append(name, box);
      grid.append(row);
      return box;
    });
    function refresh() {
      toggle.textContent = names.every(selection.has) ? "Clear all" : "Select all";
      update();
    }
    toggle.onclick = () => {
      selection.replace(names.every(selection.has) ? [] : names);
      for (const box of boxes) box.checked = selection.has(box.value);
      refresh();
    };
    root.querySelector("#mode-title").before(section);
    toggle.textContent = names.every(selection.has) ? "Clear all" : "Select all";
    return () => names.every(selection.has) ? undefined : names.filter(selection.has).map(encodeURIComponent).join(",");
  }

  function showHome(route = "") {
    const [scope, encoded, rule] = route.split("/");
    const lesson = scope === "tense" && window.lessons.find(l => encodeURIComponent(l.name) === encoded);
    const filter = lesson ? {lesson:encoded, rule} : {};
    const candidates = window.taskPicker.tenseRows({...filter, all:true});
    const available = new Set(candidates.map(r=>r.mode.id));
    const formats = window.practiceModes.filter(m=>available.has(m.id));
    const checked = window.taskPicker.formatsFor("tenses");
    const chosenModes = () => formats.filter(mode => checked.has(mode.id));
    const difficult = route === "tenses/difficult";
    root.append(document.getElementById("home").content.cloneNode(true));
    if (route === "tenses/texts") return window.textPractice.setup(root, record);
    if (!lesson && !difficult) window.textPractice.switcher(root);
    if (lesson) {
      root.querySelector(".hero h1").textContent = lesson.name;
      root.querySelector(".hero p:last-child").textContent = lesson.rules[rule]?.title || "Choose the formats to practise for this tense.";
      const all = document.createElement("a");
      all.href = "#practice";
      all.className = "catalog-back";
      all.textContent = "← All tenses";
      root.querySelector(".hero .eyebrow").replaceChildren(all);
    }
    const list = root.querySelector(".mode-list");
    const start = root.querySelector(".start-practice");
    const controls = document.createElement("div");
    controls.className = "tense-controls";
    start.before(controls);
    const picker = window.taskPicker.mount(controls, {
      ...preferences, kind:difficult ? "difficult" : preferences.kind,
      onChange() {
        preferences.length = picker.length;
        preferences.kind = picker.kind;
        updateStart();
      }
    });
    const targets = lesson ? () => encoded : tenseSelector(updateStart);
    function updateStart() {
      const count = picker.select(window.taskPicker.tenseRows({modes:chosenModes(), lesson:targets(), rule})).length;
      start.disabled = count === 0;
      start.textContent = targets() === "" ? "Choose a tense" : !chosenModes().length ? "Choose a format" : `Start practice · ${count} question${count === 1 ? "" : "s"}`;
    }
    start.onclick = () => {
      const ids = chosenModes().map(mode => encodeURIComponent(mode.id)).join(",");
      const scope = targets();
      location.hash = "mode/" + ids + "/" + picker.kind + "/" + picker.length + (scope ? "/" + scope + (rule === undefined ? "" : "/" + rule) : "");
    };
    formats.forEach((mode) => {
      const row = document.createElement("label");
      row.className = "mode-row";
      row.innerHTML = '<span><strong></strong><small></small></span><input type="checkbox">';
      row.querySelector("strong").textContent = mode.title;
      row.querySelector("small").textContent = mode.description;
      const box = row.querySelector("input");
      checked.bind(box, mode.id, updateStart);
      list.append(row);
    });
    const settings = window.irregularSettings(root,()=>{
      updateStart();
      root.querySelector(".tense-resume")?.remove();
      window.tenseResume.offer(root);
    });
    controls.before(settings);
    updateStart();
    window.skillHome(root);
    window.tenseResume.offer(root);
  }

  function record(attempt) {
    if (window.recordAttempt(attempt) === false) {
      document.getElementById("storage-warning").textContent =
        "Your browser can’t save your progress. You can still practice, but new results may disappear when you leave.";
    }
  }

  function finish(title, score, total, retry) {
    root.innerHTML = `<section class="card result">
      <p class="eyebrow"></p>
      <h1>${score} out of ${total} correct</h1>
      <p>${score === total ? "Perfect score! Ready for another round?" : "Keep practising to build confidence."}</p>
      <div class="result-actions">
        <button class="primary">Try again</button>
        <button class="secondary">Choose modes</button>
      </div>
    </section>`;
    root.querySelector(".eyebrow").textContent = title;
    root.querySelector(".primary").onclick = render;
    root.querySelector(".secondary").onclick = home;
    if (retry) {
      const button = document.createElement("button");
      button.className = "primary";
      button.textContent = "Retry mistakes (" + retry.count + ")";
      button.onclick = retry.run;
      root.querySelector(".result-actions").prepend(button);
    }
    root.focus();
  }

  const topics = [
    { id: "tenses", label: "Tenses", learn: route => window.renderLearn(root, route), practice: showHome },
    { id: "articles", label: "Articles" },
    { id: "conditionals", label: "Conditionals" },
    ...Object.entries(patternModules).map(([id,{label}])=>({id,label})),
    { id: "patterns", label: "Verb Patterns" }
  ];
  const vocabulary = { id: "vocabulary", label: "Vocabulary" };
  const overview = { id: "overview", label: "Overview" };
  const tabs = document.querySelectorAll(".main-nav a");
  const tabIcons = [
    "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    "M8 3h12v14H8zM4 7v14h12M11 8h6m-6 4h4",
    "M5 20v-6m7 6V4m7 16V9"
  ];
  tabs.forEach((link, i) => link.insertAdjacentHTML("afterbegin", icon(tabIcons[i])));

  function topicPath(tab, item) {
    if (tab === "stats" && item === topics[0]) return "#stats/grammar";
    return "#" + tab + (item === topics[0] || item === overview ? "" : "/" + item.id);
  }

  function navigation(tab, topic, exercise, suffix="") {
    const area = tab === "stats" ? "stats" : topic === vocabulary ? "vocabulary" : "grammar";
    tabs.forEach(link => {
      const target = link.dataset.tab;
      if (target === area) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    const panel = document.getElementById("topics");
    panel.replaceChildren();
    if (!topic || exercise || area === "vocabulary") return;
    function links(label, items, current) {
      const nav = document.createElement("nav");
      nav.className = "topic-nav";
      nav.setAttribute("aria-label", label);
      for (const item of items) {
        const link = document.createElement("a");
        link.href = item.route || topicPath(tab, item);
        link.textContent = item.label;
        if (label === "Study mode") {
          const path = item.id === "learn" ? tabIcons[0] : "M8 5v14l11-7z";
          link.insertAdjacentHTML("afterbegin", icon(path));
        }
        if (item === current) link.setAttribute("aria-current", "page");
        nav.append(link);
      }
      panel.append(nav);
    }
    if (tab === "stats") {
      links("Progress", location.hash === "#stats" ? [overview] : [overview, topic],
        location.hash === "#stats" ? overview : topic);
      const backup=document.createElement("a");
      backup.href="#backup";
      backup.className="progress-transfer";
      backup.textContent="Export / Import";
      panel.append(backup);
    } else {
      const back=document.createElement("a");
      back.className="catalog-back";
      back.href="#grammar";
      back.textContent="← Grammar";
      const name=document.createElement("strong");
      name.textContent=topic.label;
      panel.append(back,name);
      const actions = ["practice","learn"].map(id=>({
        id, label:id === "learn" ? "Learn" : "Practice", route:topicPath(id,topic)+suffix
      }));
      links("Study mode", actions, actions.find(item=>item.id===tab));
    }
  }

  function render() {
    const [page, ...parts] = location.hash.slice(1).split("/");
    if (["learn","practice","stats"].includes(page) && parts[0] === "modals") {
      parts[0] = "constructions";
      if (page !== "stats" && (!parts[1] || (parts[1] === "topic" && parts[2] === "all"))) {
        parts.splice(1, 2, "topic", "modal");
      }
      history.replaceState(null, "", "#" + [page, ...parts].join("/"));
    }
    if (page === "backup") {
      navigation("stats",null,true);
      document.title="Transfer progress · Tempo English";
      root.replaceChildren();
      root.focus({preventScroll:true});
      window.scrollTo(0,0);
      return window.renderBackup(root);
    }
    if (!page) {
      history.replaceState(null,"",window.defaultPractice(topics));
      return render();
    }
    if (page==="grammar" || page==="mixed") {
      navigation("practice",null,true);
      document.title=(page==="mixed"?"Mixed grammar":"Grammar")+" · Tempo English";
      root.replaceChildren();
      root.focus({preventScroll:true});
      window.scrollTo(0,0);
      if(page==="mixed") return window.runMixedGrammar(root);
      window.renderCatalog(root,topics.slice(0,-1));
      return window.tenseResume.offer(root);
    }
    if ((page === "learn" || page === "practice") && parts[0] === "vocabulary") {
      const route = page === "learn" ? "/library" : parts[1] ? "/session/" + parts[1] : "";
      history.replaceState(null,"","#vocabulary"+route);
      return render();
    }
    const drill = page === "drill" || page === "pair" || page === "confusion";
    const ids = page === "mode" ? (parts[0] || "").split(",") : [];
    if (ids.includes("build")) ids.push("combine");
    if (ids.includes("use")) ids.push("combine");
    if (ids.includes("smart")) ids.push(...window.practiceModes.map(m=>m.id));
    if (page==="mode" && !window.practiceModes.some(m=>ids.includes(m.id))) return home();
    const modes = window.practiceModes.filter(m => ids.includes(encodeURIComponent(m.id)));
    const tab = page === "stats" ? "stats" :
      drill || page === "practice" || page === "mode" ? "practice" : "learn";
    const training = page === "train" || page === "formats";
    const exercise = drill || modes.length > 0 || training;
    let topic = topics[0];
    if (page === "vocabulary" || (tab === "stats" && parts[0] === vocabulary.id)) topic = vocabulary;
    else if (page === tab) topic = topics.find(item => item.id === parts[0]) || topics[0];

    const patternTopic=topic.id==="patterns" || Object.hasOwn(patternModules,topic.id);
    const suffix=topic === topics[0] && parts[0] === "tense" && parts[1] ? "/tense/" + parts[1] :
      patternTopic && parts[1]==="topic" && parts[2] ? "/topic/"+parts[2] : "";
    navigation(training ? "practice" : tab, topic, exercise,suffix);
    if (topic !== vocabulary && tab !== "stats") {
      window.rememberTopic(topic.id, exercise ? "#practice" : location.hash);
    }
    const title = modes.length > 1 ? "Mixed practice" : modes[0]?.title || tab[0].toUpperCase() + tab.slice(1);
    document.title = (topic === vocabulary ? (tab === "stats" ? "Chunk progress" : "Vocabulary") :
      training ? "Practice" : title + (tab === "stats" && !parts[0] ? "" : " · " + topic.label)) + " · Tempo English";
    root.replaceChildren();
    root.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (page === "formats") {
      showHome();
      root.querySelector("#mode-title").scrollIntoView();
    } else if (training) window.trainSkills(root,parts,record,finish,home);
    else if (topic === vocabulary) window.renderChunks(root, tab==="stats" ? "stats" :
      parts[0]==="library" ? "library" : "session", parts[1]);
    else if (patternTopic) window.renderPatterns(root,tab,parts[1],parts[2],topic.id);
    else if (topic !== topics[0]) window.renderGrammar(root, topic.id, tab, parts[1]);
    else if (tab === "stats") {
      if (parts[0]) window.renderStats(root, window.statsModes, startMode);
      else window.addOverview(root, topics.slice(0, -1), item => topicPath("stats", item));
    } else if (page === "confusion") trainConfusion(parts);
    else if (drill) window.startDrill(root, location.hash, record, finish, home);
    else if (modes.length) {
      const [ , kind = "smart", count = "10", lesson, rule] = parts;
      const rows = window.taskPicker.tenseRows({modes, lesson, rule});
      const queue = window.taskPicker.pick(rows, kind, Number(count));
      window.runTenseQueue(root, queue, record, (...result) => finish(title, ...result), home, "practice");
    }
    else if (topic[tab]) {
      topic[tab](parts.join("/"));
      if (tab === "learn" && !parts.length) window.tenseResume.offer(root);
    }
  }

  window.addEventListener("hashchange", render);
  render();
})();
