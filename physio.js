/* physio.js: Körperkarte, Tape und Clip-Schritte der Startseite.
   Gestaltung in physio.css. Ohne JavaScript bleiben alle Texte sichtbar. */
(function () {
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var alle = function (s, w) { return [].slice.call((w || document).querySelectorAll(s)); };

  /* 1 Körperkarte: Punkt und Zeile gehören zusammen, eine ist offen */
  var karte = document.querySelector('.kk');
  if (karte) {
    var waehle = function (k) {
      alle('.kk-i', karte).forEach(function (li) {
        var an = li.dataset.kk === k;
        li.classList.toggle('an', an);
        li.querySelector('.kk-b').setAttribute('aria-expanded', an);
      });
      alle('.kk-p', karte).forEach(function (p) { p.classList.toggle('an', p.dataset.kk === k); });
    };
    alle('.kk-p', karte).forEach(function (p) { p.addEventListener('click', function () {
      waehle(p.dataset.kk);
      /* auf dem Handy liegt die Zeile unter der Figur: nach dem Aufklappen ins Bild holen */
      setTimeout(function () { karte.querySelector('.kk-i.an').scrollIntoView({ block: 'nearest', behavior: ruhig ? 'auto' : 'smooth' }); }, 320);
    }); });
    alle('.kk-b', karte).forEach(function (b) {
      b.addEventListener('click', function () {
        var li = b.closest('.kk-i');
        waehle(li.classList.contains('an') ? '' : li.dataset.kk);
      });
    });
    waehle('schulter');
  }

  /* 2 Tape klebt sich beim Scrollen auf und bleibt dann kleben */
  var tape = document.querySelector('.tp');
  if (tape && !ruhig) {
    var weit = 0, geplant = false;
    var kleben = function () {
      geplant = false;
      var r = tape.getBoundingClientRect(), h = innerHeight;
      var quer = innerWidth >= 900;
      var t = quer ? (h * .85 - r.top) / (h * .5) : (h * .7 - r.top) / r.height;
      weit = Math.max(weit, Math.min(1, t));
      tape.style.setProperty('--t', (weit * 100).toFixed(1) + '%');
      if (weit >= 1) removeEventListener('scroll', plan);
    };
    var plan = function () { if (!geplant) { geplant = true; requestAnimationFrame(kleben); } };
    addEventListener('scroll', plan, { passive: true });
    kleben();
  }

  /* 3 Schritte folgen dem Clip, ein Klick springt an die Stelle */
  var clip = document.querySelector('.bwm-tel video'), sp = alle('.sp-b');
  if (clip && sp.length) {
    var zeige = function () {
      var t = clip.currentTime;
      sp.forEach(function (b) {
        var v = +b.dataset.von, z = +b.dataset.bis, an = t >= v && t < z;
        b.classList.toggle('an', an);
        b.style.setProperty('--f', an ? ((t - v) / (z - v)).toFixed(3) : 0);
      });
    };
    clip.addEventListener('timeupdate', zeige);
    clip.addEventListener('seeked', zeige);
    sp.forEach(function (b) {
      b.addEventListener('click', function () {
        if (innerWidth <= 860) clip.scrollIntoView({ block: 'center', behavior: ruhig ? 'auto' : 'smooth' });
        if (!clip.src) clip.src = clip.getAttribute('data-v');
        var los = function () {
          clip.currentTime = +b.dataset.von + .05;
          var p = clip.play(); if (p && p.catch) p.catch(function () {});
        };
        if (clip.readyState) los(); else { clip.addEventListener('loadedmetadata', los, { once: true }); clip.load(); }
      });
    });
    zeige();
  }

  /* 4 In 3 Schritten: am PC wird ein Schritt breit, wandert weiter, bis die Maus kommt */
  var st = alle('.proc-steps .proc-step');
  if (st.length) {
    var dran = 0, fest = false, sichtbar = false;
    var breit = function (n) { dran = n; st.forEach(function (e, i) { e.classList.toggle('an', i === n); }); };
    st.forEach(function (e, i) { e.addEventListener('pointerenter', function () { fest = true; breit(i); }); });
    breit(0);
    if (!ruhig && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (x) { sichtbar = x[x.length - 1].isIntersecting; }, { threshold: .5 }).observe(st[0].parentNode);
      setInterval(function () { if (sichtbar && !fest && innerWidth >= 900) breit((dran + 1) % st.length); }, 4500);
    }
  }
})();

