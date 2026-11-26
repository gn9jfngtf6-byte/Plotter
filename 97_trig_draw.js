// ═══════════════════════════════════════════════════════════════════
// 97_trig_draw.js — Trigonometrische Funktionen: Bilder (Szenen)
//
// Gleiche Bauweise wie 94_exp_draw.js (Hilfen aus 81_lin_draw.js und 61_dif_draw.js). Die x-Achse der Graphen trägt
// Vielfache von π (difFrame mit xstep/xfmt) oder Grad; der Einheitskreis ist ein eigener quadratischer Rahmen (gleicher Massstab).
//
// Ansichten:  circ  Einheitskreis → Sinus und Kosinus (ziehbarer Punkt P, Bogen, Sinus- und/oder Kosinuskurve (C.fn), Tabelle besonderer Winkel)
//             gen   allgemeine Sinusfunktion a·sin(b(x − c)) + d (Griffe S, A, T; Verwandlung der Grundfunktion mit Animation)
//             tan   Tangens am Einheitskreis (Tangentenabschnitt), Graph mit Polstellen, Beziehungen
//             disc  Sinus oder Kosinus Schritt für Schritt entdecken: Dreieck vom Kreis in den Graphen, Punkt für Punkt zur Kurve (tr62)
// Kontext C: {view, deg, unit ('deg'|'rad'), fn ('both'|'sin'|'cos'), F, tt, win, fs, exp, smooth, show}
// Farben: Sinus rot, Kosinus blau, Tangens grün, Winkel violett, Grundfunktion grau, Asymptoten rot gestrichelt.
// ═══════════════════════════════════════════════════════════════════
const TR_S = ST_R, TR_C = ST_B, TR_T = ST_G, TR_A = ST_V, TR_P = ST_O;
const trPi = x => Trig.piTex(Trig.Qn(x / Math.PI));

// Striche auf der x-Achse: Vielfache von π (rad) oder Grad
function trigAxis(C, win, pxW) {
  if (C.unit === 'deg') { const st = [15, 30, 45, 90, 180, 360].find(s => (win.x1 - win.x0) / s * C.fs * 3.2 <= pxW) || 360; return { xstep: st, xfmt: v => (Math.round(v) + '^\\circ').replace('-', '-') }; }
  const st = [Math.PI / 6, Math.PI / 4, Math.PI / 2, Math.PI, 2 * Math.PI].find(s => (win.x1 - win.x0) / s * C.fs * 3.2 <= pxW) || 2 * Math.PI;
  return { xstep: st, xfmt: v => trPi(v) };
}
// Ausschnitt eines Graphen (unabhängige Achsen), ruhig gleitend
function trigWindow(C, r, T, need, key) {
  const w = C.win || {};
  if (isFinite(w.x0) && isFinite(w.x1) && isFinite(w.y0) && isFinite(w.y1) && w.x1 > w.x0 && w.y1 > w.y0) { const E = { x0: w.x0, x1: w.x1, y0: w.y0, y1: w.y1 }; return autoWin('trig', '', E, need, C, E); }
  return autoWin('trig', C.view + '|' + key, T, need, C);
}
// Quadratischer Rahmen für den Einheitskreis: Fenster [-s, s]², Massstab gleich
function trigCircleFrame(S, r, C, s, title) {
  const fs = C.fs, head = title ? fs * 2 : 0;
  const availW = r.w - fs * 3.9, availH = r.h - fs * 2.5 - head, side = Math.max(60, Math.min(availW, availH));
  const rr = { x: r.x + (r.w - side - fs * 3.9) / 2, y: r.y, w: side + fs * 3.9, h: side + fs * 2.5 + head };
  const m = difFrame(S, rr, { x0: -s, x1: s, y0: -s, y1: s }, C, { title, xlab: 'x', ylab: 'y' });
  m.bottom = rr.y + rr.h;
  return m;
}
// Einheitskreis und Graph nebeneinander, auf gleicher Höhe und im gleichen Massstab in y (Fenster [−s, s]):
// So liegt P auf dem Kreis genau auf der Höhe seines Funktionswerts im Graphen; eine gestrichelte Linie verbindet beide.
// Die Graphen bekommen die ganze restliche Breite (tr61): Die Tabelle besonderer Winkel steht in der Rechenweg-Karte,
// ohne Karte darunter neben den Formelzeilen.
function trigBand(W, H, C, tab) {
  const fs = C.fs, pad = Math.round(Math.min(W, H) * 0.02) + 6, head = fs * 2, gap = fs * 1.2;
  const below = C.cardOpen ? 0 : 0.34;
  const rowH = (H - 2 * pad) * (1 - below) - (below ? pad : 0);
  const side = Math.max(60, Math.min(rowH - fs * 2.5 - head, (W - 2 * pad) * 0.4 - fs * 3.9));
  // Schmales Fenster (Handy): Kreis über dem Graphen, wenn beide so grösser werden (tr62). Beide Rahmen gleich hoch → gleicher Massstab in y.
  const hb = ((H - 2 * pad) * (1 - below) - (below ? pad : 0) - pad) / 2, sideB = Math.min(hb - fs * 2.5 - head, W - 2 * pad - fs * 3.9);
  if (W < 600 && sideB > side * 1.1) {
    const hh = sideB + fs * 2.5 + head, rc = { x: pad, y: pad, w: W - 2 * pad, h: hh }, rg = { x: pad, y: pad + hh + pad, w: W - 2 * pad, h: hh };
    const low = below || C.exp ? { x: pad, y: rg.y + hh + pad, w: W - 2 * pad, h: H - (rg.y + hh + pad) - pad } : null;
    let rl = null, rt = null;
    if (low && low.h > fs * 3) { if (tab) { rl = { x: low.x, y: low.y, w: low.w * 0.58, h: low.h }; rt = { x: low.x + low.w * 0.6, y: low.y, w: low.w * 0.4, h: low.h }; } else rl = low; }
    return { rc, rg, rt, rl, stack: true };
  }
  const h = side + fs * 2.5 + head, cw = side + fs * 3.9;
  const rc = { x: pad, y: pad, w: cw, h };
  const rest = W - 2 * pad - cw - gap;
  const rg = { x: pad + cw + gap, y: pad, w: rest, h };
  const low = below || C.exp ? { x: pad, y: pad + h + pad, w: W - 2 * pad, h: H - (pad + h + pad) - pad } : null;
  let rl = null, rt = null;
  if (low && low.h > fs * 3) { if (tab) { rl = { x: low.x, y: low.y, w: low.w * 0.58, h: low.h }; rt = { x: low.x + low.w * 0.6, y: low.y, w: low.w * 0.4, h: low.h }; } else rl = low; }
  return { rc, rg, rt, rl };
}
const trAngLab = (C, deg) => (C.unit === 'deg' ? Trig.degTex(deg) : Trig.radTex(deg));
// Bogen um O mit Radius rad (Welt) von 0 bis φ
function trigArc(S, m, rad, deg, o) {
  const n = Math.max(8, Math.min(1800, Math.round(Math.abs(deg) / 4))), pts = [];
  for (let i = 0; i <= n; i++) { const a = Trig.deg2rad(deg) * i / n; pts.push([m.X(rad * Math.cos(a)), m.Y(rad * Math.sin(a))]); }
  S.poly(pts, o);
}

