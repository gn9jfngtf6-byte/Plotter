// Mathematische Muster – Szenen und Kachel (kitDefine). Rechenkern: 129_muster.js (Pat). tr92
const PAT_D2R = Math.PI / 180;
const patT = s => '\\text{' + s + '}';
const patDark = () => typeof algPal === 'function' && algPal().dark;
const patDpr = () => Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
// Quadratische Abbildung ohne Achsen: Welt (cx, cy) in der Mitte des Rechtecks r, halbe Breite half
function patSq(r, cx, cy, half, hx) {
  const u = Math.min(r.w / (2 * (hx || half)), r.h / (2 * half)), X0 = r.x + r.w / 2, Y0 = r.y + r.h / 2;
  return { u, X: x => X0 + (x - cx) * u, Y: y => Y0 - (y - cy) * u, IX: p => cx + (p - X0) / u, IY: p => cy - (p - Y0) / u };
}
const patHue = (i, m, dark) => 'hsl(' + Math.round(360 * i / m) + ',' + (dark ? 70 : 65) + '%,' + (dark ? 62 : 45) + '%)';

// ───────────── Fourier-Kreise ─────────────
function patSceneFour(S, W, H, C) {
  const P = C.P, fs = C.fs, td = C.t !== null && C.t !== undefined ? C.t * 360 : P.t, tr = td * PAT_D2R, wave = Pat.isWave(P.fig);
  const ch = Pat.chain(P.fig, P.n, tr), tip = ch[ch.length - 1], top = fs * 2.2, area = { x: fs * 0.5, y: top, w: W - fs, h: H - top - fs * 0.6 };
  S.rich(fs * 0.8, fs * 1.2, patT({ sq: 'Rechteckschwingung', saw: 'Sägezahnschwingung', tri: 'Dreieckschwingung', heart: 'Herz', square: 'Quadrat', star: 'Davidstern' }[P.fig]) + ':\\ ' + P.n + '\\ ' + patT(P.n === 1 ? 'Kreis' : 'Kreise') + ',\\quad t=' + Math.round(td) + '^\\circ', { size: fs, col: 'T', al: 'l', bs: 'm' });
  let m, gx = 0;
  if (wave) { gx = 1.9; m = patSq(area, (gx + 2 * Math.PI + 0.9 - 1.6) / 2, 0, 1.75, (gx + 2 * Math.PI + 0.9 + 1.6) / 2); }
  else m = patSq(area, 0, 0, 1.3);
  const X = p => m.X(p[0]), Y = p => m.Y(p[1]);
  // Ziel (gestrichelt) und Spur
  let goal = [], full = [], done = [];
  if (wave) {
    for (let i = 0; i <= 720; i++) { const u = 2 * Math.PI * i / 720, y = Pat.waveTarget(P.fig, u); goal.push([m.X(gx + u), m.Y(y)]); }
    for (let i = 0; i <= 360; i++) { const u = 2 * Math.PI * i / 360, p = [m.X(gx + u), m.Y(Pat.waveSum(P.fig, P.n, u))]; full.push(p); if (i <= td) done.push(p); }
    const ay = m.Y(0); S.line(m.X(gx), ay, m.X(gx + 2 * Math.PI) + fs, ay, { col: 'L', lw: 1.2 });
    [0, 90, 180, 270, 360].forEach(d => { const x = m.X(gx + d * PAT_D2R); S.line(x, ay - 3, x, ay + 3, { col: 'L', lw: 1 }); S.rich(x, m.Y(-1.45) + fs * 0.6, d + '^\\circ', { size: fs * 0.8, col: 'M', al: 'c', bs: 'm' }); });
    const xe = m.X(gx + 2 * Math.PI);
    [-1, 1].forEach(v => { S.line(xe - 3, m.Y(v), xe + 3, m.Y(v), { col: 'L', lw: 1 }); S.text(xe + 6, m.Y(v), v < 0 ? '−1' : '1', { size: fs * 0.8, col: 'M', al: 'l', bs: 'm', notr: true }); });
    S.rich(xe + fs * 1.2, ay - fs * 0.9, 't', { size: fs, col: 'M', al: 'l', bs: 'm' });
  } else {
    Pat.sampleCurve(P.fig, 240).forEach(p => goal.push([X(p), Y(p)])); goal.push(goal[0]);
    for (let i = 0; i <= 360; i++) { const c = Pat.chain(P.fig, P.n, 2 * Math.PI * i / 360), p = [X(c[c.length - 1]), Y(c[c.length - 1])]; full.push(p); if (i <= td) done.push(p); }
  }
  S.poly(goal, { col: 'M', lw: 1.3, dash: true }); shl(S, 'goal', goal);
  S.poly(full, { col: ST_R, lw: 1.2, a: 0.35 }); if (done.length > 1) S.poly(done, { col: ST_R, lw: 2.6 }); shl(S, 'trace', done.length > 1 ? done : full);
  // Kreise und Zeiger (nur so weit, wie sie links Platz haben)
  const rad = wave ? Pat.waveTerms(P.fig, P.n).map(q => Math.abs(q.c)) : Pat.curveCoef(P.fig).T.slice(0, P.n).map(q => q.r);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, last = ch[0];
  for (let i = 0; i < rad.length; i++) {
    const c = ch[i], d = ch[i + 1]; if (wave && (Math.abs(c[0]) > gx - 0.05 || Math.abs(d[0]) > gx - 0.05)) break;
    const r = rad[i] * m.u; if (r > 0.6) S.circ(X(c), Y(c), r, { stroke: 'M', lw: 1, a: 0.7 });
    S.line(X(c), Y(c), X(d), Y(d), { col: ST_B, lw: i ? 1.6 : 2.2 }); last = d;
    x0 = Math.min(x0, X(c) - r); x1 = Math.max(x1, X(c) + r); y0 = Math.min(y0, Y(c) - r); y1 = Math.max(y1, Y(c) + r);
  }
  shlBox(S, 'circ', x0, y0, x1, y1);
  if (wave) { const mx = m.X(gx + tr), my = Y(tip); S.line(X(last), Y(last), mx, my, { col: ST_O, lw: 1.4, dash: true }); S.circ(mx, my, 4.5, { fill: ST_O, stroke: 'W', lw: 1.2 }); }
  S.circ(X(last), Y(last), 5.5, { fill: ST_O, stroke: 'W', lw: 1.5 }); shlC(S, 'tip', X(last), Y(last), 12);
}

// ───────────── Kurven aus Drehungen ─────────────
function patSceneSpiro(S, W, H, C) {
  const P = C.P, fs = C.fs, prog = C.t !== null && C.t !== undefined ? C.t : P.t / 100, I = Pat.spiroInfo(P), ext = Pat.spiroExt(P) * 1.06, top = fs * 2.2;
  const m = patSq({ x: fs * 0.5, y: top, w: W - fs, h: H - top - fs * 0.5 }, 0, 0, ext), X = p => m.X(p[0]), Y = p => m.Y(p[1]);
  const head = P.kind === 'liss' ? 'x=\\sin(' + P.a + 't+' + P.ph + '^\\circ),\\ y=\\sin(' + P.b + 't)' : P.kind === 'rose' ? 'r=\\cos\\left(\\tfrac{' + P.p + '}{' + P.q + '}\\theta\\right)' : 'R=' + P.R + ',\\ r=' + P.r + ',\\ d=' + Pat.fmt(P.d, 2);
  S.rich(fs * 0.8, fs * 1.2, head, { size: fs, col: 'T', al: 'l', bs: 'm' });
  const full = Pat.spiroCurve(P, 1500).map(p => [X(p), Y(p)]), part = Pat.spiroCurve(P, 1500, prog).map(p => [X(p), Y(p)]), th = I.T * prog, pen = Pat.spiroPt(P, th);
  if (P.kind === 'hypo' || P.kind === 'epi') S.circ(m.X(0), m.Y(0), P.R * m.u, { stroke: 'M', lw: 1.6 });
  if (P.kind === 'liss') S.rect(m.X(-1), m.Y(1), 2 * m.u, 2 * m.u, { stroke: 'G', lw: 1 });
  if (P.kind === 'rose') S.circ(m.X(0), m.Y(0), m.u, { stroke: 'G', lw: 1, dash: true });
  if (prog < 0.999) S.poly(full, { col: ST_B, lw: 1.2, a: 0.25 });
  if (part.length > 1) S.poly(part, { col: ST_B, lw: 2.2 });
  shl(S, 'curve', full);
  // Erzeuger
  const g = [];
  if (P.kind === 'hypo' || P.kind === 'epi') {
    const s = P.kind === 'epi' ? P.R + P.r : P.R - P.r, c = [s * Math.cos(th), s * Math.sin(th)];
    S.circ(X(c), Y(c), P.r * m.u, { stroke: ST_G, lw: 2 }); S.line(X(c), Y(c), X(pen), Y(pen), { col: ST_G, lw: 2 }); S.circ(X(c), Y(c), 3, { fill: ST_G });
    shlC(S, 'gen', X(c), Y(c), P.r * m.u + 6); g.push(c);
  } else if (P.kind === 'liss') {
    S.line(X(pen), Y(pen), X(pen), m.Y(1), { col: ST_G, lw: 1.4, dash: true }); S.line(X(pen), Y(pen), m.X(1), Y(pen), { col: ST_G, lw: 1.4, dash: true });
    S.circ(X(pen), m.Y(1), 4, { fill: ST_G }); S.circ(m.X(1), Y(pen), 4, { fill: ST_G });
    shl(S, 'gen', [[X(pen), m.Y(1)], [X(pen), Y(pen)], [m.X(1), Y(pen)]]);
  } else {
    S.line(m.X(0), m.Y(0), X(pen), Y(pen), { col: ST_G, lw: 2 }); S.circ(m.X(0), m.Y(0), 3, { fill: ST_G });
    shl(S, 'gen', [[m.X(0), m.Y(0)], [X(pen), Y(pen)]]);
  }
  S.circ(X(pen), Y(pen), 5.5, { fill: ST_O, stroke: 'W', lw: 1.5 }); shlC(S, 'pen', X(pen), Y(pen), 12);
}

