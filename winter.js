/* Winterschmuck: leiser Schneefall, Lichterkette unter dem Kopfbereich,
   Winterlandschaft über dem Fuß. Läuft nur vom 20.11. bis 6.1. von selbst.
   ?winter=1 erzwingt die Anzeige, ?winter=0 schaltet sie ab.
   Entfernen: diese Datei löschen und den Ladeblock am Ende von consent.js. */
(function () {
  var q = new URLSearchParams(location.search).get('winter');
  var d = new Date(), m = d.getMonth() + 1, t = d.getDate();
  var saison = (m === 11 && t >= 20) || m === 12 || (m === 1 && t <= 6);
  if (q === '0' || (!saison && q !== '1')) return;
  /* Quiz und Rechtstexte bleiben ruhig */
  if (/(analysegespraech|kennenlernen|impressum|datenschutz|cookie)/.test(location.pathname)) return;

  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css =
    '.wn-kette{position:absolute;left:0;right:0;top:100%;height:34px;margin-top:-2px;pointer-events:none;overflow:hidden;line-height:0}' +
    '.wn-kette svg{display:block}' +
    '.wn-birne{filter:drop-shadow(0 0 5px var(--wn-c));animation:wn-glimmen 3.6s ease-in-out infinite}' +
    '@keyframes wn-glimmen{0%,100%{opacity:1}50%{opacity:.55}}' +
    '.wn-land{display:block;width:100%;line-height:0;pointer-events:none;overflow:hidden}' +
    '.wn-land svg{display:block;width:100%;height:clamp(70px,11vw,130px)}' +
    '.wn-schnee{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:35}' +
    '@media(prefers-reduced-motion:reduce){.wn-birne{animation:none}}' +
    '@media print{.wn-kette,.wn-land,.wn-schnee{display:none}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- Lichterkette ---------- */
  function kopfFinden() {
    var kandidaten = document.querySelectorAll('header, nav, .kopf, .nav');
    for (var i = 0; i < kandidaten.length; i++) {
      var p = getComputedStyle(kandidaten[i]).position;
      var r = kandidaten[i].getBoundingClientRect();
      if ((p === 'fixed' || p === 'sticky') && r.top < 40 && r.height < 160 && r.width > innerWidth * 0.6) return kandidaten[i];
    }
    return null;
  }

  function kette(kopf) {
    var box = document.createElement('div');
    box.className = 'wn-kette';
    box.setAttribute('aria-hidden', 'true');
    function malen() {
      var w = box.clientWidth || innerWidth;
      var bogen = w < 700 ? 96 : 150, n = Math.ceil(w / bogen), b = w / n;
      var farben = ['#ffd27a', '#e0604f', '#fff1cf', '#5fae7c'];
      var draht = 'M0 3', birnen = '', k = 0;
      for (var i = 0; i < n; i++) {
        var x = i * b;
        draht += ' Q' + (x + b / 2) + ' 27 ' + (x + b) + ' 3';
        [0.22, 0.5, 0.78].forEach(function (u) {
          var bx = x + u * b, by = 3 + 48 * u * (1 - u), c = farben[k % 4];
          birnen += '<g transform="translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ')">' +
            '<rect x="-1.6" y="0" width="3.2" height="3.4" rx=".8" fill="#3d4a45"/>' +
            '<ellipse class="wn-birne" style="--wn-c:' + c + ';animation-delay:' + (-(k % 7) * 0.53).toFixed(2) + 's" cx="0" cy="7.4" rx="3" ry="4.4" fill="' + c + '"/></g>';
          k++;
        });
      }
      box.innerHTML = '<svg width="' + w + '" height="34" viewBox="0 0 ' + w + ' 34"><path d="' + draht + '" fill="none" stroke="#3d4a45" stroke-width="1.3"/>' + birnen + '</svg>';
    }
    if (kopf) {
      kopf.appendChild(box);
    } else {
      box.style.top = '0';
      box.style.zIndex = '20';
      document.body.appendChild(box);
    }
    malen();
    var breite = innerWidth, warte;
    addEventListener('resize', function () {
      if (innerWidth === breite) return;
      breite = innerWidth;
      clearTimeout(warte);
      warte = setTimeout(malen, 150);
    });
  }

  /* ---------- Winterlandschaft über dem Fuß ---------- */
  function grundfarbe(el) {
    while (el) {
      var c = getComputedStyle(el).backgroundColor;
      if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) return c;
      el = el.parentElement;
    }
    return '#ffffff';
  }

  function tanne(x, y, h, farbe) {
    var w = h * 0.52, p = function (dx, dy) { return (x + dx * w).toFixed(1) + ' ' + (y - dy * h).toFixed(1); };
    return '<path fill="' + farbe + '" d="M' + p(0, 1) + 'L' + p(.26, .68) + 'L' + p(.14, .68) + 'L' + p(.38, .38) + 'L' + p(.22, .38) +
      'L' + p(.5, .08) + 'L' + p(.06, .08) + 'L' + p(.06, 0) + 'L' + p(-.06, 0) + 'L' + p(-.06, .08) + 'L' + p(-.5, .08) +
      'L' + p(-.22, .38) + 'L' + p(-.38, .38) + 'L' + p(-.14, .68) + 'L' + p(-.26, .68) + 'Z"/>' +
      '<path fill="#fff" opacity=".9" d="M' + p(0, 1) + 'L' + p(.2, .75) + 'Q' + p(0, .83) + ' ' + p(-.2, .75) + 'Z"/>';
  }

  function landschaft() {
    var fuss = document.querySelector('body footer');
    if (!fuss) return;
    /* schwebt der Fuß als Tafel mit Rand, läuft der Schnee in den Seitengrund aus */
    var tafel = parseFloat(getComputedStyle(fuss).marginTop) > 4;
    var unten = grundfarbe(tafel ? fuss.parentElement : fuss);
    var davor = fuss.previousElementSibling;
    var oben = davor ? grundfarbe(davor) : grundfarbe(document.body);
    var hell = /^rgba?\(\s*(2[0-4]\d|25[0-5])/.test(unten);
    var box = document.createElement('div');
    box.className = 'wn-land';
    box.setAttribute('aria-hidden', 'true');
    box.style.background = oben;
    var baeume = '';
    [[70, 112, 46], [104, 116, 66], [142, 118, 38], [330, 106, 34], [1010, 104, 40], [1262, 108, 72], [1302, 112, 50], [1346, 116, 34],
      [398, 109, 62], [432, 112, 40], [1042, 106, 56]]
      .forEach(function (b, i) { baeume += tanne(b[0], b[1], b[2], i % 2 ? '#2f5446' : '#3f6a58'); });
    box.innerHTML = '<svg viewBox="0 0 1440 130" preserveAspectRatio="xMidYMax slice">' +
      '<path fill="#dbe6f2" d="M0 92C180 52 330 70 520 94s330 6 480-16 300-14 440 14V130H0Z"/>' + baeume +
      '<path fill="#f4f8fd" d="M0 108c200-20 360 8 580 4s320-34 520-22 240 18 340 8V130H0Z"/>' +
      '<path fill="' + (hell && !tafel ? '#eaf1f9' : unten) + '" d="M0 124c240-14 420 6 700 1s500-16 740-3v9H0Z"/></svg>';
    fuss.parentNode.insertBefore(box, fuss);
  }

  /* ---------- Schneefall ---------- */
  function schnee() {
    if (ruhig) return;
    var cv = document.createElement('canvas');
    cv.className = 'wn-schnee';
    cv.setAttribute('aria-hidden', 'true');
    var g = cv.getContext('2d');
    if (!g) return;
    document.body.appendChild(cv);
    var W, H, flocken = [], zuletzt = 0;
    function neu(oben) {
      var tief = Math.random();
      return { x: Math.random() * W, y: oben ? -8 : Math.random() * H, r: 1 + tief * 2.4, v: 14 + tief * 26,
        s: 8 + Math.random() * 16, f: Math.random() * 6.28, a: 0.45 + tief * 0.4 };
    }
    function messen() {
      var dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var soll = W < 700 ? 28 : 65;
      while (flocken.length < soll) flocken.push(neu(false));
      flocken.length = soll;
    }
    function bild(ms) {
      var dt = Math.min((ms - zuletzt) / 1000, 0.05);
      zuletzt = ms;
      g.clearRect(0, 0, W, H);
      /* eisblaue Flocke mit zartem Rand: auf hellem und dunklem Grund sichtbar */
      g.fillStyle = '#e4eefc';
      g.strokeStyle = 'rgba(140,172,218,.38)';
      g.lineWidth = 0.8;
      for (var i = 0; i < flocken.length; i++) {
        var p = flocken[i];
        p.y += p.v * dt; p.f += dt * 0.7;
        if (p.y > H + 8) { flocken[i] = neu(true); continue; }
        g.globalAlpha = p.a;
        g.beginPath();
        g.arc(p.x + Math.sin(p.f) * p.s, p.y, p.r, 0, 6.2832);
        g.fill(); g.stroke();
      }
      g.globalAlpha = 1;
      requestAnimationFrame(bild);
    }
    messen();
    addEventListener('resize', messen);
    requestAnimationFrame(bild);
  }

  function start() {
    kette(kopfFinden());
    landschaft();
    schnee();
  }
  if (document.readyState === 'complete') start();
  else addEventListener('load', start);
})();
