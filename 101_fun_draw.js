// ═══════════════════════════════════════════════════════════════════
// 101_fun_draw.js — Funktionen: Einführung: Bilder (Szenen)
//
// Gleiche Bauweise wie 94_exp_draw.js. Die Achsen haben unabhängigen Massstab.
//
// Ansichten:  map   Zuordnung und Wertetabelle: Punkte (x | f(x)) im Abstand step ab x0, Tabelle, Einsetzen
//             bars  Balken über den Stellen x = k·h (Abstand h, Schieber/Animation), h → 0 ergibt den Graphen
//             def   Funktionsbegriff: Monotonie farbig, Nullstellen, y-Achsenabschnitt, Hoch-/Tiefpunkte, senkrechte Gerade x = t,
//                   auf Wunsch ein Kreis als Gegenbeispiel (keine Funktion)
//             app   Anwendungen mit Grössen und Einheiten, ziehbare Markierung, Ablesen, Tabelle
// Kontext C: {view, Fx, x0, step, n, h, t, app, xm, win, fs, exp, smooth, show}
// Farben: Funktion blau, Tabellenpunkte blau, Balken grün, Nullstellen grün, y-Achsenabschnitt orange, Extrema violett, Gegenbeispiel rot.
// ═══════════════════════════════════════════════════════════════════
const FN_F = ST_B, FN_B = ST_G, FN_Z = ST_G, FN_Y = ST_O, FN_E = ST_V, FN_R = ST_R;

function funWindow(C, r, need, o) {
  o = o || {};
  const w = C.win || {};
  if (isFinite(w.x0) && isFinite(w.x1) && isFinite(w.y0) && isFinite(w.y1) && w.x1 > w.x0 && w.y1 > w.y0) { const E = { x0: w.x0, x1: w.x1, y0: w.y0, y1: w.y1 }; return autoWin('fun', '', E, need, C, E); }
  let x0 = o.x ? o.x[0] : -4, x1 = o.x ? o.x[1] : 4, y0 = o.y ? o.y[0] : -3, y1 = o.y ? o.y[1] : 5;
  (need || []).forEach(p => { if (isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[0]) < 1e5 && Math.abs(p[1]) < 1e5) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } });
  const px = Math.max(0.5, (x1 - x0) * 0.08), py = Math.max(0.5, (y1 - y0) * 0.1);
  if (!o.pos) { x0 -= px; x1 += px; } else { x1 += px; }
  y0 -= py; y1 += py;
  const hx = powNiceUp((x1 - x0) / 2), hy = powNiceUp((y1 - y0) / 2), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let T = { x0: cx - hx, x1: cx + hx, y0: cy - hy, y1: cy + hy };
  if (o.pos) T = { x0: Math.max(T.x0, -px), x1: T.x1, y0: Math.max(T.y0, -py), y1: T.y1 };
  return autoWin('fun', C.view + '|' + (o.key || '') + '|' + r.w + 'x' + r.h, T, need, C);
}
const funClamp = (y, lim) => (isFinite(y) ? Math.max(-lim, Math.min(lim, y)) : 0);
const funCoord = (x, y) => '(' + linFmtS(x) + '\\,|\\,' + linFmtS(y) + ')';
function funDir(f, x) { const h = 1e-3, d = (f(x + h) - f(x - h)) / (2 * h); return isFinite(d) ? [1, d] : [0, 1]; }
const funCurve = (S, m, f, o) => difCurve(S, m, f, Object.assign({ col: FN_F, lw: 2.6 }, o || {}));

