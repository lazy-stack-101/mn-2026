/* Manzil Numa offline file. Online: always fetches the newest copy. Offline: uses the saved copy. */
var CACHE = 'mn-72fb610164', FONTS = 'mn-fonts-1';
var FILES = ["./", "index.html", "abjad-name.html", "compatibility.html", "best-date.html", "business-job.html", "asma-ul-husna.html", "quran-numbers.html", "nanha-chiragh.html", "waqt-nama.html", "icons/apple-touch-icon.png", "icons/favicon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "manifest.webmanifest"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== FONTS; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* v1.3: the saved copy opens instantly; a fresh copy is fetched quietly for next time. Fonts are saved too. */
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(FONTS).then(function (c) {
      return c.match(r).then(function (m) {
        return m || fetch(r).then(function (res) { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; });
      });
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(r, { ignoreSearch: true }).then(function (m) {
      var net = fetch(r).then(function (res) { if (res && res.ok) c.put(r, res.clone()); return res; });
      if (m) { e.waitUntil(net.catch(function () {})); return m; }
      return net.catch(function () { return c.match('index.html'); });
    });
  }));
});
