(() => {
  const engine = window.patternEngine;
  const forms = {
    doing:"Verb + -ing", "to do":"Verb + to + infinitive",
    both:"Both forms · Similar meaning", meaning:"Both forms · Different meanings"
  };
  function moduleView(moduleId) {
    const mod = window.patternModules?.[moduleId];
    const topics = mod?.topics || Object.keys(patternTopics);
    const groups = [];
    for (const topic of topics) {
      const items = patterns.filter(p=>p.topic===topic);
      if (topic==="gerund") {
        for (const [category,name] of Object.entries(forms)) {
          groups.push({key:category.replace(" ","-"),name,topic,items:items.filter(p=>p.category===category)});
        }
      } else groups.push({key:topic,name:patternTopics[topic],topic,items});
    }
    const items = groups.flatMap(g=>g.items);
    const byId = new Map(groups.flatMap(g=>g.items.map(p=>[p.id,g])));
    const rows = engine.history().filter(r=>byId.has(r.id));
    for (const g of groups) g.rows=rows.filter(r=>byId.get(r.id)===g);
    return {moduleId,label:mod?.label || "Verb Patterns",groups,items,rows};
  }
  const modes = Object.keys(engine.formats);
  const descriptions = {
    selectForm:"Select an answer in a sentence or conversation.",
    writeForm:"Complete or rewrite a sentence without options.",
    meaning:"Decide what the speaker means in context.",
    builder:"Arrange the words in the right order.",
    sort:"Identify which forms can follow each verb."
  };
  const preferences = new Map();
  const text = (tag, parent, value, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    node.textContent = value;
    parent.append(node);
    return node;
  };
  const nav = (parent, href, label) => {
    const a = text("a",parent,label);
    a.href = href;
    return a;
  };
  function groupPicker(parent, groups, selected, change) {
    const bar=text("div",parent,"","vp-heading");
    text("h2",bar,"Lessons");
    const toggle=text("button",bar,"","vp-toggle");
    const list=text("div",parent,"","mode-list card");
    const boxes=groups.map(({key,name,rows,items})=>{
      const row=text("label",list,"","mode-row");
      const body=text("span",row,"");
      text("strong",body,name);
      const accuracy=rows.length?Math.round(rows.filter(r=>r.correct).length*100/rows.length)+"% accuracy · ":"";
      text("small",body,items.length+" patterns · "+accuracy+rows.length+(rows.length===1?" answer":" answers"));
      const box=text("input",row,"");
      box.type="checkbox";
      box.value=key;
      box.checked=selected.has(key);
      box.onchange=()=>{
        if(box.checked)selected.add(key);else selected.delete(key);
        refresh();
        change();
      };
      return box;
    });
    function refresh(){toggle.textContent=selected.size===groups.length?"Clear all":"Select all"}
    toggle.onclick=()=>{
      const check=selected.size!==groups.length;
      selected.clear();
      for(const box of boxes){
        box.checked=check;
        if(check)selected.add(box.value);
      }
      refresh();
      change();
    };
    refresh();
  }

  function catalog(root,{moduleId,label,groups}) {
    const section=text("section",root,"","vp-config");
    text("p",section,"Grammar · Learn","eyebrow");
    text("h1",section,label);
    const selected=new Set(groups.map(g=>g.key));
    groupPicker(section,groups,selected,()=>{proceed.disabled=!selected.size});
    const proceed=text("button",section,"Browse rules","primary start-practice");
    proceed.onclick=()=>{location.hash="#learn/"+moduleId+"/topic/"+[...selected].join(",")};
  }

  function practice(root, view, focus) {
    const {moduleId,items,label,suffix,groups}=view;
    const base="#practice/"+moduleId;
    const selection=(!view.difficult && preferences.get(moduleId+suffix)) || {
      selected:new Set(view.initialKeys),modes:new Set(modes),length:focus?5:10,kind:view.difficult?"difficult":"smart"
    };
    preferences.set(moduleId+suffix,selection);
    root.innerHTML = `<section class="vp-config">
      <div class="vp-heading"><div><p class="eyebrow">Grammar · Practice</p><h1></h1></div>
        <div class="vp-links"></div></div>
      <div class="vp-focus"></div>
      <div class="vp-groups"></div>
      <fieldset class="vp-modes"><legend>Question formats</legend>
        <p>Pick one or more formats. Each question appears once.</p>
        <div class="mode-list card"></div></fieldset>
      <div class="vp-picker"></div>
      <button class="primary start-practice">Start practice</button>
    </section>`;
    const get = selector=>root.querySelector(selector);
    get("h1").textContent=focus?.title || label;
    get(".eyebrow").textContent="Grammar · Practice";
    if(focus)nav(get(".vp-links"),base,"All lessons");
    const learnLink=document.querySelector('#topics a[href^="#learn/"]');
    const start=get(".start-practice");
    if(!focus)get(".vp-links").remove();
    if(!focus)groupPicker(get(".vp-groups"),groups,selection.selected,update);
    const modeBoxes = modes.map(k=>{
      const label=text("label",get(".vp-modes .mode-list"),"","mode-row");
      const box=text("input",label,"");
      box.type="checkbox";
      box.value=k;
      box.checked=selection.modes.has(k);
      const copy=text("span",label,"");
      label.append(box);
      text("strong",copy,engine.formats[k]);
      text("small",copy,descriptions[k]);
      box.onchange=()=>{
        if(box.checked)selection.modes.add(k);else selection.modes.delete(k);
        update();
      };
      return box;
    });
    if (focus) {
      text("p",get(".vp-focus"),patternTopics[focus.topic]+" · Targeted practice");
      if(engine.state(focus.id).marked) {
        const restore=text("button",get(".vp-focus"),"Return to practice","secondary");
        restore.onclick=()=>{engine.mark(focus.id,false);practice(root,view,focus)};
      }
    }
    const picker=window.taskPicker.mount(get(".vp-picker"), {
      length:selection.length,kind:selection.kind,onChange:update
    });
    let entries;
    function update(){
      const chosen=groups.filter(g=>selection.selected.has(g.key));
      if(learnLink) learnLink.href="#learn/"+moduleId+"/topic/"+(chosen.length?chosen.map(g=>g.key).join(","):"all");
      const pool=focus?items:chosen.flatMap(g=>g.items);
      const available=pool.filter(p=>!engine.state(p.id).marked);
      const compatible=new Set(available.flatMap(p=>p.tasks.map(engine.format)));
      const active=[];
      for(const box of modeBoxes){
        box.disabled=!compatible.has(box.value);
        box.closest("label").hidden=box.disabled && !!available.length;
        if(!box.disabled&&box.checked)active.push(box.value);
      }
      selection.kind=picker.kind;
      selection.length=picker.length;
      entries=engine.select(available,active,picker);
      start.disabled=!entries.length;
      start.textContent=!pool.length?"Choose a lesson":!available.length?"All selected patterns are marked as known.":!active.length?"Choose a mode.":
        !entries.length?"No questions match this selection.":"Start practice · "+entries.length+" question"+(entries.length===1?"":"s");
    }
    start.onclick=()=>runPatterns(root,entries,()=>{
      if(focus)location.hash=base;
      else practice(root,view);
      window.scrollTo(0,0);
    });
    update();
  }

  function stats(root,{rows,items:patterns,label,moduleId,groups}) {
    const base="#practice/"+moduleId;
    const section=text("section",root,"","vp-config");
    text("h1",section,label);
    window.renderTrends?.(section, [{id:moduleId,label}]);
    const due=patterns.filter(p=>engine.state(p.id).due);
    const marked=patterns.filter(p=>engine.state(p.id).marked);
    const mastered=patterns.filter(p=>!engine.state(p.id).marked&&engine.state(p.id).stage===4);
    text("p",section,rows.length+" answers · "+mastered.length+" mastered · "+marked.length+" marked as known · "+due.length+" due");
    text("p",section,"Smart selection considers your progress from recognition to recall and application. Review intervals grow from 1 to 2, 3, 5 and 7 days. A correct answer with a hint counts towards accuracy but keeps your stage unchanged.");
    nav(section,base,"Start practice →");
    function table(title,groups) {
      const block=text("section",section,"","vp-results card");
      text("h2",block,title);
      function score(g){return g.rows.length?g.rows.filter(a=>a.correct).length/g.rows.length:2}
      for(const g of groups.sort((a,b)=>score(a)-score(b))) {
        const rate=score(g);
        const row=text(g.href?"a":"div",block,"","vp-stat");
        if(g.href) row.href=g.href;
        const left=text("div",row,"");
        text("strong",left,g.name);
        const hints=g.rows.filter(a=>a.hinted).length;
        text("small",left,[g.detail, g.rows.length?g.rows.length+" answers":"No answers yet",hints?hints+" with hints":""].filter(Boolean).join(" · "));
        if(rate<=1) {
          const meter=text("progress",left,"");
          meter.max=1;meter.value=rate;
          meter.setAttribute("aria-label",g.name+" accuracy");
        }
        text("b",row,(rate<=1?Math.round(rate*100)+"%":"—")+(g.href?" →":""));
      }
    }
    table("By skill",["Recognition","Recall","Application"].map(name=>({name,rows:rows.filter(r=>r.skill===name)})));
    table("By topic",groups.map(g=>({name:g.name,href:base+"/topic/"+g.key,rows:g.rows})));
    table("By pattern",patterns.map(p=>{
      const s=engine.state(p.id);
      const detail=s.marked?"Marked as known":s.due?"Due now":s.next?"Next review "+new Date(s.next).toLocaleDateString("en-GB"):patternTopics[p.topic];
      return {name:p.title,detail,href:base+"/"+encodeURIComponent(p.id),rows:rows.filter(r=>r.id===p.id)};
    }));
  }
  window.renderPatterns=(root,tab,id,topic,moduleId="patterns")=>{
    root.replaceChildren();
    const warning=document.getElementById("storage-warning");
    if(engine.temporary() && warning)warning.textContent="Progress is temporary. Keep this page open.";
    const view=moduleView(moduleId);
    if(tab==="stats")return stats(root,view);
    const focus=tab==="practice" && view.items.find(p=>encodeURIComponent(p.id)===id);
    const difficult=tab==="practice" && id==="difficult";
    const keys=id==="topic" ? (topic||"").split(",") : [];
    const groups=view.groups.flatMap(g=>{
      if(focus)return g.items.includes(focus)?[g]:[];
      if(difficult || keys.includes("all") || keys.includes(g.key) || keys.includes(g.topic))return [g];
      // Older modal bookmarks used one topic key per construction.
      if(g.topic!=="modal")return [];
      const items=g.items.filter(p=>keys.includes(p.id));
      return items.length?[{...g,items,name:items.map(p=>p.title).join(" · ")}]:[];
    });
    if(tab==="practice"){
      const suffix=focus?"/"+encodeURIComponent(focus.id):difficult?"/difficult":groups.length?"/topic/"+topic:"";
      const initialKeys=(groups.length?groups:view.groups).map(g=>g.key);
      const scoped=view.groups.map(g=>groups.find(target=>target.key===g.key)||g);
      return practice(root,{...view,suffix,difficult,initialKeys,groups:scoped,items:focus?[focus]:view.items},focus);
    }
    if(!groups.length)return catalog(root,view);
    const heading=groups.length===view.groups.length?"All topics":groups.map(g=>g.name).join(" · ");
    learnPatterns(root,{...view,groups,heading,suffix:"/topic/"+topic,items:groups.flatMap(g=>g.items)});
  };
})();
