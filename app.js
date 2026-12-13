(() => {
  const root = document.getElementById("app");
  const paths = [
    "M3 12h18m-5-5 5 5-5 5M7 8v8",
    "M3 4h6v6H3zM3 14h6v6H3zM13 7h8m-8 10h8",
    "M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4",
    "M4 7h16l-4-4m4 14H4l4 4",
    "M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7z"
  ];
  const icon = d => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  window.prepareSkills();
  const startMode = id => { location.hash = (modes.some(m=>m.id===id) ? "mode/" : "train/") + encodeURIComponent(id); };
  const home = () => { location.hash = "practice"; };
  window.practiceConfusion = (expected, chosen) => {
    location.hash = "confusion/" + [expected, chosen].map(encodeURIComponent).join("/");
  };

  function trainConfusion(parts) {
    const back = () => { location.hash = "stats"; };
    const [a, b] = parts.map(id => window.lessons.find(l => encodeURIComponent(l.name) === id)?.name);
    if (!a || !b || a === b) return back();
    const mode = window.makePairMode(a, b);
    mode.questions = window.irregularFilter(mode.questions);
    if (!mode.questions.length) return window.noVerbMatches(root);
    const drill = location.hash;
    window.renderPractice(root, mode, attempt => record({ ...attempt, drill }), (score, total) => {
      finish(mode.title, score, total);
      const button = root.querySelector(".secondary");
      button.textContent = "Back to stats";
      button.onclick = back;
    }, back);
  }
  const selected = new Set();
  const chosenModes = () => window.practiceModes.filter(mode => selected.has(mode.id));

  window.noVerbMatches = parent => {
    parent.innerHTML = '<section class="card practice"><h1>No matching exercises</h1><p>Change the irregular verb setting to practise this topic.</p><a href="#practice">Back to practice</a></section>';
    window.irregularSettings(parent,render);
  };

  function showHome() {
    root.append(document.getElementById("home").content.cloneNode(true));
    const list = root.querySelector(".mode-list");
    const start = root.querySelector(".start-practice");
    function updateStart() {
      const modes = chosenModes();
      const count = modes.length * window.roundCount(modes);
      start.disabled = count === 0;
      start.textContent = `Start practice · ${count} question${count === 1 ? "" : "s"}`;
    }
    start.onclick = () => {
      location.hash = "mode/" + chosenModes().map(mode => encodeURIComponent(mode.id)).join(",");
    };
    window.practiceModes.forEach((mode, i) => {
      const row = document.createElement("label");
      row.className = "mode-row";
      row.innerHTML = icon(paths[i % paths.length]) +
        '<span><strong></strong><small></small></span><input type="checkbox">';
      row.querySelector("strong").textContent = mode.title;
      row.querySelector("small").textContent = mode.description;
      const box = row.querySelector("input");
      box.checked = selected.has(mode.id);
      box.onchange = () => {
        if (box.checked) selected.add(mode.id);
        else selected.delete(mode.id);
        updateStart();
      };
      list.append(row);
    });
    const settings = window.irregularSettings(root,()=>{
      updateStart();
      root.querySelector(".tense-resume")?.remove();
      window.tenseResume.offer(root);
    });
    root.querySelector("#mode-title").before(settings);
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

  function finish(title, score, total) {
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
  const grammar = { id: "grammar", label: "Grammar" };
  const overview = { id: "overview", label: "Overview" };
  const tabs = document.querySelectorAll(".main-nav a");
  const tabIcons = [
    "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    "M8 3h12v14H8zM4 7v14h12M11 8h6m-6 4h4",
    "M5 20v-6m7 6V4m7 16V9"
  ];
  tabs.forEach((link, i) => link.insertAdjacentHTML("afterbegin", icon(tabIcons[i])));
  let lastGrammar = topics[0];

  function topicPath(tab, item) {
    if (tab === "stats" && item === topics[0]) return "#stats/grammar";
    return "#" + tab + (item === topics[0] || item === overview ? "" : "/" + item.id);
  }

  function navigation(tab, topic, exercise, suffix="") {
    const area = tab === "stats" ? "stats" : topic === vocabulary ? "vocabulary" : "grammar";
    tabs.forEach(link => {
      const target = link.dataset.tab;
      if (target === "stats") link.href = topicPath("stats", !topic || topic === topics[0] ? overview : topic);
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
        link.href = item.route || topicPath(tab, item === grammar ? lastGrammar : item);
        link.textContent = item.label;
        if (item === current) link.setAttribute("aria-current", "page");
        nav.append(link);
      }
      panel.append(nav);
    }
    if (tab === "stats") {
      links("Progress", [overview, grammar, vocabulary], topic === vocabulary ? vocabulary :
        location.hash === "#stats" ? overview : grammar);
      const backup=document.createElement("a");
      backup.href="#backup";
      backup.className="progress-transfer";
      backup.textContent="Export / Import";
      panel.append(backup);
      if (topic !== vocabulary && location.hash !== "#stats") {
        const label=document.createElement("strong");
        label.textContent=topic.label;
        panel.append(label);
      }
    } else {
      const back=document.createElement("a");
      back.className="catalog-back";
      back.href="#grammar";
      back.textContent="← Grammar";
      const name=document.createElement("strong");
      name.textContent=topic.label;
      panel.append(back,name);
      const actions = ["learn","practice"].map(id=>({
        id, label:id === "learn" ? "Learn" : "Practice", route:topicPath(id,topic)+suffix
      }));
      links("Study mode", actions, actions.find(item=>item.id===tab));
    }
  }

  function render() {
    const [page, ...parts] = location.hash.slice(1).split("/");
    if (page === "backup") {
      navigation("stats",null,true);
      document.title="Transfer progress · Tempo English";
      root.replaceChildren();
      root.focus({preventScroll:true});
      window.scrollTo(0,0);
      return window.renderBackup(root);
    }
    if (!page || page==="grammar" || page==="mixed") {
      navigation("learn",null,true);
      document.title=(page==="mixed"?"Smart Practice":"Grammar")+" · Tempo English";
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
    if (page==="mode" && !window.practiceModes.some(m=>ids.includes(m.id))) return home();
    const modes = window.practiceModes.filter(m => ids.includes(encodeURIComponent(m.id)));
    const tab = page === "stats" ? "stats" :
      drill || page === "practice" || page === "mode" ? "practice" : "learn";
    const training = page === "train" || page === "formats";
    const exercise = drill || modes.length > 0 || training;
    let topic = topics[0];
    if (page === "vocabulary" || (tab === "stats" && parts[0] === vocabulary.id)) topic = vocabulary;
    else if (page === tab) topic = topics.find(item => item.id === parts[0]) || topics[0];
    if (topic !== vocabulary && (tab !== "stats" || parts[0])) lastGrammar = topic;

    const patternTopic=topic.id==="patterns" || Object.hasOwn(patternModules,topic.id);
    const suffix=patternTopic && parts[1]==="topic" && parts[2] ? "/topic/"+parts[2] : "";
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
      window.renderStats(root, window.statsModes, startMode);
      if (parts[0] !== "grammar") {
        root.querySelectorAll(".ts-list, .ts-note").forEach(node => node.remove());
        root.querySelector("h1").textContent = "Tenses";
        window.addOverview(root);
      }
    } else if (page === "confusion") trainConfusion(parts);
    else if (drill) window.startDrill(root, location.hash, record, finish, home);
    else if (modes.length) window.renderPractice(root, window.practiceSet(modes),
      record, (score, total) => finish(title, score, total), home);
    else if (topic[tab]) {
      topic[tab](parts.join("/"));
      if (tab === "learn" && !parts.length) window.tenseResume.offer(root);
    }
  }

  window.addEventListener("hashchange", render);
  render();
})();
