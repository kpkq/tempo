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
      } else if (topic==="modal") {
        for (const p of items) groups.push({key:p.id,name:p.title,topic,items:[p]});
      } else groups.push({key:topic,name:patternTopics[topic],topic,items});
    }
    const items = groups.flatMap(g=>g.items);
    const byId = new Map(groups.flatMap(g=>g.items.map(p=>[p.id,g])));
    const rows = engine.history().filter(r=>byId.has(r.id));
    for (const g of groups) g.rows=rows.filter(r=>byId.get(r.id)===g);
    return {moduleId,label:mod?.label || "Verb Patterns",groups,items,rows};
  }
  const modes = Object.keys(patternModes);
  const descriptions = {
    smart:"Meet new patterns and revisit earlier ones when they’re due.",
    choose:"Select the correct form in a sentence.",
    build:"Type the missing words without options.",
    meaning:"Decide which meaning fits the context.",
    situation:"Complete what you would say in a real situation.",
    sort:"Classify verbs by the forms that can follow them.",
    transform:"Express the same idea using another construction.",
    builder:"Arrange the words to build a sentence.",
    same:"Compare how a verb works in different situations.",
    dialogue:"Choose a natural reply in a conversation."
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
  function catalog(root,tab,view) {
    const {moduleId,label,groups,rows}=view;
    const base="#"+tab+"/"+moduleId+"/topic/";
    const section=text("section",root,"","vp-config vp-catalog");
    text("p",section,"Grammar · "+(tab==="learn"?"Learn":"Practice"),"eyebrow");
    text("h1",section,label);
    const bar=text("div",section,"","vp-heading");
    text("h2",bar,"Choose a topic");
    const toggle=text("button",bar,"Select multiple","vp-toggle");
    const list=text("div",section,"","vp-options");
    const selected=new Set();
    const proceed=text("button",section,"Continue","primary");
    proceed.onclick=()=>{location.hash=base+[...selected].join(",")};
    let multi=false;
    function draw(){
      list.replaceChildren();
      toggle.textContent=multi?"Cancel":"Select multiple";
      proceed.hidden=!multi;
      proceed.disabled=!selected.size;
      proceed.textContent="Continue ("+selected.size+")";
      for(const {key,name,rows:answers} of [{key:"all",name:"All",rows},...groups]){
        const row=multi?text("button",list,""):nav(list,base+key,"");
        const all=key==="all";
        const pressed=all?selected.size===groups.length:selected.has(key);
        if(multi){
          row.setAttribute("aria-pressed",String(pressed));
          row.onclick=()=>{
            if(all){
              selected.clear();
              if(!pressed)groups.forEach(g=>selected.add(g.key));
            } else if(pressed)selected.delete(key);
            else selected.add(key);
            const index=[...list.children].indexOf(row);
            draw();
            list.children[index].focus();
          };
        }
        const body=text("span",row,"");
        text("strong",body,name);
        const n=answers.length;
        const rate=n?Math.round(answers.filter(r=>r.correct).length*100/n):null;
        text("small",body,(rate===null?"—":rate+"%")+" accuracy · "+n+(n===1?" answer":" answers"));
        const meter=text("progress",body,"");
        meter.max=100;
        meter.value=rate||0;
        meter.setAttribute("aria-label",name+" accuracy");
        text("b",row,multi?(pressed?"✓":"+"):"→").setAttribute("aria-hidden","true");
      }
    }
    toggle.onclick=()=>{multi=!multi;selected.clear();draw()};
    draw();
  }

  function practice(root, view, focus) {
    const {moduleId,items,label,suffix,heading}=view;
    const base="#practice/"+moduleId;
    const selection=preferences.get(moduleId+suffix) || {modes:new Set(["smart"]),length:focus?5:10};
    preferences.set(moduleId+suffix,selection);
    const topics=[...new Set(items.map(p=>p.topic))];
    const scope=new Set(items.map(p=>p.id));
    root.innerHTML = `<section class="vp-config">
      <div class="vp-heading"><div><p class="eyebrow">Grammar · Practice</p><h1></h1></div>
        <div class="vp-links"></div></div>
      <div class="vp-focus"></div>
      <fieldset class="vp-modes"><legend>Choose your modes</legend>
        <p>Pick one or more. Modes take turns until the session is full or you run out of new questions.</p>
        <div class="vp-grid"></div></fieldset>
      <fieldset class="vp-count"><legend>Session length</legend><div></div></fieldset>
      <div class="vp-start card"><span role="status"></span><button class="primary">Start practice</button></div>
    </section>`;
    const get = selector=>root.querySelector(selector);
    get("h1").textContent=focus?.title || heading;
    get(".eyebrow").textContent=label+" · Practice";
    nav(get(".vp-links"),base,"Change topic");
    nav(get(".vp-links"),"#learn/"+moduleId+(focus?"/topic/"+view.groups[0].key:suffix),"Browse rules →");
    const start=get(".vp-start button"), status=get("[role=status]");
    const modeBoxes = modes.map(k=>{
      const label=text("label",get(".vp-modes .vp-grid"),"");
      const box=text("input",label,"");
      box.type="checkbox";
      box.value=k;
      box.checked=selection.modes.has(k);
      const copy=text("span",label,"");
      text("strong",copy,patternModes[k]);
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
    for(const n of [5,10,15,20,30]) {
      const label=text("label",get(".vp-count div"),"");
      const radio=text("input",label,"");
      radio.type="radio";
      radio.name="length";
      radio.checked=selection.length===n;
      radio.onchange=()=>{selection.length=n;update()};
      text("span",label,String(n));
    }
    let entries;
    function update(){
      const available=items.filter(p=>!engine.state(p.id).marked);
      const compatible=new Set(available.flatMap(p=>p.tasks.map(q=>q.kind)));
      const active=[];
      for(const box of modeBoxes){
        box.disabled=box.value!=="smart"&&!compatible.has(box.value);
        box.closest("label").hidden=box.disabled;
        if(!box.disabled&&box.checked)active.push(box.value);
      }
      entries=engine.queue(topics,active,selection.length,focus?.id,scope);
      start.disabled=!entries.length;
      const due=available.filter(p=>engine.state(p.id).due).length;
      status.textContent=!available.length?"All selected patterns are marked as known.":!active.length?"Choose a mode.":
        entries.length+" question"+(entries.length===1?"":"s")+" · "+due+" due for review";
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
    const due=patterns.filter(p=>engine.state(p.id).due);
    const marked=patterns.filter(p=>engine.state(p.id).marked);
    const mastered=patterns.filter(p=>!engine.state(p.id).marked&&engine.state(p.id).stage===4);
    text("p",section,rows.length+" answers · "+mastered.length+" mastered · "+marked.length+" marked as known · "+due.length+" due");
    text("p",section,"Smart Learning moves from recognition to recall and application. Review intervals grow from 1 to 2, 3, 5 and 7 days. A correct answer with a hint counts towards accuracy but keeps your stage unchanged.");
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
    const keys=id==="topic" ? (topic||"").split(",") : [];
    const groups=view.groups.filter(g=>focus?g.items.includes(focus):
      keys.includes("all") || keys.includes(g.key) || keys.includes(g.topic));
    if(!groups.length)return catalog(root,tab,view);
    const heading=groups.length===view.groups.length?"All topics":groups.map(g=>g.name).join(" · ");
    const suffix=focus?"/"+encodeURIComponent(focus.id):"/topic/"+topic;
    const selected={...view,groups,heading,suffix,items:focus?[focus]:groups.flatMap(g=>g.items)};
    if(tab==="learn")return learnPatterns(root,selected);
    practice(root,selected,focus);
  };
})();