// ═════════════ Zuordnung und Wertetabelle ═════════════
function funSceneMap(S, W, H, C) {
  // Stellen x0, x0 + h, … bis x1 (tr70: Intervall fest, Abstand h wird kleiner – die Punkte füllen das Intervall bis zum Graphen)
  const Fx = C.Fx, f = Fx.f, fs = C.fs, h = C.step, n = C.n, a = C.x0, b = C.x1, wide = W >= 820, rnd = v => Math.round(v * 1e9) / 1e9;
  const pts = []; for (let i = 0; i < n; i++) { const x = rnd(a + i * h), y = f(x); pts.push({ x, y, ok: isFinite(y) }); }
  // Tabelle: alle Stellen bis 12, sonst die ersten fünf, «…», die letzten vier
  const idx = n <= 12 ? pts.map((q, i) => i) : [0, 1, 2, 3, 4, -1, n - 4, n - 3, n - 2, n - 1];
  const rows = idx.map(i => (i < 0 ? null : Fun.rowD(Fx, pts[i].x)));
  // tr73: Die Wertetabelle steht immer quer unter dem Graphen (R[1]); der Graph bekommt die ganze Höhe darüber.
  // Die Formelzeilen (R[2]) stehen rechts daneben bzw. – mit offener Rechenweg-Karte – gar nicht (dann gehört die ganze Breite dem Graphen).
  // Höhen in Pixeln: die Tabelle bekommt, was zwei Zeilen brauchen, der Graph den Rest (schmal: abzüglich der Formelzeilen darunter)
  const tNeed = h > 0 ? fs * 4.0 : 2, lNeed = W < 820 ? H * 0.26 : 0, gH = Math.max(H * 0.45, H - tNeed - lNeed);
  const R = linLayout(W, H, [{ w: 0.68, rows: [gH, tNeed] }, { w: 0.32, rows: [W < 820 ? lNeed / 0.8 : 1] }], gH);
  if (typeof stKeep === 'function') stKeep(R[1]);          // Zelle der Tabelle auch bei Abstand 0 behalten (gleiche Aufteilung)
  const samp = []; for (let i = 0; i <= 40; i++) { const x = a + (b - a) * i / 40, y = f(x); if (isFinite(y) && Math.abs(y) < 1e4) samp.push([x, y]); }
  const need = [[0, 0], [a, 0], [b, 0]].concat(samp);
  const win = funWindow(C, R[0], need, { x: [-4, 4], y: [-3, 5], key: 'map' + Fx.raw + '|' + a + '|' + b });
  const m = difFrame(S, R[0], win, C, { title: '\\col{b}{f(x)=' + Fx.tex + '}', xlab: 'x', ylab: 'y' });
  S.maps.main = m;
  const inI = x => x >= a - 1e-9 && x <= b + 1e-9, gI = x => (inI(x) ? f(x) : NaN);
  const gapPx = h > 0 ? Math.abs(m.X(h) - m.X(0)) : 0, dense = h > 0 && (n > 200 && C.exp);
  if (C.show.curve && h > 0) funCurve(S, m, f, { lw: 1.6, a: 0.45, exp: C.exp });
  if (h === 0 || dense) { funCurve(S, m, f, { lw: 1.4, a: 0.25, exp: C.exp }); funCurve(S, m, gI, { lw: 3, exp: C.exp }); }   // Abstand 0: der Graph
  // Beschriftung nur, wenn die Punkte im Bild weit genug auseinander liegen (sonst überdecken sich die Zahlen)
  const labW = C.show.coords ? fs * 6.5 : fs * 3.4, every = gapPx >= labW ? 1 : gapPx * 2 >= labW ? 2 : 0;
  const rDot = Math.max(1.3, Math.min(4.6, gapPx * 0.36)), lines = gapPx >= 9;
  if (!dense) pts.forEach((r, i) => {
    if (!r.ok) return;
    if (lines) difSeg(S, m, r.x, 0, r.x, r.y, { col: FN_F, lw: 1, dash: true, a: 0.5 });
    if (lines && C.show.coords) difSeg(S, m, 0, r.y, r.x, r.y, { col: FN_F, lw: 1, dash: true, a: 0.35 });
    const lab = every && i % every === 0 ? { lab: '\\col{b}{' + (C.show.coords ? funCoord(r.x, r.y) : linFmtS(r.y)) + '}', lines: [funDir(f, r.x), [0, 1]], w: labW } : {};
    linPt(S, m, i === 0 ? 'P' : null, r.x, r.y, C, Object.assign({ hl: i < 60 || i % Math.ceil(n / 60) === 0 ? 'pts' : null, fill: FN_F, r: i === 0 ? Math.max(5.8, rDot) : rDot }, lab));
  });
  if (h === 0 || dense) { const y0 = f(a); if (isFinite(y0)) linPt(S, m, 'P', a, y0, C, { hl: 'pts', fill: FN_F, r: 5.8 }); }
  difLines(S, R[2], Fun.sceneLines(Fun.st.map(Fx, a, h, n, b)), C, { max: fs * 1.12 });
  if (h === 0) return;                                     // Abstand 0: keine Tabelle mehr, sondern der Graph
  const xT = r => (r ? r.xT.replace(/^-/, '−') : '…'), yT = r => (r ? (r.ok ? r.yT.replace(/^\\approx\s*/, '').replace(/^-/, '−') : '–') : '…');   // in der Tabelle gerundet ohne ≈
  funTabH(S, R[1], rows.map(xT), rows.map(yT), C);
}
// Waagrechte Wertetabelle: erste Zeile x, zweite Zeile f(x); Spaltenbreite nach dem breitesten Eintrag, als Ganzes eingepasst
function funTabHfs(r, xs, ys, C) { return funTabH(null, r, xs, ys, C); }
function funTabH(S, r, xs, ys, C) {
  const fs = C.fs, colW = xs.map((x, i) => Math.max(2.4, (Math.max(difCellBox(x, 10).w, difCellBox(ys[i], 10).w) / 10) + 0.9));
  const cols = [{ h: 'x', w: 3.2 }].concat(xs.map((x, i) => ({ h: x, w: colW[i] })));
  const row = ['f(x)'].concat(ys), wU = cols.reduce((a, c) => a + c.w, 0), hU = difTableH(cols, [row], 10) / 10;
  const tfs = Math.max(6.5, Math.min(fs, (r.w - 6) / wU, (r.h - fs * 0.3) / hU));
  if (!S) return tfs;
  difTable(S, r.x + Math.max(0, (r.w - wU * tfs) / 2), r.y + fs * 0.15, cols, [row], tfs, -1);
}

