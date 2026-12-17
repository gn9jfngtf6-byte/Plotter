// ═══════════════════════════════════════════════════════════════════
// 132b_beweise.js — Beweise im Bild: weitere Beschreibungen, Zuordnung zu den Themen und Gastgeber
//
// Beschreibungen (PRF_DEF, Aufbau wie in 132_beweise.js): drei binomische Formeln, quadratische Ergänzung,
// Lösungsformel, drei Summenformeln, Satz des Pythagoras, Grenzwert sin(h)/h, Ableitung des Sinus,
// Additionstheorem, totale Wahrscheinlichkeit und Satz von Bayes, Determinante als Fläche.
// Am Schluss: PRF_ENV (welcher Beweis in welchem Thema erscheint) und PrfHost (zeigt den Beweis im Thema an).
// ═══════════════════════════════════════════════════════════════════

const PRF_N = '#5b6478';                                                 // neutrale Farbe (Umriss, ganze Figur)
// Stift für eigene Bilder: Punkte in Einheiten; area = Fläche mit Verweisziel, Hervorhebung und Klickfläche
function prfPen(S, B, on, hitFn) {
  const hi = [], P = pts => pts.map(q => [B.X(q[0]), B.Y(q[1])]);
  const bb = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))];
  return { P,
    area(id, pts, col, al, go, zs, o) {
      const p = P(pts), I = [].concat(id), h = I.some(on); o = o || {};
      if (col && al > 0) prfFill(S, p, col, h ? Math.min(0.62, al * 1.9) : al);
      if (o.line !== false) S.poly(p, { col: 'T', lw: o.lw || 1.2, close: true, dash: !!o.dash, a: o.dash ? 0.6 : 1 });
      I.forEach(i => shl(S, i, p, true)); if (h) hi.push([p, col || PRF_N]);
      if (hitFn && go !== undefined) hitFn(bb(p), go, zs);
      return p;
    },
    done() { hi.forEach(([p, col]) => S.poly(p, { col, lw: 4, close: true })); },
    txt(x, y, s, k, al) { S.rich(B.X(x), B.Y(y), s, { size: B.fl * (k || 1), col: 'T', al: al || 'c', bs: 'm', fix: true }); },
    seg(x1, y1, x2, y2, o) { S.line(B.X(x1), B.Y(y1), B.X(x2), B.Y(y2), Object.assign({ col: 'T', lw: 1 }, o || {})); },
    braceB(x1, x2, y, lab) { const g = B.fl * 0.25, a = B.fl * 0.5; Prf.brace(S, B.X(x1), B.Y(y) + g, B.X(x2), B.Y(y) + g, 0, 1, a); S.rich((B.X(x1) + B.X(x2)) / 2, B.Y(y) + g + a + B.fl * 0.75, lab, { size: B.fl, col: 'T', al: 'c', bs: 'm', fix: true }); },
    braceT(x1, x2, y, lab) { const g = B.fl * 0.25, a = B.fl * 0.5; Prf.brace(S, B.X(x1), B.Y(y) - g, B.X(x2), B.Y(y) - g, 0, -1, a); S.rich((B.X(x1) + B.X(x2)) / 2, B.Y(y) - g - a - B.fl * 0.75, lab, { size: B.fl, col: 'T', al: 'c', bs: 'm', fix: true }); },
    braceL(y1, y2, x, lab) { const g = B.fl * 0.25, a = B.fl * 0.5; Prf.brace(S, B.X(x) - g, B.Y(y1), B.X(x) - g, B.Y(y2), -1, 0, a); S.rich(B.X(x) - g - a - B.fl * 0.3, (B.Y(y1) + B.Y(y2)) / 2, lab, { size: B.fl, col: 'T', al: 'r', bs: 'm', fix: true }); },
    braceR(y1, y2, x, lab) { const g = B.fl * 0.25, a = B.fl * 0.5; Prf.brace(S, B.X(x) + g, B.Y(y1), B.X(x) + g, B.Y(y2), 1, 0, a); S.rich(B.X(x) + g + a + B.fl * 0.3, (B.Y(y1) + B.Y(y2)) / 2, lab, { size: B.fl, col: 'T', al: 'l', bs: 'm', fix: true }); }
  };
}
// Bild aus eigenen Zeichnungen: def(Schritt, schmal) → { wu, hu, m, draw(S, B, on, hitFn) } oder bildliche Gleichung [{ …, cap }, '=', { … }]
function prfPic(def) {
  const get = (st, R) => def(st, R.w < 560);
  return {
    fit(R, st, C) { const d = get(st, R); return Array.isArray(d) ? prfRowFit(R, d, d[0].wu, d[0].hu, d[0].m, C) : Prf.fitBox(R, d.wu, d.hu, d.m, C); },
    draw(S, R, st, on, C, hitFn) {
      const d = get(st, R), hf = C.exp ? null : hitFn;
      if (Array.isArray(d)) prfRow(S, R, d.map(q => (typeof q === 'string' ? q : { cap: q.cap, draw: (S2, B) => q.draw(S2, B, on, hf) })), d[0].wu, d[0].hu, d[0].m, C);
      else d.draw(S, Prf.fitBox(R, d.wu, d.hu, d.m, C), on, hf);
    }
  };
}
const prfSq = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + (h === undefined ? w : h)], [x, y + (h === undefined ? w : h)]];

// ═════════════ Binomische Formeln (drei Beweise, Thema Algebra) ═════════════
(function () {
  const a = 5.4, b = 2.1, d = a - b;
  const B_ = (s, i0, i1, lab) => ({ s, i0, i1, lab });
  // 1. Formel: Quadrat mit der Seite a + b
  const P1 = { cols: [a, b], rows: [a, b], cells: [
    { c: 0, r: 0, col: 'b', ids: ['bA'], lab: 'a^2', go: 1, zs: ['z1', 'z2'] }, { c: 0, r: 1, col: 'g', ids: ['b1', 'b12'], tag: 1, go: 1, zs: ['z1', 'z2'] },
    { c: 1, r: 0, col: 'o', ids: ['b2', 'b12'], tag: 2, go: 1, zs: ['z1', 'z2'] }, { c: 1, r: 1, col: 'r', ids: ['bB'], lab: 'b^2', go: 1, zs: ['z1', 'z2'] }],
    br: [B_('b', 0, 0, 'a'), B_('b', 1, 1, 'b'), B_('l', 0, 0, 'a'), B_('l', 1, 1, 'b'), B_('t', 0, 1, 'a+b'), B_('r', 0, 1, 'a+b')], grp: [{ id: 'bW', c0: 0, r0: 0, c1: 2, r1: 2, col: 'v' }] };
  PRF_DEF.bbin1 = {
    title: 'Beweis der ersten binomischen Formel', pre: '(a+b)^2', res: '',
    head: PRF_H0 + 'das ' + prfL('ganze Quadrat', 'bW') + ', das ' + prfL('Quadrat a²', 'bA') + ', die ' + prfL('Rechtecke ① und ②', 'b12') + ' oder das ' + prfL('kleine Quadrat b²', 'bB') + PRF_H1,
    about: '(a + b)² ist die Fläche eines Quadrats mit der Seite a + b. Es besteht aus dem Quadrat a², dem Quadrat b² und zwei Rechtecken a·b. Deshalb ist (a + b)² = a² + 2ab + b².',
    hc: { bW: ST_V, bA: ST_B, b1: ST_G, b2: ST_O, b12: ST_G, bB: ST_R },
    steps: [
      { n: 'Das ganze Quadrat', s: '(a+b)^2=\\mk{bW}{(a+b)\\cdot(a+b)}', op: '', ids: ['bW'], hue: ST_V, t: 'Das ganze Quadrat hat die Seitenlänge a + b. Seine Fläche ist (a + b)².' },
      { n: 'Zerlegen', s: '=\\mk{bA}{\\col{b}{a^2}}+\\overbrace{\\mk{b1}{\\col{g}{a\\cdot b}}}^{①}+\\overbrace{\\mk{b2}{\\col{o}{a\\cdot b}}}^{②}+\\mk{bB}{\\col{r}{b^2}}', op: 'zerlegen', ids: ['bA', 'b1', 'b2', 'bB'], hue: ST_G, t: 'Das ganze Quadrat besteht aus vier Teilen: dem Quadrat a², den Rechtecken ① und ② mit den Seiten a und b und dem kleinen Quadrat b².' },
      { n: 'Zusammenfassen', s: '=a^2+\\mk{b12}{2ab}+b^2', op: 'zusammenfassen', box: true, ids: ['b12'], hue: ST_O, t: 'Die Rechtecke ① und ② sind gleich gross, zusammen 2ab. Wer nur a² + b² schreibt, vergisst diese beiden Rechtecke.' }
    ],
    pic: Prf.gridPic(() => P1)
  };
  // 2. Formel: Quadrat mit der Seite a, oben und rechts ein Streifen der Breite b
  const P2 = { cols: [d, b], rows: [d, b], cells: [
    { c: 0, r: 0, col: 'v', ids: ['cW'], lab: '(a-b)^2', go: 0 }, { c: 0, r: 1, col: 'g', ids: ['c12'], tag: 1, go: 1, zs: ['z1', 'z2'] },
    { c: 1, r: 0, col: 'o', ids: ['c12'], tag: 2, go: 1, zs: ['z1', 'z2'] }, { c: 1, r: 1, col: 'r', ids: ['cB'], lab: 'b^2', go: 1, zs: ['z1'] }],
    br: [B_('b', 0, 0, 'a-b'), B_('b', 1, 1, 'b'), B_('l', 0, 0, 'a-b'), B_('l', 1, 1, 'b'), B_('t', 0, 1, 'a'), B_('r', 0, 1, 'a')],
    grp: [{ id: 'cA', c0: 0, r0: 0, c1: 2, r1: 2, col: 'b' }, { id: 'c1', c0: 0, r0: 1, c1: 2, r1: 2, col: 'g' }, { id: 'c2', c0: 1, r0: 0, c1: 2, r1: 2, col: 'o' }] };
  PRF_DEF.bbin2 = {
    title: 'Beweis der zweiten binomischen Formel', pre: '(a-b)^2', res: '',
    head: PRF_H0 + 'das ' + prfL('Quadrat a²', 'cA') + ', das ' + prfL('violette Quadrat', 'cW') + ', die ' + prfL('Streifen ① und ②', 'c12') + ' oder die ' + prfL('Ecke b²', 'cB') + PRF_H1,
    about: '(a − b)² ist ein Quadrat mit der Seite a − b. Man erhält es aus dem Quadrat a², indem man zwei Streifen a·b wegnimmt und die doppelt weggenommene Ecke b² zurückgibt. Deshalb ist (a − b)² = a² − 2ab + b².',
    hc: { cW: ST_V, cA: ST_B, c1: ST_G, c2: ST_O, c12: ST_G, cB: ST_R },
    steps: [
      { n: 'Das Quadrat mit der Seite a − b', s: '(a-b)^2=\\mk{cW}{(a-b)\\cdot(a-b)}', op: '', ids: ['cW'], hue: ST_V, t: 'Das grosse Quadrat hat die Seite a. Schneidet man oben und rechts je einen Streifen der Breite b ab, bleibt das violette Quadrat mit der Seite a − b.' },
      { n: 'Streifen wegnehmen', s: '=\\mk{cA}{a^2}-\\overbrace{\\mk{c1}{\\col{g}{a\\cdot b}}}^{①}-\\overbrace{\\mk{c2}{\\col{o}{a\\cdot b}}}^{②}+\\mk{cB}{\\col{r}{b^2}}', op: 'wegnehmen', ids: ['c1', 'c2', 'cB'], hue: ST_G, t: 'Der obere Streifen ① und der rechte Streifen ② reichen über die ganze Seite a und haben je die Fläche a·b. Die rote Ecke b² gehört zu beiden Streifen und wurde zweimal weggenommen; deshalb gibt man sie einmal zurück.' },
      { n: 'Zusammenfassen', s: '=a^2-\\mk{c12}{2ab}+b^2', op: 'zusammenfassen', box: true, ids: ['c12'], hue: ST_O, t: 'Zwei Streifen werden weggenommen, die Ecke kommt einmal dazu: a² − 2ab + b².' }
    ],
    pic: Prf.gridPic(() => P2)
  };
  // 3. Formel: Quadrat ohne Ecke, umgelegt zu einem Rechteck
  const q = { c: 0, r: 0, col: 'b', ids: ['dQ', 'dL'], lab: '(a-b)^2', go: 0, zs: ['z0', 'z1'] }, s1 = { c: 0, r: 1, col: 'g', ids: ['d1', 'd12', 'dL'], tag: 1, go: 0, zs: ['z0', 'z1'] }, s2 = { c: 1, r: 0, col: 'o', ids: ['d2', 'd12', 'dL'], tag: 2, go: 0, zs: ['z0', 'z1'] };
  const P3 = { cols: [d, b], rows: [d, b], cells: [q, s1, s2, { c: 1, r: 1, dash: true, ids: ['dB'], lab: 'b^2' }],
    br: [B_('b', 0, 0, 'a-b'), B_('b', 1, 1, 'b'), B_('l', 0, 0, 'a-b'), B_('l', 1, 1, 'b'), B_('t', 0, 1, 'a')], grp: [{ id: 'dA', c0: 0, r0: 0, c1: 2, r1: 2, col: 'n' }], cap: 'a^2-b^2' };
  const P4 = { cols: [d, b, b], rows: [d], cells: [Object.assign({}, q, { go: 1, zs: ['z1', 'z2'] }), Object.assign({}, s2, { go: 1, zs: ['z1', 'z2'] }), Object.assign({}, s1, { c: 2, r: 0, go: 1, zs: ['z1', 'z2'] })],
    br: [B_('b', 0, 0, 'a-b'), B_('b', 1, 1, 'b'), B_('b', 2, 2, 'b'), B_('l', 0, 0, 'a-b'), B_('t', 0, 2, 'a+b')], grp: [{ id: 'dR', c0: 0, r0: 0, c1: 3, r1: 1, col: 'v' }], cap: '(a-b)\\cdot(a+b)' };
  const P3b = Object.assign({}, P3, { cap: undefined });
  PRF_DEF.bbin3 = {
    title: 'Beweis der dritten binomischen Formel', pre: 'a^2-b^2', res: '',
    head: PRF_H0 + 'das ' + prfL('Quadrat a²', 'dA') + ', das ' + prfL('blaue Quadrat', 'dQ') + ', die ' + prfL('Rechtecke ① und ②', 'd12') + ' oder die ' + prfL('Ecke b²', 'dB') + PRF_H1,
    about: 'a² − b² ist ein Quadrat ohne Ecke. Legt man eines der beiden Rechtecke um, entsteht ein Rechteck mit den Seiten a + b und a − b. Deshalb ist a² − b² = (a + b)·(a − b).',
    hc: { dA: PRF_N, dB: ST_R, dL: PRF_N, dQ: ST_B, d1: ST_G, d2: ST_O, d12: ST_G, dR: ST_V },
    steps: [
      { n: 'Quadrat ohne Ecke', s: '\\mk{dA}{a^2}-\\mk{dB}{b^2}=\\mk{dQ}{\\col{b}{(a-b)^2}}+\\overbrace{\\mk{d1}{\\col{g}{(a-b)\\cdot b}}}^{①}+\\overbrace{\\mk{d2}{\\col{o}{(a-b)\\cdot b}}}^{②}', op: 'zerlegen', ids: ['dQ', 'd1', 'd2'], hue: ST_B, t: 'Schneidet man aus dem Quadrat a² die Ecke b² heraus, bleibt ein L-förmiges Stück. Es besteht aus dem blauen Quadrat mit der Seite a − b und den Rechtecken ① und ②.' },
      { n: 'Umlegen', s: '=\\mk{dR}{(a-b)\\cdot\\left(\\col{b}{(a-b)}+\\col{o}{b}+\\col{g}{b}\\right)}', op: 'umlegen', ids: ['dR'], hue: ST_V, t: 'Das Rechteck ① wird gedreht und rechts angelegt. Jetzt liegen die drei Teile nebeneinander: ein Rechteck mit der Höhe a − b und der Breite (a − b) + b + b.' },
      { n: 'Zusammenfassen', s: '=\\mk{dR}{(a-b)\\cdot(a+b)}', op: 'zusammenfassen', box: true, ids: ['dR'], hue: ST_R, t: 'Die Breite ist (a − b) + b + b = a + b. Also ist a² − b² gleich (a − b)·(a + b).' }
    ],
    pic: Prf.gridPic((st, narrow) => (st === 0 ? P3b : narrow ? P4 : [P3, '=', P4]))
  };
})();