// ───────────── Sonnenblume ─────────────
function patSceneSun(S, W, H, C) {
  const P = C.P, fs = C.fs, n = C.t !== null && C.t !== undefined ? Math.max(1, Math.round(C.t * P.n)) : P.n, top = fs * 2.2, dark = patDark();
  const m = patSq({ x: fs * 0.5, y: top, w: W - fs, h: H - top - fs * 0.5 }, 0, 0, Math.sqrt(P.n) + 1.2), rr = Math.max(1.3, Math.min(0.62 * m.u, 9));
  S.rich(fs * 0.8, fs * 1.2, '\\alpha=' + Pat.fmt(P.alpha, 3) + '^\\circ,\\quad ' + patT('Kerne') + ':\\ ' + n, { size: fs, col: 'T', al: 'l', bs: 'm' });
  const base = dark ? ['#f2b35a', '#c77a2a'] : ['#c9741c', '#7a4310'], rank = [];
  if (P.arms) { const A = Array.from({ length: P.arms }, (_, j) => j).sort((i, j) => ((i || P.arms) * P.alpha % 360) - ((j || P.arms) * P.alpha % 360)); A.forEach((j, r) => { rank[j] = r; }); }
  for (let k = 1; k <= n; k++) {
    const p = Pat.seed(k, P.alpha), r = P.arms ? rank[k % P.arms] : 0, col = P.arms ? (r % 2 ? (dark ? '#5fb0ff' : '#2a6fc9') : (dark ? '#f2b35a' : '#e08a1e')) : base[k % 2 ? 0 : 1];
    S.circ(m.X(p[0]), m.Y(p[1]), rr, { fill: col });
    if (n <= 40 && rr > 5) S.text(m.X(p[0]), m.Y(p[1]) - rr - fs * 0.45, String(k), { size: fs * 0.7, col: 'M', al: 'c', bs: 'm', notr: true });
  }
  const R = (Math.sqrt(n) + 0.6) * m.u;
  if (P.arms) shlC(S, 'arms', m.X(0), m.Y(0), R); else shlBox(S, 'arms', m.X(0) - R, m.Y(0) - R, m.X(0) + R, m.Y(0) + R);
  const first = []; for (let k = 1; k <= Math.min(n, 8); k++) { const p = Pat.seed(k, P.alpha); first.push([m.X(p[0]), m.Y(p[1])]); }
  shl(S, 'seeds', first);
  if (P.k <= n) {
    const p = Pat.seed(P.k, P.alpha);
    S.line(m.X(0), m.Y(0), m.X(p[0]), m.Y(p[1]), { col: ST_R, lw: 2.2 }); S.circ(m.X(p[0]), m.Y(p[1]), rr + 3, { stroke: ST_R, lw: 2.4 });
    shl(S, 'sel', [[m.X(0), m.Y(0)], [m.X(p[0]), m.Y(p[1])]]);
  }
  if (!C.exp) S.hits.push({ x: 0, y: top, w: W, h: H - top, bg: true, on: (qx, qy) => {
    let best = 0, bd = Infinity; for (let k = 1; k <= P.n; k++) { const p = Pat.seed(k, P.alpha), d = Math.hypot(m.X(p[0]) - qx, m.Y(p[1]) - qy); if (d < bd) { bd = d; best = k; } }
    if (best && bd < Math.max(14, rr * 2)) P.k = best; } });
}

// ───────────── Einmaleins auf dem Kreis ─────────────
function patSceneTimes(S, W, H, C) {
  const P = C.P, fs = C.fs, n = P.n, top = fs * 2.2, lab = n <= 36, m = patSq({ x: fs * 0.5, y: top, w: W - fs, h: H - top - fs * 0.5 }, 0, 0, lab ? 1.2 : 1.06), dark = patDark();
  const X = p => m.X(p[0]), Y = p => m.Y(p[1]);
  S.text(fs * 0.8, fs * 1.2, 'k ↦ ' + Pat.fmt(P.m, 2) + ' · k  (mod ' + n + ')', { size: fs, col: 'T', al: 'l', bs: 'm', notr: true });
  S.circ(m.X(0), m.Y(0), m.u, { stroke: 'M', lw: 1.5 }); shlC(S, 'pts', m.X(0), m.Y(0), m.u + 6);
  const a = n > 250 ? 0.45 : n > 100 ? 0.6 : 0.85;
  for (let k = 0; k < n; k++) {
    const p = Pat.circPt(k, n), q = Pat.circPt(Pat.modR(P.m * k, n), n);
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-9) S.line(X(p), Y(p), X(q), Y(q), { col: patHue(k, n * 1.15, dark), lw: n > 200 ? 0.8 : 1, a });
  }
  shlC(S, 'lines', m.X(0), m.Y(0), m.u * 0.8);
  if (n <= 120) for (let k = 0; k < n; k++) { const p = Pat.circPt(k, n); S.circ(X(p), Y(p), n <= 36 ? 3 : 2, { fill: 'T' }); if (lab) S.text(m.X(p[0] * 1.1), m.Y(p[1] * 1.1), String(k), { size: fs * 0.72, col: 'M', al: 'c', bs: 'm', notr: true }); }
  const k = Math.min(P.k, n - 1), p = Pat.circPt(k, n), q = Pat.circPt(Pat.modR(P.m * k, n), n);
  S.line(X(p), Y(p), X(q), Y(q), { col: ST_O, lw: 3 }); S.circ(X(p), Y(p), 5, { fill: ST_O, stroke: 'W', lw: 1.2 }); S.circ(X(q), Y(q), 5, { fill: ST_O, stroke: 'W', lw: 1.2 });
  shl(S, 'line', [[X(p), Y(p)], [X(q), Y(q)]]);
  if (!lab) { S.text(m.X(p[0] * 1.07), m.Y(p[1] * 1.07), String(k), { size: fs * 0.8, col: ST_O, al: 'c', bs: 'm', notr: true }); }
  if (!C.exp) S.hits.push({ x: 0, y: top, w: W, h: H - top, bg: true, on: (qx, qy) => {
    const r = Math.hypot(qx - m.X(0), qy - m.Y(0)); if (r < m.u * 0.75 || r > m.u * 1.3) return;
    const ang = Math.atan2(-(qy - m.Y(0)), qx - m.X(0)); P.k = ((Math.round(ang / (2 * Math.PI) * n) % n) + n) % n; } });
}

