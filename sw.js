// Guarda la pantalla en la tele: videos y música se bajan una sola vez y sigue andando si se corta internet.
var CAJA = 'tele-1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
function trozo(r, rango) {
  var m = /bytes=(\d+)-(\d*)/.exec(rango || ''); if (!m) return r;
  return r.blob().then(function (b) { var i = +m[1], f = m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
    if (i >= b.size) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + b.size } });
    return new Response(b.slice(i, f + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type'), 'Accept-Ranges': 'bytes', 'Content-Length': String(f - i + 1), 'Content-Range': 'bytes ' + i + '-' + f + '/' + b.size } }); });
}
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /\/api\//.test(u.pathname)) return;
  if (/\/(videos|ritmos|portadas)\//.test(u.pathname)) {
    e.respondWith(caches.open(CAJA).then(function (c) { return c.match(u.pathname).then(function (r) {
      if (r) return trozo(r, e.request.headers.get('range'));
      return fetch(u.pathname).then(function (n) { if (n.status !== 200) return n;
        return c.put(u.pathname, n.clone()).catch(function () {}).then(function () { return trozo(n, e.request.headers.get('range')); }); }); }); }));
  } else {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(function (n) { if (n.ok) { var k = n.clone(); caches.open(CAJA).then(function (c) { c.put(u.pathname, k); }); } return n; })
      .catch(function () { return caches.match(u.pathname); }));
  }
});
