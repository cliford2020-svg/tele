// Guarda videos y canciones en la tele la primera vez, para no volver a bajarlos.
function Guardado(u, listo) {
  var hecho = false; function fin(x) { if (!hecho) { hecho = true; clearTimeout(t); listo(x); } }
  var t = setTimeout(function () { fin(u); }, 25000);
  if (!window.caches || !window.fetch) { fin(u); return; }
  caches.open('tele-1').then(function (c) { return c.match(u).then(function (r) {
    if (r) return r.blob();
    return fetch(u, { cache: 'no-store' }).then(function (n) { if (n.status !== 200) throw new Error(n.status);
      var k = n.clone(); return Promise.all([n.blob(), c.put(u, k).catch(function () {})]).then(function (x) { return x[0]; }); }); });
  }).then(function (b) { if (!hecho) fin(URL.createObjectURL(b)); }, function () { fin(u); });
}
function soltar(u) { if (/^blob:/.test(u || '')) URL.revokeObjectURL(u); }
