// The Deep: offline support. The game page is fetched from the network when online (so updates arrive) and from the cache when not;
// everything else (three.js, icons, music) is cached the first time it is used and served from the cache after that.
const CACHE = 'the-deep-07c726aa5c';
const CORE = ['./', 'index.html', 'three.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'favicon-32.png', 'favicon-64.png'];
const AUDIO = ["audio/abyss.mp3","audio/bells.mp3","audio/drift.mp3","audio/garden.mp3","audio/rising.mp3","audio/sonar.mp3","audio/tide.mp3"];
const DECKS = ["decks/dive-team.png","decks/merfolk-court.png","decks/ocean-liner.png","decks/polar-expedition.png","decks/sand-volleyball.png","decks/sunken-armada.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).then(() => self.skipWaiting()).then(() => Promise.all(AUDIO.concat(DECKS).map(u => c.add(u).catch(() => {})))))); });   // the page and scripts first, then the music (best effort)
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('the-deep-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('index.html', cp)); return res; }).catch(() => caches.match('index.html').then(m => m || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok && res.status === 200) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
});