// ───────────── Primzahlspirale ─────────────
function patSceneUlam(S, W, H, C) {
  const P = C.P, fs = C.fs, n = P.size, h = (n - 1) / 2, top = fs * 2.2, side = Math.min(W - fs, H - top - fs * 0.5), cell = side / n, x0 = (W - side) / 2, y0 = top + (H - top - fs * 0.5 - side) / 2, dark = patDark();
  const N = P.start + n * n - 1, S0 = Pat.sieve(N), pcol = dark ? '#7db7f0' : '#1f4f99', cx = x => x0 + (x + h) * cell, cy = y => y0 + (h - y) * cell;
  S.rich(fs * 0.8, fs * 1.2, P.start + ',\\ \\ldots,\\ ' + N + ',\\ ' + patT('Primzahlen') + ':\\ ' + Pat.primeCount(P.start, N), { size: fs, col: 'T', al: 'l', bs: 'm' });
  S.rect(x0, y0, side, side, { stroke: 'G', lw: 1 });
  if (typeof document !== 'undefined' && cell < 6) {
    const sc = patDpr(), px = Math.max(1, Math.round(side * sc)), cv = document.createElement('canvas'); cv.width = px; cv.height = px; const c2 = cv.getContext('2d'), cs = px / n;
    c2.fillStyle = pcol;
    for (let y = -h; y <= h; y++) for (let x = -h; x <= h; x++) if (S0[P.start + Pat.uIndex(x, y)]) c2.fillRect(Math.floor((x + h) * cs), Math.floor((h - y) * cs), Math.max(1, Math.ceil(cs)), Math.max(1, Math.ceil(cs)));
    S.img(x0, y0, side, side, cv, { px: false });
  } else if (cell >= 6) {
    const num = cell > fs * 1.6;
    for (let y = -h; y <= h; y++) for (let x = -h; x <= h; x++) {
      const z = P.start + Pat.uIndex(x, y), pr = !!S0[z];
      if (pr) S.rect(cx(x) + 0.5, cy(y) + 0.5, cell - 1, cell - 1, { fill: pcol });
      if (num) S.text(cx(x) + cell / 2, cy(y) + cell / 2, String(z), { size: Math.min(fs * 0.8, cell * 0.36), col: pr ? 'W' : 'M', al: 'c', bs: 'm', notr: true });
    }
    if (num) { const L = []; for (let i = 0; i < n * n; i++) { const c = Pat.uCoord(i); L.push([cx(c[0]) + cell / 2, cy(c[1]) + cell / 2]); } S.poly(L, { col: 'G', lw: 1, a: 0.6 }); }
  }
  shlBox(S, 'prime', x0, y0, x0 + side, y0 + side);
  S.rect(cx(0), cy(0), cell, cell, { stroke: ST_G, lw: 2.2 }); shlC(S, 'start', cx(0) + cell / 2, cy(0) + cell / 2, Math.max(8, cell));
  const R = Pat.uRay(P.sel, P.start, n), ray = [];
  R.vals.forEach((z, j) => { const x = R.x + j * R.dx, y = R.y + j * R.dy; if (Math.abs(x) <= h && Math.abs(y) <= h) { ray.push([cx(x) + cell / 2, cy(y) + cell / 2]); if (j) S.rect(cx(x), cy(y), cell, cell, { stroke: ST_V, lw: 1.8 }); } });
  if (ray.length > 1) { S.poly(ray, { col: ST_V, lw: 1.6, a: 0.8 }); shl(S, 'ray', ray); }
  if (Math.abs(R.x) <= h && Math.abs(R.y) <= h) { S.rect(cx(R.x) - 1, cy(R.y) - 1, cell + 2, cell + 2, { stroke: ST_O, lw: 2.6 }); shlC(S, 'sel', cx(R.x) + cell / 2, cy(R.y) + cell / 2, Math.max(9, cell)); }
  if (!C.exp) S.hits.push({ x: x0, y: y0, w: side, h: side, bg: true, on: (qx, qy) => {
    const x = Math.floor((qx - x0) / cell) - h, y = h - Math.floor((qy - y0) / cell); if (Math.abs(x) <= h && Math.abs(y) <= h) P.sel = P.start + Pat.uIndex(x, y); } });
}

// ───────────── Spiel des Lebens ─────────────
function patSceneLife(S, W, H, C) {
  const P = C.P, fs = C.fs, sz = Pat.SIZES[P.size] || Pat.SIZES.m, gw = sz[0], gh = sz[1], top = fs * 2.2, cell = Math.max(2, Math.min((W - fs) / gw, (H - top - fs * 0.5) / gh)), x0 = (W - cell * gw) / 2, y0 = top, dark = patDark();
  const L = Pat.lifeCells(P, P.g), ccol = dark ? '#7db7f0' : '#1f4f99';
  S.rich(fs * 0.8, fs * 1.2, patT('Generation') + '\\ ' + P.g + ',\\ ' + patT('lebende Zellen') + ':\\ ' + L.length, { size: fs, col: 'T', al: 'l', bs: 'm' });
  S.rect(x0, y0, cell * gw, cell * gh, { stroke: 'L', lw: 1.2 }); shlBox(S, 'grid', x0, y0, x0 + cell * gw, y0 + cell * gh);
  if (cell >= 6) { for (let x = 1; x < gw; x++) S.line(x0 + x * cell, y0, x0 + x * cell, y0 + gh * cell, { col: 'G', lw: 1 }); for (let y = 1; y < gh; y++) S.line(x0, y0 + y * cell, x0 + gw * cell, y0 + y * cell, { col: 'G', lw: 1 }); }
  let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
  L.forEach(c => { S.rect(x0 + c[0] * cell + 0.5, y0 + c[1] * cell + 0.5, cell - 1, cell - 1, { fill: ccol }); bx0 = Math.min(bx0, c[0]); by0 = Math.min(by0, c[1]); bx1 = Math.max(bx1, c[0]); by1 = Math.max(by1, c[1]); });
  if (L.length) shlBox(S, 'cells', x0 + bx0 * cell - 3, y0 + by0 * cell - 3, x0 + (bx1 + 1) * cell + 3, y0 + (by1 + 1) * cell + 3);
  if (P.next) {
    const X = Pat.lifeNext(P, P.g), pb = [], pd = [];
    X.born.forEach(c => { const x = x0 + c[0] * cell, y = y0 + c[1] * cell; S.rect(x + 1.5, y + 1.5, cell - 3, cell - 3, { stroke: ST_G, lw: Math.max(1.5, cell / 7) }); pb.push([x + cell / 2, y + cell / 2]); });
    X.die.forEach(c => { const x = x0 + c[0] * cell, y = y0 + c[1] * cell, q = cell * 0.25; S.line(x + q, y + q, x + cell - q, y + cell - q, { col: ST_R, lw: Math.max(1.5, cell / 8) }); S.line(x + cell - q, y + q, x + q, y + cell - q, { col: ST_R, lw: Math.max(1.5, cell / 8) }); pd.push([x + cell / 2, y + cell / 2]); });
    const box = (id, A) => { if (!A.length) return; const xs = A.map(p => p[0]), ys = A.map(p => p[1]); shlBox(S, id, Math.min(...xs) - cell * 0.7, Math.min(...ys) - cell * 0.7, Math.max(...xs) + cell * 0.7, Math.max(...ys) + cell * 0.7); };
    box('born', pb); box('die', pd);
  }
  if (!C.exp) S.hits.push({ x: x0, y: y0, w: cell * gw, h: cell * gh, bg: true, on: (qx, qy) => {
    const x = Math.floor((qx - x0) / cell), y = Math.floor((qy - y0) / cell); if (x < 0 || y < 0 || x >= gw || y >= gh) return;
    const cur = Pat.lifeCells(P, P.g).map(c => c[0] + ',' + c[1]), key = x + ',' + y, i = cur.indexOf(key);
    if (i >= 0) cur.splice(i, 1); else cur.push(key);
    P.pat = 'own'; P.cells = cur; P.g = 0; } });
}

// Rahmen für ziehbare Punkte (kitDragPt braucht L, R, T, B): Weltrechteck [x0, y0, x1, y1]
function patBoxMap(area, box) {
  const m = patSq(area, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2, (box[3] - box[1]) / 2, (box[2] - box[0]) / 2);
  m.L = m.X(box[0]); m.R = m.X(box[2]); m.T = m.Y(box[3]); m.B = m.Y(box[1]); return m;
}
const patSubN = i => String(i + 1).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('');

// ───────────── Voronoi-Diagramm ─────────────
function patSceneVor(S, W, H, C) {
  const P = C.P, fs = C.fs, top = fs * 2.2, dark = patDark(), m = patBoxMap({ x: fs * 0.6, y: top, w: W - fs * 1.2, h: H - top - fs * 0.6 }, Pat.VBOX);
  const pts = Pat.vorPts(P), cells = Pat.vorCells(pts), N = Pat.vorNear(P), k = N[0].i, l = N[1] ? N[1].i : -1, X = p => [m.X(p[0]), m.Y(p[1])];
  S.rich(fs * 0.8, fs * 1.2, patT('Zentren') + ':\\ ' + pts.length + ',\\quad Q\\in\\text{Zelle von }Z_{' + (k + 1) + '}', { size: fs, col: 'T', al: 'l', bs: 'm' });
  S.rect(m.L, m.T, m.R - m.L, m.B - m.T, { stroke: 'L', lw: 1.2 });
  cells.forEach((c, i) => { if (c.length < 3) return; const q = c.map(X); S.poly(q, { fill: patHue(i, pts.length, dark), col: 'L', lw: 1, a: i === k ? 0.42 : 0.2, close: true }); });
  cells.forEach(c => { if (c.length >= 3) S.poly(c.map(X), { col: ST_B, lw: 2, close: true }); });
  if (cells[k] && cells[k].length >= 3) shl(S, 'cell', cells[k].map(X), true);
  if (l >= 0 && cells[k]) {   // gemeinsame Grenze der Zellen von Z_k und Z_l
    const Z = pts[k], Y = pts[l], e = cells[k].filter(p => Math.abs(Math.hypot(p[0] - Z[0], p[1] - Z[1]) - Math.hypot(p[0] - Y[0], p[1] - Y[1])) < 1e-6);
    if (e.length >= 2) { const q = e.slice(0, 2).map(X); S.line(q[0][0], q[0][1], q[1][0], q[1][1], { col: ST_R, lw: 3.4 }); shl(S, 'edge', q); }
  }
  if (P.dist) N.forEach((q, j) => { const p = X(pts[q.i]); S.line(m.X(P.qx), m.Y(P.qy), p[0], p[1], { col: j ? 'M' : ST_O, lw: j ? 1 : 2.2, dash: !!j }); });
  else { const p = X(pts[k]); S.line(m.X(P.qx), m.Y(P.qy), p[0], p[1], { col: ST_O, lw: 2.2 }); }
  pts.forEach((p, i) => {
    kitDragPt(S, m, C, 's' + i, p[0], p[1], { col: 'T', r: 5, step: 0.1 }, (x, y) => { const L = P.pts.slice(); L[i] = [kitClamp(x, 0.1, 11.9), kitClamp(y, 0.1, 7.9)]; P.pts = L; });
    S.text(m.X(p[0]) + fs * 0.55, m.Y(p[1]) - fs * 0.6, 'Z' + patSubN(i), { size: fs * 0.8, col: 'T', al: 'l', bs: 'm', notr: true });
  });
  shl(S, 'seeds', pts.slice(0, Math.min(3, pts.length)).map(X));
  kitDragPt(S, m, C, 'q', P.qx, P.qy, { col: ST_O, hl: 'q', r: 6, step: 0.1 }, (x, y) => { P.qx = kitClamp(x, 0, 12); P.qy = kitClamp(y, 0, 8); });
  S.text(m.X(P.qx) + fs * 0.6, m.Y(P.qy) + fs * 0.7, 'Q', { size: fs * 0.85, col: ST_O, al: 'l', bs: 'm', notr: true });
}