// ═════════════ Einheitskreis → Sinus und Kosinus ═════════════
function trigSceneCirc(S, W, H, C) {
  const fs = C.fs, deg = C.deg, x = Trig.deg2rad(deg), sn = Math.sin(x), cs = Math.cos(x), v = Trig.vals(deg), wide = W >= 820;
  const B = trigBand(W, H, C, C.show.tab), s0 = 1.25;
  const fn = C.fn === 'sin' || C.fn === 'cos' ? C.fn : 'both', sOn = fn !== 'cos', cOn = fn !== 'sin';   // nur Sinus, nur Kosinus oder beide
  void wide;
  // Kreis
  const mc = trigCircleFrame(S, B.rc, C, s0, '\\text{Einheitskreis}\\quad\\col{v}{\\varphi=' + trAngLab(C, deg) + '}');
  S.maps.circ = mc;
  S.circ(mc.X(0), mc.Y(0), mc.X(1) - mc.X(0), { stroke: 'L', lw: 1.8 });
  trigArc(S, mc, 0.28, deg, { col: TR_A, lw: 2 });
  if (Math.abs(deg) > 8) S.rich(mc.X(0.42 * Math.cos(x / 2)), mc.Y(0.42 * Math.sin(x / 2)), '\\col{v}{\\varphi}', { size: fs, col: 'T', al: 'c', bs: 'm' });
  difSeg(S, mc, 0, 0, cs, sn, { col: 'T', lw: 1.4 });
  if (cOn) difSeg(S, mc, 0, 0, cs, 0, { col: TR_C, lw: 3.4 });
  if (sOn) difSeg(S, mc, cs, 0, cs, sn, { col: TR_S, lw: 3.4 });
  if (cOn) S.rich(mc.X(cs / 2), mc.Y(0) + (sn >= 0 ? fs * 1.0 : -fs * 1.0), '\\col{b}{\\cos\\varphi}', { size: fs * 0.95, col: 'T', al: 'c', bs: 'm' });
  if (sOn) S.rich(mc.X(cs) + (cs >= 0 ? fs * 0.5 : -fs * 0.5), mc.Y(sn / 2), '\\col{r}{\\sin\\varphi}', { size: fs * 0.95, col: 'T', al: cs >= 0 ? 'l' : 'r', bs: 'm' });
  linPt(S, mc, null, 0, 0, C, { fill: 'T', r: 3 });
  linPt(S, mc, 'P', cs, sn, C, { fill: TR_A, r: 6, lab: '\\col{v}{P(' + linFmtS(cs) + '\\,|\\,' + linFmtS(sn) + ')}', lines: [[cs, sn], [1, 0], [0, 1]], w: fs * 8 });
  // Tabelle besonderer Winkel unter dem Kreis
  const tb = B.rt;
  if (tb && tb.h > fs * 7 && C.show.tab) {
    const angs = [0, 30, 45, 60, 90, 180, 270];
    const rows = angs.map(a => { const q = Trig.vals(a); return [a + '^\\circ', Trig.radTex(a)].concat(sOn ? ['\\col{r}{' + q.sinT + '}'] : [], cOn ? ['\\col{b}{' + q.cosT + '}'] : []); });
    linTab(S, tb, [{ h: '\\varphi', w: 3.4 }, { h: '\\text{Bogen}', w: 3.6 }].concat(sOn ? [{ h: '\\sin\\varphi', w: 4 }] : [], cOn ? [{ h: '\\cos\\varphi', w: 4 }] : []), rows, angs.indexOf(Trig.norm(deg)), C);
  }
  // Graph
  const degU = C.unit === 'deg', k = degU ? 180 / Math.PI : 1, X = degU ? deg : x;
  const T0 = degU ? { x0: -40, x1: 400, y0: -1.6, y1: 1.6 } : { x0: -0.7, x1: 2 * Math.PI + 0.7, y0: -1.6, y1: 1.6 };
  const win = Object.assign({}, trigWindow(C, B.rg, T0, [[X, sn], [X, cs]], 'circ' + C.unit), { y0: -s0, y1: s0 });   // gleiche Höhe wie der Kreis
  const ax = trigAxis(C, win, B.rg.w - fs * 3.9);
  const mg = difFrame(S, B.rg, win, C, Object.assign({ title: [sOn ? '\\col{r}{y=\\sin x}' : '', cOn ? '\\col{b}{y=\\cos x}' : ''].filter(Boolean).join('\\quad'), xlab: degU ? '\\varphi' : 'x', ylab: 'y' }, ax));
  S.maps.main = mg;
  if (cOn) difCurve(S, mg, difRaw(t => Math.cos(t / k), Math.abs(k - 180 / Math.PI) < 1e-9 ? 'cos(x*pi/180)' : 'cos(x/' + difRN(k) + ')'), { hl: 'cos', col: TR_C, lw: 2.2, exp: C.exp });
  if (sOn) difCurve(S, mg, difRaw(t => Math.sin(t / k), Math.abs(k - 180 / Math.PI) < 1e-9 ? 'sin(x*pi/180)' : 'sin(x/' + difRN(k) + ')'), { hl: 'sin', col: TR_S, lw: 2.6, exp: C.exp });
  difSeg(S, mg, X, win.y0, X, win.y1, { col: TR_A, lw: 1.2, dash: true, a: 0.8 });
  if (sOn) difSeg(S, mg, X, 0, X, sn, { col: TR_S, lw: 3.2 });
  else difSeg(S, mg, X, 0, X, cs, { col: TR_C, lw: 3.2 });                                       // nur Kosinus: sein Wert als Strecke
  if (cOn) linPt(S, mg, 'GC', X, cs, C, { fill: TR_C, r: sOn ? 5 : 5.6, lab: !sOn ? '\\col{b}{\\cos\\varphi=' + linFmtS(cs) + '}' : Math.abs(sn - cs) < 0.25 ? undefined : '\\col{b}{' + linFmtS(cs) + '}', lines: [[1, -Math.sin(x) * (degU ? 1 / k : 1)], [0, 1]], w: sOn ? fs * 4 : fs * 7, dx: sOn ? undefined : fs * 4.4, dy: sOn ? undefined : (cs >= 0 ? -fs * 1.3 : fs * 1.3) });
  // Verbindung: P auf dem Kreis – Funktionswert im Graphen (gleiche Höhe)
  if (sOn && !B.stack && X >= win.x0 && X <= win.x1) S.line(mc.X(cs), mc.Y(sn), mg.X(X), mg.Y(sn), { col: TR_S, lw: 1.2, dash: true, a: 0.55, noclip: true });
  if (sOn) linPt(S, mg, 'G', X, sn, C, { fill: TR_S, r: 5.6, lab: '\\col{r}{\\sin\\varphi=' + linFmtS(sn) + '}', dx: fs * 4.4, dy: sn >= 0 ? -fs * 1.3 : fs * 1.3, w: fs * 7 });   // rechts oberhalb: nicht auf der Verbindungslinie
  if (B.rl) difLines(S, B.rl, Trig.sceneLines(Trig.st.circ(deg)), C, { max: fs * 1.12 });
}

