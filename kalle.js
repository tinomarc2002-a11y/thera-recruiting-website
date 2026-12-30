/* kalle.js: Kalle winkt einmal, sobald er ganz zu sehen ist, und nochmal beim Antippen */
(function () {
  /* Erst zeigen, wenn alle Schichten da sind, sonst erscheint er ohne Kopf */
  var alle = document.getElementById('kh'), bilder = alle ? [].slice.call(alle.querySelectorAll('img')) : [];
  var pruef = function () { if (alle && bilder.every(function (b) { return b.complete && b.naturalWidth; })) alle.classList.add('da'); };
  bilder.forEach(function (b) { b.addEventListener('load', pruef); });
  pruef();

  [].forEach.call(document.querySelectorAll('.kalle'), function (k) {
    var t, wink = function () {
      if (k.classList.contains('winkt')) return;
      k.classList.add('winkt');
      t = setTimeout(function () { k.classList.remove('winkt'); }, 2000);
    };
    k.addEventListener('click', wink);
    if (!('IntersectionObserver' in window)) return;
    var o = new IntersectionObserver(function (e) {
      if (e[e.length - 1].isIntersecting) { o.disconnect(); setTimeout(wink, 350); }
    }, { threshold: .9 });
    o.observe(k);
  });

  /* Antippen öffnet das Fenster mit den drei Links */
  var kh = document.getElementById('kh');
  if (!kh) return;
  var fenster = kh.querySelector('.kh-fenster'), knopf = kh.querySelector('.kh-knopf');
  var zeige = function (auf) { fenster.hidden = !auf; knopf.setAttribute('aria-expanded', auf); };
  knopf.addEventListener('click', function () { zeige(fenster.hidden); });
  kh.querySelector('.kh-zu').addEventListener('click', function () { zeige(false); knopf.focus(); });
  fenster.addEventListener('click', function (e) { if (e.target.closest('a')) zeige(false); });
  kh.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !fenster.hidden) { zeige(false); knopf.focus(); } });
})();
