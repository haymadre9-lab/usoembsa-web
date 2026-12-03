// Service Worker USO emb
// Código (HTML/JS/CSS) -> network-first: al reabrir con datos SIEMPRE baja lo último.
// Imágenes/estáticos -> cache-first (rápido). Offline: todo tira de caché.
// Datos de Supabase: nunca se cachean, siempre a la red.
const CACHE = 'usoembsa-v19';
const SHELL = ['./','./index.html','./app.js','./icons.js','./config.js',
               './manifest.webmanifest','./icon-192.png','./icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))
  ).then(()=>self.clients.claim()));
});

self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

// network-first con tope de 3,5 s: si la red tarda o falla, sirve la caché.
function networkFirst(req){
  return new Promise(resolve => {
    let done = false;
    const fallback = async () => {
      if (done) return; done = true;
      resolve((await caches.match(req)) || caches.match('./index.html'));
    };
    const timer = setTimeout(fallback, 3500);
    fetch(req).then(resp => {
      if (done) return; done = true; clearTimeout(timer);
      if (resp && resp.ok) { const cl = resp.clone(); caches.open(CACHE).then(c=>c.put(req, cl)); }
      resolve(resp);
    }).catch(fallback);
  });
}

function cacheFirst(req){
  return caches.match(req).then(cached => cached || fetch(req).then(resp => {
    if (resp && resp.ok) { const cl = resp.clone(); caches.open(CACHE).then(c=>c.put(req, cl)); }
    return resp;
  }).catch(()=>cached));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = req.url;
  if (url.includes('supabase.co') || url.includes('/rest/v1') || url.includes('/functions/v1')) return;
  if (!url.startsWith(self.location.origin)) return;            // cross-origin: pasa de largo
  const path = new URL(url).pathname;
  const esCodigo = req.mode === 'navigate' || path.endsWith('/') || /\.(html|js|css|webmanifest)$/.test(path);
  e.respondWith(esCodigo ? networkFirst(req) : cacheFirst(req));
});
