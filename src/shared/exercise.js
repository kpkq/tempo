(() => {
  window.styleExercisePrompt = node => {
    node.classList.add("practice-prompt");
    const parts = node.textContent.split("___");
    if (parts.length === 1) return;
    node.replaceChildren(parts.shift());
    for (const part of parts) {
      const gap = document.createElement("span");
      gap.className = "gap";
      gap.textContent = "___";
      gap.setAttribute("role", "img");
      gap.setAttribute("aria-label", "blank");
      node.append(gap, part);
    }
  };
})();
