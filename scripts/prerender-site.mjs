// Pre-randează textul românesc în site/index.html (pagina rămâne lizibilă fără JavaScript). Rulează: node scripts/prerender-site.mjs
import fs from 'node:fs'; import vm from 'node:vm';
const js = fs.readFileSync('site/site.js', 'utf8');
const m = js.match(/var T = (\{[\s\S]*?\n  \});\n  var sel/); if (!m) throw new Error('T negăsit');
const T = vm.runInNewContext('(' + m[1] + ')'); const ro = T.ro;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
let h = fs.readFileSync('site/index.html', 'utf8');
h = h.replace(/(<([a-z0-9]+)\b[^>]*\bdata-i18n="([a-z0-9_]+)"[^>]*>)([^<]*)(<\/\2>)/g, (all, open, tag, key, _old, close) => { if (!(key in ro)) throw new Error('lipsește cheia ' + key); return open + esc(ro[key]) + close; });
fs.writeFileSync('site/index.html', h); console.log('site pre-randat, chei:', Object.keys(ro).length);
