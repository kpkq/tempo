// Load the full catalogue before any module reads history or builds a question index.
(async () => {
  const root = document.getElementById("app");
  root.setAttribute("aria-busy", "true");
  root.textContent = "Loading exercises…";
  async function read(file) {
    const response = await fetch("data/" + file);
    if (!response.ok) throw new Error(file + " · HTTP " + response.status);
    try {
      return await response.json();
    } catch (error) {
      throw new Error(file + " · " + error.message);
    }
  }
  try {
    const manifest = await read("manifest.json");
    const banks = await Promise.all(Object.entries(manifest).map(async ([name, path]) => {
      const value = Array.isArray(path) ? (await Promise.all(path.map(read))).flat() : await read(path);
      return [name, value];
    }));
    Object.assign(window, Object.fromEntries(banks));
    await import("./start.js");
  } catch (error) {
    console.error(error);
    root.textContent = location.protocol === "file:"
      ? "Start a local web server to load the exercise files. See README.md for instructions."
      : "Could not load exercises. Please reload the page. " + error.message;
  } finally {
    root.removeAttribute("aria-busy");
  }
})();
