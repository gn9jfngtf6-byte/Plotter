// ═════════════════════════════════════════════════════════════════
// MODUL 100b: Rechenwege der Einführung in Funktionen (zu 100_fun.js, ohne DOM)
//
// Schritte {k, s, sc} wie bei 93b_exp_docs.js: k 'h' Überschrift, 'p' Text (**fett**, $Formel$), 'e' Formelzeile,
// 'res' Ergebnis, 'note' Hinweis, 'tab' Tabelle; sc = Farbbuchstabe, wenn die Zeile auch im Bild erscheint.
//   Fun.st.map(Fx, x0, step, n)     Zuordnung und Wertetabelle: Einsetzen Schritt für Schritt, Schreibweisen, Punkte
//   Fun.st.bars(Fx, h, bars)        Balken über den Stellen: Stellen im Abstand h, Werte, h → 0 ergibt den Graphen
//   Fun.st.def(Fx, P, x0, x1, t)    Funktionsbegriff: Definitionsbereich, Wertebereich, Nullstellen, y-Achsenabschnitt, Monotonie, senkrechte Gerade
//   Fun.st.app(A, Fx, x)            Anwendung: Grössen, Einheiten, Ablesen, Änderung
// Fun.doc(r) → SV.Doc, Fun.sceneLines(r) → Zeilen im Bild
// ═════════════════════════════════════════════════════════════════
(function () {
  const E = Dif.E, { DOC, fmtT } = Dif;
  const T = q => E.qTex(q);
  const nv = (v, d) => fmtT(v, d === undefined ? 4 : d);
  const mkSt = () => { const st = []; const f = k => (s, sc) => { st.push({ k, s, sc }); }; return { st, h: f('h'), p: f('p'), e: f('e'), res: f('res'), note: f('note'), tab: (head, rows) => { st.push({ k: 'tab', head, rows }); } }; };
  const niceX = x => Fun.numTex(x);

  // ───────── Zuordnung und Wertetabelle ─────────
  function map(Fx, x0, step, n, x1) {
    // tr70: Stellen von x0 bis x1 im Abstand step (n Stellen); step 0: der Graph
    const B = mkSt(); if (x1 === undefined) x1 = x0 + (n - 1) * step;
    const niceX = v => String(Math.round(v * 1e6) / 1e6 + 0);                         // Dezimalzahlen wie in der Tabelle
    B.p('**Funktion = eindeutige Zuordnung:** Eine Funktion $f$ ordnet **jeder** Zahl $x$ aus dem Definitionsbereich **genau eine** Zahl $y=f(x)$ zu. Die Rechenvorschrift sagt, wie aus $x$ der Wert $y$ entsteht.');
    B.e('f(x)=' + Fx.tex, 'b');
    if (!(step > 0)) {
      B.p('**Abstand 0:** Zwischen $' + niceX(x0) + '$ und $' + niceX(x1) + '$ liegen unendlich viele Stellen. Die Punkte $(x\\,|\\,f(x))$ liegen so dicht, dass sie eine durchgehende Kurve bilden – das ist der **Graph** von $f$.');
      B.res('Der Graph ist die Menge aller Punkte $(x\\,|\\,f(x))$');
      return { title: 'Zuordnung und Wertetabelle', st: B.st };
    }
    const pick = i => Fun.rowD(Fx, Math.round((x0 + i * step) * 1e9) / 1e9);                  // Dezimalzahlen (−3.75 statt −15/4)
    const rows = n <= 12 ? Array.from({ length: n }, (q, i) => pick(i)) : [0, 1, 2, 3, 4].map(pick).concat([null], [n - 4, n - 3, n - 2, n - 1].map(pick));
    B.p('**Wertetabelle:** Man wählt Stellen $x$ (hier von $' + niceX(x0) + '$ bis $' + niceX(x1) + '$ im Abstand $' + niceX(step) + '$) und setzt jede in die Vorschrift ein. Das Einsetzen Schritt für Schritt:');
    rows.filter(r => r).slice(0, 4).forEach(r => { if (r.ok) B.e('f(' + r.xT + ')=' + (r.sub ? r.sub + '=' : '') + r.yT, 'g'); else B.e('f(' + r.xT + ')\\ \\text{ist nicht definiert}', 'r'); });
    B.tab(['$x$'].concat(rows.map(r => (r ? '$' + r.xT + '$' : '…'))), [['$f(x)$'].concat(rows.map(r => (r ? '$' + r.yT.replace(/^\\approx\s*/, '') + '$' : '…')))]);
    B.p('**Schreibweisen:** $f(x)=\\ldots$ (Funktionsgleichung), $y=f(x)$, $x\\mapsto f(x)$ (Zuordnungspfeil). Die Zahl $x$ heisst **Argument** oder Stelle, $f(x)$ **Funktionswert**.');
    B.p('**Punkte im Koordinatensystem:** Jede Zeile der Tabelle ist ein Punkt $(x\\,|\\,f(x))$: $x$ nach rechts, $f(x)$ nach oben. Alle Punkte zusammen bilden den **Graphen** von $f$.');
    const r0 = rows.find(r => r && r.ok);
    if (r0) B.e('(x\\,|\\,f(x))=(' + r0.xT + '\\,|\\,' + r0.yT + ')', 'v');
    B.p('**Dichter auswerten:** Im Abstand $' + niceX(step) + '$ sind es $' + n + '$ Stellen. Je kleiner der Abstand, desto mehr Punkte füllen das Intervall – bei Abstand $0$ entsteht der Graph.');
    B.res('Zu jedem $x$ gehört genau ein Funktionswert $f(x)$; die Wertetabelle entsteht durch Einsetzen, der Graph aus den Punkten $(x\\,|\\,f(x))$');
    return { title: 'Zuordnung und Wertetabelle', st: B.st };
  }

  // ───────── Balken über den Stellen ─────────
  function bars(Fx, h, bs) {
    const B = mkSt(), shown = (bs || []).filter(b => b.ok);
    B.e('f(x)=' + Fx.tex, 'b');
    if (!(h > 0)) {
      B.p('**Abstand 0:** Es gibt unendlich viele Stellen; die Balken rücken so dicht zusammen, dass nur noch ihre oberen Enden sichtbar sind – das ist der **Graph** der Funktion, eine durchgehende Kurve.');
      B.res('Der Graph ist die Menge aller Punkte $(x\\,|\\,f(x))$');
      return { title: 'Balken über den Stellen', st: B.st };
    }
    B.p('**Stellen im Abstand** $h=' + niceX(h) + '$: Über jeder Stelle $x=k\\cdot h$ steht ein Balken von der $x$-Achse bis zur Höhe $f(x)$. Ein negativer Wert gibt einen Balken nach unten.');
    B.e('x=\\ldots,\\ ' + [-1, 0, 1, 2].map(k => niceX(k * h)).join(',\\ ') + ',\\ \\ldots', 'v');
    const ex = shown.filter(b => Math.abs(b.x) <= 2.5 * h + 1e-9).slice(0, 4);
    ex.forEach(b => B.e('f(' + niceX(b.x) + ')=' + nv(b.y, 3), 'g'));
    B.p('**Je kleiner der Abstand,** desto mehr Balken: Bei $h=' + niceX(h) + '$ sind es im Bild ' + shown.length + '. Lässt man $h$ gegen $0$ gehen, verschmelzen die Balkenenden zur Kurve.');
    B.e('h\\to0\\colon\\ \\text{Balkenenden} \\to \\text{Graph}', 'o');
    B.res('Der Graph ist die Linie durch alle Balkenenden $(x\\,|\\,f(x))$ – für jede Stelle $x$ genau ein Punkt');
    return { title: 'Balken über den Stellen', st: B.st };
  }

  // ───────── Funktionsbegriff ─────────
  function def(Fx, P, x0, x1, t) {
    const B = mkSt(), ft = Fx.f(t);
    B.e('f(x)=' + Fx.tex, 'b');
    const R = Fun.dw(Fx);
    B.p('**Definitionsbereich** $D$: alle $x$, die man in die Vorschrift einsetzen darf – für die ganze Funktion, nicht nur im Bild. Verboten ist, durch $0$ zu teilen, die Wurzel aus einer negativen Zahl zu ziehen und den Logarithmus einer Zahl $\\le0$ zu bilden.');
    if (R) {
      const why = { ne0: c => 'Nenner: $' + c.tex + '\\ne0$', ge0: c => 'unter der Wurzel: $' + c.tex + '\\ge0$', gt0: c => 'im Logarithmus: $' + c.tex + '>0$', ne_val: c => '$' + c.tex + '\\ne' + c.val + '$', cos_ne0: c => 'beim Tangens: $\\cos(' + c.tex + ')\\ne0$' };
      const cs = R.conds.filter(c => why[c.kind]);
      if (cs.length) { B.p('**Bedingungen:**'); cs.forEach(c => { const t = why[c.kind](c); B.p(t.charAt(0).toUpperCase() + t.slice(1) + '.'); }); }   // je Bedingung eine Zeile: so bleibt jede für sich übersetzbar
      else B.p('Hier kommt keine dieser Rechnungen mit $x$ vor, also darf man jede Zahl einsetzen.');
      B.e('D=' + R.Dtex, 'r');
      B.p('**Wertebereich** $W$: alle Werte, die $f$ auf dem ganzen Definitionsbereich annimmt. Man findet ihn über den kleinsten und grössten Wert (Tief- und Hochpunkte) und über das Verhalten an den Rändern von $D$, bei Polstellen und für $x\\to\\pm\\infty$; ein Wert, dem sich der Graph nur annähert, gehört nicht dazu.');
      B.e('W=' + R.Wtex, 'r');
    } else B.p('**Wertebereich** $W$: alle Werte, die $f$ auf dem ganzen Definitionsbereich annimmt.');
    B.p('**y-Achsenabschnitt:** Der Graph schneidet die $y$-Achse bei $x=0$: ' + (P.yInt === null ? '$f(0)$ ist nicht definiert.' : ''));
    if (P.yInt !== null) B.e('f(0)=' + nv(P.yInt, 3), 'o');
    B.p('**Nullstellen:** Stellen $x$, an denen $f(x)=0$ ist, der Graph schneidet dort die $x$-Achse. ' + (P.zeros.length ? '' : 'Im Bild ist keine zu sehen.'));
    if (P.zeros.length) B.e(P.zeros.map((z, i) => 'x_' + (i + 1) + '=' + niceX(z)).join(',\\quad '), 'g');
    B.p('**Monotonie:** Wo der Graph von links nach rechts steigt, heisst $f$ **steigend**, wo er fällt, **fallend**. Zwischen den Abschnitten liegen Hoch- und Tiefpunkte.');
    const pl = Fun.polesIn(Fx, x0 - 1, x1 + 1), open = a => !isFinite(Fx.f(a)) || pl.some(q => Math.abs(q - a) < 1e-3);
    const br = (a, l) => (!open(a) ? (l ? '[' : ']') : (l ? ']' : '['));
    if (P.mono.length) B.e('\\text{im Bild: }' + P.mono.map(m => '\\text{' + (m.up ? 'steigt' : 'fällt') + ' auf } ' + br(m.a, true) + niceX(m.a) + ';\\,' + niceX(m.b) + br(m.b, false)).join(',\\ '), 'v');
    if (P.ext.length) B.e(P.ext.map(e => (e.kind === 'max' ? 'H' : 'T') + '(' + niceX(e.x) + '\\,|\\,' + nv(e.y, 3) + ')').join(',\\quad '), 'v');
    B.p('**Senkrechte-Geraden-Test:** Jede senkrechte Gerade $x=t$ trifft den Graphen einer Funktion **höchstens einmal** – zu jedem $x$ gehört ja nur ein Wert. ' + (isFinite(ft) ? 'Bei $x=' + niceX(t) + '$ ist das der Punkt $(' + niceX(t) + '\\,|\\,' + nv(ft, 3) + ')$.' : 'Bei $x=' + niceX(t) + '$ gibt es keinen Punkt (nicht definiert).'));
    B.note('Eine Kurve, die von einer senkrechten Geraden zweimal getroffen wird (z.B. ein Kreis), ist **kein** Funktionsgraph.');
    B.res(R ? '$D=' + R.Dtex + '$, $W=' + R.Wtex + '$; jede Stelle $x$ aus $D$ hat genau einen Funktionswert' : 'Definitionsbereich, Wertebereich, Nullstellen, y-Achsenabschnitt und Monotonie beschreiben den Graphen; jede Stelle hat genau einen Wert');
    return { title: 'Funktionsbegriff und Eigenschaften', st: B.st };
  }

  // ───────── Anwendung ─────────
  function app(A, Fx, x) {
    const B = mkSt(), y = Fx.f(x), y1 = Fx.f(x + A.step), xl = A.xlab.replace(/\\ \\text\{(.*?)\}/, ' $1'), fx = A.fn + '(' + A.xv + ')';
    B.st.push({ k: 'sit', s: A.descTex || A.desc, q: 'Welchen Wert hat $' + A.fn + '$ für $' + A.xv + '=' + nv(x, 2) + '$, und was bedeutet er?' });
    B.e(fx + '=' + Fun.subVar(Fx.tex, A.xv), 'b');
    B.p('**Ablesen:** Für $' + A.xv + '=' + nv(x, 2) + '$ liefert die Funktion den Wert $' + A.fn + '(' + nv(x, 2) + ')$. Im Bild: von $' + A.xv + '$ senkrecht zum Graphen, dann waagrecht zur Achse.');
    B.e(A.fn + '(' + nv(x, 2) + ')=' + nv(y, 3), 'g');
    B.p('**Bedeutung:** ' + A.say(x, y));
    if (isFinite(y1)) {
      B.p('**Änderung:** Geht $' + A.xv + '$ von $' + nv(x, 2) + '$ auf $' + nv(x + A.step, 2) + '$, ändert sich der Wert um');
      B.e(A.fn + '(' + nv(x + A.step, 2) + ')-' + A.fn + '(' + nv(x, 2) + ')=' + nv(y1, 3) + '-' + nv(y, 3) + '=' + nv(y1 - y, 3), 'o');
    }
    B.note('Achsen mit Grössen und Einheiten: waagrecht ' + xl + ', senkrecht ' + A.ylab.replace(/\\ \\text\{(.*?)\}/, ' $1').replace(/\\text\{|\}/g, '') + '. Nur Werte im sinnvollen Bereich ($' + A.xv + '\\ge0$) gehören zur Anwendung.');
    B.res(A.say(x, y));
    return { title: 'Anwendung: ' + A.name, st: B.st };
  }

  // ───────── Ausgabe ─────────
  function doc(r) {
    const d = DOC(); d.h(r.title);
    r.st.forEach(s => { if (s.k === 'h') d.h(s.s); else if (s.k === 'p') d.p(s.s); else if (s.k === 'e') d.e(s.s); else if (s.k === 'res') d.res(s.s); else if (s.k === 'note') d.note(s.s); else if (s.k === 'tab') d.b.push({ k: 'tab', head: s.head, rows: s.rows }); else if (s.k === 'sit') d.b.push({ k: 'sit', t: s.s, q: s.q || '' }); });
    return d;
  }
  function sceneLines(r) { return Dif.stLines(r); }
  Fun.st = { map, bars, def, app };
  Fun.doc = doc; Fun.sceneLines = sceneLines;
  Fun.mapDoc = (F, x0, s, n, x1) => doc(map(F, x0, s, n, x1)); Fun.barsDoc = (F, h, b) => doc(bars(F, h, b)); Fun.defDoc = (F, P, a, b, t) => doc(def(F, P, a, b, t)); Fun.appDoc = (A, F, x) => doc(app(A, F, x));
})();

