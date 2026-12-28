// Abre sem internet. Com internet, busca sempre a versão mais nova.
const NOME = 'jogos-pra-zerar-v1';
const ARQ = ['./', 'manifest.webmanifest', 'figtree.woff2', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  // apaga só caches antigos deste app: os outros apps dividem o mesmo endereço
  .then(ks => Promise.all(ks.filter(k => k.startsWith('jogos-pra-zerar-') && k !== NOME).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const chave = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(NOME).then(async c => {
    try {
      const r = await fetch(e.request, { signal: AbortSignal.timeout(5000) });
      if (r.ok) e.waitUntil(c.put(chave, r.clone()));
      return r;
    } catch (err) {
      return (await c.match(chave)) || Response.error();
    }
  }));
});
