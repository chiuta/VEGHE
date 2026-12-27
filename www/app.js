/* VEGHE – raportarea observațiilor ASFAN. Vanilla JS, offline, fără urmărire. */
(() => {
'use strict';
const VERSION = '1.4.3';
const COUNTIES = ['Alba','Arad','Argeș','Bacău','Bihor','Bistrița-Năsăud','Botoșani','Brăila','Brașov','București','Buzău','Călărași','Caraș-Severin','Cluj','Constanța','Covasna','Dâmbovița','Dolj','Galați','Giurgiu','Gorj','Harghita','Hunedoara','Ialomița','Iași','Ilfov','Maramureș','Mehedinți','Mureș','Neamț','Olt','Prahova','Sălaj','Satu Mare','Sibiu','Suceava','Teleorman','Timiș','Tulcea','Vâlcea','Vaslui','Vrancea'];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CFG = window.VEGHE_CONFIG || {};
const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

/* ---------- stocare setări ---------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem('veghe.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('veghe.' + k, JSON.stringify(v)); } catch { /* ignoră */ } }
};

/* ---------- i18n ---------- */
let lang = LS.get('lang', null);
const hasLang = l => typeof l === 'string' && Object.prototype.hasOwnProperty.call(I18N, l);   // nu accepta __proto__/constructor din stocare
if (!hasLang(lang)) { const n = (navigator.language || 'ro').split('-')[0].toLowerCase(); lang = hasLang(n) ? n : 'ro'; }
const t = (k, ...a) => { let s = (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k; a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };   // fără modele speciale $& din replace()

function buildOptions() {
  $$('select[data-opts]').forEach(sel => {
    const cur = sel.value;
    sel.innerHTML = '';
    sel.dataset.opts.split(',').forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = t(k); sel.appendChild(o); });
    if (cur) sel.value = cur;
  });
  $$('.chips[data-opts]').forEach(box => {
    const checked = $$('input:checked', box).map(i => i.value);
    box.innerHTML = '';
    box.dataset.opts.split(',').forEach(k => {
      const l = document.createElement('label'); const i = document.createElement('input'); i.type = 'checkbox'; i.value = k; i.checked = checked.includes(k);
      const s = document.createElement('span'); s.textContent = t(k); l.append(i, s); box.appendChild(l);
    });
  });
}
function applyLang() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'yi' ? 'rtl' : 'ltr';
  $$('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
  $$('[data-ph]').forEach(e => { e.placeholder = t(e.dataset.ph); });
  $$('[data-aria]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.aria)); });
  buildOptions();
  $('#b-aim').textContent = t(aimOn ? 'f_aim_off' : 'f_aim_on');
  updateAstro(); renderList(); msg(''); const gm = $('#gps-msg'); if (gm) gm.textContent = '';
}

/* ---------- IndexedDB ---------- */
const DRAFT_ID = '__draft__';                                  // înregistrare rezervată: fotografiile ciornei (nu apare în listă/export)
const DB = {
  _db: null,
  open() {
    if (this._db) return Promise.resolve(this._db);
    return new Promise((res, rej) => {
      let r; try { r = indexedDB.open('veghe', 1); } catch { rej(new Error(t('m_db_err'))); return; }
      r.onupgradeneeded = () => r.result.createObjectStore('reports', { keyPath: 'id' });
      r.onsuccess = () => { this._db = r.result; res(r.result); };
      r.onerror = () => rej(new Error(t('m_db_err')));
    });
  },
  async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction('reports', mode); const st = tx.objectStore('reports'); const rq = fn(st); tx.oncomplete = () => res(rq && rq.result); tx.onerror = () => rej(tx.error); }); },
  all() { return this.tx('readonly', s => s.getAll()).then(a => (a || []).filter(o => !(o && o.id === DRAFT_ID)).map(safeLoad).filter(Boolean).sort((x, y) => (y.updatedAt || '').localeCompare(x.updatedAt || ''))); },
  get(id) { return this.tx('readonly', s => s.get(id)).then(safeLoad); },
  put(r) { return this.tx('readwrite', s => s.put(r)); },
  del(id) { return this.tx('readwrite', s => s.delete(id)); },
  setDraftMedia(m) { return m.length ? this.tx('readwrite', s => s.put({ id: DRAFT_ID, media: m })) : this.tx('readwrite', s => s.delete(DRAFT_ID)); },
  getDraftMedia() { return this.tx('readonly', s => s.get(DRAFT_ID)).then(o => (o && Array.isArray(o.media) ? sanitizeReport({ media: o.media }).media : [])); }
};

/* ---------- utilitare ---------- */
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const nowTime = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const codeOf = r => r.code || ((r.date || '').replace(/-/g, '') + (r.seq || 'a'));
const nextSeq = (all, r) => { const c = (r.date || '').replace(/-/g, ''), used = new Set(all.filter(x => x.id !== r.id).map(codeOf).filter(k => k.length === c.length + 1 && k.startsWith(c)).map(k => k.slice(-1))); return [...'abcdefghijklmnopqrstuvwxyz'].find(l => !used.has(l)) || 'z'; };
const safeName = s => String(s).replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+/, '_').slice(0, 80) || 'raport';
const validEmail = s => s.length <= 254 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/.test(s);
const validUrl = s => s.length <= 2000 && /^https:\/\/[^\s<>"']+$/.test(s);
function msg(text, err) { const m = $('#msg'); m.textContent = text || ''; m.classList.toggle('err', !!err); }
const sec = k => t(k).replace(/^\d+\s*·\s*/, '');
const toBlob = (s, type) => new Blob([s], { type });

/* ---------- astronomie (aproximări; suficient pentru context) ---------- */
function astro(date, time, lat, lon) {
  if (!date) return null;
  let d = new Date(date + 'T' + (time || '12:00')); if (isNaN(d)) return null;
  // Ora introdusă e ora locală a locului observației. Fusul dispozitivului e folosit doar dacă e plauzibil pentru longitudine
  // (±3,5 h față de lon/15; fusurile politice se abat rar mai mult); altfel (raport făcut/importat din alt fus) se folosește aproximarea după longitudine.
  if (time && lon != null) {
    const dev = -d.getTimezoneOffset() / 60, byLon = Math.round(lon / 15);
    if (Math.abs(dev - lon / 15) > 3.5) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date), t = /^(\d{2}):(\d{2})$/.exec(time); if (m && t) d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +t[1] - byLon, +t[2])); }
  }
  const rad = Math.PI / 180, jd = d.getTime() / 86400000 + 2440587.5, n = jd - 2451545.0;
  const out = { moonIllum: null, sunAlt: null, sky: null };
  const age = (((jd - 2451550.26) % 29.530588) + 29.530588) % 29.530588;
  out.moonIllum = Math.round((1 - Math.cos(2 * Math.PI * age / 29.530588)) / 2 * 100);
  if (time && lat != null && lon != null) {
    const L = (280.46 + 0.9856474 * n) % 360, g = ((357.528 + 0.9856003 * n) % 360) * rad;
    const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, eps = (23.439 - 0.0000004 * n) * rad;
    const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)), dec = Math.asin(Math.sin(eps) * Math.sin(lam));
    const gmst = (280.46061837 + 360.98564736629 * n) % 360, H = (((gmst + lon) % 360) * rad) - ra, la = lat * rad;
    const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H)) / rad;
    out.sunAlt = Math.round(alt * 10) / 10;
    out.sky = alt > -0.8 ? 'x_day' : alt > -18 ? 'x_tw' : 'x_night';
  }
  return out;
}
function updateAstro() {
  const f = $('#f'); if (!f) return;
  const a = f.dprec.value === 'dp_d' ? astro(f.date.value, f.time.value, num(f.lat.value), num(f.lon.value)) : null;
  const el = $('#astro');
  if (!a) { el.textContent = ''; return; }
  const parts = [];
  if (a.sky) parts.push(`${t('f_sky')}: ${t(a.sky)}`, t('x_sun', a.sunAlt));
  parts.push(t('x_moon', a.moonIllum));
  el.textContent = parts.join(' · ');
}

