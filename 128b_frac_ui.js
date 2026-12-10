// ═══════════════════════════════════════════════════════════════════
// 128b_frac_ui.js — Fraktale: Bilder, Ansichtssteuerung (endloses Zoomen) und Anmeldung beim Baukasten (120_kit.js)
//
// Die Figuren werden in ein eigenes Bild (Canvas) gezeichnet und als Teil «img» in die Szene gelegt; darüber kommen
// Beschriftungen, ziehbare Punkte und die Hervorhebungen der Überschrift. Gezeichnet wird nur, was im Fenster liegt, und
// nur so fein, wie die Bildpunkte es zeigen (Stufe «∞»). Mandelbrot- und Julia-Mengen werden schrittweise verfeinert.
// Ansicht: P.cx, P.cy (Mitte), P.lz (Zoomstufe, Vergrösserung 10^lz), P.k (Umbenennungen beim endlosen Zoomen, 128_frac.js).
// ═══════════════════════════════════════════════════════════════════
const FR = { cache: new Map(), job: null, inset: null, run: null };
const FR_LZGEO = 12;                                                   // Grenze für Figuren ausserhalb des Endlos-Punkts
const FR_VIEWS_NAV = ['koch', 'sierp', 'mandel', 'julia', 'tree', 'dragon', 'fern'];
const frDpr = () => Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);

// Grundbild (halbe Höhe h, halbe Breite w, Mitte) jeder Ansicht
function frHome(view, P) {
  if (view === 'tree') { const b = Frac.treeBound(P.alpha).box; return { cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, h: (b[3] - b[1]) / 2 * 1.04, w: (b[2] - b[0]) / 2 * 1.04 }; }
  if (view === 'sierp' && P.fig === 'carpet') return { cx: 0.5, cy: 0.5, h: 0.54, w: 0.54 };
  return { koch: { cx: 0, cy: 0, h: 0.62, w: 0.62 }, sierp: { cx: 0.5, cy: Frac.SQ3 / 4, h: 0.47, w: 0.54 }, mandel: { cx: -0.75, cy: 0, h: 1.3, w: 1.5 },
    julia: { cx: 0, cy: 0, h: 1.3, w: 1.75 }, dragon: { cx: 0.417, cy: -0.167, h: 0.53, w: 0.78 }, fern: { cx: 0.24, cy: 5, h: 5.2, w: 2.6 } }[view];
}
// Endlos-Punkt: fester Punkt, Verhältnis, Drehung und Radius, in dem die Figur mit ihrem verkleinerten Bild übereinstimmt
const FR_RHO = { koch: 0.28, sierp: 0.47, carpet: 0.31, dragon: 0.32, fern: 6.1 };
function frEndless(view, P) {
  if (!P || P.n !== 'inf' || (view === 'sierp' && P.mode === 'chaos')) return null;
  const E = Frac.endless(view, P); if (!E) return null;
  const rho = view === 'tree' ? Frac.treeRho(P.alpha) : FR_RHO[view === 'sierp' && P.fig === 'carpet' ? 'carpet' : view];
  return Object.assign({ rho, lr: Math.log10(1 / E.r) }, E);
}
// Geometrie des Bildes: Rahmen, Massstab u (Pixel pro Einheit), Drehung, Umrechnung Welt ↔ Bildschirm
function frGeom(view, P, W, H, fs) {
  const L = 2, T = Math.round(fs * 2.5), R = W - 2, B = H - 2, pW = Math.max(10, R - L), pH = Math.max(10, B - T), hm = frHome(view, P);
  const u = Math.min(pH / (2 * hm.h), pW / (2 * hm.w)) * Math.pow(10, P.lz || 0), E = frEndless(view, P), rot = E && P.k ? (P.k * E.th % 360) * Math.PI / 180 : 0;
  const cr = Math.cos(rot), sr = Math.sin(rot), mx = (L + R) / 2, my = (T + B) / 2, cx = P.cx, cy = P.cy;
  return { L, T, R, B, W: pW, H: pH, u, rot, cr, sr, mx, my, cx, cy,
    X: (x, y) => mx + u * (cr * (x - cx) - sr * (y - cy)), Y: (x, y) => my - u * (sr * (x - cx) + cr * (y - cy)),
    inv: (sx, sy) => { const dx = (sx - mx) / u, dy = -(sy - my) / u; return [cx + cr * dx + sr * dy, cy - sr * dx + cr * dy]; } };
}
// Umbenennen beim endlosen Zoomen: Liegt das Fenster nahe genug am festen Punkt, wird es um 1/r vergrössert zurückgerechnet (k + 1)
function frRenorm(view, P, g) {
  const E = frEndless(view, P);
  if (!E) { if (P.k) frUnwind(view, P); return; }
  const diag = Math.hypot(g.W, g.H) / 2, hm = frHome(view, P), u0 = Math.min(g.H / (2 * hm.h), g.W / (2 * hm.w));
  for (let i = 0; i < 400; i++) {
    const Rw = diag / (u0 * Math.pow(10, P.lz)), d = Math.hypot(P.cx - E.p[0], P.cy - E.p[1]) + Rw;
    if (P.k > 0 && d > E.rho) { frStep(E, P, -1); continue; }
    if (d <= E.r * E.rho && P.k < 1e6) { frStep(E, P, 1); continue; }
    break;
  }
}
function frStep(E, P, s) {
  const t = s * E.th * Math.PI / 180, c = Math.cos(-t), sn = Math.sin(-t), dx = P.cx - E.p[0], dy = P.cy - E.p[1];
  const f = s > 0 ? 1 / E.r : E.r;                                    // s = +1: Mitte mit S⁻¹ abbilden; s = −1: mit S
  P.cx = E.p[0] + f * (c * dx - sn * dy); P.cy = E.p[1] + f * (sn * dx + c * dy); P.lz -= s * E.lr; P.k += s;
}
// alle Umbenennungen rückgängig machen (z. B. wenn eine endliche Stufe gewählt wird)
function frUnwind(view, P) {
  const E = Frac.endless(view, P); if (!E || !P.k) { P.k = 0; return; }
  const F = Object.assign({ lr: Math.log10(1 / E.r) }, E); while (P.k > 0) frStep(F, P, -1);
  if (P.lz > FR_LZGEO) P.lz = FR_LZGEO;
}
const frLzMax = view => (view === 'mandel' || view === 'julia' ? Frac.LZMAX : FR_LZGEO);

// ── Farben ──
function frPalette() {
  if (FR.pal) return FR.pal;
  const S = [[0, [0, 7, 100]], [0.16, [32, 107, 203]], [0.42, [237, 255, 255]], [0.6425, [255, 170, 0]], [0.8575, [0, 2, 0]], [1, [0, 7, 100]]], N = 1024, L = new Uint32Array(N);
  for (let i = 0; i < N; i++) { const t = i / N; let j = 0; while (j < S.length - 2 && t > S[j + 1][0]) j++; const a = S[j], b = S[j + 1], f = (t - a[0]) / (b[0] - a[0]), c = a[1].map((v, k) => Math.round(v + (b[1][k] - v) * f)); L[i] = (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]; }
  return (FR.pal = L);
}
const FR_IN = (255 << 24) | (12 << 16) | (8 << 8) | 8;                  // Inneres: fast schwarz
function frColWith(L, v) { if (v < 0) return FR_IN; return L[Math.floor((Math.log(v + 1) * 0.42 + 0.15) * L.length) % L.length]; }
function frCol(v) { return frColWith(frPalette(), v); }
function frCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

