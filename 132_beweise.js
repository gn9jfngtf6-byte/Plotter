// ═══════════════════════════════════════════════════════════════════
// 132_beweise.js — Beweise im Bild: Beschreibungen (Baustein 61a_beweis.js)
//
// Jeder Beweis ist eine Ansicht in seinem Thema (kein eigenes Thema): oben das Bild, darunter die Rechnung
// Zeile für Zeile. Ein Klick auf eine Zeile, auf einen Teil einer Formel oder auf eine Fläche wählt den Schritt;
// Zeigen hebt hervor, was zusammengehört.
// PRF_DEF[Ansicht] = Beschreibung des Beweises (title, head: Überschrift mit Verweisen, about: Theorietext,
// steps, res, pic …), siehe 61a_beweis.js. Welche Ansicht zu welchem Thema gehört, steht in PRF_ENV (132b_beweise.js);
// dort steht auch der Gastgeber PrfHost, der Bild, Panel, Maus, Zustand und Export für alle Themen übernimmt.
// ═══════════════════════════════════════════════════════════════════

const PRF_DEF = {};
const PRF_H0 = 'Klicke auf eine Zeile der {{Rechnung|calc}}, auf einen Teil einer Formel oder auf eine Fläche im Bild: Hervorgehoben wird, was zusammengehört – ', PRF_H1 = '. Unter der Rechnung steht, was die gewählte Zeile im Bild bedeutet.';
const prfL = (w, id) => '{{' + w + '|' + id + '}}';
function prfBeam() { return typeof beamMode !== 'undefined' && !!beamMode; }
// Mehrere eigene Bilder nebeneinander mit Zeichen dazwischen (bildliche Gleichung): items = [{ draw(S, B, C), cap }, '-', …]
function prfRowFit(R, items, wu, hu, m, C) {
  const n = items.filter(x => typeof x !== 'string').length, ops = items.length - n, w = (R.w - ops * Prf.ES * C.flMax) / n;
  return Prf.fitBox({ x: 0, y: R.y, w, h: R.h }, wu, hu, m, C, 0.3);
}
function prfRow(S, R, items, wu, hu, m, C) {
  const F = prfRowFit(R, items, wu, hu, m, C), n = items.filter(x => typeof x !== 'string').length, ops = items.length - n, bw = wu * F.u + (m.l + m.r) * F.fl;
  let x = R.x + (R.w - n * bw - ops * Prf.ES * F.fl) / 2;
  items.forEach(it => {
    if (typeof it === 'string') { S.rich(x + Prf.ES * F.fl / 2, F.yB - hu * F.u / 2, it, { size: F.fl * 1.7, col: 'T', al: 'c', bs: 'm', fix: true }); x += Prf.ES * F.fl; return; }
    const B = { u: F.u, fl: F.fl, x0: x + m.l * F.fl, yB: F.yB, X: v => x + m.l * F.fl + v * F.u, Y: v => F.yB - v * F.u, box: [x, F.yB - hu * F.u - m.t * F.fl, x + bw, F.yB + m.b * F.fl] };
    it.draw(S, B, C);
    if (it.cap) { const w = Prf.sz(it.cap).w / 10 * F.fl * 1.1; S.rich(x + bw / 2, F.yB + (m.b - 1.0) * F.fl, it.cap, { size: Math.min(F.fl * 1.1, F.fl * 1.1 * (bw + Prf.ES * F.fl * 0.8) / w), col: 'T', al: 'c', bs: 'm', fix: true }); }
    x += bw;
  });
}
const prfFill = (S, pts, col, a) => S.poly(pts, { fill: col, col, a, lw: 0.01, close: true });
const prfAxes = (S, B, wu, hu, xl, yl) => { S.line(B.X(0), B.Y(0), B.X(wu), B.Y(0), { col: 'T', lw: 1.3 }); S.line(B.X(0), B.Y(0), B.X(0), B.Y(hu), { col: 'T', lw: 1.3 });
  S.rich(B.X(wu) - B.fl * 0.2, B.Y(0) + B.fl * 0.8, xl, { size: B.fl * 0.9, col: 'M', al: 'r', bs: 'm', fix: true }); S.rich(B.X(0) - B.fl * 0.5, B.Y(hu) + B.fl * 0.5, yl, { size: B.fl * 0.9, col: 'M', al: 'r', bs: 'm', fix: true }); };

