(() => {
  window.patternModules = {
    gerunds: {label:"Gerund & Infinitive",topics:["gerund","object","prep"]},
    constructions: {label:"Modals & Verb Constructions",topics:["modal","habits","adapt","future","advice","cause"]}
  };
  window.moduleForPattern = p => Object.keys(patternModules).find(k=>patternModules[k].topics.includes(p?.topic));
  const moduleIds = new Map(patterns.map(p=>[p.id,moduleForPattern(p)]));
  window.moduleHistory = id => {
    if(id==="tenses")return tenseHistory();
    if(id==="patterns")return patternEngine.history();
    if(Object.hasOwn(patternModules,id))return patternEngine.history().filter(a=>moduleIds.get(a.id)===id);
    return grammarHistory(id);
  };
  const lastKey="tempo.grammar.lastTopic";
  let recent;
  try { recent=JSON.parse(localStorage.getItem(lastKey)); } catch {}
  if (recent?.id === "modals") recent.id = "constructions";
  const practicePath = id => id === "tenses" ? "#practice" : "#practice/"+id;
  window.defaultPractice = topics => practicePath(topics.find(t=>t.id===recent?.id)?.id || "tenses");
  window.rememberTopic=(id,href)=>{
    recent={id,href};
    try { localStorage.setItem(lastKey,JSON.stringify(recent)); } catch {}
  };
  const badges={
    tenses:["M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9M12 7v5l4 2","12 tenses","Simple, continuous and perfect forms"],
    articles:["M3 19 9 5l6 14M5 15h8M21 19v-7m0 4a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0","6 lessons","A, an, the and the zero article"],
    conditionals:["M3 12h4c5 0 4-7 9-7h5m-3-3 3 3-3 3M7 12c5 0 4 7 9 7h5m-3-3 3 3-3 3","6 lessons","Real and imagined situations"],
    gerunds:["M4 5h16M4 12h8M4 19h6m4-1 2 2 5-7",null,"Verb forms, objects and prepositions"],
    constructions:["M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6m-3-3h6",null,"Modal verbs, habits, plans, advice and causatives"]
  };
  function details(id) {
    const rows=moduleHistory(id);
    const rate=rows.length?Math.round(rows.filter(a=>a.correct).length/rows.length*100):null;
    const [path,count,description]=badges[id];
    const label=count || [...moduleIds.values()].filter(key=>key===id).length+" patterns";
    return {path,label,description,rate,n:rows.length};
  }
  window.renderCatalog=(root,topics)=>{
    const main=document.createElement("section");
    main.className="gc";
    root.append(main);
    main.innerHTML=`<h1>Grammar</h1>
      <section class="gc-banner">
        <div><h2>Mixed grammar</h2><p>Combine topics and choose what to review.</p>
        <a class="primary" href="#mixed">Set up practice <span>→</span></a></div>
        <svg viewBox="0 0 240 145" aria-hidden="true">
          <g transform="rotate(-16 120 70)"><rect x="45" y="12" width="104" height="114" rx="14" fill="#b9b5fb"/><path d="M58 34h36M58 47h22" stroke="white" stroke-width="5" stroke-linecap="round"/></g>
          <g transform="rotate(10 140 70)"><rect x="82" y="13" width="105" height="118" rx="14" fill="white" stroke="#cbc9f8"/>
          <path d="M99 35h46m-46 14h68m-68 14h54" stroke="#deddf9" stroke-width="6" stroke-linecap="round"/>
          <rect x="99" y="84" width="71" height="24" rx="7" fill="#eeedff"/></g>
          <circle cx="179" cy="100" r="26" fill="#5547de"/><path d="m168 100 8 8 15-17" stroke="white" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M212 22q0 12 12 12-12 0-12 12 0-12-12-12 12 0 12-12M22 80q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8" fill="#8078ec"/>
        </svg>
      </section>`;
    const last=topics.find(t=>t.id===recent?.id);
    if(last && /^#(learn|practice)(\/|$)/.test(recent.href)){
      const link=document.createElement("a");
      link.className="gc-resume card";
      link.href=recent.href;
      link.innerHTML='<span>Continue</span><strong></strong><b>→</b>';
      link.querySelector("strong").textContent=last.label+" · "+(recent.href.startsWith("#learn")?"Learn":"Practice");
      main.append(link);
    }
    const grid=document.createElement("div");
    grid.className="gc-grid";
    main.insertAdjacentHTML("beforeend","<h2>All topics</h2>");
    main.append(grid);
    for(const t of topics){
      const {path,label,description,rate,n}=details(t.id);
      const href=practicePath(t.id);
      grid.insertAdjacentHTML("beforeend",`<a class="card gc-topic" href="${href}">
        <div><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg><span>${label}</span><b>↗</b></div>
        <h3>${t.label}</h3><p>${description}</p>
        <small>${n ? rate+"% accuracy · "+n+(n===1?" answer":" answers"):"Not started"}</small>
        <i aria-hidden="true"><i style="width:${rate||0}%"></i></i>
      </a>`);
    }
  };
})();
