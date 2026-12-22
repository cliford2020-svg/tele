(function () {
  function $(i) { return document.getElementById(i); }
  var q = {}; location.search.slice(1).split('&').forEach(function (p) { var k = p.split('='); q[k[0]] = decodeURIComponent(k[1] || ''); });
  // Para probar: ?fecha=2026-12-22T20:00&msj=3&video=surf-1
  var corr = q.fecha ? new Date(q.fecha).getTime() - Date.now() : 0;
  function ahora() { return new Date(Date.now() + corr); }
  var tele = $('tele'), clima = null;

  // ---------- tamaño: siempre llena la tele ----------
  function ajustar() { var e = Math.min(innerWidth / 1920, innerHeight / 1080);
    tele.style.width = innerWidth / e + 'px'; tele.style.height = innerHeight / e + 'px'; tele.style.transform = 'scale(' + e + ')'; }
  ajustar(); addEventListener('resize', ajustar);
  tele.style.zIndex = 5;

  // ---------- reloj ----------
  var DIA = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  var MES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function mayus(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function hay() { return clima && Date.now() - clima.cuando < 3 * 3600e3; }
  function reloj() { var d = ahora(), t = mayus(DIA[d.getDay()]) + ' ' + d.getDate() + ' de ' + MES[d.getMonth()];
    $('hora').textContent = d.getHours() + ':' + dos(d.getMinutes());
    if (hay()) t += ', <b>' + Math.round(clima.d.current.temperature_2m) + '°</b>';
    if ($('fecha').innerHTML !== t) $('fecha').innerHTML = t; }
  setInterval(reloj, 1000);

  Fondo.iniciar(q.video);

  // ---------- clima ----------
  function icono(c, dia) {
    var S = '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    var nube = 'M14 36h20a8 8 0 0 0 1.2-15.9A11.5 11.5 0 0 0 13 21.6 7.3 7.3 0 0 0 14 36z';
    var sol = '<circle cx="24" cy="24" r="8.5" fill="#e3c58f" stroke="#e3c58f"/><path stroke="#e3c58f" d="M24 6v4M24 38v4M6 24h4M38 24h4M11.3 11.3l2.8 2.8M33.9 33.9l2.8 2.8M11.3 36.7l2.8-2.8M33.9 14.1l2.8-2.8"/>';
    var luna = '<path fill="#f3e6c4" stroke="#f3e6c4" d="M36 28.5A14 14 0 0 1 19.5 12 14 14 0 1 0 36 28.5z"/>';
    if (c <= 1) return S + (dia ? sol : luna) + '</svg>';
    if (c === 2) return S + (dia ? '<circle cx="32" cy="15" r="7" fill="#e3c58f" stroke="#e3c58f"/>' : '<circle cx="32" cy="15" r="6" fill="#f3e6c4" stroke="#f3e6c4"/>') + '<path fill="#dfe8ec" d="' + nube + '"/></svg>';
    if (c === 45 || c === 48) return S + '<path d="M8 17h26M14 24h26M8 31h26M16 38h16"/></svg>';
    var n = '<path fill="#dfe8ec" transform="translate(0 -5)" d="' + nube + '"/>';
    if (c >= 95) return S + n + '<path stroke="#e3c58f" d="M25 33l-4 6h6l-4 6"/></svg>';
    if (c >= 51) return S + n + '<path d="M16 37l-2 5M25 37l-2 5M34 37l-2 5"/></svg>';
    return S + '<path fill="#dfe8ec" d="' + nube + '"/></svg>';
  }
  function dice(c, dia) { return c === 0 ? (dia ? 'Soleado' : 'Despejado') : c === 1 ? 'Casi despejado' : c === 2 ? 'Algo nublado' : c === 3 ? 'Nublado' :
    c < 50 ? 'Camanchaca' : c < 60 ? 'Llovizna' : c < 70 ? 'Lluvia' : c < 80 ? 'Nieve' : c < 83 ? 'Chubascos' : c < 90 ? 'Nieve' : 'Tormenta'; }
  function pedirClima() {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=-23.65&longitude=-70.40&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&daily=uv_index_max&timezone=America%2FSantiago&forecast_days=2')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { clima = { d: d, cuando: Date.now() }; try { localStorage.setItem('clima2', JSON.stringify(clima)); } catch (e) {} })
      .catch(function () { setTimeout(pedirClima, 60000); });
  }
  try { clima = JSON.parse(localStorage.getItem('clima2')); } catch (e) {}
  reloj(); pedirClima(); setInterval(pedirClima, 15 * 60000);

  // ---------- mensajes ----------
  function el(tag, txt, cls) { var e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; }
  function img(src, cls) { var i = el('img', '', cls); i.src = src; i.alt = ''; return i; }
  function crear(m) {
    var o = [], x = ahora(), h = x.getHours(), f, ul;
    if (m.tipo === 'saludo') return [el('h1', h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches'), el('p', m.texto)];
    if (m.tipo === 'uv') { var v = hay() ? Math.round(clima.d.daily.uv_index_max[0]) : 0; if (v < 6 || h >= 17) return null;
      return [el('div', String(v), 'numero'), el('h1', 'Índice UV de hoy'), el('p', 'Tus labios también se queman. Usa bálsamo con factor 30 o más.')]; }
    if (m.tipo === 'clima') { if (!hay()) return null; var c = clima.d.current, H = clima.d.hourly;
      o = [el('div', Math.round(c.temperature_2m) + '°', 'numero'), el('h1', dice(c.weather_code, c.is_day) + ' en Antofagasta')];
      var i = H.time.indexOf(x.getFullYear() + '-' + dos(x.getMonth() + 1) + '-' + dos(x.getDate()) + 'T' + dos(h) + ':00');
      if (i >= 0) { f = el('div', '', 'horas'); for (var k = 2; k <= 8; k += 2) { var b = el('div'); b.innerHTML = parseInt(H.time[i+k].slice(11, 13), 10) + ':00' + icono(H.weather_code[i+k], H.is_day[i+k]) + '<b>' + Math.round(H.temperature_2m[i+k]) + '°</b>'; f.appendChild(b); } o.push(f); }
      return o; }
    if (m.tipo === 'foto') { f = el('div', '', 'foto'); f.appendChild(img(m.foto)); o.push(f); }
    if (m.tipo === 'qr') o.push(img('fotos/qr-agenda.svg', 'qr'));
    o.push(el('h1', m.titulo)); if (m.texto) o.push(el('p', m.texto));
    if (m.items) { ul = el('ul'); ul.style.opacity = 1; ul.style.transform = 'none'; m.items.forEach(function (t, j) { var li = el('li', t instanceof Array ? t[0] : t); li.style.setProperty('--i', j + 1); if (t instanceof Array) li.appendChild(el('small', t[1])); ul.appendChild(li); }); o.push(ul); }
    return o;
  }
  var idx = q.msj ? +q.msj : 0, ola = $('ola');
  function mostrar() {
    var p = null, m, k = 0; while (!p && k++ < MENSAJES.length) { m = MENSAJES[idx++ % MENSAJES.length]; p = crear(m); }
    if (!p) return;
    var M = $('mensaje'); M.className = 'antes m-' + m.tipo; M.innerHTML = ''; p.forEach(function (e, i) { e.style.setProperty('--i', i); M.appendChild(e); });
    M.offsetWidth; M.classList.remove('antes'); ola.classList.add('dentro');
    if (q.msj) return;
    setTimeout(function () { ola.classList.remove('dentro'); setTimeout(mostrar, SEGUNDOS_PAUSA * 1000 + 1200); }, SEGUNDOS_MENSAJE * 1000 + 1200);
  }
  setTimeout(mostrar, q.msj ? 300 : 3000);

  // ---------- música y controles ----------
  var externa = null; // canción de Apple Music o Spotify, la avisa la app
  window.musicaDelMac = function (c) { var antes = externa; externa = c.suena ? c : null;
    if (externa) Musica.pausar(); else if (antes && !pausada) Musica.tocar(); pista(); };
  var volT; function pista(txt) { if (externa) { $('pista').textContent = externa.nombre + (externa.artista ? ', ' + externa.artista : ''); document.body.classList.add('suena', 'externa'); return; }
    document.body.classList.remove('externa'); $('pista').textContent = txt || (Musica.sonando() ? Musica.titulo() : (pausada ? 'Música en pausa' : 'Aprieta OK para la música')); $('b-pausa').textContent = Musica.sonando() ? 'Pausar' : 'Tocar'; document.body.classList.toggle('suena', Musica.sonando()); }
  Musica.alCambiar(function () { pista(); });
  function vol(d) { pista('Volumen ' + Math.round(Musica.subir(d) * 100) + '%'); clearTimeout(volT); volT = setTimeout(pista, 1800); }
  var pausada = false;
  function alternar() { if (externa) return; pausada = Musica.sonando(); try { localStorage.setItem('sinmusica', pausada ? '1' : ''); } catch (e) {} Musica.alternar(); }
  $('b-pausa').onclick = alternar; $('b-menos').onclick = function () { vol(-.05); }; $('b-mas').onclick = function () { vol(.05); }; $('b-sig').onclick = function () { if (externa) return; pausada = false; Musica.siguiente(); };
  function completa() { var e = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (e.requestFullscreen) e.requestFullscreen().catch(function () {}); }
  var qt; function mover() { document.body.classList.remove('quieto'); clearTimeout(qt); qt = setTimeout(function () { document.body.classList.add('quieto'); if (document.activeElement) document.activeElement.blur(); }, 5000); }
  ['mousemove','touchstart','keydown'].forEach(function (e) { addEventListener(e, mover); }); mover();
  addEventListener('click', function (e) { if (e.target.tagName !== 'BUTTON' && !externa && !Musica.sonando() && !pausada) Musica.tocar(); });
  addEventListener('dblclick', function (e) { if (e.target.tagName !== 'BUTTON') completa(); });
  addEventListener('keydown', function (e) {
    var b = document.activeElement && document.activeElement.tagName === 'BUTTON', k = e.key;
    if ((k === 'Enter' || k === ' ') && !b) { e.preventDefault(); alternar(); }
    else if (k === 'ArrowUp') vol(.05); else if (k === 'ArrowDown') vol(-.05);
    else if (k === 'ArrowRight' || k === 'n') $('b-sig').onclick(); else if (k === 'f') completa();
  });
  try { pausada = localStorage.getItem('sinmusica') === '1'; } catch (e) {}
  pista(); Musica.cargar().then(function () { return pausada || externa ? null : Musica.tocar(); }).then(function () { pista(); });

  function despierta() { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').catch(function () {}); }
  despierta(); document.addEventListener('visibilitychange', despierta);
})();
