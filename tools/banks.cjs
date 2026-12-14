const manifest = require("../data/manifest.json");

exports.load = target => {
  const read = path => structuredClone(require("../data/" + path));
  for (const [name, path] of Object.entries(manifest)) {
    target[name] = Array.isArray(path) ? path.flatMap(read) : read(path);
  }
  return target;
};