/* Fahrplan per E-Mail anfordern: nur Name und E-Mail, geht ins CRM */
(function () {
  var f = document.getElementById('fpForm');
  if (!f) return;
  var name = document.getElementById('fpName'), mail = document.getElementById('fpMail');
  var fehler = document.getElementById('fpFehler'), danke = document.getElementById('fpDanke');
  var knopf = f.querySelector('button'), laeuft = false;
  /* Solange das Formular zu sehen ist, bleibt die Handy-Leiste mit dem zweiten Knopf weg */
  if ('IntersectionObserver' in window) new IntersectionObserver(function (x) {
    document.body.classList.toggle('fp-da', x[x.length - 1].isIntersecting);
  }, { rootMargin: '-30% 0px -10% 0px' }).observe(document.querySelector('.fp-text'));
  function melden(text, feld) {
    [name, mail].forEach(function (e) { e.setAttribute('aria-invalid', e === feld ? 'true' : 'false'); });
    fehler.textContent = text; fehler.hidden = !text;
    if (feld) feld.focus();
  }
  var fenster = document.getElementById('fpDialog');
  document.getElementById('fpAuf').addEventListener('click', function () { fenster.showModal(); if (!f.hidden) name.focus(); });
  document.getElementById('fpZu').addEventListener('click', function () { fenster.close(); });
  fenster.addEventListener('pointerdown', function (e) {
    var r = fenster.getBoundingClientRect();
    if (e.target === fenster && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) fenster.close();
  });
  function senden(daten) {
    return fetch('https://crm.marketingmitmarc.de/formular/3745d21c86e905c0', {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(daten)
    }).then(function (r) { if (!r.ok) throw new Error('Status ' + r.status); });
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (laeuft) return;
    var n = name.value.trim(), m = mail.value.trim();
    if (!n) return melden('Bitte tragen Sie Ihren Namen ein.', name);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(m)) return melden('Bitte prüfen Sie die E-Mail-Adresse.', mail);
    melden('');
    laeuft = true; knopf.disabled = true; knopf.textContent = 'Wird gesendet …';
    var daten = window.trHerkunft ? window.trHerkunft() : {};
    daten.name = n; daten.email = m; daten.Quelle = 'Recruiting-Fahrplan'; daten.Anliegen = 'Möchte den Recruiting-Fahrplan per E-Mail';
    senden(daten).then(function () {
      document.getElementById('fpAn').textContent = m;
      f.hidden = true; danke.hidden = false; danke.focus();
    }).catch(function () {
      laeuft = false; knopf.disabled = false; knopf.textContent = 'Fahrplan zuschicken';
      melden('Das hat gerade nicht geklappt, Ihre Angaben sind noch da. Bitte versuchen Sie es noch einmal oder schreiben Sie an info@thera-recruiting.de.');
    });
  });
})();

/* Bildreihen hinter der Box: jede Reihe sechsfach fuer den nahtlosen Lauf, nur laufen lassen, wenn sie zu sehen sind */
(function () {
  var l = document.getElementById('fpLauf'), h = document.getElementById('fpHalt');
  if (!l) return;
  Array.prototype.forEach.call(l.querySelectorAll('.fp-band'), function (b) { var i = b.innerHTML; b.innerHTML = i + i + i + i + i + i; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (x) {
    l.classList.toggle('an', x[x.length - 1].isIntersecting);
  }).observe(l); else l.classList.add('an');
  h.addEventListener('click', function () {
    var aus = l.classList.toggle('halt');
    h.setAttribute('aria-pressed', aus ? 'true' : 'false');
  });
})();