/* ---------- formular ↔ obiect ---------- */
let cur = null;      // raportul în lucru
let media = [];      // [{name,type,data}]
const F = () => $('#f');
const TXT = ['date', 'dprec', 'time', 'tnote', 'dur', 'durU', 'lat', 'lon', 'cty', 'country', 'place', 'placeMore', 'env', 'otype', 'cat', 'cnt', 'col', 'bri', 'snd', 'size',
  'azs', 'els', 'aze', 'ele', 'desc', 'desc2', 'wea', 'act', 'pos', 'uniq', 'opin', 'eff', 'repto', 'more', 'lname', 'fname', 'alias', 'mail', 'tel', 'addr', 'age', 'wc', 'job', 'edu', 'others', 'othersD', 'notes'];
const NUMS = new Set(['dur', 'lat', 'lon', 'cnt', 'azs', 'els', 'aze', 'ele', 'wc', 'age']);

function blank() {
  return { id: uid(), createdAt: new Date().toISOString(), date: today(), dprec: 'dp_d', time: '', tnote: '', dur: null, durU: 'u_m', lat: null, lon: null, acc: null,
    country: 'România', cty: '', place: '', placeMore: '', env: 'e_city', otype: 'ot_air', cat: 'o_point', cnt: 1, col: 'c_white', bri: 'b2', snd: 'sn0', size: 'z0', mot: [],
    azs: null, els: null, aze: null, ele: null, desc: '', desc2: '', wea: 'w_clear', act: '', pos: '', uniq: 'un_first', opin: '', eff: '', repto: '', more: '',
    lname: '', fname: '', alias: '', anon: false, mail: '', tel: '', addr: '', age: null, wc: 1, job: '', edu: '', others: '', othersD: '', cons: false,
    mm: [], exp: [], notes: '', media: [], shared: false };
}
/* ---------- sanitizare (import ostil / date corupte) și validare ---------- */
const RANGE = { lat: [-90, 90], lon: [-180, 180], azs: [0, 360], aze: [0, 360], els: [-90, 90], ele: [-90, 90], age: [0, 120], dur: [0, 1e6], cnt: [1, 1e4], wc: [1, 1e4], acc: [0, 1e6] };
const IMG_RE = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+\/]+={0,2}$/;
const MAXPH = 20, MAXLEN = 20000, MAXFILE_MB = 20;
// elimină caractere de control și surogate singulare (ar rupe encodeURIComponent / JSON / CSV)
const cleanStr = s => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '\ufffd');
let _opts = null;
const optsOf = () => _opts || (_opts = (() => { const o = {}; $$('select[data-opts]').forEach(e => { o[e.name] = e.dataset.opts.split(','); }); $$('.chips[data-opts]').forEach(c => { o[c.id] = c.dataset.opts.split(','); }); return o; })());
function migrate(o) {                                  // înregistrări din 1.0 (name/ctc) → câmpurile actuale
  if (!o || typeof o !== 'object' || Array.isArray(o)) return o;
  if ((o.name || o.ctc) && !o.lname) { o = Object.assign({}, o); o.lname = o.name; if (typeof o.ctc === 'string') { if (o.ctc.includes('@')) o.mail = o.ctc; else o.tel = o.ctc; } delete o.name; delete o.ctc; }
  return o;
}
const validYMD = s => { if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const [y, m, d] = s.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d)); return y >= 1800 && t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };
function sanitizeReport(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('bad');
  o = migrate(o); const b = blank(), r = blank(), O = optsOf(), has = k => Object.prototype.hasOwnProperty.call(o, k);
  for (const k of Object.keys(b)) {
    if (k === 'id' || k === 'media' || !has(k)) continue;
    const v = o[k];
    if (Array.isArray(b[k])) r[k] = Array.isArray(v) ? v.filter(x => typeof x === 'string' && (!O[k] || O[k].includes(x))).slice(0, 50) : [];
    else if (typeof b[k] === 'boolean') r[k] = v === true;
    else if (NUMS.has(k)) { const n = (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) ? +v : NaN, g = RANGE[k]; r[k] = Number.isFinite(n) && (!g || (n >= g[0] && n <= g[1])) ? n : (k === 'cnt' || k === 'wc' ? 1 : null); }
    else if (typeof b[k] === 'string') { let x = typeof v === 'string' ? cleanStr(v.slice(0, MAXLEN)) : (typeof v === 'number' ? String(v) : ''); if (O[k] && !O[k].includes(x)) x = b[k]; r[k] = x; }
  }
  const iso = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.]+Z?$/.test(x);
  r.id = typeof o.id === 'string' && /^[\w.-]{1,64}$/.test(o.id) && o.id !== DRAFT_ID ? o.id : uid();
  r.date = validYMD(r.date) ? r.date : ''; r.time = /^\d{2}:\d{2}$/.test(r.time) ? r.time : '';
  r.code = typeof o.code === 'string' && /^[\w.-]{1,40}$/.test(o.code) ? o.code : '';
  if (typeof o.seq === 'string' && /^[a-z]$/.test(o.seq)) { r.seq = o.seq; r.seqDate = typeof o.seqDate === 'string' ? o.seqDate.slice(0, 10) : r.date; }
  r.createdAt = iso(o.createdAt) ? o.createdAt : new Date().toISOString(); r.updatedAt = iso(o.updatedAt) ? o.updatedAt : r.createdAt;
  r.shared = o.shared === true; if (o.imported === true) r.imported = true;
  r.acc = Number.isFinite(+o.acc) && o.acc !== null && o.acc >= 0 && o.acc <= 1e6 ? +o.acc : null;
  r.tzOffsetMin = Number.isFinite(+o.tzOffsetMin) && o.tzOffsetMin !== null && Math.abs(o.tzOffsetMin) <= 1000 ? +o.tzOffsetMin : null;
  r.app = typeof o.app === 'string' ? o.app.slice(0, 40) : '';
  const a = o.astro; r.astro = a && typeof a === 'object' && Number.isFinite(+a.moonIllum) && a.moonIllum >= 0 && a.moonIllum <= 100 ? { moonIllum: +a.moonIllum, sunAlt: Number.isFinite(+a.sunAlt) && a.sunAlt !== null ? +a.sunAlt : null, sky: ['x_day', 'x_tw', 'x_night'].includes(a.sky) ? a.sky : null } : null;
  r.media = (Array.isArray(o.media) ? o.media : []).slice(0, MAXPH).filter(m => m && typeof m.data === 'string' && m.data.length < 9e6 && IMG_RE.test(m.data))
    .map(m => ({ name: String(m.name || 'foto').replace(/[^\w.\- ]+/g, '_').slice(0, 80), type: m.data.slice(5, m.data.indexOf(';')), data: m.data }));
  return r;
}
const safeLoad = o => { try { return sanitizeReport(o); } catch { return null; } };
function validateReport(r) {
  const inR = (v, k) => v == null || (Number.isFinite(v) && v >= RANGE[k][0] && v <= RANGE[k][1]);
  const t1 = new Date(); t1.setDate(t1.getDate() + 1); const limit = `${t1.getFullYear()}-${pad(t1.getMonth() + 1)}-${pad(t1.getDate())}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date) || r.date > limit || r.date < '1800-01-01') return false;
  if ((r.lat == null) !== (r.lon == null)) return false;
  return ['lat', 'lon', 'azs', 'aze', 'els', 'ele', 'age', 'dur'].every(k => inR(r[k], k)) && (!r.mail || validEmail(r.mail));
}
const fp = r => [r.date, r.time, r.place, (r.desc || '').slice(0, 160)].join('|');
// Excel salvează adesea CSV în Windows-1250 (nu UTF-8): încearcă UTF-8 strict, apoi Windows-1250, ca să nu strice diacriticele
async function readText(file) {
  const buf = await file.arrayBuffer();
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { return new TextDecoder('windows-1250').decode(buf).replace(/[şţŞŢ]/g, c => ({ 'ş': 'ș', 'ţ': 'ț', 'Ş': 'Ș', 'Ţ': 'Ț' })[c]); }   // cedilă → virgulă (ortografia corectă)
}
// La reimport se preiau doar valorile aduse efectiv de fișier; restul raportului local (foto, coordonate precise, câmpuri absente din CSV) rămâne.
const csvRows = new WeakSet();
function mergeImported(ex, raw, r) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), empty = v => v == null || v === '' || (Array.isArray(v) && !v.length);
  const csv = csvRows.has(raw); let back, none;
  if (csv) {   // ce ar fi citit importul din exportul raportului local, respectiv dintr-un rând gol
    const H = ASFAN_COLS.concat(ASFAN_EXTRA);
    back = sanitizeReport(rowToReport(H, asfanRow(ex).map(v => v == null ? '' : String(v)))); none = sanitizeReport(rowToReport(H, []));
  }
  const out = Object.assign({}, ex);
  for (const k of Object.keys(blank())) {
    if (k === 'id' || k === 'createdAt' || k === 'shared' || (!csv && !Object.prototype.hasOwnProperty.call(raw, k))) continue;
    const v = r[k];
    if (csv ? same(v, back[k]) || same(v, none[k]) : empty(v) && !empty(ex[k])) continue;
    if (!csv && (k === 'lat' || k === 'lon') && ex[k] != null && Math.abs(ex[k] - v) < 0.06) continue;   // export cu coordonate rotunjite
    if (k === 'media' && !v.length) continue;
    out[k] = v;
  }
  return out;
}
async function storeImported(list, ask) {
  const all = await DB.all(), byId = new Map(all.map(x => [x.id, x])), byFp = new Map(all.map(x => [fp(x), x]));
  const fresh = [], upd = new Map();
  for (const raw of list) {
    let r; try { r = sanitizeReport(raw); } catch { continue; }
    if (!(r.desc || r.place || (r.date && Object.prototype.hasOwnProperty.call(raw, 'date')))) continue;   // înregistrare goală → ignorată
    const ex = byId.get(r.id) || byFp.get(fp(r));              // aceleași date importate din nou → actualizare, nu duplicat
    if (ex) {
      if (!csvRows.has(raw) && typeof raw.updatedAt === 'string' && ex.updatedAt > raw.updatedAt) continue;   // copie mai veche decât cea locală
      const m = mergeImported(ex, raw, r);
      if (JSON.stringify(m) === JSON.stringify(ex)) continue;
      r = m;
    }
    r.updatedAt = (!ex && r.updatedAt) || new Date().toISOString(); byId.set(r.id, r); byFp.set(fp(r), r);
    if (ex && !fresh.includes(ex)) upd.set(r.id, r); else { const i = fresh.indexOf(ex); if (i < 0) fresh.push(r); else fresh[i] = r; }
  }
  const put = fresh.concat(upd.size && (!ask || ask(upd.size)) ? [...upd.values()] : []);
  for (const r of put) await DB.put(r);
  return put.length;
}

function fillForm(r) {
  const f = F();
  TXT.forEach(k => { const el = f.elements[k]; el.value = r[k] ?? ''; if (el.tagName === 'SELECT' && el.selectedIndex < 0) el.selectedIndex = 0; });
  f.elements.anon.checked = !!r.anon; f.elements.cons.checked = !!r.cons;
  [['#mot', 'mot'], ['#exp', 'exp'], ['#mm', 'mm']].forEach(([sel, k]) => $$(sel + ' input').forEach(i => { i.checked = (r[k] || []).includes(i.value); }));
  media = (r.media || []).slice();
  renderThumbs(); updateAstro(); $('#gps-msg').textContent = ''; msg('');
}
function readForm() {
  const f = F(), r = Object.assign({}, cur);
  TXT.forEach(k => { const v = f.elements[k].value; r[k] = NUMS.has(k) ? num(v) : (typeof v === 'string' ? v.trim() : v); });
  r.cnt = r.cnt || 1; r.wc = r.wc || 1;
  r.anon = f.elements.anon.checked; r.cons = f.elements.cons.checked;
  r.mot = $$('#mot input:checked').map(i => i.value); r.exp = $$('#exp input:checked').map(i => i.value); r.mm = $$('#mm input:checked').map(i => i.value);
  r.media = media.slice();
  r.astro = r.dprec === 'dp_d' ? astro(r.date, r.time, r.lat, r.lon) : null;
  r.tzOffsetMin = -new Date((r.date || today()) + 'T' + (r.time || '00:00')).getTimezoneOffset();
  r.app = 'VEGHE ' + VERSION; r.updatedAt = new Date().toISOString();
  return r;
}

/* ---------- poze ---------- */
function resizeImage(file, max = 1600, q = 0.82) {
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      res({ name: (file.name || 'foto').replace(/\.[^.]+$/, '') + '.jpg', type: 'image/jpeg', data: c.toDataURL('image/jpeg', q), lastModified: file.lastModified || null });
    };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); };
    img.src = u;
  });
}
function renderThumbs() {
  const box = $('#thumbs'); box.innerHTML = '';
  media.forEach((m, i) => {
    const d = document.createElement('div'); const im = document.createElement('img'); im.src = m.data; im.alt = m.name;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = '×'; b.setAttribute('aria-label', t('a_del'));
    b.onclick = () => { media.splice(i, 1); renderThumbs(); dirty = true; saveDraft(); };
    d.append(im, b); box.appendChild(d);
  });
}

/* ---------- GPS ---------- */
function getGPS() {
  const m = $('#gps-msg'); m.textContent = t('m_gps_wait');
  if (!navigator.geolocation) { m.textContent = t('m_gps_err'); return; }
  navigator.geolocation.getCurrentPosition(p => {
    const f = F(); f.lat.value = p.coords.latitude.toFixed(6); f.lon.value = p.coords.longitude.toFixed(6);
    cur.acc = Math.round(p.coords.accuracy); m.textContent = t('m_gps_ok', cur.acc); updateAstro();
  }, () => { m.textContent = t('m_gps_err'); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 15000 });
}

/* ---------- busolă / înclinare ---------- */
let aimOn = false, aim = { az: null, el: null };
function onOri(e) {
  if (e.alpha == null && e.webkitCompassHeading == null) return;
  if ([e.alpha, e.beta, e.gamma].some(v => v != null && !Number.isFinite(v)) || (e.webkitCompassHeading != null && !(e.webkitCompassHeading >= 0 && e.webkitCompassHeading <= 360))) return;   // senzor defect/necalibrat
  const rad = Math.PI / 180, b = (e.beta || 0) * rad, g = (e.gamma || 0) * rad, a = (e.alpha || 0) * rad;
  const cY = Math.cos(g), cZ = Math.cos(a), sX = Math.sin(b), sY = Math.sin(g), sZ = Math.sin(a);
  const Vx = -cZ * sY - sZ * sX * cY, Vy = -sZ * sY + cZ * sX * cY, Vz = -Math.cos(b) * cY;
  let az = Math.atan2(Vx, Vy) / rad; if (az < 0) az += 360;
  if (e.webkitCompassHeading != null) az = e.webkitCompassHeading;      // iOS: nord real
  else if (e.type === 'deviceorientation' && !e.absolute) return;       // Android: folosim doar evenimentul absolut
  aim = { az: Math.round(az) % 360, el: Math.round(Math.asin(Math.max(-1, Math.min(1, Vz))) / rad) };
  $('#aim-az').textContent = aim.az; $('#aim-el').textContent = aim.el;
}
let aimTimer = null;
function stopAim() {
  clearTimeout(aimTimer); window.removeEventListener('deviceorientationabsolute', onOri, true); window.removeEventListener('deviceorientation', onOri, true);
  aimOn = false; aim = { az: null, el: null }; const b = $('#b-aim'); if (b) b.textContent = t('f_aim_on');
}
async function toggleAim() {
  if (aimOn) { stopAim(); return; }
  if (typeof DeviceOrientationEvent === 'undefined') { msg(t('m_ori_no'), true); return; }
  try {
    if (typeof DeviceOrientationEvent.requestPermission === 'function') { const p = await DeviceOrientationEvent.requestPermission(); if (p !== 'granted') { msg(t('m_ori_no'), true); return; } }
  } catch { msg(t('m_ori_no'), true); return; }
  window.addEventListener('deviceorientationabsolute', onOri, true); window.addEventListener('deviceorientation', onOri, true);
  aimOn = true; $('#b-aim').textContent = t('f_aim_off');
  aimTimer = setTimeout(() => { if (aim.az == null) { msg(t('m_ori_no'), true); stopAim(); } }, 3500);   // senzor absent sau blocat
}
function capture(which) {
  if (aim.az == null) { msg(t('m_ori_no'), true); return; }
  const f = F(); if (which === 's') { f.azs.value = aim.az; f.els.value = aim.el; } else { f.aze.value = aim.az; f.ele.value = aim.el; }
}

/* ---------- vizualizări exportate ---------- */
function precDigits() { const k = LS.get('prec', 'st_p0'); return k === 'st_p2' ? 2 : k === 'st_p1' ? 1 : null; }
function exportView(r, withMedia = true) {
  const o = JSON.parse(JSON.stringify(r)); const d = precDigits();
  if (d != null) { if (o.lat != null) o.lat = +o.lat.toFixed(d); if (o.lon != null) o.lon = +o.lon.toFixed(d); o.coordPrecision = '~' + (d === 2 ? '1' : '10') + ' km'; }
  o.code = codeOf(r);
  o.labels = { lang, otype: t(r.otype), cat: t(r.cat), col: t(r.col), bri: t(r.bri), snd: t(r.snd), size: t(r.size), env: t(r.env), wea: t(r.wea), mot: (r.mot || []).map(t), exp: (r.exp || []).map(t) };
  if (!withMedia) o.media = (o.media || []).map(m => ({ name: m.name, type: m.type }));
  return o;
}
function dateText(r) { const d = r.date || ''; return r.dprec === 'dp_y' ? d.slice(0, 4) : r.dprec === 'dp_m' ? d.slice(0, 7) : d; }
function fields(r) {                                  // [[etichetă, valoare]] – doar câmpurile completate
  const v = exportView(r, false), a = r.astro, F2 = [];
  const add = (k, val) => { if (val !== '' && val != null && !(Array.isArray(val) && !val.length)) F2.push([t(k), String(val)]); };
  add('f_date', dateText(r) + (r.time ? ' ' + r.time : '') + (r.tnote ? ` (${r.tnote})` : ''));
  add('f_dur', r.dur != null ? `${r.dur} ${t(r.durU || 'u_m')}` : '');
  add('f_place', [r.place, r.cty, r.country].filter(Boolean).join(', '));
  add('f_env', r.placeMore); add('f_envt', t(r.env));
  add('f_lat', r.lat != null && r.lon != null ? `${v.lat}, ${v.lon}${v.coordPrecision ? ' (' + v.coordPrecision + ')' : ''}${r.acc ? ' ±' + r.acc + ' m' : ''}` : '');
  add('f_otype', t(r.otype)); add('f_cat', `${t(r.cat)} ×${r.cnt}`); add('f_col', t(r.col)); add('f_bri', t(r.bri)); add('f_size', t(r.size)); add('f_snd', t(r.snd));
  add('f_mot', (r.mot || []).map(t).join(', '));
  if (r.azs != null || r.aze != null) add('f_azs', `${r.azs ?? '?'}° → ${r.aze ?? '?'}°`);
  if (r.els != null || r.ele != null) add('f_els', `${r.els ?? '?'}° → ${r.ele ?? '?'}°`);
  add('f_wea', t(r.wea));
  if (a) add('f_sky', [a.sky ? t(a.sky) : '', a.sunAlt != null ? t('x_sun', a.sunAlt) : '', t('x_moon', a.moonIllum)].filter(Boolean).join(' · '));
  add('f_act', r.act); add('f_pos', r.pos); add('f_uniq', t(r.uniq || 'sn3')); add('f_opin', r.opin); add('f_eff', r.eff); add('f_repto', r.repto); add('f_more', r.more);
  add('f_lname', [r.lname, r.fname].filter(Boolean).join(' ') + (r.alias ? ` („${r.alias}”)` : ''));
  if (r.anon) add('f_anon', '✔');
  add('f_mail', r.mail); add('f_tel', r.tel); add('f_addr', r.addr); add('f_age', r.age); add('f_job', r.job); add('f_edu', r.edu);
  add('f_wc', r.wc); add('f_others', r.others); add('f_others_d', r.othersD);
  add('f_mm', (r.mm || []).map(t).join(', ')); add('s_exp', (r.exp || []).map(t).join(', ')); add('f_notes', r.notes);
  if (r.cons) add('f_cons', '✔');
  return F2.map(([k, val]) => [k.replace(/^\d+\s*·\s*/, ''), val]);
}
function summary(r) {
  const L = [`${t('r_title')} – ${codeOf(r)}`, ''];
  fields(r).forEach(([k, val]) => L.push(`${k}: ${val}`));
  L.push('', `${t('f_desc')}:`, r.desc); if (r.desc2) L.push('', `${t('f_desc2')}:`, r.desc2);
  return L.join('\n');
}
function htmlReport(r) {
  const code = codeOf(r);
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t('r_title'))} ${esc(code)}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;color:#111}h1{font-size:1.4rem;margin:0}small{color:#555}table{border-collapse:collapse;width:100%;margin:14px 0}th,td{border:1px solid #ccc;padding:6px 8px;text-align:left;vertical-align:top}th{width:34%;background:#f3f4f8}pre{white-space:pre-wrap;font:inherit}img{max-width:100%;margin:6px 0;border:1px solid #ccc}</style>
<h1>${esc(t('r_title'))}</h1><small>${esc(t('r_ref'))}: ${esc(code)} · ${esc(t('r_gen'))} ${VERSION}</small>
<table>${fields(r).map(([k, val]) => `<tr><th>${esc(k)}</th><td>${esc(val)}</td></tr>`).join('')}</table>
<h2>${esc(t('f_desc'))}</h2><pre>${esc(r.desc)}</pre>${r.desc2 ? '<h2>' + esc(t('f_desc2')) + '</h2><pre>' + esc(r.desc2) + '</pre>' : ''}
${(r.media || []).filter(m => m && typeof m.data === 'string' && IMG_RE.test(m.data)).length ? '<h2>' + esc(t('f_photos')) + '</h2>' + r.media.filter(m => m && typeof m.data === 'string' && IMG_RE.test(m.data)).map(m => `<img src="${m.data}" alt="${esc(m.name)}">`).join('') : ''}
</html>`;
}

