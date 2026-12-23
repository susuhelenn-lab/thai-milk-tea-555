// Code: newest from the network, the stored copy when there is none. Pictures, people and sound: stored copy first.
// __MEDIA__ and __CODE__ are filled in when the game is published, so a changed file is always fetched again.
const MEDIA = 'tea-real-media-6695c984ec', CODE = 'tea-real-code-ade6dc5824', FONT = 'tea-real-font', here = new URL('./', self.location).href;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('tea-real-') && ![MEDIA, CODE, FONT].includes(k)) await caches.delete(k); await self.clients.claim(); })()));
const keep = async (name, key, res) => { if (res.ok && res.status === 200) { const c = await caches.open(name); await c.put(key, res.clone()).catch(() => {}); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (!font && !u.href.startsWith(here)) return;
  const key = font ? u.href : u.origin + u.pathname.replace(/\/index\.html$/, '/');
  if (font || /^(audio|people|img)\/.+\.(mp3|webp|bin|jpg|png)$/.test(u.href.slice(here.length).split('?')[0])) { const name = font ? FONT : MEDIA; e.respondWith(caches.open(name).then(c => c.match(key)).then(m => m || fetch(r).then(x => keep(name, key, x)))); return; }
  e.respondWith((async () => {
    const stored = await (await caches.open(CODE)).match(key), net = fetch(r).then(x => keep(CODE, key, x));
    if (!stored) return net; net.catch(() => {});
    return Promise.race([net.catch(() => stored), new Promise(ok => setTimeout(ok, 4000, stored))]);
  })());
});
