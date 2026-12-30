// Kalles Superkräfte (Marc, 30.12.2026): Er fliegt durchs Bild, krabbelt am Rand hoch, seilt sich ab und schleppt Akten.
// Dieselbe Datei läuft im CRM und auf beiden Websites (dort kalle-kraft.js), also nur hier ändern und kopieren. Bilder: kraft-*.webp, gebaut mit film/kalle/held.sh.
// Er stört nie beim Arbeiten: Die Ebene lässt jeden Klick durch, er wartet, bis niemand tippt, und bricht ab, sobald ein Fenster aufgeht. Bei „wenig Bewegung“ (unter Windows heißt das „Animationseffekte aus“) kommt von selbst nichts, auf ausdrücklichen Wunsch schon.
// ecke: Kalle unten rechts, der so lange unsichtbar ist. darf: ist gerade Platz für eine Vorführung? bild: Adresse eines Streifens. erst, alle: Sekunden bis zur ersten und ungefähr bis zur nächsten (mal mehr, mal weniger), max: höchstens so viele je Besuch, merker: Name im Speicher.
self.KALLEKRAFT = ({ ecke, darf = () => true, bild = n => `kraft-${n}.webp`, wurzel = document.body, z = 60, erst = 30, alle = 600, max = 99, merker = '' }) => {
  const ALLE = ['flug', 'wand', 'seil', 'last'], ruhig = matchMedia('(prefers-reduced-motion:reduce)'), warte = ms => new Promise(r => setTimeout(r, ms));
  let lauf = null, tat = 0, nr = Math.random() * 4 | 0, n = 0, dran = Date.now() + erst * 1e3;
  try { if (merker) nr = +(localStorage.getItem(merker) ?? nr) || 0 } catch (e) {}
  // Scrollen zählt nicht als Arbeit, sonst käme er bei jemandem, der liest, nie dran.
  for (const t of ['keydown', 'pointerdown']) addEventListener(t, () => { tat = Date.now() }, { passive: true, capture: true });
  const neu = (t, css, dazu) => { const e = document.createElement(t); e.style.cssText = css; dazu?.append(e); return e };

  // Eine Figur: außen Ort und Größe, innen der Streifen mit sechs Bildern
  function figur(L, name, g, takt, links) {
    const e = neu('div', `position:absolute;left:0;top:0;width:${g}px;height:${g}px;will-change:transform;filter:drop-shadow(0 ${g / 24 | 0}px ${g / 14 | 0}px #0b102038)`, L), k = neu('div', `width:100%;height:100%;overflow:hidden;${links ? 'transform:scaleX(-1)' : ''}`, e), b = neu('img', 'display:block;width:600%;height:100%;max-width:none', k);
    b.alt = ''; b.src = bild(name); e.beine = b.animate([{ transform: 'none' }, { transform: 'translateX(-100%)' }], { duration: takt, iterations: 1 / 0, easing: 'steps(6)' }); return e;
  }
  const weg = (e, bilder, ms, easing = 'linear') => e.animate(bilder.map(([x, y, r = 0, s = 1, offset, ease]) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`, ...(offset == null ? {} : { offset }), ...(ease ? { easing: ease } : {}) })), { duration: ms, easing, fill: 'both' }).finished;
  // Funken, wenn er sich verwandelt oder landet
  function funken(L, x, y, g) {
    const F = ['#ffc22e', '#3470d6', '#33c2d6', '#ffc22e'], r = neu('div', `position:absolute;left:${x - g / 2}px;top:${y - g / 2}px;width:${g}px;height:${g}px;border-radius:50%;border:${g / 14}px solid #ffc22e`, L);
    r.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }).finished.then(() => r.remove(), () => {});
    for (let i = 0; i < 12; i++) { const w = i / 12 * 6.283 + Math.random() * .4, d = g * (.55 + Math.random() * .4), s = neu('i', `position:absolute;left:${x - 4}px;top:${y - 4}px;width:${6 + i % 3 * 2}px;height:${6 + i % 3 * 2}px;border-radius:${i % 2 ? '50%' : '2px'};background:${F[i % 4]}`, L); s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(w) * d}px,${Math.sin(w) * d}px) rotate(200deg) scale(.3)`, opacity: 0 }], { duration: 560 + Math.random() * 260, easing: 'cubic-bezier(.1,.8,.4,1)', fill: 'both' }).finished.then(() => s.remove(), () => {}) }
  }
  // Fahrtwind hinter ihm
  function wind(L, x, y, b, nachLinks) { const s = neu('i', `position:absolute;left:${x}px;top:${y}px;width:${b}px;height:3px;border-radius:3px;background:linear-gradient(${nachLinks ? 90 : 270}deg,#5b8df0cc,#5b8df000)`, L); s.animate([{ opacity: .9, transform: 'none' }, { opacity: 0, transform: `translateX(${nachLinks ? b * .7 : -b * .7}px) scaleX(.3)` }], { duration: 620, easing: 'ease-out', fill: 'both' }).finished.then(() => s.remove(), () => {}) }

  const KRAFT = {
    // Start in der Ecke, einmal groß quer durchs Bild und im Bogen zurück
    async flug({ L, W, H, ex, ey, g, halt }) {
      const G = Math.min(g * 1.5, W * .62), e1 = figur(L, 'flug', g, 480, true), wi = setInterval(() => { for (const f of L.querySelectorAll('[data-flug]')) { const q = f.getBoundingClientRect(), li = f.dataset.flug === 'l'; if (q.right > 0 && q.left < W) wind(L, li ? q.right - q.width * .15 : q.left - q.width * .3, q.top + q.height * (.2 + Math.random() * .5), q.width * .5, li) } }, 70);
      try {
        e1.dataset.flug = 'l'; await weg(e1, [[ex - g / 2, ey - g / 2, 40, .5], [ex - g * .9, ey - g * 1.1, 34, 1, .28], [-g * 1.3, H * .16, 6, 1.1]], 1500, 'cubic-bezier(.5,.05,.8,.6)'); if (halt()) return; e1.remove();
        const y = H * .3, e2 = figur(L, 'flug', G, 480); e2.dataset.flug = 'r'; await weg(e2, [[-G * 1.1, y + H * .16, -10], [W * .22, y - H * .02, -4], [W * .5, y + H * .05, 4], [W * .78, y - H * .02, -6], [W + G * .2, y - H * .14, -12]], Math.min(3400, 1500 + W * 1.3)); if (halt()) return; e2.remove(); await warte(250);
        const e3 = figur(L, 'flug', g, 480, true); e3.dataset.flug = 'l'; await weg(e3, [[W + g * .2, H * .1, -20, 1], [W * .62, H * .3, -34, 1], [Math.max(W * .55, ex - g * 2), ey - g * 1.2, -60, .9]], 1000, 'ease-in'); if (halt()) return; e3.remove();
        const e4 = figur(L, 'flug', g, 480); e4.dataset.flug = 'r'; await weg(e4, [[Math.max(W * .55, ex - g * 2), ey - g * 1.2, 50, .9], [ex - g / 2, ey - g / 2, 14, .55]], 420, 'ease-out');
      } finally { clearInterval(wi) }
    },
    // Hangelt sich rechts am Rand nach oben, schaut kurz und rutscht wieder herunter
    async wand({ L, W, H, ex, ey, g, halt }) {
      const x = W - g * .85, unten = ey - g * .55, oben = Math.max(8, H * .1), e = figur(L, 'wand', g, 620), st = Math.max(3, Math.round((unten - oben) / (g * .42))), b = [];
      await weg(e, [[ex - g / 2, unten + g * .1, 0, .6], [x, unten, 0, 1]], 300, 'cubic-bezier(.2,1.5,.5,1)');
      for (let i = 0; i <= st; i++) b.push([x, unten + (oben - unten) * i / st, i % 2 ? 3 : -3, 1, i / st, 'cubic-bezier(.5,0,.2,1)']);
      await weg(e, b, st * 330); if (halt()) return; e.beine.playbackRate = .35; await weg(e, [[x, oben, -3], [x, oben - 4, 5], [x, oben, -4]], 1100, 'ease-in-out'); if (halt()) return; e.beine.pause();
      await weg(e, [[x, oben, 0], [x, oben + g * .15, 6, 1, .25], [x, unten, 2]], 900, 'cubic-bezier(.5,0,.9,.6)');
    },
    // Lässt sich kopfüber am Seil herunter, pendelt, winkt und zischt wieder hoch
    async seil({ L, W, H, g, halt }) {
      const x = W * (W < 700 ? .3 : .3 + Math.random() * .3), t = Math.max(g * .3, Math.min(H * .34, H - g * 1.6)), e = figur(L, 'seil', g, 900), s = neu('i', `position:absolute;left:calc(50% - 1.5px);bottom:84%;width:3px;height:${H + g}px;background:#e9eef6;box-shadow:0 0 0 1px #22334d40`, e); e.style.transformOrigin = '50% -160%';
      const p = (y, r) => [x - g / 2, y, r];
      await weg(e, [[...p(-g * 1.1, 0), 1, 0, 'cubic-bezier(.4,0,.4,1)'], [...p(t * .55, 2), 1, .4, 'cubic-bezier(.6,0,.3,1)'], [...p(t * .5, -2), 1, .5, 'cubic-bezier(.5,0,.2,1.3)'], [...p(t, 0), 1, 1]], 2100); if (halt()) return;
      await weg(e, [p(t, 0), p(t, 5), p(t + 4, 0), p(t, -5), p(t + 4, 0), p(t, 3), p(t, 0)], 3600, 'ease-in-out'); if (halt()) return;
      await weg(e, [[...p(t, 0), 1, 0, 'ease-out'], [...p(t + g * .16, 0), 1, .3, 'cubic-bezier(.6,0,1,.5)'], [...p(-g * 1.2, 0), 1, 1]], 900); s.remove();
    },
    // Trägt einen Stapel Akten von links bis in seine Ecke
    async last({ L, W, ex, ey, g, halt }) {
      const G = g * 1.3, y = ey + g * .27 - G * .955, z = ex - G * .52, ms = Math.max(2600, Math.min(7500, (z + G) * 6.5)), e = figur(L, 'last', G, 640); await weg(e, [[-G, y], [z, y]], ms); if (halt()) return;
      await weg(e, [[z, y, 0, 1], [z, y - G * .05, -3, 1.04], [z, y + G * .1, 0, .7]], 420, 'ease-in');
    }
  };

  // Spielt eine Kraft ab. Ohne Namen ist die nächste an der Reihe. bitte: jemand hat danach gefragt, dann auch bei offenem Chat.
  async function los(name, bitte) {
    if (lauf || !bitte && (ruhig.matches || !darf())) return false;
    if (!KRAFT[name]) { name = ALLE[nr++ % ALLE.length]; try { if (merker) localStorage.setItem(merker, nr % ALLE.length) } catch (e) {} }
    const ich = lauf = { aus: false }, probe = new Image(); probe.src = bild(name); try { await probe.decode() } catch (e) { lauf = null; return false }
    if (ich.aus || !bitte && !darf()) { lauf = null; return false }
    const b = ecke(), q = b?.getBoundingClientRect(), da = !!q?.width, W = document.documentElement.clientWidth, H = innerHeight, g = W < 700 ? 150 : 200, ex = da ? q.left + q.width / 2 : W - 60, ey = da ? q.top + q.height / 2 : H - 70;
    const L = ich.L = neu('div', `position:fixed;inset:0;z-index:${z};overflow:hidden;pointer-events:none;contain:strict`, wurzel); L.className = 'kraft'; L.dataset.kraft = name; L.setAttribute('aria-hidden', 'true');
    const wache = setInterval(() => { if (!bitte && !darf()) stopp() }, 150), halt = () => ich.aus;
    try { if (da) b.style.opacity = 0; funken(L, ex, ey, g * .7); await warte(120); await KRAFT[name]({ L, W, H, ex, ey, g, halt }) } catch (e) { if (e.name !== 'AbortError') console.warn('Kalle:', e.message) }
    clearInterval(wache); const c = ecke(); if (b) b.style.opacity = ''; if (c) c.style.opacity = '';
    if (!ich.aus) { funken(L, ex, ey, g * .7); c?.animate([{ transform: 'translateY(-26px) scale(.9)' }, { transform: 'scale(1.12,.86)', offset: .45 }, { transform: 'scale(.96,1.05)', offset: .7 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); await warte(850) }
    L.remove(); lauf = null; dran = Date.now() + alle * (700 + Math.random() * 600); return !ich.aus;
  }
  function stopp() { if (!lauf || lauf.aus) return; lauf.aus = true; const L = lauf.L; if (!L) return; L.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' }).finished.then(() => { for (const a of L.getAnimations({ subtree: true })) a.cancel() }, () => {}) }
  // Bittet jemand im Chat um eine Superkraft, legt er los und sagt einen Satz dazu. Sonst null, dann ist es eine normale Frage.
  const WAS = [[/\b(super ?-?man|flieg(e|st|en)?)\b/, 'flug'], [/\b(spider ?-?man|abseil\w*|seile?n? dich)\b/, 'seil'], [/\b(kletter\w*|krabb?e?l\w*)\b/, 'wand'], [/\b(schlepp\w*|arbeitstier)\b/, 'last'], [/\bsuper ?-?(kraft|held)|\bsuper ?-?kräfte|\braste? (mal )?(richtig )?aus\b|\bausrasten\b/, '']];
  function wunsch(q, sie) {
    const s = String(q).toLowerCase(), w = s.length < 60 && !/leads?\b|bewerb|termin|aufgabe|praxis|anzeige|kunde|website/.test(s) && WAS.find(x => x[0].test(s)); if (!w) return null;
    los(w[1], 1); return sie ? 'Klar, schauen Sie hin.' : 'Klar, schau hin.';
  }
  setInterval(() => { if (!lauf && n < max && Date.now() > dran && Date.now() - tat > 2000 && !document.hidden && darf()) { n++; los() } }, 1000);
  return { los, stopp, wunsch, laeuft: () => !!lauf };
};