// ───────────── Billard ─────────────
function patSceneBil(S, W, H, C) {
  const P = C.P, fs = C.fs, top = fs * 2.2, T = Pat.tb(P), ext = Math.max(T.a, T.b) * 1.08, m = patBoxMap({ x: fs * 0.6, y: top, w: W - fs * 1.2, h: H - top - fs * 0.6 }, [-T.a * 1.08, -T.b * 1.08, T.a * 1.08, T.b * 1.08]);
  const X = p => [m.X(p[0]), m.Y(p[1])], R = Pat.billiard(P), F = Pat.foci(P);
  S.rich(fs * 0.8, fs * 1.2, (T.table === 'rect' ? patT('Rechteck') : T.table === 'circle' ? patT('Kreis') : patT('Ellipse')) + '\\ ' + (T.table === 'circle' ? 'r=' + Pat.fmt(T.a, 2) : 'a=' + Pat.fmt(T.a, 2) + ',\\ b=' + Pat.fmt(T.b, 2)) + ',\\quad ' + P.n + '\\ ' + patT('Stösse'), { size: fs, col: 'T', al: 'l', bs: 'm' });
  let tab;
  if (T.table === 'rect') tab = [[-T.a, -T.b], [T.a, -T.b], [T.a, T.b], [-T.a, T.b]].map(X);
  else { tab = []; for (let i = 0; i < 160; i++) { const t = 2 * Math.PI * i / 160; tab.push(X([T.a * Math.cos(t), T.b * Math.sin(t)])); } }
  S.poly(tab, { fill: 'rgba(47,163,107,0.12)', col: ST_G, lw: 4, close: true }); shl(S, 'table', tab, true);
  // Weg (bei «▶» Stück für Stück)
  const nn = R.pts.length - 1, show = C.t !== null && C.t !== undefined ? C.t * nn : nn, full = Math.floor(show), part = show - full;
  const path = R.pts.slice(0, full + 1).map(X); if (full < nn && part > 0) { const a = R.pts[full], b = R.pts[full + 1]; path.push(X([a[0] + part * (b[0] - a[0]), a[1] + part * (b[1] - a[1])])); }
  if (path.length > 1) { S.poly(path, { col: ST_B, lw: nn > 60 ? 1 : 1.6, a: 0.85 }); shl(S, 'path', path.slice(0, Math.min(path.length, 4))); }
  if (path.length > 1) { S.line(path[0][0], path[0][1], path[1][0], path[1][1], { col: ST_O, lw: 2.6 }); }
  const ball = path[path.length - 1]; if (C.t !== null && C.t !== undefined) S.circ(ball[0], ball[1], 7, { fill: 'W', stroke: 'T', lw: 2 });
  if (F && T.table === 'ellipse') F.forEach((f, i) => { const q = X(f); S.circ(q[0], q[1], 5, { fill: ST_R, stroke: 'W', lw: 1.4 }); S.text(q[0], q[1] + fs * 1.05, 'F' + patSubN(i), { size: fs * 0.85, col: ST_R, al: 'c', bs: 'm', notr: true }); shlC(S, i ? 'f2' : 'f1', q[0], q[1], 12); });
  if (T.table === 'circle') { const q = X([0, 0]); S.circ(q[0], q[1], 3, { fill: 'M' }); }
  // Start S und Richtung (Griff an der Pfeilspitze)
  const s = X([P.sx, P.sy]), L = Math.min(T.a, T.b) * 0.35, hd = [P.sx + L * Math.cos(P.dir * PAT_D2R), P.sy + L * Math.sin(P.dir * PAT_D2R)];
  kitArrow(S, m, P.sx, P.sy, hd[0], hd[1], { col: ST_O, lw: 2.4 });
  kitDragPt(S, m, C, 'dir', hd[0], hd[1], { col: ST_O, r: 5 }, (x, y) => { let a = Math.atan2(y - P.sy, x - P.sx) / PAT_D2R; if (a < 0) a += 360; P.dir = Math.round(a * 2) / 2 % 360; });
  kitDragPt(S, m, C, 's', P.sx, P.sy, { col: 'T', hl: 's', r: 6, step: 0.1 }, (x, y) => { if (Pat.inTable(T, x, y)) { P.sx = x; P.sy = y; } });
  S.text(s[0] - fs * 0.7, s[1] - fs * 0.75, 'S', { size: fs * 0.9, col: 'T', al: 'r', bs: 'm', notr: true });
}

// ───────────── Parkettierungen ─────────────
function patSceneTile(S, W, H, C) {
  const P = C.P, fs = C.fs, top = fs * 2.2, m = patBoxMap({ x: fs * 0.6, y: top, w: W - fs * 1.2, h: H - top - fs * 0.6 }, Pat.TBOX), X = p => [m.X(p[0]), m.Y(p[1])];
  const V = Pat.tileVertex(P), dark = patDark(), FILL = dark ? ['rgba(90,160,230,0.38)', 'rgba(242,170,80,0.42)'] : ['rgba(55,138,221,0.28)', 'rgba(240,138,36,0.34)'];
  S.rich(fs * 0.8, fs * 1.2, patT(Pat.NAMES[P.type]) + ':\\ ' + V.at.map(q => Pat.fmt(q.ang, 1) + '^\\circ').join('+') + '=' + Pat.fmt(V.at.reduce((s, q) => s + q.ang, 0), 1) + '^\\circ', { size: fs, col: 'T', al: 'l', bs: 'm' });
  const clip = [[m.L, m.T, m.R - m.L, m.B - m.T]];
  V.T.forEach(t => S.poly(t.pts.map(X), { fill: FILL[t.kind], col: 'L', lw: 1.3, close: true, clip }));
  S.rect(m.L, m.T, m.R - m.L, m.B - m.T, { stroke: 'L', lw: 1.2 }); shlBox(S, 'tiles', m.L, m.T, m.R, m.B);
  const base = V.T.find(t => t.base); if (base) { const q = base.pts.map(X); S.poly(q, { col: ST_V, lw: 3, close: true, clip }); shl(S, 'tile', q, true); }
  // Ecke mit Winkelbögen
  const v = X(V.v), rr = Math.min(m.u * 0.42, fs * 3.2);
  if (P.ang) V.at.forEach((q, j) => {
    const p = q.t.pts, n = p.length, a = p[(q.i + n - 1) % n], b = p[(q.i + 1) % n], a1 = Math.atan2(a[1] - V.v[1], a[0] - V.v[0]), b1 = Math.atan2(b[1] - V.v[1], b[0] - V.v[0]);
    let s0 = Math.min(a1, b1), s1 = Math.max(a1, b1); if (Math.abs((s1 - s0) / PAT_D2R - q.ang) > 0.5) { const t0 = s1; s1 = s0 + 2 * Math.PI; s0 = t0; }
    const arc = [v]; for (let k = 0; k <= 24; k++) { const t = s0 + (s1 - s0) * k / 24; arc.push([v[0] + rr * Math.cos(t), v[1] - rr * Math.sin(t)]); }
    S.poly(arc, { fill: j % 2 ? ST_G : ST_V, col: j % 2 ? ST_G : ST_V, lw: 1, a: 0.35, close: true });
    const mid = (s0 + s1) / 2; S.text(v[0] + rr * 1.55 * Math.cos(mid), v[1] - rr * 1.55 * Math.sin(mid), Pat.fmt(q.ang, 1) + '°', { size: fs * 0.75, col: 'T', al: 'c', bs: 'm', notr: true });
  });
  shlC(S, 'angles', v[0], v[1], rr * 2); S.circ(v[0], v[1], 5, { fill: ST_R, stroke: 'W', lw: 1.5 }); shlC(S, 'vertex', v[0], v[1], 11);
  // Ecken C (und D) der eigenen Kachel ziehen
  if (P.type === 'quad' || P.type === 'tria') {
    const off = [(Pat.TBOX[0] + Pat.TBOX[2]) / 2, (Pat.TBOX[1] + Pat.TBOX[3]) / 2];
    const tryPt = (k, x, y) => { const Q = Object.assign({}, P); Q[k + 'x'] = Math.round((x - off[0]) * 10) / 10; Q[k + 'y'] = Math.round((y - off[1]) * 10) / 10; const B = Pat.tileCell(Q).base; if (P.type === 'tria' ? Q.cy > 0.3 && Pat.polyArea(B) > 0.5 : Pat.simpleQuad(B)) { P[k + 'x'] = Q[k + 'x']; P[k + 'y'] = Q[k + 'y']; } };
    kitDragPt(S, m, C, 'c', P.cx + off[0], P.cy + off[1], { col: ST_V, r: 6 }, (x, y) => tryPt('c', x, y));
    if (P.type === 'quad') kitDragPt(S, m, C, 'd', P.dx + off[0], P.dy + off[1], { col: ST_V, r: 6 }, (x, y) => tryPt('d', x, y));
  }
}

