// ═══════════════════════════════════════════════════════════════════
// 61b_dif_prod.js — Differentialrechnung, Ansicht «Beweis der Produktregel» (wie im Dossier Ableitungsregeln II, Kap. 5)
//
// Aufbau, Verknüpfung und Scrollen kommen vom Baustein 61a_beweis.js (Prf.scene). Hier stehen nur die Zeilen der
// Rechnung (DifProd.STEPS) und die Bilder: das Rechteck aus dem Dossier (blau f(x)·g(x), grün ① oben mit der Ecke,
// orange ② rechts, Klammern) und die bildlichen Gleichungen «ganzes Rechteck − blaues Rechteck = Zunahme» (Zeile 3)
// und «Zunahme = Streifen ① + Streifen ②» (Zeilen 4 bis 6).
// Kern: DifProd (ohne DOM). Bild: difSceneProd (DIF_SCENES.prod). Bedienung: 62_dif_ui.js.
// ═══════════════════════════════════════════════════════════════════

const DIF_PROD_COL = { A: ST_B, B: ST_V, L: '#5b6478', X: ST_T, S1: ST_G, S2: ST_O, C: ST_R };
const DIF_PROD_HC = { pA: ST_B, pB: ST_V, pL: '#5b6478', p1: ST_G, p2: ST_O };   // Farbe der Flächen (Hervorhebung in der Formel)