// ═════════════ Ableitung von x² ═════════════
(function () {
  const X = 5, Hh = 1.7;
  const cell = { A: { c: 0, r: 0, col: 'b', ids: ['qA'], lab: 'x^2', go: 0 }, s1: { c: 0, r: 1, col: 'g', ids: ['q1', 'q12', 'qL'], tag: 1, go: 3, zs: ['z3', 'z4'] },
    s2: { c: 1, r: 0, col: 'o', ids: ['q2', 'q12', 'qL'], tag: 2, go: 3, zs: ['z3', 'z4'] }, co: { c: 1, r: 1, col: 'r', ids: ['qC', 'qL'], tag: 3, go: 5, zs: ['z3', 'z4', 'z5'] } };
  const G = (keys, br, o) => Object.assign({ cols: [X, Hh], rows: [X, Hh], cells: keys.map(k => cell[k]), br }, o || {});
  const bx = { s: 'b', i0: 0, i1: 0, lab: 'x' }, bh = { s: 'b', i0: 1, i1: 1, lab: 'h' }, lx = { s: 'l', i0: 0, i1: 0, lab: 'x' }, lh = { s: 'l', i0: 1, i1: 1, lab: 'h' };
  const all = G(['A', 's1', 's2', 'co'], [bx, bh, lx, lh, { s: 't', i0: 0, i1: 1, lab: 'x+h' }, { s: 'r', i0: 0, i1: 1, lab: 'x+h' }], { grp: [{ id: 'qB', c0: 0, r0: 0, c1: 2, r1: 2, col: 'v' }] });
  ['A', 's1', 's2', 'co'].forEach(k => { cell['w' + k] = Object.assign({}, cell[k], { ids: [], go: undefined, tag: undefined, lab: undefined }); });   // ganzes Quadrat: Zellen ohne eigene Verweise
  const whole = G(['wA', 'ws1', 'ws2', 'wco'], [{ s: 'b', i0: 0, i1: 1, lab: 'x+h' }, { s: 'l', i0: 0, i1: 1, lab: 'x+h' }], { cap: '(x+h)^2', grp: [{ id: 'qB', c0: 0, r0: 0, c1: 2, r1: 2, col: 'v', go: 1 }] });
  const small = G(['A'], [bx, lx], { ghost: true, cap: 'x^2' }), Ls = G(['s1', 's2', 'co'], [], { ghost: true, cap: '\\text{Zunahme}' });
  const p1 = G(['s1'], [{ s: 't', i0: 0, i1: 0, lab: 'x' }, lh], { ghost: true, cap: '\\col{g}{x\\cdot h}' }), p2 = G(['s2'], [bh, { s: 'r', i0: 0, i1: 0, lab: 'x' }], { ghost: true, cap: '\\col{o}{x\\cdot h}' });
  const p3 = G(['co'], [{ s: 't', i0: 1, i1: 1, lab: 'h' }, { s: 'r', i0: 1, i1: 1, lab: 'h' }], { ghost: true, cap: '\\col{r}{h\\cdot h}' });
  PRF_DEF.bsq = {
    title: 'Beweis der Ableitung von x²',
    head: PRF_H0 + 'das ' + prfL('blaue Quadrat x²', 'qA') + ', das ' + prfL('ganze Quadrat', 'qB') + ', die ' + prfL('Streifen ① und ②', 'q12') + ' oder die ' + prfL('Ecke ③', 'qC') + PRF_H1,
    about: 'Ein Quadrat mit der Seite x hat die Fläche x². Wird die Seite um h länger, kommen zwei Streifen und eine kleine Ecke dazu. Teilt man die Zunahme durch h und lässt h gegen 0 gehen, bleibt 2x: Die Ableitung von x² ist 2x.', pre: "(x^2)'", sep: 1, res: "(x^2)'=2x", resName: 'Potenzregel für n = 2',
    hc: { qA: ST_B, qB: ST_V, qL: '#5b6478', q1: ST_G, q2: ST_O, qC: ST_R, q12: ST_G },
    steps: [
      { n: 'Das Quadrat', s: 'A(x)=\\mk{qA}{x^2}', op: '', ids: ['qA'], hue: ST_B, t: 'Das blaue Quadrat hat die Seitenlänge x. Seine Fläche ist x².' },
      { n: 'Die Stelle x + h', s: 'A(x+h)=\\mk{qB}{(x+h)^2}', op: '', ids: ['qB'], hue: ST_V, t: 'Geht man von x zu x + h, wird jede Seite um h länger. Das ganze Quadrat hat die Seitenlänge x + h.' },
      { n: 'Definition der Ableitung', s: "(x^2)'=\\lim\\limits_{h\\to0}\\frac{\\mk{qL}{\\mk{qB}{(x+h)^2}-\\mk{qA}{x^2}}}{h}", op: 'Definition', ids: ['qL'], hue: '#5b6478', t: 'Im Zähler steht die Zunahme der Fläche: das ganze Quadrat ohne das blaue. Das sind die Streifen ① und ② und die Ecke ③.' },
      { n: 'Zerlegen', s: '=\\lim\\limits_{h\\to0}\\frac{\\overbrace{\\mk{q1}{\\col{g}{x\\cdot h}}}^{①}+\\overbrace{\\mk{q2}{\\col{o}{x\\cdot h}}}^{②}+\\overbrace{\\mk{qC}{\\col{r}{h\\cdot h}}}^{③}}{h}', op: 'zerlegen', ids: ['q1', 'q2', 'qC'], hue: ST_G, t: 'Die Zunahme besteht aus drei Rechtecken: Die Streifen ① und ② haben die Seiten x und h, die Ecke ③ hat die Seiten h und h.' },
      { n: 'Durch h teilen', s: '=\\lim\\limits_{h\\to0}\\left(\\mk{q1}{\\col{g}{x}}+\\mk{q2}{\\col{o}{x}}+\\mk{qC}{\\col{r}{h}}\\right)', op: 'kürzen', ids: ['q1', 'q2', 'qC'], hue: ST_O, t: 'Jedes der drei Rechtecke hat eine Seite der Länge h. Teilt man seine Fläche durch h, bleibt die andere Seite übrig: x, x und h.' },
      { n: 'h gegen 0', s: '=\\mk{q12}{2x}', op: 'h → 0', ids: ['qC'], hue: ST_R, t: 'Für h → 0 geht der dritte Summand gegen 0: Die Ecke ③ fällt weg. Übrig bleiben die beiden Streifen ① und ②, zusammen 2x.' }
    ],
    pic: Prf.gridPic((st, narrow) => (st === 2 ? [whole, '-', small, '=', Ls] : (st === 3 || st === 4) && !narrow ? [Ls, '=', p1, '+', p2, '+', p3] : all))
  };
})();

