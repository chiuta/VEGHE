/* VEGHE service worker: rețea întâi (cu limită de timp), cache ca rezervă offline. Astfel actualizările ajung imediat, iar aplicația rămâne utilizabilă fără semnal. */
const V = 'veghe-v4';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'i18n.js', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  const net = new Promise((res, rej) => { const tm = setTimeout(() => rej(new Error('timeout')), 4000); fetch(req).then(r => { clearTimeout(tm); res(r); }, err => { clearTimeout(tm); rej(err); }); });
  e.respondWith(net.then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); } return r; })
    .catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