// ───────── Gefässe füllen: Wie steigt das Wasser? (Option der Ansicht «Anwendungen mit Einheiten») ─────────
// Ein Gefäss besteht aus Teilen übereinander: {d: Höhe, r0: Radius unten, r1: Radius oben} in cm (r0 = r1: Zylinder, sonst Kegel/Kegelstumpf).
// Pro Sekunde fliessen q cm³ hinein: V(t) = q·t; der Wasserstand h(t) folgt aus dem Volumen bis zur Höhe h.
//   Fun.VES               Gefässe          Fun.vesGet(id)   Gefäss mit H, Vtot, T und Teilen (y0, V0, Vp)
//   Fun.vesVol(G, h)      Volumen bis h    Fun.vesH(G, V)   Höhe zum Volumen V    Fun.vesAt(G, t)   Zustand nach t Sekunden
//   Fun.vesDoc(G, t)      Rechenweg
(function () {
  const { DOC, fmtT } = Dif, nv = (v, d) => fmtT(v, d === undefined ? 4 : d);
  const VES = [
    { id: 'zyl', name: 'Zylinder (Glas)', parts: [{ d: 20, r0: 5, r1: 5 }] },
    { id: 'tri', name: 'Trichter (unten spitz)', parts: [{ d: 20, r0: 0, r1: 8 }] },
    { id: 'hut', name: 'Kegel (oben spitz)', parts: [{ d: 20, r0: 8, r1: 0 }] },
    { id: 'stu', name: 'Stufengefäss (unten weit)', parts: [{ d: 8, r0: 7, r1: 7 }, { d: 12, r0: 3, r1: 3 }] },
    { id: 'fla', name: 'Flasche', parts: [{ d: 12, r0: 6, r1: 6 }, { d: 4, r0: 6, r1: 2 }, { d: 6, r0: 2, r1: 2 }] },
    { id: 'vas', name: 'Bauchige Vase', parts: [{ d: 9, r0: 3, r1: 7 }, { d: 9, r0: 7, r1: 3 }, { d: 4, r0: 3, r1: 3 }] },
    { id: 'sch', name: 'Schale auf Fuss (oben weit)', parts: [{ d: 8, r0: 2, r1: 2 }, { d: 10, r0: 2, r1: 9 }] }
  ];
  const Q = 40;                                                            // cm³ pro Sekunde
  const rAt = (p, y) => p.r0 + (p.r1 - p.r0) * y / p.d;
  const pVol = (p, y) => { const r = rAt(p, y); return Math.PI / 3 * y * (p.r0 * p.r0 + p.r0 * r + r * r); };
  const cache = {};
  function vesGet(id) {
    if (cache[id]) return cache[id];
    const D = VES.find(v => v.id === id) || VES[0]; let y0 = 0, V0 = 0;
    const parts = D.parts.map(p => { const o = Object.assign({}, p, { y0, V0, Vp: pVol(p, p.d) }); y0 += p.d; V0 += o.Vp; return o; });
    return (cache[id] = { id: D.id, name: D.name, parts, H: y0, Vtot: V0, q: Q, T: V0 / Q });
  }
  function vesVol(G, h) { let V = 0; for (const p of G.parts) { if (h <= p.y0) break; V += pVol(p, Math.min(p.d, h - p.y0)); } return V; }
  function vesR(G, h) { const p = G.parts.find(p => h <= p.y0 + p.d + 1e-12) || G.parts[G.parts.length - 1]; return rAt(p, Math.max(0, Math.min(p.d, h - p.y0))); }
  function vesPart(G, V) { let k = G.parts.findIndex(p => V <= p.V0 + p.Vp + 1e-9); return k < 0 ? G.parts.length - 1 : k; }
  function vesH(G, V) {
    V = Math.max(0, Math.min(G.Vtot, V)); if (V >= G.Vtot) return G.H;
    const k = vesPart(G, V), p = G.parts[k], rest = V - p.V0;
    let a = 0, b = p.d; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (pVol(p, c) < rest) a = c; else b = c; }
    return p.y0 + (a + b) / 2;
  }
  function vesAt(G, t) {
    t = Math.round(Math.max(0, Number(t) || 0) * 100) / 100; if (t >= G.T) t = G.T;   // Zeit auf Hundertstel, voll bei T
    const V = G.q * t, h = vesH(G, V), k = vesPart(G, V), p = G.parts[k], r = vesR(G, h);
    return { t, V, h, k, y: h - p.y0, r, rate: r > 1e-9 ? G.q / (Math.PI * r * r) : Infinity, full: t >= G.T - 1e-9 };
  }
  const shape = p => p.r0 === p.r1 ? 'Zylinder, $r=' + nv(p.r0) + '$' : p.r0 === 0 ? 'Kegel, Spitze unten, $r=0$ bis $' + nv(p.r1) + '$' : p.r1 === 0 ? 'Kegel, Spitze oben, $r=' + nv(p.r0) + '$ bis $0$' : 'Kegelstumpf, $r=' + nv(p.r0) + '$ bis $' + nv(p.r1) + '$';
  const volTex = (p, y, r) => p.r0 === p.r1 ? '\\pi\\cdot' + nv(p.r0) + '^2\\cdot' + nv(y, 4) : p.r0 === 0 ? '\\frac{\\pi}{3}\\cdot' + nv(r, 4) + '^2\\cdot' + nv(y, 4) : r === 0 ? '\\frac{\\pi}{3}\\cdot' + nv(p.r0) + '^2\\cdot' + nv(y, 4) : '\\frac{\\pi}{3}\\cdot' + nv(y, 4) + '\\cdot\\left(' + nv(p.r0) + '^2+' + nv(p.r0) + '\\cdot' + nv(r, 4) + '+' + nv(r, 4) + '^2\\right)';
  function vesDoc(G, t) {
    const d = DOC(), A = vesAt(G, t), q = G.q, cm3 = '\\,\\text{cm}^3', cm = '\\,\\text{cm}';
    d.h('Gefässe füllen: Wie steigt das Wasser?');
    d.p('**Zufluss:** Pro Sekunde fliessen $' + q + cm3 + '$ Wasser ins Gefäss. Nach $t$ Sekunden sind $V=' + q + '\\cdot t$ Kubikzentimeter im Gefäss.');
    d.e('V=' + q + '\\cdot' + nv(A.t, 4) + (A.full ? '\\approx' + nv(A.V, 1) : '=' + nv(A.V, 2)) + cm3);
    d.p('**Gefäss:** Es ist $' + nv(G.H) + cm + '$ hoch und besteht aus ' + (G.parts.length === 1 ? 'einem Teil' : G.parts.length + ' Teilen übereinander') + ' (Masse in cm, Volumen in cm³).');
    d.b.push({ k: 'tab', head: ['Teil', 'Form', 'Höhe', 'Volumen'], rows: G.parts.map((p, i) => ['$' + (i + 1) + '$', shape(p), '$' + nv(p.y0) + '$ bis $' + nv(p.y0 + p.d) + '$', '$\\approx' + nv(p.Vp, 1) + '$']) });
    const p = G.parts[A.k], before = G.parts.slice(0, A.k);
    if (A.V <= 0) { d.p('**Wasserstand:** Noch ist kein Wasser im Gefäss.'); d.e('h=0' + cm); }
    else if (A.full) { d.p('**Wasserstand:** Das Gefäss ist voll, das Wasser steht bis zum Rand.'); d.e('h=' + nv(G.H) + cm); }
    else {
      if (G.parts.length === 1) d.p('**Wasserstand:** Gesucht ist die Höhe $h$, bis zu der das Wasser im Gefäss reicht.');
      else d.p('**Wasserstand:** Das Wasser steht im Teil $' + (A.k + 1) + '$' + (before.length ? '. Die Teile darunter sind voll, für Teil $' + (A.k + 1) + '$ bleiben' : '.'));
      const rest = A.V - p.V0, yv = before.length ? 'y' : 'h';               // y: Höhe des Wassers im angefangenen Teil
      before.forEach((b, i) => d.e('V_{' + (i + 1) + '}=' + volTex(b, b.d, b.r1) + '\\approx' + nv(b.Vp, 4) + cm3));
      if (before.length) d.e('V_{' + (A.k + 1) + '}=' + nv(A.V, 2) + before.map(b => '-' + nv(b.Vp, 4)).join('') + '\\approx' + nv(rest, 1) + cm3);
      const y4 = Number(A.y.toFixed(4)), r4 = Number(rAt(p, y4).toFixed(4));
      if (p.r0 === p.r1) d.e(yv + '=\\frac{' + nv(rest, 4) + '}{\\pi\\cdot' + nv(p.r0) + '^2}\\approx' + nv(y4, 4) + cm);
      else {
        const sl = nv(Math.abs(p.r1 - p.r0) / p.d, 4);
        d.p('Im ' + (p.r0 === 0 || p.r1 === 0 ? 'Kegel' : 'Kegelstumpf') + ' hängt der Radius von der Höhe $' + yv + '$ ab: $r=' + (p.r0 === 0 ? sl + '\\cdot ' + yv : nv(p.r0) + (p.r1 > p.r0 ? '+' : '-') + sl + '\\cdot ' + yv) + '$. Die Höhe, bei der das Volumen stimmt, findet man durch Probieren (numerisch):');
        d.e(yv + '\\approx' + nv(y4, 4) + cm + ',\\quad r\\approx' + nv(r4, 4) + cm);
        d.e(volTex(p, y4, r4) + '\\approx' + nv(pVol(p, y4), 1) + cm3);
      }
      if (before.length) d.e('h=' + before.map(b => nv(b.d)).join('+') + '+' + nv(y4, 4) + '=' + nv(p.y0 + y4, 4) + cm);
    }
    if (isFinite(A.rate) && !A.full) {
      const r3 = Number(A.r.toFixed(3));
      if (r3 > 0) { d.p('**Wie schnell steigt das Wasser?** Die Wasseroberfläche ist ein Kreis mit Radius $r\\approx' + nv(r3, 3) + cm + '$. Pro Sekunde steigt das Wasser ungefähr um'); d.e('\\frac{' + q + '}{\\pi\\cdot' + nv(r3, 3) + '^2}\\approx' + nv(q / (Math.PI * r3 * r3), 3) + '\\,\\frac{\\text{cm}}{\\text{s}}'); }
    }
    d.note('Wo das Gefäss eng ist, steigt das Wasser schnell: Der Graph ist dort steil. Wo es weit ist, steigt es langsam: Der Graph ist flach. In einem zylindrischen Teil steigt das Wasser gleichmässig, der Graph ist dort eine Strecke.');
    d.res(A.full ? 'Das Gefäss ist nach $t\\approx' + nv(G.T, 1) + '\\,\\text{s}$ voll: $h=' + nv(G.H) + cm + '$' : 'Nach $t=' + nv(A.t, 2) + '\\,\\text{s}$ steht das Wasser $h\\approx' + nv(A.h, 2) + cm + '$ hoch');
    return d;
  }
  Object.assign(Fun, { VES, vesGet, vesVol, vesH, vesR, vesAt, vesDoc });
})();