// ───────────── Laufen lassen (Faktor m, Generationen) ─────────────
const PATRUN = { run: null };
function patRunToggle(E) {
  if (PATRUN.run) { patRunStop(E); return; }
  const v = E.view, P = E.P[v]; if (v !== 'times' && v !== 'life') return;
  if (v === 'times' && P.m >= 59.99) P.m = 0;
  if (v === 'life' && P.g >= 500) P.g = 0;
  PATRUN.run = { view: v, P, last: 0, acc: 0 }; kitRefreshUI(E); requestAnimationFrame(ts => patRunFrame(E, ts));
}
function patRunStop(E) { if (!PATRUN.run) return; PATRUN.run = null; if (E) { kitFix(E); kitRefreshUI(E); kitRedraw(); kitCardSoon(E); kitCommit(); } }
function patRunFrame(E, ts) {
  const R = PATRUN.run; if (!R) return;
  if (kitCur() !== E || E.view !== R.view || E.P[R.view] !== R.P) { PATRUN.run = null; if (kitCur() === E) kitRefreshUI(E); return; }
  const dt = R.last ? Math.min(0.1, (ts - R.last) / 1000) : 0, P = R.P; R.last = ts;
  if (R.view === 'times') { P.m = Math.round((P.m + 0.25 * dt) * 1e4) / 1e4; if (P.m >= 60) { P.m = 60; patRunStop(E); return; } }
  else { R.acc += dt; if (R.acc < 0.12) { requestAnimationFrame(t2 => patRunFrame(E, t2)); return; } R.acc = 0; P.g++; if (P.g >= 500) { P.g = 500; patRunStop(E); return; } }
  const k = R.view === 'times' ? 'm' : 'g', el = typeof document !== 'undefined' && document.getElementById('pat-c-' + k);
  if (el) { el.value = P[k]; const b = el.parentNode && el.parentNode.querySelector('b'); if (b) b.textContent = R.view === 'times' ? Pat.fmt(P.m, 2) : String(P.g); }
  kitRedraw(); kitCardSoon(E); requestAnimationFrame(t2 => patRunFrame(E, t2));
}