// ═════════════ Balken über den Stellen ═════════════
function funSceneBars(S, W, H, C) {
  const Fx = C.Fx, f = Fx.f, fs = C.fs, h = C.h;
  const R = linLayout(W, H, [{ w: 0.6, rows: [2.3] }, { w: 0.4, rows: [2.2, 0.8] }]);
  const pre = Fun.bars(Fx, h > 0 ? h : 1, -4, 4).map(b => [b.x, funClamp(b.y, 10)]);
  const win = funWindow(C, R[0], [[0, 0]].concat(pre), { x: [-4, 4], y: [-3, 5], key: 'bars' + Fx.raw });
  const bs = h > 0 ? Fun.bars(Fx, h, win.x0, win.x1) : [];
  const m = difFrame(S, R[0], win, C, { title: '\\col{b}{f(x)=' + Fx.tex + '}' + (h > 0 ? '\\quad\\col{g}{\\text{Abstand } h=' + linFmtS(h) + '}' : '\\quad\\col{g}{h\\to0}'), xlab: 'x', ylab: 'y' });
  S.maps.main = m;
  if (h <= 0 || C.show.curve) funCurve(S, m, f, h > 0 ? { lw: 1.4, dash: true, a: 0.5, col: 'M', exp: C.exp } : { exp: C.exp });
  const many = bs.length > 60, few = bs.length <= 14;
  const bw = Math.max(1.2, Math.min(8, (m.X(h) - m.X(0)) * 0.35));
  bs.forEach(b => {
    if (!b.ok) return;
    if (!C.show.dots) difSeg(S, m, b.x, 0, b.x, b.y, { hl: 'bar', col: FN_B, lw: bw, a: 0.6 });
    if (!many || C.show.dots) linPt(S, m, null, b.x, b.y, C, { hl: 'bar', fill: FN_B, r: many ? 2 : 3.6 });
    if (few && (C.show.vals || C.show.coords)) difLabel(S, m, m.X(b.x), m.Y(b.y), '\\col{g}{' + (C.show.coords ? funCoord(b.x, b.y) : linFmtS(b.y)) + '}', C, { dy: b.y >= 0 ? -fs * 1.1 : fs * 1.1, w: fs * 5, size: 0.85 });
  });
  difLines(S, R[1], Fun.sceneLines(Fun.st.bars(Fx, h, bs)), C, { max: fs * 1.12 });
  const info = [{ s: h > 0 ? '\\col{g}{' + bs.filter(b => b.ok).length + '\\text{ Balken im Abstand } ' + linFmtS(h) + '}' : '\\col{b}{\\text{Abstand 0: die ganze Kurve}}', bold: true }, { s: '\\text{Verkleinere den Abstand: Die Balkenenden werden zur Kurve.}', size: 0.9, col: 'M' }];
  difLines(S, R[2], info, C, { max: fs * 1.08 });
}

