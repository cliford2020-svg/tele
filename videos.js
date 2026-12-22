// Videos de fondo. Los nombres dicen el tema: avioneta, surf, isla, extremo, jovenes, atardecer.
// Licencia Pexels (uso libre). Para agregar uno: ponlo en la carpeta videos y suma su nombre aquí.
var VIDEOS = { avioneta: 6, surf: 6, isla: 5, extremo: 4, jovenes: 4, atardecer: 5 };

var Fondo = (function () {
  var v = document.querySelectorAll('.fondo'), act = 0, cola = [], ultimo = '', cambiando = false, avance = Date.now(), t0 = -1;
  function azar(l) { for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
  // baraja todos sin repetir tema dos veces seguidas
  function barajar() {
    var g = {}, k, n = 0; for (k in VIDEOS) { g[k] = []; for (var i = 1; i <= VIDEOS[k]; i++) g[k].push(k + '-' + i); azar(g[k]); n += VIDEOS[k]; }
    while (n--) { var ks = azar(Object.keys(g).filter(function (x) { return g[x].length && x !== ultimo; }));
      if (!ks.length) ks = Object.keys(g).filter(function (x) { return g[x].length; });
      ks.sort(function (a, b) { return g[b].length - g[a].length; }); ultimo = ks[0]; cola.push(g[ultimo].pop()); }
  }
  function cargar(e) { if (!cola.length) barajar(); e.listo = false; Guardado('videos/' + cola.shift() + '.mp4', function (s) { soltar(e.src); e.src = s; e.load(); e.listo = true; if (e === v[act]) e.play().catch(function () {}); }); }
  function cambiar() {
    if (cambiando || !v[1 - act].listo) return; cambiando = true; avance = Date.now();
    var a = v[act], b = v[1 - act], p = b.play();
    function listo() { avance = Date.now(); b.classList.add('ver'); b.style.zIndex = 1; a.style.zIndex = 0; a.classList.remove('ver'); act = 1 - act;
      setTimeout(function () { a.pause(); cargar(a); cambiando = false; }, 900); }
    if (p) p.then(listo, function () { cargar(b); cambiando = false; }); else listo();
  }
  // Modo tele: muchas teles mueven un solo video a la vez. Entre uno y otro se muestra la foto inicial del siguiente.
  var TELE = /[?&]simple/.test(location.search) || /VIDAA|Hisense|HbbTV|Smart-?TV|Tizen|Web0S|webOS|BRAVIA|AFT|GoogleTV|Android TV|CrKey/i.test(navigator.userAgent);
  function simple(forzado) {
    var e = v[0], f = document.createElement('img'), ocupado = false, ult = -1, t = Date.now(), prox = null;
    v[1].parentNode.removeChild(v[1]); f.className = 'fondo'; f.alt = ''; f.style.zIndex = 2; e.parentNode.insertBefore(f, e.nextSibling); e.classList.add('ver');
    function preparar() { if (forzado) cola = [forzado]; else if (!cola.length) barajar();
      var p = prox = { n: cola.shift(), src: '' }; Guardado('videos/' + p.n + '.mp4', function (s) { p.src = s; if (p.espera) p.espera(); }); }
    function sigue() { if (ocupado) return; ocupado = true; t = Date.now();
      if (!prox) preparar(); var p = prox, n = p.n, hecho = false;
      function tapar() { if (hecho) return; hecho = true; f.classList.add('ver');
        setTimeout(function () { if (p.src) poner(); else p.espera = poner; }, 750); }
      function poner() { soltar(e.src); e.src = p.src; e.load(); var r = e.play(); if (r) r.catch(function () {}); t = Date.now(); ult = -1; ocupado = false; preparar(); }
      f.onload = tapar; f.onerror = tapar; f.src = 'portadas/' + n + '.jpg'; setTimeout(tapar, 4000); }
    sigue();
    setInterval(function () { if (ocupado) return;
      if (e.currentTime !== ult) { ult = e.currentTime; t = Date.now(); if (ult > 0.15) f.classList.remove('ver'); }
      if (e.ended || e.error && Date.now() - t > 3000 || e.duration && e.currentTime > e.duration - 0.85 || Date.now() - t > 20000) sigue(); }, 150);
  }
  return { iniciar: function (forzado) {
    if (TELE) { simple(forzado); return; }
    if (forzado) cola = [forzado, forzado];
    cargar(v[0]); cargar(v[1]); v[0].classList.add('ver'); v[0].play().catch(function () {});
    setInterval(function () { var e = v[act];
      if (e.currentTime !== t0) { t0 = e.currentTime; avance = Date.now(); }
      if ((e.duration && e.currentTime > e.duration - 0.95) || e.error || Date.now() - avance > 9000) cambiar(); }, 120);
  } };
})();