// ── Mandelbrot und Julia: Bild in Blöcken von 8, 4, 2, 1 Pixeln, verteilt auf mehrere Bilder (Zeit pro Stück ≈ 25 ms) ──
function frEsc(x, y, cr, ci, maxIt) {
  let x2 = x * x, y2 = y * y, i = 0, ox = x, oy = y, lim = 8, cnt = 0;
  while (i < maxIt && x2 + y2 <= 256) {
    y = 2 * x * y + ci; x = x2 - y2 + cr; x2 = x * x; y2 = y * y; i++;
    if (x === ox && y === oy) return -1;                                // Bahn kehrt genau zurück: periodisch, gehört dazu
    if (++cnt === lim) { cnt = 0; lim *= 2; ox = x; oy = y; }
  }
  if (i >= maxIt) return -1;
  return i + 1 - Math.log(Math.log(x2 + y2) / 2) / Math.LN2;
}
// Ein Bild (Auftrag J) gehört zu einem festen Ausschnitt (cx, cy, u). Während gezoomt oder verschoben wird, bleibt es bestehen
// und wird nur verschoben und gestreckt gezeigt, solange es nicht zu stark vergrössert wäre; unterdessen rechnet es weiter.
// Erst wenn die Bewegung ruht (180 ms) oder das Bild zu grob würde, entsteht ein neues: Darunter liegt dann das letzte fertige
// Bild (FR.best), darüber Stufen mit 1/4 (1/8 beim endlosen Zoomen), 1/2 und voller Auflösung.
// Grobe Stufen werden geglättet vergrössert: unscharf, aber nie kantig.
const FR_BG = () => '#0b1026';                                          // Fläche, die noch nicht gerechnet ist
function frMJ(view, P, g) {
  const key = [view, view === 'julia' ? P.cr + ',' + P.ci : '', Math.round(g.W), Math.round(g.H)].join('|'), now = performance.now();
  let J = FR.job;
  const exact = J && J.key === key && J.cx === g.cx && J.cy === g.cy && J.u === g.u;
  if (!exact) {
    const gk = g.cx + ',' + g.cy + ',' + g.u; if (FR.gk !== gk) { FR.gk = gk; FR.tChange = now; }
    const near = J && J.key === key && Math.abs(Math.log(g.u / J.u)) < Math.log(FR.run ? 1.6 : 2.5) && Math.abs(g.cx - J.cx) * g.u < g.W * 0.35 && Math.abs(g.cy - J.cy) * g.u < g.H * 0.35;
    if (near && (FR.run || now - FR.tChange < 180)) { if (!FR.fin) FR.fin = setTimeout(() => { FR.fin = 0; kitRedraw(); }, 200); }
    else J = frMJNew(view, P, g, key);
  }
  if (J.fade) { frMJCompose(J); if (!FR.fadeRaf) FR.fadeRaf = requestAnimationFrame(() => { FR.fadeRaf = 0; kitRedraw(); }); }   // Überblenden weiterlaufen lassen
  if (!J.done && !FR.pool) frMJSoon();
  return J;
}
function frMJNew(view, P, g, key) {
  const w = Math.round(g.W), h = Math.round(g.H), out = frCanvas(w, h);
  const J = FR.job = { id: (FR.jid = (FR.jid || 0) + 1), key, w, h, out, view, cr: P.cr, ci: P.ci, cx: g.cx, cy: g.cy, u: g.u, maxIt: Frac.autoIt(P.lz), li: 0, done: false, lv: [], bgEff: Infinity };
  const B = FR.best, c2 = out.getContext('2d');
  c2.fillStyle = FR_BG(); c2.fillRect(0, 0, w, h);
  if (B && B.view === view && (view !== 'julia' || (B.cr === P.cr && B.ci === P.ci))) {   // letztes fertiges Bild in den neuen Ausschnitt legen
    const k = g.u / B.u, dw = B.w * k, dh = B.h * k, dx = w / 2 + (B.cx - g.cx) * g.u - dw / 2, dy = h / 2 - (B.cy - g.cy) * g.u - dh / 2;
    if (dw < 4e4 && dh < 4e4 && dw > 2 && dh > 2) { c2.imageSmoothingEnabled = true; c2.drawImage(B.cv, dx, dy, dw, dh); J.bgEff = B.b * k; J.bgCover = dx <= 0.5 && dy <= 0.5 && dx + dw >= w - 0.5 && dy + dh >= h - 0.5; }
  }
  const bg = isFinite(J.bgEff), fine = [1];                             // letzte Stufe: ein Rechenpunkt pro Bildpunkt (tr88: ohne Retina-Stufe, die Nutzer fand sie unnötig)
  (FR.run ? (bg ? [4, 2] : [8, 4, 2]) : bg ? [2] : [4, 2]).concat(fine).forEach(b => { const lw = Math.ceil(w / b), lh = Math.ceil(h / b), cv = frCanvas(lw, lh), img = cv.getContext('2d').createImageData(lw, lh); J.lv.push({ b, w: lw, h: lh, cv, img, buf: new Uint32Array(img.data.buffer), row: 0, done: false }); });
  J.base = frCanvas(w, h); J.base.getContext('2d').drawImage(out, 0, 0);
  if (!bg) frMJWork(J, view, P, g, 1e9, true);                          // ohne Vorlage: erste grobe Stufe sofort
  if (!J.done && frPool()) frPoolQueue(J);                              // der Rest auf den Worker-Kernen
  return J;
}
// Bild des Auftrags zusammensetzen. Wird eine feinere Stufe fertig, blendet sie in FR_FADE ms über die bisherige (tr89):
// kein harter Sprung beim Nachschärfen. Halb fertige Stufen werden nur gezeigt, solange es noch gar kein Bild gibt.
const FR_FADE = (() => { try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220; } catch (e) { return 220; } })();   // «Bewegung reduzieren» im System: ohne Überblenden
function frMJCompose(J) {
  const c2 = J.out.getContext('2d'), now = performance.now(); c2.imageSmoothingEnabled = true;
  let k = -1; J.lv.forEach((L, i) => { if (L.done) k = i; });
  const useBase = k < 0 || (J.bgCover && J.bgEff < J.lv[k].b * 0.9), cur = useBase ? -1 : k;
  if (FR_FADE && J.shown !== undefined && J.shown !== cur) {                        // neue Stufe: bisheriges Bild festhalten und ausblenden
    if (!J.snap) J.snap = frCanvas(J.w, J.h);
    const s2 = J.snap.getContext('2d'); s2.globalAlpha = 1; s2.drawImage(J.out, 0, 0); J.fade = now;
  }
  J.shown = cur;
  c2.globalAlpha = 1;
  if (useBase) c2.drawImage(J.base, 0, 0); else c2.drawImage(J.lv[k].cv, 0, 0, J.lv[k].w * J.lv[k].b, J.lv[k].h * J.lv[k].b);
  const L = J.lv[J.li];
  if (k < 0 && !isFinite(J.bgEff) && L && !L.done && L.row > 0) { const r = Math.min(L.h, L.row); c2.drawImage(L.cv, 0, 0, L.w, r, 0, 0, L.w * L.b, r * L.b); }
  if (J.fade) { const a = 1 - (now - J.fade) / FR_FADE; if (a > 0) { c2.globalAlpha = a; c2.drawImage(J.snap, 0, 0); c2.globalAlpha = 1; } else J.fade = 0; }
}
function frMJWork(J, view, P, g, ms, first) {
  const t0 = performance.now(), jul = view === 'julia', s = 1 / J.u, x0 = J.cx - (J.w / 2) * s, y0 = J.cy + (J.h / 2) * s;
  while (!J.done) {
    const L = J.lv[J.li], b = L.b, y = L.row, im = y0 - (y + 0.5) * b * s, o = y * L.w;
    for (let px = 0; px < L.w; px++) {
      const re = x0 + (px + 0.5) * b * s;                               // genau wie in den Workern
      L.buf[o + px] = frCol(jul ? frEsc(re, im, P.cr, P.ci, J.maxIt) : (Frac.inMainBulbs(re, im) ? -1 : frEsc(0, 0, re, im, J.maxIt)));
    }
    L.row++;
    const fin = L.row >= L.h;
    if (fin || performance.now() - t0 > ms) L.cv.getContext('2d').putImageData(L.img, 0, 0);
    if (fin) {
      L.done = true; FR.best = { job: J.id, view, cr: J.cr, ci: J.ci, cx: J.cx, cy: J.cy, u: J.u, w: J.w, h: J.h, cv: L.cv, b: L.b };
      if (J.li === J.lv.length - 1) J.done = true; else J.li++;
      if (first) break;
    }
    if (performance.now() - t0 > ms) break;
  }
  frMJCompose(J);
}
// ── Rechnen auf mehreren Prozessorkernen (tr90): Web Worker aus einem Blob (geht online und bei lokal geöffneter Datei).
// Die Worker bekommen den Quelltext von frEsc, frColWith und dem Hauptkörper-Test, damit sie genau gleich rechnen und färben.
// Jede Stufe eines Auftrags wird in Zeilenpakete geteilt; ein freier Worker holt das nächste Paket. Ergebnisse alter Aufträge
// werden verworfen. Fehlen Worker oder geht etwas schief, rechnet das Programm wie bisher im Hauptprogramm (frMJWork).
function frPool() {
  if (FR.pool !== undefined) return FR.pool;
  FR.pool = null;
  try {
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return null;
    const src = 'const FR_IN = ' + FR_IN + ';\n' + frEsc.toString() + '\n' + frColWith.toString() + '\nconst bulbs = ' + Frac.inMainBulbs.toString() + ';\nlet PAL = null;\n' +
      'onmessage = e => { const d = e.data; if (d.pal) { PAL = d.pal; return; }\n' +
      '  const out = new Uint32Array(d.lw * d.rows), s = d.s, b = d.b;\n' +
      '  for (let r = 0; r < d.rows; r++) { const im = d.y0 - (d.y0r + r + 0.5) * b * s, o = r * d.lw;\n' +
      '    for (let px = 0; px < d.lw; px++) { const re = d.x0 + (px + 0.5) * b * s; out[o + px] = frColWith(PAL, d.jul ? frEsc(re, im, d.cr, d.ci, d.maxIt) : (bulbs(re, im) ? -1 : frEsc(0, 0, re, im, d.maxIt))); } }\n' +
      '  postMessage({ job: d.job, li: d.li, y0r: d.y0r, rows: d.rows, buf: out.buffer }, [out.buffer]); };';
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), hc = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 4;
    const n = Math.max(2, Math.min(8, hc - 1)), W = [];
    for (let i = 0; i < n; i++) {
      const w = new Worker(url); w.busy = false;
      w.onmessage = e => { w.busy = false; frPoolResult(e.data); frPoolPump(); };
      w.onerror = () => { frPoolFail(); };
      w.postMessage({ pal: frPalette() }); W.push(w);
    }
    FR.pool = { W, q: [] };
  } catch (e) { FR.pool = null; }
  return FR.pool;
}
function frPoolFail() {                                                // Worker gehen nicht: zurück zum Rechnen im Hauptprogramm
  const P0 = FR.pool; FR.pool = null; if (P0) P0.W.forEach(w => { try { w.terminate(); } catch (e) {} });
  const J = FR.job; if (J && !J.done) { J.lv.forEach(L => { if (!L.done) { L.row = 0; L.got = 0; } }); frMJSoon(); }
}
function frPoolQueue(J) {
  const P0 = FR.pool; if (!P0) return;
  P0.q = []; const n = P0.W.length;
  J.lv.forEach((L, li) => { if (L.done || L.queued) return; L.queued = true; L.got = 0; const step = Math.max(4, Math.ceil(L.h / (n * 3))); for (let y = 0; y < L.h; y += step) P0.q.push({ li, y0r: y, rows: Math.min(step, L.h - y) }); });
  P0.job = J; frPoolPump();
}
function frPoolPump() {
  const P0 = FR.pool, J = FR.job; if (!P0 || !J || P0.job !== J) return;
  const s = 1 / J.u, x0 = J.cx - (J.w / 2) * s, y0 = J.cy + (J.h / 2) * s;
  P0.W.forEach(w => {
    if (w.busy || !P0.q.length) return;
    const t = P0.q.shift(), L = J.lv[t.li]; w.busy = true;
    w.postMessage({ job: J.id, li: t.li, y0r: t.y0r, rows: t.rows, lw: L.w, b: L.b, s, x0, y0, cr: J.cr, ci: J.ci, jul: J.view === 'julia', maxIt: J.maxIt });
  });
}
function frPoolResult(d) {
  const J = FR.job; if (!J || J.id !== d.job) return;                    // Ergebnis eines alten Auftrags
  const L = J.lv[d.li]; if (!L || L.done) return;
  L.buf.set(new Uint32Array(d.buf), d.y0r * L.w); L.got += d.rows;
  if (L.got < L.h) return;
  L.cv.getContext('2d').putImageData(L.img, 0, 0); L.done = true;
  if (!FR.best || FR.best.job !== J.id || L.b <= FR.best.b) FR.best = { job: J.id, view: J.view, cr: J.cr, ci: J.ci, cx: J.cx, cy: J.cy, u: J.u, w: J.w, h: J.h, cv: L.cv, b: L.b };
  while (J.li < J.lv.length && J.lv[J.li].done) J.li++;
  J.done = J.li >= J.lv.length;
  frMJCompose(J); kitRedraw();
}

function frMJSoon() {
  if (FR.tick) return;
  FR.tick = setTimeout(() => {
    FR.tick = 0; const E = KIT.envs.frac, J = FR.job; if (!E || !J || J.done || kitCur() !== E || !E.S || !E.S.fr) return;
    const v = E.view, P = E.P[v], f = E.S.fr; if (J.view !== v) return;
    frMJWork(J, v, P, frGeom(v, P, f.W, f.H, f.fs), 24, false); kitRedraw();
  }, FR.run ? 8 : 16);
}

