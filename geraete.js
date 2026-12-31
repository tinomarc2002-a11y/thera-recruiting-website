/* Clips auf die Bildschirme von Laptop und Handy legen. Der Laptop startet und hält beide an. Mit data-eigen läuft ein Clip danach in eigener Länge weiter.
   Geladen wird erst, wenn der Abschnitt in die Nähe kommt, gespielt nur, solange man ihn sieht. */
(function () {
  var f = document.querySelector('.ger'); if (!f) return;
  var ger = [].slice.call(f.querySelectorAll('[data-ecken]')), alle = ger.map(function (g) { return g.querySelector('video'); });
  var takt = alle[0], mit = alle.slice(1), laeuft = false;

  /* Vier Ecken im Bild (Anteile) werden zu einer matrix3d */
  function legen() {
    ger.forEach(function (g, n) {
      var v = alle[n], W = g.clientWidth, H = g.clientHeight; if (!W) return;
      var w = +v.getAttribute('width'), h = +v.getAttribute('height'), e = g.dataset.ecken.split(',').map(function (z, i) { return z * (i % 2 ? H : W); });
      var dx1 = e[2] - e[4], dx2 = e[6] - e[4], sx = e[0] - e[2] + e[4] - e[6], dy1 = e[3] - e[5], dy2 = e[7] - e[5], sy = e[1] - e[3] + e[5] - e[7];
      var d = dx1 * dy2 - dx2 * dy1, a = (sx * dy2 - dx2 * sy) / d, b = (dx1 * sy - sx * dy1) / d;
      v.style.transform = 'matrix3d(' + [(e[2] - e[0] + a * e[2]) / w, (e[3] - e[1] + a * e[3]) / w, 0, a / w, (e[6] - e[0] + b * e[6]) / h, (e[7] - e[1] + b * e[7]) / h, 0, b / h, 0, 0, 1, 0, e[0], e[1], 0, 1].join(',') + ')';
    });
  }
  legen();
  if ('ResizeObserver' in window) new ResizeObserver(legen).observe(f); else addEventListener('resize', legen);

  function laden() { alle.forEach(function (v) { if (!v.src && v.offsetParent) v.src = v.getAttribute('data-v'); }); }
  function los(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  alle.forEach(function (v) { v.addEventListener('playing', function () { v.classList.add('da'); }); v.addEventListener('seeked', function () { v.classList.add('da'); }); });
  function gleich(genau) { mit.forEach(function (v) { if (!v.hasAttribute('data-eigen') && v.readyState && Math.abs(v.currentTime - takt.currentTime) > (genau ? .04 : .25)) v.currentTime = Math.min(takt.currentTime, v.duration - .05); }); }
  takt.addEventListener('play', function () { laden(); mit.forEach(function (v) { if (v.src) los(v); }); });
  takt.addEventListener('pause', function () { mit.forEach(function (v) { v.pause(); }); });
  takt.addEventListener('seeked', function () { gleich(true); mit.forEach(function (v) { if (!takt.paused && v.src) los(v); }); });
  takt.addEventListener('timeupdate', function () { gleich(false); });

  /* Wer wenig Bewegung oder wenig Daten will, sieht das Standbild und startet mit einem Tipp */
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData) || !('IntersectionObserver' in window);
  f.addEventListener('click', function () { laden(); if (takt.paused) los(takt); else if (still) takt.pause(); });
  if (still) return;
  new IntersectionObserver(function (e) {
    if (e[e.length - 1].isIntersecting) { laden(); los(takt); } else takt.pause();
  }, { threshold: .2 }).observe(f);
})();
