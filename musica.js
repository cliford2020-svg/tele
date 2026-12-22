// Música: si hay canciones en la carpeta "musica" toca esas; si no, los temas playeros propios de "ritmos".
var Musica = (function () {
  var PROPIOS = ['Ola larga', 'Isla chica', 'Avioneta', 'Atardecer en el muelle', 'Domingo de surf', 'Arena tibia'];
  var lista = [], n = 0, vol = 0.5, sonando = false, fallas = 0, avisar = function () {}, a = new Audio();
  try { var g = parseFloat(localStorage.getItem('volumen')); if (g >= 0 && g <= 1) vol = g; } catch (e) {}
  a.volume = vol;
  function usarPropios() { lista = PROPIOS.map(function (t) { return { u: 'ritmos/' + encodeURIComponent(t) + '.m4a', t: t }; }); n = Math.floor(Math.random() * lista.length); }
  usarPropios();
  var turno = 0;
  function poner() { var k = ++turno; return new Promise(function (ok) { Guardado(lista[n].u, function (s) { if (k !== turno) { soltar(s); return ok(); } soltar(a.src); a.src = s; ok(dar()); }); }); }
  function dar() { var p = a.play(); return (p || Promise.resolve()).then(function () { sonando = true; fallas = 0; avisar(); }, function (e) { if (e.name === 'NotAllowedError') sonando = false; avisar(); }); }
  a.onended = function () { n = (n + 1) % lista.length; poner(); };
  a.onerror = function () { if (!a.src) return; if (++fallas >= lista.length) { fallas = 0; usarPropios(); setTimeout(poner, 5000); } else { n = (n + 1) % lista.length; poner(); } };
  return {
    alCambiar: function (f) { avisar = f; },
    cargar: function () { return fetch('api/musica').then(function (r) { return r.json(); }).then(function (l) { if (!l.length) return;
      l.sort(function () { return Math.random() - .5; }); lista = l.map(function (x) { return { u: 'musica/' + encodeURIComponent(x), t: x.replace(/\.[^.]+$/, '').replace(/_/g, ' ') }; }); n = 0; }).catch(function () {}); },
    tocar: function () { return a.src ? dar() : poner(); },
    pausar: function () { turno++; a.pause(); sonando = false; avisar(); },
    alternar: function () { if (sonando) this.pausar(); else this.tocar(); },
    siguiente: function () { n = (n + 1) % lista.length; poner(); },
    subir: function (d) { vol = Math.max(0, Math.min(1, Math.round((vol + d) * 20) / 20)); a.volume = vol; try { localStorage.setItem('volumen', vol); } catch (e) {} return vol; },
    sonando: function () { return sonando; }, tiempo: function () { return a.currentTime; },
    titulo: function () { return lista[n].t; }
  };
})();