// ═════════════ Hauptsatz der Differential- und Integralrechnung ═════════════
(function () {
  const WU = 10, HU = 6, a = 1.5, x = 5.6, xh = 7.8, f = t => 1.2 + 0.12 * t + 0.035 * t * t;
  const under = (B, t0, t1, base) => { const pts = [[B.X(t0), B.Y(base || 0)]]; for (let i = 0; i <= 24; i++) { const t = t0 + (t1 - t0) * i / 24; pts.push([B.X(t), B.Y(f(t))]); } pts.push([B.X(t1), B.Y(base || 0)]); return pts; };
  const curve = (S, B) => { const pts = []; for (let i = 0; i <= 60; i++) { const t = 0.4 + (WU - 0.9) * i / 60; pts.push([B.X(t), B.Y(f(t))]); } S.poly(pts, { col: 'T', lw: 2 }); S.rich(B.X(WU - 0.5), B.Y(f(WU - 0.5)) - B.fl * 0.9, 'f', { size: B.fl, col: 'T', al: 'c', bs: 'm', fix: true }); };
  const tick = (S, B, t, lab) => { S.line(B.X(t), B.Y(0), B.X(t), B.Y(0) + 4, { col: 'T', lw: 1.2 }); S.rich(B.X(t), B.Y(0) + B.fl * 0.95, lab, { size: B.fl * 0.95, col: 'T', al: 'c', bs: 'm', fix: true }); };
  // show: Teile des Bildes ('A' Fläche bis x, 'B' Fläche bis x + h, 'S' Streifen, 'I' inneres Rechteck, 'O' äusseres Rechteck)
  function plot(S, B, show, on, hitFn) {
    const has = k => show.indexOf(k) >= 0, rect = (t0, t1, y) => Prf.box(B.X(t0), B.Y(0), B.X(t1), B.Y(y)), hi = [];
    const reg = (id, pts, col, al, go, zs) => { prfFill(S, pts, col, on(id) ? Math.min(0.6, al * 1.9) : al); shl(S, id, pts, true); if (on(id)) hi.push([pts, col]); if (hitFn && go !== undefined) hitFn([Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))], go, zs); };
    if (has('B')) reg('hB', under(B, a, xh), ST_V, has('A') ? 0.001 : 0.22, has('A') ? undefined : 1);
    if (has('A')) reg('hA', under(B, a, x), ST_B, 0.26, 0);
    if (has('S')) reg('hS', under(B, x, xh), ST_O, 0.3, 2, ['z2', 'z3', 'z4']);
    if (has('I')) reg('hI', rect(x, xh, f(x)), ST_G, 0.34, 3, ['z3', 'z4']);
    if (has('O')) { const pts = rect(x, xh, f(xh)); S.poly(pts, { col: ST_R, lw: 1.6, dash: true, close: true }); shl(S, 'hO', pts, true); if (on('hO')) hi.push([pts, ST_R]); if (hitFn) hitFn([pts[0][0], pts[2][1], pts[1][0], pts[0][1]], 3, ['z3', 'z4']); }
    prfAxes(S, B, WU, HU, 't', 'y'); curve(S, B);
    hi.forEach(([pts, col]) => S.poly(pts, { col, lw: 4, close: true }));
    if (has('A') || has('B')) tick(S, B, a, 'a');
    if (has('A') || has('S') || has('I') || has('O')) tick(S, B, x, 'x');
    if (has('B') || has('S') || has('I') || has('O')) tick(S, B, xh, 'x+h');
    if (has('A') && B.u > 14) S.rich(B.X((a + x) / 2), B.Y(f(a) * 0.5), 'A(x)', { size: B.fl, col: 'T', al: 'c', bs: 'm', fix: true });
    if (has('I')) { S.line(B.X(0), B.Y(f(x)), B.X(x), B.Y(f(x)), { col: ST_G, lw: 1, dash: true }); S.rich(B.X(0) - B.fl * 0.4, B.Y(f(x)), '\\col{g}{f(x)}', { size: B.fl * 0.95, col: 'T', al: 'r', bs: 'm', fix: true }); }
    if (has('O')) { S.line(B.X(0), B.Y(f(xh)), B.X(x), B.Y(f(xh)), { col: ST_R, lw: 1, dash: true }); S.rich(B.X(0) - B.fl * 0.4, B.Y(f(xh)), '\\col{r}{f(x+h)}', { size: B.fl * 0.95, col: 'T', al: 'r', bs: 'm', fix: true }); }
    if (has('S') || has('I') || has('O')) { Prf.brace(S, B.X(x), B.Y(0) + B.fl * 1.7, B.X(xh), B.Y(0) + B.fl * 1.7, 0, 1, B.fl * 0.45); S.rich(B.X((x + xh) / 2), B.Y(0) + B.fl * 2.85, 'h', { size: B.fl, col: 'T', al: 'c', bs: 'm', fix: true }); }
  }
  const M1 = { l: 5.2, r: 0.6, t: 0.8, b: 3.6 }, M3 = { l: 4.6, r: 0.4, t: 0.6, b: 5.3 };
  const item = (show, cap) => ({ cap, show });
  const EQ = { 2: [item('B', 'A(x+h)'), '-', item('A', 'A(x)'), '=', item('S', '\\col{o}{A(x+h)-A(x)}')], 3: [item('I', '\\col{g}{f(x)\\cdot h}'), '\\le', item('S', '\\col{o}{A(x+h)-A(x)}'), '\\le', item('O', '\\col{r}{f(x+h)\\cdot h}')] };
  PRF_DEF.bhs = {
    title: 'Beweis des Hauptsatzes',
    head: PRF_H0 + 'die ' + prfL('Fläche A(x)', 'hA') + ', der ' + prfL('Streifen zwischen x und x + h', 'hS') + ' oder die beiden Rechtecke, die ihn einschliessen' + PRF_H1,
    about: 'A(x) ist die Fläche unter dem Graphen von f von a bis x. Geht x zu x + h, kommt ein Streifen dazu. Er liegt zwischen zwei Rechtecken der Breite h mit den Höhen f(x) und f(x+h). Geteilt durch h und für h gegen 0 folgt A′(x) = f(x): Ableiten macht das Integrieren rückgängig.', pre: "A'(x)", sep: 1, res: "A'(x)=f(x)", resName: 'Hauptsatz',
    hc: { hA: ST_B, hB: ST_V, hS: ST_O, hI: ST_G, hO: ST_R },
    steps: [
      { n: 'Die Flächenfunktion', s: 'A(x)=\\mk{hA}{\\int_a^x f(t)\\,dt}', op: '', ids: ['hA'], hue: ST_B, t: 'A(x) ist die Fläche unter dem Graphen von f zwischen a und x (blau).' },
      { n: 'Die Stelle x + h', s: 'A(x+h)=\\mk{hB}{\\int_a^{x+h} f(t)\\,dt}', op: '', ids: ['hB'], hue: ST_V, t: 'Geht man von x zu x + h, kommt rechts ein Streifen der Breite h dazu. A(x+h) ist die ganze Fläche von a bis x + h.' },
      { n: 'Definition der Ableitung', s: "A'(x)=\\lim\\limits_{h\\to0}\\frac{\\mk{hS}{\\mk{hB}{A(x+h)}-\\mk{hA}{A(x)}}}{h}", op: 'Definition', ids: ['hS'], hue: ST_O, t: 'Im Zähler steht die Zunahme der Fläche: die ganze Fläche ohne die blaue. Das ist der Streifen zwischen x und x + h.' },
      { n: 'Den Streifen einschliessen', s: '\\mk{hI}{\\col{g}{f(x)\\cdot h}}\\le\\mk{hS}{\\col{o}{A(x+h)-A(x)}}\\le\\mk{hO}{\\col{r}{f(x+h)\\cdot h}}', op: 'einschliessen', ids: ['hI', 'hO'], hue: ST_G, t: 'Der Streifen ist mindestens so gross wie das grüne Rechteck mit der Höhe f(x) und höchstens so gross wie das gestrichelte Rechteck mit der Höhe f(x+h). Im Bild wächst f; fällt f, tauschen die beiden Rechtecke die Rollen.' },
      { n: 'Durch h teilen', s: '\\mk{hI}{\\col{g}{f(x)}}\\le\\mk{hS}{\\col{o}{\\frac{A(x+h)-A(x)}{h}}}\\le\\mk{hO}{\\col{r}{f(x+h)}}', op: 'durch h teilen', ids: ['hI', 'hO'], hue: ST_T, t: 'Beide Rechtecke haben die Breite h. Geteilt durch h bleiben ihre Höhen f(x) und f(x+h). In der Mitte steht die mittlere Höhe des Streifens.' },
      { n: 'h gegen 0', s: "\\mk{hI}{\\col{g}{f(x)}}\\le A'(x)\\le\\mk{hI}{\\col{g}{f(x)}}", op: 'h → 0', ids: ['hI'], hue: ST_R, t: 'Für h → 0 geht f(x+h) gegen f(x), weil f stetig ist. Die mittlere Höhe des Streifens ist dann zwischen f(x) und f(x) eingeschlossen: Sie kann nur f(x) sein.' }
    ],
    pic: {
      fit: (R, st, C) => (EQ[st] && !C.exp ? prfRowFit(R, EQ[st], WU, HU, M3, C) : Prf.fitBox(R, WU, HU, M1, C)),
      draw(S, R, st, on, C, hitFn) {
        if (EQ[st] && !C.exp) prfRow(S, R, EQ[st].map(it => (typeof it === 'string' ? it : { cap: it.cap, draw: (S2, B) => plot(S2, B, it.show, on, (b, go, zs) => hitFn(B.box, it.show === 'B' ? 1 : it.show === 'A' ? 0 : go, it.show === 'S' ? ['z2', 'z3', 'z4'] : zs)) })), WU, HU, M3, C);
        else plot(S, Prf.fitBox(R, WU, HU, M1, C), st === 0 ? 'AS' : st === 1 ? 'ABS' : 'ASIO', on, C.exp ? null : hitFn);
      }
    }
  };
})();

