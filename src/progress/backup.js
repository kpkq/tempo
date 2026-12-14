(() => {
  "use strict";
  // Explicit allow-list: other Pages projects can share this origin.
  const keys = {
    tenses:"tense.attempts.v1",
    articles:"tempo.grammar.articles.v1",
    conditionals:"tempo.grammar.conditionals.v1",
    patterns:"engapp.patterns.v1",
    chunks:"engapp.chunks.v1",
    limit:"tempo.chunkTrainer.dailyLimit",
    recent:"tempo.grammar.lastTopic"
  };
  const blank = {
    tenses:[], articles:[], conditionals:[], patterns:{history:[],marked:[]},
    chunks:{items:[]}, limit:null, recent:null
  };
  const number = x => Number.isSafeInteger(x) && x >= 0;
  const time = x => number(x) && x <= 8640000000000000;
  const str = x => typeof x === "string" && x.length > 0;
  const bool = x => typeof x === "boolean";
  const list = (xs,fn) => Array.isArray(xs) && xs.every(fn);
  const optional = (x,fn) => x === undefined || fn(x);
  const attempt = a => a && bool(a.correct) && time(a.at);
  function validTense(a) {
    if (!attempt(a) || !str(a.modeId) || !str(a.skill)) return false;
    if (a.retry) {
      const q = a.retry;
      if (!str(q.sentence) || !str(q.skill) || !str(q.why) || !Array.isArray(q.forms) ||
          !Array.isArray(q.note) || !q.errors || !optional(q.options, o=>list(o,str))) return false;
      // Meaning questions keep three parallel arrays in the original shuffled order.
      if (q.tenses !== undefined && (!list(q.tenses,str) || q.tenses.length !== q.options?.length ||
          q.forms.length !== q.tenses.length || !number(q.answer) || q.answer >= q.tenses.length)) return false;
    }
    if (a.extraRetry) {
      const q = a.extraRetry;
      if (!str(q.prompt) || !str(q.answer) || !str(q.skill) || !optional(q.options,o=>list(o,str)) ||
          !optional(q.accept,o=>list(o,str)) || !optional(q.hints,o=>list(o,str))) return false;
    }
    return true;
  }
  function validChunk(row) {
    if (!Array.isArray(row) || row.length !== 2) return false;
    const [id,p] = row;
    return str(id) && p && number(p.attempts) && number(p.correct) && p.correct <= p.attempts &&
      number(p.days) && time(p.next) && optional(p.last,time) && optional(p.first,time) &&
      optional(p.history,rows=>list(rows,a=>attempt(a) && optional(a.hinted,bool))) &&
      optional(p.marked,bool) && optional(p.error,bool) && ["cloze","produce"].includes(p.mode) &&
      list(p.closed,x=>x===null || bool(x)) && optional(p.lastVariant,x=>x===0||x===1) &&
      optional(p.lastExample,x=>x===0||x===1);
  }
  function validate(b) {
    if (b?.app !== "tempo-english") throw Error("Choose a Tempo English backup file.");
    if (b.version !== 1) throw Error("Unsupported backup version. Update Tempo and try again.");
    const d=b.data;
    const grammar = a => attempt(a) && str(a.id) && optional(a.level,number) && optional(a.due,time);
    if (!time(b.exportedAt) || !d || !list(d.tenses,validTense) ||
        !list(d.articles,grammar) || !list(d.conditionals,grammar) ||
        !list(d.patterns?.history,a=>attempt(a)&&str(a.id)&&str(a.kind)&&bool(a.hinted)&&Number.isSafeInteger(a.taskIndex)) ||
        !list(d.patterns?.marked,str) || !list(d.chunks?.items,validChunk) ||
        new Set(d.chunks.items.map(r=>r[0])).size !== d.chunks.items.length ||
        !(d.limit===null || number(d.limit)) ||
        !(d.recent===null || (str(d.recent?.id) && str(d.recent.href) && /^#(learn|practice)(\/|$)/.test(d.recent.href)))) {
      throw Error("Incomplete or damaged progress data. No changes were made.");
    }
    return b;
  }
  function parse(text) {
    let b;
    try { b=JSON.parse(text.replace(/^\uFEFF/,"")); }
    catch { throw Error("This file is not valid JSON."); }
    return validate(b);
  }
  function read() {
    const data={};
    try {
      for (const [name,key] of Object.entries(keys)) {
        const raw=localStorage.getItem(key);
        data[name]=raw===null ? structuredClone(blank[name]) : JSON.parse(raw);
      }
      data.chunks={items:data.chunks.items};
    } catch { throw Error("Could not read saved progress in this browser."); }
    return validate({app:"tempo-english",version:1,exportedAt:Date.now(),data});
  }
  function summary({data:d,exportedAt}) {
    return {exportedAt, answers:d.tenses.length+d.articles.length+d.conditionals.length+
      d.patterns.history.length+d.chunks.items.reduce((n,[,p])=>n+p.attempts,0),
      chunks:d.chunks.items.length,known:d.patterns.marked.length+d.chunks.items.filter(([,p])=>p.marked).length};
  }
  function union(a,b) {
    const seen=new Set();
    return [...a,...b].filter(row=>{
      const key=JSON.stringify(row);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).sort((x,y)=>x.at-y.at);
  }
  function merge(here,file) {
    const chunks=new Map(here.chunks.items);
    for(const [id,p] of file.chunks.items){
      const old=chunks.get(id);
      const newest=!old || (p.last||0)>(old.last||0) ? p : old;
      const merged = {...newest,marked:!!(old?.marked || p.marked)};
      if (old?.history && p.history) {
        merged.history = union(old.history, p.history);
        // Keep aggregate counts from before per-attempt history was introduced.
        merged.attempts += merged.history.length - newest.history.length;
        merged.correct += merged.history.filter(a=>a.correct).length - newest.history.filter(a=>a.correct).length;
      }
      chunks.set(id,merged);
    }
    return {
      tenses:union(here.tenses,file.tenses),
      articles:union(here.articles,file.articles),
      conditionals:union(here.conditionals,file.conditionals),
      patterns:{history:union(here.patterns.history,file.patterns.history),
        marked:[...new Set([...here.patterns.marked,...file.patterns.marked])]},
      chunks:{items:[...chunks]}, limit:here.limit??file.limit, recent:here.recent??file.recent
    };
  }
  function apply(backup,mode) {
    if (!["merge","replace"].includes(mode)) throw Error("Choose an import mode.");
    const incoming=validate(backup).data;
    const previous=new Map(Object.values(keys).map(key=>[key,localStorage.getItem(key)]));
    const data=mode==="merge"?merge(read().data,incoming):incoming;
    // Never import a foreign in-progress session. Retain the local one on merge.
    const session=mode==="merge"?JSON.parse(previous.get(keys.chunks))?.session:null;
    const result={...data,chunks:{items:data.chunks.items,session:session??null}};
    persist(previous,result);
  }
  function clearGrammar(tensesOnly=false) {
    const result={tenses:[]};
    if (!tensesOnly) {
      const patterns=JSON.parse(localStorage.getItem(keys.patterns) || "null") ?? blank.patterns;
      if (!list(patterns.marked,str)) throw Error("Could not read your known patterns.");
      Object.assign(result,{articles:[],conditionals:[],patterns:{...patterns,history:[]}});
    }
    const previous=new Map(Object.keys(result).map(field=>[keys[field],localStorage.getItem(keys[field])]));
    persist(previous,result,"Reset");
  }
  function persist(previous,result,action="Import") {
    const changes=Object.keys(result).map(field=>{
      const key=keys[field];
      const next=result[field]===null?null:JSON.stringify(result[field]);
      return {key,next,old:previous.get(key)};
    }).filter(c=>c.old!==c.next);
    const delta=c=>(c.next?.length||0)-(c.old?.length||0);
    changes.sort((a,b)=>delta(a)-delta(b));
    const set=(key,v)=>v===null?localStorage.removeItem(key):localStorage.setItem(key,v);
    const done=[];
    try {
      for (const c of changes) {set(c.key,c.next);done.push(c);}
    } catch {
      try { for(const c of done.reverse()) set(c.key,c.old); }
      catch { throw Error(action+" interrupted. Check browser storage and restore your original backup."); }
      throw Error(action+" failed. Original progress restored. Check available browser storage.");
    }
  }
  window.tempoBackup={read,parse,summary,apply,clearGrammar};
})();
