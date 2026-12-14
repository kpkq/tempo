const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const banks = JSON.stringify(require("./banks.cjs").load({})).replaceAll("<", "\\u003c");
const modules = [...read("src/start.js").matchAll(/^import "(.+?)";/gm)].map(([,file]) =>
  '<script>\n' + read(path.join("src",file)).replace(/<\/script/gi,"<\\/script") + '\n</script>');
const html = read("index.html")
  .replace(/<link rel="stylesheet" href="(.+?)">/g, (_,file) => "<style>\n" + read(file) + "</style>")
  .replace('<script type="module" src="src/bootstrap.js"></script>', "")
  .replace("</body>", () => [
    '<script type="application/json" id="banks">' + banks + '</script>',
    '<script>Object.assign(window, JSON.parse(document.getElementById("banks").textContent))</script>',
    ...modules, "</body>"
  ].join("\n"));
const dir = path.join(root,"dist");
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,"tempo.html"),html);
console.log("Created dist/tempo.html");
