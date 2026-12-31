// Confeitaria dos Bichos: funciona sem internet depois da primeira visita.
// Código: tenta a rede e guarda; sem rede, usa o guardado. Imagens: usa o guardado e só busca o que falta.
const VERSAO = 'confeitaria-v8';
const BASE = ['./', 'index.html', 'css/estilo.css', 'js/jogo.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const guarda = res => { if (res && res.ok) { const copia = res.clone(); caches.open(VERSAO).then(c => c.put(r, copia)).catch(() => {}); } return res; };
  if (/\.png$/.test(new URL(r.url).pathname)) e.respondWith(caches.match(r).then(v => v || fetch(r).then(guarda)));
  else e.respondWith(fetch(r).then(guarda).catch(() => caches.match(r, { ignoreSearch: true }).then(v => v || caches.match('index.html'))));
});
