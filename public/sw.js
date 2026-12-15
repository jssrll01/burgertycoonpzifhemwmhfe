const V = 'bt-v2';
const CORE = ['/', '/index.html', '/manifest.webmanifest', '/favicon.svg', '/favicon-32.png', '/apple-touch-icon.png', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(CORE).catch(() => {});
    const seen = new Set();
    const walk = async (list) => {
      for (const u of list) {
        if (seen.has(u)) continue;
        seen.add(u);
        let text = '';
        try {
          const r = await fetch(u);
          if (!r.ok) continue;
          await c.put(u, r.clone());
          text = await r.text();
        } catch (err) { continue; }
        if (/\.js$/.test(u)) {
          const m = (text.match(/assets\/[\w.-]+\.(?:js|css)/g) || []).map((x) => '/' + x);
          await walk(m);
        }
      }
    };
    try {
      const r = await fetch('/index.html', { cache: 'no-cache' });
      const t = await r.text();
      await walk([...new Set(t.match(/\/assets\/[^"'\s)]+/g) || [])]);
    } catch (err) { /* offline install, runtime cache fills later */ }
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((r) => { const cp = r.clone(); caches.open(V).then((c) => c.put('/index.html', cp)); return r; })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r.ok) { const cp = r.clone(); caches.open(V).then((c) => c.put(req, cp)); }
      return r;
    }))
  );
});
