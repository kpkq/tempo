(() => {
  function add(parent, tag, className = "", text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  const mistakes = n => n + (n === 1 ? " mistake" : " mistakes");

  function practice(parent, expected, chosen, count, level) {
    const label = "Expected " + expected + ", chose " + chosen + ". " + mistakes(count) + ".";
    const button = add(parent, "button", level ? "hm-cell hm-" + level : "primary", level ? count : "Practice this pair");
    button.type = "button";
    button.title = label;
    button.setAttribute("aria-label", "Practice this pair. " + label);
    button.onclick = () => window.practiceConfusion(expected, chosen);
  }

  window.renderHeatmap = (parent, attempts) => {
    const names = window.lessons.map(lesson => lesson.name);
    const counts = names.map(() => names.map(() => 0));
    let total = 0, max = 0, top;
    for (const { expected, chosen, correct } of attempts) {
      if (correct) continue;
      const row = names.indexOf(expected);
      const col = names.indexOf(chosen);
      if (row < 0 || col < 0 || row === col) continue;
      total++;
      const count = ++counts[row][col];
      if (count > max) {
        max = count;
        top = { expected, chosen };
      }
    }

    const card = add(parent, "section", "card tense-map");
    add(card, "h2", "", "Tenses you mix up");
    add(card, "p", "", "The map counts tense choices and verb forms we can match to another tense. Spelling errors, agreement mistakes and unrecognised answers stay in your overall score.");
    if (!total) {
      add(card, "div", "hm-feature", "No tense mix-ups recorded yet. When you choose a different tense, the pair will appear here.");
    } else {
      const feature = add(card, "div", "hm-feature");
      const detail = add(feature, "div");
      add(detail, "div", "eyebrow", "Most common · " + mistakes(max));
      add(detail, "strong", "", top.expected + " → " + top.chosen);
      add(detail, "p", "", "You chose " + top.chosen + " instead of " + top.expected + ".");
      practice(feature, top.expected, top.chosen, max);
    }

    add(card, "p", "", mistakes(total) + " in total. Rows show the expected tense. Columns show your choice. Darker cells mean more mistakes. Select a number to practice.");
    add(card, "div", "hm-key", "S = Simple · C = Continuous · P = Perfect · PC = Perfect Continuous");
    const scroll = add(card, "div", "hm-scroll");
    scroll.tabIndex = 0;
    scroll.setAttribute("role", "region");
    scroll.setAttribute("aria-label", "Scrollable tense map");
    const table = add(scroll, "table");
    table.setAttribute("aria-label", "Mistakes by expected tense and chosen tense");
    const head = add(table, "thead");
    const groups = add(head, "tr");
    const corner = add(groups, "th", "hm-left", "Chosen →");
    add(corner, "div", "", "Expected ↓");
    corner.rowSpan = 2;
    const columns = add(head, "tr");
    const short = names.map(name => name.split(" ").slice(1).map(word => word[0]).join(""));
    const family = names.map(name => name.split(" ")[0]);
    let group;
    names.forEach((name, i) => {
      if (family[i] !== family[i - 1]) {
        group = add(groups, "th", "hm-group", family[i]);
        group.colSpan = 1;
      } else group.colSpan++;
      const header = add(columns, "th", "", short[i]);
      header.scope = "col";
      header.title = name;
      header.setAttribute("aria-label", name);
    });

    const body = add(table, "tbody");
    names.forEach((expected, i) => {
      const row = add(body, "tr");
      const header = add(row, "th", "hm-left", family[i] + " " + short[i]);
      header.scope = "row";
      header.title = expected;
      header.setAttribute("aria-label", expected);
      names.forEach((chosen, j) => {
        const cell = add(row, "td");
        const n = counts[i][j];
        if (n) practice(cell, expected, chosen, n, Math.ceil(5 * n / max));
        else {
          cell.className = i === j ? "hm-same" : "hm-zero";
          cell.setAttribute("aria-label", i === j ? "Same tense" : "No mistakes");
        }
      });
    });
  };
})();
