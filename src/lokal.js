// Lokale Datenbank (IndexedDB) mit derselben Schnittstelle, die die Oberfläche erwartet. Nichts verlässt das Gerät.
{
const M = new Map(), hoerer = new Set(), P = 'data/users/ich/';
const offen = new Promise((ok, no) => {
  const r = indexedDB.open('trainingscoach', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('docs');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const bereit = offen.then(d => new Promise((ok, no) => {
  const r = d.transaction('docs').objectStore('docs').openCursor();
  r.onsuccess = () => { const c = r.result; if (c) { M.set(c.key, c.value); c.continue(); } else ok(); };
  r.onerror = () => no(r.error);
}));
const tx = async f => { await bereit; const d = await offen; return new Promise((ok, no) => {
  const t = d.transaction('docs', 'readwrite'); f(t.objectStore('docs'));
  t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); }); };
const melde = k => { for (const h of hoerer) if (h.passt(k)) h.ruf(); };
const snap = k => { const v = M.get(k); return { id: k.split('/').pop(), exists: M.has(k), data: () => v, metadata: { fromCache: false } }; };
const hoere = (passt, mk, cb, err) => { const h = { passt, ruf: () => cb(mk()) }; hoerer.add(h); bereit.then(h.ruf, err); return () => hoerer.delete(h); };
const sammlung = (c, feld, ab, max) => ({
  orderBy: (f, r) => sammlung(c, f, r === 'desc', max), limit: n => sammlung(c, feld, ab, n),
  onSnapshot: (cb, err) => hoere(k => k.startsWith(c + '/'), () => {
    let l = [...M.keys()].filter(k => k.startsWith(c + '/'));
    if (feld) l.sort((a, b) => { const x = M.get(a)[feld], y = M.get(b)[feld]; return (x < y ? -1 : x > y ? 1 : 0) * (ab ? -1 : 1); });
    return { docs: (max ? l.slice(0, max) : l).map(snap), metadata: { fromCache: false } }; }, cb, err) });
const db = { collection: c => sammlung(c), doc: k => ({
  set: async v => { await tx(s => s.put(v, k)); M.set(k, v); melde(k); },
  delete: async () => { await tx(s => s.delete(k)); M.delete(k); melde(k); },
  onSnapshot: (cb, err) => hoere(x => x === k, () => snap(k), cb, err) }) };
window.claude = { use: async n => n === 'db' ? db : n === 'user' ? { id: async () => 'ich' } : null };
window.Lokal = {
  alles: async () => { await bereit; return Object.fromEntries([...M].map(([k, v]) => [k.slice(P.length), v])); },
  // Ersetzt den ganzen Bestand in einem Schritt
  ersetze: async o => { const e = Object.entries(o).map(([k, v]) => [P + k, v]);
    await tx(s => { s.clear(); for (const [k, v] of e) s.put(v, k); }); M.clear(); for (const [k, v] of e) M.set(k, v); } };
navigator.storage?.persist?.().catch(() => {});
}
