// Keeps a copy of the game on the device. The service worker does the storing; this only asks for every file once.
const live = 'serviceWorker' in navigator && location.protocol === 'https:' || new URLSearchParams(location.search).has('sw');
let list = null; const files = () => list ||= fetch('files.json').then(r => r.ok ? r.json() : null).catch(() => null);
if (live) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
if (live && document.readyState === 'complete') navigator.serviceWorker.register('sw.js').catch(() => {});
export const offline = {
  size: async () => live && navigator.serviceWorker.controller ? Math.round((await files())?.bytes / 1e6) || 0 : 0,
  async done() { const f = await files(); if (!f) return false; for (const u of f.files) if (!await caches.match(u)) return false; return true; },
  async fetchAll(progress) {
    const f = await files(); if (!f) return false; const todo = [...f.files]; let n = 0, ok = true;
    await Promise.all([1, 2, 3, 4].map(async () => { while (todo.length) { const u = todo.shift(); try { const r = await fetch(u); if (!r.ok) ok = false; await r.arrayBuffer(); } catch { ok = false; } progress(++n / f.files.length); } }));
    try { await navigator.storage?.persist?.(); } catch { /* optional */ } return ok && await offline.done();
  }
};
