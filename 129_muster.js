// Mathematische Muster – Rechenkern: Fourier-Kreise, Kurven aus Drehungen, Sonnenblume, Einmaleins auf dem Kreis, Primzahlspirale, Spiel des Lebens
// tr92. Ohne DOM; die Szenen stehen in 129b_muster_ui.js.
const Pat = (() => {
  const fmt = (v, d) => (typeof Dif !== 'undefined' ? Dif.fmtT(v, d === undefined ? 4 : d) : String(parseFloat((+v).toFixed(d === undefined ? 4 : d))));
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { const t = a % b; a = b; b = t; } return a; };
  const D2R = Math.PI / 180, TAU = 2 * Math.PI;

  // ───────────── Fourier-Kreise ─────────────
  // Schwingungen: y(t) = Σ c·sin(k·t); Kurven: z(t) = c₀ + Σ c_k·e^{ikt} (diskrete Fourier-Transformation von 512 Punkten)
  const WAVES = ['sq', 'saw', 'tri'], CURVES = ['heart', 'square', 'star'];
  const isWave = f => WAVES.indexOf(f) >= 0;
  function waveTerms(fig, n) {
    const T = [];
    for (let j = 1; T.length < n; j++) {
      if (fig === 'saw') T.push({ k: j, c: 2 * (j % 2 ? 1 : -1) / (Math.PI * j) });
      else { const k = 2 * j - 1; T.push(fig === 'tri' ? { k, c: 8 * ((j - 1) % 2 ? -1 : 1) / (Math.PI * Math.PI * k * k) } : { k, c: 4 / (Math.PI * k) }); }
    }
    return T;
  }
  const waveSum = (fig, n, t) => waveTerms(fig, n).reduce((s, q) => s + q.c * Math.sin(q.k * t), 0);
  function waveTarget(fig, t) {
    const u = ((t % TAU) + TAU) % TAU;
    if (fig === 'sq') return Math.abs(u) < 1e-12 || Math.abs(u - Math.PI) < 1e-12 ? 0 : u < Math.PI ? 1 : -1;
    if (fig === 'saw') { const v = u > Math.PI ? u - TAU : u; return Math.abs(Math.abs(v) - Math.PI) < 1e-12 ? 0 : v / Math.PI; }
    return 2 / Math.PI * Math.asin(Math.sin(t));
  }
  const POLY = {
    square: [[1, 1], [-1, 1], [-1, -1], [1, -1]],
    star: Array.from({ length: 12 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 6, r = i % 2 ? 1 / Math.sqrt(3) : 1; return [r * Math.cos(a), r * Math.sin(a)]; })   // Davidstern (Umriss zweier gleichseitiger Dreiecke)
  };
  function sampleCurve(fig, M) {
    const out = [];
    if (fig === 'heart') { for (let j = 0; j < M; j++) { const t = TAU * j / M, s = Math.sin(t); out.push([16 * s * s * s / 17, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]); } return out; }
    const V = POLY[fig], n = V.length, len = V.map((p, i) => Math.hypot(V[(i + 1) % n][0] - p[0], V[(i + 1) % n][1] - p[1])), L = len.reduce((a, b) => a + b, 0);
    for (let j = 0; j < M; j++) {
      let s = L * j / M, i = 0; while (s > len[i] && i < n - 1) { s -= len[i]; i++; }
      const a = V[i], b = V[(i + 1) % n], q = s / len[i]; out.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]);
    }
    return out;
  }
  const DFT_C = {};
  function curveCoef(fig) {
    if (DFT_C[fig]) return DFT_C[fig];
    const M = 512, Z = sampleCurve(fig, M), C = [];
    for (let k = -M / 2 + 1; k < M / 2; k++) {
      let re = 0, im = 0;
      for (let j = 0; j < M; j++) { const a = -k * TAU * j / M, x = Z[j][0], y = Z[j][1]; re += x * Math.cos(a) - y * Math.sin(a); im += x * Math.sin(a) + y * Math.cos(a); }
      re /= M; im /= M; if (Math.abs(re) < 1e-12) re = 0; if (Math.abs(im) < 1e-12) im = 0;
      C.push({ k, re, im, r: Math.hypot(re, im) });
    }
    const c0 = C.find(q => q.k === 0), T = C.filter(q => q.k !== 0 && q.r > 1e-9).sort((p, q) => q.r - p.r || Math.abs(p.k) - Math.abs(q.k) || q.k - p.k);
    return (DFT_C[fig] = { c0: [c0.re, c0.im], T });
  }
  // Kette der Kreise: Mittelpunkte und Spitze zur Zeit t (Bogenmass); n Kreise
  function chain(fig, n, t) {
    const pts = [];
    if (isWave(fig)) { let x = 0, y = 0; pts.push([0, 0]); waveTerms(fig, n).forEach(q => { x += q.c * Math.cos(q.k * t); y += q.c * Math.sin(q.k * t); pts.push([x, y]); }); return pts; }
    const F = curveCoef(fig); let x = F.c0[0], y = F.c0[1]; pts.push([x, y]);
    F.T.slice(0, n).forEach(q => { const c = Math.cos(q.k * t), s = Math.sin(q.k * t); x += q.re * c - q.im * s; y += q.re * s + q.im * c; pts.push([x, y]); });
    return pts;
  }
  const curveExactN = fig => (fig === 'heart' ? curveCoef('heart').T.length : Infinity);

  // ───────────── Kurven aus Drehungen ─────────────
  function spiroInfo(P) {
    if (P.kind === 'liss') { const g = gcd(P.a, P.b); return { g, T: TAU / g, a: P.a / g, b: P.b / g }; }
    if (P.kind === 'rose') { const g = gcd(P.p, P.q), p = P.p / g, q = P.q / g, odd = p % 2 === 1 && q % 2 === 1; return { g, p, q, odd, petals: odd ? p : 2 * p, T: (odd ? q : 2 * q) * Math.PI }; }
    const g = gcd(P.R, P.r); return { g, T: TAU * P.r / g, lobes: P.R / g, turns: P.r / g };
  }
  // Lissajous-Figur läuft auf derselben Linie hin und zurück, wenn δ ≡ 90° − 90°·a(2m+1)/b (mod 180°) für ein ganzes m (a, b gekürzt)
  function lissBack(P) { const I = spiroInfo(P); for (let m = 0; m < I.b; m++) { const d = 90 - 90 * I.a * (2 * m + 1) / I.b, r = ((P.ph - d) % 180 + 180) % 180; if (r < 1e-9 || 180 - r < 1e-9) return true; } return false; }
  function spiroPt(P, th) {
    if (P.kind === 'liss') return [Math.sin(P.a * th + P.ph * D2R), Math.sin(P.b * th)];
    if (P.kind === 'rose') { const r = Math.cos(P.p / P.q * th); return [r * Math.cos(th), r * Math.sin(th)]; }
    const R = P.R, r = P.r, d = P.d;
    if (P.kind === 'epi') { const w = (R + r) / r; return [(R + r) * Math.cos(th) - d * Math.cos(w * th), (R + r) * Math.sin(th) - d * Math.sin(w * th)]; }
    const w = (R - r) / r; return [(R - r) * Math.cos(th) + d * Math.cos(w * th), (R - r) * Math.sin(th) - d * Math.sin(w * th)];
  }
  function spiroCurve(P, N, upto) {
    const I = spiroInfo(P), T = I.T * (upto === undefined ? 1 : upto), n = Math.max(2, Math.ceil(N * (upto === undefined ? 1 : Math.max(0.001, upto)))), out = [];
    for (let i = 0; i <= n; i++) out.push(spiroPt(P, T * i / n));
    return out;
  }
  const spiroExt = P => (P.kind === 'liss' || P.kind === 'rose' ? 1 : P.kind === 'epi' ? P.R + P.r + P.d : Math.max(P.R, Math.abs(P.R - P.r) + P.d));

  // ───────────── Sonnenblume ─────────────
  const PHI = (1 + Math.sqrt(5)) / 2, GOLD = 360 * (2 - PHI);
  const seed = (k, al) => { const a = k * al * D2R, r = Math.sqrt(k); return [r * Math.cos(a), r * Math.sin(a)]; };
  // Kettenbruch von x (0 < x < 1) und seine Näherungsbrüche p/q
  function contFrac(x, nmax) {
    const a = [], conv = []; let y = x, p0 = 0, q0 = 1, p1 = 1, q1 = 0;
    for (let i = 0; i < (nmax || 12); i++) {
      const ai = Math.floor(y + 1e-9); a.push(ai);
      const p = ai * p1 + p0, q = ai * q1 + q0; conv.push([p, q]); p0 = p1; q0 = q1; p1 = p; q1 = q;
      const f = y - ai; if (Math.abs(f) < 1e-7 || q > 5000) break; y = 1 / f;
    }
    return { a, conv };
  }
  const FIB = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144];

  // ───────────── Einmaleins auf dem Kreis ─────────────
  const modR = (x, n) => { const r = x - n * Math.floor(x / n); return Math.abs(r - n) < 1e-9 ? 0 : r; };
  const circPt = (v, n) => [Math.cos(TAU * v / n), Math.sin(TAU * v / n)];

  // ───────────── Primzahlspirale ─────────────
  const isPrime = z => { if (z < 2 || z !== Math.floor(z)) return false; if (z < 4) return true; if (z % 2 === 0) return false; for (let d = 3; d * d <= z; d += 2) if (z % d === 0) return false; return true; };
  function factor(z) { const f = []; let n = z; for (let d = 2; d * d <= n; d++) while (n % d === 0) { f.push(d); n /= d; } if (n > 1) f.push(n); return f; }
  function uCoord(i) {
    if (i <= 0) return [0, 0];
    const r = Math.ceil((Math.sqrt(i + 1) - 1) / 2), s = (2 * r - 1) * (2 * r - 1), e = i - s, side = Math.floor(e / (2 * r)), o = e % (2 * r);
    return side === 0 ? [r, -r + 1 + o] : side === 1 ? [r - 1 - o, r] : side === 2 ? [-r, r - 1 - o] : [-r + 1 + o, -r];
  }
  function uIndex(x, y) {
    const r = Math.max(Math.abs(x), Math.abs(y)); if (!r) return 0; const s = (2 * r - 1) * (2 * r - 1);
    if (x === r && y > -r) return s + y + r - 1; if (y === r) return s + 2 * r + (r - 1 - x); if (x === -r) return s + 4 * r + (r - 1 - y); return s + 6 * r + (x + r - 1);
  }
  const SIEVE = { n: 0, a: null };
  function sieve(n) {
    if (SIEVE.n >= n) return SIEVE.a; const a = new Uint8Array(n + 1).fill(1); a[0] = 0; if (n >= 1) a[1] = 0;
    for (let i = 2; i * i <= n; i++) if (a[i]) for (let j = i * i; j <= n; j += i) a[j] = 0;
    SIEVE.n = n; SIEVE.a = a; return a;
  }
  const primeCount = (a, b) => { const S = sieve(b); let c = 0; for (let z = Math.max(2, a); z <= b; z++) c += S[z]; return c; };
  // Strahl nach aussen auf der Diagonalen durch die Zelle von z: Werte z, z₁, z₂, … und quadratische Funktion 4j² + b·j + c
  function uRay(z, start, len) {
    const c = uCoord(z - start), sx = c[0] > 0 ? 1 : c[0] < 0 ? -1 : 0, sy = c[1] > 0 ? 1 : c[1] < 0 ? -1 : 0, dx = sx || 1, dy = sy || 1, out = [];
    for (let j = 0; j < (len || 6); j++) out.push(start + uIndex(c[0] + j * dx, c[1] + j * dy));
    const A = (out[2] - 2 * out[1] + out[0]) / 2, B = out[1] - out[0] - A;
    return { vals: out, A, B, C: out[0], dx, dy, x: c[0], y: c[1] };
  }

  // ───────────── Spiel des Lebens ─────────────
  const PAT = {
    blink: ['OOO'], glider: ['.O.', '..O', 'OOO'], lwss: ['O..O.', '....O', 'O...O', '.OOOO'],
    pulsar: ['..OOO...OOO..', '.............', 'O....O.O....O', 'O....O.O....O', 'O....O.O....O', '..OOO...OOO..', '.............', '..OOO...OOO..', 'O....O.O....O', 'O....O.O....O', 'O....O.O....O', '.............', '..OOO...OOO..'],
    rpent: ['.OO', 'OO.', '.O.'],
    gun: ['........................O...........', '......................O.O...........', '............OO......OO............OO', '...........O...O....OO............OO', 'OO........O.....O...OO..............', 'OO........O...O.OO....O.O...........', '..........O.....O.......O...........', '...........O...O....................', '............OO......................']
  };
  const SIZES = { s: [30, 20], m: [48, 32], l: [80, 50] };
  const LMARGIN = 12;
  function rnd(seedN) { let s = (seedN * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  // Anfangszellen (sichtbare Koordinaten)
  function lifeStart(P) {
    const sz = SIZES[P.size] || SIZES.m, w = sz[0], h = sz[1], out = [];
    if (P.pat === 'own') { (P.cells || []).forEach(s => { const q = String(s).split(','), x = +q[0], y = +q[1]; if (x >= 0 && y >= 0 && x < w && y < h) out.push([x, y]); }); return out; }
    if (P.pat === 'rand') { const R = rnd(P.seed || 1); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (R() < 0.3) out.push([x, y]); return out; }
    const A = PAT[P.pat] || PAT.glider, pw = A[0].length, ph = A.length;
    const ox = P.pat === 'gun' ? 2 : P.pat === 'glider' ? 2 : P.pat === 'lwss' ? 2 : Math.floor((w - pw) / 2), oy = P.pat === 'gun' ? 2 : P.pat === 'glider' ? 2 : Math.floor((h - ph) / 2);
    A.forEach((row, y) => { for (let x = 0; x < pw; x++) if (row[x] === 'O' && x + ox < w && y + oy < h) out.push([x + ox, y + oy]); });
    return out;
  }
  function lifeStep(a, W, H, wrap) {
    const b = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; let xx = x + dx, yy = y + dy;
        if (wrap) { xx = (xx + W) % W; yy = (yy + H) % H; } else if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        n += a[yy * W + xx];
      }
      const v = a[y * W + x]; b[y * W + x] = v ? (n === 2 || n === 3 ? 1 : 0) : (n === 3 ? 1 : 0);
    }
    return b;
  }
  const LIFE_C = { key: '', gens: null, W: 0, H: 0, m: 0 };
  // Gesamtgitter (mit unsichtbarem Rand, wenn die Welt nicht zusammenhängt); liefert Generationen 0 … g
  function lifeRun(P, g) {
    const sz = SIZES[P.size] || SIZES.m, wrap = !!P.wrap, m = wrap ? 0 : LMARGIN, W = sz[0] + 2 * m, H = sz[1] + 2 * m;
    const key = [P.size, P.pat, wrap ? 1 : 0, P.seed, P.pat === 'own' ? (P.cells || []).join(';') : ''].join('|');
    if (LIFE_C.key !== key) { const a = new Uint8Array(W * H); lifeStart(P).forEach(c => { a[(c[1] + m) * W + c[0] + m] = 1; }); LIFE_C.key = key; LIFE_C.gens = [a]; LIFE_C.W = W; LIFE_C.H = H; LIFE_C.m = m; LIFE_C.wrap = wrap; }
    while (LIFE_C.gens.length <= g) LIFE_C.gens.push(lifeStep(LIFE_C.gens[LIFE_C.gens.length - 1], W, H, wrap));
    return LIFE_C;
  }
  // sichtbare lebende Zellen der Generation g
  function lifeCells(P, g) {
    const L = lifeRun(P, g), a = L.gens[g], sz = SIZES[P.size] || SIZES.m, out = [];
    for (let y = 0; y < sz[1]; y++) for (let x = 0; x < sz[0]; x++) if (a[(y + L.m) * L.W + x + L.m]) out.push([x, y]);
    return out;
  }
  function lifeNext(P, g) {
    const L = lifeRun(P, g + 1), a = L.gens[g], b = L.gens[g + 1], sz = SIZES[P.size] || SIZES.m, born = [], die = [];
    for (let y = 0; y < sz[1]; y++) for (let x = 0; x < sz[0]; x++) { const i = (y + L.m) * L.W + x + L.m; if (!a[i] && b[i]) born.push([x, y]); if (a[i] && !b[i]) die.push([x, y]); }
    return { born, die };
  }
  const neigh = (P, g, x, y) => { const L = lifeRun(P, g), a = L.gens[g]; let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; let xx = x + L.m + dx, yy = y + L.m + dy; if (L.wrap) { xx = (xx + L.W) % L.W; yy = (yy + L.H) % L.H; } else if (xx < 0 || yy < 0 || xx >= L.W || yy >= L.H) continue; n += a[yy * L.W + xx]; } return n; };
  // Wiederholt sich Generation g (eventuell verschoben)? Sucht p = 1 … 30 zurück; nur das sichtbare Feld wird verglichen
  function lifePeriod(P, g) {
    const norm = cells => { if (!cells.length) return { s: '', x: 0, y: 0 }; let mx = Infinity, my = Infinity; cells.forEach(c => { mx = Math.min(mx, c[0]); my = Math.min(my, c[1]); }); return { s: cells.map(c => (c[0] - mx) + ',' + (c[1] - my)).sort().join(';'), x: mx, y: my }; };
    const A = norm(lifeCells(P, g)); if (!A.s) return { empty: true };
    for (let p = 1; p <= Math.min(30, g); p++) { const B = norm(lifeCells(P, g - p)); if (B.s === A.s) return { p, dx: A.x - B.x, dy: A.y - B.y }; }
    return null;
  }

  // ───────────── Voronoi-Diagramm (tr93) ─────────────
  const VBOX = [0, 0, 12, 8];
  const VPTS = [[2.2, 2.1], [5.4, 1.4], [9.6, 2.3], [3.3, 5.6], [7.1, 4.4], [10.4, 6.3], [6.1, 7.0], [1.0, 7.2], [11.2, 0.8], [8.4, 1.0], [4.6, 3.4], [0.7, 3.6]];
  const hp = (poly, a, b, c) => {            // Teil des Vielecks mit a·x + b·y ≤ c
    const out = [], n = poly.length;
    for (let i = 0; i < n; i++) {
      const P = poly[i], Q = poly[(i + 1) % n], fp = a * P[0] + b * P[1] - c, fq = a * Q[0] + b * Q[1] - c;
      if (fp <= 1e-12) out.push(P);
      if ((fp < -1e-12 && fq > 1e-12) || (fp > 1e-12 && fq < -1e-12)) { const t = fp / (fp - fq); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
    }
    return out;
  };
  function vorCells(pts) {
    const box = [[VBOX[0], VBOX[1]], [VBOX[2], VBOX[1]], [VBOX[2], VBOX[3]], [VBOX[0], VBOX[3]]];
    return pts.map((p, i) => { let c = box; pts.forEach((q, j) => { if (j === i || c.length < 3) return; if (q[0] === p[0] && q[1] === p[1]) { if (j < i) c = []; return; } c = hp(c, q[0] - p[0], q[1] - p[1], (q[0] * q[0] + q[1] * q[1] - p[0] * p[0] - p[1] * p[1]) / 2); }); return c; });
  }
  const polyArea = c => { let s = 0; for (let i = 0; i < c.length; i++) { const p = c[i], q = c[(i + 1) % c.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
  const vorPts = P => (Array.isArray(P.pts) ? P.pts : VPTS).slice(0, P.n);
  function vorNear(P) { const pts = vorPts(P); return pts.map((p, i) => ({ i, d: Math.hypot(p[0] - P.qx, p[1] - P.qy) })).sort((a, b) => a.d - b.d || a.i - b.i); }

  // ───────────── Billard (tr93) ─────────────
  // Tisch: Ellipse x²/a² + y²/b² ≤ 1, Kreis (b = a) oder Rechteck |x| ≤ a, |y| ≤ b. Rückgabe: Punkte Start, Stoss 1, Stoss 2, …
  const inTable = (T, x, y) => (T.table === 'rect' ? Math.abs(x) < T.a && Math.abs(y) < T.b : x * x / (T.a * T.a) + y * y / (T.b * T.b) < 1);
  const tb = P => ({ table: P.table, a: P.a, b: P.table === 'circle' ? P.a : P.b });
  function billiard(P, n) {
    const T = tb(P); let p = [P.sx, P.sy], d = [Math.cos(P.dir * D2R), Math.sin(P.dir * D2R)]; const out = [p.slice()], nrm = [];
    for (let k = 0; k < (n === undefined ? P.n : n); k++) {
      let t, N;
      if (T.table === 'rect') {
        const ts = [d[0] > 1e-12 ? (T.a - p[0]) / d[0] : d[0] < -1e-12 ? (-T.a - p[0]) / d[0] : Infinity, d[1] > 1e-12 ? (T.b - p[1]) / d[1] : d[1] < -1e-12 ? (-T.b - p[1]) / d[1] : Infinity];
        t = Math.min(ts[0], ts[1]); const q = [p[0] + t * d[0], p[1] + t * d[1]];
        N = Math.abs(ts[0] - ts[1]) < 1e-9 ? [-Math.sign(d[0]), -Math.sign(d[1])] : ts[0] < ts[1] ? [-Math.sign(d[0]), 0] : [0, -Math.sign(d[1])];
        const L = Math.hypot(N[0], N[1]); N = [N[0] / L, N[1] / L];
      } else {
        const A = d[0] * d[0] / (T.a * T.a) + d[1] * d[1] / (T.b * T.b), B = 2 * (p[0] * d[0] / (T.a * T.a) + p[1] * d[1] / (T.b * T.b)), Cc = p[0] * p[0] / (T.a * T.a) + p[1] * p[1] / (T.b * T.b) - 1;
        t = (-B + Math.sqrt(Math.max(0, B * B - 4 * A * Cc))) / (2 * A); const q = [p[0] + t * d[0], p[1] + t * d[1]];
        N = [-q[0] / (T.a * T.a), -q[1] / (T.b * T.b)]; const L = Math.hypot(N[0], N[1]); N = [N[0] / L, N[1] / L];
      }
      const q = [p[0] + t * d[0], p[1] + t * d[1]], dn = d[0] * N[0] + d[1] * N[1];
      d = [d[0] - 2 * dn * N[0], d[1] - 2 * dn * N[1]]; p = q; out.push(q.slice()); nrm.push(N);
    }
    return { pts: out, nrm };
  }
  const foci = P => { if (P.table !== 'ellipse') return P.table === 'circle' ? [[0, 0], [0, 0]] : null; const c = Math.sqrt(Math.max(0, P.a * P.a - P.b * P.b)); return [[-c, 0], [c, 0]]; };
  const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0; return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]); };
  // Kreuzt die Strecke a–b die Strecke F1–F2 (zwischen den Brennpunkten)?
  const crossF = (a, b, F) => { if (Math.abs(b[1] - a[1]) < 1e-12) return Math.abs(a[1]) < 1e-12; const t = -a[1] / (b[1] - a[1]); if (t < 0 || t > 1) return false; const x = a[0] + t * (b[0] - a[0]); return x > F[0][0] - 1e-9 && x < F[1][0] + 1e-9; };

  // ───────────── Parkettierungen (tr93) ─────────────
  const TBOX = [0, 0, 12, 8];
  const ngon = (c, R, a0, n) => Array.from({ length: n }, (_, k) => [c[0] + R * Math.cos(a0 + 2 * Math.PI * k / n), c[1] + R * Math.sin(a0 + 2 * Math.PI * k / n)]);
  const S3 = Math.sqrt(3);
  // Einheitszelle: Gittervektoren e1, e2 und Kacheln [Ecken, Sorte]
  function tileCell(P) {
    if (P.type === 'tri') return { e1: [1, 0], e2: [0.5, S3 / 2], T: [[[[0, 0], [1, 0], [0.5, S3 / 2]], 0], [[[1, 0], [1.5, S3 / 2], [0.5, S3 / 2]], 1]] };
    if (P.type === 'sq') return { e1: [1, 0], e2: [0, 1], T: [[[[0, 0], [1, 0], [1, 1], [0, 1]], 0]] };
    if (P.type === 'hex') return { e1: [1.5, S3 / 2], e2: [0, S3], T: [[ngon([0, 0], 1, 0, 6), 0]] };
    if (P.type === '3636') return { e1: [2, 0], e2: [1, S3], T: [[ngon([0, 0], 1, 0, 6), 0], [[[1, 0], [1.5, S3 / 2], [0.5, S3 / 2]], 1], [[[1, 0], [0.5, -S3 / 2], [1.5, -S3 / 2]], 1]] };
    if (P.type === '488') { const w = 1 + Math.SQRT2, R = 1 / (2 * Math.sin(Math.PI / 8)); return { e1: [w, 0], e2: [0, w], T: [[ngon([0, 0], R, Math.PI / 8, 8), 0], [ngon([w / 2, w / 2], Math.SQRT1_2, 0, 4), 1]] }; }
    if (P.type === '31212') {
      const R = 1 / (2 * Math.sin(Math.PI / 12)), r = 1 / (2 * Math.tan(Math.PI / 12)), v = a => [R * Math.cos(a * D2R), R * Math.sin(a * D2R)];
      const tri = (a1, a2, s) => { const A = v(a1), B = v(a2), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], L = Math.hypot(m[0], m[1]), h = S3 / 2; return [A, B, [m[0] + m[0] / L * h, m[1] + m[1] / L * h]]; };
      return { e1: [2 * r, 0], e2: [r, r * S3], T: [[ngon([0, 0], R, Math.PI / 12, 12), 0], [tri(15, 45), 1], [tri(-15, -45), 1]] };
    }
    if (P.type === 'tria') { const A = [0, 0], B = [3, 0], C = [P.cx, P.cy]; return { e1: [3, 0], e2: C, T: [[[A, B, C], 0], [[B, [B[0] + C[0], B[1] + C[1]], C], 1]], base: [A, B, C] }; }
    const A = [0, 0], B = [3, 0], C = [P.cx, P.cy], D = [P.dx, P.dy], h = p => [A[0] + B[0] - p[0], A[1] + B[1] - p[1]];
    return { e1: [C[0] - A[0], C[1] - A[1]], e2: [D[0] - B[0], D[1] - B[1]], T: [[[A, B, C, D], 0], [[h(A), h(B), h(C), h(D)], 1]], base: [A, B, C, D] };
  }
  const NAMES = { tri: 'Dreiecke', sq: 'Quadrate', hex: 'Sechsecke', '3636': 'Dreiecke und Sechsecke', '488': 'Quadrate und Achtecke', '31212': 'Dreiecke und Zwölfecke', tria: 'Beliebiges Dreieck', quad: 'Beliebiges Viereck' };
  // Kacheln im Rechteck TBOX (mit Rand), Lage so, dass der Ursprung in der Mitte liegt
  function tiles(P) {
    const U = tileCell(P), out = [], off = [(TBOX[0] + TBOX[2]) / 2, (TBOX[1] + TBOX[3]) / 2], det = U.e1[0] * U.e2[1] - U.e1[1] * U.e2[0];
    const corners = [[TBOX[0] - 4, TBOX[1] - 4], [TBOX[2] + 4, TBOX[1] - 4], [TBOX[2] + 4, TBOX[3] + 4], [TBOX[0] - 4, TBOX[3] + 4]].map(p => { const x = p[0] - off[0], y = p[1] - off[1]; return [(x * U.e2[1] - y * U.e2[0]) / det, (U.e1[0] * y - U.e1[1] * x) / det]; });
    const i0 = Math.floor(Math.min(...corners.map(c => c[0]))) - 1, i1 = Math.ceil(Math.max(...corners.map(c => c[0]))) + 1, j0 = Math.floor(Math.min(...corners.map(c => c[1]))) - 1, j1 = Math.ceil(Math.max(...corners.map(c => c[1]))) + 1;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) U.T.forEach(([pts, kind], k) => {
      const q = pts.map(p => [p[0] + i * U.e1[0] + j * U.e2[0] + off[0], p[1] + i * U.e1[1] + j * U.e2[1] + off[1]]);
      if (q.some(p => p[0] > TBOX[0] - 1 && p[0] < TBOX[2] + 1 && p[1] > TBOX[1] - 1 && p[1] < TBOX[3] + 1)) out.push({ pts: q, kind, base: i === 0 && j === 0 && k === 0 });
    });
    return out;
  }
  const angAt = (poly, i) => { const n = poly.length, p = poly[i], a = poly[(i + n - 1) % n], b = poly[(i + 1) % n]; let u = Math.atan2(a[1] - p[1], a[0] - p[0]), w = Math.atan2(b[1] - p[1], b[0] - p[0]); let d = (u - w) / D2R; d = ((d % 360) + 360) % 360;
    let s = 0; for (let k = 0; k < n; k++) { const P1 = poly[k], P2 = poly[(k + 1) % n]; s += P1[0] * P2[1] - P2[0] * P1[1]; } return s > 0 ? d : 360 - d; };   // Innenwinkel (Umlaufsinn beachtet)
  // Ecke nahe der Mitte und alle Kacheln, die dort zusammentreffen
  function tileVertex(P) {
    const T = tiles(P), c = [(TBOX[0] + TBOX[2]) / 2, (TBOX[1] + TBOX[3]) / 2]; let best = null, bd = Infinity;
    T.forEach(t => t.pts.forEach(p => { const d = Math.hypot(p[0] - c[0] - 0.01, p[1] - c[1] - 0.013); if (d < bd) { bd = d; best = p; } }));
    const at = []; T.forEach(t => t.pts.forEach((p, i) => { if (Math.hypot(p[0] - best[0], p[1] - best[1]) < 1e-6) at.push({ t, i, ang: angAt(t.pts, i), n: t.pts.length }); }));
    return { v: best, at, T };
  }
  const simpleQuad = Q => { const X = (p, q, r, s) => { const o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); return o(p, q, r) * o(p, q, s) < 0 && o(r, s, p) * o(r, s, q) < 0; }; return !X(Q[0], Q[1], Q[2], Q[3]) && !X(Q[1], Q[2], Q[3], Q[0]) && polyArea(Q) > 0.5; };

  // ───────────── Rechenwege ─────────────
  const mkSt = () => { const st = []; const f = k => s => { st.push({ k, s }); }; return { st, h: f('h'), p: f('p'), e: f('e'), res: f('res'), note: f('note') }; };
  const FIGN = { sq: 'Rechteckschwingung', saw: 'Sägezahnschwingung', tri: 'Dreieckschwingung', heart: 'Herz', square: 'Quadrat', star: 'Davidstern' };
  const sgnTerm = (c, body, first) => (c < 0 ? '-' : first ? '' : '+') + body;
  function docFour(P) {
    const B = mkSt(), n = P.n, t = P.t * D2R;
    if (isWave(P.fig)) {
      const T = waveTerms(P.fig, n), pre = P.fig === 'tri' ? '\\frac{8}{\\pi^2}' : P.fig === 'saw' ? '\\frac{2}{\\pi}' : '\\frac{4}{\\pi}';
      const term = (q, i) => { const den = P.fig === 'tri' ? q.k * q.k : q.k, s = q.k === 1 ? '\\sin t' : '\\frac{\\sin ' + q.k + 't}{' + den + '}'; return sgnTerm(q.c, s, i === 0); };
      B.p('Jeder Kreis dreht sich gleichmässig; der Kreis Nummer $k$ dreht sich $k$-mal so schnell wie der erste. Die Höhe der Spitze ist die Summe von Sinusschwingungen:');
      B.e('S_{' + n + '}(t)=' + pre + '\\left(' + T.slice(0, 4).map(term).join('') + (n > 4 ? '+\\dots' : '') + '\\right)');
      B.h('Radien der Kreise');
      T.slice(0, 5).forEach(q => B.e('k=' + q.k + ':\\quad r=' + pre + '\\cdot\\frac{1}{' + (P.fig === 'tri' ? q.k * q.k : q.k) + '}\\approx ' + fmt(Math.abs(q.c), 4)));
      if (n > 5) B.p('Und so weiter: Die Radien werden immer kleiner' + (P.fig === 'tri' ? ' (wie $1/k^2$).' : ' (wie $1/k$).'));
      B.h('Wert bei $t=' + fmt(P.t, 1) + '^\\circ$');
      const v = waveSum(P.fig, n, t), f = waveTarget(P.fig, t);
      B.e('S_{' + n + '}(' + fmt(P.t, 1) + '^\\circ)\\approx ' + fmt(v, 4) + ',\\qquad f(' + fmt(P.t, 1) + '^\\circ)=' + fmt(f, 4));
      B.p('Abweichung: $|S_{' + n + '}-f|\\approx ' + fmt(Math.abs(v - f), 4) + '$. Mit mehr Kreisen wird sie fast überall kleiner.');
      if (P.fig === 'sq') B.note('An den Sprungstellen schiesst die Summe immer um etwa 9 % der Sprunghöhe über, egal wie viele Kreise es sind (Gibbs-Phänomen). Der Überschwinger wird nur schmaler.');
      B.res(FIGN[P.fig] + (n === 1 ? ' aus einem Kreis' : ' aus ' + n + ' Kreisen'));
      return { title: 'Fourier-Reihe', st: B.st };
    }
    const F = curveCoef(P.fig), T = F.T.slice(0, n), pts = chain(P.fig, n, t), z = pts[pts.length - 1];
    B.p('Die Kurve wird als Summe von Zeigern geschrieben, die sich gleichmässig drehen. Der Zeiger mit der Frequenz $k$ dreht sich $k$-mal pro Umlauf, bei negativem $k$ im Uhrzeigersinn. Die Radien liefert die Fourier-Analyse der Kurve.');
    B.e('z(t)=c_0+\\sum_k c_k\\,e^{ikt}');
    B.h('Die grössten Kreise');
    T.slice(0, 6).forEach(q => B.e('k=' + q.k + ':\\quad r=|c_{' + q.k + '}|\\approx ' + fmt(q.r, 4)));
    if (n > 6) B.p(n === 7 ? 'Dazu ein kleinerer Kreis.' : 'Dazu ' + (n - 6) + ' kleinere Kreise.');
    B.h('Spitze bei $t=' + fmt(P.t, 1) + '^\\circ$');
    B.e('z\\approx ' + fmt(z[0], 3) + (z[1] < 0 ? '-' : '+') + fmt(Math.abs(z[1]), 3) + 'i');
    if (P.fig === 'heart') B.p(n >= curveExactN('heart') ? 'Das Herz besteht aus genau ' + curveExactN('heart') + ' Zeigern: Ab ' + curveExactN('heart') + ' Kreisen ist es exakt, denn seine Gleichung enthält nur $\\sin t,\\ \\cos t$ bis $\\cos 4t$.' : 'Das Herz besteht aus genau ' + curveExactN('heart') + ' Zeigern; hier fehlen noch ' + (curveExactN('heart') - n) + '.');
    else B.p('Ecken lassen sich nie ganz genau treffen: Dafür bräuchte es unendlich viele Kreise.');
    B.res(FIGN[P.fig] + (n === 1 ? ' aus einem Kreis' : ' aus ' + n + ' Kreisen'));
    return { title: 'Fourier-Kreise', st: B.st };
  }
  function docSpiro(P) {
    const B = mkSt(), I = spiroInfo(P);
    if (P.kind === 'liss') {
      B.p('Zwei Schwingungen werden kombiniert: eine waagrecht, eine senkrecht.');
      B.e('x(t)=\\sin(' + P.a + 't+' + fmt(P.ph, 1) + '^\\circ),\\qquad y(t)=\\sin(' + P.b + 't)');
      B.h('Frequenzverhältnis');
      B.e('\\frac{' + P.a + '}{' + P.b + '}' + (I.g > 1 ? '=\\frac{' + I.a + '}{' + I.b + '}' : ''));
      B.p('Die Kurve schliesst sich nach $t=' + (I.g > 1 ? '\\frac{360^\\circ}{' + I.g + '}=' + fmt(360 / I.g, 2) + '^\\circ' : '360^\\circ') + '$. Sie berührt den rechten Rand ' + I.a + '-mal und den oberen Rand ' + I.b + '-mal' + (lissBack(P) ? '. Hier läuft sie dabei auf derselben Linie hin und zurück.' : '.'));
      B.note('So misst man am Oszilloskop ein unbekanntes Frequenzverhältnis: Berührungen oben zählen, Berührungen rechts zählen.');
      B.res('Lissajous-Figur ' + I.a + ' : ' + I.b);
      return { title: 'Lissajous-Figur', st: B.st };
    }
    if (P.kind === 'rose') {
      B.p('Ein Zeiger dreht sich um den Ursprung; seine Länge schwingt dabei.');
      B.e('r(\\theta)=\\cos\\left(\\tfrac{' + P.p + '}{' + P.q + '}\\,\\theta\\right)');
      B.h('Anzahl Blätter');
      B.e('k=\\frac{' + P.p + '}{' + P.q + '}' + (I.g > 1 ? '=\\frac{' + I.p + '}{' + I.q + '}' : ''));
      B.p(I.odd ? 'Zähler und Nenner sind beide ungerade: Die Rose hat ' + (I.p === 1 ? 'ein einziges Blatt' : I.p + ' Blätter') + ' und schliesst sich nach $\\theta=' + (I.q === 1 ? '' : I.q) + '\\cdot 180^\\circ=' + 180 * I.q + '^\\circ$.' : 'Zähler oder Nenner ist gerade: Die Rose hat $2\\cdot ' + I.p + '=' + 2 * I.p + '$ Blätter und schliesst sich nach $\\theta=' + (I.q === 1 ? '' : I.q) + '\\cdot 360^\\circ=' + 360 * I.q + '^\\circ$.');
      if (I.q > 1) B.note('Bei einem Bruch überlappen sich die Blätter.');
      B.res(I.petals === 1 ? 'Ein Blatt' : I.petals + ' Blätter');
      return { title: 'Rosenkurve', st: B.st };
    }
    const epi = P.kind === 'epi', s = epi ? '+' : '-';
    B.p(epi ? 'Ein Rad mit Radius $r$ rollt aussen um einen festen Kreis mit Radius $R$. Der Stift sitzt im Abstand $d$ vom Mittelpunkt des Rades.' : 'Ein Zahnrad mit Radius $r$ rollt innen in einem Ring mit Radius $R$, wie beim Spirographen. Der Stift sitzt im Abstand $d$ vom Mittelpunkt des Rades.');
    B.e('x=(R' + s + 'r)\\cos\\theta' + (epi ? '-' : '+') + 'd\\cos\\left(\\tfrac{R' + s + 'r}{r}\\theta\\right)');
    B.e('y=(R' + s + 'r)\\sin\\theta-d\\sin\\left(\\tfrac{R' + s + 'r}{r}\\theta\\right)');
    B.e('R=' + P.R + ',\\quad r=' + P.r + ',\\quad d=' + fmt(P.d, 2));
    B.h('Wann schliesst sich die Kurve?');
    B.p('Der grösste gemeinsame Teiler ist $\\operatorname{ggT}(' + P.R + ',' + P.r + ')=' + I.g + '$. Das Rad muss ' + (I.turns === 1 ? 'einmal' : I.turns + '-mal') + ' um den Ring laufen, bis der Stift wieder am Anfang ist:');
    B.e('\\frac{r}{\\operatorname{ggT}(R,r)}=\\frac{' + P.r + '}{' + I.g + '}=' + I.turns + ',\\qquad\\frac{R}{\\operatorname{ggT}(R,r)}=\\frac{' + P.R + '}{' + I.g + '}=' + I.lobes);
    B.p('Der erste Bruch zählt die Umläufe, der zweite die Zacken.');
    if (Math.abs(P.d - P.r) < 1e-9) B.note('Mit $d=r$ sitzt der Stift auf dem Rand des Rades: Die Zacken werden zu Spitzen (' + (epi ? 'Epizykloide' : 'Hypozykloide') + ').');
    B.res((I.lobes === 1 ? 'Eine Zacke' : I.lobes + ' Zacken') + (I.turns === 1 ? ' nach einem Umlauf' : ' nach ' + I.turns + ' Umläufen'));
    return { title: epi ? 'Epizykloide' : 'Spirograph', st: B.st };
  }
  function docSun(P) {
    const B = mkSt(), al = P.alpha, k = Math.min(P.k, P.n), tot = k * al, red = tot - 360 * Math.floor(tot / 360 + 1e-12);
    B.p('Kern Nummer $k$ liegt unter dem Winkel $k\\cdot\\alpha$ und im Abstand $\\sqrt{k}$ von der Mitte. Wegen der Wurzel hat jeder Kern gleich viel Platz: Die Kreisscheibe mit Radius $\\sqrt{n}$ hat die Fläche $\\pi n$.');
    B.h('Kern Nummer ' + k);
    const ex1 = Math.abs(tot - parseFloat(fmt(tot, 3))) < 1e-9, nq = Math.floor(tot / 360 + 1e-12);
    B.e(k + '\\cdot ' + fmt(al, 3) + '^\\circ' + (ex1 ? '=' : '\\approx ') + fmt(tot, 3) + '^\\circ');
    if (nq > 0) B.e(fmt(tot, 3) + '^\\circ-' + (nq > 1 ? nq + '\\cdot ' : '') + '360^\\circ' + (ex1 && Math.abs(red - parseFloat(fmt(red, 3))) < 1e-9 ? '=' : '\\approx ') + fmt(red, 3) + '^\\circ');
    B.e('r=\\sqrt{' + k + '}' + (Number.isInteger(Math.sqrt(k)) ? '=' + Math.sqrt(k) : '\\approx ' + fmt(Math.sqrt(k), 3)));
    B.h('Goldener Winkel');
    B.e('\\varphi=\\frac{1+\\sqrt{5}}{2}\\approx 1.618,\\qquad\\frac{360^\\circ}{\\varphi^2}\\approx 137.508^\\circ');
    B.h('Warum Spiralen?');
    const cf = contFrac(al / 360, 9).conv.filter(c => c[1] >= 2 && c[1] <= 400);
    B.p('Ist $\\alpha/360^\\circ$ fast ein Bruch $p/q$, liegen die Kerne $k,\\ k+q,\\ k+2q,\\ \\dots$ fast in derselben Richtung: Man sieht $q$ Spiralen oder Strahlen. Die besten Näherungsbrüche von $' + fmt(al, 3) + '^\\circ/360^\\circ$:');
    if (cf.length) B.e(cf.slice(0, 7).map(c => '\\frac{' + c[0] + '}{' + c[1] + '}').join(',\\ '));
    const gold = Math.abs(al - GOLD) < 0.01;
    B.p(gold ? 'Beim goldenen Winkel sind die Nenner Fibonacci-Zahlen 2, 3, 5, 8, 13, 21, 34, … Keine Näherung ist besonders gut; darum füllen die Kerne die Scheibe ohne Lücken.' : 'Ist eine Näherung sehr genau, wachsen die Kerne in geraden Strahlen, und dazwischen bleibt Platz frei.');
    B.res('Winkel $' + fmt(al, 3) + '^\\circ$, Anzahl Kerne: ' + P.n);
    return { title: 'Sonnenblume', st: B.st };
  }
  function docTimes(P) {
    const B = mkSt(), n = P.n, m = P.m, k = Math.min(P.k, n - 1), v = modR(m * k, n);
    B.p('Auf dem Kreis liegen die Zahlen $0,\\ 1,\\ \\dots,\\ ' + (n - 1) + '$ in gleichen Abständen. Jede Zahl $k$ wird mit der Zahl $' + fmt(m, 2) + '\\cdot k$ verbunden; wird diese grösser als $' + (n - 1) + '$, zählt man im Kreis weiter (Rest bei Division durch ' + n + ').');
    B.h('Die hervorgehobene Linie');
    const mk = m * k;
    const ex2 = Math.abs(mk - parseFloat(fmt(mk, 4))) < 1e-9, nq = Math.floor(mk / n + 1e-12);
    B.e(fmt(m, 2) + '\\cdot ' + k + (ex2 ? '=' : '\\approx ') + fmt(mk, 4));
    if (nq > 0) { B.e(fmt(mk, 4) + '-' + (nq > 1 ? nq + '\\cdot ' : '') + n + (ex2 && Math.abs(v - parseFloat(fmt(v, 4))) < 1e-9 ? '=' : '\\approx ') + fmt(v, 4)); B.p('Das ist der Rest bei der Division durch ' + n + '.'); }
    B.h('Welche Kurve entsteht?');
    const mi = Math.round(m);
    if (Math.abs(m - mi) < 1e-9 && mi >= 2) {
      B.p('Die Linien hüllen eine Kurve mit $m-1=' + (mi - 1) + '$ Spitze' + (mi - 1 === 1 ? '' : 'n') + ' ein' + (mi === 2 ? ': die Kardioide (Herzkurve), wie im Licht in einer Kaffeetasse.' : mi === 3 ? ': die Nephroide (Nierenkurve).' : ' (eine Epizykloide).'));
      if ((mi - 1) % n === 0) B.p('Weil $' + mi + '\\equiv 1$ modulo ' + n + ' ist, fällt jede Linie auf einen Punkt zusammen.');
    }
    else if (Math.abs(m - 1) < 1e-9) B.p('Mit $m=1$ wird jeder Punkt mit sich selbst verbunden: Es entstehen keine Linien.');
    else if (Math.abs(m) < 1e-9) B.p('Mit $m=0$ führen alle Linien zum Punkt 0.');
    else B.p('Für ganzzahlige $m$ entsteht eine Kurve mit $m-1$ Spitzen. Dazwischen gehen die Kurven fliessend ineinander über.');
    B.res('$k\\mapsto ' + fmt(m, 2) + '\\cdot k$ modulo ' + n);
    return { title: 'Einmaleins auf dem Kreis', st: B.st };
  }
  function docUlam(P) {
    const B = mkSt(), z = P.sel, st = P.start, N = st + P.size * P.size - 1, pr = isPrime(z), F = factor(z), R = uRay(z, st, 4);
    B.p('Die Zahlen ab ' + st + ' werden spiralförmig um die Mitte geschrieben. Primzahlen werden markiert.');
    B.h('Die Zahl ' + z);
    if (z < 2) B.p('$' + z + '$ ist keine Primzahl.');
    else if (pr) B.p('$' + z + '$ ist eine Primzahl: Keine der Zahlen von 2 bis $\\sqrt{' + z + '}\\approx ' + fmt(Math.sqrt(z), 2) + '$ teilt sie.');
    else B.e(z + '=' + F.join('\\cdot '));
    B.p(R.x || R.y ? 'Sie steht im Ring ' + Math.max(Math.abs(R.x), Math.abs(R.y)) + ' um die Mitte.' : 'Sie steht in der Mitte.');
    B.h('Auf der Diagonalen nach aussen');
    B.e(R.vals.join(',\\ ') + ',\\ \\dots');
    B.p('Die Differenzen wachsen jedes Mal um 8, weil jeder Ring 8 Felder mehr hat als der vorherige. Darum sind die Zahlen auf einer Diagonalen Werte einer quadratischen Funktion:');
    B.e('f(j)=4j^2' + (R.B ? (R.B < 0 ? '-' : '+') + Math.abs(R.B) + 'j' : '') + '+' + R.C);
    B.e('f(1)=4' + (R.B ? (R.B < 0 ? '-' : '+') + Math.abs(R.B) : '') + '+' + R.C + '=' + R.vals[1] + ',\\qquad f(2)=16' + (R.B ? (R.B < 0 ? '-' : '+') + Math.abs(2 * R.B) : '') + '+' + R.C + '=' + R.vals[2]);
    B.p('Manche quadratischen Funktionen liefern auffällig viele Primzahlen; darum erscheinen dichte diagonale Linien. Am berühmtesten ist $n^2+n+41$ (Euler): Für $n=0$ bis $39$ ist jeder Wert eine Primzahl.');
    B.h('Wie viele Primzahlen?');
    const c = primeCount(st, N);
    B.p('Von ' + st + ' bis ' + N + ' sind es ' + c + '. Zum Vergleich: Bis $N$ gibt es ungefähr $N/\\ln N$ Primzahlen' + (st === 1 ? ', hier $' + N + '/\\ln ' + N + '\\approx ' + fmt(N / Math.log(N), 0) + '$.' : '.'));
    B.res('$' + z + '$: ' + (pr ? 'Primzahl' : z < 2 ? 'keine Primzahl' : 'zusammengesetzt'));
    return { title: 'Primzahlspirale', st: B.st };
  }
  function docLife(P) {
    const B = mkSt(), g = P.g, A = lifeCells(P, g).length, X = lifeNext(P, g), A1 = lifeCells(P, g + 1).length, per = lifePeriod(P, g);
    B.p('Jede Zelle hat 8 Nachbarn. Von einer Generation zur nächsten gilt:');
    B.p('Eine leere Zelle mit genau 3 lebenden Nachbarn wird geboren. Eine lebende Zelle mit 2 oder 3 lebenden Nachbarn überlebt. Alle anderen Zellen sind in der nächsten Generation leer (Einsamkeit oder Überbevölkerung).');
    B.h('Generation ' + g + ' → ' + (g + 1));
    B.e(A + '+' + X.born.length + '-' + X.die.length + '=' + A1);
    B.p('lebende Zellen + Geburten − Todesfälle = lebende Zellen der nächsten Generation.');
    B.h('Wiederholung');
    if (per && per.empty) B.p('Alle Zellen sind ausgestorben.');
    else if (per && per.p === 1 && !per.dx && !per.dy) B.p('Nichts ändert sich mehr: ein stabiles Muster.');
    else if (per && !per.dx && !per.dy) B.p('Generation ' + g + ' gleicht Generation ' + (g - per.p) + ': ein Oszillator mit der Periode ' + per.p + '.');
    else if (per) B.p('Generation ' + g + ' gleicht Generation ' + (g - per.p) + ', nur verschoben (waagrecht um ' + Math.abs(per.dx) + ', senkrecht um ' + Math.abs(per.dy) + '): ein Raumschiff mit der Geschwindigkeit $\\frac{' + Math.max(Math.abs(per.dx), Math.abs(per.dy)) + '}{' + per.p + '}$ Feld pro Generation.');
    else B.p('In den letzten 30 Generationen hat sich das ganze Bild nicht wiederholt.');
    if (P.pat === 'gun') B.note('Die Gleiterkanone (Gosper, 1970) schiesst alle 30 Generationen einen Gleiter ab: Die Zahl der lebenden Zellen wächst ohne Grenze.');
    B.res('Generation ' + g + ', lebende Zellen: ' + A);
    return { title: 'Spiel des Lebens', st: B.st };
  }
  const sub = i => String(i + 1).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('');
  function docVor(P) {
    const B = mkSt(), pts = vorPts(P), N = vorNear(P), k = N[0].i, l = N[1].i, Z = pts[k], Y = pts[l], cells = vorCells(pts), c = cells[k];
    B.p('Zu jedem Zentrum gehört das Gebiet aller Punkte, die näher bei diesem Zentrum liegen als bei jedem anderen: seine Zelle. Die Grenze zwischen zwei Zellen liegt auf der Mittelsenkrechten der beiden Zentren.');
    B.h('Der Punkt Q');
    N.slice(0, 3).forEach(q => { const p = pts[q.i], dx = P.qx - p[0], dy = P.qy - p[1];
      B.e('\\overline{QZ_{' + (q.i + 1) + '}}=\\sqrt{' + fmt(dx, 2).replace(/^(-.*)$/, '($1)') + '^2+' + fmt(dy, 2).replace(/^(-.*)$/, '($1)') + '^2}' + (Math.abs(q.d - parseFloat(fmt(q.d, 3))) < 1e-9 ? '=' : '\\approx ') + fmt(q.d, 3)); });
    B.p(Math.abs(N[0].d - N[1].d) < 1e-9 ? 'Q ist von zwei Zentren gleich weit entfernt: Q liegt auf einer Grenze.' : 'Am nächsten liegt $Z_{' + (k + 1) + '}$: Q gehört zu seiner Zelle.');
    B.h('Grenze zum zweitnächsten Zentrum');
    const a = Y[0] - Z[0], b = Y[1] - Z[1], cc = (Y[0] * Y[0] + Y[1] * Y[1] - Z[0] * Z[0] - Z[1] * Z[1]) / 2;
    B.p('Gleich weit von $Z_{' + (k + 1) + '}(' + fmt(Z[0], 2) + '\\,|\\,' + fmt(Z[1], 2) + ')$ und $Z_{' + (l + 1) + '}(' + fmt(Y[0], 2) + '\\,|\\,' + fmt(Y[1], 2) + ')$ sind alle Punkte der Mittelsenkrechten:');
    B.e(fmt(a, 2) + '\\,x' + (b < 0 ? '-' : '+') + fmt(Math.abs(b), 2) + '\\,y' + (Math.abs(cc - parseFloat(fmt(cc, 3))) < 1e-9 ? '=' : '\\approx ') + fmt(cc, 3));
    B.p('Sie steht senkrecht auf der Strecke $Z_{' + (k + 1) + '}Z_{' + (l + 1) + '}$ und geht durch deren Mittelpunkt $(' + fmt((Z[0] + Y[0]) / 2, 3) + '\\,|\\,' + fmt((Z[1] + Y[1]) / 2, 3) + ')$.');
    if (c.length >= 3) { B.h('Die Zelle, in der Q liegt'); B.p('Sie ist ein ' + c.length + '-Eck mit dem Flächeninhalt $\\approx ' + fmt(polyArea(c), 2) + '$ (Rechteck: $12\\cdot 8=96$).'); }
    B.res('Q gehört zu $Z_{' + (k + 1) + '}$, Abstand $\\approx ' + fmt(N[0].d, 3) + '$');
    return { title: 'Voronoi-Diagramm', st: B.st };
  }
  function docBil(P) {
    const B = mkSt(), R = billiard(P, Math.min(P.n, 3)), H = R.pts[1], S = R.pts[0], T = tb(P);
    B.p('Die Kugel rollt geradeaus. Am Rand prallt sie ab wie ein Lichtstrahl an einem Spiegel: Der Einfallswinkel ist gleich dem Ausfallswinkel, beide gemessen zur Senkrechten (Normalen) auf den Rand.');
    if (P.table === 'rect') {
      B.e('\\text{Rechteck: }' + fmt(2 * T.a, 2) + '\\times ' + fmt(2 * T.b, 2));
      B.h('Erster Stoss');
      B.p('Start in $S(' + fmt(S[0], 2) + '\\,|\\,' + fmt(S[1], 2) + ')$ unter dem Winkel $' + fmt(P.dir, 1) + '^\\circ$. Erster Stoss in $(' + fmt(H[0], 3) + '\\,|\\,' + fmt(H[1], 3) + ')$.');
      B.p('An einer senkrechten Wand wechselt die waagrechte Richtung das Vorzeichen, an einer waagrechten Wand die senkrechte. Spiegelt man den Tisch statt der Kugel, läuft sie auf einer Geraden weiter (Spiegeltrick).');
      const tn = Math.tan(P.dir * D2R);
      if (Math.abs(Math.cos(P.dir * D2R)) > 1e-9) B.e('\\text{Steigung des Wegs: }\\tan(' + fmt(P.dir, 1) + '^\\circ)\\approx ' + fmt(tn, 3));
      B.res(P.n + ' Stösse im Rechteck');
      return { title: 'Billard im Rechteck', st: B.st };
    }
    const F = foci(P);
    if (P.table === 'circle') {
      B.e('x^2+y^2=' + fmt(T.a, 2) + '^2');
      const d = segDist([0, 0], S, H), dl = Math.abs((H[0] - S[0]) * S[1] - (H[1] - S[1]) * S[0]) / Math.hypot(H[0] - S[0], H[1] - S[1]);
      B.h('Erster Stoss');
      B.p('Erster Stoss in $(' + fmt(H[0], 3) + '\\,|\\,' + fmt(H[1], 3) + ')$. Im Kreis ist die Normale der Radius. Jeder Weg hat darum vom Mittelpunkt denselben Abstand:');
      B.e('d\\approx ' + fmt(dl, 3));
      B.p('Alle Wege berühren einen inneren Kreis mit dem Radius $d$; die Kugel kommt nie näher an die Mitte.');
      B.res(P.n + ' Stösse im Kreis, Abstand zur Mitte $\\approx ' + fmt(dl, 3) + '$');
      return { title: 'Billard im Kreis', st: B.st };
    }
    const c = F[1][0];
    B.e('\\frac{x^2}{' + fmt(T.a, 2) + '^2}+\\frac{y^2}{' + fmt(T.b, 2) + '^2}=1');
    B.h('Brennpunkte');
    B.e('c=\\sqrt{a^2-b^2}=\\sqrt{' + fmt(T.a * T.a, 3) + '-' + fmt(T.b * T.b, 3) + '}' + (Math.abs(c - parseFloat(fmt(c, 3))) < 1e-9 ? '=' : '\\approx ') + fmt(c, 3));
    B.p('$F_1(' + fmt(-c, 3) + '\\,|\\,0)$ und $F_2(' + fmt(c, 3) + '\\,|\\,0)$. Für jeden Punkt der Ellipse ist die Summe der Abstände zu den Brennpunkten gleich $2a=' + fmt(2 * T.a, 2) + '$.');
    B.h('Erster Stoss');
    const s1 = Math.hypot(H[0] - F[0][0], H[1]), s2 = Math.hypot(H[0] - F[1][0], H[1]);
    B.p('Start in $S(' + fmt(S[0], 2) + '\\,|\\,' + fmt(S[1], 2) + ')$ unter dem Winkel $' + fmt(P.dir, 1) + '^\\circ$; erster Stoss in $H(' + fmt(H[0], 3) + '\\,|\\,' + fmt(H[1], 3) + ')$.');
    B.e('\\overline{HF_1}+\\overline{HF_2}\\approx ' + fmt(s1, 3) + '+' + fmt(s2, 3) + '\\approx ' + fmt(s1 + s2, 3));
    B.p('Die Normale in $H$ halbiert den Winkel $F_1HF_2$. Darum wird ein Weg, der aus einem Brennpunkt kommt, in den anderen Brennpunkt gespiegelt.');
    const thr = segDist(F[0], S, H) < 1e-6 || segDist(F[1], S, H) < 1e-6;
    let kind;
    if (thr) { kind = 'durch die Brennpunkte'; B.p('Der erste Weg geht durch einen Brennpunkt: Jeder weitere Weg geht abwechselnd durch $F_2$ und $F_1$ und nähert sich der grossen Achse.'); }
    else if (crossF(S, H, F)) { kind = 'zwischen den Brennpunkten hindurch'; B.p('Der erste Weg kreuzt die Strecke $F_1F_2$. Dann kreuzen alle Wege sie; sie bleiben in einem Gebiet, das von einer Hyperbel mit denselben Brennpunkten begrenzt wird.'); }
    else { kind = 'aussen an den Brennpunkten vorbei'; B.p('Der erste Weg kreuzt die Strecke $F_1F_2$ nicht. Dann tut es keiner; alle Wege berühren eine kleinere Ellipse mit denselben Brennpunkten (eine Kaustik).'); }
    B.res(P.n + ' Stösse, Weg ' + kind);
    return { title: 'Billard in der Ellipse', st: B.st };
  }
  const NG = { 3: 'Dreieck', 4: 'Quadrat', 6: 'Sechseck', 8: 'Achteck', 12: 'Zwölfeck' };
  function docTile(P) {
    const B = mkSt(), V = tileVertex(P), at = V.at.slice().sort((x, y) => x.n - y.n), sum = at.reduce((s, q) => s + q.ang, 0), r1 = v => fmt(v, 1);
    B.p('Eine Parkettierung überdeckt die Ebene mit Kacheln, ohne Lücken und ohne Überlappung. An jeder Ecke müssen die Innenwinkel zusammen genau $360^\\circ$ ergeben.');
    if (P.type === 'quad' || P.type === 'tria') {
      const Q = tileCell(P).base, an = Q.map((_, i) => angAt(Q, i)), L = P.type === 'quad' ? ['\\alpha', '\\beta', '\\gamma', '\\delta'] : ['\\alpha', '\\beta', '\\gamma'];
      B.h(P.type === 'quad' ? 'Das Viereck' : 'Das Dreieck');
      B.e(an.map((v, i) => L[i] + '\\approx ' + r1(v) + '^\\circ').join(',\\quad '));
      B.e(L.join('+') + '=' + (P.type === 'quad' ? 360 : 180) + '^\\circ');
      B.p(P.type === 'quad' ? 'Dreht man das Viereck um die Mitte einer Seite um $180^\\circ$, passt die Kopie genau an. An jeder Ecke treffen sich dann vier Kacheln mit den Winkeln $\\alpha$, $\\beta$, $\\gamma$ und $\\delta$: zusammen $360^\\circ$. Die Verschiebungen des Musters sind die beiden Diagonalen.' : 'Dreht man das Dreieck um die Mitte einer Seite um $180^\\circ$, entsteht ein Parallelogramm. An jeder Ecke treffen sich sechs Kacheln, jeder Winkel kommt zweimal vor: $2\\cdot 180^\\circ=360^\\circ$.');
      if (P.type === 'quad') B.note('Das gilt für jedes Viereck, auch für nicht konvexe. Mit Fünfecken geht es nur bei besonderen Formen.');
    } else {
      B.h('Innenwinkel');
      [...new Set(at.map(q => q.n))].forEach(n => B.e('\\text{' + NG[n] + '}:\\quad\\frac{(' + n + '-2)\\cdot 180^\\circ}{' + n + '}=' + r1((n - 2) * 180 / n) + '^\\circ'));
      B.h('An der markierten Ecke');
      B.e(at.map(q => r1(q.ang) + '^\\circ').join('+') + '=' + r1(sum) + '^\\circ');
      B.p('An jeder Ecke treffen sich ' + at.length + ' Vielecke in derselben Reihenfolge: ' + at.map(q => q.n).join('.') + '.');
      if (P.type === 'tri' || P.type === 'sq' || P.type === 'hex') B.note('Nur mit gleichseitigen Dreiecken, Quadraten und regelmässigen Sechsecken lässt sich die Ebene allein parkettieren: Nur bei ihnen ist $360^\\circ$ ein Vielfaches des Innenwinkels ($60^\\circ$, $90^\\circ$, $120^\\circ$). Beim Fünfeck mit $108^\\circ$ bleibt eine Lücke.');
    }
    B.res(NAMES[P.type] + ': $' + at.map(q => r1(q.ang) + '^\\circ').join('+') + '=' + r1(sum) + '^\\circ$');
    return { title: 'Parkettierung', st: B.st };
  }
  const doc = (v, P) => (v === 'four' ? docFour(P) : v === 'spiro' ? docSpiro(P) : v === 'sun' ? docSun(P) : v === 'times' ? docTimes(P) : v === 'ulam' ? docUlam(P) : v === 'life' ? docLife(P) : v === 'voronoi' ? docVor(P) : v === 'billiard' ? docBil(P) : v === 'tiling' ? docTile(P) : null);

  // ───────────── LaTeX ─────────────
  const co = (p, s) => '(' + fmt(p[0] * s, 3) + ',' + fmt(p[1] * s, 3) + ')';
  const HEAD = '\\begin{tikzpicture}\n';
  function tex(v, P) {
    if (v === 'four') {
      const t = P.t * D2R, ch = chain(P.fig, P.n, t), circ = [];
      if (isWave(P.fig)) {
        const s = 1.6, T = waveTerms(P.fig, P.n); T.forEach((q, i) => circ.push('  \\draw[gray] ' + co(ch[i], s) + ' circle (' + fmt(Math.abs(q.c) * s, 3) + ');'));
        const gx = 3, gw = 6, cur = [], tg = []; for (let i = 0; i <= 200; i++) { const u = TAU * i / 200; cur.push('(' + fmt(gx + gw * i / 200, 3) + ',' + fmt(waveSum(P.fig, P.n, u) * s, 3) + ')'); }
        for (let i = 0; i <= 400; i++) { const u = TAU * i / 400; tg.push('(' + fmt(gx + gw * i / 400, 3) + ',' + fmt(waveTarget(P.fig, u) * s, 3) + ')'); }
        const tip = ch[ch.length - 1];
        return '% Fourier-Kreise: ' + FIGN[P.fig] + ' aus ' + P.n + ' Kreisen, t = ' + fmt(P.t, 1) + '° – aus J\\sqrt{10}\n' + HEAD + circ.join('\n') + '\n  \\draw[blue!70!black, thick] ' + ch.map(p => co(p, s)).join(' -- ') + ';\n' +
          '  \\draw[->] (' + gx + ',0) -- (' + (gx + gw + 0.4) + ',0) node[right] {$t$};\n  \\draw[gray, dashed] ' + tg.join(' -- ') + ';\n  \\draw[red!70!black, thick] ' + cur.join(' -- ') + ';\n' +
          '  \\draw[orange, dashed] ' + co(tip, s) + ' -- (' + fmt(gx + gw * P.t / 360, 3) + ',' + fmt(tip[1] * s, 3) + ');\n  \\fill[orange] (' + fmt(gx + gw * P.t / 360, 3) + ',' + fmt(tip[1] * s, 3) + ') circle (2pt);\n\\end{tikzpicture}\n';
      }
      const s = 2.6, F = curveCoef(P.fig); F.T.slice(0, P.n).forEach((q, i) => circ.push('  \\draw[gray] ' + co(ch[i], s) + ' circle (' + fmt(q.r * s, 3) + ');'));
      const cur = []; for (let i = 0; i <= 240; i++) { const c = chain(P.fig, P.n, TAU * i / 240); cur.push(co(c[c.length - 1], s)); }
      return '% Fourier-Kreise: ' + FIGN[P.fig] + ' aus ' + P.n + ' Kreisen, t = ' + fmt(P.t, 1) + '° – aus J\\sqrt{10}\n' + HEAD + '  \\draw[gray, dashed] ' + sampleCurve(P.fig, 120).map(p => co(p, s)).join(' -- ') + ' -- cycle;\n' + circ.join('\n') + '\n  \\draw[red!70!black, thick] ' + cur.join(' -- ') + ';\n  \\draw[blue!70!black, thick] ' + ch.map(p => co(p, s)).join(' -- ') + ';\n  \\fill[orange] ' + co(ch[ch.length - 1], s) + ' circle (2pt);\n\\end{tikzpicture}\n';
    }
    if (v === 'spiro') {
      const s = 3 / spiroExt(P), C = spiroCurve(P, 900);
      return '% ' + ({ hypo: 'Spirograph', epi: 'Epizykloide', liss: 'Lissajous-Figur', rose: 'Rosenkurve' })[P.kind] + ' – aus J\\sqrt{10}\n' + HEAD + (P.kind === 'hypo' || P.kind === 'epi' ? '  \\draw[gray] (0,0) circle (' + fmt(P.R * s, 3) + ');\n' : '') + '  \\draw[blue!70!black, thick] ' + C.map(p => co(p, s)).join(' -- ') + ';\n\\end{tikzpicture}\n';
    }
    if (v === 'sun') {
      const s = 3 / Math.sqrt(P.n), L = []; for (let k = 1; k <= P.n; k++) L.push(co(seed(k, P.alpha), s));
      return '% Sonnenblume: ' + P.n + ' Kerne, Winkel ' + fmt(P.alpha, 3) + '° – aus J\\sqrt{10}\n' + HEAD + '  \\fill[orange!80!black] plot[only marks, mark=*, mark size=' + fmt(Math.max(0.4, Math.min(2, s * 0.45 * 28.45 / 2)), 2) + 'pt] coordinates {' + L.join(' ') + '};\n\\end{tikzpicture}\n';
    }
    if (v === 'times') {
      const s = 3, L = []; for (let k = 0; k < P.n; k++) { const a = circPt(k, P.n), b = circPt(modR(P.m * k, P.n), P.n); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-9) L.push(co(a, s) + ' -- ' + co(b, s)); }
      return '% Einmaleins auf dem Kreis: k -> ' + fmt(P.m, 2) + ' k modulo ' + P.n + ' – aus J\\sqrt{10}\n' + HEAD + '  \\draw[gray] (0,0) circle (' + s + ');\n  \\draw[blue!70!black, very thin] ' + L.join(' ') + ';\n\\end{tikzpicture}\n';
    }
    if (v === 'ulam') {
      const n = Math.min(P.size, 61), h = (n - 1) / 2, c = 8 / n, L = [];
      for (let y = h; y >= -h; y--) for (let x = -h; x <= h; x++) { const z = P.start + uIndex(x, y); if (isPrime(z)) L.push('(' + fmt((x + h) * c, 3) + ',' + fmt((y + h) * c, 3) + ')'); }
      return '% Primzahlspirale (Ulam) ab ' + P.start + ', ' + n + ' x ' + n + ' Felder – aus J\\sqrt{10}\n' + HEAD + '  \\draw[gray!40] (0,0) rectangle (' + fmt(n * c, 3) + ',' + fmt(n * c, 3) + ');\n  \\foreach \\p in {' + L.join(',') + '} \\fill[blue!70!black] \\p rectangle ++(' + fmt(c, 3) + ',' + fmt(c, 3) + ');\n\\end{tikzpicture}\n';
    }
    if (v === 'life') {
      const sz = SIZES[P.size] || SIZES.m, c = Math.min(0.25, 12 / sz[0]), L = lifeCells(P, P.g).map(q => '(' + fmt(q[0] * c, 3) + ',' + fmt(-q[1] * c, 3) + ')');
      return '% Spiel des Lebens, Generation ' + P.g + ' – aus J\\sqrt{10}\n' + HEAD + '  \\draw[gray!50, step=' + fmt(c, 3) + '] (0,' + fmt(-sz[1] * c + c, 3) + ') grid (' + fmt(sz[0] * c, 3) + ',' + fmt(c, 3) + ');\n' + (L.length ? '  \\foreach \\p in {' + L.join(',') + '} \\fill[blue!70!black] \\p rectangle ++(' + fmt(c, 3) + ',' + fmt(c, 3) + ');\n' : '') + '\\end{tikzpicture}\n';
    }
    if (v === 'voronoi') {
      const pts = vorPts(P), C = vorCells(pts), s = 0.5;
      return '% Voronoi-Diagramm mit ' + pts.length + ' Zentren im Rechteck 12 x 8 – aus J\\sqrt{10}\n' + HEAD + '  \\draw[gray] (0,0) rectangle (6,4);\n' +
        C.filter(c => c.length >= 3).map(c => '  \\draw[blue!70!black, thick] ' + c.map(p => co(p, s)).join(' -- ') + ' -- cycle;').join('\n') + '\n' +
        pts.map((p, i) => '  \\fill ' + co(p, s) + ' circle (1.5pt) node[above right, font=\\scriptsize] {$Z_{' + (i + 1) + '}$};').join('\n') + '\n  \\fill[orange] ' + co([P.qx, P.qy], s) + ' circle (2pt) node[below right] {$Q$};\n\\end{tikzpicture}\n';
    }
    if (v === 'billiard') {
      const T = tb(P), s = 3 / Math.max(T.a, T.b), R = billiard(P), F = foci(P);
      const tab = T.table === 'rect' ? '  \\draw[thick] ' + co([-T.a, -T.b], s) + ' rectangle ' + co([T.a, T.b], s) + ';\n' : '  \\draw[thick] (0,0) ellipse (' + fmt(T.a * s, 3) + ' and ' + fmt(T.b * s, 3) + ');\n';
      return '% Billard (' + ({ ellipse: 'Ellipse', circle: 'Kreis', rect: 'Rechteck' })[T.table] + '), ' + P.n + ' Stösse – aus J\\sqrt{10}\n' + HEAD + tab + '  \\draw[blue!70!black] ' + R.pts.map(p => co(p, s)).join(' -- ') + ';\n' +
        (F && T.table === 'ellipse' ? '  \\fill[red!70!black] ' + co(F[0], s) + ' circle (1.5pt) node[below] {$F_1$};\n  \\fill[red!70!black] ' + co(F[1], s) + ' circle (1.5pt) node[below] {$F_2$};\n' : '') + '  \\fill[orange] ' + co(R.pts[0], s) + ' circle (2pt) node[above] {$S$};\n\\end{tikzpicture}\n';
    }
    if (v === 'tiling') {
      const T = tiles(P), s = 0.6;
      return '% Parkettierung: ' + NAMES[P.type] + ' – aus J\\sqrt{10}\n' + HEAD + '  \\clip (0,0) rectangle (' + fmt(12 * s, 2) + ',' + fmt(8 * s, 2) + ');\n' +
        T.map(t => '  \\filldraw[fill=' + (t.kind ? 'orange!30' : 'blue!20') + ', draw=black!70] ' + t.pts.map(p => co(p, s)).join(' -- ') + ' -- cycle;').join('\n') + '\n\\end{tikzpicture}\n';
    }
    return '';
  }
  return { VBOX, VPTS, vorCells, polyArea, vorPts, vorNear, billiard, foci, tb, inTable, segDist, crossF, TBOX, tileCell, tiles, tileVertex, angAt, simpleQuad, NAMES, fmt, gcd, WAVES, CURVES, isWave, waveTerms, waveSum, waveTarget, sampleCurve, curveCoef, chain, curveExactN, spiroInfo, lissBack, spiroPt, spiroCurve, spiroExt, PHI, GOLD, seed, contFrac, FIB, modR, circPt, isPrime, factor, uCoord, uIndex, sieve, primeCount, uRay, PAT, SIZES, lifeStart, lifeStep, lifeRun, lifeCells, lifeNext, neigh, lifePeriod, doc, tex };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { Pat };
