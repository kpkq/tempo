const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../../src");
const sources = new Map(fs.readdirSync(root, {recursive:true})
  .filter(file => file.endsWith(".js"))
  .map(file => [path.basename(file, ".js"), path.join(root, file)]));
module.exports = name => {
  if (!sources.has(name)) throw new Error("Missing module " + name);
  return sources.get(name);
};
