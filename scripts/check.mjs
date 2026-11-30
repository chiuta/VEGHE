// Verificări statice: paritatea cheilor i18n, cheile folosite în HTML/JS, sintaxa JS.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const root = new URL('../www/', import.meta.url);
const read = f => readFileSync(new URL(f, root), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(read('i18n.js'), ctx);
const I = ctx.window.I18N; const langs = Object.keys(I); let bad = 0;
const base = new Set(Object.keys(I.ro));
for (const l of langs) {
  const ks = new Set(Object.keys(I[l]));
  for (const k of base) if (!ks.has(k)) { console.error(`[${l}] lipsește: ${k}`); bad++; }
  for (const k of ks) if (!base.has(k)) { console.error(`[${l}] în plus: ${k}`); bad++; }
  for (const k of base) { const a = (I.ro[k].match(/\{\d\}/g) || []).sort().join(), b = ((I[l][k] || '').match(/\{\d\}/g) || []).sort().join(); if (a !== b) { console.error(`[${l}] substituenți diferiți la ${k}`); bad++; } }
}
const html = read('index.html'), js = read('app.js');
const used = new Set();
for (const m of html.matchAll(/data-(?:i18n|ph)="([^"]+)"/g)) used.add(m[1]);
for (const m of html.matchAll(/data-opts="([^"]+)"/g)) m[1].split(',').forEach(k => used.add(k));
for (const m of js.matchAll(/\bt\('([a-z0-9_]+)'/g)) used.add(m[1]);
for (const m of js.matchAll(/'(x_day|x_tw|x_night|l_shared|l_draft|f_aim_on|f_aim_off)'/g)) used.add(m[1]);
for (const k of used) if (!base.has(k)) { console.error(`cheie folosită dar nedefinită: ${k}`); bad++; }
// id-urile folosite în JS există în HTML; numele câmpurilor din TXT există în formular; CSP prezent; fără handler-e inline
for (const m of js.matchAll(/\$\('#([\w-]+)'\)/g)) if (!html.includes(`id="${m[1]}"`)) { console.error(`id lipsă în HTML: #${m[1]}`); bad++; }
const txt = js.match(/const TXT = \[([^\]]+)\]/)[1].match(/'(\w+)'/g).map(x => x.slice(1, -1));
for (const n of txt) if (!new RegExp(`name="${n}"`).test(html)) { console.error(`câmp TXT fără input în formular: ${n}`); bad++; }
for (const n of ['anon', 'cons']) if (!html.includes(`name="${n}"`)) { console.error(`lipsește câmpul ${n}`); bad++; }
if (!/Content-Security-Policy/.test(html)) { console.error('lipsește Content-Security-Policy în index.html'); bad++; }
if (/\son\w+\s*=\s*["']/i.test(html)) { console.error('handler inline (onclick=…) interzis de CSP'); bad++; }
if (/\.innerHTML\s*=\s*[^;]*\+\s*(?:r|m|o)\./.test(js)) { console.error('innerHTML cu concatenare suspectă'); bad++; }
for (const f of ['app.js', 'i18n.js', 'sw.js', 'config.js']) { try { new vm.Script(read(f), { filename: f }); } catch (e) { console.error(`sintaxă ${f}: ${e.message}`); bad++; } }
// ---- site de prezentare (site/): paritate limbi, chei folosite, CSP, fără scripturi inline, linkuri externe cu rel=noopener
{
  const sh = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8'), sj = readFileSync(new URL('../site/site.js', import.meta.url), 'utf8');
  const T = vm.runInNewContext('(' + sj.match(/var T = (\{[\s\S]*?\n  \});\n  var sel/)[1] + ')');
  const L = Object.keys(T), ref = new Set(Object.keys(T.ro));
  if (L.length !== 27) { console.error('site: trebuie 27 de limbi, sunt ' + L.length); bad++; }
  for (const l of L) { for (const k of ref) if (!(k in T[l])) { console.error(`site: ${l} fără cheia ${k}`); bad++; } for (const k of Object.keys(T[l])) if (!ref.has(k)) { console.error(`site: ${l} cheie în plus ${k}`); bad++; } }
  for (const m of sh.matchAll(/data-i18n="([a-z0-9_]+)"/g)) if (!ref.has(m[1])) { console.error('site: cheie nedefinită ' + m[1]); bad++; }
  if (!/Content-Security-Policy/.test(sh) || /<script(?![^>]*\bsrc=)/i.test(sh) || /\son\w+\s*=\s*["']/i.test(sh)) { console.error('site: CSP lipsă sau script/handler inline'); bad++; }
  for (const m of sh.matchAll(/<a\b[^>]*href="https?:\/\/[^"]+"[^>]*>/g)) if (!/rel="noopener/.test(m[0])) { console.error('site: link extern fără rel=noopener: ' + m[0].slice(0, 80)); bad++; }
  if (/(<h1[^>]*>[^<]*<\/h1>)/.test(sh) === false) { console.error('site: lipsește h1'); bad++; }
  console.log(`site: ${L.length} limbi × ${ref.size} chei`);
}
console.log(`${langs.length} limbi, ${base.size} chei, ${used.size} folosite → ${bad ? bad + ' probleme' : 'OK'}`);
process.exit(bad ? 1 : 0);
