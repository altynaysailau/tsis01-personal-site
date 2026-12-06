// Automated check: same keys in kk/ru/en, no empty strings, every data-i18n key exists.
// Usage: node tools/check-i18n.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..", "htdocs");
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "assets/js/i18n.js"), "utf8"), ctx);
const D = ctx.window.I18N; let errors = 0;
const base = Object.keys(D.kk).sort();
for (const l of ["ru", "en"]) {
  const k = Object.keys(D[l]).sort();
  base.filter(x => !k.includes(x)).forEach(x => { console.error(`[${l}] missing ${x}`); errors++; });
  k.filter(x => !base.includes(x)).forEach(x => { console.error(`[${l}] extra ${x}`); errors++; });
}
for (const l of ["kk", "ru", "en"]) for (const [k, v] of Object.entries(D[l]))
  if (!String(v).trim()) { console.error(`[${l}] empty ${k}`); errors++; }
for (const f of ["index.html", "privacy.html", "404.html"]) {
  const html = fs.readFileSync(path.join(root, f), "utf8");
  const keys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1])
    .concat([...html.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap(m => m[1].split(";").map(p => p.split(":")[1])));
  const page = (html.match(/data-page="([^"]+)"/) || [])[1];
  keys.push(page + ".metaTitle");
  keys.filter(k => !(k in D.kk)).forEach(k => { console.error(`${f}: unknown key ${k}`); errors++; });
  if (!/<meta charset="UTF-8">/.test(html)) { console.error(`${f}: no UTF-8 meta`); errors++; }
}
console.log(errors ? `FAIL: ${errors} problem(s)` : `OK: ${base.length} keys × 3 languages, all pages consistent`);
process.exit(errors ? 1 : 0);
