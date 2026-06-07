const CACHE_NAME = 'kanamaster-v5';
const urlsToCache = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/speech.js',
  './data/hiragana.json',
  './data/katakana.json',
  './data/kanji_n5.json',
  './data/kanji_n4.json',
  './data/kanji_n3.json',
  './data/kanji_n2.json',
  './data/kanji_n1.json',
  'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=Noto+Sans+JP:wght@400;700&display=swap'
];

self.addEventListener('install', event => {
  self.skipWaiting(); // Memaksa SW baru untuk langsung aktif
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        return fetch(event.request).catch(() => {
            // Opsional: kembalikan halaman offline khusus jika fetch gagal dan tidak ada di cache
            // return caches.match('./offline.html');
        });
      })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      return self.clients.claim(); // Memaksa SW untuk langsung mengontrol klien
    })
  );
});

