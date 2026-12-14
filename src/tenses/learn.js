(() => {
  const times = ['Past', 'Present', 'Future'];
  const aspects = [
    ['Simple', 'A fact, habit or event', ['worked', 'work', 'will work']],
    ['Continuous', 'An activity in progress', ['was working', 'am working', 'will be working']],
    ['Perfect', 'Looking back from a point in time', ['had worked', 'have worked', 'will have worked']],
    ['Perfect Continuous', 'An activity over time up to a point', ['had been working', 'have been working', 'will have been working']]
  ];

  function el(tag, classes, ...children) {
    const node = document.createElement(tag);
    if (classes) node.className = classes;
    node.append(...children);
    return node;
  }

  function link(href, classes, ...children) {
    const node = el('a', classes, ...children);
    node.href = href;
    return node;
  }

  const lessonLink = name => link('#learn/tense/' + encodeURIComponent(name), 'ln-link', name);
  const back = () => link('#learn', 'ln-link', '← All tenses');
  const heading = title => el('h2', '', title);
  const note = text => el('p', 'ln-note', text);
  const panel = (...items) => el('section', 'card ln-panel', ...items);
  const row = (...items) => el('div', 'ln-row', ...items);
  const example = text => {
    const p = el('p', 'ln-example', text);
    window.markTime(p);
    return p;
  };
  const pairName = pair => pair.a + ' vs ' + pair.b;
  const pairLink = (pair, i) => link('#learn/compare/' + i, 'ln-pair', pairName(pair), el('span', '', '→'));

  function overview() {
    const table = el('table', 'ln-table',
      el('thead', '', el('tr', '', ...['Aspect', ...times].map(label => el('th', '', label)))));
    const body = el('tbody');
    aspects.forEach(([aspect, meaning, forms], index) => {
      const label = el('th', '', el('strong', '', aspect), el('small', '', meaning));
      label.scope = 'row';
      const cells = times.map((time, i) => {
        const name = time + ' ' + aspect;
        const anchor = link('#learn/tense/' + encodeURIComponent(name), '',
          el('strong', '', name), el('small', '', 'I ' + forms[i] + '.'));
        return el('td', '', anchor);
      });
      body.append(el('tr', 'ln-tone-' + index, label, ...cells));
    });
    table.append(body);
    return [
      row(el('h1', '', 'English tenses'), link('#learn/compare', 'secondary', 'Compare tenses →')),
      note('Choose a time for when something happens. Then choose an aspect for what you want to show.'),
      el('div', 'card ln-map', table),
      panel(heading('How the focus changes'),
        ...[
          ['I work from home.', 'This is my usual routine.'],
          ['I’m working from home today.', 'This is my situation today.'],
          ['I’ve worked from home three times this week.', 'I’m counting the days so far.'],
          ['I’ve been working from home since May.', 'I’m showing how long this has continued.']
        ].map(([sentence, why]) => el('div', 'ln-line', el('strong', '', sentence), note(why))))
    ];
  }

  function lesson(data) {
    const practice = link('#practice/tense/' + encodeURIComponent(data.name), 'primary', 'Practice ' + data.name + ' →');
    const related = [];
    window.comparisons.forEach((pair, i) => {
      if ([pair.a, pair.b].includes(data.name)) related.push(pairLink(pair, i));
    });
    return [
      back(), el('h1', '', data.name), note(data.summary),
      el('div', 'ln-grid',
        panel(heading('Form'), example(data.example),
          ...['positive', 'negative', 'question'].map(key =>
            el('div', 'ln-form', el('strong', '', key), el('p', '', data[key])))),
        panel(heading('Timeline'), window.timeline(data.name))),
      panel(heading('When to use it'), ...data.rules.map((rule,i) =>
        el('div', 'ln-line', el('div', '', el('h3', '', rule.title), example(rule.example)),
          el('div','',note(rule.why),link(window.rulePath(data.name,i),'ln-link','Practice this rule →')))),
        el('h3', '', 'Common time expressions'),
        note('These are clues. The meaning of the whole sentence determines the tense.'),
        el('div', 'ln-tags', ...data.markers.map(marker => el('span', '', marker)))),
      el('div', 'ln-grid',
        panel(heading('Common mistake'), el('p', 'ln-wrong', 'Incorrect · ', data.wrong),
          el('p', 'ln-right', 'Correct · ', data.right), note(data.reason)),
        panel(heading('Remember'), note(data.tip), practice)),
      panel(heading('Compare tenses'), ...related, link('#learn/compare', 'ln-link', 'See all pairs →'))
    ];
  }

  function compare(index) {
    const pairs = window.comparisons;
    if (!pairs[index]) {
      return [back(), el('h1', '', 'Compare tenses'), note('Choose a pair to see how the meaning changes.'),
        el('div', 'card ln-options', ...pairs.map(pairLink))];
    }
    const pair = pairs[index];
    const select = el('select', '', ...pairs.map((item, i) => new Option(pairName(item), i)));
    select.selectedIndex = index;
    select.addEventListener('change', () => { location.hash = 'learn/compare/' + select.value; });
    const sides = ['A', 'B'].map(side => {
      const name = pair[side.toLowerCase()];
      return panel(el('h2', '', lessonLink(name)), el('strong', '', pair['focus' + side]),
        example(pair['example' + side]), note(pair['why' + side]), window.timeline(name));
    });
    return [
      row(back(), link('#learn/compare', 'ln-link', 'All pairs')),
      el('h1', '', 'Compare tenses'),
      el('label', 'ln-picker', 'Tense pair',
        el('span', 'ln-selection', pairName(pair), select)),
      el('div', 'ln-grid ln-sides', ...sides),
      link('#pair/' + index, 'primary', 'Practice this pair →')
    ];
  }

  window.renderLearn = (root, route = '') => {
    let content;
    if (route.startsWith('tense/')) {
      let name;
      try { name = decodeURIComponent(route.slice(6)); } catch { name = ''; }
      const data = window.lessons.find(item => item.name === name);
      if (data) content = lesson(data);
    } else if (/^compare(?:\/\d+)?$/.test(route)) {
      content = compare(Number(route.split('/')[1]));
    }
    root.replaceChildren(el('div', 'ln', ...(content || overview())));
  };
})();
