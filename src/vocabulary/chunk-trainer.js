(() => {
  const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const normalize = value => value.toLowerCase().replace(/[‘’]/g, "'").trim().replace(/[.!?,]+$/, "").trim().replace(/\s+/g, " ");
  const button = (action, label, main = false) =>
    `<button type="button" class="${main ? "primary" : "secondary"}" data-action="${action}">${label}</button>`;
  const filled = ex => escape(ex.text).replace("___", () => `<strong>${escape(ex.answer)}</strong>`);
  const limitKey = "tempo.chunkTrainer.dailyLimit";

  window.renderChunkTrainer = function (root, topic, initialKind = "smart") {
    const engine = window.chunkEngine;
    const items = new Map(window.chunks.map(c => [c.id, c]));
    const topics = [...new Set(window.chunks.map(c => c.topic))];
    const panel = document.createElement("section");
    panel.className = "ct card";
    root.replaceChildren(panel);
    const find = selector => panel.querySelector(selector);
    let s, queue, settings;
    let limit = 0;
    try { limit = Number(localStorage.getItem(limitKey)) || 0; } catch {}
    function show(html) {
      panel.innerHTML = (engine.temporary() ? '<p class="ct-warning">Progress is temporary. Keep this page open.</p>' : "") + html;
    }
    function setup() {
      panel.classList.remove("exercise-card");
      const saved = engine.load();
      const resume = saved?.trainer === 1 && saved.ids?.length && saved.ids.every(id => items.has(id));
      const progress = window.chunks.map(c => engine.state(c.id));
      const known = progress.filter(state => state.status === "known").length;
      const due = progress.filter(state => state.due).length;
      show(`<header class="ct-row ct-end">
          <div><div class="eyebrow">Vocabulary</div><h1>Learn chunks</h1></div>
          <a class="secondary ct-library" href="#vocabulary/library">Browse all chunks <span aria-hidden="true">→</span></a>
        </header>
        <p class="ct-row ct-progress">All topics <span><strong>${known}</strong> known</span>
          <span><strong>${due}</strong> due for review</span></p>
        ${resume ? `<div class="ct-box"><strong>Unfinished session · ${saved.ids.length} chunks</strong>
          <p>Starting again will replace this session.</p>${button("resume", "Resume", true)}</div>` : ""}
        <fieldset><legend>Topics</legend><div class="ct-row">
          ${topics.map((name,i) => `<label class="ct-chip"><input type="checkbox" value="${i}" ${(settings ? settings.topics.includes(name) : !topic?.length || topic.includes(name)) ? "checked" : ""}>${escape(name)}</label>`).join("")}
          ${button("toggle", "Select all")}</div></fieldset>
        <div class="ct-picker"></div>
        <p>Each phrase appears once. Match meanings first, then type your answers.</p>
        <label>Daily limit for new phrases in Smart<input name="limit" type="number" min="0" step="1" value="${limit}"></label>
        <p>Set the daily limit to 0 for unlimited new chunks.</p>
        <div class="ct-row ct-end"><span class="ct-ready" role="status"></span>${button("start", "Start learning", true)}</div>`);
      const boxes = [...panel.querySelectorAll("[type=checkbox]:not([name])")];
      const lastKind = settings?.kind || settings?.kinds?.[0] || initialKind;
      const picker = window.taskPicker.mount(find(".ct-picker"), {
        kind:lastKind === "due" ? "review" : lastKind, length:settings?.count || 10, onChange:refresh
      });
      function refresh() {
        const chosen = boxes.filter(b => b.checked).map(b => topics[b.value]);
        const ids = window.chunks.filter(c => chosen.includes(c.topic)).map(c => c.id);
        const field = find("[name=limit]");
        const valid = field.value !== "" && field.validity.valid && Number.isSafeInteger(field.valueAsNumber);
        if (valid) {
          limit = field.valueAsNumber;
          try { localStorage.setItem(limitKey, limit); } catch {}
        }
        settings = {topics: chosen, kind:picker.kind, count:picker.length};
        queue = engine.select(ids, picker, limit);
        find("[data-action=toggle]").textContent = chosen.length === boxes.length ? "Clear all" : "Select all";
        find("[data-action=start]").disabled = !valid || !queue.length;
        find(".ct-ready").textContent = !valid ? "Enter a whole number from 0 up." : !ids.length ? "Choose a topic." :
          queue.length ? `${queue.length} ready` : "No chunks available. Try another selection or check your daily limit.";
      }
      panel.oninput = event => {
        if (!event.target.closest(".ct-picker")) refresh();
      };
      panel.onclick = event => {
        switch (event.target.dataset.action) {
          case "toggle": {
            const check = boxes.some(b => !b.checked);
            boxes.forEach(b => b.checked = check);
            refresh();
            break;
          }
          case "resume":
            s = saved;
            settings = s.settings;
            removeKnown();
            draw();
            break;
          case "start":
            refresh();
            if (!queue.length) return;
            const intro = queue.filter(id => engine.state(id).status === "new");
            s = {trainer:1, settings, ids:queue, intro, stage:"intro", index:0, results:[], hint:0, draft:""};
            warmup(0);
            draw();
        }
      };
      refresh();
    }

    function begin(tasks) {
      Object.assign(s, {stage:"type", tasks, index:0, results:[], hint:0, draft:"", feedback:null});
    }
    function warmup(offset) {
      const group = s.ids.slice(offset, offset + (s.ids.length - offset === 5 ? 3 : 4));
      if (group.length < 2) return begin(s.ids.map(id => engine.task(id)));
      const order = group.map((_,i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      if (order.every((v,i) => v === i)) order.push(order.shift());
      Object.assign(s, {stage:"match", offset, group, order, matched:[], pick:null, message:""});
    }
    function header(title, index, total) {
      return `<div class="ct-row ct-end"><strong class="eyebrow">${title} · ${index + 1} of ${total}</strong>
        ${button("pause","Pause")}</div><progress aria-label="Question number" max="${total}" value="${index+1}"></progress>`;
    }
    function matchView() {
      const done = s.matched.length === s.group.length;
      const tile = (i,left) => {
        const c = items.get(s.group[i]);
        const matched = s.matched.includes(i);
        return `<button class="secondary" data-action="${left ? "pick" : "pair"}" data-index="${i}"
          ${matched ? "disabled" : ""} ${left ? `aria-pressed="${s.pick === i}"` : ""}>
          ${matched ? "✓ " : ""}${escape(left ? c.phrase : c.meaning)}</button>`;
      };
      return header("Warm-up", s.offset + Math.max(0,s.matched.length-1), s.ids.length) +
        `<h2>Match each chunk to its meaning</h2><p>Choose a phrase on the left first. This won’t change your score.</p>
        <div class="ct-grid"><div>${s.group.map((id,i) => `<section class="ct-pick">${tile(i,true)}<button class="ct-known" data-action="known" data-index="${i}" aria-label="I know this: ${escape(items.get(id).phrase)}">I know this</button></section>`).join("")}</div><div>${s.order.map(i => tile(i,false)).join("")}</div></div>
        <p role="status">${s.message}</p><div class="ct-row">${button("skip","Skip warm-up")}
        ${s.intro.length && !s.offset && !s.matched.length ? button("preview","Preview new chunks") : ""}
        ${done ? button("more",s.offset+s.group.length === s.ids.length ? "Start typing" : "Next set",true) : ""}</div>`;
    }
    function review(result) {
      const {task, correct, hinted, draft} = result;
      const c = items.get(task.id);
      const variant = task.variant ? c.variants[task.variant-1] : c;
      return `<div class="ct-box ${correct ? "ct-good" : "ct-error"}">
        <strong>${correct ? hinted ? "Correct with help" : "Correct" : "Needs review"}</strong>
        ${!correct ? `<p>Your answer — ${escape(draft || "Skipped")}</p>` : ""}
        <h3>${escape(task.answer)}</h3><p>${escape(variant.meaning)}</p>
        <p>${filled(c.examples[task.example] || c.examples[0])}</p>
        <p><b>${escape(c.pattern)}</b> · ${escape(c.note)}</p></div>`;
    }
    function typedView() {
      const task = s.tasks[s.index];
      const c = items.get(task.id);
      const cloze = task.mode === "cloze";
      const variant = task.variant ? c.variants[task.variant-1] : c;
      const mask = task.answer.replace(/[a-z]+/gi, word => word.slice(0,s.hint) + "_".repeat(Math.max(0,word.length-s.hint)));
      return header(cloze ? "Fill the gap" : "Write the phrase",s.index,s.tasks.length) +
        `<h2>${escape(task.prompt)}</h2>${cloze ? `<p>${escape(variant.meaning)}</p>` : ""}
        ${s.feedback ? review(s.feedback) + button("next",s.index+1 === s.tasks.length ? "See results" : "Next",true) :
        `<form><input aria-label="Your answer" placeholder="Type your answer" autocomplete="off" autocapitalize="off" spellcheck="false" value="${escape(s.draft)}">
        ${s.hint ? `<code role="status">${escape(mask)}</code>` : ""}
        <div class="ct-row">${mask.includes("_") ? button("hint",s.hint ? "More letters" : "Show hint") : ""}
        ${button("known","I know this")}${button("giveup","Show answer")}<button class="primary" type="submit">Check answer</button></div></form>`}`;
    }
    function recallTasks() {
      return s.results.filter(r => r.task.mode === "cloze" && r.correct && !r.hinted)
        .map(r => engine.task(r.task.id));
    }
    function summary() {
      const retry = s.results.filter(r => !r.correct || r.hinted);
      const mistakes = retry.filter(r => !r.correct).length;
      const helped = s.results.filter(r => r.correct && r.hinted).length;
      return `<div class="eyebrow">Session complete</div><h1>${s.results.length-retry.length} of ${s.results.length} correct without help</h1>
        <p>${helped} correct with hints · ${retry.length-helped} mistakes</p>
        <div class="ct-row">${mistakes ? button("retry", "Retry mistakes (" + mistakes + ")",true) : ""}
        ${helped ? button("hints", "Retry hinted answers (" + helped + ")") : ""}
        ${recallTasks().length ? button("recall","Recall from definitions",true) : ""}${button("setup","New session")}</div>
        ${retry.map(review).join("")}`;
    }
    function answer(skip) {
      if (s.stage !== "type" || s.feedback) return;
      const task = s.tasks[s.index];
      const draft = skip ? "" : s.draft.trim();
      if (!skip && !draft) return find("input").focus();
      const correct = !skip && normalize(draft) === normalize(task.answer);
      s.feedback = {task, draft, correct, hinted:s.hint > 0};
      engine.record(task, correct, s.feedback.hinted);
      s.results.push(s.feedback);
      draw();
    }
    function removeKnown() {
      const keep = id => !engine.isMarked(id);
      s.ids = s.ids.filter(keep);
      if (s.stage === "intro") s.index = s.intro.slice(0,s.index).filter(keep).length;
      s.intro = s.intro.filter(keep);
      if (!s.ids.length) return;
      if (s.stage === "match" && s.group.some(id=>!keep(id))) {
        const matched = s.matched.map(i=>s.group[i]);
        const offset = s.ids.findIndex(id=>s.group.includes(id));
        warmup(offset<0 ? Math.min(s.offset,s.ids.length) : offset);
        if (s.stage==="match") s.matched = s.group.flatMap((id,i)=>matched.includes(id)?[i]:[]);
      } else if (s.stage==="intro" && s.index>=s.intro.length) warmup(0);
      else if (s.stage==="type") {
        if (!keep(s.tasks[s.index].id)) {
          s.feedback=null;
          s.draft="";
          s.hint=0;
        }
        const index=s.tasks.slice(0,s.index).filter(t=>keep(t.id)).length;
        s.tasks=s.tasks.filter(t=>keep(t.id));
        s.index=index;
        s.results=s.results.filter(r=>keep(r.task.id));
        if (s.index>=s.tasks.length) s.stage="summary";
      }
    }
    function draw(matchSelection) {
      if (!s.ids.length || (s.stage==="summary" && !s.results.length)) {
        engine.save(null);
        setup();
        panel.querySelector("h1").insertAdjacentHTML("afterend",'<p>Known chunks skipped. You can restore them in Vocabulary → Known.</p>');
        return;
      }
      panel.classList.toggle("exercise-card", s.stage === "type" || s.stage === "intro");
      engine.save(s.stage === "summary" ? null : s);
      panel.onclick = handle;
      panel.oninput = event => {
        s.draft = event.target.value;
        engine.save(s);
      };
      panel.onsubmit = event => { event.preventDefault(); answer(false); };
      if (s.stage === "intro") {
        const c = items.get(s.intro[s.index]);
        show(header("Meet new chunks",s.index,s.intro.length) +
          `<h1>${escape(c.phrase)}</h1><p>${escape(c.meaning)}</p>
          <div class="ct-box"><b>${escape(c.pattern)}</b><p>${escape(c.note)}</p></div>
          ${c.examples.map(ex => `<p>${filled(ex)}</p>`).join("")}
          <p>Another way to say it — <strong>${escape(c.variants[0].phrase)}</strong> · ${escape(c.variants[0].meaning)}</p>
          <div class="ct-row">${button("known","I know this")}${button("intro","Continue",true)}</div>`);
      } else show(s.stage === "match" ? matchView() : s.stage === "type" ? typedView() : summary());
      if (matchSelection) {
        // The grid was rebuilt. Keep the current tile and the reader's scroll position.
        find(`[data-action="${matchSelection.action}"][data-index="${matchSelection.index}"]:enabled`)?.focus({preventScroll:true});
        return;
      }
      if (s.stage === "type") window.styleExercisePrompt(find("h2"));
      const focus = s.stage === "match" ? find(".primary") || find(s.pick === null ? '[data-action=pick]:enabled' : '[data-action=pair]:enabled') : find("input, .primary");
      focus?.focus({preventScroll:true});
      if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView();
    }
    function handle(event) {
      const i = Number(event.target.dataset.index);
      switch (event.target.dataset.action) {
        case "known": {
          const id = s.stage==="match" ? s.group[i] : s.stage==="intro" ? s.intro[s.index] : s.tasks[s.index].id;
          engine.mark(id,true);
          removeKnown();
          break;
        }
        case "pause": case "setup": return setup();
        case "preview": s.stage = "intro"; s.index = 0; break;
        case "recall": begin(recallTasks()); break;
        case "intro": if (++s.index === s.intro.length) warmup(0); break;
        case "pick": s.pick = i; s.message = "Now choose the meaning."; break;
        case "pair":
          if (s.pick === null) s.message = "Choose a phrase first.";
          else if (s.pick === i) {
            s.matched.push(i);
            s.pick = null;
            s.message = "That’s right!";
          } else s.message = "Try another meaning.";
          break;
        case "more": warmup(s.offset + s.group.length); break;
        case "skip": begin(s.ids.map(id => engine.task(id))); break;
        case "hint": s.hint++; break;
        case "giveup": return answer(true);
        case "next":
          if (++s.index === s.tasks.length) s.stage = "summary";
          s.feedback = null;
          s.hint = 0;
          s.draft = "";
          break;
        case "hints": begin(s.results.filter(r => r.correct && r.hinted).map(r => r.task)); break;
        case "retry": begin(s.results.filter(r => !r.correct).map(r => r.task)); break;
        default: return;
      }
      const {action} = event.target.dataset;
      draw(action === "pick" || action === "pair" ? {action,index:i} : null);
    }
    setup();
  };
})();

