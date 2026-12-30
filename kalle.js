/* kalle.js: Kalle winkt einmal, sobald er ganz zu sehen ist, und nochmal beim Antippen.
   Dazu der Chat und seine Superkräfte. Die Antworten kommen von /api/kalle (Repo marc-server, web/kalle.js). */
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

  /* Antippen öffnet den Chat */
  var kh = document.getElementById('kh');
  if (!kh) return;
  /* Nur für die Vorschau: ersetzt den Server durch Probedaten. Auf der Website gibt es das nicht. */
  const P = window.trKalleProbe || {};
  const fenster = kh.querySelector('.kh-fenster'), knopf = kh.querySelector('.kh-knopf'), lauf = document.getElementById('khLauf'), form = document.getElementById('khFrage'), feld = document.getElementById('khText');
  const zeige = auf => { fenster.hidden = !auf; knopf.setAttribute('aria-expanded', auf); if (auf && matchMedia('(hover:hover)').matches) feld.focus({ preventScroll: true }); };
  knopf.addEventListener('click', () => zeige(fenster.hidden));
  kh.querySelector('.kh-zu').addEventListener('click', () => { zeige(false); knopf.focus(); });
  fenster.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.target !== '_blank') zeige(false); });
  kh.addEventListener('keydown', e => { if (e.key === 'Escape' && !fenster.hidden) { zeige(false); knopf.focus(); } });

  /* Feste Antworten, sie kosten kein Guthaben. Reihenfolge wie FEST_THERA in web/kalle.js auf dem Server. */
  const FEST = [
    ['Zu Beginn zahlen Sie einmalig die Einrichtung, danach ein Honorar je Einstellung. Laufende Gebühren gibt es nicht. Dazu kommt das Werbebudget von 750 bis 1.500 € im Monat, das direkt an Meta geht. Ihr genaues Angebot bekommen Sie nach dem kostenlosen Check.', 'CHECK'],
    ['Die ersten qualifizierten Bewerbungen kommen in der Regel nach 2 bis 3 Wochen. Bis zur Besetzung dauert es erfahrungsgemäß 4 bis 8 Wochen, je nach Region und Anforderungen.'],
    ['Dann bekommen Sie Ihre Zahlung an uns zurück. Nur das Werbebudget ist davon ausgenommen, das geht direkt an Meta.'],
    ['Das finden wir heraus. Welche Fachrichtung hat Ihre Praxis, und in welchem Ort suchen Sie?']
  ];
  const STAND = { netz: 'Kalle sieht im Internet nach. Das dauert ein paar Sekunden.' };
  let sitzung = '', getippt = [], voll = false, kraft = null;
  const el = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; };
  const dazu = e => { lauf.append(e); lauf.scrollTop = e.classList.contains('kh-a') ? e.offsetTop - lauf.offsetTop - 10 : lauf.scrollHeight; return e; };
  const link = (t, h, neu) => { const a = el('a', '', t); a.href = h; if (neu) { a.target = '_blank'; a.rel = 'noopener nofollow'; } return a; };
  const hoch = () => { feld.style.height = '46px'; feld.style.height = Math.min(120, feld.scrollHeight + 2) + 'px'; };
  /* Der Server schickt erst, was Kalle gerade macht, und als letzte Zeile die Antwort. */
  async function holen(o, zeig) {
    const x = await fetch('/api/kalle', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream, application/json' }, body: JSON.stringify(o), signal: AbortSignal.timeout(100000) });
    if (!/event-stream/.test(x.headers.get('content-type') || '')) return x.json();
    let a = {}, rest = ''; const l = x.body.getReader(), d = new TextDecoder();
    for (;;) { const { done, value } = await l.read(); if (done) return a; rest += d.decode(value, { stream: true }); const z = rest.split('\n\n'); rest = z.pop(); for (const y of z) { const j = JSON.parse(y.replace(/^data: /, '')); if (j.st) zeig(j.st); else a = j; } }
  }
  /* Alles kommt als Text in die Seite, nie als HTML. */
  function antwort(a) {
    const n = el('p', 'kh-n kh-a', a.t), v = el('div', 'kh-vor'), q = (a.q || []).filter(x => /^https?:\/\//.test(x.u)); lauf.append(n);
    if (q.length) { const d = el('div', 'kh-quellen', q.length > 1 ? 'Quellen' : 'Quelle'); for (const x of q) d.append(link((x.t ? x.t + ', ' : '') + x.u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0], x.u, 1)); lauf.append(d); }
    if (a.se && /^\/[a-z#/-]*$/.test(a.se[0])) v.append(link(a.se[1], a.se[0]));
    if (a.k === 'CHECK' && a.se?.[0] !== '/kennenlernen') v.append(link('Kostenlosen Check machen', '/kennenlernen'));
    if (a.k === 'HILFE') v.append(link('Kostenlosen Check machen', '/kennenlernen'), link('E-Mail schreiben', 'mailto:info@thera-recruiting.de'));
    if (v.childElementCount) lauf.append(v); lauf.scrollTop = n.offsetTop - lauf.offsetTop - 10;
  }
  async function fragen(t, f) {
    t = t.trim(); if (!t || voll) return; lauf.querySelector('.kh-vor')?.remove(); dazu(el('p', 'kh-n kh-d', t));
    const kr = f == null && kraft?.wunsch(t, 1); if (kr) return antwort({ t: kr });
    voll = true; const st = dazu(el('p', 'kh-st', 'Kalle denkt nach.')); let a;
    if (f != null) { await new Promise(r => setTimeout(r, 500)); a = { t: FEST[f][0], k: FEST[f][1] }; getippt.push(f); }
    else { const o = { q: t, s: sitzung, f: getippt }; try { a = P.frage ? await P.frage(o) : await holen(o, x => { st.textContent = STAND[x] || st.textContent; }); } catch (e) { a = {}; } }
    st.remove(); voll = false; if (a.s) sitzung = a.s;
    antwort(a.t ? a : { t: a.viel ? 'Sie fragen schneller, als ich denken kann. Machen Sie kurz Pause oder schreiben Sie uns direkt.' : 'Frei antworten kann ich gerade nicht, mein Akku lädt. Marc hilft Ihnen direkt weiter.', k: 'HILFE' });
  }
  lauf.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) fragen(b.textContent, +b.dataset.f); });
  form.addEventListener('submit', e => { e.preventDefault(); if (voll) return; const t = feld.value; feld.value = ''; hoch(); fragen(t); });
  feld.addEventListener('input', hoch);
  feld.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });

  /* Superkräfte (kalle-kraft.js, dieselbe Datei wie kraft.js im CRM): nach 14 Sekunden die erste, dann alle 50, höchstens vier je Seite. Nie über Menü, Chat, Cookie-Fenster oder einem Formular. */
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const s = document.createElement('script'); s.src = P.kraft || '/kalle-kraft.js?v=1';
  s.onload = () => { kraft = window.KALLEKRAFT({ ecke: () => knopf, z: 8500, bild: n => (P.bilder || '/img/kalle/') + 'kraft-' + n + '.webp', darf: () => alle.classList.contains('da') && !!knopf.getClientRects().length && fenster.hidden && !document.querySelector('.mob.open,dialog[open]') && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || ''), erst: 14, alle: 50, max: 4 }); if (P.bereit) P.bereit(kraft); };
  document.head.append(s);
})();