// ═════════════ Quadratische Ergänzung (Thema Algebra) ═════════════
// Zwei Gleichungen, jede als bildliche Gleichung: jeder Summand ist eine Figur (gleiche Marke in Rechnung und Bild).
(function () {
  const x = 5, h = 1.5, B_ = (s, i0, i1, lab) => ({ s, i0, i1, lab }), hb = '\\frac{b}{2}', hl = 'b/2';   // hl: Beschriftung der Klammern (ohne Bruchstrich, braucht weniger Höhe)
  const cQ = go => ({ c: 0, r: 0, col: 'b', ids: ['eA'], lab: 'x^2', go, zs: ['z0', 'z1'] });
  const FQ = { cols: [x], rows: [x], cells: [cQ(0)], br: [B_('b', 0, 0, 'x')], cap: 'x^2' };
  const FR = { cols: [2 * h], rows: [x], cells: [{ c: 0, r: 0, col: 'g', ids: ['eR'], lab: 'b\\cdot x', go: 0, zs: ['z0', 'z1'] }], br: [B_('b', 0, 0, 'b')], cap: 'b\\cdot x' };
  const FC = { cols: [h], rows: [h], cells: [{ c: 0, r: 0, col: 'r', ids: ['eC'], go: 1, zs: ['z1'] }], br: [B_('b', 0, 0, hl)], cap: '\\col{r}{\\left(' + hb + '\\right)^2}' };
  // ganzes Quadrat: Streifen ① oben, Streifen ② rechts, Ecke oben rechts
  const PW = { cols: [x, h], rows: [x, h], cells: [cQ(1), { c: 0, r: 1, col: 'g', ids: ['e1', 'eR'], tag: 1, go: 1, zs: ['z0', 'z1'] }, { c: 1, r: 0, col: 'g', ids: ['e2', 'eR'], tag: 2, go: 1, zs: ['z0', 'z1'] }, { c: 1, r: 1, col: 'r', ids: ['eC'], go: 1, zs: ['z1'] }],
    br: [B_('b', 0, 1, 'x+' + hl)], grp: [{ id: 'eW', c0: 0, r0: 0, c1: 2, r1: 2, col: 'v', go: 1, zs: ['z1'] }], cap: '\\left(x+' + hb + '\\right)^2' };
  // schmal (Handy): links und rechts je eine zusammengesetzte Figur
  const P0 = { cols: [x, 2 * h], rows: [x], cells: [cQ(0), { c: 1, r: 0, col: 'g', ids: ['eR'], lab: 'b\\cdot x', go: 0, zs: ['z0', 'z1'] }], br: [B_('b', 0, 0, 'x'), B_('b', 1, 1, 'b')], cap: 'x^2+b\\cdot x' };
  // Winkelfigur für die erste Gleichung: Streifen ① oben, Streifen ② rechts, ohne Ecke
  const PL = { cols: [x, h], rows: [x, h], cells: PW.cells.slice(0, 3).map(c => Object.assign({}, c, { go: 0, zs: ['z0', 'z1'] })), br: [B_('b', 0, 0, 'x'), B_('b', 1, 1, hl), B_('r', 0, 0, 'x'), B_('r', 1, 1, hl)], cap: 'x^2+' + hb + '\\cdot x+' + hb + '\\cdot x' };
  const A = '\\mk{eA}{\\col{b}{x^2}}', R = '\\mk{eR}{\\col{g}{b\\cdot x}}';
  PRF_DEF.bqe = {
    title: 'Beweis der quadratischen Ergänzung',
    head: PRF_H0 + 'das ' + prfL('Quadrat x²', 'eA') + ' oder das ' + prfL('Rechteck b·x', 'eR') + PRF_H1,
    about: 'x² + bx ist ein Quadrat und ein Rechteck. Halbiert man das Rechteck und legt die Hälften oben und rechts an das Quadrat, fehlt zum grossen Quadrat nur die Ecke (b/2)². Deshalb ist x² + bx + (b/2)² = (x + b/2)².', res: '',
    hc: { eA: ST_B, eR: ST_G, e1: ST_G, e2: ST_G, eW: ST_V, eC: ST_R },
    steps: [
      { n: 'Rechteck halbieren', s: A + '+' + R + '=' + A + '+\\overbrace{\\mk{e1}{\\col{g}{' + hb + '\\cdot x}}}^{①}+\\overbrace{\\mk{e2}{\\col{g}{' + hb + '\\cdot x}}}^{②}', op: 'halbieren', ids: ['eR', 'e1', 'e2'], hue: ST_G, t: 'Das Rechteck b·x wird der Länge nach in zwei gleiche Streifen ① und ② geschnitten. Jeder hat die Breite b/2 und die Länge x. Der Streifen ① liegt oben, der Streifen ② rechts am Quadrat; zusammen haben sie wieder die Fläche b·x.' },
      { n: 'Zum Quadrat ergänzen', s: A + '+' + R + '+\\mk{eC}{\\col{r}{\\left(' + hb + '\\right)^2}}=\\mk{eW}{\\left(x+' + hb + '\\right)^2}', op: 'ergänzen', box: true, ids: ['eC', 'eW'], hue: ST_R, t: 'Den Streifen oben und rechts am Quadrat x² fehlt nur noch die rote Ecke (b/2)². Mit ihr entsteht ein Quadrat mit der Seite x + b/2. Das ist die quadratische Ergänzung.' }
    ],
    pic: Prf.gridPic((st, narrow) => (narrow ? [[P0, '=', PL], [PW]][st] : [[FQ, '+', FR, '=', PL], [FQ, '+', FR, '+', FC, '=', PW]][st]))
  };
})();

