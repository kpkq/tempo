window.usageBank = {};
window.extraModes = [];
(() => {
  const shuffle = values => {
    const a = [...values];
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  };
  const path = (skill,use) => "#train/use/" + encodeURIComponent(skill) + "/" + use;
  window.usePath = path;
  const usage = {id:"use",title:"In context",description:"Fill the gap with the correct form. Include all the words in brackets."};
  let cases;
  function catalogue() {
    if (cases) return cases;
    cases = [];
    for (const l of lessons) {
      l.uses.forEach((u,use) => {
        const rows = usageBank[l.name][use];
        const questions = rows.map((row,i) => {
          const [text,verb,why] = row.split("|").map(s=>s.trim());
          const answer = text.match(/\[([^\]]+)\]/)[1];
          const words = answer.split(" ").slice(0,-1).filter(w=>!/^(will|shall|have|has|had|be|been|was|were|am|is|are|do|does|did)$/i.test(w));
          const cue = [...words,verb].join(" / ");
          const prompt = text.replace(/\[[^\]]+\]/,"___ ("+cue+")");
          return {skill:l.name,use,answer,prompt,why,id:l.name+"-"+use+"-"+i,
            hints:[why,u.title,l.name,text.includes("?")?l.question:answer.includes(" not ")?l.negative:l.positive]};
        });
        cases.push({skill:l.name,use,title:u.title,questions});
      });
    }
    return cases;
  }
  const key = a => a.skill+"-"+a.use;
  const rank = a => !a.correct ? 0 : a.hints ? .35 : 1;
  function metrics(rows) {
    return catalogue().map(c=>{
      const all = rows.filter(a=>key(a)===key(c));
      const recent = all.slice(-10);
      return {...c,all,score:recent.length ? recent.reduce((s,a)=>s+rank(a),0)/recent.length : 2};
    }).sort((a,b)=>a.score-b.score);
  }
  function smart() {
    const rows = window.tenseHistory();
    const groups = metrics(rows);
    const latest = new Map(rows.filter(a=>a.questionId).map(a=>[a.questionId,a]));
    const out = [], ids = new Set();
    function take(pool,n) {
      for (const q of window.irregularFilter(pool)) {
        if (!n || out.length===10) break;
        if (ids.has(q.id)) continue;
        ids.add(q.id);
        out.push({mode:usage,q});
        n--;
      }
    }
    const all = shuffle(window.irregularFilter(groups.flatMap(g=>g.questions)));
    const time = q=>latest.get(q.id)?.at || 0;
    const pairs = new Map();
    for(const a of rows) {
      if (!a.expected || !a.chosen || a.expected===a.chosen) continue;
      const k = [a.expected,a.chosen].sort().join("|");
      pairs.set(k,(pairs.get(k)||0)+1);
    }
    const pair = [...pairs].sort((a,b)=>b[1]-a[1])[0];
    if (pair) {
      const mode = makePairMode(...pair[0].split("|"));
      for(const q of window.irregularFilter(mode.questions).slice(0,2)) {
        out.push({mode,q:{...q,id:"pair-"+q.sentence,prompt:q.sentence,answer:q.skill}});
      }
    }
    take(all.filter(q=>time(q)&&rank(latest.get(q.id))<1),2);
    const weak = groups.filter(g=>g.all.length && g.score<1);
    take(weak.map(g=>shuffle(g.questions).sort((a,b)=>time(a)-time(b))[0]),3);
    take(all.filter(q=>time(q)&&time(q)<Date.now()-86400000).sort((a,b)=>time(a)-time(b)),2);
    const missed = rows.filter(a=>!a.correct).slice(-12).map(a=>a.skill);
    take(all.filter(q=>!time(q)&&missed.includes(q.skill)),2);
    take(all.filter(q=>!time(q)),10);
    take(all.sort((a,b)=>time(a)-time(b)),10);
    return shuffle(out);
  }

  window.prepareSkills = () => {
    catalogue();
    extraModes.forEach(m=>m.questions.forEach((q,i)=>q.id=m.id+"-"+i));
    window.statsModes = [...modes,usage,...extraModes];
  };
  window.skillHome = root => {
    root.querySelector(".hero").insertAdjacentHTML("afterend",`
      <section class="skill-start card"><div><h2>Smart Practice</h2><p>10 questions based on mistakes, hints and review history.</p></div>
      <a class="primary" href="#train/smart">Start →</a></section>
      <div class="skill-nav"><a href="#train">Explore all uses →</a><a href="#formats">More exercises →</a></div>`);
    const section = document.createElement("section");
    section.className = "skill-menu";
    section.innerHTML = '<h2 class="choose" id="formats">More exercises</h2><div class="card">'+extraModes.map(m=>`<a href="#train/${m.id}"><strong>${m.title}</strong><small>${m.description}</small></a>`).join("")+'</div>';
    root.append(section);
  };
  window.skillStats = (parent,rows) => {
    const section = document.createElement("section");
    section.className="card skill-summary";
    const groups=metrics(rows);
    section.innerHTML=`<h2>By use</h2><p>Weakest first, based on the last 10 attempts per use. Hints and guesses reduce the practice score. Counts show all correct answers.</p>
      <p>${rows.filter(a=>a.hints).length} with hints</p>`;
    for (const l of [...lessons].sort((a,b)=>groups.findIndex(g=>g.skill===a.name)-groups.findIndex(g=>g.skill===b.name))) {
      const list=groups.filter(g=>g.skill===l.name);
      const n=list.filter(g=>g.all.length).length;
      section.insertAdjacentHTML("beforeend",`<details><summary>${l.name} · ${n}/${list.length} tried</summary>${list.map(g=>`<a href="${path(g.skill,g.use)}"><span>${g.title}</span><b>${g.all.length ? g.all.filter(a=>a.correct).length+"/"+g.all.length : "Start"} →</b></a>`).join("")}</details>`);
    }
    parent.append(section);
    const mistakes=document.createElement("details");
    mistakes.className="card skill-summary";
    const errors=rows.map((a,i)=>({a,i})).filter(({a})=>!a.correct&&(a.extraRetry||a.retry)).reverse();
    mistakes.innerHTML='<summary>Review mistakes · '+errors.length+'</summary>';
    for (const {a,i} of errors) {
      const q = a.retry || a.extraRetry;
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
      if (!["verbs","same"].includes(a.modeId)) card.append(link);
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
      const done=(s,t)=>finish(mode.title,s,t);
      const back=()=>{location.hash="stats/grammar";};
      if(a.modeId==="build") return window.startDrill(root,"#drill/"+encodeURIComponent(a.skill)+"/combine",record,finish,back);
      if(a.retry) return renderPractice(root,{...mode,questions:[a.retry]},record,done,back);
      if(a.extraRetry) {
        const updated=["situation","visual"].includes(mode.id) && mode.questions?.find(q=>q.id===a.questionId);
        return renderExtra(root,[{mode,q:updated||a.extraRetry}],record,done,back);
      }
      return home();
    }
    const group=catalogue().find(c=>encodeURIComponent(c.skill)===name && String(c.use)===num);
    if (!id || id==="use"&&!group) {
      root.innerHTML="<h1>Practice by use</h1>";
      window.skillStats(root,window.tenseHistory());
      return;
    }
    let entries,title;
    if(id==="smart") {
      entries=smart();title="Smart Practice";
    } else if(id==="use"){
      entries=shuffle(group.questions).map(q=>({mode:usage,q}));title=group.title;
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
    window.renderExtra(root,entries,record,(score,total)=>finish(title,score,total),home);
  };
})();
