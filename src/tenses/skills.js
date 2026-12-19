(() => {
  const shuffle = values => {
    const a = [...values];
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  };
  const path = (skill,rule) => "#practice/tense/" + encodeURIComponent(skill) + "/" + rule;
  window.rulePath = path;
  const catalogue = () => lessons.flatMap(l =>
    l.rules.map((u,rule) => ({skill:l.name,rule,title:u.title})));
  const key = a => a.skill+"-"+a.rule;
  const rank = a => !a.correct ? 0 : a.hints ? .35 : 1;
  function metrics(rows) {
    return catalogue().map(c=>{
      const all = rows.filter(a=>key(a)===key(c));
      const recent = all.slice(-10);
      return {...c,all,score:recent.length ? recent.reduce((s,a)=>s+rank(a),0)/recent.length : 2};
    }).sort((a,b)=>a.score-b.score);
  }
  window.prepareSkills = () => {
    extraModes.forEach(m=>m.questions.forEach((q,i)=>q.id=m.id+"-"+i));
    const retired = new Set(["battle","transform","visual"]);
    const active = [...modes,...extraModes].filter(mode => !retired.has(mode.id));
    window.statsModes = [...active, {id:"texts",title:"Texts"}];
    window.practiceModes = active;
  };
  window.skillHome = root => {
    root.querySelector("#mode-title").insertAdjacentHTML("afterend",
      '<div class="skill-nav"><a href="#train">Explore all rules →</a></div>');
  };
  window.skillStats = (parent,rows) => {
    const section = document.createElement("section");
    section.className="card skill-summary";
    const groups=metrics(rows);
    section.innerHTML=`<h2>By rule</h2><p>Weakest first, based on the last 10 attempts per rule. Hints reduce the practice score. Accuracy includes all attempts.</p>
      <p>${rows.filter(a=>a.hints).length} with hints</p>`;
    for (const l of [...lessons].sort((a,b)=>groups.findIndex(g=>g.skill===a.name)-groups.findIndex(g=>g.skill===b.name))) {
      const list=groups.filter(g=>g.skill===l.name);
      const n=list.filter(g=>g.all.length).length;
      section.insertAdjacentHTML("beforeend",`<details><summary>${l.name} · ${n}/${list.length} tried</summary>${list.map(g=>`<a href="${path(g.skill,g.rule)}"><span>${g.title}</span><b>${g.all.length ? window.ruleScore(g.all) : "Start"} →</b></a>`).join("")}</details>`);
    }
    parent.append(section);
    const mistakes=document.createElement("details");
    mistakes.className="card skill-summary";
    const errors=rows.map((a,i)=>({a,i})).filter(({a})=>!a.correct&&(a.extraRetry||a.retry)).reverse();
    mistakes.innerHTML='<summary>Review mistakes · '+errors.length+'</summary>';
    for (const {a,i} of errors) {
      const saved = a.retry || a.extraRetry;
      const q = a.modeId === "situation" ? window.tenseChoices(saved, {id:a.modeId}) : saved;
      const target = q.answer ?? q.options?.indexOf(q.skill);
      const solution = a.extraRetry ? q.answer : [q.options?.[target],q.form].filter(Boolean).join(" · ");
      const card=document.createElement("div");
      if (q.timeline) card.append(window.timeline(q.timeline,{challenge:true}));
      for (const line of [q.context,q.timeline ? null : q.prompt||q.sentence,"Your answer · "+a.response,"Answer · "+solution,q.why].filter(Boolean)) {
        const p=document.createElement("p");
        p.textContent=line;
        card.append(p);
      }
      const link=document.createElement("a");
      link.href="#train/retry/"+i;
      link.textContent="Try again →";
      if (statsModes.some(mode=>mode.id===a.modeId)) card.append(link);
      mistakes.append(card);
    }
    if(location.hash==="#stats/grammar") parent.append(mistakes);
  };
  window.trainSkills = (root,parts,record,finish,home) => {
    const [id,name,num] = parts;
    if(id==="retry") {
      const a=window.tenseHistory()[Number(name)];
      const mode=statsModes.find(m=>m.id===(a?.modeId==="build"?"combine":a?.modeId));
      if(!mode)return home();
      const done=(...result) => finish(mode.title, ...result);
      const back=()=>{location.hash="stats/grammar";};
      if (a.modeId==="texts") return window.textPractice.review(root,record,a,back);
      if(a.modeId==="build") return window.startDrill(root,"#drill/"+encodeURIComponent(a.skill)+"/combine",record,finish,back);
      if (a.extraRetry && mode.id==="combine") {
        const q=window.combineBank().find(q=>q.id===a.questionId);
        return q ? renderPractice(root,{...mode,questions:[q]},record,done,back) : back();
      }
      if(a.retry) return renderPractice(root,{...mode,questions:[a.retry]},record,done,back);
      if(a.extraRetry) {
        const updated=["situation","visual"].includes(mode.id) && mode.questions?.find(q=>q.id===a.questionId);
        return renderExtra(root,[{mode,q:updated||a.extraRetry}],record,done,back);
      }
      return home();
    }
    const group=catalogue().find(c=>encodeURIComponent(c.skill)===name && String(c.rule)===num);
    if (!id || id==="use"&&!group) {
      root.innerHTML="<h1>Practice by rule</h1>";
      window.skillStats(root,window.tenseHistory());
      return;
    }
    let entries,title;
    if(id==="smart") {
      entries=window.taskPicker.pick(window.taskPicker.tenseRows(),"smart",10);
      title="Smart Practice";
    } else if(id==="use"){
      location.hash=path(group.skill,group.rule);
      return;
    } else {
      const mode=extraModes.find(m=>m.id===id);
      if(!mode)return home();
      let qs=mode.questions;
      if(qs[0].group) {
        const groups=[...new Set(qs.map(q=>q.group))];
        qs=shuffle(groups).flatMap(g=>qs.filter(q=>q.group===g));
      } else qs=shuffle(qs);
      entries=qs.map(q=>({mode,q}));title=mode.title;
    }
    entries=window.irregularFilter(entries);
    if (!entries.length) return window.noVerbMatches(root);
    window.renderExtra(root,entries,record,(...result) => finish(title, ...result),home);
  };
})();