// ═════════════ Lösungsformel (Thema Algebra) ═════════════
// Rechnung wie im Dossier «Gleichungen» (Herleitung der Lösungsformel), Bild wie in der Lernaufgabe «Quadratisch ergänzen» im selben Dossier:
// links das Quadrat x² mit zwei Rechtecken (rechts und oben), rechts eine gleich grosse Figur in derselben Form; nach dem Ergänzen zwei gleiche Quadrate.
// Jeder Summand der Rechnung ist eine Figur (gleiche Marke): Flächen als Zellen, Längen als farbige Seite ihres Quadrats.
// Masse im Bild: x = 3, a = 1.5, b/(2a) = 1.6, also b/a = 3.2, b = 4.8, −c/a = 18.6 (Winkelfigur), −c = 27.9. Im Bild ist c negativ (gestrichelter Block).
(function () {
  const x = 3, k = 1.6, a = 1.5, w = x + k, B_ = (s, i0, i1, lab, o) => Object.assign({ s, i0, i1, lab }, o || {}), hb = '\\frac{b}{2a}', ba = '\\frac{b}{a}', ca = '\\frac{c}{a}', ek = '\\left(' + hb + '\\right)^2';
  const one = (wd, cell, br) => ({ cols: [wd], rows: [x], cells: [Object.assign({ c: 0, r: 0 }, cell)], br: br || [], fk: 1.5 });
  // Zeilen 1 und 2: jeder Summand ein Block mit der Höhe x; c ist negativ und deshalb gestrichelt
  const R1 = [one(a * x, { col: 'b', ids: ['fA'], lab: 'a\\cdot x^2', go: 0, zs: ['z0', 'z1'] }, [B_('b', 0, 0, 'a\\cdot x'), B_('l', 0, 0, 'x')]), '+',
    one(2 * k * a, { col: 'g', ids: ['fB'], lab: 'b\\cdot x', go: 0, zs: ['z0', 'z1'] }, [B_('b', 0, 0, 'b')]), '+',
    one((x * x + 2 * k * x) * a / x, { col: 'n', a: 0.1, dash: true, ids: ['fC'], lab: 'c', go: 0, zs: ['z0', 'z1', 'z2'] }), '=', '0'];
  const R2 = [one(x, { col: 'b', ids: ['fA'], lab: 'x^2', go: 1, zs: ['z1', 'z2'] }, [B_('b', 0, 0, 'x'), B_('l', 0, 0, 'x')]), '+',
    one(2 * k, { col: 'g', ids: ['fB'], lab: ba + '\\cdot x', go: 1, zs: ['z1', 'z2'] }, [B_('b', 0, 0, ba)]), '+',
    one((x * x + 2 * k * x) / x, { col: 'n', a: 0.1, dash: true, ids: ['fC'], lab: ca, go: 1, zs: ['z0', 'z1', 'z2'] }), '=', '0'];
  // linke Seite: Quadrat x², Rechtecke rechts und oben, Ecke
  const qA = { c: 0, r: 0, col: 'b', ids: ['fA'], lab: 'x^2', go: 2, zs: ['z2', 'z3'] };
  const s1 = { c: 0, r: 1, col: 'g', ids: ['fB'], lab: hb + '\\cdot x', go: 2, zs: ['z2', 'z3'] }, s2 = { c: 1, r: 0, col: 'g', ids: ['fB'], lab: hb + '\\cdot x', go: 2, zs: ['z2', 'z3'] };
  const brL = [B_('b', 0, 0, 'x'), B_('b', 1, 1, hb), B_('l', 0, 0, 'x'), B_('l', 1, 1, hb)];
  const GL = { cols: [x, k], rows: [x, k], cells: [qA, s1, s2], br: brL };
  const GW = { cols: [x, k], rows: [x, k], cells: [qA, s1, s2, { c: 1, r: 1, col: 'r', ids: ['fE'], lab: ek, go: 3, zs: ['z3'] }], br: brL };
  const GV = { cols: [w], rows: [w], cells: [{ c: 0, r: 0, col: 'v', ids: ['fW'], lab: '\\left(x+' + hb + '\\right)^2', go: 4, zs: ['z4'] }], br: [B_('b', 0, 0, 'x+' + hb)] };
  // rechte Seite: gleich grosse Fläche −c/a in derselben Form (ein Umriss), dazu die Ecke
  const LP = [[0, 0], [w, 0], [w, x], [x, x], [x, w], [0, w]], gc = (c, r, lab) => ({ c, r, col: 'n', noline: true, ids: ['fC'], lab, go: 2, zs: ['z2', 'z3', 'z4'] });
  const grey = [gc(0, 0, '-' + ca), gc(0, 1), gc(1, 0)], OL = [{ pts: LP, id: 'fC', col: 'n' }];
  const HL = { cols: [x, k], rows: [x, k], cells: grey, outl: OL };
  const HW = { cols: [x, k], rows: [x, k], cells: grey.concat([{ c: 1, r: 1, col: 'r', ids: ['fF'], lab: ek, go: 3, zs: ['z3', 'z4'] }]), outl: OL };
  // Seiten als Strecken: x, b/(2a) und die Wurzel (Seite des grossen Quadrats rechts)
  const r1 = '\\sqrt{-' + ca + '+' + ek + '}', r2 = '\\sqrt{-' + ca + '+\\frac{b^2}{4a^2}}', r3 = '\\sqrt{\\frac{b^2-4ac}{4a^2}}', r4 = '\\frac{\\sqrt{b^2-4ac}}{2a}';
  const eX = { id: 'fX', col: 'b', go: 5, zs: ['z5', 'z6', 'z7', 'z8'] }, eK = { id: 'fK', col: 'r', go: 5, zs: ['z5', 'z6', 'z7', 'z8'] }, eS = { id: 'fS', col: 'v', go: 5, zs: ['z5', 'z6', 'z7', 'z8'] };
  const G6 = { cols: [x, k], rows: [x, k], cells: [{ c: 0, r: 0, col: 'b', a: 0.12, lab: 'x^2' }, { c: 0, r: 1, col: 'g', a: 0.12 }, { c: 1, r: 0, col: 'g', a: 0.12 }, { c: 1, r: 1, col: 'r', a: 0.12 }], br: [B_('b', 0, 0, 'x', eX), B_('b', 1, 1, hb, eK)] };
  const SQ = (lab, side) => ({ cols: [w], rows: [w], cells: [{ c: 0, r: 0, col: 'v', a: 0.14, lab }], br: [B_('b', 0, 0, side, eS)] });
  const GX = { cols: [x], rows: [x], cells: [{ c: 0, r: 0, col: 'b', a: 0.12, lab: 'x^2' }], br: [B_('b', 0, 0, 'x', eX)] };
  const GK = { cols: [k], rows: [k], cells: [{ c: 0, r: 0, col: 'r', a: 0.12 }], br: [B_('b', 0, 0, hb, eK)] };
  const F1 = '-' + ca + '+' + ek, F2 = '-' + ca + '+\\frac{b^2}{4a^2}', F3 = '\\frac{b^2-4ac}{4a^2}';
  const mA = '\\mk{fA}{\\col{b}{', mB = '\\mk{fB}{\\col{g}{', Cr = '\\mk{fC}{-' + ca + '}', E = id => '\\mk{' + id + '}{\\col{r}{' + ek + '}}', X1 = '\\mk{fX}{\\col{b}{x_{1,2}}}', Kk = '\\mk{fK}{\\col{r}{' + hb + '}}';
  PRF_DEF.blf = {
    title: 'Beweis der Lösungsformel',
    head: PRF_H0 + 'das ' + prfL('Rechteck a·x²', 'fA') + ', das ' + prfL('Rechteck b·x', 'fB') + ' oder den ' + prfL('gestrichelten Block', 'fC') + PRF_H1,
    about: 'Man löst ax² + bx + c = 0 wie im Dossier «Gleichungen» durch quadratisches Ergänzen. Das Bild folgt der Lernaufgabe im Dossier: Links und rechts vom Gleichheitszeichen stehen gleich grosse Figuren. Nach dem Ergänzen sind es zwei gleiche Quadrate; ihre Seiten liefern die Lösung.',
    pre: 'x_{1,2}', scroll: true, picMax: 0.4, fzK: 1.05, res: 'x_{1,2}=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}', resName: 'Lösungsformel',
    hc: { fA: ST_B, fB: ST_G, fC: PRF_N, fE: ST_R, fF: ST_R, fW: ST_V, fX: ST_B, fK: ST_R, fS: ST_V },
    steps: [
      { n: 'Die Gleichung', s: mA + 'a\\cdot x^2}}+' + mB + 'b\\cdot x}}+\\mk{fC}{c}=0', op: '', ids: ['fA', 'fB'], hue: ST_B, t: 'a·x² und b·x sind Rechtecke mit der Höhe x. Damit die Summe 0 sein kann, ist c im Bild negativ: Der gestrichelte Block steht für c, also für eine Fläche, die fehlt.' },
      { n: 'Durch a teilen', s: mA + 'x^2}}+' + mB + ba + '\\cdot x}}+\\mk{fC}{' + ca + '}=0', op: ': a', ids: ['fA', 'fB'], hue: ST_G, t: 'Jede Fläche wird durch a geteilt: Alle Blöcke behalten die Höhe x und werden a-mal schmaler. Aus a·x² wird das Quadrat x².' },
      { n: 'c/a auf die andere Seite', s: mA + 'x^2}}+' + mB + ba + '\\cdot x}}=' + Cr, op: '− c/a', ids: ['fB', 'fC'], hue: PRF_N, t: 'Wie in der Lernaufgabe im Dossier wird das Rechteck halbiert; die Hälften liegen rechts und oben am Quadrat. Rechts steht jetzt die Fläche −c/a. Sie ist gleich gross wie die Figur links und deshalb in derselben Form gezeichnet.' },
      { n: 'Quadratisch ergänzen', s: mA + 'x^2}}+' + mB + ba + '\\cdot x}}+' + E('fE') + '=' + Cr + '+' + E('fF'), op: '+ (b/(2a))²', ids: ['fE', 'fF'], hue: ST_R, t: 'In der Ecke fehlt ein Quadrat mit der Seite b/(2a). Es wird auf beiden Seiten hinzugefügt, damit die Gleichung gültig bleibt. Links und rechts steht jetzt ein grosses Quadrat.' },
      { n: 'Binomische Formel', s: '\\mk{fW}{\\left(x+' + hb + '\\right)^2}=' + Cr + '+' + E('fF'), op: 'binomische Formel', ids: ['fW'], hue: ST_V, t: 'Das grosse Quadrat links hat die Seite x + b/(2a); seine Fläche ist (x + b/(2a))². Rechts hat sich nichts geändert.' },
      { n: 'Wurzel ziehen', s: X1 + '+' + Kk + '=\\pm\\mk{fS}{' + r1 + '}', op: '± Wurzel', ids: ['fX', 'fK', 'fS'], hue: ST_T, t: 'Beide Quadrate sind gleich gross, also sind ihre Seiten gleich lang. Links ist die Seite x + b/(2a), rechts die Wurzel aus der Fläche. Beim Rechnen kommt auch die negative Wurzel in Frage, deshalb steht ±.' },
      { n: 'b/(2a) abziehen', s: X1 + '=-' + Kk + '\\pm\\mk{fS}{' + r2 + '}', op: '− b/(2a)', ids: ['fX', 'fK', 'fS'], hue: ST_B, t: 'Jeder Summand ist jetzt eine Strecke: x ist die Seite des blauen Quadrats, b/(2a) die Seite der roten Ecke und die Wurzel die Seite des grossen Quadrats. Unter der Wurzel ist (b/(2a))² als b²/(4a²) geschrieben.' },
      { n: 'Auf den Nenner 4a² erweitern', s: X1 + '=-' + Kk + '\\pm\\mk{fS}{' + r3 + '}', op: 'erweitern', ids: ['fS'], hue: ST_O, t: 'Die Fläche des grossen Quadrats wird als ein einziger Bruch geschrieben: −c/a wird auf den Nenner 4a² erweitert und mit b²/(4a²) zusammengefasst. Das Bild bleibt gleich.' },
      { n: 'Wurzel aus dem Nenner', s: X1 + '=-' + Kk + '\\pm\\mk{fS}{' + r4 + '}', op: '√(4a²) = 2a', ids: ['fS'], hue: ST_G, t: 'Die Wurzel aus dem Nenner ist √(4a²) = 2a. Die Seite des grossen Quadrats ist damit √(b² − 4ac)/(2a). Auf einen Bruchstrich gebracht, ergibt das die Lösungsformel.' }
    ],
    pic: Prf.gridPic(st => [R1, R2, [GL, '=', HL], [GW, '=', HW], [GV, '=', HW], [G6, '=', '\\pm', SQ(F1, r1)],
      [GX, '=', '-', GK, '\\pm', SQ(F2, r2)], [GX, '=', '-', GK, '\\pm', SQ(F3, r3)], [GX, '=', '-', GK, '\\pm', SQ(F3, r4)]][st])
  };
})();