// ═════════════ Funktionsbegriff ═════════════
function funSceneDef(S, W, H, C) {
  const Fx = C.Fx, f = Fx.f, fs = C.fs, t = C.t;
  const R = linLayout(W, H, [{ w: 0.58, rows: [2.3] }, { w: 0.42, rows: [2.2, 0.8] }]);
  const P0 = Fun.props(Fx, -3.5, 3.5), lim = 8;
  const base = [[0, funClamp(f(0), lim)], [t, funClamp(f(t), lim)]].concat(P0.zeros.map(z => [z, 0])).concat(P0.ext.map(e => [e.x, funClamp(e.y, lim)]));
  const win = funWindow(C, R[0], base, { x: [-4, 4], y: [-3, 4], key: 'def' + Fx.raw });
  const P = Fun.props(Fx, win.x0, win.x1);
  const m = difFrame(S, R[0], win, C, { title: '\\col{b}{f(x)=' + Fx.tex + '}', xlab: 'x', ylab: 'y' });
  S.maps.main = m;
  // Monotonie: steigend blau, fallend rot
  const colAt = x => { const seg = P.mono.find(s => x >= s.a && x <= s.b); return seg ? (seg.up ? FN_F : FN_R) : FN_F; };
  difCurve(S, m, f, { hl: 'f', colorAt: C.show.mono ? colAt : undefined, col: FN_F, lw: 2.6, exp: C.exp });
  if (C.show.rel) {
    // Gegenbeispiel: Kreis x² + y² = r² (keine Funktion)
    const rr = Math.min(win.x1 - win.x0, win.y1 - win.y0) * 0.16, cx = win.x1 - (win.x1 - win.x0) * 0.2, cy = win.y1 - (win.y1 - win.y0) * 0.26;
    const pts = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * 2 * Math.PI; pts.push([m.X(cx + rr * Math.cos(a)), m.Y(cy + rr * Math.sin(a))]); }
    S.poly(pts, { col: FN_R, lw: 1.8, a: 0.8, dash: true });
    S.rich(m.X(cx), m.Y(cy + rr) - fs * 1.1, '\\col{r}{\\text{kein Funktionsgraph}}', { size: fs * 0.85, col: 'T', al: 'c', bs: 'm' });
    if (Math.abs(t - cx) < rr) { const dy = Math.sqrt(rr * rr - (t - cx) * (t - cx)); linPt(S, m, null, t, cy + dy, C, { fill: FN_R, r: 4.6 }); linPt(S, m, null, t, cy - dy, C, { fill: FN_R, r: 4.6 }); S.rich(m.X(t) + fs * 0.6, m.Y(cy), '\\col{r}{\\text{2 Punkte!}}', { size: fs * 0.85, col: 'T', al: 'l', bs: 'm' }); }
  }
  // senkrechte Gerade x = t
  difSeg(S, m, t, win.y0, t, win.y1, { hl: 'vl', col: FN_E, lw: 1.3, dash: true, a: 0.9 });
  const ft = f(t);
  if (isFinite(ft)) linPt(S, m, null, t, ft, C, { fill: FN_E, r: 5.2, lab: '\\col{v}{' + funCoord(t, ft) + '}', lines: [funDir(f, t), [0, 1]], w: fs * 6 });
  linPt(S, m, 'T', t, 0, C, { fill: FN_E, r: 5.6, lab: '\\col{v}{x=' + linFmtS(t) + '}', dy: fs * 1.4, w: fs * 4 });
  if (C.show.pts) {
    P.zeros.forEach((z, i) => linPt(S, m, null, z, 0, C, { fill: FN_Z, r: 5, lab: '\\col{g}{x_' + (i + 1) + '=' + linFmtS(z) + '}', lines: [funDir(f, z), [1, 0]], w: fs * 5 }));
    if (P.yInt !== null && !P.ext.some(e => Math.abs(e.x) < 1e-3) && !P.zeros.some(z => Math.abs(z) < 1e-6)) linPt(S, m, null, 0, P.yInt, C, { fill: FN_Y, r: 5, lab: '\\col{o}{f(0)=' + linFmtS(P.yInt) + '}', lines: [funDir(f, 0), [0, 1]], w: fs * 5 });
    P.ext.forEach(e => linPt(S, m, null, e.x, e.y, C, { fill: FN_E, r: 5, lab: '\\col{v}{' + (e.kind === 'max' ? 'H' : 'T') + funCoord(e.x, e.y) + '}', lines: [[1, 0]], w: fs * 7 }));
  }
  difLines(S, R[1], Fun.sceneLines(Fun.st.def(Fx, P, win.x0, win.x1, t)), C, { max: fs * 1.12 });
  const info = [{ s: '\\col{b}{\\text{steigend}}\\quad\\col{r}{\\text{fallend}}\\quad\\col{g}{\\text{Nullstellen}}\\quad\\col{o}{\\text{y-Achsenabschnitt}}\\quad\\col{v}{\\text{Hoch-/Tiefpunkte}}', size: 0.88 }, { s: '\\text{Die senkrechte Gerade } x=' + linFmtS(t) + '\\text{ trifft den Graphen ' + (isFinite(ft) ? 'genau einmal' : 'nicht (Lücke)') + '.}', size: 0.9, col: 'M' }];
  difLines(S, R[2], info, C, { max: fs * 1.08 });
}

