// Only same-origin GET requests inside this app's scope are handled. No API calls or credentials are cached.
const V = 'saa-__BUILD__', scope = self.registration.scope
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V)
  const add = u => c.add(u).catch(() => {}) // one failed file must never block installation
  await Promise.all(['', 'offline.html', 'manifest.webmanifest', 'icons/icon-192.png', 'favicon.ico'].map(p => add(scope + p)))
  try { const html = await (await fetch(scope, { cache: 'reload' })).text()
    await Promise.all([...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map(m => add(new URL(m[1], scope).href))) } catch (_) {}
  self.skipWaiting()
})()))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('saa-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const r = e.request
  if (r.method !== 'GET' || !r.url.startsWith(scope)) return
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(scope, cp)) } return res })
      .catch(() => caches.match(scope).then(p => p || caches.match(scope + 'offline.html'))))
    return
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)) } return res })))
})