const DifProd = (function () {
  // Zeilen der Rechnung: s Formel (Rich-Text), op Randnotiz, ids hervorgehobene Flächen, hue Farbe, t Satz zum Bild
  const STEPS = [
    { n: 'Das Produkt als Fläche', s: 'U(x)=\\mk{pA}{f(x)\\cdot g(x)}', op: '', ids: ['pA'], hue: DIF_PROD_COL.A,
      t: 'Das blaue Rechteck hat die Breite f(x) und die Höhe g(x). Seine Fläche ist das Produkt f(x)·g(x).' },
    { n: 'Die Stelle x + h', s: 'U(x+h)=\\mk{pB}{f(x+h)\\cdot g(x+h)}', op: '', ids: ['pB'], hue: DIF_PROD_COL.B,
      t: 'Geht man von x zu x + h, werden beide Seiten länger. Das ganze Rechteck hat die Breite f(x+h) und die Höhe g(x+h).' },
    { n: 'Definition der Ableitung', s: "(f\\cdot g)'(x)=\\lim\\limits_{h\\to0}\\frac{\\mk{pL}{\\mk{pB}{f(x+h)\\,g(x+h)}-\\mk{pA}{f(x)\\,g(x)}}}{h}", op: 'Definition', ids: ['pL'], hue: DIF_PROD_COL.L,
      t: 'Im Zähler steht die Zunahme der Fläche: das ganze Rechteck ohne das blaue. Das ist das L-förmige Stück aus den Streifen ① und ②.' },
    { n: 'Null addieren', s: '=\\lim\\limits_{h\\to0}\\frac{\\overbrace{\\mk{p1}{f(x+h)\\,g(x+h)-\\col{t}{f(x+h)\\,g(x)}}}^{①}+\\overbrace{\\mk{p2}{\\col{t}{f(x+h)\\,g(x)}-f(x)\\,g(x)}}^{②}}{h}', op: 'Null addieren', ids: ['p1', 'p2'], hue: DIF_PROD_COL.X,
      t: 'Der Term f(x+h)·g(x) wird abgezogen und gleich wieder addiert; zusammen ist das 0. Damit zerfällt der Zähler in zwei Teile: f(x+h)·g(x+h) − f(x+h)·g(x) ist der obere Streifen ①, f(x+h)·g(x) − f(x)·g(x) der rechte Streifen ②.' },
    { n: 'Ausklammern', s: '=\\lim\\limits_{h\\to0}\\frac{\\overbrace{\\mk{p1}{\\col{g}{f(x+h)\\cdot\\left[g(x+h)-g(x)\\right]}}}^{①}+\\overbrace{\\mk{p2}{\\col{o}{\\left[f(x+h)-f(x)\\right]\\cdot g(x)}}}^{②}}{h}', op: 'ausklammern', ids: ['p1', 'p2'], hue: DIF_PROD_COL.S1,
      t: 'Die ersten beiden Summanden ergeben den oberen Streifen ①: Breite f(x+h), Höhe g(x+h) − g(x). Die letzten beiden ergeben den rechten Streifen ②: Breite f(x+h) − f(x), Höhe g(x).' },
    { n: 'Aufteilen', s: '=\\lim\\limits_{h\\to0}\\left(\\mk{p1}{\\col{g}{f(x+h)\\cdot\\frac{g(x+h)-g(x)}{h}}}+\\mk{p2}{\\col{o}{\\frac{f(x+h)-f(x)}{h}\\cdot g(x)}}\\right)', op: 'aufteilen', ids: ['p1', 'p2'], hue: DIF_PROD_COL.S2,
      t: 'Jeder Streifen wird durch h geteilt. Dabei entstehen die Differenzenquotienten von g (beim Streifen ①) und von f (beim Streifen ②).' },
    { n: 'h gegen 0', s: "=\\mk{p1}{\\col{g}{f(x)\\cdot g'(x)}}+\\mk{p2}{\\col{o}{f'(x)\\cdot g(x)}}", op: 'h → 0', ids: ['pC'], hue: DIF_PROD_COL.C,
      t: "Für h → 0 geht f(x+h) gegen f(x), und die beiden Brüche gehen gegen g′(x) und f′(x). Dabei verliert der Streifen ① die Ecke oben rechts: Ihre beiden Seiten werden beliebig klein, geteilt durch h geht sie gegen 0." }
  ];
  const N = STEPS.length;
  const def = () => ({ st: 0, hl: null });                                // hl: angeklickter Teil der Formel (Fläche), sonst die Flächen der Zeile
  const HL = ['pA', 'pB', 'pL', 'p1', 'p2'];
  function clean(s) { const d = def(); if (s && typeof s === 'object') { const st = Number(s.st); if (Number.isInteger(st) && st >= 0 && st < N) d.st = st; if (HL.indexOf(s.hl) >= 0) d.hl = s.hl; } return d; }
  // Schritt zu einer Stelle im Bild (Zeile der Rechnung oder Fläche)
  function hit(S, x, y) { for (const q of (S && S.prodHit) || []) if (x >= q.b[0] && x <= q.b[2] && y >= q.b[1] && y <= q.b[3]) return q; return null; }
  const hitStep = (S, x, y) => { const q = hit(S, x, y); return q ? q.st : -1; };
  // LaTeX der Rechnung (wie im Dossier: align*, Farben mit xcolor, Kreisziffern)
  function calcTex() {
    const tx = s => s.replace(/\\col\{g\}/g, '\\textcolor[HTML]{2FA36B}').replace(/\\col\{o\}/g, '\\textcolor[HTML]{F08A24}').replace(/\\col\{t\}/g, '\\textcolor[HTML]{13A5A5}')
      .replace(/①/g, '\\text{\\textcircled{\\scriptsize 1}}').replace(/②/g, '\\text{\\textcircled{\\scriptsize 2}}').replace(/\\lim\\limits/g, '\\lim').replace(/\\mk\{[^{}]*\}/g, '');
    const L = ['% Beweis der Produktregel aus J\\sqrt{10} — benötigt \\usepackage{amsmath,amssymb,xcolor}', '\\begin{align*}',
      tx(STEPS[0].s).replace('=', '&=') + '\\\\', tx(STEPS[1].s).replace('=', '&=') + '\\\\[2mm]'];
    for (let i = 2; i < N; i++) L.push((i === 2 ? tx(STEPS[i].s).replace('=', '&=') : '&' + tx(STEPS[i].s)) + ' \\qquad\\text{' + STEPS[i].op.replace('→', '$\\to$') + '}' + (i < N - 1 ? '\\\\[1.5mm]' : ''));
    L.push('\\end{align*}');
    return L.join('\n');
  }
  return { STEPS, N, def, clean, hit, hitStep, calcTex };
})();