// ═════════════ Summenformeln (drei Beweise, Thema Folgen und Reihen) ═════════════
(function () {
  const n = 5, CO = [ST_B, ST_G, ST_O, ST_R, ST_V, ST_T];
  const grid = (pen, x0, y0, w, h, keep) => { for (let i = 0; i <= w; i++) for (let j = 0; j < h; j++) if (!keep || keep(i - 0.5, j + 0.5) || keep(i + 0.5, j + 0.5)) pen.seg(x0 + i, y0 + j, x0 + i, y0 + j + 1, { col: 'T', lw: 0.7 });
    for (let j = 0; j <= h; j++) for (let i = 0; i < w; i++) if (!keep || keep(i + 0.5, j - 0.5) || keep(i + 0.5, j + 0.5)) pen.seg(x0 + i, y0 + j, x0 + i + 1, y0 + j, { col: 'T', lw: 0.7 }); };
  // Treppe 1 + 2 + … + n, mit der zweiten Treppe ein Rechteck n × (n + 1)
  const stair = two => ({ wu: n, hu: n + 1, m: { l: 0.8, r: 3.6, t: 0.6, b: 2.6 }, draw(S, B, on, hitFn) {
    const pen = prfPen(S, B, on, hitFn), s1 = [[0, 0]], s2 = [];
    for (let i = 1; i <= n; i++) { s1.push([i - 1, i], [i, i]); s2.push([i - 1, i], [i, i]); } s1.push([n, 0]); s2.push([n, n + 1], [0, n + 1]);
    pen.area('sR', prfSq(0, 0, n, n + 1), null, 0, undefined, null, { dash: !two, lw: two ? 1.6 : 1 });
    pen.area('sS', s1, ST_B, 0.3, two ? 1 : 0, ['z0', 'z1', 'z2'], { lw: 1.6 });
    if (two) pen.area('sT', s2, ST_O, 0.3, 1, ['z1'], { lw: 1.6 });
    grid(pen, 0, 0, n, n + 1, two ? null : (x, y) => x > 0 && x < n && y > 0 && y < Math.ceil(x));
    pen.done();
    pen.braceB(0, n, 0, 'n'); pen.braceR(0, n + 1, n, 'n+1');
    if (B.u > B.fl * 1.2) for (let i = 1; i <= n; i++) pen.txt(i - 0.5, i - 0.5, String(i), Math.min(0.95, B.u / B.fl * 0.6));
  } });
  PRF_DEF.bsu1 = {
    title: 'Beweis der Summenformel 1 + 2 + … + n', pre: '', res: '',
    head: PRF_H0 + 'die ' + prfL('blaue Treppe', 'sS') + ' oder das ' + prfL('Rechteck mit n Spalten und n + 1 Zeilen', 'sR') + PRF_H1,
    about: 'Die Summe 1 + 2 + … + n ist eine Treppe aus Feldern. Zwei gleiche Treppen bilden zusammen ein Rechteck mit n Spalten und n + 1 Zeilen. Die Summe ist deshalb die Hälfte von n·(n + 1).',
    hc: { sS: ST_B, sT: ST_O, sR: PRF_N },
    steps: [
      { n: 'Die Treppe', s: 'S=\\mk{sS}{\\col{b}{1+2+3+\\dots+n}}', op: '', ids: ['sS'], hue: ST_B, t: 'Die Summe ist eine Treppe: In der ersten Spalte liegt 1 Feld, in der zweiten liegen 2 Felder, in der letzten n. Im Bild ist n = 5.' },
      { n: 'Zweite Treppe', s: '\\mk{sS}{\\col{b}{S}}+\\mk{sT}{\\col{o}{S}}=\\mk{sR}{n\\cdot(n+1)}', op: 'verdoppeln', ids: ['sS', 'sT', 'sR'], hue: ST_O, t: 'Eine zweite, gleiche Treppe (orange) wird umgedreht daraufgesetzt. Zusammen bilden sie ein Rechteck mit n Spalten und n + 1 Zeilen.' },
      { n: 'Halbieren', s: '\\mk{sS}{\\col{b}{1+2+3+\\dots+n}}=\\frac{\\mk{sR}{n\\cdot(n+1)}}{2}', op: 'halbieren', box: true, ids: ['sS'], hue: ST_G, t: 'Die blaue Treppe ist die Hälfte des Rechtecks. Für n = 100 ergibt das 100·101 : 2 = 5050.' }
    ],
    pic: prfPic(st => stair(st > 0))
  };
  // Ungerade Zahlen als Winkel: m Winkel bilden ein Quadrat m × m; next: Quadrat n² (hier n = 4) und der nächste Winkel
  const gno = (m, next) => ({ wu: m, hu: m, m: { l: next ? 2.2 : 0.8, r: 2.4, t: next ? 2.6 : 0.6, b: 2.6 }, draw(S, B, on, hitFn) {
    const pen = prfPen(S, B, on, hitFn), k0 = m - 1;
    if (next) pen.area('uW', prfSq(0, 0, k0), PRF_N, 0.1, 2, ['z2', 'z3'], { lw: 1.4 });
    for (let k = next ? m : 1; k <= m; k++) pen.area(next ? 'uN' : ['u' + k, 'uG'], [[k - 1, 0], [k, 0], [k, k], [0, k], [0, k - 1], [k - 1, k - 1]], CO[(k - 1) % 5], 0.3, next ? 2 : m === 3 ? 0 : 1, next ? ['z2', 'z3'] : [m === 3 ? 'z0' : 'z1'], { lw: 1.4 });
    if (!next) pen.area('uW', prfSq(0, 0, m), null, 0, undefined, null, { lw: 1.6 });
    grid(pen, 0, 0, m, m, null);
    pen.done();
    if (next) { pen.txt(k0 / 2 - 0.5, k0 / 2 - 0.5, 'n^2', 1.1); pen.braceT(0, k0, m, 'n'); pen.braceT(k0, m, m, '1'); pen.braceR(0, k0, m, 'n'); pen.braceB(0, m, 0, 'n+1'); pen.braceL(0, m, 0, 'n+1'); }
    else { if (B.u > B.fl * 1.2) for (let k = 1; k <= m; k++) pen.txt(k - 0.5, k - 0.5, String(2 * k - 1), Math.min(0.95, B.u / B.fl * 0.6)); pen.braceB(0, m, 0, m === n ? 'n' : String(m)); pen.braceR(0, m, m, m === n ? 'n' : String(m)); }
  } });
  PRF_DEF.bsu2 = {
    title: 'Beweis: Summe der ungeraden Zahlen', pre: '', res: '',
    head: PRF_H0 + 'die ' + prfL('farbigen Winkel', 'uG') + ' oder das ' + prfL('ganze Quadrat', 'uW') + PRF_H1,
    about: 'Die ungeraden Zahlen 1, 3, 5, … sind Winkel aus Feldern. Jeder Winkel passt genau um das bisherige Quadrat und macht dessen Seite um 1 länger. Die Summe der ersten n ungeraden Zahlen ist deshalb n².',
    hc: { u1: ST_B, u2: ST_G, u3: ST_O, u4: ST_R, u5: ST_V, uG: PRF_N, uW: PRF_N, uN: ST_V },
    steps: [
      { n: 'Die ersten Winkel', s: '\\mk{u1}{\\col{b}{1}}+\\mk{u2}{\\col{g}{3}}+\\mk{u3}{\\col{o}{5}}=\\mk{uW}{3^2}', op: '', ids: ['u1', 'u2', 'u3'], hue: ST_B, t: 'Jede ungerade Zahl ist ein Winkel aus Feldern: 1 Feld, dann 3 Felder, dann 5 Felder. Legt man die Winkel der Reihe nach an, entsteht jedes Mal ein grösseres Quadrat. Drei Winkel ergeben das Quadrat mit der Seite 3.' },
      { n: 'Ungerade Zahlen', s: '\\mk{u1}{\\col{b}{1}}+\\mk{u2}{\\col{g}{3}}+\\mk{u3}{\\col{o}{5}}+\\mk{u4}{\\col{r}{7}}+\\dots+\\mk{u5}{\\col{v}{(2n-1)}}=\\mk{uW}{n^2}', op: 'Winkel anlegen', box: true, ids: ['u1', 'u2', 'u3', 'u4', 'u5'], hue: ST_V, t: 'Nach n Winkeln hat das Quadrat die Seite n; im Bild ist n = 5. Der letzte Winkel ist die n-te ungerade Zahl, er hat 2n − 1 Felder.' },
      { n: 'Der nächste Winkel', s: '\\mk{uW}{n^2}+\\mk{uN}{\\col{v}{(2n+1)}}=(n+1)^2', op: 'nächster Winkel', ids: ['uN'], hue: ST_R, t: 'Warum passt es immer? Der nächste Winkel hat n Felder oben, n Felder rechts und 1 Feld in der Ecke, zusammen 2n + 1. Damit wird aus dem Quadrat n² das Quadrat (n + 1)². Im Bild ist n = 4.' },
      { n: 'Von n zu n + 1', s: '\\mk{uW}{1+3+5+\\dots+(2n-1)}+\\mk{uN}{\\col{v}{(2n+1)}}=(n+1)^2', op: 'einsetzen', ids: ['uW', 'uN'], hue: ST_G, t: 'Gilt die Formel für n Winkel, so gilt sie auch für n + 1 Winkel. Weil sie für den ersten Winkel stimmt, stimmt sie für jede Anzahl.' }
    ],
    pic: prfPic(st => (st === 0 ? gno(3, false) : st === 1 ? gno(n, false) : gno(n, true)))
  };
  // Geometrische Reihe: ein Quadrat der Fläche 1 immer wieder halbieren; K Stücke sind gezeichnet, der Rest ist gestrichelt
  const geo = K => ({ wu: 6, hu: 6, m: { l: 2.2, r: 0.8, t: 0.6, b: 2.6 }, draw(S, B, on, hitFn) {
    const pen = prfPen(S, B, on, hitFn), U = 6, row = K === 1 ? 0 : K === 2 ? 1 : 2; let x = 0, y = 0, w = 1, h = 1; const lab = [];
    for (let k = 1; k <= K; k++) {
      let r; if (k % 2) { r = [x, y, w / 2, h]; x += w / 2; w /= 2; } else { r = [x, y, w, h / 2]; y += h / 2; h /= 2; }
      pen.area('g' + k, prfSq(r[0] * U, r[1] * U, r[2] * U, r[3] * U), CO[(k - 1) % 6], 0.32, row, ['z' + row, 'z3']); lab.push([k, (r[0] + r[2] / 2) * U, (r[1] + r[3] / 2) * U, Math.min(r[2], r[3]) * U]);
    }
    pen.area('gR', prfSq(x * U, y * U, w * U, h * U), PRF_N, 0.07, row, ['z' + row], { dash: true }); if (K <= 2) lab.push([K, (x + w / 2) * U, (y + h / 2) * U, Math.min(w, h) * U]);
    pen.area('gW', prfSq(0, 0, U), null, 0, undefined, null, { lw: 1.8 });
    pen.done();
    lab.forEach(([k, cx, cy, s]) => { const z = Math.min(1.15, s * B.u / B.fl * 0.36); if (z >= 0.5) pen.txt(cx, cy, '\\frac{1}{' + Math.pow(2, k) + '}', z); });
    pen.braceB(0, U, 0, '1'); pen.braceL(0, U, 0, '1');
  } });
  const g_ = (k, c, v) => '\\mk{g' + k + '}{\\col{' + c + '}{\\frac{1}{' + v + '}}}';
  PRF_DEF.bsu3 = {
    title: 'Beweis: 1/2 + 1/4 + 1/8 + … = 1', pre: '', res: '',
    head: PRF_H0 + 'die ' + prfL('blaue Hälfte', 'g1') + ', der ' + prfL('Rest', 'gR') + ' oder das ' + prfL('ganze Quadrat', 'gW') + PRF_H1,
    about: 'Ein Quadrat mit der Fläche 1 wird immer wieder halbiert: 1/2, 1/4, 1/8 und so weiter. Nach jedem Schritt bleibt ein Rest, der so gross ist wie das letzte Stück. Weil der Rest gegen 0 geht, hat die unendliche Summe 1/2 + 1/4 + 1/8 + … den Wert 1.',
    hc: { g1: ST_B, g2: ST_G, g3: ST_O, g4: ST_R, gW: PRF_N, gR: PRF_N },
    steps: [
      { n: 'Das erste Stück', s: g_(1, 'b', 2) + '+\\mk{gR}{\\frac{1}{2}}=\\mk{gW}{1}', op: 'halbieren', ids: ['g1', 'gR'], hue: ST_B, t: 'Ein Quadrat mit der Fläche 1 wird halbiert. Die blaue Hälfte ist das erste Stück, die andere Hälfte ist der Rest.' },
      { n: 'Den Rest halbieren', s: g_(1, 'b', 2) + '+' + g_(2, 'g', 4) + '+\\mk{gR}{\\frac{1}{4}}=\\mk{gW}{1}', op: 'halbieren', ids: ['g2', 'gR'], hue: ST_G, t: 'Der Rest wird wieder halbiert: Ein Viertel kommt als Stück dazu, ein Viertel bleibt als Rest. Der Rest ist immer so gross wie das letzte Stück.' },
      { n: 'Immer wieder halbieren', s: g_(1, 'b', 2) + '+' + g_(2, 'g', 4) + '+' + g_(3, 'o', 8) + '+\\dots+\\frac{1}{2^n}+\\mk{gR}{\\frac{1}{2^n}}=\\mk{gW}{1}', op: 'Rest', ids: ['g1', 'g2', 'g3', 'g4', 'gR'], hue: ST_T, t: 'Nach n Stücken bleibt genau so viel frei, wie das letzte Stück gross ist. Der Rest wird mit jedem Schritt halb so gross.' },
      { n: 'Der Rest geht gegen 0', s: g_(1, 'b', 2) + '+' + g_(2, 'g', 4) + '+' + g_(3, 'o', 8) + '+' + g_(4, 'r', 16) + '+\\dots=\\mk{gW}{1}', op: 'geometrische Reihe', box: true, ids: ['gR'], hue: PRF_N, t: 'Halbiert man immer weiter, so geht der Rest gegen 0. Die Summe aller Stücke kommt der Fläche 1 beliebig nahe: Die unendliche Summe hat den Wert 1.' }
    ],
    pic: prfPic(st => geo(st === 0 ? 1 : st === 1 ? 2 : 6))
  };
})();