// ═════════════ allgemeine Sinusfunktion ═════════════
function trigSceneGen(S, W, H, C) {
  const F = C.F, fs = C.fs, t = C.tt === undefined ? 1 : C.tt, P = Trig.props(F), f = Trig.fOf(F);
  const R = linLayout(W, H, [{ w: 0.6, rows: [2.3] }, { w: 0.4, rows: [2.0, 1.0] }]);
  const u = i => Math.max(0, Math.min(1, t * 4 - i));
  const a = 1 + (F.a - 1) * u(0), b = 1 + (F.b - 1) * u(1), c = F.c * u(2), d = F.d * u(3);
  const G = { a: Math.abs(a) < 1e-6 ? 1e-6 : a, b: Math.max(1e-6, b), c, d, kind: F.kind }, g = Trig.fOf(G);
  const stage = t >= 1 ? '\\col{b}{' + Trig.fTex(F, 'f(x)') + '}' : u(1) === 0 ? '\\col{r}{\\text{1. Amplitude: Strecken mit a}' + (F.a < 0 ? '\\text{, Spiegeln}' : '') + '}' : u(2) === 0 ? '\\col{v}{\\text{2. Periode: Faktor b im Argument}}' : u(3) === 0 ? '\\col{b}{\\text{3. Verschieben in x-Richtung um c}}' : '\\col{g}{\\text{4. Verschieben in y-Richtung um d}}';
  const T = P.T;
  const need = [[F.c, F.d], [F.c + T, F.d], [P.maxAt(0), P.max], [P.minAt(0), P.min], [0, 0], [-T / 4, 0]];
  const T0 = { x0: Math.min(-Math.PI / 2, F.c - T / 4) - 0.3, x1: Math.max(2 * Math.PI, F.c + 1.3 * T) + 0.3, y0: Math.min(-1.5, P.min - 0.5), y1: Math.max(1.5, P.max + 0.5) };
  const win = trigWindow(C, R[0], T0, need, 'gen');
  const ax = trigAxis(Object.assign({}, C, { unit: 'rad' }), win, R[0].w - fs * 3.9);
  const m = difFrame(S, R[0], win, C, Object.assign({ title: stage, xlab: 'x', ylab: 'y' }, ax));
  S.maps.main = m;
  if (F.deg) { difLine(S, m, 0, F.d, 0, { col: TR_C, lw: 2.4 }); return; }
  if (C.show.base) difCurve(S, m, difRaw(x => (F.kind === 'cos' ? Math.cos(x) : Math.sin(x)), F.kind + '(x)'), { hl: 'base', col: 'M', lw: 1.4, dash: true, a: 0.7, exp: C.exp });
  if (t < 1) difCurve(S, m, f, { col: TR_A, lw: 1.3, dash: true, a: 0.45, exp: C.exp });
  if (C.show.mid) { difLine(S, m, 0, d, 0, { col: TR_T, lw: 1.2, dash: true, a: 0.8 }); S.rich(m.R - fs * 0.4, m.Y(d) - fs * 0.8, '\\col{g}{y=' + linFmtS(d) + '}', { size: fs * 0.85, col: 'T', al: 'r', bs: 'm' }); }
  if (C.show.amp && t >= 1) { difLine(S, m, 0, P.max, 0, { col: TR_S, lw: 1, dash: true, a: 0.5 }); difLine(S, m, 0, P.min, 0, { col: TR_S, lw: 1, dash: true, a: 0.5 }); }
  difCurve(S, m, g, { hl: 'f', col: TR_C, lw: 2.8, exp: C.exp });
  if (t >= 1) {
    // Periode als Strecke auf der Mittellinie, Amplitude als Pfeil
    if (C.show.per) { difSeg(S, m, F.c, F.d, F.c + T, F.d, { col: TR_A, lw: 2.6 }); S.rich(m.X(F.c + T / 2), m.Y(F.d) + fs * 1.1 * (F.a > 0 ? 1 : -1), '\\col{v}{T=' + P.TTex + '}', { size: fs * 0.95, col: 'T', al: 'c', bs: 'm' }); }
    if (C.show.amp) { const xm = P.maxAt(0); difSeg(S, m, xm, F.d, xm, P.max, { col: TR_S, lw: 2.4 }); S.rich(m.X(xm) + fs * 0.9, m.Y((F.d + P.max) / 2), '\\col{r}{|a|=' + linFmtS(P.amp) + '}', { size: fs * 0.95, col: 'T', al: 'l', bs: 'm' }); }
    const ys = F.kind === 'cos' ? F.d + F.a : F.d;
    linPt(S, m, 'S', F.c, ys, C, { fill: TR_C, r: 5.8, lab: '\\col{b}{S(' + Trig.xTex(F.c) + '\\,|\\,' + linFmtS(ys) + ')}', lines: [[1, 0], [0, 1]], w: fs * 7 });
    linPt(S, m, 'A', P.maxAt(0), P.max, C, { fill: TR_S, r: 5.4, lab: '\\col{r}{H(' + Trig.xTex(P.maxAt(0)) + '\\,|\\,' + linFmtS(P.max) + ')}', lines: [[1, 0], [0, 1]], w: fs * 7 });
    linPt(S, m, 'T', F.c + T, ys, C, { fill: TR_A, r: 5.4, lab: '\\col{v}{' + Trig.xTex(F.c + T) + '}', lines: [[1, 0], [0, 1]], w: fs * 4 });
  }
  difLines(S, R[1], Trig.sceneLines(Trig.st.gen(F)), C, { max: fs * 1.12 });
  const info = [{ s: '\\text{Amplitude } |a|=' + Dif.E.qTex(P.ampq) + ',\\quad \\text{Periode } T=\\frac{2\\pi}{b}=' + P.TTex, size: 0.95 },
    { s: '\\text{Hochpunkte bei } x=' + Trig.xTex(P.maxAt(0)) + '+k\\cdot T,\\quad \\text{Tiefpunkte bei } x=' + Trig.xTex(P.minAt(0)) + '+k\\cdot T', size: 0.9, col: 'M' }];
  difLines(S, R[2], info, C, { max: fs * 1.08 });
}

