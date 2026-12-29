// Garde la page sur le téléphone pour l'ouvrir sans internet
const CACHE = 'synergia-v1';
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', LIB])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.url === LIB) {
    e.respondWith(caches.match(LIB).then(r => r || fetch(req)));
  } else if (req.mode === 'navigate') {
    // réseau d'abord (pour les mises à jour), copie locale si le réseau échoue
    const reseau = fetch(req).then(r => {
      if (r.ok) { const copie = r.clone(); caches.open(CACHE).then(c => c.put('./', copie)); }
      return r;
    });
    const copie = () => caches.match('./');
    const lent = new Promise(res => setTimeout(res, 4000)).then(copie);
    e.respondWith(Promise.race([reseau, lent.then(r => r || reseau)]).catch(copie));
  }
});
