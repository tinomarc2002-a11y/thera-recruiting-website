/* fahrplan.js — Fragen, Tipps, Ergebnis und Werkzeuge des Fahrplans.
   Alles bleibt im Browser, es wird nichts gespeichert oder gesendet. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var PHASEN = ['', 'Angebot', 'Sichtbarkeit', 'Bewerbungsweg', 'Reaktion', 'Kennzahlen'];
  var ERSTE = ['', 'Ihrem Angebot', 'Ihrer Sichtbarkeit', 'dem Bewerbungsweg', 'der Reaktion auf Bewerbungen', 'den Kennzahlen'];

  /* a: Antwort, w: 2 passt, 1 halb, 0 offen. t: Überschrift und Text daneben. todo: Aufgabe im Ergebnis. */
  var FRAGEN = [
    { p: 1, f: 'Kennen Sie die Gehälter in Ihrer Region?', todo: 'Gehälter für Ihren Beruf und Ihre Region im Entgeltatlas nachsehen.', a: [
      ['Ja, im letzten Jahr nachgesehen', 2, 'Dann nennen Sie es auch', '79,6 Prozent bevorzugen Stellenanzeigen mit einer konkreten Gehaltsangabe (Quelle: softgarden).'],
      ['Ungefähr, aus Gesprächen', 1, 'Zehn Minuten im Entgeltatlas', 'Die Bundesagentur für Arbeit zeigt dort Gehälter nach Beruf und Region, kostenlos. Den Link finden Sie in Phase 1.'],
      ['Nein', 0, 'Zehn Minuten im Entgeltatlas', 'Die Bundesagentur für Arbeit zeigt dort Gehälter nach Beruf und Region, kostenlos. Den Link finden Sie in Phase 1.']
    ] },
    { p: 1, f: 'Warum soll ein Therapeut gerade zu Ihnen kommen?', todo: 'Zwei Gründe aufschreiben, die ein Bewerber nachprüfen kann.', a: [
      ['Ich habe zwei konkrete Gründe', 2, 'Der stärkere kommt nach oben', 'Setzen Sie ihn in den ersten Satz der Anzeige. Beim Scrollen liest kaum jemand bis zum Ende.'],
      ['Gutes Team, flexible Zeiten', 1, '„Freitags ist frei“', 'Das sagt mehr als „flexible Zeiten“. In Phase 1 finden Sie vier solche Beispiele zum Anpassen.'],
      ['Das müsste ich mir überlegen', 0, 'Fragen Sie Ihr Team', 'Lassen Sie sich von zwei Mitarbeitern sagen, warum sie geblieben sind. Meist steckt darin schon der erste Satz Ihrer Anzeige.']
    ] },
    { p: 2, f: 'Steht in Ihrer Stellenanzeige ein Gehalt?', todo: 'Eine Gehaltsspanne in die Anzeige schreiben.', a: [
      ['Ja, eine Spanne', 2, 'Gut so', 'Prüfen Sie einmal im Jahr, ob die Spanne noch zum Markt passt.'],
      ['Nur „nach Vereinbarung“', 1, 'Von und bis genügt', '79,6 Prozent bevorzugen Anzeigen mit konkreter Gehaltsangabe (Quelle: softgarden). Eine ehrliche Spanne lässt Ihnen Raum für Erfahrung und Fortbildungen.'],
      ['Nein, oder es gibt keine Anzeige', 0, 'Ihre Anzeige ist gleich fertig', 'In Phase 2 füllen Sie ein paar Felder aus und kopieren den fertigen Text.']
    ] },
    { p: 2, f: 'Was findet ein Bewerber, der Ihre Praxis googelt?', todo: 'Die eigene Praxis googeln und Fotos vom Team ergänzen.', a: [
      ['Fotos vom Team und aktuelle Infos', 2, '81,5 Prozent schauen nach', 'So viele suchen vor der Bewerbung bei Google nach dem Arbeitgeber (Quelle: softgarden). Bei Ihnen finden sie etwas.'],
      ['Eine Website, aber nur für Patienten', 1, 'Eine Seite für Bewerber', 'Drei echte Fotos vom Team und die Gehaltsspanne sind ein guter Anfang.'],
      ['Weiß ich nicht', 0, 'Jetzt nachsehen', 'Öffnen Sie ein privates Browserfenster und suchen Sie Ihre Praxis mit dem Zusatz „Bewertung“. So nah wie möglich an dem, was ein Bewerber sieht.']
    ] },
    { p: 3, f: 'Wie bewirbt man sich bei Ihnen mit dem Handy?', todo: 'Sich selbst mit dem Handy bewerben und die Zeit stoppen.', a: [
      ['Kurzes Formular oder WhatsApp', 2, 'Testen Sie es alle drei Monate', 'Schicken Sie eine Probebewerbung ab. So merken Sie, wenn eine Nachricht nicht mehr ankommt.'],
      ['Per E-Mail mit Unterlagen', 1, 'Unterlagen liegen am PC', 'Wer abends auf dem Sofa Ihre Anzeige sieht, hat sie nicht zur Hand. Name und Telefonnummer reichen für den Anfang.'],
      ['Das habe ich nie ausprobiert', 0, 'Zwei Minuten sind das Ziel', 'In Phase 3 finden Sie einen Test mit sechs Punkten für Ihr Handy.']
    ] },
    { p: 3, f: 'Verlangen Sie sofort einen Lebenslauf?', todo: 'Den Lebenslauf als Pflicht streichen und erst nach dem Anruf erbitten.', a: [
      ['Nein, Name und Nummer reichen', 2, 'Schreiben Sie das dazu', '„Bewerbung ohne Lebenslauf“ gehört gut sichtbar in die Anzeige.'],
      ['Er ist erwünscht', 1, 'Lieber später fragen', 'Viele lesen „erwünscht“ wie „nötig“. Bitten Sie nach dem ersten Telefonat darum.'],
      ['Ja', 0, 'Abschluss und Startdatum reichen', 'Beides klären Sie in fünf Minuten am Telefon. Den Lebenslauf schickt der Bewerber danach.']
    ] },
    { p: 4, f: 'Wann meldet sich jemand bei einem neuen Bewerber?', todo: 'Festlegen, dass jede Bewerbung spätestens am nächsten Tag einen Anruf bekommt.', a: [
      ['Am selben oder nächsten Tag', 2, 'Versprechen Sie es in der Anzeige', '80,0 Prozent achten dort auf Angaben zur Dauer des Bewerbungsprozesses (Quelle: softgarden).'],
      ['Innerhalb einer Woche', 1, 'Eine Woche ist lang', 'In der Zeit kann eine andere Praxis schon angerufen haben. Blocken Sie täglich zehn Minuten für Rückrufe.'],
      ['Wenn gerade Zeit ist', 0, 'Zehn Minuten am Tag', 'Legen Sie eine feste Uhrzeit für Rückrufe fest. Den Leitfaden für das Gespräch finden Sie in Phase 4.']
    ] },
    { p: 4, f: 'Wer ruft Bewerber bei Ihnen an?', todo: 'Eine Person und eine Vertretung für Bewerbungen benennen.', a: [
      ['Eine feste Person mit Vertretung', 2, 'Nennen Sie den Namen', '„Lisa ruft dich an“ klingt persönlicher als „Wir melden uns“.'],
      ['Eine feste Person, ohne Vertretung', 1, 'Wer übernimmt im Urlaub?', 'Benennen Sie eine zweite Person und geben Sie ihr den Leitfaden aus Phase 4.'],
      ['Wer gerade Zeit hat', 0, 'Ein Name auf dem Zettel', 'Schreiben Sie heute auf, wer zuständig ist und wer vertritt. So bleibt keine Bewerbung liegen.']
    ] },
    { p: 5, f: 'Wissen Sie, was Sie eine Bewerbung kostet?', todo: 'Kosten je Bewerbung für den letzten Monat ausrechnen.', a: [
      ['Ja', 2, 'Dann vergleichen Sie monatlich', 'Steigen die Kosten, wechseln Sie zuerst das Bild der Anzeige.'],
      ['Ungefähr', 1, 'Ausgaben geteilt durch Bewerbungen', 'Mehr brauchen Sie dafür nicht. Der Rechner in Phase 5 macht das für Sie.'],
      ['Nein, oder ich werbe noch nicht', 0, 'Zählen Sie ab der ersten Anzeige', 'Notieren Sie jeden Monat Ausgaben und Bewerbungen. Der Rechner in Phase 5 macht den Rest.']
    ] },
    { p: 5, f: 'Wissen Sie, wo Bewerber abspringen?', todo: 'Bewerbungen, Gespräche und Einstellungen jeden Monat notieren.', a: [
      ['Ja, ich habe Zahlen dazu', 2, 'Dann wissen Sie, was dran ist', 'Verbessern Sie die Stelle mit dem größten Verlust und lassen Sie den Rest einen Monat in Ruhe.'],
      ['Ich habe eine Vermutung', 1, 'Drei Zahlen prüfen sie', 'Bewerbungen, Gespräche, Einstellungen. Tragen Sie sie in den Rechner in Phase 5 ein.'],
      ['Nein', 0, 'Drei Zahlen reichen', 'Bewerbungen, Gespräche, Einstellungen. Tragen Sie sie in den Rechner in Phase 5 ein.']
    ] }
  ];

  var FARBE = ['rot', 'gelb', 'gruen'], STAND = { offen: ['Offen', 'rot'], halb: ['Fast fertig', 'gelb'], steht: ['Steht', 'gruen'] };
  var wahl = [], aktiv = 0, tab = $('tab');

  function el(art, klasse, text) {
    var e = document.createElement(art);
    if (klasse) e.className = klasse;
    if (text) e.textContent = text;
    return e;
  }
  function ruhig() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function hin(e, block) { e.scrollIntoView({ behavior: ruhig() ? 'auto' : 'smooth', block: block || 'start' }); }
  function knopf(klasse, text, tun) { var b = el('button', klasse, text); b.type = 'button'; b.addEventListener('click', tun); return b; }

  /* Gesuchter Beruf stellt die Anzeige um. */
  ['Physiotherapeuten', 'Ergotherapeuten', 'Logopäden'].forEach(function (name, i) {
    var b = knopf('tag', name, function () { $('bBeruf').selectedIndex = i; anzeige(); beruf(); });
    $('beruf').appendChild(b);
  });
  function beruf() { [].forEach.call($('beruf').children, function (b, i) { b.setAttribute('aria-pressed', String($('bBeruf').selectedIndex === i)); }); }
  $('bBeruf').addEventListener('change', beruf);

  /* Selbstcheck als Liste: eine Zeile je Frage, die nächste offene klappt von selbst auf. */
  function zeile(i) {
    var f = FRAGEN[i], w = wahl[i], z = el('div', 'z' + (i === aktiv ? ' auf' : ''));
    var kopf = knopf('z-kopf', '', function () { aktiv = aktiv === i ? -1 : i; malen(); tab.children[i].firstChild.focus({ preventScroll: true }); });
    kopf.setAttribute('aria-expanded', String(i === aktiv));
    kopf.appendChild(el('span', 'z-frage', f.f));
    kopf.appendChild(w === undefined ? el('span', 'tag grau', 'Offen') : el('span', 'tag ' + FARBE[f.a[w][1]], f.a[w][0]));
    z.appendChild(kopf);
    if (i === aktiv) {
      var wahlen = el('div', 'z-wahl');
      wahlen.setAttribute('role', 'group'); wahlen.setAttribute('aria-label', f.f);
      f.a.forEach(function (a, n) {
        var b = knopf('z-a', a[0], function () { antworten(i, n); });
        b.setAttribute('aria-pressed', String(w === n));
        wahlen.appendChild(b);
      });
      z.appendChild(wahlen);
    } else if (w !== undefined) {
      var t = el('p', 'z-tipp'); t.appendChild(el('b', '', f.a[w][2] + (/[.!?“]$/.test(f.a[w][2]) ? ' ' : ': '))); t.appendChild(document.createTextNode(f.a[w][3]));
      z.appendChild(t);
    }
    return z;
  }
  function malen() {
    tab.textContent = '';
    FRAGEN.forEach(function (f, i) { tab.appendChild(zeile(i)); });
    var n = wahl.filter(function (w) { return w !== undefined; }).length;
    $('lCheck').textContent = n + ' von ' + FRAGEN.length;
    if (n < FRAGEN.length) { $('eStand').textContent = n ? n + ' von ' + FRAGEN.length + ' beantwortet' : 'Selbstcheck offen'; $('eStand').className = 'tag ' + (n ? 'gelb' : 'grau'); }
    return n;
  }
  function antworten(i, n) {
    wahl[i] = n; aktiv = -1;
    for (var k = 1; k <= FRAGEN.length; k++) { var x = (i + k) % FRAGEN.length; if (wahl[x] === undefined) { aktiv = x; break; } }
    if (malen() === FRAGEN.length) return ergebnis();
    var z = tab.children[aktiv], r;
    z.firstChild.focus({ preventScroll: true });
    r = z.getBoundingClientRect();
    if (r.bottom > innerHeight - 20 || r.top < 80) hin(z, 'center');
  }

  function ergebnis() {
    var punkte = [0, 0, 0, 0, 0, 0], offen = [[], [], [], [], [], []], start = 0, i;
    FRAGEN.forEach(function (f, i) { var w = f.a[wahl[i]][1]; punkte[f.p] += w; if (w < 2) offen[f.p].push(f.todo); });
    for (i = 1; i < 6 && !start; i++) if (punkte[i] < 2) start = i;
    for (i = 1; i < 6 && !start; i++) if (punkte[i] < 4) start = i;
    var n = offen.reduce(function (s, o) { return s + o.length; }, 0);
    $('ergTitel').textContent = start ? 'Fangen Sie mit ' + ERSTE[start] + ' an.' : 'Bei Ihnen steht alles.';
    $('ergText').textContent = !start
      ? 'Sie haben in allen fünf Phasen die beste Antwort gewählt. Jetzt lohnt sich Werbung, damit mehr Therapeuten Ihre Praxis kennenlernen.'
      : (n === 1 ? 'Eine Aufgabe ist noch offen.' : n + ' Aufgaben sind noch offen.') + ' Sie stehen jetzt unten in der passenden Phase, zum Abhaken.';
    $('ergLos').textContent = start ? 'Zur ersten Aufgabe' : 'Vorlagen ansehen';
    $('ergLos').href = '#phase-' + (start || 1);
    for (i = 1; i < 6; i++) {
      var ph = $('phase-' + i), todo = ph.querySelector('.todo');
      ph.dataset.stand = punkte[i] === 4 ? 'steht' : punkte[i] >= 2 ? 'halb' : 'offen';
      todo.textContent = ''; todo.hidden = !offen[i].length;
      offen[i].forEach(function (t) {
        var li = el('li'), l = el('label'), c = el('input'); c.type = 'checkbox';
        c.addEventListener('change', staende);
        l.appendChild(c); l.appendChild(el('span', '', t)); li.appendChild(l); todo.appendChild(li);
      });
      ph.open = i === (start || 1);
    }
    $('ergebnis').hidden = false;
    staende();
    $('ergebnis').focus({ preventScroll: true });
    hin($('ergebnis'), 'center');
  }
  /* Abgehakte Aufgaben ändern den Stand der Phase und oben den Gesamtstand. */
  function staende() {
    var zu = 0, alle = 0;
    for (var i = 1; i < 6; i++) {
      var ph = $('phase-' + i), c = [].slice.call(ph.querySelectorAll('.todo input')), f = c.filter(function (x) { return x.checked; }).length;
      var s = STAND[f === c.length ? 'steht' : f ? 'halb' : ph.dataset.stand], em = ph.querySelector('.ph-stand'), l = document.querySelector('[data-l="' + i + '"]');
      em.textContent = l.textContent = s[0]; em.className = 'ph-stand tag ' + s[1]; l.className = s[1];
      zu += f; alle += c.length;
    }
    $('eStand').textContent = alle === zu ? 'Alles erledigt' : zu + ' von ' + alle + ' Aufgaben erledigt';
    $('eStand').className = 'tag ' + (alle === zu ? 'gruen' : 'gelb');
  }
  $('ergNeu').addEventListener('click', function () {
    wahl = []; aktiv = 0; $('ergebnis').hidden = true;
    document.querySelectorAll('.todo').forEach(function (t) { t.textContent = ''; t.hidden = true; });
    document.querySelectorAll('.ph-stand, [data-l]').forEach(function (e) { e.textContent = ''; });
    malen(); hin($('check'));
  });
  $('ergDruck').addEventListener('click', function () { print(); });

  /* Zum Drucken alle Phasen aufklappen, danach wieder wie vorher. */
  var vorher = [];
  addEventListener('beforeprint', function () { vorher = [].map.call(document.querySelectorAll('.ph'), function (d) { var o = d.open; d.open = true; return o; }); });
  addEventListener('afterprint', function () { [].forEach.call(document.querySelectorAll('.ph'), function (d, i) { d.open = vorher[i]; }); });

  /* Verweise auf eine Phase klappen sie auf. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#phase-"]');
    if (!a) return;
    var ziel = document.querySelector(a.getAttribute('href'));
    if (ziel) { e.preventDefault(); ziel.open = true; hin(ziel); ziel.querySelector('summary').focus({ preventScroll: true }); }
  });

  /* Stellenanzeige */
  function zahl(id) { var v = $(id).value.replace(/\s|€/g, '').replace(/[.,]\d{1,2}$/, '').replace(/\D/g, ''); return v ? parseInt(v, 10) : null; }
  function schoen(z) { return z.toLocaleString('de-DE'); }
  function anzeige() {
    var von = zahl('bVon'), bis = zahl('bBis'), tel = $('bTel').value.trim();
    var geld = von && bis ? schoen(Math.min(von, bis)) + ' bis ' + schoen(Math.max(von, bis)) + ' €' : von || bis ? (von ? 'ab ' : 'bis ') + schoen(von || bis) + ' €' : '[von] bis [bis] €';
    $('bText').textContent = $('bSatz').value + '\n\n' +
      $('bBeruf').value + ' (m/w/d) in ' + ($('bOrt').value.trim() || '[Ort]') + '\n' +
      geld + ' brutto im Monat in Vollzeit\n\n' +
      ($('bGrund').value.trim() || '[Ihr bester Grund]') + '\n\n' +
      'Du brauchst keinen Lebenslauf. Schick uns deinen Namen und deine Nummer an ' + (tel || '[Nummer]') + '. Wir rufen dich spätestens am nächsten Werktag an.';
  }
  $('bau').addEventListener('input', anzeige);

  /* Rechner */
  function rechnen() {
    var g = zahl('rGeld'), k = zahl('rKlick'), b = zahl('rBew'), s = zahl('rGes'), e = zahl('rEin');
    var aus = $('rAus'); aus.textContent = '';
    function zeile(wert, text) { var p = el('p', 'rech-z'); p.appendChild(el('b', '', wert)); p.appendChild(el('span', '', text)); aus.appendChild(p); }
    var fehler = b !== null && ((k !== null && b > k) || (s !== null && s > b)) || (s !== null && e !== null && e > s);
    if (fehler) { aus.appendChild(el('p', '', 'Bitte prüfen Sie die Zahlen. Es kann nicht mehr Bewerbungen als Klicks, mehr Gespräche als Bewerbungen oder mehr Einstellungen als Gespräche geben.')); return; }
    if (b === null || (g === null && k === null && s === null)) { aus.appendChild(el('p', '', 'Hier erscheint Ihre Auswertung, sobald Bewerbungen und eine weitere Zahl eingetragen sind.')); return; }
    if (g !== null && b) zeile(schoen(Math.round(g / b)) + ' €', 'je Bewerbung');
    if (g !== null && e) zeile(schoen(Math.round(g / e)) + ' €', 'Werbekosten je Einstellung');
    if (k && b) zeile('1 von ' + schoen(Math.round(k / b)), 'Klicks wird zur Bewerbung');
    if (s !== null && b) zeile(s + ' von ' + b, b === 1 ? 'Bewerbung führte zum Gespräch' : 'Bewerbungen führten zum Gespräch');
    var rat;
    if (!b) rat = k ? 'Es wird geklickt, aber niemand bewirbt sich. Machen Sie zuerst den Handy-Test in Phase 3.' : 'Noch keine Bewerbung. Prüfen Sie zuerst die Anzeige in Phase 2.';
    else if (s !== null && s < b / 2) rat = 'Mehr als die Hälfte der Bewerber kommt nicht bis zum Gespräch. Rufen Sie früher an, der Leitfaden steht in Phase 4. Passten die Bewerber nicht, schärfen Sie die Anzeige.';
    else if (s && e === 0) rat = 'Die Gespräche finden statt, aber niemand unterschreibt. Fragen Sie die letzten Bewerber nach dem Grund und vergleichen Sie Ihr Angebot in Phase 1.';
    else rat = 'Notieren Sie diese Zahlen und vergleichen Sie sie mit dem nächsten Monat.';
    aus.appendChild(el('p', 'rat', rat));
  }
  $('rechner').addEventListener('input', rechnen);

  /* Kopieren */
  document.querySelectorAll('.kopieren').forEach(function (k) {
    var name = k.textContent;
    k.addEventListener('click', function () {
      var q = $(k.dataset.kopie);
      var text = q.tagName === 'OL' ? [].map.call(q.children, function (l, i) { return (i + 1) + '. ' + l.textContent.trim(); }).join('\n') : q.textContent;
      function gut(ok) { k.textContent = ok ? 'Kopiert' : 'Bitte Text markieren und kopieren'; setTimeout(function () { k.textContent = name; }, 2200); }
      function alt() {
        var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
        var ok = false; try { ok = document.execCommand('copy'); } catch (x) {} t.remove(); gut(ok);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { gut(true); }, alt); else alt();
    });
  });

  anzeige(); beruf(); malen();
  if (/^#phase-[1-5]$/.test(location.hash)) $(location.hash.slice(1)).open = true;
})();
