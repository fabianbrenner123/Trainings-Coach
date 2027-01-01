// Speichert die App-Dateien auf dem Gerät, damit sie ohne Internet startet. Deine Einträge liegen getrennt davon in der Datenbank.
const KERN = 'tc-kern-{{KERN}}', PROD = 'tc-produkte-{{PROD}}', DATEIEN = {{DATEIEN}};
self.addEventListener('install', e => e.waitUntil(caches.open(KERN).then(c => c.addAll(DATEIEN.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('tc-') && k !== KERN && k !== PROD).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), basis = new URL('./', self.location).href;
  if (e.request.method !== 'GET' || !u.href.startsWith(basis)) return;
  const pfad = u.href.slice(basis.length).split(/[?#]/)[0] || 'index.html', prod = pfad.startsWith('produkte/');
  if (!prod && !DATEIEN.includes(pfad)) return;
  e.respondWith((async () => { const c = await caches.open(prod ? PROD : KERN), t = await c.match(basis + pfad); if (t) return t;
    const r = await fetch(e.request); if (r.ok) e.waitUntil(c.put(basis + pfad, r.clone()).catch(() => {})); return r; })());
});