// ═════════════ Anwendungen ═════════════
function funSceneApp(S, W, H, C) {
  if (C.show && C.show.ves) return funSceneVes(S, W, H, C);
  const A = C.app, Fx = C.Fx, f = Fx.f, fs = C.fs, wide = W >= 820;
  const xm = Math.max(A.xmin, Math.min(A.xmax, C.xm)), ym = f(xm);
  const R = linLayout(W, H, [{ w: 0.58, rows: [2.3] }, { w: 0.42, rows: wide ? [1.9, 1.1] : [1.6] }]);
  const win = funWindow(C, R[0], [[A.xmax, A.ymax], [xm, funClamp(ym, A.ymax * 2)]], { x: [A.xmin, A.xmax], y: [A.ymin, A.ymax], pos: true, key: 'app' + A.id });
  const m = difFrame(S, R[0], win, C, { title: '\\col{b}{' + A.fn + '(' + A.xv + ')=' + Fun.subVar(Fx.tex, A.xv) + '}', xlab: A.xlab, ylab: A.ylab });
  S.maps.main = m;
  funCurve(S, m, x => (x >= A.xmin ? f(x) : NaN), { exp: C.exp });
  if (isFinite(ym)) {
    difSeg(S, m, xm, 0, xm, ym, { hl: 'ab', col: FN_Y, lw: 1.4, dash: true, a: 0.9 });
    difSeg(S, m, 0, ym, xm, ym, { hl: 'ab', col: FN_Y, lw: 1.4, dash: true, a: 0.9 });
    linPt(S, m, null, xm, 0, C, { fill: FN_Y, r: 4, lab: '\\col{o}{' + A.xv + '=' + linFmtS(xm) + '}', dy: fs * 1.4, w: fs * 5 });
    linPt(S, m, null, 0, ym, C, { fill: FN_Y, r: 4, lab: '\\col{o}{' + linFmtS(ym) + '}', dx: -fs * 2.2, dy: 0, w: fs * 4 });
    linPt(S, m, 'X', xm, ym, C, { fill: FN_F, r: 6, lab: '\\col{b}{' + A.fn + '(' + linFmtS(xm) + ')=' + linFmtS(ym) + '}', lines: [funDir(f, xm), [0, 1], [1, 0]], w: fs * 8 });
  }
  const lines = Fun.sceneLines(Fun.st.app(A, Fx, xm));
  difLines(S, R[1], lines, C, { max: fs * 1.12 });
  if (!wide) return;
  const xs = []; for (let k = 0; k <= 6; k++) { const x = A.xmin + k * A.step; if (x <= A.xmax + 1e-9) xs.push(x); }
  const rows = xs.map(x => [linFmtS(x), isFinite(f(x)) ? linFmtS(f(x)) : '–']);
  linTab(S, R[2], [{ h: A.xlab, w: 5 }, { h: A.ylab, w: 5 }], rows, -1, C);
}