// ═════════════ Satz des Pythagoras (Thema Ähnlichkeit) ═════════════
(function () {
  const a = 3, b = 4, s = a + b;
  const T1 = [[[a, 0], [s, 0], [s, a]], [[s, a], [s, s], [b, s]], [[b, s], [0, s], [0, b]], [[0, b], [0, 0], [a, 0]]];   // Dreiecke in den Ecken: in der Mitte c²
  const T2 = [[[0, 0], [a, 0], [a, b]], [[0, 0], [a, b], [0, b]], [[a, b], [s, b], [s, s]], [[a, b], [s, s], [a, s]]];   // zwei Rechtecke: frei bleiben a² und b²
  // arr: Anordnung 1 oder 2; show: 'T' Dreiecke, 'C' c², 'A' a², 'B' b²
  const fig = (arr, show, cap, m) => ({ wu: s, hu: s, m, cap, draw(S, B, on, hitFn) {
    const pen = prfPen(S, B, on, hitFn), has = k => show.indexOf(k) >= 0, go = arr === 1 ? 0 : 1;
    pen.area('yW', prfSq(0, 0, s), null, 0, undefined, null, { lw: 1.6, dash: !has('T') });
    if (has('T')) (arr === 1 ? T1 : T2).forEach(t => pen.area('yT', t, ST_V, 0.17, go, ['z0', 'z1', 'z2', 'z4']));
    if (arr === 1 && has('C')) { pen.area('yC', [[a, 0], [s, a], [b, s], [0, b]], ST_R, 0.27, 0, ['z0', 'z2', 'z3'], { lw: 1.5 }); pen.txt(s / 2, s / 2, 'c^2', 1.2); }
    if (arr === 2 && has('A')) { pen.area('yA', prfSq(0, b, a), ST_B, 0.27, 1, ['z1', 'z2', 'z3'], { lw: 1.5 }); pen.txt(a / 2, b + a / 2, 'a^2', 1.15); }
    if (arr === 2 && has('B')) { pen.area('yB', prfSq(a, 0, b), ST_G, 0.27, 1, ['z1', 'z2', 'z3'], { lw: 1.5 }); pen.txt(a + b / 2, b / 2, 'b^2', 1.15); }
    pen.done();
    const d = 0.8 * B.fl / B.u;
    pen.txt(a / 2, -d, 'a'); pen.txt(a + b / 2, -d, 'b'); pen.txt(-d, b / 2, 'b'); pen.txt(-d, b + a / 2, 'a');
    if (arr === 1 && (has('T') || has('C'))) pen.txt((a + s) / 2 - 0.33, a / 2 + 0.44, 'c', 0.95);
    if (arr === 2 && has('T')) { pen.txt(a / 2 - 0.36, b / 2 + 0.27, 'c', 0.95); pen.txt(a + b / 2 - 0.27, b + a / 2 + 0.36, 'c', 0.95); }
  } });
  const M = { l: 1.8, r: 0.8, t: 0.6, b: 1.8 }, MR = { l: 1.8, r: 0.5, t: 0.6, b: 4.2 }, tT = '\\col{v}{4\\cdot\\frac{a\\cdot b}{2}}', T = '\\mk{yT}{' + tT + '}';
  PRF_DEF.bpy = {
    title: 'Beweis des Satzes von Pythagoras',
    head: PRF_H0 + 'die ' + prfL('vier Dreiecke', 'yT') + ', das ' + prfL('Quadrat c²', 'yC') + ' oder das ' + prfL('ganze Quadrat', 'yW') + PRF_H1,
    about: 'Vier gleiche rechtwinklige Dreiecke liegen in einem Quadrat mit der Seite a + b. Einmal bleibt in der Mitte das Quadrat c² frei, einmal bleiben die Quadrate a² und b² frei. Weil sich nur die Lage der Dreiecke ändert, sind die freien Flächen gleich gross: a² + b² = c².', pre: '', res: 'a^2+b^2=c^2', resName: 'Satz des Pythagoras',
    hc: { yW: PRF_N, yT: ST_V, yC: ST_R, yA: ST_B, yB: ST_G },
    steps: [
      { n: 'Vier Dreiecke im Quadrat', s: '\\mk{yW}{(a+b)^2}=' + T + '+\\mk{yC}{\\col{r}{c^2}}', op: '', ids: ['yT', 'yC'], hue: ST_R, t: 'Im Quadrat mit der Seite a + b liegen vier gleiche rechtwinklige Dreiecke mit den Katheten a und b. In der Mitte bleibt ein Viereck mit vier Seiten der Länge c frei. Es ist ein Quadrat, weil die beiden spitzen Winkel des Dreiecks zusammen 90° ergeben.' },
      { n: 'Dreiecke verschieben', s: '\\mk{yW}{(a+b)^2}=' + T + '+\\mk{yA}{\\col{b}{a^2}}+\\mk{yB}{\\col{g}{b^2}}', op: 'verschieben', ids: ['yA', 'yB'], hue: ST_B, t: 'Dieselben vier Dreiecke werden im gleichen Quadrat zu zwei Rechtecken zusammengeschoben. Frei bleiben jetzt zwei Quadrate: a² und b².' },
      { n: 'Vergleichen', s: T + '+\\mk{yC}{\\col{r}{c^2}}=' + T + '+\\mk{yA}{\\col{b}{a^2}}+\\mk{yB}{\\col{g}{b^2}}', op: 'gleiche Fläche', ids: ['yC', 'yA', 'yB'], hue: ST_V, t: 'Beide Bilder zeigen dasselbe Quadrat mit denselben vier Dreiecken. Was frei bleibt, muss deshalb in beiden Bildern gleich gross sein.' },
      { n: 'Dreiecke wegnehmen', s: '\\mk{yC}{\\col{r}{c^2}}=\\mk{yA}{\\col{b}{a^2}}+\\mk{yB}{\\col{g}{b^2}}', op: 'Dreiecke wegnehmen', ids: ['yC', 'yA', 'yB'], hue: ST_G, t: 'Nimmt man auf beiden Seiten die vier Dreiecke weg, bleibt links das Quadrat über der Hypotenuse, und rechts bleiben die Quadrate über den Katheten.' },
      { n: 'Kontrolle durch Rechnen', s: '\\mk{yA}{\\col{b}{a^2}}+\\mk{yT}{\\col{v}{2ab}}+\\mk{yB}{\\col{g}{b^2}}=\\mk{yT}{\\col{v}{2ab}}+\\mk{yC}{\\col{r}{c^2}}', op: 'binomische Formel', ids: ['yT'], hue: ST_O, t: 'Dasselbe mit der binomischen Formel: (a + b)² = a² + 2ab + b², und die vier Dreiecke haben zusammen die Fläche 2ab. Zieht man 2ab auf beiden Seiten ab, bleibt a² + b² = c².' }
    ],
    pic: prfPic(st => (st === 0 ? fig(1, 'TC', '', M) : st === 1 ? fig(2, 'TAB', '', M) : st === 3 ? [fig(1, 'C', '\\col{r}{c^2}', MR), '=', fig(2, 'AB', '\\col{b}{a^2}+\\col{g}{b^2}', MR)]
      : [fig(1, 'TC', tT + '+\\col{r}{c^2}', MR), '=', fig(2, 'TAB', tT + '+\\col{b}{a^2}+\\col{g}{b^2}', MR)]))
  };
})();

// ═════════════ Grenzwert sin(h)/h und Ableitung des Sinus (zwei Beweise, Thema Differentialrechnung) ═════════════
(function () {
  const R = 6, h = 0.75, cs = Math.cos(h), sn = Math.sin(h), tn = Math.tan(h), x = 0.55, k = 0.5;
  const arc = (a0, a1, r) => { const p = []; for (let i = 0; i <= 28; i++) { const a = a0 + (a1 - a0) * i / 28; p.push([r * Math.cos(a), r * Math.sin(a)]); } return p; };
  // Sektor im Einheitskreis: show 'I' inneres Dreieck, 'S' Sektor, 'O' äusseres Dreieck
  const sec = (show, cap, m) => ({ wu: 6.3, hu: 6.1, m, cap, draw(S, B, on, hitFn) {
    const pen = prfPen(S, B, on, hitFn), has = q => show.indexOf(q) >= 0, d = B.fl / B.u, zs = ['z0', 'z1', 'z2', 'z3'];
    S.poly(pen.P(arc(0, Math.PI / 2, R)), { col: 'M', lw: 1 }); pen.seg(0, 0, 0, R, { col: 'M', lw: 1 });
    if (has('O')) pen.area('nO', [[0, 0], [R, 0], [R, R * tn]], ST_R, 0.15, 0, zs);
    if (has('S')) pen.area('nS', [[0, 0]].concat(arc(0, h, R)), ST_O, 0.3, 0, zs);
    if (has('I')) pen.area('nI', [[0, 0], [R, 0], [R * cs, R * sn]], ST_G, 0.34, 0, zs);
    pen.seg(0, 0, R, 0, { col: 'T', lw: 1.4 }); pen.done();
    S.poly(pen.P(arc(0, h, 1.5)), { col: 'T', lw: 1 }); pen.txt(2.05 * Math.cos(h / 2), 2.05 * Math.sin(h / 2), 'h', 0.95);
    pen.txt(R / 2, -0.85 * d, '1', 0.95);
    if (has('I')) { pen.seg(R * cs, 0, R * cs, R * sn, { col: ST_G, lw: 1.6, dash: true }); pen.txt(R * cs - 0.3 * d, R * sn * 0.42, '\\col{g}{\\sin(h)}', 0.9, 'r'); }
    if (has('O')) pen.txt(R + 0.4 * d, R * tn / 2, '\\col{r}{\\tan(h)}', 0.9, 'l');
    if (has('S') && !has('I')) pen.txt(R * Math.cos(h / 2) + 0.5 * d, R * Math.sin(h / 2) + 0.2 * d, '\\col{o}{h}', 0.95, 'l');
  } });
  // Zunahme des Sinus: Punkte zu den Winkeln x und x + h auf dem Einheitskreis
  const rise = m => ({ wu: 6.3, hu: 6.1, m, draw(S, B, on, hitFn) {
    const pen = prfPen(S, B, on, hitFn), d = B.fl / B.u, p1 = [R * Math.cos(x), R * Math.sin(x)], p2 = [R * Math.cos(x + k), R * Math.sin(x + k)], w = 0.07;
    S.poly(pen.P(arc(0, Math.PI / 2, R)), { col: 'M', lw: 1 }); pen.seg(0, 0, R, 0, { col: 'T', lw: 1.3 }); pen.seg(0, 0, 0, R, { col: 'T', lw: 1.3 });
    pen.seg(0, 0, p1[0], p1[1], { col: 'T', lw: 1.2 }); pen.seg(0, 0, p2[0], p2[1], { col: 'T', lw: 1.2 });
    pen.seg(0, p1[1], p1[0], p1[1], { col: 'M', lw: 1, dash: true }); pen.seg(0, p2[1], p2[0], p2[1], { col: 'M', lw: 1, dash: true });
    const band = arc(x, x + k, R + w).concat(arc(x, x + k, R - w).reverse());
    pen.area('nA', band, ST_O, 0.85, 0, ['z0', 'z1', 'z3'], { line: false });
    pen.area('nD', [[p2[0] - w, p1[1]], [p2[0] + w, p1[1]], [p2[0] + w, p2[1]], [p2[0] - w, p2[1]]], ST_G, 0.9, 0, ['z0', 'z3'], { line: false });
    pen.done();
    S.circ(B.X(p1[0]), B.Y(p1[1]), 3.5, { fill: 'T', stroke: 'T', lw: 1 }); S.circ(B.X(p2[0]), B.Y(p2[1]), 3.5, { fill: 'T', stroke: 'T', lw: 1 });
    S.poly(pen.P(arc(0, x, 1.5)), { col: 'T', lw: 1 }); pen.txt(2.0 * Math.cos(x / 2), 2.0 * Math.sin(x / 2), 'x', 0.95);
    S.poly(pen.P(arc(x, x + k, 2.5)), { col: ST_O, lw: 1.4 }); pen.txt(3.0 * Math.cos(x + k / 2), 3.0 * Math.sin(x + k / 2), '\\col{o}{h}', 0.95);
    pen.txt((R + 0.9 * d) * Math.cos(x + k / 2), (R + 0.9 * d) * Math.sin(x + k / 2), '\\col{o}{h}', 0.95);
    pen.txt(-0.4 * d, p1[1], '\\sin(x)', 0.9, 'r'); pen.txt(-0.4 * d, p2[1], '\\sin(x+h)', 0.9, 'r');
    pen.txt(p1[0] / 2 + 0.3, p1[1] / 2 - 0.55 * d, '1', 0.9);
  } });
  const M = { l: 1.0, r: 4.4, t: 0.6, b: 2.0 }, MR = { l: 0.8, r: 3.9, t: 0.6, b: 4.4 }, MD = { l: 5.4, r: 1.6, t: 0.6, b: 0.8 };
  const fS = '\\frac{\\sin(h)}{h}';
  PRF_DEF.bsl = {
    title: 'Beweis des Grenzwerts sin(h)/h', pre: '', res: '',
    head: PRF_H0 + 'das ' + prfL('grüne Dreieck', 'nI') + ', der ' + prfL('Kreissektor', 'nS') + ' oder das ' + prfL('rote Dreieck', 'nO') + PRF_H1,
    about: 'Im Einheitskreis liegt ein Kreissektor zwischen zwei Dreiecken. Vergleicht man die drei Flächen, so ist sin(h)/h zwischen cos(h) und 1 eingeschlossen. Für h gegen 0 geht sin(h)/h deshalb gegen 1 – wenn h im Bogenmass gemessen wird.',
    hc: { nI: ST_G, nS: ST_O, nO: ST_R },
    steps: [
      { n: 'Drei Flächen im Einheitskreis', s: '\\mk{nI}{\\col{g}{\\frac{\\sin(h)}{2}}}\\le\\mk{nS}{\\col{o}{\\frac{h}{2}}}\\le\\mk{nO}{\\col{r}{\\frac{\\tan(h)}{2}}}', op: 'Flächen vergleichen', ids: ['nI', 'nS', 'nO'], hue: ST_O, t: 'Zum Winkel h (im Bogenmass) gehört im Einheitskreis ein Kreissektor mit der Fläche h/2. Das grüne Dreieck mit der Höhe sin(h) liegt im Sektor, das rote Dreieck mit der Höhe tan(h) enthält ihn.' },
      { n: 'Durch die grüne Fläche teilen', s: '\\mk{nI}{\\col{g}{1}}\\le\\mk{nS}{\\col{o}{\\frac{h}{\\sin(h)}}}\\le\\mk{nO}{\\col{r}{\\frac{1}{\\cos(h)}}}', op: 'teilen', ids: ['nI', 'nS', 'nO'], hue: ST_G, t: 'Alle drei Flächen werden durch die grüne Fläche geteilt. Für einen spitzen Winkel ist sin(h) positiv, deshalb bleibt die Reihenfolge erhalten. Aus tan(h) : sin(h) wird 1 : cos(h).' },
      { n: 'Kehrwerte bilden', s: '\\mk{nO}{\\col{r}{\\cos(h)}}\\le\\mk{nS}{\\col{o}{' + fS + '}}\\le\\mk{nI}{\\col{g}{1}}', op: 'Kehrwert', ids: ['nS'], hue: ST_R, t: 'Bei Kehrwerten positiver Zahlen dreht sich die Reihenfolge um: Die grösste Zahl wird zur kleinsten.' },
      { n: 'h gegen 0', s: '\\lim\\limits_{h\\to0}\\mk{nS}{\\col{o}{' + fS + '}}=1', op: 'h → 0', box: true, ids: ['nS'], hue: ST_V, t: 'Für h → 0 geht cos(h) gegen 1. Der Quotient ist zwischen cos(h) und 1 eingeschlossen und geht deshalb auch gegen 1. Im Bild werden die drei Flächen fast gleich gross.' }
    ],
    pic: prfPic(st => (st === 0 ? [sec('I', '\\col{g}{\\frac{\\sin(h)}{2}}', MR), '\\le', sec('S', '\\col{o}{\\frac{h}{2}}', MR), '\\le', sec('O', '\\col{r}{\\frac{\\tan(h)}{2}}', MR)] : sec('ISO', '', M)))
  };
  PRF_DEF.bsn = {
    title: 'Beweis der Ableitung des Sinus', pre: "\\sin'(x)", res: "\\sin'(x)=\\cos(x)", resName: 'Ableitung des Sinus',
    head: PRF_H0 + 'die ' + prfL('grüne Strecke', 'nD') + ' oder der ' + prfL('Bogen h', 'nA') + PRF_H1,
    about: 'Im Einheitskreis ist sin(x) die Höhe eines Punktes. Der Differenzenquotient vergleicht die Zunahme der Höhe mit dem Bogen h. Mit dem Additionstheorem und dem Grenzwert von sin(h)/h ergibt sich die Ableitung cos(x).',
    hc: { nD: ST_G, nA: ST_O },
    steps: [
      { n: 'Die Zunahme des Sinus', s: "\\sin'(x)=\\lim\\limits_{h\\to0}\\frac{\\mk{nD}{\\col{g}{\\sin(x+h)-\\sin(x)}}}{\\mk{nA}{\\col{o}{h}}}", op: 'Definition', ids: ['nD', 'nA'], hue: ST_G, t: 'Im Einheitskreis ist sin(x) die Höhe des Punktes zum Winkel x. Geht man auf dem Kreis um den Bogen h weiter, wächst die Höhe um die grüne Strecke.' },
      { n: 'Additionstheorem', s: '=\\lim\\limits_{h\\to0}\\frac{\\mk{nD}{\\col{g}{\\sin(x)\\cos(h)+\\cos(x)\\sin(h)-\\sin(x)}}}{\\mk{nA}{\\col{o}{h}}}', op: 'Additionstheorem', ids: ['nD'], hue: ST_B, t: 'sin(x+h) wird mit dem Additionstheorem zerlegt: sin(x+h) = sin(x)·cos(h) + cos(x)·sin(h).' },
      { n: 'Ordnen', s: '=\\lim\\limits_{h\\to0}\\left(\\cos(x)\\cdot\\col{o}{' + fS + '}+\\sin(x)\\cdot\\frac{\\cos(h)-1}{h}\\right)', op: 'ordnen', ids: ['nD'], hue: ST_T, t: 'Die Summanden mit sin(x) werden zusammengefasst. Es entstehen zwei Quotienten, die nur von h abhängen.' },
      { n: 'Grenzwerte einsetzen', s: '=\\cos(x)\\cdot\\col{o}{1}+\\sin(x)\\cdot0', op: 'h → 0', ids: ['nD', 'nA'], hue: ST_R, t: 'Der erste Quotient geht gegen 1, das zeigt der Beweis des Grenzwerts sin(h)/h; der zweite geht gegen 0. Im Bild: Der kurze Bogen ist fast gerade und steht senkrecht zum Radius. Die Höhe wächst deshalb etwa um h·cos(x).' }
    ],
    pic: prfPic(() => rise(MD))
  };
})();