// ── Geometrische Figuren: Zeichnen in ein eigenes Bild ──
function frClipPoly(pts, x0, y0, x1, y1) {                           // Sutherland-Hodgman an einem Rechteck
  const edge = (P, inside, cut) => { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = inside(a), ib = inside(b); if (ia) out.push(a); if (ia !== ib) out.push(cut(a, b)); } return out; };
  const lx = (a, b, x) => [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])], ly = (a, b, y) => [a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y];
  let P = pts;
  P = edge(P, p => p[0] >= x0, (a, b) => lx(a, b, x0)); if (!P.length) return P;
  P = edge(P, p => p[0] <= x1, (a, b) => lx(a, b, x1)); if (!P.length) return P;
  P = edge(P, p => p[1] >= y0, (a, b) => ly(a, b, y0)); if (!P.length) return P;
  return edge(P, p => p[1] <= y1, (a, b) => ly(a, b, y1));
}
function frDrawGeo(view, P, g, dark, ctx2) {
  const sc = frDpr(), w = g.W, h = g.H, M = 40, X = (x, y) => (g.X(x, y) - g.L) * sc, Y = (x, y) => (g.Y(x, y) - g.T) * sc, u = g.u * sc;
  const vis = (x, y, r) => { const sx = X(x, y), sy = Y(x, y), rr = r * u; return sx + rr > -M && sx - rr < w * sc + M && sy + rr > -M && sy - rr < h * sc + M; };
  const inf = P.n === 'inf', N = inf ? 60 : +P.n, c = ctx2, stat = { n: 0 };
  let nb = 0; const flush = () => { if (nb) { c.fill(); c.beginPath(); nb = 0; } }, more = () => { if (++nb >= 120) flush(); };   // ein Pfad mit sehr vielen Teilen ist langsam: in Stücken füllen
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (view === 'koch') {
    const pts = [];
    const seg = (a, b, d) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (d >= N || L * u < (inf ? 2 : 0.5) || !vis(m[0], m[1], 0.51 * L)) { pts.push([X(b[0], b[1]), Y(b[0], b[1])]); stat.n++; return; }
      const s = Frac.kochSplit(a, b); seg(a, s[0], d + 1); seg(s[0], s[1], d + 1); seg(s[1], s[2], d + 1); seg(s[2], b, d + 1);
    };
    const K = Frac.KOCH0; pts.push([X(K[0][0], K[0][1]), Y(K[0][0], K[0][1])]);
    for (let i = 0; i < 3; i++) seg(K[i], K[(i + 1) % 3], 0);
    const cp = frClipPoly(pts, -M, -M, w * sc + M, h * sc + M);
    if (cp.length > 2) { c.beginPath(); cp.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = dark ? 'rgba(55,138,221,0.30)' : 'rgba(55,138,221,0.16)'; c.fill(); }
    c.beginPath(); let pen = false; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], vin = Math.max(a[0], b[0]) > -M && Math.min(a[0], b[0]) < w * sc + M && Math.max(a[1], b[1]) > -M && Math.min(a[1], b[1]) < h * sc + M; if (!vin) { pen = false; continue; } if (!pen) c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); pen = true; }
    c.strokeStyle = dark ? '#7db7f0' : '#1f63b0'; c.lineWidth = 1.6 * sc; c.stroke();
  } else if (view === 'sierp' && P.mode !== 'chaos' && P.fig !== 'carpet') {
    c.beginPath();
    const tri = (a, b, q, d) => {
      const s = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0] + q[0]) / 3, (a[1] + b[1] + q[1]) / 3];
      if (!vis(m[0], m[1], 0.58 * s)) return;
      if (d >= N || s * u < 2) { c.moveTo(X(a[0], a[1]), Y(a[0], a[1])); c.lineTo(X(b[0], b[1]), Y(b[0], b[1])); c.lineTo(X(q[0], q[1]), Y(q[0], q[1])); c.closePath(); stat.n++; more(); return; }
      const ab = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], bq = [(b[0] + q[0]) / 2, (b[1] + q[1]) / 2], qa = [(q[0] + a[0]) / 2, (q[1] + a[1]) / 2];
      tri(a, ab, qa, d + 1); tri(ab, b, bq, d + 1); tri(qa, bq, q, d + 1);
    };
    c.fillStyle = dark ? '#5aa2e6' : '#2a6fbf';
    const S0 = Frac.SIERP0; tri(S0[0], S0[1], S0[2], 0); flush();
  } else if (view === 'sierp' && P.mode !== 'chaos') {
    c.beginPath();
    const sq = (x, y, s, d) => {
      if (!vis(x + s / 2, y + s / 2, s * 0.71)) return;
      if (d >= N || s * u < 2.5) { const p = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]].map(q => [X(q[0], q[1]), Y(q[0], q[1])]); c.moveTo(p[0][0], p[0][1]); p.slice(1).forEach(q => c.lineTo(q[0], q[1])); c.closePath(); stat.n++; more(); return; }
      const t = s / 3; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) sq(x + i * t, y + j * t, t, d + 1);
    };
    c.fillStyle = dark ? '#a888e0' : '#6d44b8'; sq(0, 0, 1, 0); flush();
  } else if (view === 'sierp') {
    const n = Math.max(1, Math.round(P.np)), C = Frac.chaos(P.fig, n, P.seed, [P.px, P.py]), r = Math.max(0.6, Math.min(2.2, 2.2 - Math.log10(n) * 0.35)) * sc;
    c.fillStyle = dark ? '#7db7f0' : '#1f63b0';
    for (let i = 0; i < n; i++) { const x = X(C.pts[2 * i], C.pts[2 * i + 1]), y = Y(C.pts[2 * i], C.pts[2 * i + 1]); if (x > -2 && x < w * sc + 2 && y > -2 && y < h * sc + 2) c.fillRect(x - r / 2, y - r / 2, r, r); }
    stat.n = n;
  } else if (view === 'tree') {
    const T = Frac.treeMaps(P.alpha), B = Frac.treeBound(P.alpha), groups = [];
    const rec = (M, d) => {
      const s = Math.hypot(M.a[0], M.a[1]), bc = Frac.capp(M, B.c);
      if (!vis(bc[0], bc[1], s * B.r)) return;
      const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(z => Frac.capp(M, z)), gi = (d + (P.k || 0)) % 24;
      (groups[gi] || (groups[gi] = [])).push(q.map(p => [X(p[0], p[1]), Y(p[0], p[1])])); stat.n++;
      if (d >= N || s * u < (inf ? 1.6 : 0.3) || stat.n > 400000) return;
      rec(Frac.ccomp(M, T.L), d + 1); rec(Frac.ccomp(M, T.R), d + 1);
    };
    rec({ a: [1, 0], b: [0, 0] }, 0);
    groups.forEach((L, gi) => { if (!L) return; const t = Math.min(1, (gi % 24) / 11), r0 = [140, 90, 50], r1 = dark ? [110, 210, 120] : [46, 150, 70], col = r0.map((v, i) => Math.round(v + (r1[i] - v) * t));
      c.fillStyle = 'rgb(' + col.join(',') + ')'; c.strokeStyle = dark ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.55)'; c.lineWidth = 0.7 * sc;
      for (let i0 = 0; i0 < L.length; i0 += 120) { c.beginPath(); L.slice(i0, i0 + 120).forEach(p => { c.moveTo(p[0][0], p[0][1]); c.lineTo(p[1][0], p[1][1]); c.lineTo(p[2][0], p[2][1]); c.lineTo(p[3][0], p[3][1]); c.closePath(); }); c.fill(); if (L.length < 3000) c.stroke(); } });
  } else if (view === 'dragon') {
    c.beginPath(); let last = null;
    const seg = (a, b, left, d) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), sg = left ? 1 : -1, cx = a[0] + 0.4167 * dx - sg * 0.1667 * dy, cy = a[1] + 0.4167 * dy + sg * 0.1667 * dx;
      if (!vis(cx, cy, 0.92 * L)) { last = null; return; }
      if (d >= N || L * u < 3) { const ax = X(a[0], a[1]), ay = Y(a[0], a[1]); if (!last || Math.abs(last[0] - ax) > 0.01 || Math.abs(last[1] - ay) > 0.01) c.moveTo(ax, ay); last = [X(b[0], b[1]), Y(b[0], b[1])]; c.lineTo(last[0], last[1]); stat.n++; if (++nb >= 600) { c.stroke(); c.beginPath(); c.moveTo(last[0], last[1]); nb = 0; } return; }
      const m = Frac.dragonMid(a, b, left); seg(a, m, false, d + 1); seg(m, b, true, d + 1);
    };
    c.strokeStyle = dark ? '#f07a92' : '#c2304f'; c.lineWidth = (inf || N > 9 ? 1.3 : 2) * sc;
    seg([0, 0], [1, 0], false, 0); c.stroke();
  } else if (view === 'fern') {
    const W2 = Math.round(w * sc), H2 = Math.round(h * sc), img = c.createImageData(W2, H2), buf = new Uint32Array(img.data.buffer), col = dark ? ((255 << 24) | (110 << 16) | (215 << 8) | 95) : ((255 << 24) | (40 << 16) | (130 << 8) | 34);
    const R0 = 5.6, F = Frac.FERN;
    const rec = (A, t, d) => {
      const nr = Math.hypot(A[0], A[1], A[2], A[3]) * R0, cx = A[0] * 0.24 + A[1] * 5 + t[0], cy = A[2] * 0.24 + A[3] * 5 + t[1];
      if (!vis(cx, cy, nr)) return;
      if (nr * u < 1.2 || d > 90 || stat.n > 2e6) { const x = Math.round(X(cx, cy)), y = Math.round(Y(cx, cy)); if (x >= 0 && x < W2 && y >= 0 && y < H2) buf[y * W2 + x] = col; stat.n++; return; }
      for (let j = 0; j < 4; j++) { const m = F[j]; rec([A[0] * m.a + A[1] * m.c, A[0] * m.b + A[1] * m.d, A[2] * m.a + A[3] * m.c, A[2] * m.b + A[3] * m.d], [A[0] * m.e + A[1] * m.f + t[0], A[2] * m.e + A[3] * m.f + t[1]], d + 1); }
    };
    rec([1, 0, 0, 1], [0, 0], 0);
    c.putImageData(img, 0, 0);
  }
  return stat;
}
function frGeoImage(view, P, g, dark) {
  const sc = frDpr(), key = [view, JSON.stringify(P), Math.round(g.W), Math.round(g.H), dark ? 1 : 0, sc].join('|');
  if (FR.cache.has(key)) return FR.cache.get(key);
  const cv = frCanvas(g.W * sc, g.H * sc), stat = frDrawGeo(view, P, g, dark, cv.getContext('2d'));
  const o = { cv, stat }; if (FR.cache.size > 6) FR.cache.clear(); FR.cache.set(key, o); return o;
}