// ═════════════ Partielle Integration ═════════════
(function () {
  const WU = 10, HU = 7, ua = 3, ub = 8, va = 1.5, vb = 5.6, v = u => va + (vb - va) * Math.pow((u - ua) / (ub - ua), 1.6);
  const arc = B => { const p = []; for (let i = 0; i <= 30; i++) { const u = ua + (ub - ua) * i / 30; p.push([B.X(u), B.Y(v(u))]); } return p; };
  function plot(S, B, show, on, hitFn) {
    const has = k => show.indexOf(k) >= 0, hi = [], C = arc(B);
    const bb = pts => [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
    const reg = (id, pts, col, al, go, zs) => { prfFill(S, pts, col, on(id) || (on('iL') && (id === 'i1' || id === 'i2')) ? Math.min(0.6, al * 1.8) : al); shl(S, id, pts, true); if (on(id)) hi.push([pts, col]); if (hitFn && go !== undefined) hitFn(bb(pts), go, zs); };
    const r1 = [[B.X(0), B.Y(va)]].concat(C, [[B.X(0), B.Y(vb)]]), r2 = [[B.X(ua), B.Y(0)]].concat(C, [[B.X(ub), B.Y(0)]]);
    const big = Prf.box(B.X(0), B.Y(0), B.X(ub), B.Y(vb)), sm = Prf.box(B.X(0), B.Y(0), B.X(ua), B.Y(va));
    const Lp = [[B.X(ua), B.Y(0)], [B.X(ub), B.Y(0)], [B.X(ub), B.Y(vb)], [B.X(0), B.Y(vb)], [B.X(0), B.Y(va)], [B.X(ua), B.Y(va)]];
    if (has('g')) S.poly(big, { col: 'M', lw: 1, dash: true, close: true, a: 0.6 });
    if (has('B') && !has('1')) prfFill(S, big, ST_V, on('iB') ? 0.3 : 0.14);
    if (has('A')) reg('iA', sm, ST_B, 0.26, 0);
    if (has('1')) reg('i1', r1, ST_G, 0.3, 0, ['z0', 'z1', 'z2']);
    if (has('2')) reg('i2', r2, ST_O, 0.32, 0, ['z0', 'z1', 'z2']);
    if (has('B')) { S.poly(big, { col: 'T', lw: 1.5, close: true }); shl(S, 'iB', big, true); if (on('iB')) hi.push([big, ST_V]); }
    if (has('1') && has('2')) { shl(S, 'iL', Lp, true); if (on('iL')) hi.push([Lp, '#5b6478']); }
    prfAxes(S, B, WU, HU, 'u', 'v'); S.poly(C, { col: 'T', lw: 2 });
    hi.forEach(([pts, col]) => S.poly(pts, { col, lw: 4, close: true }));
    const tx = (u, lab) => { S.line(B.X(u), B.Y(0), B.X(u), B.Y(0) + 4, { col: 'T', lw: 1.2 }); S.rich(B.X(u), B.Y(0) + B.fl * 0.95, lab, { size: B.fl * 0.95, col: 'T', al: 'c', bs: 'm', fix: true }); };
    const ty = (w, lab) => { S.line(B.X(0) - 4, B.Y(w), B.X(0), B.Y(w), { col: 'T', lw: 1.2 }); S.rich(B.X(0) - B.fl * 0.5, B.Y(w), lab, { size: B.fl * 0.95, col: 'T', al: 'r', bs: 'm', fix: true }); };
    if (has('A') || has('2')) tx(ua, 'u(a)'); if (has('B') || has('2')) tx(ub, 'u(b)');
    if (has('A') || has('1')) ty(va, 'v(a)'); if (has('B') || has('1')) ty(vb, 'v(b)');
    const r = Math.min(B.fl * 0.78, B.u * 0.5);
    if (has('1')) Prf.tag(S, B.X(ua * 0.55), B.Y((va + vb) / 2), 1, ST_G, r);
    if (has('2')) Prf.tag(S, B.X((ua + ub) / 2 + 0.6), B.Y(va * 0.75), 2, ST_O, r);
    [[ua, va, 'x=a'], [ub, vb, 'x=b']].forEach(q => { if ((q[0] === ua && (has('A') || has('1') || has('2'))) || (q[0] === ub && (has('B') || has('1') || has('2')))) { S.circ(B.X(q[0]), B.Y(q[1]), 3.5, { fill: 'T', stroke: 'T', lw: 1 }); if (B.u > 16) S.rich(B.X(q[0]) + B.fl * 0.5, B.Y(q[1]) + (q[0] === ua ? B.fl * 0.8 : -B.fl * 0.7), q[2], { size: B.fl * 0.85, col: 'M', al: 'l', bs: 'm', fix: true }); } });
  }
  const M1 = { l: 4.2, r: 0.6, t: 0.8, b: 2.2 }, M3 = { l: 3.9, r: 0.4, t: 0.6, b: 4.4 };
  const it = (show, cap) => ({ cap, show });
  const cB = 'u(b)\\cdot v(b)', cA = 'u(a)\\cdot v(a)', c1 = '\\col{g}{\\int u\\,dv}', c2 = '\\col{o}{\\int v\\,du}';
  const EQ = { 0: [it('B', cB), '-', it('gA', cA), '=', it('g12', c1 + '+' + c2)], 1: [it('g12', '\\left[u\\,v\\right]_a^b'), '=', it('g1', c1), '+', it('g2', c2)], 2: [it('g1', c1), '=', it('g12', '\\left[u\\,v\\right]_a^b'), '-', it('g2', c2)] };
  PRF_DEF.bpi = {
    title: 'Beweis der partiellen Integration',
    head: PRF_H0 + 'das ' + prfL('kleine Rechteck', 'iA') + ', das ' + prfL('grosse Rechteck', 'iB') + ', die ' + prfL('Fläche ①', 'i1') + ' oder die ' + prfL('Fläche ②', 'i2') + PRF_H1,
    about: 'Im Bild ist u nach rechts und v nach oben abgetragen. Das grosse Rechteck u(b)·v(b) ohne das kleine u(a)·v(a) besteht aus zwei Flächen: dem Integral von u nach v und dem Integral von v nach u. Daraus folgt die Formel der partiellen Integration.', pre: '', res: "\\int_a^b u\\,v'\\,dx=\\left[u\\,v\\right]_a^b-\\int_a^b u'\\,v\\,dx", resName: 'Partielle Integration',
    hc: { iA: ST_B, iB: ST_V, iL: '#5b6478', i1: ST_G, i2: ST_O },
    steps: [
      { n: 'Zwei Rechtecke, zwei Flächen', s: '\\mk{iL}{\\mk{iB}{u(b)\\,v(b)}-\\mk{iA}{u(a)\\,v(a)}}=\\overbrace{\\mk{i1}{\\col{g}{\\int_{v(a)}^{v(b)}u\\,dv}}}^{①}+\\overbrace{\\mk{i2}{\\col{o}{\\int_{u(a)}^{u(b)}v\\,du}}}^{②}', op: 'Flächen', ids: ['i1', 'i2'], hue: '#5b6478',
        t: 'Die Kurve besteht aus den Punkten (u(x) | v(x)) für x von a bis b. Das grosse Rechteck ohne das kleine ist ein L-förmiges Stück. Die Kurve teilt es in zwei Flächen: ① liegt zwischen der Kurve und der v-Achse, ② zwischen der Kurve und der u-Achse.' },
      { n: 'Mit x schreiben', s: "\\mk{iL}{\\left[u(x)\\,v(x)\\right]_a^b}=\\mk{i1}{\\col{g}{\\int_a^b u(x)\\,v'(x)\\,dx}}+\\mk{i2}{\\col{o}{\\int_a^b u'(x)\\,v(x)\\,dx}}", op: "dv = v' dx, du = u' dx", ids: ['i1', 'i2'], hue: ST_G,
        t: 'Läuft x von a bis b, ändert sich v um dv = v′(x) dx und u um du = u′(x) dx. Links steht die Differenz der beiden Rechtecke, geschrieben mit der eckigen Klammer.' },
      { n: 'Umstellen', s: "\\mk{i1}{\\col{g}{\\int_a^b u\\,v'\\,dx}}=\\mk{iL}{\\left[u\\,v\\right]_a^b}-\\mk{i2}{\\col{o}{\\int_a^b u'\\,v\\,dx}}", op: 'umstellen', ids: ['i1'], hue: ST_O,
        t: 'Die Fläche ① ist das, was vom L-förmigen Stück übrig bleibt, wenn man die Fläche ② wegnimmt. So ersetzt man ein Integral durch ein anderes, das oft einfacher ist.' },
      { n: 'Vergleich mit der Produktregel', s: "\\int_a^b (u\\,v)'\\,dx=\\mk{i2}{\\col{o}{\\int_a^b u'\\,v\\,dx}}+\\mk{i1}{\\col{g}{\\int_a^b u\\,v'\\,dx}}", op: 'Produktregel', ids: ['i1', 'i2'], hue: ST_V,
        t: 'Integriert man die Produktregel (u·v)′ = u′·v + u·v′ von a bis b, entsteht dieselbe Gleichung: Links steht [u·v] von a bis b. Die partielle Integration ist die Produktregel, rückwärts gelesen.' }
    ],
    pic: {
      fit: (R, st, C) => (EQ[st] && !C.exp ? prfRowFit(R, EQ[st], WU, HU, M3, C) : Prf.fitBox(R, WU, HU, M1, C)),
      draw(S, R, st, on, C, hitFn) {
        if (EQ[st] && !C.exp) prfRow(S, R, EQ[st].map(q => (typeof q === 'string' ? q : { cap: q.cap, draw: (S2, B) => plot(S2, B, q.show, on, null) })), WU, HU, M3, C);
        else plot(S, Prf.fitBox(R, WU, HU, M1, C), 'AB12', on, C.exp ? null : hitFn);
      }
    }
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { PRF_DEF };