// ═════════════ Additionstheorem des Sinus (Thema Trigonometrische Funktionen) ═════════════
(function () {
  const H = 5, p = 3.6, q = 2.6, A = [0, 0], D = [p, 0], Bp = [p + q, 0], Cp = [p, H], al = Math.atan(p / H), be = Math.atan(q / H);
  // show: 'W' ganzes Dreieck, '1' linkes, '2' rechtes Teildreieck
  const tri = (show, cap, m) => ({ wu: p + q, hu: H, m, cap, draw(S, B, on, hitFn) {
    const pen = prfPen(S, B, on, hitFn), has = k => show.indexOf(k) >= 0, d = B.fl / B.u, both = has('1') && has('2');
    if (has('W') && !both) pen.area('aW', [A, Bp, Cp], ST_V, 0.2, 0, ['z0', 'z4']);
    if (has('1')) pen.area(both ? ['a1', 'aW'] : 'a1', [A, D, Cp], ST_G, 0.3, 2, ['z0', 'z2', 'z4']);
    if (has('2')) pen.area(both ? ['a2', 'aW'] : 'a2', [D, Bp, Cp], ST_O, 0.3, 3, ['z0', 'z3', 'z4']);
    if (!has('W') && !both) S.poly(pen.P([A, Bp, Cp]), { col: 'M', lw: 1, dash: true, close: true, a: 0.6 });
    const w = 0.05; pen.area('aH', [[p - w, 0], [p + w, 0], [p + w, H], [p - w, H]], ST_B, has('W') && !both ? 0.001 : 0.85, undefined, null, { line: false });
    pen.done();
    if (!(has('W') && !both)) { pen.seg(p, 0, p, H, { col: ST_B, lw: 1.6, dash: true }); pen.txt(p + (has('2') && !has('1') ? 1.1 : -0.8) * d, H * 0.3, '\\col{b}{h}', 0.95);
      const s = 0.35; S.poly(pen.P(has('1') ? [[p - s, 0], [p - s, s], [p, s]] : [[p + s, 0], [p + s, s], [p, s]]), { col: 'T', lw: 1 }); }
    if (has('1') || has('W')) pen.txt(p / 2 - 0.7 * d, H / 2 + 0.3 * d, 'a', 1);
    if (has('2') || has('W')) pen.txt(p + q / 2 + 0.7 * d, H / 2 + 0.3 * d, 'b', 1);
    const ang = (a0, a1, r) => { const P = []; for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12; P.push([p + r * Math.sin(a), H - r * Math.cos(a)]); } return P; };   // Winkel an der Spitze, von der Höhe aus gemessen
    if (has('W') && !both) { S.poly(pen.P(ang(-al, be, 1.2)), { col: 'T', lw: 1 }); pen.txt(p + 0.1, H - 1.2 - 0.75 * d, '\\alpha+\\beta', 0.85); }
    else { if (has('1')) { S.poly(pen.P(ang(-al, 0, 1.5)), { col: 'T', lw: 1 }); pen.txt(p - 2.0 * Math.sin(al / 2) - 0.1, H - 2.0 * Math.cos(al / 2), '\\alpha', 0.9); }
      if (has('2')) { S.poly(pen.P(ang(0, be, 1.7)), { col: 'T', lw: 1 }); pen.txt(p + 2.25 * Math.sin(be / 2) + 0.12, H - 2.25 * Math.cos(be / 2), '\\beta', 0.9); } }
    const r = Math.min(B.fl * 0.78, B.u * 0.45);
    if (has('1') && B.u > 14) Prf.tag(S, B.X(p * 0.62), B.Y(H * 0.14), 1, ST_G, r);
    if (has('2') && B.u > 14) Prf.tag(S, B.X(p + q * 0.36), B.Y(H * 0.14), 2, ST_O, r);
  } });
  const M = { l: 1.6, r: 1.6, t: 0.7, b: 0.9 }, MR = { l: 1.4, r: 1.4, t: 0.7, b: 3.4 };
  const W = '\\mk{aW}{\\frac{1}{2}\\,a\\,b\\,\\sin(\\alpha+\\beta)}', F1 = '\\frac{1}{2}\\,a\\,b\\,\\sin(\\alpha)\\cos(\\beta)', F2 = '\\frac{1}{2}\\,a\\,b\\,\\cos(\\alpha)\\sin(\\beta)';
  PRF_DEF.bad = {
    title: 'Beweis des Additionstheorems',
    head: PRF_H0 + 'das ' + prfL('ganze Dreieck', 'aW') + ', das ' + prfL('Dreieck ①', 'a1') + ' oder das ' + prfL('Dreieck ②', 'a2') + PRF_H1,
    about: 'Ein Dreieck mit den Seiten a und b und dem Winkel α + β dazwischen hat die Fläche ½·a·b·sin(α + β). Die Höhe teilt es in zwei Dreiecke, deren Flächen man mit derselben Formel berechnet. Der Vergleich ergibt sin(α + β) = sin(α)·cos(β) + cos(α)·sin(β).', pre: '', res: '\\sin(\\alpha+\\beta)=\\sin(\\alpha)\\cos(\\beta)+\\cos(\\alpha)\\sin(\\beta)', resName: 'Additionstheorem',
    hc: { aW: ST_V, a1: ST_G, a2: ST_O, aH: ST_B },
    steps: [
      { n: 'Ein Dreieck, zwei Teile', s: W + '=\\mk{a1}{\\col{g}{A_1}}+\\mk{a2}{\\col{o}{A_2}}', op: 'zerlegen', ids: ['a1', 'a2'], hue: ST_V, t: 'Die Seiten a und b schliessen an der Spitze den Winkel α + β ein; die Fläche des ganzen Dreiecks ist ½·a·b·sin(α + β). Die Höhe h teilt das Dreieck in zwei rechtwinklige Dreiecke ① und ②.' },
      { n: 'Die Höhe', s: '\\mk{aH}{\\col{b}{h}}=a\\cdot\\cos(\\alpha)=b\\cdot\\cos(\\beta)', op: 'Ankathete', ids: ['aH'], hue: ST_B, t: 'In beiden Teildreiecken ist h die Ankathete des Winkels an der Spitze: h = a·cos(α) und h = b·cos(β).' },
      { n: 'Linkes Dreieck', s: '\\mk{a1}{\\col{g}{A_1}}=\\frac{1}{2}\\,a\\,\\mk{aH}{\\col{b}{h}}\\,\\sin(\\alpha)=\\mk{a1}{\\col{g}{' + F1 + '}}', op: 'h = b·cos(β)', ids: ['a1'], hue: ST_G, t: 'Das Dreieck ① hat die Seiten a und h, die den Winkel α einschliessen. Seine Fläche ist ½·a·h·sin(α). Für h wird b·cos(β) eingesetzt.' },
      { n: 'Rechtes Dreieck', s: '\\mk{a2}{\\col{o}{A_2}}=\\frac{1}{2}\\,b\\,\\mk{aH}{\\col{b}{h}}\\,\\sin(\\beta)=\\mk{a2}{\\col{o}{' + F2 + '}}', op: 'h = a·cos(α)', ids: ['a2'], hue: ST_O, t: 'Das Dreieck ② hat die Seiten b und h, die den Winkel β einschliessen. Seine Fläche ist ½·b·h·sin(β). Für h wird a·cos(α) eingesetzt.' },
      { n: 'Zusammensetzen', s: W + '=\\mk{a1}{\\col{g}{' + F1 + '}}+\\mk{a2}{\\col{o}{' + F2 + '}}', op: 'einsetzen', ids: ['a1', 'a2'], hue: ST_R, t: 'Beide Flächen werden in die erste Zeile eingesetzt. Jeder Summand enthält den Faktor ½·a·b. Teilt man durch ihn, bleibt das Additionstheorem.' }
    ],
    pic: prfPic((st, narrow) => (st === 0 || st === 4 ? (narrow ? tri('12', '', M) : [tri('W', '\\frac{1}{2}\\,a\\,b\\,\\sin(\\alpha+\\beta)', MR), '=', tri('1', '\\col{g}{A_1}', MR), '+', tri('2', '\\col{o}{A_2}', MR)]) : tri('12', '', M)))
  };
})();