// Bildliche Gleichungen: Zeile 3 (Definition) «ganzes Rechteck − blaues Rechteck = Zunahme (L)»,
// Zeilen 4 bis 6 (Null addieren, ausklammern, aufteilen) «Zunahme = Streifen ① + Streifen ②». Sie ersetzen dort das Bild.
const DIF_PROD_EQ = { 2: ['B', '-', 'A', '=', 'L'], 3: ['L', '=', '1', '+', '2'], 4: ['L', '=', '1', '+', '2'], 5: ['L', '=', '1', '+', '2'] };
// Masse der Bilder in einem Rechteck R (geoP: Rechteck aus dem Dossier, geoE: bildliche Gleichung)
function difProdGeo(C) {
  const sz = Prf.sz;
  const lab = { f0: 'f(x)', df: 'f(x+h)-f(x)', f1: 'f(x+h)', g0: 'g(x)', dg: 'g(x+h)-g(x)', g1: 'g(x+h)' };
  const lw = Math.max(sz(lab.g0).w, sz(lab.dg).w) / 10, rw = sz(lab.g1).w / 10;          // Breite der Beschriftungen in Schriftgrössen
  // Bild: Pixel pro Einheit u und Schriftgrösse fl in einem Rechteck R
  const flMax = C.flMax;
  const geoP = R => { let u = Math.min(R.w / (9 + (lw + rw) * 0.95 + 1.6), R.h / (5 + 3.2)); const fl = Math.max(9, Math.min(flMax, u * 0.42));
    u = Math.min(R.w / (9 + 0.95 * (lw + rw) * fl / u + 1.6 * fl / u), (R.h - 4.4 * fl) / 5); return { u, fl }; };
  // Bildliche Gleichung: drei Rechtecke und zwei Zeichen nebeneinander; Ränder je Rechteck in Schriftgrössen
  // Ränder links/rechts je Rechteck (nur wo Klammern stehen), oben, unten (Klammer und Term), Breite der Zeichen
  const wl = k => sz(lab[k]).w / 10 + 1.4, EM = { B: [wl('g1'), 0.6], A: [wl('g0'), 0.6], L: [0.6, 0.6], 1: [wl('dg'), 0.6], 2: [0.6, wl('g0')] }, ET = 2.4, EB = 4.9, ES = 2.2;
  const emW = spec => spec.reduce((a, k) => a + (EM[k] ? EM[k][0] + EM[k][1] : ES), 0);
  const geoE = R => { const m = Math.max(emW(DIF_PROD_EQ[2]), emW(DIF_PROD_EQ[3])); let u = 10, fl = 10;
    for (let k = 0; k < 5; k++) { u = Math.min((R.w - m * fl) / 27, (R.h - (ET + EB) * fl) / 5); fl = Math.max(6, Math.min(flMax * 1.04, u * 0.45)); } return { u: Math.max(3, u), fl }; };
  return { lab, lw, rw, geoP, geoE, EM, ET, EB, ES, emW };
}
function difProdPicDraw(S, RP, st, on, C, hitFn) {
  const { lab, lw, rw, geoP, geoE, EM, ET, EB, ES, emW } = difProdGeo(C), sz = Prf.sz, box = Prf.box;
  const fill = (pts, col, a) => S.poly(pts, { fill: col, col, a, lw: 0.01, close: true });
  const tagAt = (x, y, k, col, r) => Prf.tag(S, x, y, k, col, r);
  if (C.exp || !DIF_PROD_EQ[st]) {
    // ── Rechteck wie im Dossier: 9 × 5, blaues Rechteck 7 × 3.6 ──
    const gg = geoP(RP), u = gg.u, fl = gg.fl;
    const X0 = RP.x + (RP.w - 9 * u - (lw + rw) * fl * 0.95 - 1.6 * fl) / 2 + lw * fl + fl * 0.9, Y0 = RP.y + (RP.h - 5 * u - 4.4 * fl) / 2 + 2.2 * fl + 5 * u;
    const X = v => X0 + v * u, Y = v => Y0 - v * u, xa = X(0), xb = X(7), xc = X(9), ya = Y(0), yb = Y(3.6), yc = Y(5);
    fill(box(xa, ya, xb, yb), DIF_PROD_COL.A, on('pA') ? 0.32 : 0.1);
    fill(box(xb, ya, xc, yb), DIF_PROD_COL.S2, on('p2') ? 0.55 : 0.3);
    fill(box(xa, yb, xc, yc), DIF_PROD_COL.S1, on('p1') ? 0.5 : 0.25);
    if (on('pC')) fill(box(xb, yb, xc, yc), DIF_PROD_COL.C, 0.45);
    S.poly(box(xa, ya, xc, yc), { col: 'T', lw: 1.6, close: true }); S.line(xb, ya, xb, yc, { col: 'T', lw: 1.6 }); S.line(xa, yb, xc, yb, { col: 'T', lw: 1.6 });
    if (on('pA')) S.poly(box(xa, ya, xb, yb), { col: DIF_PROD_COL.A, lw: 4, close: true });
    if (on('pB')) S.poly(box(xa, ya, xc, yc), { col: DIF_PROD_COL.B, lw: 4, close: true });
    if (on('pC')) S.poly(box(xb, yb, xc, yc), { col: DIF_PROD_COL.C, lw: 4, close: true });
    if (on('pL')) S.poly([[xb, ya], [xc, ya], [xc, yc], [xa, yc], [xa, yb], [xb, yb]], { col: DIF_PROD_COL.L, lw: 4, close: true });
    if (on('p1')) S.poly(box(xa, yb, xc, yc), { col: DIF_PROD_COL.S1, lw: 4, close: true });
    if (on('p2')) S.poly(box(xb, ya, xc, yb), { col: DIF_PROD_COL.S2, lw: 4, close: true });
    shl(S, 'pA', box(xa, ya, xb, yb), true); shl(S, 'pB', box(xa, ya, xc, yc), true); shl(S, 'p1', box(xa, yb, xc, yc), true); shl(S, 'p2', box(xb, ya, xc, yb), true);
    shl(S, 'pC', box(xb, yb, xc, yc), true); shl(S, 'pL', [[xb, ya], [xc, ya], [xc, yc], [xa, yc], [xa, yb], [xb, yb]], true);
    // Beschriftung in den Flächen (wie im Dossier: f(x)·g(x), zweimal ①, einmal ②)
    S.rich((xa + xb) / 2, (ya + yb) / 2, 'f(x)\\cdot g(x)', { size: fl * 1.05, col: 'T', al: 'c', bs: 'm', fix: true });
    const r = Math.min(fl * 0.78, (yb - yc) * 0.36);
    tagAt((xa + xb) / 2, (yb + yc) / 2, 1, DIF_PROD_COL.S1, r); tagAt((xb + xc) / 2, (yb + yc) / 2, 1, DIF_PROD_COL.S1, r); tagAt((xb + xc) / 2, (ya + yb) / 2, 2, DIF_PROD_COL.S2, r);
    const a = fl * 0.5, g = fl * 0.25, L = (x, y, s, al) => S.rich(x, y, s, { size: fl, col: 'T', al, bs: 'm', fix: true });
    Prf.brace(S, xa, ya + g, xb, ya + g, 0, 1, a); L((xa + xb) / 2, ya + g + a + fl * 0.75, lab.f0, 'c');
    Prf.brace(S, xb, ya + g, xc, ya + g, 0, 1, a); L((xb + xc) / 2, ya + g + a + fl * 0.75, lab.df, 'c');
    Prf.brace(S, xa, yc - g, xc, yc - g, 0, -1, a); L((xa + xc) / 2, yc - g - a - fl * 0.75, lab.f1, 'c');
    Prf.brace(S, xa - g, ya, xa - g, yb, -1, 0, a); L(xa - g - a - fl * 0.3, (ya + yb) / 2, lab.g0, 'r');
    Prf.brace(S, xa - g, yb, xa - g, yc, -1, 0, a); L(xa - g - a - fl * 0.3, (yb + yc) / 2, lab.dg, 'r');
    Prf.brace(S, xc + g, ya, xc + g, yc, 1, 0, a); L(xc + g + a + fl * 0.3, (ya + yc) / 2, lab.g1, 'l');
    // Klick in eine Fläche: kleinste zuerst
    if (hitFn) { hitFn([xb, yc, xc, yb], 6); hitFn([xb, yb, xc, ya], 4); hitFn([xa, yc, xc, yb], 4); hitFn([xa, yb, xb, ya], 0); }
  } else {
    // ── Bildliche Gleichung, gleicher Massstab für alle drei Rechtecke, beschriftet ──
    const ee = geoE(RP), u = ee.u, fl = ee.fl, spec = DIF_PROD_EQ[st], tot = 27 * u + emW(spec) * fl;
    let x = RP.x + (RP.w - tot) / 2; const yB = RP.y + (RP.h - 5 * u - (ET + EB) * fl) / 2 + ET * fl + 5 * u;   // Unterkante der Rechtecke
    const a = fl * 0.5, g = fl * 0.25, L = (x, y, s, al) => S.rich(x, y, s, { size: fl, col: 'T', al, bs: 'm', fix: true });
    const z345 = ['z3', 'z4', 'z5'];
    spec.forEach(k => {
      if (k === '-' || k === '=' || k === '+') { S.rich(x + ES * fl / 2, yB - 2.5 * u, k, { size: fl * 1.7, col: 'T', al: 'c', bs: 'm', fix: true }); x += ES * fl; return; }
      const ew = 9 * u + (EM[k][0] + EM[k][1]) * fl, x0 = x + EM[k][0] * fl, X = v => x0 + v * u, Y = v => yB - v * u, xa = X(0), xb = X(7), xc = X(9), ya = Y(0), yb = Y(3.6), yc = Y(5);
      const L_ = [[xb, ya], [xc, ya], [xc, yc], [xa, yc], [xa, yb], [xb, yb]], r = Math.min(fl * 0.78, (yb - yc) * 0.36);
      const id = { B: 'pB', A: 'pA', L: 'pL', 1: 'p1', 2: 'p2' }[k], edge = { B: box(xa, ya, xc, yc), A: box(xa, ya, xb, yb), L: L_, 1: box(xa, yb, xc, yc), 2: box(xb, ya, xc, yb) }[k];
      if (k !== 'B') S.poly(box(xa, ya, xc, yc), { col: 'M', lw: 1, dash: true, close: true, a: 0.6 });   // Umriss des ganzen Rechtecks
      if (k === 'B' || k === 'A') fill(box(xa, ya, xb, yb), DIF_PROD_COL.A, k === 'A' ? 0.32 : 0.1);
      if (k === 'B' || k === 'L' || k === '1') fill(box(xa, yb, xc, yc), DIF_PROD_COL.S1, k === 'B' ? 0.25 : 0.5);
      if (k === 'B' || k === 'L' || k === '2') fill(box(xb, ya, xc, yb), DIF_PROD_COL.S2, k === 'B' ? 0.3 : 0.55);
      if (k === 'B') { S.line(xb, ya, xb, yc, { col: 'T', lw: 1.2, a: 0.5 }); S.line(xa, yb, xc, yb, { col: 'T', lw: 1.2, a: 0.5 }); }
      if (k === 'L') S.line(xb, yb, xc, yb, { col: 'T', lw: 1.2, a: 0.5 });
      S.poly(edge, { col: on(id) ? ({ pB: DIF_PROD_COL.B, pA: DIF_PROD_COL.A, pL: DIF_PROD_COL.L, p1: DIF_PROD_COL.S1, p2: DIF_PROD_COL.S2 })[id] : 'T', lw: on(id) ? 4 : 1.6, close: true });
      shl(S, id, edge, true);
      if (k === 'L' || k === '1') tagAt((xa + xc) / 2, (yb + yc) / 2, 1, DIF_PROD_COL.S1, r);
      if (k === 'L' || k === '2') tagAt((xb + xc) / 2, (ya + yb) / 2, 2, DIF_PROD_COL.S2, r);
      // Seiten: warum die Fläche dem Term entspricht
      if (k === 'B') { Prf.brace(S, xa, ya + g, xc, ya + g, 0, 1, a); L((xa + xc) / 2, ya + g + a + fl * 0.75, lab.f1, 'c'); Prf.brace(S, xa - g, ya, xa - g, yc, -1, 0, a); L(xa - g - a - fl * 0.3, (ya + yc) / 2, lab.g1, 'r'); }
      if (k === 'A') { Prf.brace(S, xa, ya + g, xb, ya + g, 0, 1, a); L((xa + xb) / 2, ya + g + a + fl * 0.75, lab.f0, 'c'); Prf.brace(S, xa - g, ya, xa - g, yb, -1, 0, a); L(xa - g - a - fl * 0.3, (ya + yb) / 2, lab.g0, 'r'); }
      if (k === '1') { Prf.brace(S, xa, yc - g, xc, yc - g, 0, -1, a); L((xa + xc) / 2, yc - g - a - fl * 0.75, lab.f1, 'c'); Prf.brace(S, xa - g, yb, xa - g, yc, -1, 0, a); L(xa - g - a - fl * 0.3, (yb + yc) / 2, lab.dg, 'r'); }
      if (k === '2') { Prf.brace(S, xb, ya + g, xc, ya + g, 0, 1, a); L((xb + xc) / 2, ya + g + a + fl * 0.75, lab.df, 'c'); Prf.brace(S, xc + g, ya, xc + g, yb, 1, 0, a); L(xc + g + a + fl * 0.3, (ya + yb) / 2, lab.g0, 'l'); }
      // Fläche als Term (unter dem Rechteck), in der Farbe der Formel
      const cap = { B: 'f(x+h)\\cdot g(x+h)', A: 'f(x)\\cdot g(x)', L: '\\text{Zunahme}', 1: '\\col{g}{f(x+h)\\cdot\\left[g(x+h)-g(x)\\right]}', 2: '\\col{o}{\\left[f(x+h)-f(x)\\right]\\cdot g(x)}' }[k];
      const cw = sz(cap).w / 10 * fl * 1.1, cs = Math.min(fl * 1.1, fl * 1.1 * (ew + ES * fl * 0.8) / cw);
      S.rich((xa + xc) / 2, ya + (EB - 1.0) * fl, cap, { size: cs, col: 'T', al: 'c', bs: 'm', fix: true });
      // Klick: Schritt zu dieser Fläche; Zeigen hebt die passenden Zeilen hervor
      const to = st >= 3 && (k === '1' || k === '2') ? st : { B: 1, A: 0, L: 2, 1: 4, 2: 4 }[k], zs = k === '1' || k === '2' ? z345 : k === 'L' && st >= 3 ? ['z2'].concat(z345) : ['z' + to];
      if (hitFn) hitFn([x, yc - ET * fl, x + ew, ya + EB * fl], to, zs);
      x += ew;
    });
  }

}
const DIF_PROD_DEF = {
  title: 'Beweis der Produktregel', pre: "(f\\cdot g)'(x)", sep: 1, res: "(f\\cdot g)'(x)=f'(x)\\cdot g(x)+f(x)\\cdot g'(x)", resName: 'Produktregel', hc: DIF_PROD_HC, steps: DifProd.STEPS,
  pic: {
    fit(R, st, C) { const G = difProdGeo(C); if (DIF_PROD_EQ[st] && !C.exp) { const e = G.geoE(R); return { q: e.u / (C.M / 16), h: 5 * e.u + (G.ET + G.EB) * e.fl }; } const g = G.geoP(R); return { q: g.u / (C.M / 12), h: 5 * g.u + 4.4 * g.fl }; },
    draw: difProdPicDraw
  }
};
function difSceneProd(S, W, H, C) {
  Prf.scene(S, W, H, C, DIF_PROD_DEF);
  S.prodHit = S.prfHit; S.prodView = S.prfView; S.prodMax = S.prfMax; S.prodNewScroll = S.prfNew; S.prodHv = S.prfHv;   // Namen, die 62_dif_ui.js benutzt
}
DIF_SCENES.prod = difSceneProd;
if (typeof module !== 'undefined' && module.exports) module.exports = { DifProd, difSceneProd };