// ── Kleines Übersichtsbild der Mandelbrot-Menge (Julia-Ansicht: c wählen) ──
function frInset(w, h) {
  const key = w + 'x' + h; if (FR.inset && FR.inset.key === key) return FR.inset;
  const cv = frCanvas(w, h), c2 = cv.getContext('2d'), img = c2.createImageData(w, h), buf = new Uint32Array(img.data.buffer), x0 = -2.25, x1 = 0.75, ym = (x1 - x0) * h / w / 2, s = (x1 - x0) / w;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const re = x0 + (x + 0.5) * s, im = ym - (y + 0.5) * s; buf[y * w + x] = frCol(Frac.inMainBulbs(re, im) ? -1 : frEsc(0, 0, re, im, 120)); }
  c2.putImageData(img, 0, 0);
  return (FR.inset = { key, cv, x0, x1, y0: -ym, y1: ym });
}

// ── Szenen ──
const frT = s => '\\text{' + s + '}';
function frStatus(S, g, C, view, P) {
  const fs = C.fs, L = Frac.magLog(view, P), E = frEndless(view, P), lim = frLzMax(view);
  let s = '\\text{Vergrösserung: }' + Frac.magTex(Math.max(0, L)) + (L < -0.01 ? '\\ (' + frT('kleiner') + ')' : '');
  if ((view === 'mandel' || view === 'julia') && P.lz >= lim - 0.35) s += '\\quad\\col{r}{' + frT('Grenze der Rechengenauigkeit') + '}';
  else if (!E && P.lz >= FR_LZGEO - 0.35 && view !== 'mandel' && view !== 'julia') s += '\\quad\\col{r}{' + frT('Endlos nur mit «▶ Endlos zoomen»') + '}';
  const y = g.B - fs * 0.95;
  S.rect(g.L + fs * 0.4, y - fs * 0.75, Math.min(g.W - fs, fs * (/col\{r\}/.test(s) ? 27 : 13)), fs * 1.5, { fill: 'W', a: 0.78, r: 5 });
  S.rich(g.L + fs * 0.8, y, s, { size: fs * 0.9, col: 'T', al: 'l', bs: 'm' });
  shlBox(S, 'mag', g.L + fs * 0.4, y - fs * 0.75, g.L + fs * 14, y + fs * 0.75);
}
function frHead(S, g, C, tex, hl) {
  const fs = C.fs; S.rich(g.L + fs * 0.4, fs * 1.2, tex, { size: fs * 1.02, col: 'T', al: 'l', bs: 'm' });
  if (hl) shlBox(S, hl, g.L, fs * 0.2, g.L + Math.min(g.W, fs * 26), fs * 2.2);
}
function frMarkStar(S, g, C, view, P) {
  const E = Frac.endless(view, P); if (!E) return;
  const x = g.X(E.p[0], E.p[1]), y = g.Y(E.p[0], E.p[1]);
  if (x > g.L - 30 && x < g.R + 30 && y > g.T - 30 && y < g.B + 30) shlC(S, 'pstar', x, y, 18);
  if (!C.exp && (P.lz || 0) < 0.6 && !P.k && x > g.L && x < g.R && y > g.T && y < g.B) S.circ(x, y, 6, { fill: ST_O, stroke: 'W', lw: 1.5 });
}
function frBase(S, W, H, C) {
  const view = C.view, P = C.P, fs = C.fs, g = frGeom(view, P, W, H, fs), dark = typeof algPal === 'function' && algPal().dark;
  S.fr = { W, H, fs };
  S.maps.main = { L: g.L, R: g.R, T: g.T, B: g.B, X: x => g.X(x, 0), Y: y => g.Y(0, y), IX: sx => g.inv(sx, g.my)[0], IY: sy => g.inv(g.mx, sy)[1], win: null, fr: g };
  return { g, dark, fs, P, view };
}
function frSceneGeo(S, W, H, C) {
  const b = frBase(S, W, H, C), g = b.g, P = b.P, view = b.view, fs = b.fs;
  if (typeof document !== 'undefined') { const im = frGeoImage(view, P, g, b.dark); S.img(g.L, g.T, g.W, g.H, im.cv); }
  shlBox(S, 'fig', g.L + g.W * 0.15, g.T + g.H * 0.1, g.R - g.W * 0.15, g.B - g.H * 0.1);
  const n = P.n === 'inf' ? null : +P.n, st = P.n === 'inf' ? '\\infty' : String(n);
  let head = '';
  if (view === 'koch') { const K = n === null ? null : Frac.kochStats(n); head = frT('Stufe') + '\\ ' + st + (K ? ':\\ \\ N=' + K.N + ',\\ \\ U' + (n <= 1 ? '=' : '\\approx ') + Frac.fmt(K.U, 3) + ',\\ \\ A\\approx ' + Frac.fmt(K.A, 4) : ':\\ \\ U=\\infty,\\ \\ A=\\frac{8}{5}A_0\\approx ' + Frac.fmt(8 / 5 * Frac.SQ3 / 4, 4)); }
  else if (view === 'sierp' && P.mode === 'chaos') head = frT('Chaos-Spiel: ' + Math.round(P.np) + ' Punkte');
  else if (view === 'sierp' && P.fig === 'carpet') { const K = n === null ? null : Frac.carpetStats(n); head = frT('Stufe') + '\\ ' + st + (K ? ':\\ \\ N=8^{' + n + '}=' + K.N + ',\\ \\ A' + (n <= 1 ? '=' : '\\approx ') + Frac.fmt(K.A, 4) : ':\\ \\ A=0,\\ \\ D=\\frac{\\log 8}{\\log 3}\\approx 1.893'); }
  else if (view === 'sierp') { const K = n === null ? null : Frac.sierpStats(n); head = frT('Stufe') + '\\ ' + st + (K ? ':\\ \\ N=3^{' + n + '}=' + K.N + ',\\ \\ A\\approx ' + Frac.fmt(K.A, 4) : ':\\ \\ A=0,\\ \\ D=\\frac{\\log 3}{\\log 2}\\approx 1.585'); }
  else if (view === 'tree') head = '\\alpha=' + Frac.fmt(P.alpha, 1) + '^\\circ,\\ \\ ' + frT('Stufe') + '\\ ' + st + (n !== null ? ':\\ \\ ' + (Math.pow(2, n + 1) - 1) + '\\ ' + frT('Quadrate') : '');
  else if (view === 'dragon') head = frT('Stufe') + '\\ ' + st + (n !== null ? ':\\ \\ N=2^{' + n + '}=' + Math.pow(2, n) + ',\\ \\ L' + (n % 2 ? '\\approx ' : '=') + Frac.fmt(Math.pow(Math.SQRT2, n), 3) : ':\\ \\ D=2');
  else if (view === 'fern') head = frT('Barnsley-Farn') + ':\\ ' + frT('vier affine Abbildungen');
  frHead(S, g, C, '\\col{b}{' + head + '}', 'info');
  // Chaos-Spiel: Startpunkt ziehbar, die ersten Schritte als Linien
  if (view === 'sierp' && P.mode === 'chaos') {
    const Cg = Frac.chaos(P.fig, Math.min(4, Math.round(P.np)), P.seed, [P.px, P.py]); let a = [P.px, P.py];
    for (let i = 0; i < Math.min(4, Math.round(P.np)); i++) { const q = [Cg.pts[2 * i], Cg.pts[2 * i + 1]], v = Cg.V[Cg.pick[i]]; S.line(g.X(a[0], a[1]), g.Y(a[0], a[1]), g.X(v[0], v[1]), g.Y(v[0], v[1]), { col: ST_O, lw: 1, dash: true, a: 0.7 }); S.circ(g.X(q[0], q[1]), g.Y(q[0], q[1]), 3.5, { fill: ST_O, stroke: 'W', lw: 1 }); a = q; }
    const st0 = { L: g.L, R: g.R, T: g.T, B: g.B, X: x => g.X(x, 0), Y: y => g.Y(0, y), IX: sx => g.inv(sx, g.my)[0], IY: sy => g.inv(g.mx, sy)[1] };
    kitDragPt(S, st0, C, 'start', P.px, P.py, { col: ST_O, hl: 'start', r: 6.5 }, (x, y) => { P.px = kitClamp(x, -0.5, 1.5); P.py = kitClamp(y, -0.5, 1.5); });
    (Cg.V).forEach(v => { const x = g.X(v[0], v[1]), y = g.Y(v[0], v[1]); if (x > g.L && x < g.R && y > g.T && y < g.B) { S.circ(x, y, 4.5, { fill: 'T', stroke: 'W', lw: 1 }); shlC(S, 'corner', x, y, 11); } });
  }
  if (view === 'fern') {
    const m = Frac.FERN[P.map], q = Frac.affApply(m, P.px, P.py), mp = S.maps.main;
    if (Math.abs(g.rot) < 1e-9) {
      S.line(g.X(P.px, P.py), g.Y(P.px, P.py), g.X(q[0], q[1]), g.Y(q[0], q[1]), { col: ST_O, lw: 1.6, dash: true });
      const x = g.X(q[0], q[1]), y = g.Y(q[0], q[1]); if (x > g.L && x < g.R && y > g.T && y < g.B) { S.circ(x, y, 5, { fill: ST_V, stroke: 'W', lw: 1.3 }); shlC(S, 'img', x, y, 12); S.rich(x + fs * 0.6, y - fs * 0.9, '\\col{v}{f_{' + (P.map + 1) + '}(P)}', { size: fs * 0.95, al: 'l', bs: 'm' }); }
      kitDragPt(S, mp, C, 'P', P.px, P.py, { col: ST_O, hl: 'P', r: 6.5 }, (x, y) => { P.px = kitClamp(kitR(x, 3), -3, 3); P.py = kitClamp(kitR(y, 3), 0, 10.5); });
    }
  }
  if (view !== 'sierp' || P.mode !== 'chaos') frMarkStar(S, g, C, view, P);
  frStatus(S, g, C, view, P);
}
function frSceneMJ(S, W, H, C) {
  const b = frBase(S, W, H, C), g = b.g, P = b.P, view = b.view, fs = b.fs, jul = view === 'julia', mp = S.maps.main;
  if (typeof document !== 'undefined') {
    const J = frMJ(view, P, g), k = g.u / J.u, dw = J.w * k, dh = J.h * k;           // Bild des Auftrags in den aktuellen Ausschnitt legen
    S.rect(g.L, g.T, g.W, g.H, { fill: FR_BG() });
    S.img(g.L + g.W / 2 + (J.cx - g.cx) * g.u - dw / 2, g.T + g.H / 2 - (J.cy - g.cy) * g.u - dh / 2, dw, dh, J.out, { clip: [g.L, g.T, g.W, g.H] });
  }
  shlBox(S, 'set', g.L + g.W * 0.3, g.T + g.H * 0.25, g.R - g.W * 0.3, g.B - g.H * 0.25);
  const c = [P.cr, P.ci], z0 = jul ? [P.zr, P.zi] : [0, 0];
  if (P.orbit) {
    const O = Frac.orbit(z0, c, 40), pts = [];
    for (const q of O) { const x = g.X(q[0], q[1]), y = g.Y(q[0], q[1]); if (!isFinite(x) || Math.abs(x) > 1e5 || Math.abs(y) > 1e5) break; pts.push([x, y]); }
    if (pts.length > 1) { S.poly(pts, { col: '#ffffff', lw: 2.6, a: 0.75 }); S.poly(pts, { col: ST_O, lw: 1.4 }); shl(S, 'orbit', pts); pts.slice(1, 12).forEach(p => { if (p[0] > g.L && p[0] < g.R && p[1] > g.T && p[1] < g.B) S.circ(p[0], p[1], 3, { fill: ST_O, stroke: 'W', lw: 1 }); }); }
  }
  if (jul) kitDragPt(S, mp, C, 'z0', P.zr, P.zi, { col: ST_G, hl: 'z0', r: 6.5 }, (x, y) => { P.zr = kitClamp(x, -3, 3); P.zi = kitClamp(y, -3, 3); });
  else kitDragPt(S, mp, C, 'c', P.cr, P.ci, { col: ST_O, hl: 'c', r: 6.5 }, (x, y) => { P.cr = kitClamp(x, -2.5, 1); P.ci = kitClamp(y, -1.5, 1.5); });
  const it = Frac.escape(z0[0], z0[1], c[0], c[1], 1000), inS = it < 0;
  const ct = jul ? 'c=' + Frac.zt(P.cr, P.ci) + ',\\ \\ z_0=' + Frac.zt(P.zr, P.zi, 3) : 'c=' + Frac.zt(P.cr, P.ci, 4);
  frHead(S, g, C, '\\col{b}{' + ct + '}\\ \\ ' + (inS ? '\\col{g}{' + frT(jul ? 'Bahn bleibt beschränkt' : 'c gehört dazu') + '}' : '\\col{r}{' + frT('Bahn flieht nach') + '\\ ' + Math.floor(it) + '\\ ' + frT('Schritten') + '}'), 'info');
  // Julia: kleines Bild der Mandelbrot-Menge, darin c ziehbar
  if (jul && typeof document !== 'undefined' && g.W > fs * 20) {
    const iw = Math.round(Math.min(g.W * 0.28, fs * 13)), ih = Math.round(iw * 0.72), ix = g.R - iw - 6, iy = g.T + 6, I = frInset(iw, ih);
    S.rect(ix - 2, iy - 2, iw + 4, ih + 4, { fill: 'W', stroke: 'M', lw: 1 }); S.img(ix, iy, iw, ih, I.cv);
    const sx = (I.x1 - I.x0) / iw, imap = { L: ix, R: ix + iw, T: iy, B: iy + ih, X: x => ix + (x - I.x0) / sx, Y: y => iy + (I.y1 - y) / sx, IX: px => I.x0 + (px - ix) * sx, IY: py => I.y1 - (py - iy) * sx };
    kitDragPt(S, imap, C, 'c', P.cr, P.ci, { col: ST_O, hl: 'c', r: 5 }, (x, y) => { P.cr = kitClamp(kitR(x, 4), -2.2, 0.7); P.ci = kitClamp(kitR(y, 4), -1.2, 1.2); });
    S.text(ix + 4, iy + ih - fs * 0.6, 'Mandelbrot-Menge', { size: fs * 0.72, col: '#ffffff', al: 'l', bs: 'm' });
    shlBox(S, 'mini', ix, iy, ix + iw, iy + ih);
  }
  frStatus(S, g, C, view, P);
}
// Box-Counting: links die Figur mit dem Gitter, rechts ln N über ln(1/ε)
function frSceneDim(S, W, H, C) {
  const P = C.P, fs = C.fs, R = stLayout(W, H, [{ w: 0.5, rows: [1] }, { w: 0.5, rows: [1] }]), r0 = R[0], m = P.m;
  const side = Math.min(r0.w - fs * 2, r0.h - fs * 3.5), x0 = r0.x + (r0.w - side) / 2, y0 = r0.y + fs * 2.6, cell = side / m, B = Frac.boxes(P.fig, m), dark = typeof algPal === 'function' && algPal().dark;
  S.rect(x0, y0, side, side, { stroke: 'M', lw: 1 });
  const nm = (Frac.DIM_FIGS.find(q => q[0] === P.fig) || ['', ''])[1];
  S.rich(r0.x + r0.w / 2, r0.y + fs * 1.2, '\\text{' + nm + '}:\\ \\varepsilon=\\frac{1}{' + m + '},\\ \\col{o}{N=' + B.size + '}', { size: fs * 1.02, col: 'T', al: 'c', bs: 'm' });
  shlBox(S, 'count', r0.x, r0.y + fs * 0.2, r0.x + r0.w, r0.y + fs * 2.2);
  if (typeof document !== 'undefined') {
    const sc = frDpr(), cv = frCanvas(side * sc, side * sc), c2 = cv.getContext('2d');
    c2.fillStyle = dark ? 'rgba(240,138,36,0.42)' : 'rgba(240,138,36,0.32)'; B.forEach(kk => { const i = Math.floor(kk / m), j = kk % m; c2.fillRect(i * cell * sc, (m - 1 - j) * cell * sc, cell * sc, cell * sc); });
    const pts = Frac.dimSample(P.fig), step = Math.max(1, Math.floor(pts.length / 120000)); c2.fillStyle = dark ? '#cfe3f7' : '#1f3f66';
    for (let i = 0; i < pts.length; i += step) c2.fillRect(pts[i][0] * side * sc, (1 - pts[i][1]) * side * sc, Math.max(1, sc * 0.9), Math.max(1, sc * 0.9));
    if (m <= 64) { c2.strokeStyle = dark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.18)'; c2.lineWidth = 1; c2.beginPath(); for (let i = 1; i < m; i++) { c2.moveTo(i * cell * sc, 0); c2.lineTo(i * cell * sc, side * sc); c2.moveTo(0, i * cell * sc); c2.lineTo(side * sc, i * cell * sc); } c2.stroke(); }
    S.img(x0, y0, side, side, cv);
  }
  shlBox(S, 'grid', x0, y0, x0 + side, y0 + side);
  // Diagramm
  const T = Frac.dimTable(P.fig), F = Frac.dimFit(T), xs = T.map(q => Math.log(q.m)), ys = T.map(q => Math.log(q.N));
  const win = { x0: 0, x1: Math.log(128) + 0.35, y0: 0, y1: Math.max(...ys) * 1.08 + 0.3 };
  const mm = difFrame(S, R[1], win, C, { xlab: '\\ln\\frac{1}{\\varepsilon}', ylab: '\\ln N' }); S.maps.side = mm;
  const a = [mm.X(Math.log(4)), mm.Y(F.q + F.D * Math.log(4))], e = [mm.X(Math.log(128)), mm.Y(F.q + F.D * Math.log(128))];
  S.line(a[0], a[1], e[0], e[1], { col: ST_R, lw: 2 }); shl(S, 'fit', [a, e]);
  T.forEach((q, i) => { const px = mm.X(xs[i]), py = mm.Y(ys[i]), cur = q.m === m; S.circ(px, py, cur ? 6 : 4, { fill: cur ? ST_O : ST_B, stroke: 'W', lw: 1.2 }); if (cur) shlC(S, 'pt', px, py, 12); });
  S.rich(mm.L + fs * 0.6, mm.T + fs * 1.1, '\\col{r}{' + frT('Steigung') + '\\ D\\approx ' + Frac.fmt(F.D, 2) + '}', { size: fs, al: 'l', bs: 'm' });
  S.rich(mm.L + fs * 0.6, mm.T + fs * 2.6, '\\text{' + 'Selbstähnlichkeit' + '}:\\ D' + (Math.abs(Frac.simDim(P.fig) - Math.round(Frac.simDim(P.fig))) < 1e-9 ? '=' + Math.round(Frac.simDim(P.fig)) : '\\approx ' + Frac.fmt(Frac.simDim(P.fig), 3)), { size: fs * 0.92, col: 'M', al: 'l', bs: 'm' });
}