// ───────────── Kachel ─────────────
(function () {
  if (typeof kitDefine !== 'function') return;
  const SIZES = [11, 21, 41, 61, 101, 151, 201], GOLD3 = Math.round(Pat.GOLD * 1000) / 1000;
  const DEF = {
    four: { fig: 'sq', n: 4, t: 60 },
    spiro: { kind: 'hypo', R: 5, r: 3, d: 2.5, a: 3, b: 2, ph: 90, p: 4, q: 1, t: 100 },
    sun: { alpha: GOLD3, n: 400, arms: 21, k: 10 },
    times: { n: 200, m: 2, k: 30 },
    ulam: { size: 41, start: 1, sel: 41 },
    life: { pat: 'glider', size: 'm', wrap: true, seed: 1, g: 0, next: true, cells: null },
    voronoi: { n: 7, pts: Pat.VPTS.map(p => p.slice()), qx: 6.5, qy: 3.2, dist: false },
    billiard: { table: 'ellipse', a: 5, b: 3, sx: -4, sy: 0, dir: 60, n: 12 },
    tiling: { type: '488', cx: 3.5, cy: 2.5, dx: 0.5, dy: 2, ang: true }
  };
  kitDefine({
    id: 'pat', icon: '✿', title: 'Mathematische Muster', group: 'geo',
    desc: 'Fourier-Kreise, Spirograph, Lissajous-Figuren und Rosen, Sonnenblume und goldener Winkel, Einmaleins auf dem Kreis, Primzahlspirale, Spiel des Lebens, Voronoi-Diagramme, Billard und Brennpunkte, Parkettierungen: schöne Bilder aus einfachen Regeln',
    about: 'Schöne Bilder aus einfachen Regeln: drehende Kreise, rollende Räder, Kerne im goldenen Winkel, Zahlen auf dem Kreis, Primzahlen in einer Spirale, Zellen, die leben und sterben, Einzugsgebiete, Billardkugeln und Parkette.',
    tip: 'Jede Ansicht hat links Regler und Beispiele. Mit «▶» läuft das Bild von selbst; in der Primzahlspirale, im Einmaleins und im Spiel des Lebens kannst du ins Bild klicken.',
    help: ['Die Fourier-Kreise setzen Schwingungen und Figuren aus drehenden Kreisen zusammen. «Kurven aus Drehungen» zeigt Spirograph, Lissajous-Figuren und Rosen.',
      'In der Sonnenblume wählst du den Drehwinkel zwischen zwei Kernen; beim goldenen Winkel 137.5° entstehen 13, 21, 34 … Spiralen.',
      'Im Einmaleins auf dem Kreis wird k mit m·k verbunden. In der Primzahlspirale zeigt ein Klick auf ein Feld die Zahl und ihre Diagonale.',
      'Im Spiel des Lebens schaltet ein Klick eine Zelle um; das Bild wird damit zur neuen Generation 0.',
      'Im Voronoi-Diagramm, beim Billard und beim beliebigen Viereck der Parkettierung ziehst du die Punkte direkt im Bild.'],
    kw: { _: 'Muster Mathematik und Kunst schöne Bilder', four: 'Fourier Fourier-Reihe Epizyklen Kreise Sinus Schwingung Rechteckschwingung Sägezahn Gibbs Zeiger', spiro: 'Spirograph Hypozykloide Epizykloide Lissajous Rose Rosenkurve Parameterkurve ggT Oszilloskop', sun: 'Sonnenblume goldener Winkel goldener Schnitt Fibonacci Phyllotaxis Spiralen Kettenbruch', times: 'Einmaleins Kreis modulo Kardioide Nephroide Hüllkurve Restklassen', ulam: 'Primzahlspirale Ulam Primzahlen Diagonale quadratische Funktion Euler n²+n+41', life: 'Spiel des Lebens Game of Life Conway Zellautomat Gleiter Oszillator Raumschiff', voronoi: 'Voronoi Diagramm Thiessen Einzugsgebiet nächster Nachbar Mittelsenkrechte Zelle Abstand', billiard: 'Billard Ellipse Brennpunkt Reflexion Einfallswinkel Ausfallswinkel Kaustik Flüstergewölbe Nierenstein', tiling: 'Parkettierung Parkett Kachel Pflasterung Vieleck Innenwinkel Winkelsumme regelmässig halbregelmässig Escher' },
    views: [['four', 'Fourier-Kreise'], ['spiro', 'Kurven aus Drehungen'], ['sun', 'Sonnenblume und goldener Winkel'], ['times', 'Einmaleins auf dem Kreis'], ['ulam', 'Primzahlspirale'], ['life', 'Spiel des Lebens'], ['voronoi', 'Voronoi-Diagramm'], ['billiard', 'Billard und Brennpunkte'], ['tiling', 'Parkettierungen']],
    quiz: ['four', 'spiro', 'sun', 'times', 'ulam', 'life', 'voronoi', 'billiard', 'tiling'],
    descs: {
      four: ['Jeder Kreis dreht sich, und auf seinem Rand dreht sich der nächste, schneller und kleiner. Die {{Kette der Kreise|circ}} endet in der {{orangen Spitze|tip}}; ihre Höhe oder bei den Figuren ihre Bahn ergibt die {{rote Kurve|trace}}. Erhöhe die Anzahl Kreise: Die Kurve kommt der {{gestrichelten Vorlage|goal}} immer näher. Drücke «▶ Kreise drehen».',
        'Jede periodische Schwingung und jede geschlossene Kurve lässt sich aus gleichmässig drehenden Kreisen zusammensetzen (Fourier-Reihe). Grosse Kreise geben die grobe Form, kleine schnelle Kreise die Feinheiten. Auch MP3 und JPEG zerlegen Klänge und Bilder in solche Schwingungen und speichern nur die wichtigen.'],
      spiro: ['Ein {{rollendes Rad mit Stift|gen}} zeichnet die {{blaue Bahnkurve|curve}}. Ändere die Radien R und r: Die Zahl der Zacken hängt vom grössten gemeinsamen Teiler ab. Ziehe den Regler «Fortschritt» oder drücke «▶ Zeichnen» und verfolge den {{Stift (orange)|pen}}. Links wählst du auch Lissajous-Figuren und Rosen.',
        'Alle diese Kurven entstehen aus Drehungen und Schwingungen mit festen Frequenzen. Ist das Verhältnis der Frequenzen ein Bruch, schliesst sich die Kurve; Zähler und Nenner bestimmen, wie viele Zacken, Schleifen oder Blätter sie hat.'],
      sun: ['Kern Nummer 1, 2, 3, … wird jedes Mal um denselben Winkel α weitergedreht und etwas weiter aussen gesetzt ({{die ersten acht Kerne|seeds}}). Beim goldenen Winkel 137.5° füllen die Kerne die Scheibe ohne Lücken; schon 137° oder 138° ergeben Strahlen. Die {{gefärbten Spiralen|arms}} sind 21 an der Zahl, eine Fibonacci-Zahl. Klicke auf einen Kern: Die {{rote Strecke|sel}} zeigt seinen Winkel.',
        'Der goldene Winkel teilt den Vollkreis im goldenen Schnitt: 360° : 222.5° ≈ 222.5° : 137.5°. Weil sich dieses Verhältnis besonders schlecht durch Brüche annähern lässt, liegt kein Kern genau über einem früheren. Sonnenblumen, Tannenzapfen und Ananas zeigen deshalb 8, 13, 21, 34 oder 55 Spiralen.'],
      times: ['Auf dem {{Kreis mit n Punkten|pts}} tragen die Punkte die Nummern 0, 1, 2, … Jede Zahl k wird mit m·k verbunden. Beim Faktor 2 hüllen die {{bunten Linien|lines}} eine Herzkurve ein. Die {{orange Verbindungslinie|line}} gehört zu einer einzelnen Zahl k; klicke auf den Kreis, um eine andere zu wählen. Drücke «▶ Faktor wachsen lassen».',
        'Gerechnet wird modulo n: Ist m·k grösser als n, zählt man im Kreis weiter, wie bei einer Uhr. Für ganzzahlige m hüllen die Linien eine Kurve mit m − 1 Spitzen ein: Kardioide, Nephroide und weitere Epizykloiden.'],
      ulam: ['Die Zahlen laufen von {{der Mitte|start}} aus spiralförmig nach aussen; {{Primzahlen sind dunkel gefärbt|prime}}. Auffällig viele liegen auf Diagonalen. Klicke auf ein Feld: Die {{orange umrandete Zahl|sel}} und die {{Zahlen auf ihrer Diagonalen|ray}} erscheinen im Rechenweg.',
        'Stanislaw Ulam kritzelte diese Spirale 1963 während eines langweiligen Vortrags. Die Zahlen auf einer Diagonalen sind Werte einer quadratischen Funktion 4j² + bj + c. Manche dieser Funktionen liefern besonders oft Primzahlen, andere nie, zum Beispiel wenn alle Werte gerade sind.'],
      life: ['Klicke auf Zellen, um sie zu beleben oder zu löschen, und drücke «▶ Ablaufen lassen». In jeder Generation werden die {{grün umrandeten Zellen|born}} geboren, und die {{rot durchgestrichenen Zellen|die}} sterben. So wandert der {{Gleiter aus fünf Zellen|cells}} schräg über das {{ganze Spielfeld|grid}}.',
        'Das Spiel des Lebens (John Conway, 1970) ist ein Zellautomat in der Ebene. Aus drei einfachen Regeln entstehen stabile Muster, Oszillatoren, Raumschiffe und sogar Kanonen. Im Prinzip lässt sich damit jeder Computer nachbauen.'],
      voronoi: ['Jedes {{Zentrum Z|seeds}} beherrscht eine Zelle: alle Punkte, die näher bei ihm liegen als bei jedem anderen Zentrum. Die {{farbig hervorgehobene Zelle|cell}} enthält den {{orangen Punkt Q|q}}. Die {{rote Grenze|edge}} zum nächsten Nachbarn liegt auf der Mittelsenkrechten der beiden Zentren. Ziehe Q und die Zentren.',
        'Voronoi-Diagramme beantworten die Frage «Was liegt am nächsten?»: Einzugsgebiete von Schulhäusern und Feuerwehrstationen, Funkzellen von Handyantennen, Reviere von Tieren. Auch die Muster auf einer Giraffe oder in getrocknetem Schlamm sehen so aus.'],
      billiard: ['Eine Kugel startet im {{Startpunkt S|s}} und prallt am {{Rand des Tisches|table}} ab wie ein Lichtstrahl: Einfallswinkel gleich Ausfallswinkel. Startet sie im {{Brennpunkt F₁|f1}}, läuft ihr {{Weg|path}} nach dem Stoss durch den {{zweiten Brennpunkt F₂|f2}}. Ziehe S und die Pfeilspitze, und drücke «▶ Kugel rollen lassen».',
        'Für jeden Punkt einer Ellipse ist die Summe der Abstände zu den beiden Brennpunkten gleich. Daraus folgt: Die Normale halbiert den Winkel zwischen den beiden Brennstrahlen, und was aus einem Brennpunkt kommt, wird in den anderen gespiegelt. So funktionieren Flüstergewölbe und das Zertrümmern von Nierensteinen mit Stosswellen.'],
      tiling: ['Die {{violett umrandete Kachel|tile}} und ihre Kopien überdecken das {{ganze Rechteck|tiles}} ohne Lücken und ohne Überlappung. An der {{roten Ecke|vertex}} treffen sich mehrere Vielecke; ihre {{Innenwinkel an dieser Ecke|angles}} ergeben zusammen genau 360°. Wähle links ein anderes Muster; beim beliebigen Viereck ziehst du die Ecken C und D.',
        'Regelmässige Vielecke allein parkettieren die Ebene nur als Dreiecke, Quadrate oder Sechsecke. Mischt man verschiedene regelmässige Vielecke, gibt es acht weitere Muster, bei denen jede Ecke gleich aussieht. Jedes Dreieck und jedes Viereck parkettiert die Ebene, wenn man es um die Seitenmitten dreht.']
    },
    def: DEF,
    controls(v, P) {
      if (v === 'four') return [{ k: 'fig', t: 'select', l: 'Figur', o: [['sq', 'Rechteckschwingung'], ['saw', 'Sägezahnschwingung'], ['tri', 'Dreieckschwingung'], ['heart', 'Herz'], ['square', 'Quadrat'], ['star', 'Davidstern']], rebuild: true }, { k: 'n', t: 'range', l: 'Anzahl Kreise', min: 1, max: 60, step: 1, d: 0 }, { k: 't', t: 'range', l: 'Drehwinkel t', min: 0, max: 360, step: 1, d: 0, u: '°' }];
      if (v === 'spiro') {
        const rd = P.kind === 'hypo' || P.kind === 'epi', li = P.kind === 'liss', ro = P.kind === 'rose';
        return [{ k: 'kind', t: 'select', l: 'Kurve', o: [['hypo', 'Spirograph (Rad rollt innen)'], ['epi', 'Rad rollt aussen'], ['liss', 'Lissajous-Figur'], ['rose', 'Rose']] },
          { k: 'R', t: 'range', l: 'Radius R des festen Kreises', min: 1, max: 20, step: 1, d: 0, show: rd }, { k: 'r', t: 'range', l: 'Radius r des Rades', min: 1, max: 20, step: 1, d: 0, show: rd }, { k: 'd', t: 'range', l: 'Abstand d des Stifts', min: 0, max: 20, step: 0.5, d: 1, show: rd },
          { k: 'a', t: 'range', l: 'Frequenz a (waagrecht)', min: 1, max: 12, step: 1, d: 0, show: li }, { k: 'b', t: 'range', l: 'Frequenz b (senkrecht)', min: 1, max: 12, step: 1, d: 0, show: li }, { k: 'ph', t: 'range', l: 'Phasenverschiebung δ', min: 0, max: 180, step: 1, d: 0, u: '°', show: li },
          { k: 'p', t: 'range', l: 'Zähler p von k', min: 1, max: 12, step: 1, d: 0, show: ro }, { k: 'q', t: 'range', l: 'Nenner q von k', min: 1, max: 9, step: 1, d: 0, show: ro },
          { k: 't', t: 'range', l: 'Fortschritt', min: 0, max: 100, step: 1, d: 0, u: '%' }];
      }
      if (v === 'sun') return [{ k: 'alpha', t: 'num', l: 'Drehwinkel α in Grad', min: 0, max: 360 }, { k: 'n', t: 'range', l: 'Anzahl Kerne', min: 1, max: 2000, step: 1, d: 0 }, { k: 'arms', t: 'select', l: 'Spiralen färben', o: [[0, 'keine'], [3, '3'], [5, '5'], [8, '8'], [13, '13'], [21, '21'], [34, '34'], [55, '55'], [89, '89'], [144, '144']] }, { k: 'k', t: 'num', l: 'Gewählter Kern Nummer', min: 1, max: 2000 }];
      if (v === 'times') return [{ k: 'n', t: 'range', l: 'Anzahl Punkte n', min: 2, max: 500, step: 1, d: 0 }, { k: 'm', t: 'range', l: 'Faktor m', min: 0, max: 60, step: 0.01, d: 2 }, { k: 'k', t: 'num', l: 'Hervorgehobene Zahl k', min: 0, max: 499 }];
      if (v === 'ulam') return [{ k: 'size', t: 'select', l: 'Seitenlänge', o: SIZES.map(s => [s, s + ' × ' + s]) }, { k: 'start', t: 'num', l: 'Zahl in der Mitte', min: 1, max: 100000 }, { k: 'sel', t: 'num', l: 'Gewählte Zahl', min: 1, max: 140400 }];
      if (v === 'life') return [{ k: 'pat', t: 'select', l: 'Startmuster', o: [['glider', 'Gleiter'], ['blink', 'Blinker'], ['pulsar', 'Pulsar'], ['lwss', 'Raumschiff'], ['rpent', 'R-Pentomino'], ['gun', 'Gleiterkanone'], ['rand', 'Zufall'], ['own', 'eigenes Muster']] },
        { k: 'seed', t: 'range', l: 'Zufallsfolge Nr.', min: 1, max: 50, step: 1, d: 0, show: P.pat === 'rand' }, { k: 'size', t: 'select', l: 'Spielfeld', o: [['s', '30 × 20'], ['m', '48 × 32'], ['l', '80 × 50']] },
        { k: 'wrap', t: 'check', l: 'Ränder verbunden (Torus)' }, { k: 'g', t: 'range', l: 'Generation', min: 0, max: 500, step: 1, d: 0 }, { k: 'next', t: 'check', l: 'Geburten und Todesfälle markieren' }];
      if (v === 'voronoi') return [{ k: 'n', t: 'range', l: 'Anzahl Zentren', min: 2, max: 12, step: 1, d: 0 }, { k: 'qx', t: 'num', l: 'Q: x', min: 0, max: 12 }, { k: 'qy', t: 'num', l: 'Q: y', min: 0, max: 8 }, { k: 'dist', t: 'check', l: 'Abstände von Q zu allen Zentren' }];
      if (v === 'billiard') { const ci = P.table === 'circle';
        return [{ k: 'table', t: 'select', l: 'Tisch', o: [['ellipse', 'Ellipse'], ['circle', 'Kreis'], ['rect', 'Rechteck']] }, { k: 'a', t: 'range', l: ci ? 'Radius r' : P.table === 'rect' ? 'halbe Breite a' : 'Halbachse a', min: 1, max: 8, step: 0.5, d: 1 }, { k: 'b', t: 'range', l: P.table === 'rect' ? 'halbe Höhe b' : 'Halbachse b', min: 1, max: 8, step: 0.5, d: 1, show: !ci },
          { k: 'dir', t: 'range', l: 'Startrichtung', min: 0, max: 360, step: 0.5, d: 1, u: '°' }, { k: 'n', t: 'range', l: 'Anzahl Stösse', min: 1, max: 300, step: 1, d: 0 }, { k: 'sx', t: 'num', l: 'Start S: x', min: -8, max: 8 }, { k: 'sy', t: 'num', l: 'Start S: y', min: -8, max: 8 }]; }
      if (v === 'tiling') { const q = P.type === 'quad', tr = P.type === 'tria';
        return [{ k: 'type', t: 'select', l: 'Muster', o: [['tri', 'Gleichseitige Dreiecke'], ['sq', 'Quadrate'], ['hex', 'Regelmässige Sechsecke'], ['3636', 'Dreiecke und Sechsecke (3.6.3.6)'], ['488', 'Quadrate und Achtecke (4.8.8)'], ['31212', 'Dreiecke und Zwölfecke (3.12.12)'], ['quad', 'Beliebiges Viereck'], ['tria', 'Beliebiges Dreieck']] },
          { k: 'cx', t: 'num', l: 'C: x', min: -6, max: 9, show: q || tr }, { k: 'cy', t: 'num', l: 'C: y', min: -4, max: 6, show: q || tr }, { k: 'dx', t: 'num', l: 'D: x', min: -6, max: 9, show: q }, { k: 'dy', t: 'num', l: 'D: y', min: -4, max: 6, show: q }, { k: 'ang', t: 'check', l: 'Winkel an der Ecke zeigen' }]; }
      return [];
    },
    presets: {
      four: [['Ein Kreis: reine Sinusschwingung', { fig: 'sq', n: 1 }], ['Rechteckschwingung mit 4 Kreisen', { fig: 'sq', n: 4 }], ['Rechteckschwingung mit 40 Kreisen', { fig: 'sq', n: 40, t: 90 }], ['Sägezahn mit 10 Kreisen', { fig: 'saw', n: 10, t: 150 }], ['Dreieck mit 3 Kreisen', { fig: 'tri', n: 3, t: 120 }], ['Herz aus 8 Kreisen (exakt)', { fig: 'heart', n: 8, t: 300 }], ['Quadrat aus 20 Kreisen', { fig: 'square', n: 20, t: 200 }], ['Davidstern aus 40 Kreisen', { fig: 'star', n: 40, t: 330 }]],
      spiro: [['Spirograph mit 5 Zacken', { kind: 'hypo', R: 5, r: 3, d: 2.5 }], ['12 Zacken nach 7 Umläufen', { kind: 'hypo', R: 12, r: 7, d: 5 }], ['Hypozykloide mit 3 Spitzen', { kind: 'hypo', R: 3, r: 1, d: 1 }], ['Astroide mit 4 Spitzen', { kind: 'hypo', R: 4, r: 1, d: 1 }], ['Gerade Strecke (R = 2r)', { kind: 'hypo', R: 2, r: 1, d: 1 }], ['Kardioide (Rad aussen, R = r)', { kind: 'epi', R: 2, r: 2, d: 2 }], ['Lissajous 3 : 2', { kind: 'liss', a: 3, b: 2, ph: 90 }], ['Lissajous 1 : 1, Ellipse', { kind: 'liss', a: 1, b: 1, ph: 45 }], ['Rose mit 4 Blättern', { kind: 'rose', p: 2, q: 1 }], ['Rose mit 5 Blättern', { kind: 'rose', p: 5, q: 1 }], ['Rose mit k = 3/4', { kind: 'rose', p: 3, q: 4 }]],
      sun: [['Goldener Winkel 137.508°', { alpha: GOLD3 }], ['137° (etwas zu klein)', { alpha: 137, arms: 0 }], ['138° (etwas zu gross)', { alpha: 138, arms: 0 }], ['137.5°: 144 Strahlen', { alpha: 137.5, n: 1500, arms: 144 }], ['90°: 4 Strahlen', { alpha: 90, arms: 0, n: 200 }], ['144° = 2/5 des Vollkreises', { alpha: 144, arms: 5, n: 300 }], ['Goldener Winkel, 34 Spiralen', { alpha: GOLD3, n: 1200, arms: 34 }], ['Die ersten 20 Kerne', { alpha: GOLD3, n: 20, arms: 0, k: 5 }]],
      times: [['Faktor 2: Kardioide', { m: 2 }], ['Faktor 3: Nephroide', { m: 3 }], ['Faktor 4: drei Spitzen', { m: 4 }], ['Faktor 2 mit 10 Punkten', { n: 10, m: 2, k: 7 }], ['Faktor 34 bei 100 Punkten', { n: 100, m: 34, k: 3 }], ['Faktor 1.5', { m: 1.5, k: 60 }], ['Faktor 99 bei 200 Punkten', { n: 200, m: 99, k: 30 }]],
      ulam: [['Spirale 41 × 41', { size: 41 }], ['Kleine Spirale mit Zahlen', { size: 11, sel: 23 }], ['Grosse Spirale 201 × 201', { size: 201, sel: 1 }], ['Start bei 41: Eulers Diagonale', { size: 41, start: 41, sel: 41 }], ['Quadratzahlen auf der Diagonalen', { size: 21, sel: 9 }], ['Eine Diagonale ohne Primzahlen', { size: 21, sel: 4 }]],
      life: [['Gleiter', { pat: 'glider' }], ['Blinker: Periode 2', { pat: 'blink', size: 's' }], ['Pulsar: Periode 3', { pat: 'pulsar' }], ['Raumschiff', { pat: 'lwss' }], ['R-Pentomino: 5 Zellen, lange Entwicklung', { pat: 'rpent', size: 'l', wrap: false }], ['Gleiterkanone', { pat: 'gun', wrap: false, g: 120 }], ['Zufällige Zellen', { pat: 'rand' }], ['Leeres Feld zum Zeichnen', { pat: 'own', cells: [] }]],
      voronoi: [['Sieben Schulhäuser', { n: 7 }], ['Zwei Zentren: eine Mittelsenkrechte', { n: 2, pts: [[4, 3], [8, 5]], qx: 6, qy: 2 }], ['Drei Zentren: Ecke im Umkreismittelpunkt', { n: 3, pts: [[3, 2], [9, 2.5], [5, 6.5]], qx: 5.8, qy: 3.6 }], ['Gitter: Rechtecke', { n: 12, pts: [[1.5, 1.33], [4.5, 1.33], [7.5, 1.33], [10.5, 1.33], [1.5, 4], [4.5, 4], [7.5, 4], [10.5, 4], [1.5, 6.67], [4.5, 6.67], [7.5, 6.67], [10.5, 6.67]], qx: 6, qy: 3 }], ['Versetzte Reihen: Sechsecke', { n: 12, pts: [[1.5, 1], [4.5, 1], [7.5, 1], [10.5, 1], [3, 3.6], [6, 3.6], [9, 3.6], [1.5, 6.2], [4.5, 6.2], [7.5, 6.2], [10.5, 6.2], [12, 3.6]], qx: 6.2, qy: 2.4 }], ['Alle Abstände zeigen', { dist: true }]],
      billiard: [['Start im Brennpunkt F₁', { sx: -4, sy: 0, dir: 60, n: 12 }], ['Weg aussen an den Brennpunkten vorbei', { sx: 0, sy: 2.5, dir: 8, n: 80 }], ['Weg zwischen den Brennpunkten hindurch', { sx: 0, sy: 0.5, dir: 75, n: 80 }], ['Kreis: ein innerer Kreis bleibt frei', { table: 'circle', a: 4, sx: 0, sy: 1.5, dir: 20, n: 60 }], ['Rechteck: geschlossener Weg', { table: 'rect', a: 4, b: 3, sx: -4, sy: 0, dir: 36.5, n: 8 }], ['Rechteck: der Weg füllt den Tisch', { table: 'rect', a: 5, b: 3, sx: -1, sy: 0.3, dir: 37, n: 200 }]],
      tiling: [['Quadrate und Achtecke', { type: '488' }], ['Gleichseitige Dreiecke', { type: 'tri' }], ['Quadrate', { type: 'sq' }], ['Bienenwaben', { type: 'hex' }], ['Dreiecke und Sechsecke', { type: '3636' }], ['Dreiecke und Zwölfecke', { type: '31212' }], ['Beliebiges Viereck', { type: 'quad' }], ['Nicht konvexes Viereck', { type: 'quad', cx: 3.3, cy: 2.8, dx: 1.9, dy: 1.1 }], ['Beliebiges Dreieck', { type: 'tria', cx: 1, cy: 2.5 }]]
    },
    sanitize(v, P, src) {
      if (v === 'voronoi') { P.pts = Array.isArray(src.pts) ? src.pts.slice(0, 12).map(p => (Array.isArray(p) && isFinite(+p[0]) && isFinite(+p[1]) ? [kitClamp(+p[0], 0.1, 11.9), kitClamp(+p[1], 0.1, 7.9)] : null)) : null; return; }
      if (v !== 'life') return;
      P.cells = Array.isArray(src.cells) ? src.cells.slice(0, 4000).filter(s => typeof s === 'string' && /^\d{1,2},\d{1,2}$/.test(s)) : null;
    },
    fix(v, P) {
      const I = (x, a, b, d) => { const n = Math.round(Number(x)); return isFinite(n) ? kitClamp(n, a, b) : d; };
      if (v === 'four') { if (['sq', 'saw', 'tri', 'heart', 'square', 'star'].indexOf(P.fig) < 0) P.fig = 'sq'; P.n = I(P.n, 1, 60, 4); P.t = I(P.t, 0, 360, 60); return; }
      if (v === 'spiro') {
        if (['hypo', 'epi', 'liss', 'rose'].indexOf(P.kind) < 0) P.kind = 'hypo';
        P.R = I(P.R, 1, 20, 5); P.r = I(P.r, 1, 20, 3); if (P.kind === 'hypo') { if (P.R < 2) P.R = 2; if (P.r >= P.R) P.r = P.R - 1; }
        P.d = kitClamp(Math.round((Number(P.d) || 0) * 2) / 2, 0, 20); P.a = I(P.a, 1, 12, 3); P.b = I(P.b, 1, 12, 2); P.ph = I(P.ph, 0, 180, 90); P.p = I(P.p, 1, 12, 4); P.q = I(P.q, 1, 9, 1); P.t = I(P.t, 0, 100, 100); return;
      }
      if (v === 'sun') { const a = Number(P.alpha); P.alpha = isFinite(a) ? kitClamp(Math.round(a * 10000) / 10000, 0, 360) : GOLD3; P.n = I(P.n, 1, 2000, 400); if ([0, 3, 5, 8, 13, 21, 34, 55, 89, 144].indexOf(+P.arms) < 0) P.arms = 0; else P.arms = +P.arms; P.k = I(P.k, 1, P.n, 1); return; }
      if (v === 'times') { P.n = I(P.n, 2, 500, 200); const m = Number(P.m); P.m = isFinite(m) ? kitClamp(Math.round(m * 100) / 100, 0, 60) : 2; P.k = I(P.k, 0, P.n - 1, 0); return; }
      if (v === 'ulam') { if (SIZES.indexOf(+P.size) < 0) P.size = 41; else P.size = +P.size; P.start = I(P.start, 1, 100000, 1); P.sel = I(P.sel, P.start, P.start + P.size * P.size - 1, P.start); return; }
      if (v === 'voronoi') { const L = Array.isArray(P.pts) ? P.pts.slice(0, 12) : []; P.pts = Pat.VPTS.map((d, i) => (L[i] && isFinite(L[i][0]) && isFinite(L[i][1]) ? [kitClamp(Math.round(L[i][0] * 100) / 100, 0.1, 11.9), kitClamp(Math.round(L[i][1] * 100) / 100, 0.1, 7.9)] : d.slice())); P.n = I(P.n, 2, 12, 7);
        P.qx = kitClamp(Number(P.qx) || 0, 0, 12); P.qy = kitClamp(Number(P.qy) || 0, 0, 8); P.dist = !!P.dist; return; }
      if (v === 'billiard') {
        if (['ellipse', 'circle', 'rect'].indexOf(P.table) < 0) P.table = 'ellipse';
        const h = x => Math.round(x * 2) / 2; P.a = kitClamp(h(Number(P.a) || 5), 1, 8); P.b = kitClamp(h(Number(P.b) || 3), 1, 8); if (P.table === 'ellipse' && P.b > P.a) P.b = P.a;
        P.dir = ((Math.round((Number(P.dir) || 0) * 2) / 2) % 360 + 360) % 360; P.n = I(P.n, 1, 300, 12);
        P.sx = Math.round((Number(P.sx) || 0) * 100) / 100; P.sy = Math.round((Number(P.sy) || 0) * 100) / 100;
        const T = Pat.tb(P); if (!Pat.inTable(T, P.sx, P.sy)) { const k = T.table === 'rect' ? 0.95 * Math.min(T.a / Math.max(1e-9, Math.abs(P.sx)), T.b / Math.max(1e-9, Math.abs(P.sy))) : 0.95 / Math.sqrt(P.sx * P.sx / (T.a * T.a) + P.sy * P.sy / (T.b * T.b)); P.sx = Math.round(P.sx * k * 100) / 100; P.sy = Math.round(P.sy * k * 100) / 100; if (!Pat.inTable(T, P.sx, P.sy)) { P.sx = 0; P.sy = 0; } }
        return;
      }
      if (v === 'tiling') {
        if (!Pat.NAMES[P.type]) P.type = '488'; P.ang = !!P.ang;
        ['cx', 'cy', 'dx', 'dy'].forEach(k => { P[k] = Math.round((Number(P[k]) || 0) * 10) / 10; });
        const B = Pat.tileCell(Object.assign({}, P, { type: 'quad' })).base; if (P.type === 'quad' && !Pat.simpleQuad(B)) { P.dx = 0.5; P.dy = 2; if (!Pat.simpleQuad(Pat.tileCell(Object.assign({}, P, { type: 'quad' })).base)) { P.cx = 3.5; P.cy = 2.5; } }
        if (P.type === 'tria' && !(P.cy > 0.3)) P.cy = 2.5;
        return;
      }
      if (v === 'life') {
        if (['glider', 'blink', 'pulsar', 'lwss', 'rpent', 'gun', 'rand', 'own'].indexOf(P.pat) < 0) P.pat = 'glider';
        if (!Pat.SIZES[P.size]) P.size = 'm'; P.seed = I(P.seed, 1, 50, 1); P.g = I(P.g, 0, 500, 0); P.wrap = !!P.wrap; P.next = !!P.next;
        if (P.pat === 'own' && !Array.isArray(P.cells)) P.cells = []; if (P.pat !== 'own') P.cells = null;
      }
    },
    scene: { four: patSceneFour, spiro: patSceneSpiro, sun: patSceneSun, times: patSceneTimes, ulam: patSceneUlam, life: patSceneLife, voronoi: patSceneVor, billiard: patSceneBil, tiling: patSceneTile },
    anim: { four: ['▶ Kreise drehen', 6000], spiro: ['▶ Zeichnen', 7000], sun: ['▶ Kerne wachsen lassen', 6000], billiard: ['▶ Kugel rollen lassen', 8000] },
    extra(v, P, box, api) {
      if (v !== 'times' && v !== 'life') return;
      const row = api.el('div', 'settings-row'), on = PATRUN.run && PATRUN.run.view === v, b = api.btn(on ? '⏸ Anhalten' : v === 'times' ? '▶ Faktor wachsen lassen' : '▶ Ablaufen lassen', () => patRunToggle(KIT.envs.pat));
      b.style.width = '100%'; b.id = 'pat-run'; row.appendChild(b); box.appendChild(row);
      if (v === 'life') { const s = api.btn('Eine Generation weiter', () => { if (P.g < 500) { P.g++; api.changed(true); } }); s.style.width = '100%'; const r2 = api.el('div', 'settings-row'); r2.appendChild(s); box.appendChild(r2); }
    },
    tex: (v, P) => Pat.tex(v, P),
    doc: (v, P) => Pat.doc(v, P)
  });
})();