// ═════════════ Tangens ═════════════
function trigSceneTan(S, W, H, C) {
  const fs = C.fs, deg = C.deg, x = Trig.deg2rad(deg), sn = Math.sin(x), cs = Math.cos(x), v = Trig.vals(deg), wide = W >= 820;
  const B = trigBand(W, H, C, false); void wide;
  const tn = v.pole ? NaN : sn / cs, big = 2.2;
  const mc = trigCircleFrame(S, B.rc, C, big, '\\text{Einheitskreis}\\quad\\col{v}{\\varphi=' + trAngLab(C, deg) + '}');
  S.maps.circ = mc;
  S.circ(mc.X(0), mc.Y(0), mc.X(1) - mc.X(0), { stroke: 'L', lw: 1.8 });
  difSeg(S, mc, 1, -big - 1, 1, big + 1, { col: TR_T, lw: 1.3, dash: true, a: 0.8 });
  S.rich(mc.X(1) + fs * 0.4, mc.T + fs * 0.9, '\\col{g}{x=1}', { size: fs * 0.85, col: 'T', al: 'l', bs: 'm' });
  trigArc(S, mc, 0.35, deg, { col: TR_A, lw: 2 });
  // Strahl durch P bis zur Tangente (bzw. bis zum Rand)
  const far = big * 1.6;
  if (!v.pole && Math.abs(tn) <= big + 1) { difSeg(S, mc, 0, 0, cs >= 0 ? 1 : -1, cs >= 0 ? tn : -tn, { col: 'T', lw: 1.3 }); if (cs < 0) difSeg(S, mc, 0, 0, 1, tn, { col: 'T', lw: 1.1, dash: true, a: 0.6 }); }
  else difSeg(S, mc, 0, 0, cs * far, sn * far, { col: 'T', lw: 1.3 });
  difSeg(S, mc, cs, 0, cs, sn, { col: TR_S, lw: 2.6, a: 0.8 });
  difSeg(S, mc, 0, 0, cs, 0, { col: TR_C, lw: 2.6, a: 0.8 });
  if (!v.pole) { difSeg(S, mc, 1, 0, 1, tn, { col: TR_T, lw: 3.6 }); linPt(S, mc, null, 1, tn, C, { fill: TR_T, r: 5 }); }   // Wert steht beim Graphen (gestrichelte Verbindung)
  else S.rich(mc.X(1) + fs * 0.4, mc.Y(0) - fs * 1.4, '\\col{r}{\\text{Polstelle}}', { size: fs * 0.9, col: 'T', al: 'l', bs: 'm' });
  linPt(S, mc, null, 0, 0, C, { fill: 'T', r: 3 });
  linPt(S, mc, 'P', cs, sn, C, { fill: TR_A, r: 6, lab: '\\col{v}{P}', lines: [[cs, sn], [1, 0]], w: fs * 2.5 });
  // Graph
  const degU = C.unit === 'deg', k = degU ? 180 / Math.PI : 1, X = degU ? deg : x;
  const T0 = degU ? { x0: -200, x1: 380, y0: -4, y1: 4 } : { x0: -1.2 * Math.PI, x1: 2.2 * Math.PI, y0: -4, y1: 4 };
  const win = Object.assign({}, trigWindow(C, B.rg, T0, [[X, isFinite(tn) ? Math.max(-2, Math.min(2, tn)) : 0]], 'tan' + C.unit), { y0: -big, y1: big });   // gleiche Höhe wie der Kreis
  const ax = trigAxis(C, win, B.rg.w - fs * 3.9);
  const mg = difFrame(S, B.rg, win, C, Object.assign({ title: '\\col{g}{y=\\tan x}' + (C.show.sc ? '\\quad\\col{r}{\\sin}\\ \\col{b}{\\cos}' : ''), xlab: degU ? '\\varphi' : 'x', ylab: 'y' }, ax));
  S.maps.main = mg;
  // Polstellen
  for (let j = -6; j <= 6; j++) { const xp = (Math.PI / 2 + j * Math.PI) * k; if (xp > win.x0 && xp < win.x1) difSeg(S, mg, xp, win.y0, xp, win.y1, { col: TR_S, lw: 1.2, dash: true, a: 0.7 }); }
  if (C.show.sc) { difCurve(S, mg, difRaw(t => Math.sin(t / k), Math.abs(k - 180 / Math.PI) < 1e-9 ? 'sin(x*pi/180)' : 'sin(x/' + difRN(k) + ')'), { col: TR_S, lw: 1.3, a: 0.6, exp: C.exp }); difCurve(S, mg, difRaw(t => Math.cos(t / k), Math.abs(k - 180 / Math.PI) < 1e-9 ? 'cos(x*pi/180)' : 'cos(x/' + difRN(k) + ')'), { col: TR_C, lw: 1.3, a: 0.6, exp: C.exp }); }
  difCurve(S, mg, difRaw(t => Math.tan(t / k), Math.abs(k - 180 / Math.PI) < 1e-9 ? 'tan(x*pi/180)' : 'tan(x/' + difRN(k) + ')'), { hl: 'f', col: TR_T, lw: 2.6, exp: C.exp });
  difSeg(S, mg, X, win.y0, X, win.y1, { col: TR_A, lw: 1.2, dash: true, a: 0.8 });
  if (!v.pole && Math.abs(tn) < 100) { difSeg(S, mg, X, 0, X, tn, { col: TR_T, lw: 3.2 }); linPt(S, mg, 'G', X, tn, C, { fill: TR_T, r: 5.6, lab: '\\col{g}{\\tan\\varphi' + (v.exact ? '=' : '\\approx') + linFmtS(tn) + '}', lines: [[1, (1 + tn * tn) * (degU ? 1 / k : 1)], [0, 1], [1, 0]], w: fs * 7 }); }
  if (!v.pole && !B.stack && Math.abs(tn) <= big && X >= win.x0 && X <= win.x1) S.line(mc.X(1), mc.Y(tn), mg.X(X), mg.Y(tn), { col: TR_T, lw: 1.2, dash: true, a: 0.55, noclip: true });   // Tangentenabschnitt – Funktionswert
  if (B.rl) difLines(S, B.rl, Trig.sceneLines(Trig.st.tan(deg)), C, { max: fs * 1.12 });
}

