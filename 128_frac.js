// ═══════════════════════════════════════════════════════════════════
// 128_frac.js — Fraktale: Rechenkern ohne DOM (Thema aus dem Baukasten 120_kit.js; Bild und Panel in 128b_frac_ui.js)
//
// Figuren: Koch-Schneeflocke, Sierpinski-Dreieck und -Teppich (auch Chaos-Spiel), Mandelbrot- und Julia-Mengen,
// Pythagoras-Baum, Drachenkurve, Barnsley-Farn, Box-Counting-Dimension.
// Ansicht (Navigation): Mitte (cx, cy), Zoomstufe lz (Vergrösserung 10^lz gegenüber dem Grundbild mit halber Höhe H0),
// Drehung rot (Grad) und Zähler k der «Umbenennungen» beim endlosen Zoomen: Selbstähnliche Figuren sehen um einen festen Punkt
// p* nach Vergrösserung um 1/r (und Drehung um θ) genau gleich aus. Darum lässt sich dort endlos zoomen: Ist die Vergrösserung
// um 1/r gewachsen, springt lz zurück und k zählt weiter – das Bild bleibt dasselbe (Selbstähnlichkeit), die Rechnung bleibt genau.
// Die angezeigte Vergrösserung ist 10^lz · (1/r)^k.
// Mandelbrot- und Julia-Mengen sind nicht exakt selbstähnlich: Dort endet das Zoomen bei 10^13, weil Zahlen im Rechner nur etwa
// 16 gültige Stellen haben (Hinweis im Bild).
// ═══════════════════════════════════════════════════════════════════
const Frac = (function () {
  const SQ3 = Math.sqrt(3), DEG = Math.PI / 180;
  const fmt = (v, d) => (typeof Dif !== 'undefined' ? Dif.fmtT(v, d === undefined ? 4 : d) : String(parseFloat((+v).toFixed(d === undefined ? 4 : d))));
  const LZMAX = 13;                                                  // Grenze der Rechengenauigkeit (Vergrösserung 10^13)

  // ── Grundbilder: Mitte und halbe Höhe des sichtbaren Bereichs bei lz = 0 ──
  const HOME = {
    koch: { cx: 0, cy: 0.05, h: 0.68 }, sierp: { cx: 0.5, cy: SQ3 / 4, h: 0.56 }, carpet: { cx: 0.5, cy: 0.5, h: 0.6 },
    mandel: { cx: -0.6, cy: 0, h: 1.35 }, julia: { cx: 0, cy: 0, h: 1.5 },
    tree: { cx: 0.5, cy: 2.35, h: 2.75 }, dragon: { cx: 0.42, cy: 0.12, h: 0.62 }, fern: { cx: 0.25, cy: 5, h: 5.35 }
  };

  // ── Koch-Schneeflocke: Seite 1, Mittelpunkt im Ursprung, Ecken im Gegenuhrzeigersinn (Zacken zeigen nach aussen) ──
  const KOCH0 = [[-0.5, -SQ3 / 6], [0.5, -SQ3 / 6], [0, SQ3 / 3]];
  // Teilung einer Strecke a→b: die vier Teilstrecken a–p1–q–p2–b (q: Spitze rechts der Laufrichtung, also aussen)
  function kochSplit(a, b) {
    const dx = (b[0] - a[0]) / 3, dy = (b[1] - a[1]) / 3, p1 = [a[0] + dx, a[1] + dy], p2 = [a[0] + 2 * dx, a[1] + 2 * dy];
    const c = 0.5, s = -SQ3 / 2, q = [p1[0] + c * dx - s * dy, p1[1] + s * dx + c * dy];
    return [p1, q, p2];
  }
  // Punkte der Stufe n (geschlossener Linienzug; nur für kleine n, LaTeX und Tests)
  function kochPts(n) {
    let P = KOCH0.concat([KOCH0[0]]);
    for (let k = 0; k < n; k++) { const Q = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { const s = kochSplit(P[i], P[i + 1]); Q.push(s[0], s[1], s[2], P[i + 1]); } P = Q; }
    return P;
  }
  const kochStats = n => { const A0 = SQ3 / 4; let A = A0; for (let k = 1; k <= n; k++) A += 3 * Math.pow(4, k - 1) * A0 / Math.pow(9, k); return { N: 3 * Math.pow(4, n), s: Math.pow(3, -n), U: 3 * Math.pow(4 / 3, n), A, A0, Ainf: 8 / 5 * A0 }; };

  // ── Sierpinski-Dreieck (Seite 1, Ecken A(0|0), B(1|0), C(½|√3/2)) und -Teppich (Einheitsquadrat) ──
  const SIERP0 = [[0, 0], [1, 0], [0.5, SQ3 / 2]];
  const sierpStats = n => ({ N: Math.pow(3, n), s: Math.pow(2, -n), A: Math.pow(3 / 4, n) * SQ3 / 4, A0: SQ3 / 4, U: 3 * Math.pow(3 / 2, n) });
  const carpetStats = n => ({ N: Math.pow(8, n), s: Math.pow(3, -n), A: Math.pow(8 / 9, n), holes: (Math.pow(8, n) - 1) / 7 });
  // Chaos-Spiel: Startpunkt, dann wiederholt zur Hälfte auf eine zufällig gewählte Ecke zu (Teppich: 8 Punkte, Faktor 1/3)
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const CARPET_PTS = [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5]];
  function chaos(kind, n, seed, p0) {
    const R = rng(seed || 7), V = kind === 'carpet' ? CARPET_PTS : SIERP0, f = kind === 'carpet' ? 2 / 3 : 0.5, out = new Float64Array(2 * n), pick = new Uint8Array(n);
    let x = p0 ? p0[0] : 0.3, y = p0 ? p0[1] : 0.2;
    for (let i = 0; i < n; i++) { const j = Math.min(V.length - 1, Math.floor(R() * V.length)); x += (V[j][0] - x) * f; y += (V[j][1] - y) * f; out[2 * i] = x; out[2 * i + 1] = y; pick[i] = j; }
    return { pts: out, pick, V, f };
  }

  // ── Pythagoras-Baum: Quadrat mit Ecken (0|0), (1|0), (1|1), (0|1); auf der oberen Seite ein rechtwinkliges Dreieck mit Winkel α
  // links unten; die beiden Kathetenquadrate tragen wieder je einen Baum. Abbildungen als komplexe Ähnlichkeiten z ↦ a·z + b.
  function treeMaps(alphaDeg) {
    const a = alphaDeg * DEG, ca = Math.cos(a), sa = Math.sin(a);
    const apex = [ca * ca, 1 + ca * sa];
    const L = { a: [ca * Math.cos(a), ca * Math.sin(a)], b: [0, 1] };                         // (0|1) → Spitze
    const R = { a: [sa * Math.cos(a - Math.PI / 2), sa * Math.sin(a - Math.PI / 2)], b: apex };   // Spitze → (1|1)
    return { L, R, apex, cl: ca, cr: sa };
  }
  const cmul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
  const capp = (M, z) => { const w = cmul(M.a, z); return [w[0] + M.b[0], w[1] + M.b[1]]; };
  const ccomp = (M, N) => ({ a: cmul(M.a, N.a), b: capp(M, N.b) });                         // M ∘ N
  const cfix = M => { const d = [1 - M.a[0], -M.a[1]], n2 = d[0] * d[0] + d[1] * d[1]; return [(M.b[0] * d[0] + M.b[1] * d[1]) / n2, (M.b[1] * d[0] - M.b[0] * d[1]) / n2]; };   // b / (1 − a)
  const treeStats = (n, alphaDeg) => { const a = alphaDeg * DEG; return { N: Math.pow(2, n + 1) - 1, cl: Math.cos(a), cr: Math.sin(a), Alevel: 1, A: n + 1, smin: Math.pow(Math.max(Math.cos(a), Math.sin(a)), n), sminS: Math.pow(Math.min(Math.cos(a), Math.sin(a)), n) }; };
  // Ausdehnung des ganzen Baums (für das Weglassen unsichtbarer Äste): Kreis um die Mitte, der alle Ecken bis Stufe 14 enthält
  const TREE_B = new Map();
  function treeBound(alphaDeg) {
    const key = Math.round(alphaDeg * 1000); if (TREE_B.has(key)) return TREE_B.get(key);
    const T = treeMaps(alphaDeg), P = [];
    (function rec(M, d) { [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(z => P.push(capp(M, z))); if (d >= 12) return; const s = Math.hypot(M.a[0], M.a[1]); if (s < 0.004) return; rec(ccomp(M, T.L), d + 1); rec(ccomp(M, T.R), d + 1); })({ a: [1, 0], b: [0, 0] }, 0);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; P.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    const c = [(x0 + x1) / 2, (y0 + y1) / 2], r = Math.max(...P.map(p => Math.hypot(p[0] - c[0], p[1] - c[1]))) * 1.02 + 0.01;
    const o = { c, r, box: [x0, y0, x1, y1] }; TREE_B.set(key, o); return o;
  }

  // Radius um den Wirbelpunkt p* (fester Punkt des linken Asts), in dem nur das Bild L(Baum) liegt: Abstand zum Stammquadrat und zum rechten Ast
  const TREE_R = new Map();
  function treeRho(alphaDeg) {
    const key = Math.round(alphaDeg * 1000); if (TREE_R.has(key)) return TREE_R.get(key);
    const T = treeMaps(alphaDeg), p = cfix(T.L), B = treeBound(alphaDeg);
    const qx = Math.min(1, Math.max(0, p[0])), qy = Math.min(1, Math.max(0, p[1]));
    let m = Math.hypot(p[0] - qx, p[1] - qy);
    (function rec(M, d) {
      const s = Math.hypot(M.a[0], M.a[1]), c = capp(M, B.c); if (Math.hypot(c[0] - p[0], c[1] - p[1]) - s * B.r > m) return;
      const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(z => capp(M, z));
      for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1])); }
      if (d < 16 && s > 1e-4) { rec(ccomp(M, T.L), d + 1); rec(ccomp(M, T.R), d + 1); }
    })(T.R, 0);
    const r = m * 0.9; TREE_R.set(key, r); return r;
  }

  // ── Drachenkurve (Heighway): Strecke von (0|0) nach (1|0); jede Strecke wird durch zwei kürzere ersetzt, die abwechselnd nach
  // rechts und nach links abknicken (Papierfalten). Teilpunkt m: rechter Winkel über der Strecke.
  function dragonMid(a, b, left) { const dx = (b[0] - a[0]) / 2, dy = (b[1] - a[1]) / 2; return left ? [a[0] + dx - dy, a[1] + dy + dx] : [a[0] + dx + dy, a[1] + dy - dx]; }
  function dragonPts(n) {
    let P = [[0, 0], [1, 0]];
    for (let k = 0; k < n; k++) { const Q = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { Q.push(dragonMid(P[i], P[i + 1], i % 2 === 1), P[i + 1]); } P = Q; }
    return P;
  }
  // Knicke der Faltfolge: R (rechts) und L (links) der ersten Knicke bei Stufe n
  function dragonTurns(n) { let s = ''; for (let k = 0; k < n; k++) s = s + 'R' + s.split('').reverse().map(c => (c === 'R' ? 'L' : 'R')).join(''); return s; }
  const dragonStats = n => ({ N: Math.pow(2, n), s: Math.pow(Math.SQRT1_2, n), U: Math.pow(Math.SQRT2, n) });

  // ── Barnsley-Farn: vier affine Abbildungen (x, y) ↦ (a·x + b·y + e, c·x + d·y + f) mit Wahrscheinlichkeiten p ──
  const FERN = [
    { a: 0, b: 0, c: 0, d: 0.16, e: 0, f: 0, p: 0.01, nm: 'Stiel' },
    { a: 0.85, b: 0.04, c: -0.04, d: 0.85, e: 0, f: 1.6, p: 0.85, nm: 'fast der ganze Farn' },
    { a: 0.2, b: -0.26, c: 0.23, d: 0.22, e: 0, f: 1.6, p: 0.07, nm: 'unterstes Blatt links' },
    { a: -0.15, b: 0.28, c: 0.26, d: 0.24, e: 0, f: 0.44, p: 0.07, nm: 'unterstes Blatt rechts' }
  ];
  const FERN_BOX = [-2.1820, 0, 2.6558, 9.9983];
  const affApply = (m, x, y) => [m.a * x + m.b * y + m.e, m.c * x + m.d * y + m.f];
  function fernChaos(n, seed) {
    const R = rng(seed || 11), out = new Float64Array(2 * n), pick = new Uint8Array(n); let x = 0, y = 0;
    for (let i = 0; i < n; i++) { const r = R(); let j = 0, acc = FERN[0].p; while (r > acc && j < 3) { j++; acc += FERN[j].p; } const q = affApply(FERN[j], x, y); x = q[0]; y = q[1]; out[2 * i] = x; out[2 * i + 1] = y; pick[i] = j; }
    return { pts: out, pick };
  }
  const FERN_TIP = (() => { const m = FERN[1], det = (1 - m.a) * (1 - m.d) - m.b * m.c; return [((1 - m.d) * m.e + m.b * m.f) / det, (m.c * m.e + (1 - m.a) * m.f) / det]; })();

  // ── Mandelbrot- und Julia-Mengen: z ↦ z² + c ──
  // Wert für die Farbe: geglättete Anzahl Schritte bis |z| > 16, oder −1, wenn z nach maxIt Schritten noch beschränkt ist
  function escape(zr, zi, cr, ci, maxIt) {
    let x = zr, y = zi, x2 = x * x, y2 = y * y, i = 0;
    while (i < maxIt && x2 + y2 <= 256) { y = 2 * x * y + ci; x = x2 - y2 + cr; x2 = x * x; y2 = y * y; i++; }
    if (i >= maxIt) return -1;
    return i + 1 - Math.log(Math.log(x2 + y2) / 2) / Math.LN2;
  }
  // Schnelltest: Hauptkörper (Kardioide) und grosse Kreisscheibe der Mandelbrot-Menge
  const inMainBulbs = (cr, ci) => { const q = (cr - 0.25) * (cr - 0.25) + ci * ci; return q * (q + (cr - 0.25)) <= 0.25 * ci * ci || (cr + 1) * (cr + 1) + ci * ci <= 0.0625; };
  function orbit(z0, c, n) { const out = [z0.slice()]; let x = z0[0], y = z0[1]; for (let i = 0; i < n; i++) { const nx = x * x - y * y + c[0], ny = 2 * x * y + c[1]; x = nx; y = ny; out.push([x, y]); if (!(Math.abs(x) < 1e150 && Math.abs(y) < 1e150)) break; } return out; }
  const autoIt = lz => Math.round(Math.min(4000, 120 + 90 * Math.max(0, lz) + 6 * Math.max(0, lz) * Math.max(0, lz)));

  // ── Endloses Zoomen: fester Punkt p*, Verhältnis r < 1 und Drehung θ (Grad) der Ähnlichkeit, die die Figur um p* auf sich abbildet.
  // lz0: Zoomstufe, ab der im Fenster nur noch das Bild der Figur unter dieser Ähnlichkeit liegt (nachgeprüft in tests/test_frac.js).
  function endless(view, P) {
    if (view === 'koch') return { p: KOCH0[2], r: 1 / 3, th: 0, lz0: 0.8 };
    if (view === 'sierp') return P && P.fig === 'carpet' ? { p: [0, 0], r: 1 / 3, th: 0, lz0: 0.7 } : { p: SIERP0[2], r: 0.5, th: 0, lz0: 0.6 };
    if (view === 'dragon') return { p: [0, 0], r: Math.SQRT1_2, th: -45, lz0: 1.3 };
    if (view === 'fern') { const m = FERN[1]; return { p: FERN_TIP, r: Math.hypot(m.a, m.c), th: Math.atan2(m.c, m.a) / DEG, lz0: 1.3 }; }
    if (view === 'tree') { const T = treeMaps(P ? P.alpha : 45); return { p: cfix(T.L), r: T.cl, th: P ? P.alpha : 45, lz0: 1.9, map: T.L }; }
    return null;
  }
  // Vergrösserung als Zehnerpotenz
  const magLog = (view, P) => { const E = endless(view, P); return (P.lz || 0) + (E && P.k ? P.k * Math.log10(1 / E.r) : 0); };

  // ── Box-Counting: Punkte der Figur im Einheitsquadrat, gezählt in einem Gitter mit Kästchen der Seite ε ──
  const DIM_FIGS = [['koch', 'Koch-Kurve'], ['sierp', 'Sierpinski-Dreieck'], ['carpet', 'Sierpinski-Teppich'], ['dragon', 'Drachenkurve'], ['line', 'Strecke'], ['square', 'Quadrat (gefüllt)']];
  const DIM_THEO = { koch: [4, 3], sierp: [3, 2], carpet: [8, 3], dragon: [2, Math.SQRT2], line: [2, 2], square: [4, 2] };   // N Teile, Faktor 1/r
  const SAMPLE = new Map();
  function dimSample(fig) {
    if (SAMPLE.has(fig)) return SAMPLE.get(fig);
    let pts = [];
    if (fig === 'koch') { let P = [[0, 0], [1, 0]]; for (let k = 0; k < 8; k++) { const Q = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { const s = kochSplit(P[i + 1], P[i]); Q.push(s[2], s[1], s[0], P[i + 1]); } P = Q; } pts = densify(P, 1 / 4096); pts = pts.map(p => [p[0], p[1] + 0.05]); }
    else if (fig === 'sierp') { const R = rng(3); let x = 0.3, y = 0.2; for (let i = 0; i < 400000; i++) { const v = SIERP0[Math.floor(R() * 3)]; x = (x + v[0]) / 2; y = (y + v[1]) / 2; if (i > 20) pts.push([x, y]); } }
    else if (fig === 'carpet') { const R = rng(5); let x = 0.3, y = 0.2; for (let i = 0; i < 600000; i++) { const v = CARPET_PTS[Math.floor(R() * 8)]; x += (v[0] - x) * 2 / 3; y += (v[1] - y) * 2 / 3; if (i > 20) pts.push([x, y]); } }
    else if (fig === 'dragon') { const P = dragonPts(16).map(p => [p[0] * 0.66 + 0.25, p[1] * 0.66 + 0.33]); pts = densify(P, 1 / 4096); }
    else if (fig === 'line') pts = densify([[0, 0.5], [1, 0.5]], 1 / 8192);
    else { const N = 512; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) pts.push([(i + 0.5) / N, (j + 0.5) / N]); }
    SAMPLE.set(fig, pts); return pts;
  }
  function densify(P, h) { const out = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / h)); for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } out.push(P[P.length - 1]); return out; }
  // Kästchen der Seite 1/m, die mindestens einen Punkt enthalten (Schlüssel i·m + j)
  function boxes(fig, m) { const S = new Set(); dimSample(fig).forEach(p => { const i = Math.min(m - 1, Math.max(0, Math.floor(p[0] * m))), j = Math.min(m - 1, Math.max(0, Math.floor(p[1] * m))); S.add(i * m + j); }); return S; }
  const DIM_M = [2, 4, 8, 16, 32, 64, 128];
  function dimTable(fig) { return DIM_M.map(m => ({ m, eps: 1 / m, N: boxes(fig, m).size })); }
  // Ausgleichsgerade durch (ln(1/ε), ln N) der feineren Kästchen (m ≥ 8): Steigung = geschätzte Dimension
  function dimFit(T) { const P = T.filter(r => r.m >= 8).map(r => [Math.log(r.m), Math.log(r.N)]), n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n; let sxy = 0, sxx = 0; P.forEach(p => { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) * (p[0] - mx); }); const D = sxy / sxx; return { D, q: my - D * mx, pts: P }; }
  const simDim = fig => { const t = DIM_THEO[fig]; return Math.log(t[0]) / Math.log(t[1]); };

  // ───────────────────────── Rechenwege ─────────────────────────
  const mkSt = () => { const st = []; const f = k => s => { st.push({ k, s }); }; return { st, h: f('h'), p: f('p'), e: f('e'), res: f('res'), note: f('note') }; };
  const pw = (b, n) => b + '^{' + n + '}';
  const zt = (x, y, d) => { d = d === undefined ? 4 : d; const a = fmt(x, d), b = fmt(Math.abs(y), d), im = (b === '1' ? '' : b) + 'i'; if (b === '0') return a; if (a === '0') return (y < 0 ? '-' : '') + im; return a + (y < 0 ? '-' : '+') + im; };
  const stageTxt = n => (n === 'inf' ? '\\infty' : String(n));
  function magTex(L) { const e = Math.floor(L + 1e-9), m = Math.pow(10, L - e); return (m >= 9.995 ? '10^{' + (e + 1) + '}' : (Math.abs(m - 1) < 0.005 ? '' : fmt(m, 2) + '\\cdot ') + '10^{' + e + '}').replace(/^10\^\{0\}$/, '1'); }

  function docKoch(P) {
    const B = mkSt(), n = P.n === 'inf' ? null : P.n;
    B.p('Start ist ein gleichseitiges Dreieck mit der Seite $s=1$. In jedem Schritt wird jede Strecke gedrittelt und über dem mittleren Drittel ein gleichseitiges Dreieck aufgesetzt; das mittlere Drittel fällt weg.');
    B.h('Anzahl und Länge der Strecken');
    B.p('Aus jeder Strecke werden 4 Strecken, jede ist $\\frac{1}{3}$ so lang.');
    B.e('N_n=3\\cdot 4^n,\\qquad s_n=\\left(\\frac{1}{3}\\right)^n');
    B.h('Umfang');
    B.e('U_n=N_n\\cdot s_n=3\\cdot\\left(\\frac{4}{3}\\right)^n');
    if (n !== null) { const S = kochStats(n); B.e('U_{' + n + '}=3\\cdot\\left(\\frac{4}{3}\\right)^{' + n + '}' + (n <= 1 ? '=' : '\\approx ') + fmt(S.U, 4)); }
    B.p('Wegen $\\frac{4}{3}>1$ wächst der Umfang über alle Grenzen: $U_n\\to\\infty$.');
    B.h('Fläche');
    B.p('Im Schritt $k$ kommen $3\\cdot 4^{k-1}$ neue Dreiecke dazu, jedes mit $\\frac{1}{9^k}$ der Fläche $A_0=\\frac{\\sqrt3}{4}$ des Startdreiecks:');
    B.e('A_n=A_0\\left(1+\\frac{3}{9}+\\frac{3\\cdot 4}{9^2}+\\ldots+\\frac{3\\cdot 4^{n-1}}{9^n}\\right)');
    if (n !== null) { const S = kochStats(n); B.e('A_{' + n + '}' + (n === 0 ? '=' : '\\approx ') + fmt(S.A / S.A0, 4) + '\\cdot A_0\\approx ' + fmt(S.A, 4)); }
    B.p('Die neuen Teile bilden eine geometrische Reihe mit $q=\\frac{4}{9}<1$. Ihr Grenzwert ist endlich:');
    B.e('A_\\infty=A_0\\left(1+\\frac{\\frac{1}{3}}{1-\\frac{4}{9}}\\right)=A_0\\cdot\\frac{8}{5}\\approx ' + fmt(8 / 5 * SQ3 / 4, 4));
    B.h('Selbstähnlichkeit');
    B.p('Jede der drei Kanten besteht aus 4 Kopien von sich selbst, verkleinert mit dem Faktor $\\frac{1}{3}$. Darum sieht man beim Hineinzoomen in eine Ecke nach jeder Vergrösserung um den Faktor 3 dasselbe Bild.');
    B.e('D=\\frac{\\log 4}{\\log 3}\\approx ' + fmt(Math.log(4) / Math.log(3), 4));
    B.res(n === null ? 'Grenzfigur: unendlicher Umfang, endliche Fläche $\\frac{8}{5}A_0$' : 'Stufe ' + n + ': $N=' + kochStats(n).N + '$ Strecken, $U\\approx ' + fmt(kochStats(n).U, 3) + '$');
    return { title: 'Koch-Schneeflocke', st: B.st };
  }
  function docSierp(P) {
    const B = mkSt(), n = P.n === 'inf' ? null : P.n, car = P.fig === 'carpet';
    if (P.mode === 'chaos') {
      B.p(car ? 'Chaos-Spiel für den Teppich: 8 feste Punkte (die Ecken und die Seitenmitten des Quadrats). Wähle zufällig einen davon und gehe von der aktuellen Lage $\\frac{2}{3}$ des Weges dorthin.' : 'Chaos-Spiel: Wähle zufällig eine der drei Ecken und gehe von der aktuellen Lage die Hälfte des Weges dorthin. Wiederhole das sehr oft.');
      const C = chaos(P.fig, 3, P.seed, [P.px, P.py]), fr = car ? '\\frac{2}{3}' : '\\frac{1}{2}', pt = (x, y) => '(' + fmt(x, 3) + '\\,|\\,' + fmt(y, 3) + ')';
      B.h('Die ersten Schritte');
      B.e('P_0=' + pt(P.px, P.py));
      let x0 = P.px, y0 = P.py;
      for (let i = 0; i < 3; i++) {
        const v = C.V[C.pick[i]], x1 = C.pts[2 * i], y1 = C.pts[2 * i + 1];
        B.e('P_{' + (i + 1) + '}=P_{' + i + '}+' + fr + '\\left(E-P_{' + i + '}\\right)\\approx' + pt(x0, y0) + '+' + fr + '\\cdot\\left(' + pt(v[0], v[1]) + '-' + pt(x0, y0) + '\\right)\\approx' + pt(x1, y1));
        x0 = x1; y0 = y1;
      }
      B.p('Obwohl jeder Schritt zufällig ist, entsteht immer dieselbe Figur: Jeder Schritt bildet die ganze Figur genau auf eines ihrer Teilstücke ab. Darum kommen die Punkte der Figur nach wenigen Schritten beliebig nahe und bleiben dort.');
      B.res('Nach vielen Schritten entsteht ' + (car ? 'der Sierpinski-Teppich' : 'das Sierpinski-Dreieck') + ', ganz ohne Konstruktion');
      return { title: 'Chaos-Spiel', st: B.st };
    }
    if (car) {
      B.p('Start ist das Einheitsquadrat. In jedem Schritt wird jedes Quadrat in 9 gleiche Teile zerlegt, und das mittlere fällt weg.');
      B.e('N_n=8^n,\\qquad s_n=\\left(\\frac{1}{3}\\right)^n');
      B.h('Fläche');
      B.p('Von jedem Quadrat bleiben $\\frac{8}{9}$ übrig:');
      B.e('A_n=\\left(\\frac{8}{9}\\right)^n');
      if (n !== null) B.e('A_{' + n + '}=\\left(\\frac{8}{9}\\right)^{' + n + '}' + (n <= 1 ? '=' : '\\approx ') + fmt(carpetStats(n).A, 4));
      B.p('Wegen $\\frac{8}{9}<1$ geht die Fläche gegen 0, obwohl unendlich viele Löcher entstehen.');
      B.e('D=\\frac{\\log 8}{\\log 3}\\approx ' + fmt(Math.log(8) / Math.log(3), 4));
      B.res(n === null ? 'Grenzfigur: Fläche 0, Dimension ' + fmt(Math.log(8) / Math.log(3), 3) : 'Stufe ' + n + ': $' + carpetStats(n).N + '$ Quadrate, Fläche $\\approx ' + fmt(carpetStats(n).A, 3) + '$');
      return { title: 'Sierpinski-Teppich', st: B.st };
    }
    B.p('Start ist ein gleichseitiges Dreieck mit der Seite 1. In jedem Schritt werden die Seitenmitten jedes Dreiecks verbunden, und das mittlere Dreieck fällt weg.');
    B.e('N_n=3^n,\\qquad s_n=\\left(\\frac{1}{2}\\right)^n');
    B.h('Fläche');
    B.p('Von jedem Dreieck bleiben $\\frac{3}{4}$ übrig:');
    B.e('A_n=\\left(\\frac{3}{4}\\right)^n\\cdot A_0,\\qquad A_0=\\frac{\\sqrt3}{4}');
    if (n !== null) B.e('A_{' + n + '}=\\left(\\frac{3}{4}\\right)^{' + n + '}\\cdot\\frac{\\sqrt3}{4}' + (n === 0 ? '\\approx ' : '\\approx ') + fmt(sierpStats(n).A, 4));
    B.h('Umfang aller Dreiecke');
    B.e('U_n=3^n\\cdot 3\\cdot\\left(\\frac{1}{2}\\right)^n=3\\cdot\\left(\\frac{3}{2}\\right)^n');
    if (n !== null) B.e('U_{' + n + '}=3\\cdot\\left(\\frac{3}{2}\\right)^{' + n + '}' + (n <= 1 ? '=' : '\\approx ') + fmt(sierpStats(n).U, 4));
    B.p('Die Fläche geht gegen 0, der Umfang wächst über alle Grenzen.');
    B.e('D=\\frac{\\log 3}{\\log 2}\\approx ' + fmt(Math.log(3) / Math.log(2), 4));
    B.res(n === null ? 'Grenzfigur: Fläche 0, unendlicher Umfang' : 'Stufe ' + n + ': $' + sierpStats(n).N + '$ Dreiecke, Fläche $\\approx ' + fmt(sierpStats(n).A, 3) + '$');
    return { title: 'Sierpinski-Dreieck', st: B.st };
  }
  function docMandel(P, julia) {
    const B = mkSt(), c = julia ? [P.cr, P.ci] : [P.cr, P.ci], z0 = julia ? [P.zr, P.zi] : [0, 0];
    if (julia) B.p('Für die Julia-Menge ist $c$ fest. Man startet bei einem Punkt $z_0$ der Ebene und wendet immer wieder $z\\mapsto z^2+c$ an. Bleibt die Folge beschränkt, gehört $z_0$ zur (gefüllten) Julia-Menge.');
    else B.p('Für jeden Punkt $c$ der Ebene startet man bei $z_0=0$ und wendet immer wieder $z\\mapsto z^2+c$ an. Bleibt die Folge beschränkt, gehört $c$ zur Mandelbrot-Menge.');
    B.e('c=' + zt(c[0], c[1]) + (julia ? ',\\qquad z_0=' + zt(z0[0], z0[1]) : ''));
    B.p('Mit $z=x+yi$ gilt $z^2=x^2-y^2+2xy\\,i$.');
    const O = orbit(z0, c, 60), K = Math.min(6, O.length - 1), abs = [];
    let esc = -1; for (let i = 0; i < O.length; i++) if (Math.hypot(O[i][0], O[i][1]) > 2) { esc = i; break; }
    for (let i = 1; i <= K; i++) {
      const p = O[i - 1], q = O[i];
      if (Math.abs(q[0]) > 1e6 || Math.abs(q[1]) > 1e6) { B.p('Die Zahlen werden riesig.'); break; }
      B.e('z_{' + i + '}=' + (i === 1 && !julia ? '0^2' : '(' + zt(p[0], p[1], 3) + ')^2') + '+c\\approx ' + zt(q[0], q[1], 3));
      abs.push('$|z_{' + i + '}|\\approx ' + fmt(Math.hypot(q[0], q[1]), 3) + '$');
      if (esc >= 0 && esc <= i) break;
    }
    if (abs.length) B.p('Beträge: ' + abs.join(', ') + (esc < 0 || esc > K ? ', …' : ''));
    B.h('Entscheidung');
    B.p('Ist einmal $|z_k|>2$, wachsen die Beträge danach über alle Grenzen: Der Punkt gehört nicht dazu.');
    const it = escape(z0[0], z0[1], c[0], c[1], 1000);
    if (esc >= 0) B.res('$|z_{' + esc + '}|>2$: ' + (julia ? '$z_0$ gehört nicht zur Julia-Menge' : '$c$ gehört nicht zur Mandelbrot-Menge'));
    else if (it < 0) B.res('Nach 1000 Schritten ist immer noch $|z_k|\\le 2$: ' + (julia ? '$z_0$ gehört (sehr wahrscheinlich) zur gefüllten Julia-Menge' : '$c$ gehört (sehr wahrscheinlich) zur Mandelbrot-Menge'));
    else B.res('$|z_k|>2$ erst nach ' + Math.floor(it) + ' Schritten: ' + (julia ? '$z_0$ gehört nicht dazu, liegt aber nahe am Rand' : '$c$ gehört nicht dazu, liegt aber nahe am Rand'));
    if (julia) B.note('Zusammenhang: Liegt $c$ in der Mandelbrot-Menge, ist die Julia-Menge zusammenhängend; sonst zerfällt sie in unendlich viele Punkte («Staub»).');
    else B.note('Die Farben aussen zeigen, wie schnell $|z_k|$ die Grenze 2 überschreitet.' + ((P.lz || 0) > 0.05 ? ' Die Ansicht ist $' + magTex(P.lz) + '$-fach vergrössert; ab $10^{13}$ reicht die Rechengenauigkeit nicht mehr.' : ''));
    return { title: julia ? 'Julia-Menge' : 'Mandelbrot-Menge', st: B.st };
  }
  function docTree(P) {
    const B = mkSt(), n = P.n === 'inf' ? null : P.n, a = P.alpha, ca = Math.cos(a * DEG), sa = Math.sin(a * DEG);
    B.p('Auf die obere Seite eines Quadrats (Seite 1) setzt man ein rechtwinkliges Dreieck mit dem Winkel $\\alpha$ links unten. Auf seinen Katheten stehen wieder Quadrate, und so weiter.');
    B.e('\\alpha=' + fmt(a, 2) + '^\\circ:\\qquad a=\\cos\\alpha\\approx ' + fmt(ca, 4) + ',\\qquad b=\\sin\\alpha\\approx ' + fmt(sa, 4));
    B.h('Satz des Pythagoras');
    B.e('a^2+b^2=\\cos^2\\alpha+\\sin^2\\alpha=1');
    B.p('Die beiden neuen Quadrate haben zusammen dieselbe Fläche wie das alte. Darum hat jede Stufe die Gesamtfläche 1.');
    if (n !== null) B.e('N_{' + n + '}=2^{' + (n + 1) + '}-1=' + (Math.pow(2, n + 1) - 1) + ',\\qquad A_{' + n + '}=' + (n + 1) + '\\cdot 1=' + (n + 1));
    B.p('Die Fläche aller Quadrate zusammen (Überlappungen doppelt gezählt) wächst mit jeder Stufe um 1, die Quadrate werden immer kleiner:');
    if (n !== null) B.e('s_{\\max}=' + pw('\\max(a,b)', n) + '\\approx ' + fmt(Math.pow(Math.max(ca, sa), n), 4));
    B.p('Der linke Ast ist eine Kopie des ganzen Baums, verkleinert mit $a$ und gedreht um $\\alpha$. Beim endlosen Zoomen in den Wirbel ganz links wiederholt sich das Bild nach jeder Vergrösserung um $\\frac{1}{a}$, jedes Mal um $\\alpha$ gedreht.');
    B.res(n === null ? 'Baum ohne Ende: jede Stufe hat die Fläche 1' : 'Stufe ' + n + ': $' + (Math.pow(2, n + 1) - 1) + '$ Quadrate');
    return { title: 'Pythagoras-Baum', st: B.st };
  }
  function docDragon(P) {
    const B = mkSt(), n = P.n === 'inf' ? null : P.n;
    B.p('Falte einen Papierstreifen immer wieder in der Mitte, stets in dieselbe Richtung, und klappe ihn dann so auf, dass jeder Knick ein rechter Winkel ist: Es entsteht die Drachenkurve.');
    B.p('Rechnerisch: Jede Strecke wird durch zwei Strecken ersetzt, die mit ihr ein rechtwinklig-gleichschenkliges Dreieck bilden, abwechselnd nach rechts und nach links.');
    B.e('N_n=2^n,\\qquad s_n=\\left(\\frac{1}{\\sqrt2}\\right)^n,\\qquad L_n=N_n\\cdot s_n=\\left(\\sqrt2\\right)^n');
    if (n !== null) B.e('L_{' + n + '}=\\left(\\sqrt2\\right)^{' + n + '}' + (n % 2 === 0 ? '=' : '\\approx ') + fmt(Math.pow(Math.SQRT2, n), 4));
    if (n !== null && n >= 1) B.p('Knicke der Stufe ' + Math.min(n, 5) + ' (R rechts, L links): $\\mathrm{' + dragonTurns(Math.min(n, 5)).slice(0, 31) + '}$');
    B.p('Die Kurve überkreuzt sich nie, berührt sich aber in Ecken. Mit wachsendem $n$ füllt sie eine Fläche aus:');
    B.e('D=\\frac{\\log 2}{\\log\\sqrt2}=2');
    B.res(n === null ? 'Grenzfigur: unendlich lange Kurve, die eine Fläche ausfüllt' : 'Stufe ' + n + ': $2^{' + n + '}=' + Math.pow(2, n) + '$ Strecken');
    return { title: 'Drachenkurve', st: B.st };
  }
  function docFern(P) {
    const B = mkSt(), j = P.map;
    B.p('Der Farn entsteht aus vier affinen Abbildungen $f(x,y)=(a x+b y+e,\\;c x+d y+f)$. Im Chaos-Spiel wird in jedem Schritt eine davon zufällig gewählt, mit den Wahrscheinlichkeiten $p$.');
    FERN.forEach((m, i) => B.e('f_{' + (i + 1) + '}:\\ (x,y)\\mapsto(' + fmt(m.a, 2) + 'x' + (m.b < 0 ? '' : '+') + fmt(m.b, 2) + 'y+' + fmt(m.e, 2) + ',\\ ' + fmt(m.c, 2) + 'x' + (m.d < 0 ? '' : '+') + fmt(m.d, 2) + 'y+' + fmt(m.f, 2) + '),\\quad p=' + fmt(m.p, 2)));
    const m = FERN[j], x = P.px, y = P.py, q = affApply(m, x, y);
    B.h('Ein Schritt mit $f_{' + (j + 1) + '}$ (' + m.nm + ')');
    B.e('x\'=' + fmt(m.a, 2) + '\\cdot' + fmt(x, 3) + (m.b < 0 ? '' : '+') + fmt(m.b, 2) + '\\cdot' + fmt(y, 3) + '+' + fmt(m.e, 2) + '\\approx ' + fmt(q[0], 4));
    B.e('y\'=' + fmt(m.c, 2) + '\\cdot' + fmt(x, 3) + (m.d < 0 ? '' : '+') + fmt(m.d, 2) + '\\cdot' + fmt(y, 3) + '+' + fmt(m.f, 2) + '\\approx ' + fmt(q[1], 4));
    B.p('$f_2$ verkleinert den ganzen Farn auf etwa 85 % und dreht ihn leicht: Der Farn ohne sein unterstes Blattpaar ist wieder ein Farn. Ihr fester Punkt ist die Spitze:');
    B.e('S\\approx(' + fmt(FERN_TIP[0], 4) + '\\,|\\,' + fmt(FERN_TIP[1], 4) + ')');
    B.res('$f_{' + (j + 1) + '}(' + fmt(x, 2) + '\\,|\\,' + fmt(y, 2) + ')\\approx(' + fmt(q[0], 3) + '\\,|\\,' + fmt(q[1], 3) + ')$');
    return { title: 'Barnsley-Farn', st: B.st };
  }
  function docDim(P) {
    const B = mkSt(), fig = P.fig, T = dimTable(fig), r = T.find(q => q.m === P.m) || T[2], F = dimFit(T), th = DIM_THEO[fig], nm = (DIM_FIGS.find(q => q[0] === fig) || ['', ''])[1];
    B.p('Man legt ein Gitter aus Kästchen der Seite $\\varepsilon$ über die Figur und zählt die Kästchen $N(\\varepsilon)$, die etwas von ihr enthalten. Halbiert man $\\varepsilon$, so wächst $N$ ungefähr um den Faktor $2^D$:');
    B.e('N(\\varepsilon)\\approx C\\cdot\\left(\\frac{1}{\\varepsilon}\\right)^D\\quad\\Rightarrow\\quad \\ln N\\approx \\ln C+D\\cdot\\ln\\frac{1}{\\varepsilon}');
    B.h('Zählung');
    B.e('\\varepsilon=\\frac{1}{' + r.m + '}:\\qquad N=' + r.N);
    const r2 = T.find(q => q.m === r.m * 2);
    if (r2) B.e('\\frac{\\ln N(\\frac{1}{' + r2.m + '})-\\ln N(\\frac{1}{' + r.m + '})}{\\ln ' + r2.m + '-\\ln ' + r.m + '}=\\frac{\\ln ' + r2.N + '-\\ln ' + r.N + '}{\\ln 2}\\approx ' + fmt(Math.log(r2.N / r.N) / Math.LN2, 3));
    B.p('Die Steigung der Ausgleichsgeraden durch die Punkte $\\left(\\ln\\frac{1}{\\varepsilon}\\,|\\,\\ln N\\right)$ (Kästchen ab $\\varepsilon=\\frac{1}{8}$) ist die Box-Counting-Dimension:');
    B.e('D_{\\mathrm{Box}}\\approx ' + fmt(F.D, 3));
    B.h('Vergleich mit der Selbstähnlichkeit');
    if (fig === 'line' || fig === 'square') B.p(fig === 'line' ? 'Eine Strecke besteht aus 2 halb so langen Strecken.' : 'Ein Quadrat besteht aus 4 halb so grossen Quadraten.');
    else B.p('Die Figur besteht aus $N=' + th[0] + '$ Kopien, verkleinert mit dem Faktor $r=' + (fig === 'dragon' ? '\\frac{1}{\\sqrt2}' : '\\frac{1}{' + th[1] + '}') + '$.');
    B.e('D=\\frac{\\log N}{\\log\\frac{1}{r}}=\\frac{\\log ' + th[0] + '}{\\log ' + (fig === 'dragon' ? '\\sqrt2' : th[1]) + '}' + (Number.isInteger(simDim(fig) + 1e-12) && Math.abs(simDim(fig) - Math.round(simDim(fig))) < 1e-9 ? '=' + Math.round(simDim(fig)) : '\\approx ' + fmt(simDim(fig), 4)));
    B.res(nm + ': $D_{\\mathrm{Box}}\\approx ' + fmt(F.D, 2) + '$, aus der Selbstähnlichkeit $D' + (Math.abs(simDim(fig) - Math.round(simDim(fig))) < 1e-9 ? '=' + Math.round(simDim(fig)) : '\\approx ' + fmt(simDim(fig), 3)) + '$');
    if (fig === 'dragon') B.note('Die Kurve selbst hat die Dimension 2; ihr Rand allein hätte etwa 1.52.');
    return { title: 'Fraktale Dimension', st: B.st };
  }
  function doc(view, P) {
    if (view === 'koch') return docKoch(P); if (view === 'sierp') return docSierp(P); if (view === 'mandel') return docMandel(P, false);
    if (view === 'julia') return docMandel(P, true); if (view === 'tree') return docTree(P); if (view === 'dragon') return docDragon(P);
    if (view === 'fern') return docFern(P); if (view === 'dim') return docDim(P); return null;
  }

  // ───────────────────────── LaTeX (Bild) ─────────────────────────
  // Geometrische Fraktale als L-System (TikZ-Bibliothek lindenmayersystems): kurz, die Stufe lässt sich von Hand ändern.
  // Mandelbrot, Julia: Bild aus «📷 JPEG» einbinden (ein Bild aus Millionen Rechnungen lässt sich nicht als TikZ schreiben).
  const head = (P, view, nm) => '% ' + nm + ' aus J\\sqrt{10}' + (P && (P.lz || P.k) ? ' — im Programm ' + magTex(magLog(view, P)).replace(/\\cdot /, '·') + '-fach vergrössert; hier das ganze Grundbild' : '') + '\n';
  function texLsys(name, rules, axiom, angle, order, step, col, rot, extra) {
    return '% benötigt \\usetikzlibrary{lindenmayersystems}\n\\pgfdeclarelindenmayersystem{' + name + '}{' + (name === 'Sierpinski' ? '\\symbol{G}{\\pgflsystemdrawforward}' : '') + rules.map(r => '\\rule{' + r + '}').join('') + '}\n' +
      '\\begin{tikzpicture}\n  \\draw[' + col + ', line join=round' + (extra || '') + '] [rotate=' + rot + '] [l-system={' + name + ', axiom=' + axiom + ', order=' + order + ', step=' + step + ', angle=' + angle + '}] lindenmayer system;\n\\end{tikzpicture}\n';
  }
  function tex(view, P) {
    const nm = { koch: 'Koch-Schneeflocke', sierp: P.fig === 'carpet' ? 'Sierpinski-Teppich' : 'Sierpinski-Dreieck', mandel: 'Mandelbrot-Menge', julia: 'Julia-Menge', tree: 'Pythagoras-Baum', dragon: 'Drachenkurve', fern: 'Barnsley-Farn', dim: 'Fraktale Dimension' }[view];
    const n = P.n === 'inf' ? 5 : Math.min(+P.n || 0, 5), ord = '% Stufe: order=… (Stufe ' + (P.n === 'inf' ? '∞ – hier 5' : P.n) + '; grösser als 6 wird langsam)\n';
    if (view === 'koch') { const st = 8 / Math.pow(3, n); return head(P, view, nm) + ord + texLsys('Koch', ['F -> F-F++F-F'], 'F++F++F', 60, n, fmt(st, 5) + 'cm', 'blue!70!black, fill=blue!8', 0); }
    if (view === 'sierp' && P.fig !== 'carpet' && P.mode !== 'chaos') { const st = 8 / Math.pow(2, n); return head(P, view, nm) + ord + texLsys('Sierpinski', ['F -> F-G+F+G-F', 'G -> GG'], 'F-G-G', 120, n, fmt(st, 5) + 'cm', 'blue!70!black', 180); }
    if (view === 'sierp' && P.fig === 'carpet' && P.mode !== 'chaos') {
      const k = Math.min(n, 3), L = []; (function rec(x, y, s, d) { if (d === 0) return; const t = s / 3; L.push('  \\fill[white] (' + fmt(x + t, 4) + ',' + fmt(y + t, 4) + ') rectangle ++(' + fmt(t, 4) + ',' + fmt(t, 4) + ');'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) rec(x + i * t, y + j * t, t, d - 1); })(0, 0, 8, k);
      return head(P, view, nm) + '% Stufe ' + k + ' (Löcher als weisse Quadrate)\n\\begin{tikzpicture}\n  \\fill[blue!70!black] (0,0) rectangle (8,8);\n' + L.join('\n') + '\n\\end{tikzpicture}\n';
    }
    if (view === 'sierp' && P.mode === 'chaos') return head(P, view, nm) + texChaos(P.fig === 'carpet');
    if (view === 'dragon') { const st = 8 / Math.pow(Math.SQRT2, Math.min(n + 4, 12)); return head(P, view, nm) + '% Stufe: order=… (hier ' + Math.min(n + 4, 12) + ')\n' + texLsys('Drache', ['X -> X+YF+', 'Y -> -FX-Y'], 'FX', 90, Math.min(n + 4, 12), fmt(st, 5) + 'cm', 'blue!70!black', 0); }
    if (view === 'tree') {
      const T = treeMaps(P.alpha), k = Math.min(n, 6), L = [];
      (function rec(M, d) { const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(z => capp(M, z)).map(p => '(' + fmt(p[0] * 1.6, 3) + ',' + fmt(p[1] * 1.6, 3) + ')'); L.push('  \\filldraw[fill=green!' + Math.max(15, 60 - 7 * d) + '!brown, draw=black!60] ' + q.join(' -- ') + ' -- cycle;'); if (d < k) { rec(ccomp(M, T.L), d + 1); rec(ccomp(M, T.R), d + 1); } })({ a: [1, 0], b: [0, 0] }, 0);
      return head(P, view, nm) + '% Winkel α = ' + fmt(P.alpha, 2) + '°, Stufe ' + k + ' (' + L.length + ' Quadrate)\n\\begin{tikzpicture}[line width=0.3pt]\n' + L.join('\n') + '\n\\end{tikzpicture}\n';
    }
    if (view === 'fern') return head(P, view, nm) + texFern();
    if (view === 'mandel' || view === 'julia') {
      const h = HOME[view].h / Math.pow(10, P.lz || 0);
      return head(P, view, nm) + '% Bild mit «📷 JPEG» speichern und als ' + (view === 'mandel' ? 'mandelbrot' : 'julia') + '.jpg neben die .tex-Datei legen.\n% Ausschnitt: Mitte ' + fmt(P.cx, 15) + (P.cy < 0 ? ' − ' : ' + ') + fmt(Math.abs(P.cy), 15) + 'i, halbe Höhe ' + h.toExponential(3) + (view === 'julia' ? ', c = ' + fmt(P.cr, 6) + (P.ci < 0 ? ' − ' : ' + ') + fmt(Math.abs(P.ci), 6) + 'i' : '') + '\n' +
        '\\begin{tikzpicture}\n  \\node[anchor=south west, inner sep=0] (bild) at (0,0) {\\includegraphics[width=12cm]{' + (view === 'mandel' ? 'mandelbrot' : 'julia') + '.jpg}};\n  \\node[anchor=north west, font=\\small] at (bild.south west) {' + (view === 'mandel' ? 'Mandelbrot-Menge' : 'Julia-Menge zu $c=' + zt(P.cr, P.ci) + '$') + (P.lz ? ', Vergrösserung $' + magTex(P.lz) + '$' : '') + '};\n\\end{tikzpicture}\n';
    }
    if (view === 'dim') {
      const T = dimTable(P.fig), F = dimFit(T), s = 1.4, X = v => fmt(v * s, 3), Y = v => fmt(v * s * 0.55, 3), xm = Math.log(128) + 0.4, ym = Math.log(Math.max(...T.map(r => r.N))) + 0.5;
      return '% Box-Counting: ln N über ln(1/ε) für ' + (DIM_FIGS.find(q => q[0] === P.fig) || ['', ''])[1] + '\n\\begin{tikzpicture}\n  \\draw[->] (0,0) -- (' + X(xm) + ',0) node[right] {$\\ln\\frac{1}{\\varepsilon}$};\n  \\draw[->] (0,0) -- (0,' + Y(ym) + ') node[above] {$\\ln N$};\n' +
        T.map(r => '  \\fill[blue!70!black] (' + X(Math.log(r.m)) + ',' + Y(Math.log(r.N)) + ') circle (2pt);').join('\n') + '\n' +
        '  \\draw[red!70!black, thick] (' + X(Math.log(4)) + ',' + Y(F.q + F.D * Math.log(4)) + ') -- (' + X(Math.log(128)) + ',' + Y(F.q + F.D * Math.log(128)) + ') node[right, font=\\small] {Steigung $D\\approx ' + fmt(F.D, 2) + '$};\n\\end{tikzpicture}\n';
    }
    return '';
  }
  // Chaos-Spiel und Farn direkt in TikZ: Zufallspunkte mit pgfmath (dauert beim Übersetzen einige Sekunden)
  function texChaos(car) {
    return '% Chaos-Spiel: 4000 Punkte (Anzahl unten ändern)\n\\begin{tikzpicture}[x=8cm, y=8cm]\n  \\pgfmathsetseed{7}\n  \\xdef\\px{0.3}\\xdef\\py{0.2}\n' +
      (car ? '  \\def\\ecken{{0,0.5,1,1,1,0.5,0,0}}\\def\\eckenY{{0,0,0,0.5,1,1,1,0.5}}\n  \\foreach \\i in {1,...,4000} {\n    \\pgfmathsetmacro{\\j}{int(8*rnd)}\\pgfmathsetmacro{\\ex}{\\ecken[\\j]}\\pgfmathsetmacro{\\ey}{\\eckenY[\\j]}\n    \\pgfmathsetmacro{\\nx}{\\px+2/3*(\\ex-\\px)}\\pgfmathsetmacro{\\ny}{\\py+2/3*(\\ey-\\py)}\n'
        : '  \\def\\ecken{{0,1,0.5}}\\def\\eckenY{{0,0,0.866025}}\n  \\foreach \\i in {1,...,4000} {\n    \\pgfmathsetmacro{\\j}{int(3*rnd)}\\pgfmathsetmacro{\\ex}{\\ecken[\\j]}\\pgfmathsetmacro{\\ey}{\\eckenY[\\j]}\n    \\pgfmathsetmacro{\\nx}{(\\px+\\ex)/2}\\pgfmathsetmacro{\\ny}{(\\py+\\ey)/2}\n') +
      '    \\xdef\\px{\\nx}\\xdef\\py{\\ny}\n    \\fill[blue!70!black] (\\px,\\py) circle (0.15pt);\n  }\n\\end{tikzpicture}\n';
  }
  function texFern() {
    return '% Barnsley-Farn im Chaos-Spiel: 6000 Punkte (Anzahl unten ändern; dauert beim Übersetzen einige Sekunden)\n\\begin{tikzpicture}[x=1.1cm, y=1.1cm]\n  \\pgfmathsetseed{11}\n  \\xdef\\px{0}\\xdef\\py{0}\n  \\foreach \\i in {1,...,6000} {\n    \\pgfmathsetmacro{\\r}{rnd}\n' +
      '    \\pgfmathsetmacro{\\nx}{\\r<0.01 ? 0 : (\\r<0.86 ? 0.85*\\px+0.04*\\py : (\\r<0.93 ? 0.2*\\px-0.26*\\py : -0.15*\\px+0.28*\\py))}\n' +
      '    \\pgfmathsetmacro{\\ny}{\\r<0.01 ? 0.16*\\py : (\\r<0.86 ? -0.04*\\px+0.85*\\py+1.6 : (\\r<0.93 ? 0.23*\\px+0.22*\\py+1.6 : 0.26*\\px+0.24*\\py+0.44))}\n' +
      '    \\xdef\\px{\\nx}\\xdef\\py{\\ny}\n    \\fill[green!50!black] (\\px,\\py) circle (0.2pt);\n  }\n\\end{tikzpicture}\n';
  }

  return { SQ3, DEG, LZMAX, HOME, KOCH0, kochSplit, kochPts, kochStats, SIERP0, sierpStats, carpetStats, rng, chaos, CARPET_PTS, treeMaps, treeBound, treeRho, treeStats, cmul, capp, ccomp, cfix,
    dragonMid, dragonPts, dragonTurns, dragonStats, FERN, FERN_BOX, FERN_TIP, affApply, fernChaos, escape, inMainBulbs, orbit, autoIt, endless, magLog, magTex,
    DIM_FIGS, DIM_THEO, DIM_M, dimSample, boxes, dimTable, dimFit, simDim, doc, tex, fmt, zt };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { Frac };