// Ziel beim Zoomen in die Mandelbrot- oder Julia-Menge: ein Punkt nahe der Mitte, dessen Folge erst sehr spät flieht (also nahe am Rand).
// Im Grundbild der Mandelbrot-Menge: das Seepferdchental.
const FR_SEAHORSE = [-0.743643887037151, 0.13182590420533];
const FR_EXACT = [FR_SEAHORSE, [-0.1010963638456221, 0.9562865108091415], [-1.401155189092051, 0], [0, 1]];   // Randpunkte der Beispiele, auf 16 Stellen genau
function frMJTarget(v, P, g, prev) {
  if (v === 'mandel' && P.lz < 0.3) return FR_SEAHORSE.slice();
  const c0 = prev || [P.cx, P.cy];
  const jul = v === 'julia', it = Frac.autoIt(P.lz + 1.5), r = Math.min(g.W, g.H) / 2 / g.u * 0.35, N = 24;
  let best = null, bv = -1;
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const x = c0[0] + r * i / N, y = c0[1] + r * j / N, e = jul ? frEsc(x, y, P.cr, P.ci, it) : (Frac.inMainBulbs(x, y) ? -1 : frEsc(0, 0, x, y, it));
    const sc = e < 0 ? -1 : Math.log(e + 1) - 0.06 * Math.hypot(i, j);   // tief, aber nahe beim bisherigen Ziel
    if (sc > bv) { bv = sc; best = [x, y]; }
  }
  return best || c0;
}