// ═════════════ Trigonometrie im Dreieck ═════════════
// Fenster mit gleichem Massstab in x und y um die Punkte (Kasten box), passend zur Zelle r
function trigEqWin(r, fs, box, user) {
  if (user && isFinite(user.x0) && isFinite(user.x1) && isFinite(user.y0) && isFinite(user.y1) && user.x1 > user.x0 && user.y1 > user.y0) return user;
  const L = r.x + fs * 2.9, R = r.x + r.w - fs, T = r.y + fs * 2.6, B = r.y + r.h - fs * 1.9, asp = (R - L) / Math.max(1, B - T);
  let [x0, x1, y0, y1] = box; const px = (x1 - x0) * 0.18 + 0.5, py = (y1 - y0) * 0.18 + 0.5; x0 -= px; x1 += px; y0 -= py; y1 += py;
  const w = x1 - x0, h = y1 - y0;
  if (w / h > asp) { const nh = w / asp, cy = (y0 + y1) / 2; y0 = cy - nh / 2; y1 = cy + nh / 2; } else { const nw = h * asp, cx = (x0 + x1) / 2; x0 = cx - nw / 2; x1 = cx + nw / 2; }
  return { x0, x1, y0, y1 };
}
// Winkelbogen bei P zwischen den Richtungen zu Q und R (in Pixeln), Beschriftung
function trigTriArc(S, m, P, Q, R, rad, col, lab, C, hl) {
  const p = [m.X(P[0]), m.Y(P[1])], a1 = Math.atan2(m.Y(Q[1]) - p[1], m.X(Q[0]) - p[0]), a2 = Math.atan2(m.Y(R[1]) - p[1], m.X(R[0]) - p[0]);
  let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const pts = [p]; for (let i = 0; i <= 24; i++) { const t = a1 + d * i / 24; pts.push([p[0] + rad * Math.cos(t), p[1] + rad * Math.sin(t)]); }
  S.poly(pts, { fill: col, col, a: 0.25, close: true, lw: 1.2 }); if (hl) shl(S, hl, pts, true);
  const mid = a1 + d / 2; if (lab) difLabel(S, m, p[0] + (rad + C.fs * 1.4) * Math.cos(mid), p[1] + (rad + C.fs * 1.1) * Math.sin(mid), lab, C, { size: 0.9, hl });
}
const trigDg = v => linFmt(Math.round(v * 10) / 10) + '^\\circ', trigLn = v => linFmt(Math.round(v * 100) / 100);
function trigSceneRt(S, W, H, C) {
  const fs = C.fs, a = C.ra, b = C.rb, V = Trig.rtVals(a, b), gv = C.rgv;
  const R = stLayout(W, H, [{ w: 0.62, rows: [1] }, { w: 0.38, rows: [1] }]);
  const win = trigEqWin(R[0], fs, [0, b, 0, a], C.win);
  const m = difFrame(S, R[0], win, C, { title: '\\text{Rechtwinkliges Dreieck – }\\col{v}{\\text{dick: gegeben}}', xlab: 'x', ylab: 'y' });
  S.maps.main = m;
  const Cc = [0, 0], A = [b, 0], B = [0, a], X = P => [m.X(P[0]), m.Y(P[1])];
  S.poly([X(A), X(B), X(Cc)], { fill: ST_B, col: ST_B, a: 0.08, close: true, lw: 0.1 });
  const giv = { ab: ['a', 'b'], ac: ['a', 'c'], ca: ['c', 'al'], aa: ['a', 'al'], ba: ['b', 'al'] }[gv] || [];
  const side = (P, Q, col, nm, val, hl, off) => { const w = giv.indexOf(nm) >= 0 ? 4 : 2.4; S.line(X(P)[0], X(P)[1], X(Q)[0], X(Q)[1], { col, lw: w }); shl(S, hl, [X(P), X(Q)]); const mx = (X(P)[0] + X(Q)[0]) / 2 + off[0] * fs, my = (X(P)[1] + X(Q)[1]) / 2 + off[1] * fs; difLabel(S, m, mx, my, '\\col{' + ({ [ST_R]: 'r', [ST_B]: 'b', [ST_V]: 'v' }[col]) + '}{' + nm + '=' + trigLn(val) + '}', C, { size: 0.95, hl }); };
  side(B, Cc, ST_R, 'a', a, 'gk', [-2.6, 0]); side(Cc, A, ST_B, 'b', b, 'ak', [0, 1.3]); side(A, B, ST_V, 'c', V.c, 'hy', [1.8, -1.1]);
  const q = fs * 0.9; S.poly([[X(Cc)[0] + q, X(Cc)[1]], [X(Cc)[0] + q, X(Cc)[1] - q], [X(Cc)[0], X(Cc)[1] - q]], { col: 'T', lw: 1.2 });
  trigTriArc(S, m, A, Cc, B, fs * 2.2, giv.indexOf('al') >= 0 ? ST_V : ST_O, (giv.indexOf('al') >= 0 ? '\\col{v}{\\alpha=' + trigDg(V.al) + '}' : '\\alpha=' + trigDg(V.al)), C, 'al');
  trigTriArc(S, m, B, A, Cc, fs * 1.8, ST_G, '\\beta=' + trigDg(V.be), C, 'be');
  [[A, 'A'], [B, 'B'], [Cc, 'C']].forEach(([P, nm]) => { const p = X(P); S.circ(p[0], p[1], nm === 'C' ? 3.5 : 5.6, { fill: nm === 'C' ? 'T' : ST_V, stroke: 'T', lw: 1.2 }); if (nm !== 'C') S.pts.push({ id: nm, x: p[0], y: p[1], r: 12 }); difLabel(S, m, p[0] + (nm === 'A' ? fs * 0.9 : -fs * 0.9), p[1] + (nm === 'B' ? -fs * 0.9 : fs * 1.0), nm, C, { size: 1 }); });
  const r4 = v => linFmt(Math.round(v * 1e4) / 1e4);
  difLines(S, R[1], [{ s: '\\text{bezogen auf }\\alpha\\text{:}', col: 'M', size: 0.9 },
    { s: '\\sin\\alpha=\\frac{\\col{r}{a}}{\\col{v}{c}}=' + r4(a / V.c), hl: 'gk' }, { s: '\\cos\\alpha=\\frac{\\col{b}{b}}{\\col{v}{c}}=' + r4(b / V.c), hl: 'ak' }, { s: '\\tan\\alpha=\\frac{\\col{r}{a}}{\\col{b}{b}}=' + r4(a / b), hl: 'gk' }, null,
    { s: '\\col{r}{a}\\text{: Gegenkathete},\\ \\col{b}{b}\\text{: Ankathete}', size: 0.85, col: 'M' }, { s: '\\col{v}{c}\\text{: Hypotenuse}', size: 0.85, col: 'M' }, null,
    { s: 'c^2=a^2+b^2\\ \\text{(Pythagoras)}', size: 0.95 }, { s: '\\alpha+\\beta=90^\\circ', size: 0.95 }], C, { max: fs * 1.2 });
}
function trigSceneTri(S, W, H, C) {
  const fs = C.fs, A = C.tA, B = C.tB, Cc = C.tC, V = Trig.triVals(A, B, Cc), giv = Trig.TRI_GIVEN[C.tg] || [];
  const R = stLayout(W, H, [{ w: 0.64, rows: [1] }, { w: 0.36, rows: [1] }]);
  const xs = [A[0], B[0], Cc[0]], ys = [A[1], B[1], Cc[1]];
  const win = trigEqWin(R[0], fs, [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], C.win);
  const m = difFrame(S, R[0], win, C, { title: '\\text{Dreieck ABC – }\\col{v}{\\text{violett: gegeben}}', xlab: 'x', ylab: 'y' });
  S.maps.main = m;
  const X = P => [m.X(P[0]), m.Y(P[1])];
  S.poly([X(A), X(B), X(Cc)], { fill: ST_B, col: ST_B, a: 0.08, close: true, lw: 0.1 });
  const lab = (nm, v, deg) => (giv.indexOf(nm) >= 0 ? '\\col{v}{' : '') + ({ al: '\\alpha', be: '\\beta', ga: '\\gamma' }[nm] || nm) + '=' + (deg ? trigDg(v) : trigLn(v)) + (giv.indexOf(nm) >= 0 ? '}' : '');
  const cx = (A[0] + B[0] + Cc[0]) / 3, cy = (A[1] + B[1] + Cc[1]) / 3;
  const side = (P, Q, nm, v, col) => { const p = X(P), q = X(Q), w = giv.indexOf(nm) >= 0 ? 4 : 2.2; S.line(p[0], p[1], q[0], q[1], { col, lw: w }); shl(S, giv.indexOf(nm) >= 0 ? 'giv' : 'unk', [p, q]); const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, ox = mx - m.X(cx), oy = my - m.Y(cy), ol = Math.hypot(ox, oy) || 1; difLabel(S, m, mx + ox / ol * fs * 1.6, my + oy / ol * fs * 1.2, (giv.indexOf(nm) >= 0 ? lab(nm, v) : '\\col{b}{' + lab(nm, v) + '}'), C, { size: 0.95 }); };
  side(B, Cc, 'a', V.a, giv.indexOf('a') >= 0 ? ST_V : ST_B); side(Cc, A, 'b', V.b, giv.indexOf('b') >= 0 ? ST_V : ST_B); side(A, B, 'c', V.c, giv.indexOf('c') >= 0 ? ST_V : ST_B);
  trigTriArc(S, m, A, B, Cc, fs * 2.0, giv.indexOf('al') >= 0 ? ST_V : ST_O, lab('al', V.al, 1), C, giv.indexOf('al') >= 0 ? 'giv' : 'unk');
  trigTriArc(S, m, B, Cc, A, fs * 2.0, giv.indexOf('be') >= 0 ? ST_V : ST_O, lab('be', V.be, 1), C, giv.indexOf('be') >= 0 ? 'giv' : 'unk');
  trigTriArc(S, m, Cc, A, B, fs * 2.0, ST_O, lab('ga', V.ga, 1), C, 'unk');
  [[A, 'A'], [B, 'B'], [Cc, 'C']].forEach(([P, nm]) => { const p = X(P), ox = p[0] - m.X(cx), oy = p[1] - m.Y(cy), ol = Math.hypot(ox, oy) || 1; S.circ(p[0], p[1], 5.6, { fill: ST_V, stroke: 'T', lw: 1.2 }); S.pts.push({ id: nm, x: p[0], y: p[1], r: 12 }); difLabel(S, m, p[0] + ox / ol * fs * 1.1, p[1] + oy / ol * fs * 1.1, nm, C, { size: 1.05 }); });
  const sb = V.b * Math.sin(V.al * Math.PI / 180) / V.a, amb = C.tg === 'ssw' && V.a < V.b - 1e-9 && sb < 1;
  difLines(S, R[1], [{ s: '\\text{Sinussatz}', col: 'M', size: 0.9 }, { s: '\\frac{a}{\\sin\\alpha}=\\frac{b}{\\sin\\beta}=\\frac{c}{\\sin\\gamma}=' + trigLn(V.a / Math.sin(V.al * Math.PI / 180)), size: 0.95, hl: 'giv' }, null,
    { s: '\\text{Kosinussatz}', col: 'M', size: 0.9 }, { s: 'a^2=b^2+c^2-2bc\\cos\\alpha', size: 0.95, hl: 'giv' }, null,
    { s: '\\alpha+\\beta+\\gamma=180^\\circ', size: 0.95 }, { s: 'A=\\frac{1}{2}\\,bc\\sin\\alpha=' + trigLn(V.F), size: 0.95 },
    amb ? { s: 'a<b\\text{: zwei Dreiecke möglich}', col: ST_R, size: 0.9 } : null].filter(x => x !== undefined), C, { max: fs * 1.15 });
}