/* ---------- format ASFAN (BAZA_DE_DATE): export și import CSV ---------- */
const ASFAN_COLS = ['Data', 'Ora observatiei', 'Durata observatiei', 'Localitatea', 'Judetul', 'Alte date legate de locul observației', 'Descrierea obiectului sau a fenomenului', 'Alti martori', 'Multimedia',
  'Nume martorului', 'Prenumele martorului', 'Telefonul martorului', 'Adresa de email', 'Cod Unic de Identificare', 'Activitatea desfășurată de observator', 'Conditiile meteo', 'Cui s-a raportat observația',
  'Unicitatea observației', 'Opinia martorului', 'Pozitia observatorului', 'Alte amanunte relevante', 'Efectele fenomenului', 'Varsta martorului', 'Ocupatia martorului', 'Domiciliul sau reședinta martorului',
  'Educatia martorului', 'Descrierile altor martori'];
const ASFAN_EXTRA = ['Anonimat', 'Pseudonim', 'Tara', 'Tipul observatiei', 'Forma', 'Culoare', 'Latitudine', 'Longitudine', 'Azimut start', 'Inaltime start', 'Azimut sfarsit', 'Inaltime sfarsit', 'Nr martori', 'Explicatii excluse', 'Descrieri ulterioare', 'Ora aproximativa', 'ID VEGHE'];
const RO = k => (I18N.ro[k] || k);
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const REV = keys => Object.fromEntries(keys.map(k => [norm(RO(k)), k]));
const MAPS = { wea: REV(['w_clear', 'w_part', 'w_over', 'w_fog', 'w_rain']), otype: REV(['ot_air', 'ot_gnd', 'ot_close', 'ot_oth']), cat: REV(['o_point', 'o_disc', 'o_tri', 'o_cig', 'o_sph', 'o_fire', 'o_form', 'o_oth']),
  col: REV(['c_white', 'c_red', 'c_orange', 'c_yellow', 'c_green', 'c_blue', 'c_multi', 'c_other']), uniq: REV(['un_first', 'un_before', 'un_often', 'sn3']), exp: REV(['ex_air', 'ex_star', 'ex_sat', 'ex_dro', 'ex_bal', 'ex_met', 'ex_ref', 'ex_none']) };
