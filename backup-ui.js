(() => {
  function el(tag, cls, ...children) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...children);
    return node;
  }
  const p = text => el("p", "", text);
  function button(text, action, cls = "secondary") {
    const node = el("button", cls, text);
    node.type = "button";
    node.onclick = action;
    return node;
  }
  function status() {
    const node = el("p", "bk-status");
    node.setAttribute("role", "status");
    return node;
  }
  function report(node, text, error = false) {
    node.className = error ? "bk-status bk-error" : "bk-status";
    node.textContent = text;
  }

  window.renderBackup = root => {
    const api = window.tempoBackup;
    const back = el("a", "bk-back", "← Back to stats");
    back.href = "#stats";
    const downloadStatus = status();
    const importStatus = status();
    const preview = el("div", "bk-preview");
    const input = el("input", "");
    input.type = "file";
    input.accept = ".json,application/json";
    input.hidden = true;
    const pick = button("Choose file", () => input.click());
    const download = button("Download backup", () => {
      try {
        const backup = api.read();
        const { exportedAt } = api.summary(backup);
        const date = new Date(exportedAt);
        const stamp = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
          .map(n => String(n).padStart(2, "0")).join("-");
        const link = el("a", "");
        link.download = "tempo-english-" + stamp + ".json";
        link.href = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type:"application/json" }));
        try {
          document.body.append(link);
          link.click();
          report(downloadStatus, "Download started · " + link.download);
        } finally {
          link.remove();
          setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        }
      } catch (error) {
        report(downloadStatus, error.message || "Could not create a backup. Please try again.", true);
      }
    }, "primary");

    function cancel() {
      preview.replaceChildren();
      report(importStatus, "");
      pick.focus();
    }
    function review(backup, filename) {
      const info = api.summary(backup);
      const time = new Date(info.exportedAt).toLocaleString("en-GB", { dateStyle:"medium", timeStyle:"short" });
      const heading = el("h3", "", "Backup preview");
      heading.tabIndex = -1;
      const metrics = el("dl", "bk-counts");
      for (const [text, value] of [["Answers", info.answers], ["Phrases with progress", info.chunks], ["Marked as known", info.known]]) {
        metrics.append(el("div", "", el("dt", "", text), el("dd", "", value.toLocaleString("en-GB"))));
      }
      const actions = el("div", "bk-actions");
      const error = status();
      function apply(mode) {
        try {
          api.apply(backup, mode);
          if (mode === "replace") window.tenseResume.clear();
        } catch (e) {
          report(error, e.message || "Could not import this backup.", true);
          return;
        }
        actions.replaceChildren();
        location.hash = "stats";
        location.reload();
      }
      function options() {
        report(error, "");
        const replace = button("Replace progress", confirmReplace, "secondary bk-danger");
        actions.replaceChildren(
          p("Merge keeps both answer histories without duplicates. It uses the latest progress for each phrase and keeps your local settings and known marks where available."),
          el("div", "bk-buttons", button("Merge progress", () => apply("merge"), "primary"), replace, button("Cancel", cancel)));
        return replace;
      }
      function confirmReplace() {
        report(error, "");
        const undo = button("Go back", () => options().focus());
        actions.replaceChildren(el("div", "bk-warning",
          el("h3", "", "Replace progress on this device?"),
          p("The file will replace your progress, settings and known marks. You’ll lose any local data missing from the file. Unfinished sessions will reset. Download a backup first if you want to keep a copy."),
          el("div", "bk-buttons", undo, button("Yes, replace progress", () => apply("replace"), "primary bk-confirm"), button("Cancel", cancel))));
        undo.focus();
      }
      options();
      preview.replaceChildren(heading, el("p", "bk-file", filename), p("Created " + time), metrics, actions, error);
      heading.focus();
    }
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      input.value = "";
      preview.replaceChildren();
      pick.disabled = true;
      report(importStatus, "Reading file…");
      try {
        const text = await file.text();
        if (!root.contains(preview)) return;
        report(importStatus, "");
        review(api.parse(text), file.name);
      } catch (error) {
        report(importStatus, error.message || "Could not read the file. Choose a Tempo English backup.", true);
      } finally {
        pick.disabled = false;
      }
    };

    root.replaceChildren(el("section", "bk", back, el("h1", "", "Back up your progress"),
      p("Move your progress between your phone and computer. Download a backup, send the file to your other device and open it here."),
      el("section", "card bk-card",
        el("div", "bk-row", el("div", "", el("h2", "", "Save a copy"),
          p("Save your answers, phrase progress, settings and known marks in one JSON file. Unfinished sessions are not included.")), download), downloadStatus),
      el("section", "card bk-card",
        el("div", "bk-row", el("div", "", el("h2", "", "Import a backup"),
          p("Choose a Tempo English JSON file. You can check its contents before making changes.")), pick),
        input, importStatus, preview)));
  };
})();