// ═════════════ Sinus (Kosinus) Schritt für Schritt entdecken (tr62) ═════════════
// Links das rechtwinklige Dreieck unter P im Einheitskreis, rechts dasselbe Dreieck über dem Winkel φ. Beim Aufdecken gleitet es
// vom Kreis in den Graphen (C.dmv 0 → 1); beim Kosinus dreht es sich dabei um 90°, damit der waagrechte Abstand senkrecht steht.
// Jeder frühere Winkel hat einen Punkt hinterlassen; im letzten Schritt verbindet die Kurve alle Punkte.
// C.dset Winkelschritt, C.dfn 'sin'|'cos', C.dk Schritt, C.dmv Anteil der Bewegung (fehlt = fertig).
function trigSceneDisc(S, W, H, C) {
  const fs = C.fs, fn = C.dfn === 'cos' ? 'cos' : 'sin', sinF = fn === 'sin', col = sinF ? TR_S : TR_C, U = Trig.discSetup(C.dset, C.dk);
  const B = trigBand(W, H, C, false), s0 = 1.25, degU = C.unit === 'deg', k = degU ? 180 / Math.PI : 1, xOf = a => (degU ? a : Trig.deg2rad(a));
  const fv = a => { const x = Trig.deg2rad(a); return sinF ? Math.sin(x) : Math.cos(x); };
  const deg = U.curve ? 360 : U.cur, x = Trig.deg2rad(deg), sn = Math.sin(x), cs = Math.cos(x);
  // Kreis
  const mc = trigCircleFrame(S, B.rc, C, s0, '\\text{Einheitskreis}\\quad\\col{v}{\\varphi=' + trAngLab(C, deg) + '}');
  S.maps.circ = mc;
  S.circ(mc.X(0), mc.Y(0), mc.X(1) - mc.X(0), { stroke: 'L', lw: 1.8 });
  U.A.slice(0, U.curve ? U.kMax : U.k).forEach(a => { const r = Trig.deg2rad(a); S.circ(mc.X(Math.cos(r)), mc.Y(Math.sin(r)), 3, { fill: col, a: 0.45 }); });   // frühere Lagen von P
  const sc = mc.Y(0) - mc.Y(1);                                                              // Pixel je Einheit (Kreis und Graph gleich)
  const O = [mc.X(0), mc.Y(0)], tri = [[0, 0], [cs, 0], [cs, sn]];                          // Dreieck in Einheiten: O, Fusspunkt F, P
  const px = (o, v) => [o[0] + v[0] * sc, o[1] - v[1] * sc];
  if (!U.curve) {
    trigArc(S, mc, 0.28, deg, { col: TR_A, lw: 2 });
    // der Winkel ausdrücklich am Bogen (violett wie auf der Zahlengerade im Graphen, tr63)
    if (deg > 0) { const small = mc.X(1) - mc.X(0) < 90, r = small ? (deg < 50 ? 0.66 : 0.55) : (deg < 50 ? 0.58 : 0.46), h = x / 2;   // kleiner Kreis (Handy): nur die Gradzahl
      S.rich(mc.X(r * Math.cos(h)), mc.Y(r * Math.sin(h)), '\\col{v}{' + (small ? '' : '\\varphi=') + trAngLab(C, deg) + '}', { size: fs * (small ? 0.95 : 1.12), col: 'T', al: 'c', bs: 'm' }); }
    const T0 = tri.map(v => px(O, v));
    S.poly(T0, { fill: col, a: 0.12, col: 'T', lw: 1.2, close: true }); shl(S, 'tri', T0, true);
    S.line(T0[0][0], T0[0][1], T0[1][0], T0[1][1], { col: sinF ? 'M' : TR_C, lw: sinF ? 1.4 : 3.4 });
    S.line(T0[1][0], T0[1][1], T0[2][0], T0[2][1], { col: sinF ? TR_S : 'M', lw: sinF ? 3.4 : 1.4 });
    S.rich(sinF ? T0[1][0] + (cs >= 0 ? fs * 0.5 : -fs * 0.5) : (T0[0][0] + T0[1][0]) / 2, sinF ? (T0[1][1] + T0[2][1]) / 2 : T0[0][1] + (sn >= 0 ? fs : -fs), sinF ? '\\col{r}{\\sin\\varphi}' : '\\col{b}{\\cos\\varphi}', { size: fs * 0.95, col: 'T', al: sinF ? (cs >= 0 ? 'l' : 'r') : 'c', bs: 'm' });
  }
  linPt(S, mc, null, 0, 0, C, { fill: 'T', r: 3 });
  if (!U.curve) linPt(S, mc, 'P', cs, sn, C, { fill: TR_A, r: 6, lab: '\\col{v}{P}', w: fs * 2 });
  // Graph
  const T0w = degU ? { x0: -25, x1: 385, y0: -s0, y1: s0 } : { x0: -0.45, x1: 2 * Math.PI + 0.45, y0: -s0, y1: s0 };
  const win = Object.assign({}, trigWindow(C, B.rg, T0w, [[xOf(0), 0], [xOf(360), 0]], 'disc' + C.unit), { y0: -s0, y1: s0 });   // gleiche Höhe wie der Kreis
  const ax = trigAxis(C, win, B.rg.w - fs * 3.9);
  const mg = difFrame(S, B.rg, win, C, Object.assign({ title: sinF ? '\\col{r}{y=\\sin x}' : '\\col{b}{y=\\cos x}', xlab: degU ? '\\varphi' : 'x', ylab: 'y' }, ax));
  S.maps.main = mg;
  if (U.curve) {                                                                             // die Kurve durch alle Punkte, nur von 0° bis 360°
    const pts = []; for (let i = 0; i <= 240; i++) { const a = 360 * i / 240; pts.push([mg.X(xOf(a)), mg.Y(fv(a))]); }
    S.poly(pts, { col, lw: 2.6 }); shl(S, fn, pts);
  }
  // Punkte der früheren Winkel
  U.A.slice(0, U.curve ? U.kMax : U.k).forEach(a => { const q = [mg.X(xOf(a)), mg.Y(fv(a))]; if (difInside(mg, q[0], q[1], 1)) { S.circ(q[0], q[1], 4.6, { fill: col, stroke: 'T', lw: 0.8 }); shlC(S, 'pts', q[0], q[1], 9); } });
  if (!U.curve) {
    // der Winkel auf der Zahlengerade (x-Achse des Graphen): violette Strecke von 0 bis φ, Strich und grosse Beschriftung, gleiche Farbe wie der Bogen im Kreis (tr63)
    const xa = mg.X(xOf(deg)), y0 = mg.Y(0), x0 = Math.max(mg.L, Math.min(mg.R, mg.X(0)));
    if (xa >= mg.L - 1 && xa <= mg.R + 1) {
      if (Math.abs(xa - x0) > 1) S.line(x0, y0, xa, y0, { col: TR_A, lw: 4.2, a: 0.6 });
      S.line(xa, y0 - fs * 0.45, xa, y0 + fs * 0.45, { col: TR_A, lw: 2.6 });
      const below = fv(deg) >= -1e-9, w = fs * 4.2, xl = Math.max(mg.L + w / 2, Math.min(mg.R - w / 2, xa));
      S.rich(xl, y0 + (below ? fs * 1.35 : -fs * 1.35), '\\col{v}{\\varphi=' + trAngLab(C, deg) + '}', { size: fs * 1.3, col: 'T', al: 'c', bs: 'm' }); shlC(S, 'ang', xa, y0, 12);
    }
    // dasselbe Dreieck über dem Winkel φ: Sinus verschoben (Fusspunkt F auf φ), Kosinus um 90° gedreht (O auf φ, Ankathete senkrecht)
    const t0 = C.dmv === undefined ? 1 : Math.max(0, Math.min(1, C.dmv)), t = t0 * t0 * (3 - 2 * t0);   // sanft beschleunigen und bremsen
    const G0 = [mg.X(xOf(deg)), mg.Y(0)];
    let Tc;
    if (sinF) { const F0 = px(O, tri[1]), d = [G0[0] - F0[0], G0[1] - F0[1]]; Tc = tri.map(v => { const p = px(O, v); return [p[0] + d[0] * t, p[1] + d[1] * t]; }); }
    else { const th = Math.PI / 2 * t, c = Math.cos(th), s = Math.sin(th), Ot = [O[0] + (G0[0] - O[0]) * t, O[1] + (G0[1] - O[1]) * t]; Tc = tri.map(v => px(Ot, [v[0] * c - v[1] * s, v[0] * s + v[1] * c])); }
    S.poly(Tc, { fill: col, a: 0.16, col: 'T', lw: 1.2, close: true, noclip: true }); shl(S, 'cp', Tc, true);
    const leg = sinF ? [Tc[1], Tc[2]] : [Tc[0], Tc[1]];
    S.line(leg[0][0], leg[0][1], leg[1][0], leg[1][1], { col, lw: 3.4, noclip: true });
    if (t >= 1) {
      const v = fv(deg), q = [mg.X(xOf(deg)), mg.Y(v)];
      S.circ(q[0], q[1], 6.2, { fill: col, stroke: 'T', lw: 1.2 }); shlC(S, 'pts', q[0], q[1], 10);
      { const lft = q[0] + fs * 7.6 > mg.R;                                    // am rechten Rand: Beschriftung links vom Punkt
        S.rich(q[0] + (lft ? -fs * 0.7 : fs * 0.7), q[1] + (v >= 0 ? -fs * 1.1 : fs * 1.1), '\\col{' + (sinF ? 'r' : 'b') + '}{\\' + fn + '\\varphi=' + linFmtS(v) + '}', { size: fs * 1.05, col: 'T', al: lft ? 'r' : 'l', bs: 'm' }); }
      if (sinF && !B.stack) S.line(mc.X(cs), mc.Y(sn), q[0], q[1], { col: TR_S, lw: 1.2, dash: true, a: 0.5, noclip: true });   // gleiche Höhe wie P
    }
  }
  // ohne Karte: die Formelzeile des neuen Schritts unter dem Bild
  if (B.rl) { const g = Trig.discDoc(C.dset, fn, C.dk, C.unit).b.find(b => b.k === 'sub'), ls = g ? g.b.filter(b => b.k === 'e').map(b => ({ s: '\\col{' + (sinF ? 'r' : 'b') + '}{' + b.t + '}' })) : []; if (ls.length) difLines(S, B.rl, ls, C, { max: fs * 1.3 }); }
}

const TRIG_SCENES = { circ: trigSceneCirc, disc: trigSceneDisc, gen: trigSceneGen, tan: trigSceneTan, rt: trigSceneRt, tri: trigSceneTri };
function trigBuildScene(W, H, C) {
  const S = linScene(), fn = TRIG_SCENES[C.view];
  if (fn) fn(S, W, H, C);
  return S;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { trigBuildScene, TRIG_SCENES };