function asfanDate(r) { const d = r.date || ''; return r.dprec === 'dp_y' ? d.slice(0, 4) + '.00.00' : r.dprec === 'dp_m' ? d.slice(0, 4) + '.' + d.slice(5, 7) + '.00' : d; }
function asfanRow(r) {
  const v = exportView(r, false), mm = (r.mm || []).slice(); if ((r.media || []).length && !mm.includes('mm_photo')) mm.unshift('mm_photo');
  return [asfanDate(r), r.time || r.tnote || '', r.dur != null ? `${r.dur} ${RO(r.durU || 'u_m')}` : '', r.place, r.cty, r.placeMore, r.desc, r.others, mm.map(RO).join(', '), r.lname, r.fname, r.tel, r.mail, codeOf(r),
    r.act, RO(r.wea), r.repto, r.uniq ? RO(r.uniq) : '', r.opin, r.pos, r.more, r.eff, r.age ?? '', r.job, r.addr, r.edu, r.othersD,
    r.anon ? 'DA' : 'NU', r.alias, r.country, RO(r.otype), RO(r.cat), RO(r.col), v.lat ?? '', v.lon ?? '', r.azs ?? '', r.els ?? '', r.aze ?? '', r.ele ?? '', r.wc, (r.exp || []).map(RO).join('|'), r.desc2, r.tnote, r.id];
}
function csvCell(v) {
  if (v == null) return '';
  let s = String(v);
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s) && isNaN(+s) && !/^\+[\d\s().-]+$/.test(s)) s = "'" + s;      // protecție împotriva injecției de formule în Excel
  s = s.replace(/"/g, '""'); return /[",\r\n]/.test(s) ? `"${s}"` : s;
}
function asfanCsv(list) { return '﻿' + [ASFAN_COLS.concat(ASFAN_EXTRA)].concat(list.map(asfanRow)).map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n'; }
function parseCSV(text) {
  text = text.replace(/^﻿/, '');
  const first = text.split(/\r?\n/, 1)[0], sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => c !== ''));
}
function parseDateStr(s) {                           // → {date:'YYYY-MM-DD', dprec} | null
  s = String(s ?? '').trim(); let m;
  const ok = (y, mo, d) => y >= 1800 && y <= 2200 && mo >= 0 && mo <= 12 && d >= 0 && d <= 31;
  const P = n => String(n).padStart(2, '0');
  if ((m = s.match(/^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2}|[xX?]{1,2})/)) && ok(+m[1], +m[2], isNaN(+m[3]) ? 0 : +m[3])) { const [y, mo, d] = [+m[1], +m[2], isNaN(+m[3]) ? 0 : +m[3]]; return mo === 0 ? { date: `${y}-01-01`, dprec: 'dp_y' } : d === 0 ? { date: `${y}-${P(mo)}-01`, dprec: 'dp_m' } : { date: `${y}-${P(mo)}-${P(d)}`, dprec: 'dp_d' }; }
  if ((m = s.match(/^(\d{1,2})[.\-\/](\d{1,2})[.\-\/](\d{4})/)) && ok(+m[3], +m[2], +m[1]) && +m[2] > 0 && +m[1] > 0) return { date: `${m[3]}-${P(m[2])}-${P(m[1])}`, dprec: 'dp_d' };
  if ((m = s.match(/^(\d{4})[.\-\/](\d{1,2})$/)) && ok(+m[1], +m[2], 1) && +m[2] > 0) return { date: `${m[1]}-${P(m[2])}-01`, dprec: 'dp_m' };
  if ((m = s.match(/^(\d{4})$/)) && ok(+m[1], 1, 1)) return { date: `${m[1]}-01-01`, dprec: 'dp_y' };
  if ((m = s.match(/^(\d{4})(?!\d)/)) && ok(+m[1], 1, 1)) return { date: `${m[1]}-01-01`, dprec: 'dp_y', raw: s };   // ex. interval de ani: păstrăm anul de început + textul original
  return null;
}
function parseTimeStr(s) {                           // → {time, tnote}
  s = String(s ?? '').trim(); let m;
  if (!s || s[0] === '#') return { time: '', tnote: '' };
  if ((m = s.match(/^(\d{1,2})[:.](\d{2})$/)) && +m[1] < 24 && +m[2] < 60) return (+m[1] === 0 && +m[2] === 0) ? { time: '', tnote: '' } : { time: `${String(m[1]).padStart(2, '0')}:${m[2]}`, tnote: '' };
  if ((m = s.match(/^(\d{1,2})$/)) && +m[1] < 24) return { time: `${String(m[1]).padStart(2, '0')}:00`, tnote: '' };
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) { const mm = s.match(/(\d{2}):(\d{2})(?::\d{2})?$/); return mm && !(mm[1] === '00' && mm[2] === '00') ? { time: `${mm[1]}:${mm[2]}`, tnote: '' } : { time: '', tnote: '' }; }
  return { time: '', tnote: s };
}
function parseDurStr(s) {                            // → {dur, durU, rest}
  s = String(s ?? '').trim(); if (!s) return {};
  const n0 = norm(s);
  if (/\bo\s+or[ae]\b/.test(n0) || /\bjumatate\s+de\s+or[ae]\b/.test(n0)) return { dur: /jumatate/.test(n0) ? 30 : 1, durU: /jumatate/.test(n0) ? 'u_m' : 'u_h' };
  const m = n0.match(/(\d+(?:[.,]\d+)?)/); if (!m) return { rest: s };
  const tail = n0.slice(m.index + m[0].length), unit = /^\s*(?:de\s+)?(?:sec|s\b)/.test(tail) ? 'u_s' : /^\s*(?:de\s+)?(?:or[ae]?\b|h\b)/.test(tail) ? 'u_h' : 'u_m';
  return { dur: +m[1].replace(',', '.'), durU: unit, rest: /^\s*\d+(?:[.,]\d+)?\s*(?:de\s+)?[a-z.]*\s*$/.test(n0) ? '' : s };
}
function rowToReport(H, row) {
  const g = Object.create(null); H.forEach((h, i) => { const k = norm(h); if (k && row[i] != null && String(row[i]).trim() !== '') g[k] = String(row[i]).trim().replace(/^'(?=[=+\-@])/, ''); });
  const r = blank(); r.createdAt = new Date().toISOString(); r.country = ''; r.uniq = 'sn3'; r.dprec = 'dp_d'; r.date = ''; r.time = ''; r.otype = 'ot_oth'; r.cat = 'o_oth'; r.col = 'c_other'; r.env = 'e_city';
  const notes = [], note = (l, v) => { if (v) notes.push(`${l}: ${v}`); };
  const pick = (key, map, label) => { const v = g[key]; if (!v) return null; const hit = map[norm(v)]; if (!hit) note(label, v); return hit || null; };
  const d = parseDateStr(g['data']); if (d) { r.date = d.date; r.dprec = d.dprec; if (d.raw) note('Data originală', d.raw); } else note('Data', g['data']);
  const ti = parseTimeStr(g['ora observatiei'] ?? g['ora']); r.time = ti.time; r.tnote = g['ora aproximativa'] || ti.tnote;
  const du = parseDurStr(g['durata observatiei']); if (du.dur != null) { r.dur = du.dur; r.durU = du.durU; } note('Durata', du.rest);
  r.place = g['localitatea'] || ''; r.cty = g['judetul'] || ''; r.country = g['tara'] || (r.cty || r.place ? 'România' : ''); r.placeMore = g['alte date legate de locul observatiei'] || '';
  r.desc = g['descrierea obiectului sau a fenomenului'] || ''; r.others = g['alti martori'] || '';
  const mmv = norm(g['multimedia'] || ''); r.mm = [/foto|poz/.test(mmv) && 'mm_photo', /video|film/.test(mmv) && 'mm_video', /audio|mp3/.test(mmv) && 'mm_audio', /desen/.test(mmv) && 'mm_draw'].filter(Boolean);
  if (mmv && !r.mm.length) note('Multimedia', g['multimedia']);
  r.lname = g['nume martorului'] || ''; r.fname = g['prenumele martorului'] || ''; r.tel = g['telefonul martorului'] || ''; r.mail = g['adresa de email'] || ''; r.code = g['cod unic de identificare'] || '';
  r.act = g['activitatea desfasurata de observator'] || ''; r.repto = g['cui s-a raportat observatia'] || '';
  r.wea = pick('conditiile meteo', MAPS.wea, 'Condiții meteo') || 'w_clear';
  const u = g['unicitatea observatiei']; r.uniq = u ? (MAPS.uniq[norm(u)] || (/prima/.test(norm(u)) ? 'un_first' : (note('Unicitate', u), 'sn3'))) : 'sn3';
  r.opin = g['opinia martorului'] || ''; r.pos = g['pozitia observatorului'] || ''; r.more = g['alte amanunte relevante'] || ''; r.eff = g['efectele fenomenului'] || '';
  r.age = num(g['varsta martorului']); if (g['varsta martorului'] && r.age == null) note('Vârsta', g['varsta martorului']);
  r.job = g['ocupatia martorului'] || ''; r.addr = g['domiciliul sau resedinta martorului'] || ''; r.edu = g['educatia martorului'] || ''; r.othersD = g['descrierile altor martori'] || '';
  r.anon = /^(da|true|1|yes)$/i.test(g['anonimat'] || ''); r.alias = g['pseudonim'] || '';
  const ot = g['tipul observatiei']; if (ot) r.otype = MAPS.otype[norm(ot)] || (/aer/.test(norm(ot)) ? 'ot_air' : /sol/.test(norm(ot)) ? 'ot_gnd' : /rapir|contact|apropi/.test(norm(ot)) ? 'ot_close' : 'ot_oth');
  r.cat = pick('forma', MAPS.cat, 'Forma') || 'o_oth'; r.col = pick('culoare', MAPS.col, 'Culoare') || 'c_other';
  r.lat = num(g['latitudine']); r.lon = num(g['longitudine']); r.azs = num(g['azimut start']); r.els = num(g['inaltime start']); r.aze = num(g['azimut sfarsit']); r.ele = num(g['inaltime sfarsit']);
  r.wc = num(g['nr martori']) || 1; r.exp = (g['explicatii excluse'] || '').split('|').map(x => MAPS.exp[norm(x)]).filter(Boolean); r.desc2 = g['descrieri ulterioare'] || '';
  if (notes.length) r.more = [r.more, ...notes].filter(Boolean).join('\n');
  r.imported = true; r.shared = true; r.updatedAt = new Date().toISOString();
  if (/^[\w.-]{1,64}$/.test(g['id veghe'] || '')) r.id = g['id veghe'];
  csvRows.add(r);
  return r;
}
function importCsvText(text) {
  const rows = parseCSV(text); if (rows.length < 2) return [];
  const H = rows[0]; return rows.slice(1, 5001).map(row => rowToReport(H, row)).filter(r => r.date || r.desc || r.place);
}

/* ---------- livrare: partajare nativă / descărcare ---------- */
const dataUrlToBlob = u => { const [h, b] = u.split(','); const mime = h.match(/:(.*?);/)[1]; const bin = atob(b); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: mime }); };
const blobToB64 = b => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(b); });
async function deliver(files, title) {                       // files: [{name, blob}]
  const P = NATIVE ? window.Capacitor.Plugins : null;
  if (P && P.Filesystem && P.Share) {
    const uris = [];
    for (const f of files) { const w = await P.Filesystem.writeFile({ path: 'veghe/' + f.name, data: await blobToB64(f.blob), directory: 'CACHE', recursive: true }); uris.push(w.uri); }
    await P.Share.share({ title, dialogTitle: title, files: uris });
    return true;
  }
  const fl = files.map(f => new File([f.blob], f.name, { type: f.blob.type }));
  if (navigator.canShare && navigator.canShare({ files: fl })) { try { await navigator.share({ files: fl, title }); return true; } catch (e) { if (e && e.name === 'AbortError') return false; } }
  for (const f of files) { const a = document.createElement('a'); a.href = URL.createObjectURL(f.blob); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
}
function bundle(r) {
  const code = safeName(codeOf(r)), files = [
    { name: `${code}.html`, blob: toBlob(htmlReport(r), 'text/html') },
    { name: `${code}.json`, blob: toBlob(JSON.stringify(exportView(r, true), null, 1), 'application/json') }
  ];
  (r.media || []).filter(m => m && typeof m.data === 'string' && IMG_RE.test(m.data)).forEach((m, i) => files.push({ name: `${code}-foto${i + 1}.jpg`, blob: dataUrlToBlob(m.data) }));
  return files;
}
async function markShared(r) { r.shared = true; await DB.put(r); renderList(); }
async function doShare(r) { if (await deliver(bundle(r), `${t('r_title')} ${codeOf(r)}`) !== false) await markShared(r); }
function mailtoUrl(r, to) {
  const enc = encodeURIComponent; let body = summary(r);
  if (enc(body).length > 1800) {                              // limită practică mailto; tăiere pe puncte de cod (fără surogate rupte)
    const cp = Array.from(body); let lo = 0, hi = cp.length;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (enc(cp.slice(0, mid).join('') + '\n…').length <= 1800) lo = mid; else hi = mid - 1; }
    body = cp.slice(0, lo).join('') + '\n…';
  }
  return `mailto:${enc(to)}?subject=${enc(t('r_title') + ' ' + codeOf(r))}&body=${enc(body)}`;
}
function doMail(r) {
  const to = LS.get('mail', CFG.email || '');
  if (!to) { alert(t('m_nomail')); return; }
  if (!validEmail(to)) { alert(t('m_mail_bad')); return; }
  location.href = mailtoUrl(r, to);
}
async function doPost(r) {
  const url = LS.get('url', CFG.endpoint || '');
  if (!url) { alert(t('m_nourl')); return; }
  if (!validUrl(url)) { alert(t('m_url_bad')); return; }
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 30000);
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(exportView(r, true)), credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', cache: 'no-store', signal: ac.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    await markShared(r); alert(t('m_posted'));
  } catch (e) { alert(t('m_post_err', e.message || e)); } finally { clearTimeout(tm); }
}