// ── Endlos zoomen: Animation mit eigener Uhr; die Mitte gleitet zum Endlos-Punkt (Mandelbrot, Julia: zur Mitte des Bildes) ──
function frRunToggle(E) {
  if (FR.run) { frRunStop(E); return; }
  const v = E.view, P = E.P[v]; if (FR_VIEWS_NAV.indexOf(v) < 0) return;
  if (v !== 'mandel' && v !== 'julia') { if (v === 'sierp' && P.mode === 'chaos') P.mode = 'det'; P.n = 'inf'; }
  else if (P.lz >= Frac.LZMAX - 0.02) { P.lz = 0; P.cx = frHome(v, P).cx; P.cy = frHome(v, P).cy; }
  FR.run = { view: v, last: 0, tgt: null, lzt: -1 }; kitRefreshUI(E); kitCommit();
  requestAnimationFrame(ts => frRunFrame(E, ts));
}
function frRunStop(E) { if (!FR.run) return; FR.run = null; if (E) { kitRefreshUI(E); kitRedraw(); kitCardSoon(E); kitCommit(); } }
function frRunFrame(E, ts) {
  const R = FR.run; if (!R) return;
  if (kitCur() !== E || E.view !== R.view) { FR.run = null; if (kitCur() === E) kitRefreshUI(E); return; }
  const dt = R.last ? Math.min(0.1, (ts - R.last) / 1000) : 0; R.last = ts;
  const v = E.view, P = E.P[v], f = E.S && E.S.fr;
  if (f && dt > 0) {
    const g = frGeom(v, P, f.W, f.H, f.fs), sp = v === 'mandel' || v === 'julia' ? 0.25 : 0.42, dl = sp * dt;
    if (v === 'mandel' || v === 'julia') {
      if (!R.tgt) { const h = Math.min(g.W, g.H) / 2 / g.u, f = FR_EXACT.find(q => Math.hypot(q[0] - P.cx, q[1] - P.cy) < h * 0.02); if (v === 'mandel' && (f || P.lz < 0.3)) { R.tgt = (f || FR_SEAHORSE).slice(); R.fixed = true; } }
      if (!R.fixed && (!R.tgt || P.lz - R.lzt > 0.4)) { R.tgt = frMJTarget(v, P, g, R.tgt); R.lzt = P.lz; }          // Autopilot: immer wieder einen Randpunkt suchen
      const k = Math.pow(10, -dl), glide = Math.pow(0.3, dt);
      P.cx = R.tgt[0] + (P.cx - R.tgt[0]) * k * glide; P.cy = R.tgt[1] + (P.cy - R.tgt[1]) * k * glide; P.lz = Math.min(Frac.LZMAX, P.lz + dl);
      if (P.lz >= Frac.LZMAX) { P.lz = Frac.LZMAX; FR.run = null; kitRefreshUI(E); kitRedraw(); kitCardSoon(E); kitCommit(); return; }
    }
    else {
      const Es = Frac.endless(v, P), k = Math.pow(10, -dl), glide = Math.pow(0.35, dt);
      P.cx = Es.p[0] + (P.cx - Es.p[0]) * k * glide; P.cy = Es.p[1] + (P.cy - Es.p[1]) * k * glide; P.lz += dl; frRenorm(v, P, g);
    }
    kitRedraw();
  }
  requestAnimationFrame(t2 => frRunFrame(E, t2));
}