// ═════════════ Totale Wahrscheinlichkeit und Satz von Bayes (Thema Statistik und Stochastik rechnen) ═════════════
(function () {
  const U = 6, pa = 0.4, pb1 = 0.75, pb2 = 0.3, xa = U * pa, y1 = U * pb1, y2 = U * pb2, nA = '\\overline{A}';
  // show: 'c' Streifen A und Ā, '1' A∩B, '2' Ā∩B, 'l' Beschriftung der Höhen
  const sq = (show, cap, m) => ({ wu: U, hu: U, m, cap, draw(S, B, on, hitFn) {
    const pen = prfPen(S, B, on, hitFn), has = k => show.indexOf(k) >= 0, lab = B.u > 15;
    if (has('c')) { pen.area('wA', prfSq(0, 0, xa, U), ST_B, 0.13, 0, ['z0', 'z1']); pen.area('wN', prfSq(xa, 0, U - xa, U), ST_O, 0.13, 0, ['z0', 'z2']); }
    else pen.area('wW', prfSq(0, 0, U), null, 0, undefined, null, { dash: true });
    if (has('1')) pen.area(['w1', 'wB'], prfSq(0, 0, xa, y1), ST_G, 0.36, 1, ['z1', 'z3', 'z4'], { lw: 1.4 });
    if (has('2')) pen.area(['w2', 'wB'], prfSq(xa, 0, U - xa, y2), ST_R, 0.36, 2, ['z2', 'z3', 'z4'], { lw: 1.4 });
    pen.done();
    if (has('1') && lab) pen.txt(xa / 2, y1 / 2, 'A\\cap B', 0.9);
    if (has('2') && lab) pen.txt((xa + U) / 2, y2 / 2, nA + '\\cap B', 0.9);
    if (has('c') && lab) { pen.txt(xa / 2, (y1 + U) / 2, 'A\\cap\\overline{B}', 0.8); pen.txt((xa + U) / 2, (y2 + U) / 2, nA + '\\cap\\overline{B}', 0.8); }
    if (has('l')) { pen.braceB(0, xa, 0, 'P(A)'); pen.braceB(xa, U, 0, 'P(' + nA + ')'); pen.braceL(0, y1, 0, 'P(B\\mid A)'); pen.braceR(0, y2, U, 'P(B\\mid' + nA + ')'); pen.braceT(0, U, U, '1'); }
  } });
  const M = { l: 6.2, r: 6.6, t: 2.4, b: 2.6 }, MR = { l: 0.8, r: 0.8, t: 0.6, b: 3.6 };
  PRF_DEF.bby = {
    title: 'Beweis des Satzes von Bayes',
    head: PRF_H0 + 'der ' + prfL('Streifen A', 'wA') + ', der ' + prfL('Streifen Ā', 'wN') + ' oder die ' + prfL('Fläche B', 'wB') + PRF_H1,
    about: 'Im Einheitsquadrat sind Wahrscheinlichkeiten Flächen. Die Breite eines Streifens ist P(A) oder P(Ā), die Höhe der gefärbten Fläche ist die bedingte Wahrscheinlichkeit von B. Die Summe der beiden Flächen ist P(B); der Anteil der grünen Fläche daran ist P(A|B).', pre: '', sep: 3, res: 'P(A\\mid B)=\\frac{P(A)\\cdot P(B\\mid A)}{P(A)\\cdot P(B\\mid A)+P(' + nA + ')\\cdot P(B\\mid' + nA + ')}', resName: 'Satz von Bayes',
    hc: { wA: ST_B, wN: ST_O, w1: ST_G, w2: ST_R, wB: PRF_N },
    steps: [
      { n: 'Das Einheitsquadrat', s: '\\mk{wA}{\\col{b}{P(A)}}+\\mk{wN}{\\col{o}{P(' + nA + ')}}=1', op: '', ids: ['wA', 'wN'], hue: ST_B, t: 'Das Quadrat hat die Fläche 1 und steht für alle Fälle. Der linke Streifen hat die Breite P(A), der rechte die Breite P(Ā): Entweder tritt A ein oder nicht.' },
      { n: 'Breite mal Höhe', s: '\\mk{w1}{\\col{g}{P(A\\cap B)}}=\\mk{wA}{\\col{b}{P(A)}}\\cdot P(B\\mid A)', op: 'Breite · Höhe', ids: ['w1'], hue: ST_G, t: 'Im Streifen A ist der Anteil P(B|A) grün gefärbt. Die grüne Fläche ist Breite mal Höhe: P(A)·P(B|A). Das ist die Wahrscheinlichkeit, dass A und B zusammen eintreten.' },
      { n: 'Der zweite Streifen', s: '\\mk{w2}{\\col{r}{P(' + nA + '\\cap B)}}=\\mk{wN}{\\col{o}{P(' + nA + ')}}\\cdot P(B\\mid' + nA + ')', op: 'Breite · Höhe', ids: ['w2'], hue: ST_R, t: 'Im Streifen Ā ist der Anteil P(B|Ā) rot gefärbt. Die rote Fläche ist P(Ā)·P(B|Ā): Ā und B treten zusammen ein.' },
      { n: 'Totale Wahrscheinlichkeit', s: '\\mk{wB}{P(B)}=\\mk{w1}{\\col{g}{P(A)\\cdot P(B\\mid A)}}+\\mk{w2}{\\col{r}{P(' + nA + ')\\cdot P(B\\mid' + nA + ')}}', op: 'addieren', box: true, ids: ['w1', 'w2'], hue: ST_V, t: 'B tritt entweder zusammen mit A ein (grün) oder zusammen mit Ā (rot). P(B) ist die Summe der beiden Flächen.' },
      { n: 'Nur noch B zählt', s: 'P(A\\mid B)=\\frac{\\mk{w1}{\\col{g}{P(A\\cap B)}}}{\\mk{wB}{P(B)}}', op: 'Definition', ids: ['w1', 'w2'], hue: ST_O, t: 'Weiss man, dass B eingetreten ist, zählen nur noch die grüne und die rote Fläche. P(A|B) ist der Anteil der grünen Fläche an beiden zusammen. Setzt man die Flächen ein, entsteht der Satz von Bayes.' }
    ],
    pic: prfPic((st, narrow) => (st === 4 && !narrow ? [sq('1', '\\col{g}{P(A\\cap B)}', MR), ':', sq('12', 'P(B)', MR)] : sq('c12l', '', M)))
  };
})();

// ═════════════ Determinante als Fläche eines Parallelogramms (Thema Vektoren in der Ebene) ═════════════
(function () {
  const a = 5, c = 1.6, b = 1.9, d = 4.2, W = a + b, H = c + d, zs = ['z0', 'z1'];
  const fig = { wu: W, hu: H, m: { l: 2.4, r: 2.4, t: 2.4, b: 2.6 }, draw(S, B, on, hitFn) {
    const pen = prfPen(S, B, on, hitFn), u = B.fl / B.u;
    pen.area('tW', prfSq(0, 0, W, H), null, 0, undefined, null, { lw: 1.4 });
    pen.area('tR', prfSq(a, 0, b, c), ST_R, 0.3, 0, zs); pen.area('tR', prfSq(0, d, b, c), ST_R, 0.3, 0, zs);
    pen.area('t1', [[0, 0], [a, 0], [a, c]], ST_G, 0.3, 0, zs); pen.area('t1', [[W, H], [b, H], [b, d]], ST_G, 0.3, 0, zs);
    pen.area('t2', [[a, c], [W, c], [W, H]], ST_O, 0.3, 0, zs); pen.area('t2', [[0, 0], [0, d], [b, d]], ST_O, 0.3, 0, zs);
    pen.area('tP', [[0, 0], [a, c], [W, H], [b, d]], ST_B, 0.3, 2, ['z0', 'z2', 'z3'], { lw: 1.8 });
    pen.done();
    pen.txt(W / 2, H / 2, '\\col{b}{A}', 1.3);
    pen.seg(0, 0, a, c, { col: ST_B, lw: 2.6 }); pen.seg(0, 0, b, d, { col: ST_B, lw: 2.6 });
    S.circ(B.X(a), B.Y(c), 3.5, { fill: 'T', stroke: 'T', lw: 1 }); S.circ(B.X(b), B.Y(d), 3.5, { fill: 'T', stroke: 'T', lw: 1 }); S.circ(B.X(0), B.Y(0), 3.5, { fill: 'T', stroke: 'T', lw: 1 });
    if (B.u > 16) { pen.txt(a - 0.2, c + 0.85 * u, '(a\\mid c)', 0.85, 'r'); pen.txt(b + 0.55 * u, d - 0.75 * u, '(b\\mid d)', 0.85, 'l'); }
    pen.braceB(0, a, 0, 'a'); pen.braceB(a, W, 0, 'b'); pen.braceL(0, d, 0, 'd'); pen.braceL(d, H, 0, 'c'); pen.braceR(0, c, W, 'c'); pen.braceR(c, H, W, 'd'); pen.braceT(0, b, H, 'b'); pen.braceT(b, W, H, 'a');
  } };
  PRF_DEF.bdt = {
    title: 'Beweis: Determinante als Fläche',
    head: PRF_H0 + 'das ' + prfL('blaue Parallelogramm', 'tP') + ', die ' + prfL('roten Rechtecke', 'tR') + ', die ' + prfL('grünen Dreiecke', 't1') + ' oder die ' + prfL('orangen Dreiecke', 't2') + PRF_H1,
    about: 'Zwei Vektoren (a | c) und (b | d) spannen ein Parallelogramm auf. Legt man ein Rechteck darum und nimmt die überzähligen Rechtecke und Dreiecke weg, bleibt a·d − b·c. Diese Zahl heisst Determinante.', pre: 'A', res: 'A=a\\,d-b\\,c', resName: 'Determinante',
    hc: { tP: ST_B, tW: PRF_N, tR: ST_R, t1: ST_G, t2: ST_O },
    steps: [
      { n: 'Rechteck darumlegen', s: '\\mk{tP}{\\col{b}{A}}=\\mk{tW}{(a+b)(c+d)}-\\mk{tR}{\\col{r}{2\\cdot b\\,c}}-\\mk{t1}{\\col{g}{2\\cdot\\frac{a\\,c}{2}}}-\\mk{t2}{\\col{o}{2\\cdot\\frac{b\\,d}{2}}}', op: 'wegnehmen', ids: ['tP', 'tR', 't1', 't2'], hue: ST_B, t: 'Die Vektoren (a | c) und (b | d) spannen das blaue Parallelogramm auf. Es liegt in einem Rechteck mit den Seiten a + b und c + d. Weggenommen werden zwei Rechtecke b·c (rot), zwei Dreiecke mit den Katheten a und c (grün) und zwei Dreiecke mit den Katheten b und d (orange).' },
      { n: 'Ausmultiplizieren', s: '=\\mk{tW}{a\\,c+a\\,d+b\\,c+b\\,d}-\\mk{tR}{\\col{r}{2\\,b\\,c}}-\\mk{t1}{\\col{g}{a\\,c}}-\\mk{t2}{\\col{o}{b\\,d}}', op: 'ausmultiplizieren', ids: ['tW'], hue: ST_G, t: 'Die Fläche des grossen Rechtecks wird ausmultipliziert. Je zwei gleiche Dreiecke ergeben zusammen ein Rechteck: a·c und b·d.' },
      { n: 'Zusammenfassen', s: '=\\mk{tP}{\\col{b}{a\\,d-b\\,c}}', op: 'zusammenfassen', ids: ['tP'], hue: ST_O, t: 'a·c und b·d heben sich auf, von b·c bleibt eines mit Minuszeichen. Übrig bleibt a·d − b·c: die Determinante der beiden Vektoren.' },
      { n: 'Das Vorzeichen', s: '\\mk{tP}{\\col{b}{b\\,c-a\\,d}}=-(a\\,d-b\\,c)', op: 'Vektoren vertauscht', ids: ['tP'], hue: ST_R, t: 'Vertauscht man die beiden Vektoren, wechselt a·d − b·c das Vorzeichen. Die Determinante misst die Fläche mit Vorzeichen: Sie ist positiv, wenn der zweite Vektor links vom ersten liegt.' }
    ],
    pic: prfPic(() => fig)
  };
})();

// ═════════════ Zuordnung zu den Themen ═════════════
// Thema → Ansichten, die Beweise sind (Schlüssel wie in PRF_DEF; dieselben Schlüssel stehen in den Ansichtslisten der Themen)
const PRF_ENV = { alg: ['bbin1', 'bbin2', 'bbin3', 'bqe', 'blf'], seq: ['bsu1', 'bsu2', 'bsu3'], sim: ['bpy'], trig: ['bad'], vec2: ['bdt'], diff: ['bsq', 'bsl', 'bsn'], int: ['bhs', 'bpi'], prob: ['bby'] };
// gewählte Ansicht je Thema
const PRF_CURVIEW = {
  alg: () => (typeof ALG !== 'undefined' ? ALG.mode : null), seq: () => (typeof SEQ !== 'undefined' ? SEQ.view : null), sim: () => (typeof SIM !== 'undefined' ? SIM.view : null),
  trig: () => (typeof TRIG !== 'undefined' ? TRIG.view : null), vec2: () => (typeof KIT !== 'undefined' && KIT.envs.vec2 ? KIT.envs.vec2.view : null),
  diff: () => (typeof DIF !== 'undefined' ? DIF.view : null), int: () => (typeof ITG !== 'undefined' ? ITG.view : null), prob: () => (typeof PB !== 'undefined' ? PB.view : null)
};

