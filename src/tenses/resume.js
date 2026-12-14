(() => {
  const key = "tempo.tenses.session.v1";
  const route = /^#(?:mode|drill|pair|confusion|train(?!\/retry\/))\/[^#]+$/;
  // Saved queues contain snapshots. Refresh only feedback for unchanged exercises.
  function refreshFeedback(queue) {
    let combined;
    for (const {mode,q} of queue) {
      const bank = window.practiceModes?.find(m=>m.id===mode.id);
      if (!bank?.questions) continue;
      const matches = item => item.skill===q.skill && item.sentence===q.sentence &&
        item.prompt===q.prompt && item.answer===q.answer && item.form===q.form &&
        item.context===q.context && (!q.id || item.id===q.id);
      let current = bank.questions.find(matches);
      if (!current && mode.id==="combine" && window.combineBank) {
        combined ??= window.combineBank();
        current = combined.find(matches);
        if (current && window.tenseChoices) current = window.tenseChoices(current,mode);
      }
      if (!current || !["options","forms"].every(key =>
        JSON.stringify([...(current[key] || [])].sort())===JSON.stringify([...(q[key] || [])].sort()))) continue;
      for (const key of ["why","clue","contrasts","errors","incorrect","optionTenses","note"]) {
        if (key in current) q[key] = current[key];
        else delete q[key];
      }
    }
  }
  function read() {
    try {
      const state = JSON.parse(localStorage.getItem(key));
      if (!state || typeof state.hash !== "string" || !route.test(state.hash)) return;
      if (state.hash.startsWith("#mode/") && window.practiceModes &&
          state.hash.split("/")[1].split(",").some(id => id !== "smart" && id !== "use" && !window.practiceModes.some(m => m.id === id))) return;
      const {queue, index, score, kind} = state;
      if ((state.filter || "mixed") !== (window.irregularMode?.() || "mixed")) return;
      if (queue?.some?.(item=>["build","verbs","same","choose","story","dialogue"].includes(item?.mode?.id))) return;
      if (!state.version && queue?.some?.(item=>["visual","situation"].includes(item?.mode?.id))) return;
      if (!["extra", "practice"].includes(kind) || !Array.isArray(queue) ||
          !Number.isInteger(index) || index < 0 || index >= queue.length ||
          !Number.isInteger(score) || score < 0 || score > index) return;
      if (!queue.every(item => {
        const {mode, q} = item || {};
        return typeof mode?.title === "string" && typeof q?.skill === "string" &&
          (!q.options || Array.isArray(q.options)) && (typeof q.prompt === "string"
            ? typeof q.prompt === "string" && typeof q.answer === "string"
            : typeof q.sentence === "string" && Array.isArray(q.note) && Array.isArray(q.forms));
      })) return;
      if (queue.some(item=>item.mode.id==="use") && window.combineBank) {
        const bank = new Map(window.combineBank().map(q=>[q.id,q]));
        const mode = window.practiceModes.find(m=>m.id==="combine");
        for (const [i,item] of queue.entries()) {
          if (item.mode.id!=="use") continue;
          const q = bank.get(item.q.id);
          if (!q || !mode) return;
          queue[i] = {mode:{id:mode.id,title:mode.title,description:mode.description},q};
          if (i===index) {
            delete state.order;
            delete state.draft;
          }
        }
      }
      return state;
    } catch { return; }
  }
  function clear() {
    try { localStorage.removeItem(key); } catch {}
  }
  function open(kind, entries) {
    const hash = location.hash;
    if (!route.test(hash)) return;
    const previous = read();
    const resume = previous?.hash === hash && previous.kind === kind;
    if (resume) refreshFeedback(previous.queue);
    if (!resume && !entries.length) return;
    // Each mode holds a whole question bank. Save its display fields only.
    const state = resume ? previous : {
      hash, kind, version: 2, filter:window.irregularMode?.() || "mixed", score: 0, index: 0,
      queue: entries.map(({mode: {id, title, description}, q}) => ({mode: {id, title, description}, q}))
    };
    function save() {
      try { localStorage.setItem(key, JSON.stringify(state)); }
      catch {
        clear();
        const warning = document.getElementById("storage-warning");
        if (warning) warning.textContent = "Your browser can’t save this session. Keep this page open to finish it.";
      }
    }
    // Looking at a new exercise alone should not displace a session in progress.
    if (!previous) save();
    function order(options) {
      if (!Array.isArray(state.order) || state.order.length !== options.length ||
          new Set(state.order).size !== options.length || !state.order.every(v => options.includes(v))) {
        const old = state.order;
        state.order = window.optionOrder(options);
        if (state.draft && Array.isArray(old)) {
          const values = state.draft.values;
          state.draft.values = [...state.order.map(v=>values[old.indexOf(v)] === true), ...values.slice(old.length)];
        }
      }
      if (!previous || resume || state.index > 0) save();
      return state.order;
    }
    function watch(form, hint, getUsed, board) {
      const inputs = [...form.querySelectorAll("input")];
      const draft = state.draft;
      if (draft) {
        board?.restore(draft.tiles);
        inputs.forEach((input, i) => {
          const value = draft.values?.[i];
          if (input.type === "text" && typeof value === "string") input.value = value;
          if (input.type === "radio" && value === true) {
            input.checked = true;
            input.dispatchEvent(new Event("change"));
          }
        });
        for (let i = 0; i < draft.hints && !hint.disabled; i++) hint.click();
      }
      function update() {
        state.draft = {
          values: inputs.map(input => input.type === "text" ? input.value : input.checked),
          hints: getUsed(), tiles: board?.selection()
        };
        save();
      }
      form.addEventListener("input", update);
      hint.addEventListener("click", update);
    }
    const missed = Array.isArray(state.missed) ? state.missed : [];
    state.missed = [...new Set(missed.filter(i => Number.isInteger(i) && i >= 0 && i < state.index))];
    function advance(score) {
      if (score === state.score) state.missed.push(state.index);
      // Checkpoint on grading so leaving on feedback never replays an attempt.
      delete state.draft;
      delete state.order;
      state.score = score;
      state.index++;
      if (state.index === state.queue.length) clear();
      else save();
    }
    return {queue: state.queue, missed: state.missed, index: state.index, score: state.score, order, watch, advance};
  }
  function offer(root) {
    const state = read();
    if (!state) return;
    const row = document.createElement("section");
    row.className = "card tense-resume";
    row.innerHTML = '<div><strong></strong><p></p></div><a class="primary">Continue →</a>';
    row.querySelector("strong").textContent = "Tenses · " +
      (state.hash.includes(",") ? "Mixed practice" : ["#train/smart","#mode/smart"].includes(state.hash) ? "Smart Practice" : state.queue[state.index].mode.title);
    row.querySelector("p").textContent = "Question " + (state.index + 1) + " of " + state.queue.length;
    row.querySelector("a").href = state.hash;
    const recent = root.querySelector(".gc-resume");
    if (recent?.getAttribute("href") === "#practice") recent.remove();
    const anchor = root.querySelector(".gc-banner, .hero");
    if (anchor) anchor.after(row);
    else root.prepend(row);
  }
  window.tenseResume = {open, offer, clear};
})();
