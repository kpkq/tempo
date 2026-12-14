(() => {
  const history = {};
  const key = topic => "tempo.grammar." + topic + ".v1";
  const warn = () => {
    document.getElementById("storage-warning").textContent =
      "Storage is unavailable. Progress may be lost when you leave.";
  };
  window.grammarHistory = topic => {
    if (!history[topic]) {
      try {
        const saved = JSON.parse(localStorage.getItem(key(topic)) || "[]");
        history[topic] = saved.filter(a => a && typeof a.correct === "boolean" && window[topic].some(s => s.id === a.id));
      } catch {
        history[topic] = [];
        warn();
      }
    }
    return history[topic];
  };
  window.recordGrammar = (topic, id, correct, details = {}) => {
    const rows = window.grammarHistory(topic);
    rows.push({ ...details, id, correct, at: Date.now() });
    try { localStorage.setItem(key(topic), JSON.stringify(rows)); }
    catch { warn(); }
  };
  const engine = window.chunkEngine;
  const items = () => window.chunks.map(c => ({...c, progress: engine.state(c.id)}));
  const count = (rows, status) => rows.filter(c => c.progress.status === status).length;
  const due = rows => rows.filter(c => c.progress.due).length;
  const session = topic => "#vocabulary" + (topic ? "/session/" + encodeURIComponent(topic) : "");

  window.addOverview = (root, modules, path) => {
    const section = document.createElement("section");
    const rows = items();
    section.className = "lib overview-links";
    section.innerHTML = '<h1>Your progress</h1>' +
      modules.map(item => {
        const all = window.moduleHistory(item.id);
        return `<a class="card" href="${path(item)}"><strong>${item.label} →</strong>
          <span>${all.length ? all.filter(a => a.correct).length + " of " + all.length + " correct" : "No answers yet"}</span></a>`;
      }).join("") + `<a class="card" href="#stats/vocabulary"><strong>Chunks →</strong>
        <span>${count(rows,"known")} known · ${due(rows)} due</span></a>`;
    root.replaceChildren(section);
    window.addStatsReset(section, false);
    window.renderTrends?.(section, modules);
  };

  function detail(c, stats) {
    const s = c.progress;
    const label = s.due && s.status !== "error" ? "Due" : s.status;
    return `<article class="card lib-item" data-id="${c.id}"><button class="lib-known">${engine.isMarked(c.id) ? "Learn again" : "I know this"}</button><details>
      <summary><span><strong>${c.phrase}</strong><small>${stats ? s.correct + " of " + s.attempts + " correct · " + c.topic : c.meaning}</small></span>
        <b class="lib-tag ${s.due ? 'due' : ''}">${label}</b></summary>
      <div class="lib-body"><p class="eyebrow">${c.pattern}</p><p>${c.meaning}</p>
      ${c.examples.map(x => '<p>' + x.text.replace("___", "<strong>"+x.answer+"</strong>") + '</p>').join("")}
      ${c.variants.map(v => `<p><strong>${v.phrase}</strong> · ${v.meaning}</p>`).join("")}
      <p class="lib-note">${c.note}</p>
      <p>${s.days} successful days · ${s.due ? "Review now" : s.next ? "Next review " + new Date(s.next).toLocaleDateString("en-GB") : "No review scheduled"}</p>
      <div class="lib-actions"><a class="primary" href="${session(c.topic)}">Learn this topic</a></div></div></details></article>`;
  }

  window.renderChunks = (root, tab, encoded) => {
    if (engine.temporary()) warn();
    const rows = items();
    const topics = [...new Set(rows.map(c => c.topic))];
    if (tab === "session") return window.renderChunkTrainer(root, topics.filter(t => encoded?.split(",").includes(encodeURIComponent(t))), encoded === "difficult" ? "difficult" : "smart");
    const stats = tab === "stats";
    root.innerHTML = `<section class="lib">
      <div class="lib-actions"><h1>${stats ? "Chunk progress" : "English chunks"}</h1>
      <a class="primary" href="${session()}">Learn chunks →</a></div>
      <p>${stats ? "Review after 1, 2, 3, 5 and 7 days. A hint helps you finish but does not advance your streak." : "Learn phrases in context. Open a phrase for examples, a related expression and a usage tip."}</p>
      <div class="lib-counters card">${["new","learning","known","due"].map(k => `<span><strong>${k==="due"?due(rows):count(rows,k)}</strong>${k}</span>`).join("")}</div>
      <fieldset class="lib-filter"><legend>Topics</legend>${topics.map(t=>`<label><input type="checkbox" name="topic" value="${t}">${t}</label>`).join("")}</fieldset>
      <fieldset class="lib-filter"><legend>Progress</legend>${["New","Error","Learning","Known","Due"].map(t=>`<label><input type="checkbox" name="status" value="${t.toLowerCase()}">${t}</label>`).join("")}</fieldset>
      <div class="lib-actions"><input type="search" aria-label="Search chunks" placeholder="Search phrases"></div>
      <div class="lib-list"></div></section>`;
    if (stats) {
      const trends = document.createElement("div");
      root.querySelector(".lib-counters").after(trends);
      window.renderTrends(trends, [{id:"vocabulary",label:"phrases"}]);
    }
    const input = root.querySelector("[type=search]");
    const checked = name => [...root.querySelectorAll("input[name="+name+"]:checked")].map(el=>el.value);
    const list = root.querySelector(".lib-list");
    function refresh() {
      const selected=checked("topic"), progress=checked("status");
      root.querySelector(".primary").href = selected.length ? "#vocabulary/session/"+selected.map(encodeURIComponent).join(",") : session();
      const filtered = rows.filter(c => (!selected.length || selected.includes(c.topic)) &&
        (!progress.length || progress.includes(c.progress.status) || progress.includes("due") && c.progress.due) &&
        (c.phrase+" "+c.meaning).toLowerCase().includes(input.value.trim().toLowerCase()));
      if (stats) filtered.sort((a,b) => Number(b.progress.due)-Number(a.progress.due) ||
        (b.progress.attempts-b.progress.correct)-(a.progress.attempts-a.progress.correct));
      list.innerHTML = filtered.map(c => detail(c,stats)).join("") || "<p>No matching phrases.</p>";
    }
    list.onclick = e => {
      if (!e.target.matches("button")) return;
      const id = e.target.closest("article").dataset.id;
      engine.mark(id, !engine.isMarked(id));
      rows.find(c=>c.id===id).progress=engine.state(id);
      root.querySelectorAll(".lib-counters strong").forEach((el,i)=>{
        el.textContent=i===3 ? due(rows) : count(rows,["new","learning","known"][i]);
      });
      if (engine.temporary()) warn();
      refresh();
    };
    root.querySelector(".lib").oninput = refresh;
    refresh();
  };
})();