// ═════════════ Gastgeber ═════════════
// Ist im aktuellen Thema ein Beweis gewählt, übernimmt PrfHost alles: Bild (drawFrame in 08_draw.js), Maus und Finger
// (Lauscher am Dokument, vor denen der Themen), Zustand { Ansicht: { st, hl } } (captureState/applyState in 09_events.js),
// Zurücksetzen (envReset in 32_env.js), Schritt-Knöpfe und Export im Panel, Überschrift. Ein Thema braucht nur:
// den Eintrag in seiner Ansichtsliste und am Anfang seines Panel-Aufbaus «if (PrfHost.panel(…)) return;».
const PrfHost = (function () {
  const H = { st: {}, scroll: {}, last: {}, S: null, beam: null, pa: null, ex: null, hv: '' };
  const on = (env, view) => !!(PRF_ENV[env] && PRF_ENV[env].indexOf(view) >= 0 && PRF_DEF[view]);
  const envOf = view => Object.keys(PRF_ENV).find(e => PRF_ENV[e].indexOf(view) >= 0) || null;
  function cur() {
    const env = typeof ENV !== 'undefined' ? ENV.cur : null, g = PRF_CURVIEW[env]; if (!g) return null;
    let v = null; try { v = g(); } catch (e) { v = null; }
    return on(env, v) ? { env, view: v, P: PRF_DEF[v] } : null;
  }
  const state = v => H.st[v] || (H.st[v] = { st: 0, hl: null });
  // ── Zustand (Rückgängig, Speichern/Laden) ──
  function capture() { const o = {}; Object.keys(H.st).forEach(v => { const q = H.st[v]; if (q.st || q.hl) o[v] = { st: q.st, hl: q.hl }; }); return o; }
  function apply(s) {
    H.st = {};
    if (s && typeof s === 'object') Object.keys(s).forEach(v => { if (PRF_DEF[v] && envOf(v)) { const c = Prf.clean(PRF_DEF[v], s[v]); if (c.st || c.hl) H.st[v] = c; } });
  }
  function reset(env) { (PRF_ENV[env] || []).forEach(v => { delete H.st[v]; delete H.scroll[v]; delete H.last[v]; }); }
  // ── Bild ──
  function build(c, W, Hh, exp) {
    const st = state(c.view), bm = prfBeam() && !exp, sm = !exp && (bm || W < 640 || !!c.P.scroll), S = difScene();
    const C = { view: c.view, fs: exp ? exp.fs : stSceneFs(W, Hh, 46), exp: !!exp, pp: { st: st.st, hl: st.hl }, beam: bm, scrollMode: sm, scroll: sm ? H.scroll[c.view] || 0 : 0, follow: sm && H.last[c.view] !== st.st };
    try { Prf.scene(S, W, Hh, C, c.P); } catch (e) { if (typeof console !== 'undefined') console.warn('Beweis', c.view, e); }
    return S;
  }
  function draw(w, h) {
    const c = cur(); if (!c) return;
    const pal = algPal();
    ctx.setLineDash([]); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, w, h);
    try { if (typeof lblEnd === 'function') lblEnd(); if (typeof clearMathLabelOverlay === 'function') clearMathLabelOverlay(); } catch (e) { /* ohne Beschriftungsebene */ }
    const S = build(c, w, h, null), st = state(c.view);
    H.last[c.view] = st.st; if (S.prfNew !== undefined) H.scroll[c.view] = S.prfNew;
    H.S = S; statPaint(S, w, h);
    if (typeof drawLaserPointer === 'function') drawLaserPointer();
    const bm = prfBeam(); if (H.beam !== bm) { H.beam = bm; setTimeout(refresh, 0); }   // Beamer umgeschaltet: Überschrift anpassen
  }
  // ── LaTeX ──
  function tex(which) {
    const c = cur(); if (!c) return '';
    if (which === 'calc') return Prf.calcTex(c.P);
    const W = 760, Hh = 520; return stSceneTex(build(c, W, Hh, { fs: 11 }), W, Hh, c.P.title, 11);
  }
  // ── Panel: alles nach dem Theorietext des Themas ausblenden, dafür Schritt-Knöpfe und Export ──
  function exportBox() {
    if (H.ex) return H.ex.det;
    const det = difEl('details', 'geo-box td-sec'), ac = difEl('div', 'ex-actions'), ex = H.ex = { det };
    det.append(difEl('summary', null, 'Export'));
    const bj = difEl('button', null, '📷 JPEG'), bl = difEl('button', 'ex-primary', 'LaTeX (Bild)'), br = difEl('button', null, 'LaTeX (Rechenweg)'), bc = difEl('button', null, 'Kopieren');
    [bj, bl, br, bc].forEach(b => { b.type = 'button'; }); ac.append(bj, bl, br, bc);
    ex.ta = difEl('textarea', 'ex-out'); ex.ta.readOnly = true; ex.ta.placeholder = 'LaTeX-Code erscheint hier…'; ex.msg = difEl('div', 'ex-msg');
    det.append(ac, ex.ta, ex.msg);
    const make = which => { try { ex.ta.value = tex(which); } catch (e) { ex.ta.value = '% Fehler beim Erzeugen: ' + e.message; } return ex.ta.value; };
    ex.make = make;
    bj.addEventListener('click', () => { if (typeof exportJPEG === 'function') exportJPEG(); });
    bl.addEventListener('click', () => make('pic')); br.addEventListener('click', () => make('calc'));
    bc.addEventListener('click', () => { if (typeof texCopy === 'function') texCopy(ex, () => make('pic')); });
    return det;
  }
  function head(env, view) { if (typeof envHint === 'function') envHint(env, prfBeam() ? '' : PRF_DEF[view].head, () => H.S); }
  function go(d) {
    const c = cur(); if (!c) return; const st = state(c.view), k = st.st + d;
    if (k < 0 || k >= c.P.steps.length) return;
    st.st = k; st.hl = null; refresh(); difRedraw(); difCommit();
  }
  // o: { root: Panel des Themas, sel: Auswahl der Ansicht, desc: Element mit dem Theorietext }; Rückgabe: true, wenn die Ansicht ein Beweis ist
  function panel(env, view, o) {
    const act = on(env, view);
    if (typeof document === 'undefined' || !o || !o.root || !o.desc) return act;
    const root = o.root, kids = Array.prototype.slice.call(root.children), box0 = kids.find(ch => ch.classList && ch.classList.contains('prf-host-box')) || null, iD = kids.indexOf(o.desc);
    kids.forEach((ch, i) => {
      if (ch === box0 || i <= iD) return;
      if (act) { if (ch.dataset.prfHid === undefined) ch.dataset.prfHid = ch.style.display || ''; ch.style.display = 'none'; }
      else if (ch.dataset.prfHid !== undefined) { ch.style.display = ch.dataset.prfHid; delete ch.dataset.prfHid; }
    });
    if (!act) { if (box0) box0.remove(); if (H.pa && H.pa.env === env) H.pa = null; return false; }
    H.pa = { env, view, o };
    const P = PRF_DEF[view], st = state(view), N = P.steps.length, box = box0 || difEl('div', 'prf-host-box');
    if (!box0) o.desc.after(box);
    if (o.sel) o.sel.value = view;
    o.desc.replaceChildren(difEl('div', null, P.about));
    const lab = difEl('div', 'subpanel-label'); lab.style.marginTop = '8px';
    lab.append(difEl('span', null, 'Schritt ' + (st.st + 1) + ' von ' + N + ':'), document.createTextNode(' '), difEl('span', null, P.steps[st.st].n));
    const ab = difEl('div'); ab.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:8px;';
    const b1 = difBtn('◀ Schritt', () => go(-1), 'Vorheriger Schritt der Rechnung'), b2 = difBtn('Schritt ▶', () => go(1), 'Nächster Schritt der Rechnung');
    b1.disabled = st.st === 0; b2.disabled = st.st === N - 1; ab.append(b1, b2);
    box.replaceChildren(lab, ab, exportBox());
    head(env, view);
    return true;
  }
  function refresh() { const c = cur(), a = H.pa; if (c && a && a.env === c.env) panel(c.env, c.view, a.o); }
  // ── Maus und Finger: am Dokument (Fangphase), damit die Lauscher der Themen am Zeichenfeld nichts mehr erhalten ──
  if (typeof document !== 'undefined' && document.addEventListener) {
    const cvs = () => document.getElementById('canvas');
    const pos = e => { const r = cvs().getBoundingClientRect(), t = e.touches && e.touches[0] ? e.touches[0] : (e.changedTouches && e.changedTouches[0]) || e; return { x: t.clientX - r.left, y: t.clientY - r.top }; };
    const stop = e => { e.stopImmediatePropagation(); e.stopPropagation(); if (e.cancelable && e.type !== 'wheel') e.preventDefault(); };
    const mine = e => { const c = cur(); return c && e.target === cvs() ? c : null; };
    const clamp = (S, v) => Math.max(0, Math.min((S && S.prfMax) || 0, v));
    let down = null;
    const start = e => {
      const c = mine(e); if (!c) return; stop(e);
      if (e.touches && e.touches.length !== 1) { down = null; return; }
      if (e.type === 'mousedown' && e.button) return;
      down = { p: pos(e), s0: H.scroll[c.view] || 0, moved: false };
    };
    const move = e => {
      const c = mine(e); if (!c) return; stop(e);
      const S = H.S, cv = cvs();
      if (e.type === 'mouseleave') { if (H.hv) { H.hv = ''; if (typeof envHintOff === 'function') envHintOff(); } return; }
      const p = pos(e);
      if (down) {
        if (!down.moved && Math.abs(p.y - down.p.y) > 6 && S && S.prfMax > 0 && S.prfView && down.p.y >= S.prfView[0] && down.p.y <= S.prfView[1]) down.moved = true;   // Ziehen scrollt nur im Bereich der Rechnung
        if (down.moved) { H.scroll[c.view] = clamp(S, down.s0 - (p.y - down.p.y)); difRedraw(); }
        return;
      }
      const q = Prf.hit(S, p.x, p.y), key = q ? q.k + '|' + q.st + '|' + (q.id || '') : '';
      cv.style.cursor = q ? 'pointer' : '';
      if (key !== H.hv) { H.hv = key; if (typeof envHintOn !== 'function') return; if (!q) envHintOff(); else envHintOn(q.k === 'a' ? (q.zs || ['z' + q.st]) : q.k === 't' ? [q.id] : c.P.steps[q.st].ids); }   // Zeigen: Zeile → Fläche, Fläche → Zeilen
    };
    const end = e => {
      const d = down; if (!d) return; const c = cur(); down = null; if (!c) return;
      if (e.target === cvs()) stop(e);
      if (d.moved || e.type === 'touchcancel') return;
      const q = Prf.hit(H.S, d.p.x, d.p.y); if (!q) return;
      const st = state(c.view), hl = q.k === 't' ? q.id : null;
      if (q.st !== st.st || hl !== st.hl) { st.st = q.st; st.hl = hl; refresh(); difRedraw(); difCommit(); }   // Klick: Schritt wählen; Teil einer Formel: nur diese Fläche
    };
    const wheel = e => {
      const c = mine(e); if (!c) return; stop(e); e.preventDefault();
      const S = H.S; if (S && S.prfMax > 0) { H.scroll[c.view] = clamp(S, (H.scroll[c.view] || 0) + (e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY)); difRedraw(); }
    };
    const block = e => { if (mine(e)) stop(e); };
    const O = { capture: true, passive: false };
    ['mousedown', 'touchstart'].forEach(ev => document.addEventListener(ev, start, O));
    ['mousemove', 'mouseleave', 'touchmove'].forEach(ev => document.addEventListener(ev, move, O));
    ['mouseup', 'touchend', 'touchcancel'].forEach(ev => document.addEventListener(ev, end, O));
    document.addEventListener('wheel', wheel, O);
    ['click', 'dblclick', 'contextmenu'].forEach(ev => document.addEventListener(ev, block, O));
    document.addEventListener('langchange', () => { [80, 500].forEach(ms => setTimeout(() => { if (cur()) { refresh(); difRedraw(); } }, ms)); });
  }
  return { on, cur, envOf, state, capture, apply, reset, build, draw, tex, panel, refresh, go, _H: H };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { PRF_DEF, PRF_ENV, PrfHost };