/* ---------- listă ---------- */
async function renderList() {
  const box = $('#list'); if (!box) return;
  let all; try { all = await DB.all(); } catch (e) { box.innerHTML = ''; const p = document.createElement('p'); p.className = 'hint'; p.textContent = String(e.message || e); box.appendChild(p); return; }
  box.innerHTML = '';
  if (!all.length) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = t('l_empty'); box.appendChild(p); return; }
  all.forEach(r => {
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<h2>${esc(codeOf(r))} · ${esc(dateText(r))} ${esc(r.time || '')} · ${esc(t(r.cat))}<span class="tag">${esc(t(r.shared ? 'l_shared' : 'l_draft'))}</span></h2><p>${esc(r.place || '')}${r.place ? ' · ' : ''}${esc((r.desc || '').slice(0, 110))}</p><div class="acts"></div>`;
    const acts = $('.acts', d);
    const add = (label, fn, cls) => { const b = document.createElement('button'); b.textContent = label; if (cls) b.className = cls; b.onclick = fn; acts.appendChild(b); };
    add(t('a_share'), () => doShare(r).catch(e => { const m = String((e && (e.message || e.name)) || e); if (!/cancel|abort/i.test(m)) alert(m); }));
    add(t('a_mail'), () => doMail(r));
    if (LS.get('url', CFG.endpoint || '')) add(t('a_post'), () => doPost(r));
    add(t('a_html'), () => deliver([{ name: safeName(codeOf(r)) + '.html', blob: toBlob(htmlReport(r), 'text/html') }], codeOf(r)));
    add(t('a_json'), () => deliver([{ name: safeName(codeOf(r)) + '.json', blob: toBlob(JSON.stringify(exportView(r, true), null, 1), 'application/json') }], codeOf(r)));
    add(t('a_edit'), () => { if (dirty && !confirm(t('m_discard'))) return; cur = r; fillForm(r); clearDraft(); go('new'); window.scrollTo(0, 0); });
    add(t('a_del'), async () => { if (confirm(t('m_del_q'))) { await DB.del(r.id); renderList(); } }, 'danger');
    box.appendChild(d);
  });
}

/* ---------- navigare ---------- */
function go(tab) {
  if (tab !== 'new' && aimOn) stopAim();
  $$('.tab').forEach(sec => sec.classList.toggle('on', sec.id === 'tab-' + tab));
  $$('#nav button').forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (tab === 'list') renderList();
}

/* ---------- ciornă, raport nou, ștergere ---------- */
let dirty = false, draftTimer = null;
function saveDraft() { clearTimeout(draftTimer); draftTimer = setTimeout(() => { try { const r = readForm(); r.media = []; LS.set('draft', r); DB.setDraftMedia(media).catch(() => {}); } catch { /* ignoră */ } }, 500); }
function clearDraft() { clearTimeout(draftTimer); try { localStorage.removeItem('veghe.draft'); } catch { /* ignoră */ } DB.setDraftMedia([]).catch(() => {}); dirty = false; }
function startNew() { cur = blank(); fillForm(cur); clearDraft(); window.scrollTo(0, 0); }
async function wipeAll() {
  try {
    if (DB._db) DB._db.close();
    await new Promise(res => { const q = indexedDB.deleteDatabase('veghe'); q.onsuccess = q.onerror = q.onblocked = () => res(); });
    Object.keys(localStorage).filter(k => k.startsWith('veghe.')).forEach(k => localStorage.removeItem(k));
    if (window.caches) for (const k of await caches.keys()) await caches.delete(k);
    if (navigator.serviceWorker) for (const g of await navigator.serviceWorker.getRegistrations()) await g.unregister();
  } catch { /* ignoră */ }
  location.reload();
}

/* ---------- init ---------- */
async function init() {
  const sels = [$('#lang'), $('#lang-top')];   // meniul de limbă din antet și cel din Setări rămân sincronizate
  sels.forEach(sel => {
    Object.entries(LANG_NAMES).forEach(([k, v]) => { const o = document.createElement('option'); o.value = k; o.textContent = v; sel.appendChild(o); });
    sel.value = lang;
    sel.onchange = () => { if (!hasLang(sel.value)) return; lang = sel.value; LS.set('lang', lang); sels.forEach(x => { x.value = lang; }); applyLang(); };
  });
  const mailIn = $('#set-mail'), urlIn = $('#set-url');
  mailIn.value = LS.get('mail', CFG.email || ''); urlIn.value = LS.get('url', CFG.endpoint || '');
  mailIn.onchange = e => { const v = e.target.value.trim(); if (v && !validEmail(v)) { alert(t('m_mail_bad')); e.target.value = LS.get('mail', CFG.email || ''); return; } LS.set('mail', v); };
  urlIn.onchange = e => { const v = e.target.value.trim(); if (v && !validUrl(v)) { alert(t('m_url_bad')); e.target.value = LS.get('url', CFG.endpoint || ''); return; } LS.set('url', v); renderList(); };
  $('#set-prec').onchange = e => LS.set('prec', e.target.value);
  $('#ver').textContent = 'v' + VERSION + (NATIVE ? ' · app' : ' · web');
  $('#site').href = CFG.site || 'https://site.asfan.online';
  applyLang();
  $('#set-prec').value = LS.get('prec', 'st_p0');
  $$('#f input[type=text],#f input[type=email],#f input[type=tel]').forEach(i => { i.maxLength = 300; });
  $$('#f textarea').forEach(i => { i.maxLength = MAXLEN; });
  $('#counties').innerHTML = COUNTIES.map(c => `<option value="${c}">`).join('');

  $$('#nav button').forEach(b => { b.onclick = () => go(b.dataset.tab); });
  go('new');
  const d = LS.get('draft', null);
  if (d && typeof d === 'object') { try { cur = sanitizeReport(d); fillForm(cur); dirty = true; try { media = await DB.getDraftMedia(); renderThumbs(); } catch { /* fără poze */ } msg(t('m_draft')); } catch { cur = blank(); fillForm(cur); } } else { cur = blank(); fillForm(cur); }

  const f = F();
  f.addEventListener('input', () => { dirty = true; saveDraft(); }); f.addEventListener('change', () => { dirty = true; saveDraft(); });
  ['date', 'time', 'lat', 'lon', 'dprec'].forEach(n => f.elements[n].addEventListener('input', updateAstro));
  ['lat', 'lon'].forEach(n => f.elements[n].addEventListener('input', () => { cur.acc = null; }));   // precizia GPS nu mai e valabilă după editare manuală
  $('#b-newrep').onclick = () => { if (dirty && !confirm(t('m_discard'))) return; startNew(); };
  $('#b-now').onclick = () => { f.elements.date.value = today(); f.elements.time.value = nowTime(); dirty = true; updateAstro(); saveDraft(); };
  $('#b-gps').onclick = getGPS;
  $('#b-aim').onclick = toggleAim; $('#b-caps').onclick = () => capture('s'); $('#b-cape').onclick = () => capture('e');
  document.addEventListener('visibilitychange', () => { if (document.hidden && aimOn) stopAim(); });
  $('#ph').onchange = async e => {
    let bad = 0;
    for (const file of e.target.files) {
      if (media.length >= MAXPH) { msg(t('m_photos_max', MAXPH), true); break; }
      if (file.size > 30 * 1048576) { msg(t('m_big', 30), true); continue; }
      try { media.push(await resizeImage(file)); dirty = true; } catch { bad++; }
    }
    if (bad) msg(t('m_img_err'), true);
    e.target.value = ''; renderThumbs(); dirty = true; saveDraft();
  };
  f.onsubmit = async e => {
    e.preventDefault();
    const r = readForm();
    if (!r.date || !r.desc) { msg(t('m_need'), true); return; }
    if (!validateReport(r)) { msg(t('m_bad'), true); return; }
    try {
      if (!r.code && (!r.seq || r.seqDate !== r.date)) { r.seq = nextSeq(await DB.all(), r); r.seqDate = r.date; }
      await DB.put(r); cur = r; clearDraft(); msg(t('m_saved')); renderList();
    } catch (err) { msg(String((err && err.message) || err), true); }
  };
  $('#b-asfan').onclick = async () => deliver([{ name: 'veghe-asfan-' + today() + '.csv', blob: toBlob('\ufeff' + asfanCsv(await DB.all()), 'text/csv;charset=utf-8') }], 'VEGHE – ASFAN CSV');
  $('#imp').onchange = async e => {
    let n = 0;
    for (const file of e.target.files) {
      try {
        if (file.size > MAXFILE_MB * 1048576) { alert(t('m_big', MAXFILE_MB)); continue; }
        const txt = await readText(file); let list;
        if (/\.csv$/i.test(file.name) || !/^\s*[\[{]/.test(txt)) list = importCsvText(txt);
        else { const j = JSON.parse(txt); list = (Array.isArray(j) ? j : [j]).filter(o => o && typeof o === 'object').slice(0, 5000); }
        n += await storeImported(list, k => confirm(t('m_upd_q', k)));
      } catch { /* fișier ilizibil */ }
    }
    e.target.value = ''; alert(t('m_imported', n)); renderList();
  };
  $('#b-wipe').onclick = () => { if (confirm(t('m_wipe_q'))) wipeAll(); };
  if (NATIVE && window.Capacitor.Plugins.Filesystem) window.Capacitor.Plugins.Filesystem.rmdir({ path: 'veghe', directory: 'CACHE', recursive: true }).catch(() => {});   // fișierele temporare de partajare (conțin date personale)
  if ('serviceWorker' in navigator && !NATIVE && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (/[?&]veghe-test\b/.test(location.search) && !NATIVE)       // doar pentru testele automate
    window.__veghe = { astro, exportView, summary, htmlReport, asfanCsv, importCsvText, parseCSV, parseDateStr, parseTimeStr, parseDurStr, readForm, DB, ASFAN_COLS, ASFAN_EXTRA, codeOf, sanitizeReport, validateReport, validEmail, validUrl, bundle, storeImported, safeName, mailtoUrl, readText, t };
}
init();
})();
