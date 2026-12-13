(() => {
  const contrasts = {
    remember: [
      ['remember doing', 'Action → Memory', 'I remember locking the door. I can picture it.'],
      ['remember to do', 'Remember → Action', 'I remembered to lock the door, so it’s safe.']
    ],
    forget: [
      ['forget doing', 'Action → No memory', 'I forgot meeting Sam. He had to remind me.'],
      ['forget to do', 'Forget → No action', 'I forgot to call Sam. He’s still waiting.']
    ],
    stop: [
      ['stop doing', 'Activity → End', 'I stopped running. I walked home.'],
      ['stop to do', 'Pause → New action', 'I stopped to tie my shoe, then ran on.']
    ],
    try: [
      ['try doing', 'Test an idea → Check the result', 'Try restarting the phone. It might help.'],
      ['try to do', 'Make an effort → Aim for a goal', 'I tried to restart it, but the button was stuck.']
    ],
    regret: [
      ['regret doing', 'Action → Feel sorry', 'I regret saying that. It hurt her.'],
      ['regret to do', 'Feel sorry → Give bad news', 'We regret to inform you that the flight is full.']
    ],
    mean: [
      ['mean doing', 'Choice → Result', 'Taking this job means moving abroad.'],
      ['mean to do', 'Plan → Intended action', 'I meant to call, but I was busy.']
    ],
    'go on': [
      ['go on doing', 'Activity → Same activity', 'She went on talking for an hour.'],
      ['go on to do', 'First step → Next step', 'After the news, she went on to discuss the weather.']
    ],
    'used to': [
      ['used to do', 'Past habit → Different now', 'I used to work nights. Now I work days.'],
      ['get used to doing', 'New → Becoming familiar', 'I’m getting used to working nights.'],
      ['be used to doing', 'Familiar → Feels normal', 'I’m used to working nights. It’s easy now.']
    ]
  };

  function el(tag, cls, ...children) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...children);
    return node;
  }

  function comparison(p) {
    const key = Object.keys(contrasts).find(word =>
      new RegExp('\\b' + word + '\\b', 'i').test([p.verb, p.title, p.id].join(' ').replace(/[-_+]/g, ' ')));
    if (!key) return '';
    return el('div', 'pl-compare', ...contrasts[key].map(([form, flow, sentence]) =>
      el('div', '', el('strong', '', form), el('b', '', flow), sentence)));
  }

  window.learnPatterns = (root, view) => {
    if (!view) return window.renderPatterns(root, 'learn', 'topic', 'all');
    const { items: patterns, moduleId, label, suffix } = view;
    const engine = window.patternEngine;
    const search = el('input', '');
    search.type = 'search';
    search.placeholder = 'Search verbs, forms or examples';
    search.setAttribute('aria-label', 'Search verb patterns');
    function filters(label, options) {
      const field = el('fieldset', 'pl-filter', el('legend','',label));
      for (const [value, name] of Object.entries(options)) {
        const box = el('input','');
        box.type='checkbox';
        box.value=value;
        field.append(el('label','',box,name));
      }
      return field;
    }
    const status = filters('Progress', { due: 'Due for review', marked: 'I know this', fresh: 'New', active: 'In progress', done: 'Mastered' });
    const count = el('span', '');
    count.setAttribute('role', 'status');
    const reset = el('button', 'pl-reset', 'Clear filters');
    reset.type = 'button';
    const list = el('div', 'pl-list');
    const groups = view.groups.map(({name, items}) => {
      const section = el('section', '', el('h2', '', name));
      list.append(section);
      const rows = items.map(p => {
        const badge = el('small', '');
        const mark = el('button', '');
        mark.type = 'button';
        const practice = el('a', '', 'Practise →');
        practice.href = '#practice/' + moduleId + '/' + encodeURIComponent(p.id);
        const card = el('details', '',
          el('summary', '', el('span', 'pl-level', p.level), el('strong', '', p.title), badge),
          el('div', 'pl-body', el('p', '', p.rule), comparison(p),
            el('div', 'pl-pair',
              el('div', 'pl-error', el('b', '', 'Common mistake'), el('s', '', p.wrong)),
              el('div', 'pl-example', el('b', '', 'Correct example'), p.example)),
            el('p', 'pl-tip', el('strong', '', 'Tip  '), p.tip),
            el('div', 'pl-actions', mark, practice)));
        section.append(card);
        const keywords = [name, p.verb, p.category, p.title, p.rule, p.example, p.tip, p.level].join(' ').toLowerCase();
        mark.onclick = () => {
          engine.mark(p.id, !engine.state(p.id).marked);
          update();
          if (card.hidden) search.focus();
        };
        return { p, card, badge, mark, keywords };
      });
      return { section, rows };
    });

    function update() {
      const values = field => [...field.querySelectorAll(':checked')].map(b=>b.value);
      const statuses = values(status);
      const words = search.value.toLowerCase().trim().split(/\s+/);
      let total = 0;
      for (const { section, rows } of groups) {
        const before = total;
        for (const { p, card, badge, mark, keywords } of rows) {
          const { stage, marked, due } = engine.state(p.id);
          const progress = stage === 4 ? 'done' : stage ? 'active' : 'fresh';
          const states = marked ? ['marked'] : [progress, due && 'due'];
          card.hidden = !!((statuses.length && !statuses.some(s=>states.includes(s))) || !words.every(w => keywords.includes(w)));
          if (card.hidden) continue;
          total++;
          badge.dataset.state = due ? 'due' : marked ? 'marked' : progress;
          badge.textContent = marked ? 'Known' : due ? 'Due for review' :
            ['New', 'Learning · 1/4', 'Learning · 2/4', 'Learning · 3/4', 'Mastered'][stage];
          mark.textContent = marked ? '✓ I know this · Undo' : 'I know this';
          mark.setAttribute('aria-pressed', String(marked));
        }
        section.hidden = total === before;
      }
      count.textContent = total ? total + ' of ' + patterns.length + ' patterns' : 'No matches. Try another verb.';
      reset.hidden = !(search.value || statuses.length);
    }
    search.oninput = status.onchange = update;
    reset.onclick = () => {
      search.value = '';
      status.querySelectorAll('input').forEach(box=>box.checked=false);
      update();
      search.focus();
    };
    const back = el('a', '', 'Change topic');
    back.href = '#learn/' + moduleId;
    const practice = el('a', '', 'Practise →');
    practice.href = '#practice/' + moduleId + suffix;
    root.replaceChildren(el('div', 'pl-learn',
      el('h1', '', label),
      el('div', 'pl-links', back, practice),
      el('div', 'pl-controls', search, status),
      el('div', 'pl-meta', count, reset),
      engine.temporary() ? el('p', 'pl-tip', 'Progress is saved for this session only.') : '',
      list));
    update();
  };
})();