(function () {
  if (typeof kitDefine === 'undefined') return;
  const VIEW = (o, more) => Object.assign({ cx: 0, cy: 0, lz: 0, k: 0 }, o, more || {});
  const homeOf = (v, P) => { const h = frHome(v, P); return { cx: h.cx, cy: h.cy, lz: 0, k: 0 }; };
  const STAGES = n => Array.from({ length: n + 1 }, (_, i) => [i, String(i)]).concat([['inf', '∞ (so fein, wie das Bild es zeigt)']]);
  const navKeys = ['cx', 'cy', 'lz', 'k'];
  const DEF = {
    koch: VIEW(homeOf('koch', {}), { n: 3 }),
    sierp: VIEW({ cx: 0.5, cy: Frac.SQ3 / 4 }, { fig: 'tri', mode: 'det', n: 4, np: 3000, seed: 7, px: 0.3, py: 0.2 }),
    mandel: VIEW({ cx: -0.75, cy: 0 }, { cr: -0.12, ci: 0.75, orbit: true }),
    julia: VIEW({ cx: 0, cy: 0 }, { cr: -0.123, ci: 0.745, zr: 0.1, zi: 0.1, orbit: true }),
    tree: VIEW(homeOf('tree', { alpha: 45 }), { alpha: 45, n: 6 }),
    dragon: VIEW(homeOf('dragon', {}), { n: 8 }),
    fern: VIEW(homeOf('fern', {}), { n: 'inf', map: 1, px: 0.5, py: 2 }),
    feig: { r: 3.2, x0: 0.2, win: null },
    ca: { rule: 90, start: 'one', seed: 1, rows: 64 },
    dla: { n: 1500, seed: 7, stick: 1 },
    dim: { fig: 'koch', m: 16 }
  };
  const ex = (v, o) => Object.assign(homeOf(v, Object.assign({}, DEF[v], o)), o);
  kitDefine({
    id: 'frac', icon: '❄', title: 'Fraktale', group: 'geo',
    desc: 'Koch-Schneeflocke, Sierpinski-Dreieck und -Teppich, Mandelbrot- und Julia-Mengen, Pythagoras-Baum, Drachenkurve und Barnsley-Farn: Selbstähnlichkeit, Umfang und Fläche als Reihen, fraktale Dimension, endloses Zoomen',
    about: 'Figuren, die in jedem Ausschnitt wieder sich selbst enthalten. Zoome endlos hinein, rechne Umfang und Fläche aus und bestimme die fraktale Dimension.',
    tip: 'Drehe am Mausrad oder ziehe mit zwei Fingern, um hineinzuzoomen; mit der Maus verschiebst du den Ausschnitt. «▶ Endlos zoomen» fährt ohne Ende in die Figur hinein.',
    help: ['Jede Ansicht zeigt ein anderes Fraktal. Die Stufe legt fest, wie oft die Bauregel angewendet wird; «∞» zeichnet so fein, wie es die Bildpunkte zeigen.',
      'Mausrad, zwei Finger oder die Knöpfe ＋ und － zoomen, Ziehen verschiebt den Ausschnitt, ein Doppelklick zeigt wieder die ganze Figur.',
      'Mit «▶ Endlos zoomen» fährt das Bild in einen Punkt hinein, um den die Figur genau selbstähnlich ist: Dort geht es ohne Ende weiter. Die Mandelbrot- und die Julia-Menge sind nicht genau selbstähnlich; dort endet das Zoomen bei der Vergrösserung 10¹³, weil der Rechner nur etwa 16 Stellen genau rechnet.',
      'Die Ansicht «Fraktale Dimension» zählt Kästchen: Wie schnell wächst ihre Zahl, wenn sie kleiner werden?'],
    kw: { _: 'Fraktal Fraktale Selbstähnlichkeit selbstähnlich Zoom zoomen unendlich Rekursion Iteration Chaos', koch: 'Koch-Kurve Schneeflocke Umfang Fläche geometrische Reihe Grenzwert', sierp: 'Sierpinski Dreieck Teppich Chaos-Spiel Pascal', mandel: 'Mandelbrot komplexe Zahlen Iteration z²+c Apfelmännchen beschränkt', julia: 'Julia-Menge komplexe Zahlen Staub zusammenhängend', tree: 'Pythagoras-Baum Satz des Pythagoras Quadrate Kathete', dragon: 'Drachenkurve Papierfalten Heighway Faltfolge', fern: 'Farn Barnsley affine Abbildung IFS Chaos-Spiel', feig: 'Feigenbaum logistische Gleichung logistische Folge Chaos Periodenverdopplung Bifurkation Spinnwebdiagramm Population Ljapunow', ca: 'Zellautomat Regel 90 Regel 30 Regel 110 Wolfram Nachbarschaft Zweiersystem Binärzahl Verkehr', dla: 'Zufallswachstum DLA Diffusion Zufallsweg Eisblume Koralle Elektrolyse Masse Radius', dim: 'fraktale Dimension Box-Counting Hausdorff Logarithmus Steigung' },
    views: [['koch', 'Koch-Schneeflocke'], ['sierp', 'Sierpinski-Dreieck und -Teppich'], ['mandel', 'Mandelbrot-Menge'], ['julia', 'Julia-Mengen'], ['tree', 'Pythagoras-Baum'], ['dragon', 'Drachenkurve'], ['fern', 'Barnsley-Farn'], ['feig', 'Feigenbaum-Diagramm'], ['ca', 'Zellautomaten'], ['dla', 'Zufallswachstum'], ['dim', 'Fraktale Dimension']],
    quiz: ['koch', 'sierp', 'mandel', 'julia', 'tree', 'dragon', 'fern', 'feig', 'ca', 'dla', 'dim'],
    descs: {
      koch: ['Erhöhe links die Stufe: Bei jedem Schritt wird jede Strecke gedrittelt und über dem mittleren Drittel ein Zacken aufgesetzt. Der {{Umfang|info}} wächst über alle Grenzen, die {{Fläche der Schneeflocke|fig}} bleibt endlich. Drücke «▶ Endlos zoomen»: Um die {{obere Ecke|pstar}} wiederholt sich das Bild ohne Ende, die {{Vergrösserung|mag}} wächst immer weiter.',
        'Die Koch-Schneeflocke ist selbstähnlich: Jede Kante besteht aus vier Kopien von sich selbst, jede ein Drittel so gross. Der Umfang wird in jedem Schritt mit 4/3 multipliziert; die Fläche wächst um eine geometrische Reihe mit q = 4/9 und strebt gegen 8/5 der Fläche des Startdreiecks.'],
      sierp: ['Wähle das Dreieck oder den Teppich und erhöhe die Stufe: Aus jedem Teil werden drei halb so grosse Dreiecke beziehungsweise acht Quadrate mit einem Drittel der Seite. Die {{Gesamtfläche|info}} geht gegen null, und doch bleibt eine {{zusammenhängende Figur|fig}}. Mit «▶ Endlos zoomen» geht es in die {{Ecke oben|pstar}}. Unter «Entstehung» findest du das Chaos-Spiel: Dieselbe Figur entsteht dort aus Zufallsschritten.',
        'Das Sierpinski-Dreieck besteht aus drei Kopien von sich selbst mit dem Faktor 1/2, der Teppich aus acht Kopien mit dem Faktor 1/3. Beide haben die Fläche null, aber eine Dimension zwischen 1 und 2.'],
      mandel: ['Für jeden Punkt c der Ebene wird z ↦ z² + c ab z₀ = 0 wiederholt. Ziehe den {{orangen Punkt c|c}}: Seine {{Bahn|orbit}} bleibt in der {{schwarzen Menge|set}} beschränkt und flieht ausserhalb ins Unendliche. Zoome am Rand hinein; unten links steht die {{erreichte Vergrösserung|mag}}, höchstens 10¹³.',
        'Die Mandelbrot-Menge enthält alle c, für die die Folge z₀ = 0, z₁ = c, z₂ = c² + c, … beschränkt bleibt. Sobald |zₖ| > 2 ist, flieht die Folge sicher. Die Farben aussen zeigen, wie schnell das geschieht.'],
      julia: ['Hier ist c fest, und jeder Startpunkt z₀ wird mit z ↦ z² + c wiederholt. Ziehe den {{grünen Punkt z₀|z0}} und beobachte, wohin seine {{Punktfolge|orbit}} läuft. Im {{kleinen Bild|mini}} wählst du c: Liegt c in der Mandelbrot-Menge, ist die {{Julia-Menge zu diesem c|set}} zusammenhängend, sonst zerfällt sie zu Staub.',
        'Zu jedem c gehört eine Julia-Menge. Die gefüllte Julia-Menge enthält alle Startpunkte z₀, deren Folge beschränkt bleibt. Die Mandelbrot-Menge ist wie ein Verzeichnis aller Julia-Mengen.'],
      tree: ['Auf ein Quadrat wird ein rechtwinkliges Dreieck mit dem Winkel α gesetzt, auf dessen Katheten wieder Quadrate stehen. Ändere α und die Stufe: Die {{Quadrate jeder Stufe|fig}} haben zusammen immer die Fläche 1. Mit «▶ Endlos zoomen» geht es in den {{Wirbel ganz links|pstar}}.',
        'Nach dem Satz des Pythagoras ist a² + b² = 1, wenn a = cos α und b = sin α die Seiten der neuen Quadrate sind. Jeder Ast ist eine verkleinerte und gedrehte Kopie des ganzen Baums.'],
      dragon: ['Falte einen Papierstreifen immer wieder in der Mitte und öffne ihn mit rechten Winkeln: Das ist die Drachenkurve. Erhöhe die Stufe: Die {{gefaltete Kurve|fig}} wird immer länger, kreuzt sich nie und füllt eine Fläche. Mit «▶ Endlos zoomen» geht es in den {{Anfangspunkt|pstar}}.',
        'Jede Strecke wird durch zwei Strecken ersetzt, die mit ihr ein rechtwinklig-gleichschenkliges Dreieck bilden, abwechselnd nach rechts und nach links. Die Kurve besteht aus zwei Kopien von sich selbst mit dem Faktor 1/√2; daraus folgt die Dimension 2.'],
      fern: ['Vier affine Abbildungen erzeugen den Farn. Ziehe den {{orangen Punkt P|P}} und wähle links eine Abbildung: Der {{violette Bildpunkt|img}} zeigt einen Schritt des Chaos-Spiels. Mit «▶ Endlos zoomen» geht es in die {{Spitze|pstar}}: Dort ist der Farn wieder ein Farn.',
        'Ein iteriertes Funktionensystem (IFS) ist eine Liste von Abbildungen, die eine Figur auf Teile von sich selbst abbilden. Der Barnsley-Farn wird von f₂ fast ganz auf sich selbst abgebildet, von f₃ und f₄ auf die untersten Blätter und von f₁ auf den Stiel.'],
      feig: ['Die logistische Folge beschreibt eine Population. Ziehe im {{Diagramm der Langzeitwerte|diag}} die {{rote Linie r|rline}}. Das {{Spinnwebdiagramm der Folge|web}} zeigt, wie die Folge zwischen der {{Parabel der Funktion f|parab}} und der Diagonalen springt. Bis r = 3 landet sie im {{grünen festen Punkt|fix}}, danach pendelt sie zwischen 2, 4, 8 … Werten, und ab etwa 3.57 herrscht Chaos. Ziehe auch den {{Startwert x₀ auf der Achse|x0}}.',
        'Für jedes r zeigt das Feigenbaum-Diagramm die Werte, zwischen denen die Folge nach langer Zeit hin- und herspringt. Die Verzweigungen kommen immer schneller; der Quotient zweier aufeinanderfolgender Abstände strebt gegen die Feigenbaum-Konstante δ ≈ 4.669. Vergrössert man einen Ast, sieht man wieder das ganze Diagramm.'],
      ca: ['Jede Zeile entsteht aus der Zeile darüber. Die {{Regelnummer|num}} legt fest, welche der acht {{Nachbarschaften|rule}} eine lebende Zelle ergeben; klicke auf eine Nachbarschaft, um ihre neue Zelle umzuschalten. Mit Regel 90 wächst aus einer einzigen Zelle das {{Muster des Sierpinski-Dreiecks|grid}}.',
        'Ein Zellautomat ist eine Reihe von Zellen, die alle nach derselben einfachen Regel neu berechnet werden. Die 8 Nachbarschaften und je zwei Möglichkeiten ergeben 2⁸ = 256 Regeln. Manche erzeugen Ordnung, manche Fraktale, manche Zufall.'],
      dla: ['Teilchen irren zufällig umher und bleiben am {{wachsenden Gebilde|cluster}} haften, das vom {{roten Startteilchen|seed}} aus wächst. Drücke «▶ Wachsen lassen». Im Diagramm liegen die {{Zählpunkte|pts}} fast auf einer {{Geraden mit der Steigung D|fit}}: Das ist die fraktale Dimension.',
        'Diffusionsbegrenztes Wachstum (DLA): Weil Teilchen von aussen kommen, erreichen sie zuerst die Spitzen. Die Äste wachsen schneller als die Buchten, und es entsteht ein verzweigtes Gebilde mit einer Dimension von etwa 1.7, ähnlich wie Eisblumen, Blitze oder Flusssysteme.'],
      dim: ['Ein Gitter mit Kästchen der Seite ε liegt über der Figur; gezählt werden die {{Kästchen|grid}}, die etwas von ihr enthalten. Wähle ε: Im Diagramm liegen die {{Messpunkte|pt}} fast auf einer {{Ausgleichsgeraden|fit}}; deren Steigung ist die fraktale Dimension.',
        'Bei einer Strecke verdoppelt sich die Anzahl Kästchen, wenn ε halbiert wird; beim Quadrat vervierfacht sie sich. Beim Sierpinski-Dreieck wird sie etwa verdreifacht: Seine Dimension liegt mit log 3 / log 2 ≈ 1.585 zwischen 1 und 2.']
    },
    def: DEF,
    controls(v, P) {
      if (v === 'koch') return [{ k: 'n', t: 'select', l: 'Stufe', o: STAGES(6) }];
      if (v === 'sierp') { const L = [{ k: 'fig', t: 'select', l: 'Figur', o: [['tri', 'Sierpinski-Dreieck'], ['carpet', 'Sierpinski-Teppich']] }, { k: 'mode', t: 'select', l: 'Entstehung', o: [['det', 'Teile wegschneiden'], ['chaos', 'Chaos-Spiel']] }];
        if (P.mode === 'chaos') L.push({ k: 'np', t: 'range', l: 'Anzahl Punkte', min: 1, max: 50000, step: 1, d: 0 }, { k: 'seed', t: 'range', l: 'Zufallsfolge Nr.', min: 1, max: 50, step: 1, d: 0 }); else L.push({ k: 'n', t: 'select', l: 'Stufe', o: STAGES(P.fig === 'carpet' ? 5 : 8) }); return L; }
      if (v === 'mandel') return [{ k: 'cr', t: 'num', l: 'c: Realteil', min: -2.5, max: 1 }, { k: 'ci', t: 'num', l: 'c: Imaginärteil', min: -1.5, max: 1.5 }, { k: 'orbit', t: 'check', l: 'Bahn z₀, z₁, z₂, … zeigen' }];
      if (v === 'julia') return [{ k: 'cr', t: 'num', l: 'c: Realteil', min: -2.2, max: 0.7 }, { k: 'ci', t: 'num', l: 'c: Imaginärteil', min: -1.2, max: 1.2 }, { k: 'zr', t: 'num', l: 'z₀: Realteil', min: -3, max: 3 }, { k: 'zi', t: 'num', l: 'z₀: Imaginärteil', min: -3, max: 3 }, { k: 'orbit', t: 'check', l: 'Bahn z₀, z₁, z₂, … zeigen' }];
      if (v === 'tree') return [{ k: 'alpha', t: 'range', l: 'Winkel α', min: 15, max: 75, step: 1, d: 0, u: '°' }, { k: 'n', t: 'select', l: 'Stufe', o: STAGES(14) }];
      if (v === 'dragon') return [{ k: 'n', t: 'select', l: 'Stufe', o: STAGES(18) }];
      if (v === 'fern') return [{ k: 'map', t: 'select', l: 'Abbildung für den Schritt', o: Frac.FERN.map((m, i) => [i, 'f' + '₁₂₃₄'[i] + ': ' + m.nm]) }, { k: 'px', t: 'num', l: 'P: x', min: -3, max: 3 }, { k: 'py', t: 'num', l: 'P: y', min: 0, max: 10.5 }];
      if (v === 'feig') return [{ k: 'r', t: 'range', l: 'Wachstumsrate r', min: 0.5, max: 4, step: 0.001, d: 4 }, { k: 'x0', t: 'range', l: 'Startwert x₀', min: 0.001, max: 0.999, step: 0.001, d: 3 }];
      if (v === 'ca') return [{ k: 'rule', t: 'num', l: 'Regelnummer (0 bis 255)', min: 0, max: 255, rebuild: true }, { k: 'start', t: 'select', l: 'Erste Zeile', o: [['one', 'eine Zelle in der Mitte'], ['rand', 'zufällige Zellen']] }, { k: 'seed', t: 'range', l: 'Zufallsfolge Nr.', min: 1, max: 50, step: 1, d: 0, show: P.start === 'rand' }, { k: 'rows', t: 'range', l: 'Anzahl Zeilen', min: 8, max: 128, step: 1, d: 0 }];
      if (v === 'dla') return [{ k: 'n', t: 'range', l: 'Anzahl Teilchen', min: 50, max: 3000, step: 50, d: 0 }, { k: 'stick', t: 'select', l: 'Haftwahrscheinlichkeit p', o: [[1, '1 (haftet immer)'], [0.5, '0.5'], [0.2, '0.2'], [0.1, '0.1']] }, { k: 'seed', t: 'range', l: 'Zufallsfolge Nr.', min: 1, max: 50, step: 1, d: 0 }];
      if (v === 'dim') return [{ k: 'fig', t: 'select', l: 'Figur', o: Frac.DIM_FIGS }, { k: 'm', t: 'select', l: 'Kästchengrösse ε', o: Frac.DIM_M.map(m => [m, '1/' + m]) }];
      return [];
    },
    presets: {
      koch: [['Startdreieck (Stufe 0)', { n: 0 }], ['Stufe 1: Davidstern', { n: 1 }], ['Stufe 4', { n: 4 }], ['Grenzfigur, Ecke vergrössert', ex('koch', { n: 'inf', cx: 0, cy: 0.52, lz: 0.9 })], ['Kante, 30-fach vergrössert', ex('koch', { n: 'inf', cx: 0.25, cy: 0.17, lz: 1.48 })]],
      sierp: [['Dreieck, Stufe 2', { fig: 'tri', n: 2 }], ['Dreieck, Grenzfigur', { fig: 'tri', n: 'inf' }], ['Teppich, Stufe 3', { fig: 'carpet', n: 3, cx: 0.5, cy: 0.5 }], ['Chaos-Spiel: die ersten 4 Punkte', { mode: 'chaos', np: 4 }], ['Chaos-Spiel: 20 000 Punkte', { mode: 'chaos', np: 20000 }], ['Teppich im Chaos-Spiel', { fig: 'carpet', mode: 'chaos', np: 30000, cx: 0.5, cy: 0.5 }]],
      mandel: [['Ganze Menge', {}], ['Seepferdchental', ex('mandel', { cx: -0.743643887037151, cy: 0.13182590420533, lz: 2.2, cr: -0.7436, ci: 0.1318, orbit: false })], ['Spirale bei c ≈ −0.101 + 0.956i', ex('mandel', { cx: -0.1010963638456221, cy: 0.9562865108091415, lz: 1.6, cr: -0.1011, ci: 0.9563 })], ['Feigenbaum-Punkt (c ≈ −1.4012)', ex('mandel', { cx: -1.401155189092051, cy: 0, lz: 1.5, cr: -1.4, ci: 0 })], ['Bahn mit Periode 3', { cr: -0.122561, ci: 0.744862 }], ['Bahn, die flieht', { cr: 0.5, ci: 0.5 }]],
      julia: [['Douadys Kaninchen', { cr: -0.123, ci: 0.745 }], ['Dendrit (c = i)', { cr: 0, ci: 1 }], ['San-Marco-Menge (c = −0.75)', { cr: -0.75, ci: 0 }], ['Siegel-Scheibe', { cr: -0.390541, ci: -0.586788 }], ['Staub (c ausserhalb)', { cr: 0.4, ci: 0.3 }], ['Spiralen am Rand', { cr: -0.8, ci: 0.156 }]],
      tree: [['Symmetrischer Baum (45°)', { alpha: 45, n: 8 }], ['Schiefer Baum (30°)', ex('tree', { alpha: 30, n: 10 })], ['Stufe 1: ein Dreieck, drei Quadrate', { alpha: 36.87, n: 1 }], ['Grenzfigur', { alpha: 45, n: 'inf' }]],
      dragon: [['Stufe 1: ein Knick', { n: 1 }], ['Stufe 4', { n: 4 }], ['Stufe 12', { n: 12 }], ['Grenzfigur', { n: 'inf' }]],
      fern: [['Ein Schritt mit f₂', { map: 1, px: 0.5, py: 2 }], ['Blatt links: f₃', { map: 2, px: 0, py: 5 }], ['Stiel: f₁', { map: 0, px: 1, py: 6 }], ['Spitze vergrössert', ex('fern', { cx: 2.4, cy: 9.6, lz: 1, map: 1, px: 2.65, py: 9.95 })]],
      feig: [['Fester Punkt (r = 2.8)', { r: 2.8 }], ['Periode 2 (r = 3.2)', { r: 3.2 }], ['Periode 4 (r = 3.5)', { r: 3.5 }], ['Chaos (r = 3.7)', { r: 3.7 }], ['Fenster mit Periode 3 (r = 3.83)', { r: 3.83 }], ['Ausschnitt beim Beginn des Chaos', { r: 3.5699, win: { x0: 3.54, x1: 3.6, y0: 0.3, y1: 0.6 } }]],
      ca: [['Regel 90: Sierpinski-Dreieck', { rule: 90 }], ['Regel 30: wie Zufall', { rule: 30, rows: 96 }], ['Regel 110: wandernde Muster', { rule: 110, start: 'rand', rows: 96 }], ['Regel 184: Verkehr', { rule: 184, start: 'rand', seed: 3 }], ['Regel 150: Summe modulo 2', { rule: 150 }], ['Regel 250: gleichmässige Ausbreitung', { rule: 250, rows: 32 }]],
      dla: [['Lockeres Gebilde (p = 1)', { stick: 1 }], ['Dichteres Gebilde (p = 0.1)', { stick: 0.1 }], ['Kleines Gebilde (300 Teilchen)', { n: 300 }], ['Grosses Gebilde (3000 Teilchen)', { n: 3000 }]],
      dim: [['Koch-Kurve', { fig: 'koch', m: 16 }], ['Sierpinski-Dreieck', { fig: 'sierp', m: 16 }], ['Sierpinski-Teppich', { fig: 'carpet', m: 16 }], ['Strecke: Dimension 1', { fig: 'line', m: 8 }], ['Quadrat: Dimension 2', { fig: 'square', m: 8 }]]
    },
    sanitize(v, P, src) {
      if (v === 'dim' || v === 'feig' || v === 'ca' || v === 'dla') return;
      navKeys.concat(v === 'sierp' ? ['px', 'py'] : []).forEach(k => { const x = Number(src[k]); if (isFinite(x)) P[k] = x; });
    },
    fix(v, P) {
      if (v === 'feig') { P.r = kitClamp(Number(P.r) || 3.2, 0.5, 4); P.x0 = kitClamp(Number(P.x0) || 0.2, 0.001, 0.999); return; }
      if (v === 'ca') { P.rule = kitClamp(Math.round(Number(P.rule)) || 0, 0, 255); if (P.start !== 'rand') P.start = 'one'; P.seed = kitClamp(Math.round(P.seed) || 1, 1, 50); P.rows = kitClamp(Math.round(P.rows) || 64, 8, 128); return; }
      if (v === 'dla') { P.n = kitClamp(Math.round((Number(P.n) || 1500) / 50) * 50, 50, 3000); if ([1, 0.5, 0.2, 0.1].indexOf(+P.stick) < 0) P.stick = 1; else P.stick = +P.stick; P.seed = kitClamp(Math.round(P.seed) || 1, 1, 50); return; }
      if (v === 'dim') { if (!Frac.DIM_THEO[P.fig]) P.fig = 'koch'; P.m = Frac.DIM_M.indexOf(+P.m) >= 0 ? +P.m : 16; return; }
      if ('n' in P) { const max = v === 'koch' ? 6 : v === 'sierp' ? (P.fig === 'carpet' ? 5 : 8) : v === 'tree' ? 14 : v === 'dragon' ? 18 : 99; if (P.n !== 'inf') { const n = Math.round(Number(P.n)); P.n = isFinite(n) ? kitClamp(n, 0, max) : 3; } }
      if (v === 'tree') P.alpha = kitClamp(Number(P.alpha) || 45, 15, 75);
      if ((v === 'tree' || v === 'sierp') && P.lz === 0 && !P.k) { const h = frHome(v, P); P.cx = h.cx; P.cy = h.cy; }   // Grundbild folgt dem Winkel und der Figur
      if (v === 'sierp') { P.np = kitClamp(Math.round(P.np) || 1, 1, 50000); P.seed = kitClamp(Math.round(P.seed) || 1, 1, 50); P.px = kitClamp(+P.px || 0, -0.5, 1.5); P.py = kitClamp(+P.py || 0, -0.5, 1.5); if (P.fig !== 'carpet') P.fig = 'tri'; if (P.mode !== 'chaos') P.mode = 'det'; }
      if (v === 'fern') { P.map = kitClamp(Math.round(P.map) || 0, 0, 3); P.n = 'inf'; }
      ['cx', 'cy', 'lz'].forEach(k => { if (!isFinite(P[k])) P[k] = 0; }); P.k = Math.max(0, Math.round(P.k) || 0);
      P.lz = kitClamp(P.lz, -0.5, frLzMax(v)); P.cx = kitClamp(P.cx, -20, 20); P.cy = kitClamp(P.cy, -20, 20);
      if (P.k && !frEndless(v, P)) frUnwind(v, P);
    },
    scene: { koch: frSceneGeo, sierp: frSceneGeo, tree: frSceneGeo, dragon: frSceneGeo, fern: frSceneGeo, mandel: frSceneMJ, julia: frSceneMJ, feig: frSceneFeig, ca: frSceneCA, dla: frSceneDLA, dim: frSceneDim },
    anim: { dla: ['▶ Wachsen lassen', 6000] },
    nav(v, P) {
      if (FR_VIEWS_NAV.indexOf(v) < 0) return null;
      const E = KIT.envs.frac, geo = () => { const f = E && E.S && E.S.fr; return f ? frGeom(v, P, f.W, f.H, f.fs) : null; };
      return {
        save: () => ({ cx: P.cx, cy: P.cy, lz: P.lz, k: P.k }), restore: s => { Object.assign(P, s); },
        zoom(f, sx, sy) {
          const g = geo(); if (!g || !(f > 0)) return false;
          if (sx === undefined) { sx = g.mx; sy = g.my; }
          const lz1 = kitClamp(P.lz - Math.log10(f), -0.5, frLzMax(v)), q = Math.pow(10, P.lz - lz1), w = g.inv(sx, sy);
          if (Math.abs(lz1 - P.lz) < 1e-12) return false;
          P.cx = w[0] + (P.cx - w[0]) * q; P.cy = w[1] + (P.cy - w[1]) * q; P.lz = lz1; frRenorm(v, P, g); return true;
        },
        pan(dx, dy) { const g = geo(); if (!g) return; const a = g.inv(g.mx - dx, g.my - dy); P.cx = a[0]; P.cy = a[1]; frRenorm(v, P, g); },
        reset() { if (FR.run) FR.run = null; const h = homeOf(v, P); if (navKeys.every(k => Math.abs(P[k] - h[k]) < 1e-12)) return false; Object.assign(P, h); return true; }
      };
    },
    extra(v, P, box, api) {
      if (FR_VIEWS_NAV.indexOf(v) < 0) return;
      const row = api.el('div', 'settings-row'), b = api.btn(FR.run && FR.run.view === v ? '⏸ Anhalten' : '▶ Endlos zoomen', () => frRunToggle(KIT.envs.frac));
      b.style.width = '100%'; b.id = 'frac-run'; row.appendChild(b); box.appendChild(row);
      if (v === 'mandel' || v === 'julia') { const n = api.el('div', 'act-hint', 'Das Bild entsteht zuerst grob und wird dann verfeinert. Ab der Vergrösserung 10¹³ reicht die Rechengenauigkeit nicht mehr.'); n.style.margin = '4px 2px'; box.appendChild(n); }
    },
    tex: (v, P) => FracC.tex(v, P) || Frac.tex(v, P),
    doc: (v, P) => FracC.doc(v, P) || Frac.doc(v, P)
  });
})();
