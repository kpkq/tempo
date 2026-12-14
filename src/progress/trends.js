(() => {
  const formatDay = new Intl.DateTimeFormat("en-GB", {day:"numeric", month:"short"});
  const activityKeys = {correct:"Correct", mistakes:"Mistakes"};
  const progressKeys = {learned:"Learned", learning:"Learning", mistakes:"Mistakes"};

  // History may contain retired tasks and older answers without a question ID.
  // They still count for activity, but only identifiable exercises have a level.
  function exercises(module, attempts) {
    if (module.id === "vocabulary") {
      return window.chunks.map(c => ({
        title:c.phrase, prompt:c.meaning, history:window.chunkEngine.history(c.id),
        available:!window.chunkEngine.isMarked(c.id)
      }));
    }
    if (module.id === "tenses") {
      const rows = window.taskPicker.tenseRows({all:true});
      const available = new Set(window.irregularFilter(rows));
      return rows.filter(row => row.history.length).map(row => ({
        title:row.q.skill || row.mode.title, prompt:row.q.prompt || row.q.sentence,
        history:row.history, available:available.has(row)
      }));
    }

    const groups = new Map();
    const lessons = window[module.id];
    const patterns = !["articles","conditionals"].includes(module.id);
    const catalog = new Map((patterns ? window.patterns : lessons).map(p => [p.id, p]));
    // A sorting question may still be available through a second, unmarked pattern.
    const active = patterns && new Set(window.patterns
      .filter(p => !window.patternEngine.state(p.id).marked)
      .flatMap(p => p.tasks.map(q => q.prompt)));
    for (const a of attempts) {
      const p = catalog.get(a.id);
      if (!p) continue;
      const prompt = patterns ? p.tasks[a.taskIndex]?.prompt : a.question;
      if (!prompt || (!patterns && !p.questions.some(q => q.sentence === prompt))) continue;
      const key = patterns ? prompt : a.id + "|" + prompt;
      if (!groups.has(key)) groups.set(key, {
        title:p.title, prompt, history:[], available:!patterns || active.has(prompt)
      });
      groups.get(key).history.push(a);
    }
    return [...groups.values()];
  }

  window.grammarTrends = (modules, now = new Date()) => {
    // Use local calendar boundaries, including on 23/25-hour days.
    const days = Array.from({length:30}, (_, i) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29 + i);
      return {
        label:formatDay.format(date), start:date.getTime(),
        end:new Date(date.getFullYear(), date.getMonth(), date.getDate()+1).getTime(),
        activity:{correct:0, mistakes:0}, progress:{learned:0, learning:0, mistakes:0}
      };
    });
    const weak = [];
    const today = days.at(-1);
    const dayIndex = new Map(days.map(d => [d.start,d]));
    for (const module of modules) {
      const vocabulary = module.id === "vocabulary";
      const history = vocabulary ? [] : window.moduleHistory(module.id);
      const items = exercises(module, history);
      const attempts = vocabulary ? items.flatMap(item => item.history) : history;
      for (const a of attempts) {
        const bucket = dayIndex.get(new Date(a.at).setHours(0,0,0,0));
        if (bucket) bucket.activity[a.correct ? "correct" : "mistakes"]++;
      }
      for (const item of items) {
        const history = item.history.filter(a => Number.isFinite(a.at) && a.at < today.end)
          .sort((a,b) => a.at-b.at);
        if (!history.length) continue;
        let cursor = 0, state;
        for (const day of days) {
          const previous = cursor;
          while (cursor < history.length && history[cursor].at < day.end) cursor++;
          if (cursor !== previous) state = window.taskPicker.state(history.slice(0,cursor));
          if (state) day.progress[window.taskPicker.status(state,day.start)]++;
        }
        if (!item.available || !state.difficult) continue;
        const last = history.at(-1);
        weak.push({
          module, title:item.title, prompt:item.prompt, days:state.days, errors:state.recentErrors,
          answeredToday:last.at >= today.start && last.correct && !last.hinted && !last.hints,
          total:history.length, correct:history.filter(a=>a.correct).length
        });
      }
    }
    weak.sort((a,b) => a.answeredToday - b.answeredToday || b.errors - a.errors ||
      a.days - b.days || a.title.localeCompare(b.title) || a.prompt.localeCompare(b.prompt));
    return {days, weak};
  };

  function add(parent, tag, className = "", text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  const sum = row => Object.values(row).reduce((a,b)=>a+b,0);
  const delta = n => (n > 0 ? "+" : "") + n;
  function chart(parent, days, field, series) {
    const activity = field === "activity";
    const title = activity ? "Activity" : "Progress over time";
    const card = add(parent,"section","card tr-card");
    add(card,"h2","",title);
    if (activity) {
      const week = days.slice(-7).reduce((n,d)=>n+sum(d.activity),0);
      add(card,"p","","Answers per day · " + week + " in the last 7 days");
    } else {
      const current = days.at(-1).progress, before = days.at(-8).progress;
      add(card,"p","","Each exercise counts once. Mistakes include items missed that day and earlier errors still unresolved. Three correct days without hints count as learned.");
      add(card,"strong","tr-week","7-day change · Started " + delta(sum(current)-sum(before)) +
        " · Learned " + delta(current.learned-before.learned));
    }

    const info = add(card,"div","tr-info");
    const detail = add(info,"strong");
    const keys = Object.keys(series);
    const visible = new Set(keys);
    const legend = add(info,"div","tr-legend");
    const controls = keys.map(key => {
      const button = add(legend,"button","tr-"+key);
      button.type = "button";
      button.onclick = () => {
        if (visible.has(key)) visible.delete(key);
        else visible.add(key);
        if (!visible.size) keys.forEach(k => visible.add(k));
        draw();
      };
      return button;
    });
    const graph = add(card,"div","tr-graph");
    const axis = add(graph,"div","tr-axis");
    const scale = add(axis,"span");
    add(axis,"span","","0");
    const plot = add(graph,"div","tr-plot");
    plot.setAttribute("role","group");
    plot.setAttribute("aria-label", title + " by day. Use the arrow keys to change day.");
    const dates = add(graph,"div","tr-dates");
    add(dates,"span","",days[0].label);
    add(dates,"span","","Today");
    let index = days.length-1;
    const bars = days.map((d,i)=>{
      const bar = add(plot,"button","tr-bar");
      bar.type = "button";
      bar.onclick = bar.onfocus = bar.onpointerenter = () => select(i);
      bar.onkeydown = event => {
        const target = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:days.length-1}[event.key];
        if (!Number.isInteger(target)) return;
        event.preventDefault();
        bars[target]?.focus();
      };
      return bar;
    });
    function select(i) {
      bars[index].tabIndex = -1;
      bars[index].removeAttribute("aria-current");
      index = i;
      bars[i].tabIndex = 0;
      bars[i].setAttribute("aria-current","date");
      const row = days[i][field];
      detail.textContent = (i === days.length-1 ? "Today" : days[i].label) + " · " +
        (activity ? sum(row) + (sum(row) === 1 ? " answer" : " answers") : sum(row) + " started");
      keys.forEach((key,j) => {
        controls[j].textContent = series[key]+" "+row[key];
        controls[j].setAttribute("aria-pressed",String(visible.has(key)));
      });
    }
    function draw() {
      const max = Math.max(1,...days.map(d=>[...visible].reduce((n,k)=>n+d[field][k],0)));
      scale.textContent = max;
      bars.forEach((bar,i)=>{
        const d = days[i];
        bar.tabIndex = -1;
        bar.replaceChildren();
        const text = keys.map(key=>series[key]+" "+d[field][key]).join(", ");
        bar.setAttribute("aria-label",d.label+" · "+text);
        for (const key of keys) {
          if (!visible.has(key) || !d[field][key]) continue;
          const part = add(bar,"i","tr-"+key);
          part.style.height = (100 * d[field][key] / max) + "%";
        }
      });
      select(index);
    }
    draw();
    const details = add(card,"details");
    add(details,"summary","","View as a table");
    const scroll = add(details,"div","tr-scroll");
    const table = add(scroll,"table");
    table.setAttribute("aria-label",title);
    const head = add(add(table,"thead"),"tr");
    for (const name of ["Date", ...Object.values(series), "Total"]) add(head,"th","",name);
    const body = add(table,"tbody");
    for (const d of days.slice().reverse()) {
      const row = add(body,"tr");
      add(row,"th","",d.label);
      for (const k of keys) add(row,"td","",d[field][k]);
      add(row,"td","",sum(d[field]));
    }
  }

  function weakSpots(parent, weak) {
    const card = add(parent,"section","card tr-card");
    add(card,"h2","","Weak spots · "+weak.length);
    add(card,"p","","After a mistake, answer correctly without hints on three different days to clear it. A new mistake restarts the count.");
    if (!weak.length) {
      add(card,"p","tr-info","No difficult exercises in your current practice set.");
      return;
    }
    const actions = add(card,"div","tr-links");
    const counts = new Map();
    for (const item of weak) counts.set(item.module,(counts.get(item.module)||0)+1);
    for (const [module,n] of counts) {
      const link = add(actions,"a","primary","Practise "+module.label+" ("+n+")");
      link.href = module.id === "vocabulary" ? "#vocabulary/session/difficult" : "#practice/"+module.id+"/difficult";
    }
    const list = add(card,"ol","tr-list");
    const more = add(card,"button","secondary");
    more.type = "button";
    let offset = 0;
    function page() {
      for (const item of weak.slice(offset,offset+10)) {
        const row = add(list,"li");
        const copy = add(row,"div");
        add(copy,"strong","",item.title);
        add(copy,"p","",item.prompt);
        const metrics = add(row,"div","tr-metrics");
        add(metrics,"b","",item.days+"/3 days");
        add(metrics,"small","",item.errors+" wrong in last "+Math.min(5,item.total)+" · "+item.correct+"/"+item.total+" correct overall");
        offset++;
      }
      more.hidden = offset >= weak.length;
      more.textContent = "Show more ("+(weak.length-offset)+")";
    }
    more.onclick = page;
    page();
  }

  window.renderTrends = (parent, modules) => {
    const section = add(parent,"div","trends");
    const {days,weak} = window.grammarTrends(modules);
    if (modules.length > 1) add(section,"h2","tr-heading","Grammar · Last 30 days");
    chart(section,days,"activity",activityKeys);
    chart(section,days,"progress",progressKeys);
    weakSpots(section,weak);
  };
})();