// ═════════════ Gefässe füllen: Wie steigt das Wasser? (Option von «Anwendungen mit Einheiten») ═════════════
// Links das Gefäss im Schnitt (Massstab in cm, Wasser blau, Massstab für die Höhe), rechts der Graph h(t), der beim Füllen entsteht.
function funSceneVes(S, W, H, C) {
  const G = Fun.vesGet(C.ves), A = Fun.vesAt(G, C.vt), fs = C.fs, wide = W >= 820;
  const R = linLayout(W, H, [{ w: 0.36, rows: [1] }, { w: 0.64, rows: [1] }], 1.3);
  if (typeof stKeep === 'function') stKeep(R[0]);                     // Gefäss auch bei offener Karte zeigen
  // ── Gefäss ──
  const r = R[0], rmax = Math.max(...G.parts.map(p => Math.max(p.r0, p.r1)));
  const top = fs * 2.6, bot = fs * 2.6, lw = fs * 3.6, sc = Math.max(1, Math.min((r.w - lw - fs * 1.2) / (2 * rmax), (r.h - top - bot) / (G.H + 3)));
  const cx = r.x + lw + (r.w - lw - fs * 0.6) / 2, y0 = r.y + r.h - bot, X = u => cx + u * sc, Y = h => y0 - h * sc;
  S.text(r.x + r.w / 2, r.y + fs * 0.9, G.name, { size: fs * 0.95, col: 'T', al: 'c', bs: 'm', bold: true });
  const prof = []; G.parts.forEach(p => { prof.push([p.y0, p.r0], [p.y0 + p.d, p.r1]); });       // Radius in Abhängigkeit der Höhe
  const water = []; if (A.h > 1e-9) {
    const L = [], Rt = []; prof.forEach(([h, rr]) => { if (h < A.h - 1e-9) { L.push([X(-rr), Y(h)]); Rt.push([X(rr), Y(h)]); } });
    L.push([X(-A.r), Y(A.h)]); Rt.push([X(A.r), Y(A.h)]);
    water.push(...L, ...Rt.reverse());
    S.poly(water, { fill: FN_F, col: FN_F, a: 0.32, close: true, lw: 0.01, noclip: true });
    S.line(X(-A.r), Y(A.h), X(A.r), Y(A.h), { col: FN_F, lw: 2.2, noclip: true });
    shlBox(S, 'wat', X(-rmax) - 3, Y(A.h) - 3, X(rmax) + 3, y0 + 3);
  }
  if (A.t > 0 && !A.full) S.line(cx, Y(G.H + 2.6), cx, Y(A.h), { col: FN_F, lw: Math.max(2, sc * 0.5), a: 0.7, noclip: true });   // Wasserstrahl
  S.rect(cx - sc * 1.4, Y(G.H + 3.2), sc * 2.8, sc * 0.8, { fill: 'M', a: 0.5, noclip: true });                                       // Hahn
  const left = [], right = []; prof.forEach(([h, rr]) => { left.push([X(-rr), Y(h)]); right.push([X(rr), Y(h)]); });
  S.poly(left.slice().reverse().concat(right), { col: 'T', lw: 2.6, noclip: true });
  shlBox(S, 'ves', X(-rmax) - 4, Y(G.H) - 4, X(rmax) + 4, y0 + 4);
  G.parts.slice(1).forEach(p => S.line(X(-rmax) - 2, Y(p.y0), X(rmax) + 2, Y(p.y0), { col: 'M', lw: 0.8, dash: true, a: 0.5, noclip: true }));
  // Massstab für die Höhe (cm)
  const rx = X(-rmax) - fs * 1.1, st = G.H > 12 ? 2 : 1;
  S.line(rx, Y(0), rx, Y(G.H), { col: 'M', lw: 1.2, noclip: true });
  for (let h = 0; h <= G.H + 1e-9; h += st) { const big = h % (2 * st) === 0; S.line(rx - (big ? fs * 0.45 : fs * 0.25), Y(h), rx, Y(h), { col: 'M', lw: 1, noclip: true }); if (big) S.text(rx - fs * 0.6, Y(h), String(h), { size: fs * 0.75, col: 'M', al: 'r', bs: 'm' }); }
  S.text(rx, Y(G.H) - fs * 0.9, 'cm', { size: fs * 0.75, col: 'M', al: 'c', bs: 'm' });
  if (A.h > 1e-9) { S.line(rx, Y(A.h), X(-A.r), Y(A.h), { col: FN_Y, lw: 1.3, dash: true, noclip: true }); S.circ(rx, Y(A.h), 3.5, { fill: FN_Y }); }
  S.rich(r.x + r.w / 2, y0 + fs * 1.5, 't=' + linFmtS(A.t) + '\\,\\text{s}\\quad V=' + linFmtS(Math.round(A.V * 10) / 10) + '\\,\\text{cm}^3', { size: fs * 0.9, col: 'T', al: 'c', bs: 'm' });
  // ── Graph h(t) ──
  const tN = Math.ceil(G.T / 5) * 5, hN = Math.ceil((G.H + 1) / 2) * 2;
  const m = difFrame(S, R[1], { x0: -tN * 0.04, x1: tN * 1.04, y0: -hN * 0.05, y1: hN * 1.08 }, C, { title: '\\col{b}{h(t)}', xlab: 't\\ \\text{(s)}', ylab: 'h\\ \\text{(cm)}' });
  S.maps.main = m;
  const hOf = t => Fun.vesH(G, G.q * Math.max(0, Math.min(G.T, t)));
  G.parts.slice(1).forEach(p => difSeg(S, m, 0, p.y0, tN, p.y0, { col: 'M', lw: 0.8, dash: true, a: 0.5 }));
  difSeg(S, m, G.T, 0, G.T, G.H, { col: 'M', lw: 0.8, dash: true, a: 0.4 });
  if (C.show.vfull) funCurve(S, m, t => (t >= 0 && t <= G.T ? hOf(t) : NaN), { col: FN_F, lw: 1.4, dash: true, a: 0.45, exp: C.exp });
  if (A.t > 0) funCurve(S, m, t => (t >= 0 && t <= A.t ? hOf(t) : NaN), { hl: 'trace', exp: C.exp });
  if (A.t > 0) { difSeg(S, m, A.t, 0, A.t, A.h, { hl: 'ab', col: FN_Y, lw: 1.3, dash: true, a: 0.9 }); difSeg(S, m, 0, A.h, A.t, A.h, { hl: 'ab', col: FN_Y, lw: 1.3, dash: true, a: 0.9 }); }
  linPt(S, m, 'X', A.t, A.h, C, { fill: FN_F, r: 6, lab: '\\col{b}{(' + linFmtS(A.t) + '\\,|\\,' + linFmtS(Math.round(A.h * 100) / 100) + ')}', lines: [[1, isFinite(A.rate) ? A.rate : 50], [0, 1], [1, 0]], w: fs * 8 });
  return A;
}

const FUN_SCENES = { map: funSceneMap, bars: funSceneBars, def: funSceneDef, app: funSceneApp };
function funBuildScene(W, H, C) {
  const S = linScene(), fn = FUN_SCENES[C.view];
  if (fn) fn(S, W, H, C);
  return S;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { funBuildScene, FUN_SCENES, funWindow };
