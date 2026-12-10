// ═══════════════════════════════════════════════════════════════════
// 128c_frac_chaos.js — Kachel «Fraktale», Ansichten zu Chaos und Wachstum (tr91): Feigenbaum-Diagramm mit Spinnwebdiagramm,
// Zellautomaten (eine Zeile, Regeln 0 bis 255) und Zufallswachstum (DLA, diffusionsbegrenztes Wachstum).
// FracC: Rechenkern ohne DOM; die Szenen (frSceneFeig, frSceneCA, frSceneDLA) benutzen Hilfen aus 120_kit.js, 61_dif_draw.js und
// 128b_frac_ui.js (frCanvas, frDpr). Muss vor 128b_frac_ui.js geladen werden, weil dort die Kachel angemeldet wird.
// ═══════════════════════════════════════════════════════════════════
const FracC = (function () {
  const fmt = (v, d) => (typeof Dif !== 'undefined' ? Dif.fmtT(v, d === undefined ? 4 : d) : String(parseFloat((+v).toFixed(d === undefined ? 4 : d))));
  const rng = s => { s = (s >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

  // ── Logistische Folge x_{n+1} = r · x_n · (1 − x_n) ──
  const logi = (r, x) => r * x * (1 - x);
  function lorbit(r, x0, n) { const o = [x0]; let x = x0; for (let i = 0; i < n; i++) { x = logi(r, x); o.push(x); } return o; }
  // Langzeitverhalten nach 4000 Schritten: Periode p (1 … 64) mit den Werten, oder p = 0 (keine Periode erkennbar)
  function attractor(r, x0) {
    let x = x0; for (let i = 0; i < 4000; i++) x = logi(r, x);
    if (!isFinite(x)) return { p: -1, vals: null };
    const v = [x]; for (let i = 0; i < 200; i++) { x = logi(r, x); v.push(x); }
    if (v.some(q => !isFinite(q) || Math.abs(q) > 1e6)) return { p: -1, vals: null };
    for (let p = 1; p <= 64; p++) { let ok = true; for (let i = 0; i + p < v.length; i++) if (Math.abs(v[i] - v[i + p]) > 1e-6) { ok = false; break; } if (ok) return { p, vals: v.slice(0, p).sort((a, b) => a - b) }; }
    return { p: 0, vals: null };
  }
  // Ljapunow-Exponent: Mittel von ln|f′(x)| = ln|r(1 − 2x)| (negativ: stabil, positiv: Chaos)
  function lyap(r, x0) { let x = x0; for (let i = 0; i < 1000; i++) x = logi(r, x); let s = 0; const N = 4000; for (let i = 0; i < N; i++) { x = logi(r, x); s += Math.log(Math.max(1e-300, Math.abs(r * (1 - 2 * x)))); } return s / N; }
  const R_BIF = [3, 1 + Math.sqrt(6), 3.5440903595519, 3.5644072660954, 3.5687594195, 3.5696916098], R_INF = 3.5699456718709, DELTA = 4.669201609;
  const per2 = r => { const d = Math.sqrt((r + 1) * (r - 3)); return [(r + 1 - d) / (2 * r), (r + 1 + d) / (2 * r)]; };

  // ── Zellautomaten: eine Zeile Zellen (0 oder 1); die neue Zelle hängt von der linken, eigenen und rechten Zelle ab ──
  // Nachbarschaft als Zahl k = 4·links + 2·Mitte + 1·rechts; die neue Zelle ist Bit k der Regelnummer (Wolfram-Nummerierung)
  function caRows(rule, start, seed, rows) {
    const w = 2 * rows + 1, out = [], R = rng(seed || 1);
    let a = new Uint8Array(w); if (start === 'rand') for (let i = 0; i < w; i++) a[i] = R() < 0.5 ? 1 : 0; else a[rows] = 1;
    out.push(a);
    for (let r = 1; r < rows; r++) { const b = new Uint8Array(w); for (let i = 0; i < w; i++) { const k = 4 * (i > 0 ? a[i - 1] : 0) + 2 * a[i] + (i < w - 1 ? a[i + 1] : 0); b[i] = (rule >> k) & 1; } out.push(b); a = b; }
    return out;
  }
  const bits = rule => Array.from({ length: 8 }, (_, i) => (rule >> (7 - i)) & 1);   // Bit 7 … 0 (Nachbarschaften 111 … 000)
  const popcount = n => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
  const RULE_INFO = { 90: 'Die neue Zelle lebt genau dann, wenn genau eine der beiden Nachbarinnen lebt (linke ⊕ rechte). Aus einer Zelle entsteht das Sierpinski-Dreieck.', 30: 'Links chaotisch, rechts geordnet: Die mittlere Spalte sieht aus wie Zufall und wurde früher als Zufallsgenerator benutzt.', 110: 'Aus wenigen Regeln entstehen wandernde Muster, die zusammenstossen. Regel 110 kann jede Rechnung eines Computers nachbilden.', 184: 'Verkehrsmodell: Eine 1 ist ein Auto, das nach rechts fährt, wenn vor ihm frei ist. Staus wandern nach links.', 150: 'Die neue Zelle ist die Summe der drei Zellen modulo 2 (links ⊕ Mitte ⊕ rechts).', 250: 'Die Zellen breiten sich gleichmässig aus: Jede lebende Zelle hat lebende Nachbarinnen in der nächsten Zeile.' };

  // ── Zufallswachstum (DLA): Teilchen irren auf einem Gitter umher, bis sie neben dem Gebilde haften (Wahrscheinlichkeit stick) ──
  const DLA_C = new Map();
  function dla(n, seed, stick) {
    const key = n + '|' + seed + '|' + stick; if (DLA_C.has(key)) return DLA_C.get(key);
    const R = rng(seed || 1), G = 1001, c = 500, occ = new Uint8Array(G * G), px = new Int16Array(n), py = new Int16Array(n);
    occ[c * G + c] = 1; px[0] = 0; py[0] = 0; let Rmax = 1, k = 1, steps = 0;
    const DX = [1, -1, 0, 0], DY = [0, 0, 1, -1];
    const near = (x, y) => occ[(y + c) * G + x + c + 1] || occ[(y + c) * G + x + c - 1] || occ[(y + c + 1) * G + x + c] || occ[(y + c - 1) * G + x + c];
    while (k < n && steps < 4e8) {
      let a = R() * 2 * Math.PI, x = Math.round((Rmax + 5) * Math.cos(a)), y = Math.round((Rmax + 5) * Math.sin(a));
      for (;;) {
        const d = Math.hypot(x, y);
        if (d > 2 * Rmax + 30 || d > 495) { a = R() * 2 * Math.PI; x = Math.round((Rmax + 5) * Math.cos(a)); y = Math.round((Rmax + 5) * Math.sin(a)); continue; }
        if (d > Rmax + 6) { const L = Math.floor(d - Rmax - 4), j = Math.floor(R() * 4); x += DX[j] * L; y += DY[j] * L; steps++; continue; }   // weit weg: grosser Sprung
        const j = Math.floor(R() * 4); x += DX[j]; y += DY[j]; steps++;
        if (occ[(y + c) * G + x + c]) { x -= DX[j]; y -= DY[j]; continue; }
        if (near(x, y) && R() < stick) { occ[(y + c) * G + x + c] = 1; px[k] = x; py[k] = y; k++; Rmax = Math.max(Rmax, Math.hypot(x, y)); break; }
      }
    }
    const o = { n: k, px, py, Rmax }; if (DLA_C.size > 12) DLA_C.clear(); DLA_C.set(key, o); return o;
  }
  // Masse und Radius: N(r) Teilchen im Kreis mit Radius r; Steigung der Ausgleichsgeraden durch (ln r, ln N) ist die Dimension
  function massRadius(D, m) {
    m = m || D.n; const rmax = Math.max(6, 0.75 * Math.max(...Array.from({ length: m }, (_, i) => Math.hypot(D.px[i], D.py[i])))), out = [];
    for (let r = 3; r <= rmax; r *= 1.35) { let N = 0; for (let i = 0; i < m; i++) if (Math.hypot(D.px[i], D.py[i]) <= r) N++; out.push({ r, N }); }
    const P = out.filter(q => q.r >= 4).map(q => [Math.log(q.r), Math.log(q.N)]), nP = P.length;
    if (nP < 2) return { T: out, D: NaN, q: NaN };
    const mx = P.reduce((s, p) => s + p[0], 0) / nP, my = P.reduce((s, p) => s + p[1], 0) / nP; let sxy = 0, sxx = 0; P.forEach(p => { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) * (p[0] - mx); });
    return { T: out, D: sxy / sxx, q: my - sxy / sxx * mx };
  }

  // ───────────── Rechenwege ─────────────
  const mkSt = () => { const st = []; const f = k => s => { st.push({ k, s }); }; return { st, h: f('h'), p: f('p'), e: f('e'), res: f('res'), note: f('note') }; };
  function docFeig(P) {
    const B = mkSt(), r = P.r, x0 = P.x0, O = lorbit(r, x0, 6);
    B.p('Die Folge $x_{n+1}=r\\cdot x_n\\cdot(1-x_n)$ beschreibt eine Population als Anteil der grösstmöglichen: Viele Tiere vermehren sich stark ($r\\cdot x_n$), werden aber durch knappes Futter gebremst ($1-x_n$).');
    B.e('r=' + fmt(r, 4) + ',\\qquad x_0=' + fmt(x0, 4));
    B.h('Die ersten Schritte');
    for (let i = 1; i <= 4; i++) B.e('x_{' + i + '}=' + fmt(r, 4) + '\\cdot ' + fmt(O[i - 1], 6) + '\\cdot(1-' + fmt(O[i - 1], 6) + ')\\approx ' + fmt(O[i], 6));
    B.h('Fester Punkt');
    if (r > 1) {
      const xs = 1 - 1 / r, d = Math.abs(2 - r);
      B.p('Ein fester Punkt erfüllt $x^*=r\\cdot x^*\\cdot(1-x^*)$. Neben $x^*=0$ ist das');
      B.e('x^*=1-\\frac{1}{r}=1-\\frac{1}{' + fmt(r, 4) + '}\\approx ' + fmt(xs, 4));
      B.p('Er zieht die Folge an, wenn die Steigung von $f(x)=r\\,x\\,(1-x)$ dort zwischen $-1$ und $1$ liegt: $f\'(x^*)=r\\,(1-2x^*)=2-r$.');
      B.e('|f\'(x^*)|=|2-' + fmt(r, 4) + '|' + (Math.abs(d - parseFloat(fmt(d, 4))) < 1e-9 ? '=' : '\\approx ') + fmt(d, 4) + (d < 1 ? '<1' : '>1'));
    } else B.p('Für $r\\le 1$ stirbt die Population aus: $x_n\\to 0$.');
    B.h('Langzeitverhalten');
    const A = attractor(r, x0), L = lyap(r, x0);
    if (A.p > 0) {
      B.p('Nach 4000 Schritten wiederholen sich die Werte mit der Periode ' + A.p + (A.p <= 4 ? ': $x\\approx ' + A.vals.map(v => fmt(v, 4)).join(',\\ ') + '$.' : '.'));
      if (A.p === 2) { const q = per2(r); B.e('x_{1,2}=\\frac{r+1\\mp\\sqrt{(r+1)(r-3)}}{2r}\\approx ' + fmt(q[0], 4) + ',\\ ' + fmt(q[1], 4)); }
    } else if (A.p === 0) B.p('Auch nach 4000 Schritten ist keine Periode bis 64 zu erkennen: Die Folge verhält sich chaotisch. Zwei fast gleiche Startwerte führen bald zu völlig verschiedenen Folgen.');
    else B.p('Die Folge wächst über alle Grenzen ($r>4$ oder $x_0$ ausserhalb von $[0,1]$).');
    if (isFinite(L)) B.p('Ljapunow-Exponent (mittlerer Logarithmus der Steigung): $\\lambda\\approx ' + fmt(L, 3) + '$ – ' + (L < -1e-3 ? 'negativ: Kleine Abweichungen verschwinden.' : L > 1e-3 ? 'positiv: Kleine Abweichungen wachsen, das ist Chaos.' : 'nahe null: an einer Verzweigung.'));
    B.h('Verdopplungen der Periode');
    B.p('Bei $r_1=3$ wird aus dem festen Punkt eine Periode 2, bei $r_2\\approx 3.4495$ eine Periode 4, bei $r_3\\approx 3.5441$ eine Periode 8 … Die Abstände schrumpfen immer mit fast demselben Faktor:');
    B.e('\\frac{r_2-r_1}{r_3-r_2}\\approx\\frac{' + fmt(R_BIF[1] - R_BIF[0], 4) + '}{' + fmt(R_BIF[2] - R_BIF[1], 4) + '}\\approx ' + fmt((R_BIF[1] - R_BIF[0]) / (R_BIF[2] - R_BIF[1]), 3) + ',\\qquad\\frac{r_3-r_2}{r_4-r_3}\\approx ' + fmt((R_BIF[2] - R_BIF[1]) / (R_BIF[3] - R_BIF[2]), 3));
    B.p('Diese Quotienten streben gegen die Feigenbaum-Konstante $\\delta\\approx 4.669$. Ab $r_\\infty\\approx 3.5699$ beginnt das Chaos.');
    B.res('$r=' + fmt(r, 4) + '$: ' + (A.p > 0 ? 'Periode ' + A.p : A.p === 0 ? 'Chaos' : 'die Folge flieht'));
    return { title: 'Logistische Folge', st: B.st };
  }
  function docCA(P) {
    const B = mkSt(), rule = P.rule, bt = bits(rule), rows = caRows(rule, P.start, P.seed, P.rows), last = rows[rows.length - 1], live = last.reduce((s, v) => s + v, 0);
    B.p('Jede Zelle ist lebend (1) oder leer (0). Die neue Zelle darunter hängt von drei Zellen ab: links, Mitte, rechts. Für die 8 möglichen Nachbarschaften legt die Regel fest, ob die neue Zelle lebt.');
    B.h('Regelnummer im Zweiersystem');
    B.e(rule + '=' + bt.map((b, i) => b + '\\cdot ' + Math.pow(2, 7 - i)).join('+'));
    B.p('Die Ziffern gehören der Reihe nach zu den Nachbarschaften: ' + ['111', '110', '101', '100', '011', '010', '001', '000'].map((nb, i) => '$' + nb + '\\to ' + bt[i] + '$').join(', ') + '.');
    if (RULE_INFO[rule]) B.p(RULE_INFO[rule]);
    B.h('Zählung');
    const n = rows.length - 1;
    if (rule === 90 && P.start !== 'rand') {
      B.p('Bei Regel 90 aus einer einzigen Zelle hat Zeile $n$ genau $2^{s}$ lebende Zellen, wobei $s$ die Anzahl Einsen von $n$ im Zweiersystem ist:');
      B.e('n=' + n + '=' + n.toString(2) + '_2,\\qquad s=' + popcount(n) + ',\\qquad 2^{' + popcount(n) + '}=' + Math.pow(2, popcount(n)));
    }
    B.p('In der untersten Zeile (Zeile ' + n + ') leben ' + live + ' Zellen.');
    B.res('Regel ' + rule + ' $=' + bt.join('') + '_2$');
    return { title: 'Zellautomat', st: B.st };
  }
  function docDLA(P) {
    const B = mkSt(), D = dla(P.n, P.seed, P.stick), M = massRadius(D);
    B.p('Ein Teilchen startet weit weg und irrt zufällig umher: in jedem Schritt eine Gitterzelle nach links, rechts, oben oder unten. Kommt es neben das Gebilde, bleibt es mit der Wahrscheinlichkeit $p$ haften; sonst irrt es weiter. Dann kommt das nächste Teilchen.');
    B.e('N=' + D.n + ',\\qquad p=' + fmt(P.stick, 2));
    B.p('Die Spitzen fangen die meisten Teilchen ab, bevor sie in die Buchten gelangen: Darum wachsen verzweigte Äste, wie bei Eisblumen, Korallen oder einem Kupferbaum in der Elektrolyse.');
    B.h('Masse und Radius');
    B.p('Wie viele Teilchen $N(r)$ liegen im Kreis mit Radius $r$ um den Startpunkt? Für eine gefüllte Scheibe wäre $N\\sim r^2$, für eine Linie $N\\sim r$.');
    M.T.filter((q, i) => i % 2 === 0).slice(0, 5).forEach(q => B.e('r=' + fmt(q.r, 1) + ':\\quad N=' + q.N));
    B.p('Die Steigung der Ausgleichsgeraden durch die Punkte $(\\ln r\\,|\\,\\ln N)$ ist die fraktale Dimension:');
    B.e('D\\approx ' + fmt(M.D, 2));
    B.res('Zufallswachstum: $D\\approx ' + fmt(M.D, 2) + '$ (Theorie für grosse Gebilde: etwa $1.71$)');
    B.note('Mit kleinerem $p$ dringen die Teilchen tiefer in die Buchten ein: Das Gebilde wird dichter, die Dimension grösser.');
    return { title: 'Zufallswachstum (DLA)', st: B.st };
  }
  const doc = (v, P) => (v === 'feig' ? docFeig(P) : v === 'ca' ? docCA(P) : v === 'dla' ? docDLA(P) : null);

  // ───────────── LaTeX ─────────────
  function tex(v, P) {
    if (v === 'feig') {
      const pts = [], r0 = 2.6, r1 = 4, NR = 80;
      for (let i = 0; i <= NR; i++) { const r = r0 + (r1 - r0) * i / NR; let x = 0.5; for (let k = 0; k < 400; k++) x = logi(r, x); for (let k = 0; k < 30; k++) { x = logi(r, x); pts.push('(' + fmt((r - r0) * 5, 3) + ',' + fmt(x * 5, 3) + ')'); } }
      const O = lorbit(P.r, P.x0, 20), cw = []; for (let i = 0; i < 20; i++) cw.push('(' + fmt(O[i] * 5, 3) + ',' + fmt(O[i + 1] * 5, 3) + ')', '(' + fmt(O[i + 1] * 5, 3) + ',' + fmt(O[i + 1] * 5, 3) + ')');
      return '% Feigenbaum-Diagramm (r von 2.6 bis 4, x von 0 bis 1) und Spinnwebdiagramm für r = ' + fmt(P.r, 4) + ', x0 = ' + fmt(P.x0, 4) + ' – aus J\\sqrt{10}\n' +
        '\\begin{tikzpicture}\n  \\draw[->] (0,0) -- (7.4,0) node[right] {$r$}; \\draw[->] (0,0) -- (0,5.4) node[above] {$x$};\n  \\foreach \\r in {3,3.5,4} \\draw ({(\\r-2.6)*5},0.1) -- ({(\\r-2.6)*5},-0.1) node[below] {\\r};\n' +
        '  \\fill[blue!70!black] plot[only marks, mark=*, mark size=0.15pt] coordinates {' + pts.join(' ') + '};\n  \\draw[red!70!black, thick] ({(' + fmt(P.r, 4) + '-2.6)*5},0) -- ++(0,5);\n\\end{tikzpicture}\\qquad\n' +
        '\\begin{tikzpicture}\n  \\draw[->] (0,0) -- (5.4,0) node[right] {$x_n$}; \\draw[->] (0,0) -- (0,5.4) node[above] {$x_{n+1}$};\n  \\draw[gray] (0,0) -- (5,5);\n  \\draw[blue!70!black, thick, domain=0:5, samples=80] plot (\\x, {' + fmt(P.r, 4) + '*\\x*(1-\\x/5)});\n' +
        '  \\draw[orange!80!black] (' + fmt(O[0] * 5, 3) + ',0) -- ' + cw.join(' -- ') + ';\n\\end{tikzpicture}\n';
    }
    if (v === 'ca') {
      const n = Math.min(P.rows, 32), R = caRows(P.rule, P.start, P.seed, n), w = R[0].length, s = Math.min(0.2, 12 / w), L = [];
      R.forEach((row, y) => row.forEach((c, x) => { if (c) L.push('(' + fmt(x * s, 3) + ',' + fmt(-y * s, 3) + ')'); }));
      return '% Zellautomat Regel ' + P.rule + ' (' + bits(P.rule).join('') + ' im Zweiersystem), ' + n + ' Zeilen – aus J\\sqrt{10}\n\\begin{tikzpicture}\n  \\foreach \\p in {' + L.join(',') + '} \\fill[blue!70!black] \\p rectangle ++(' + fmt(s, 3) + ',' + fmt(-s, 3) + ');\n  \\node[anchor=north west, font=\\small] at (0,' + fmt(-n * s - 0.15, 3) + ') {Regel ' + P.rule + '};\n\\end{tikzpicture}\n';
    }
    if (v === 'dla') {
      const D = dla(P.n, P.seed, P.stick), s = 5 / Math.max(10, D.Rmax), L = [];
      for (let i = 0; i < D.n; i++) L.push('(' + fmt(D.px[i] * s, 3) + ',' + fmt(D.py[i] * s, 3) + ')');
      return '% Zufallswachstum (DLA): ' + D.n + ' Teilchen, Haftwahrscheinlichkeit ' + fmt(P.stick, 2) + ', Zufallsfolge ' + P.seed + ' – aus J\\sqrt{10}\n\\begin{tikzpicture}\n  \\fill[blue!70!black] plot[only marks, mark=*, mark size=' + fmt(Math.max(0.2, s * 14), 2) + 'pt] coordinates {' + L.join(' ') + '};\n\\end{tikzpicture}\n';
    }
    return '';
  }
  return { logi, lorbit, attractor, lyap, R_BIF, R_INF, DELTA, per2, caRows, bits, popcount, RULE_INFO, dla, massRadius, doc, tex, fmt };
})();

// ───────────── Szenen ─────────────
const frcT = s => '\\text{' + s + '}';
// Feigenbaum-Diagramm (links, Ausschnitt verschieb- und zoombar) und Spinnwebdiagramm (rechts)
function frSceneFeig(S, W, H, C) {
  const P = C.P, fs = C.fs, R = stLayout(W, H, [{ w: 0.6, rows: [1] }, { w: 0.4, rows: [1] }]), dark = typeof algPal === 'function' && algPal().dark;
  const m = kitFrame(S, R[0], C, { x0: 2.4, x1: 4, y0: 0, y1: 1 }, { title: '\\text{Feigenbaum-Diagramm}', xlab: 'r', ylab: 'x' });
  if (typeof document !== 'undefined') {
    const sc = frDpr(), w = Math.max(10, Math.round((m.R - m.L) * sc)), h = Math.max(10, Math.round((m.B - m.T) * sc)), key = [m.win.x0, m.win.x1, m.win.y0, m.win.y1, w, h, dark].join('|');
    if (!FR.feig || FR.feig.key !== key) {
      const cv = frCanvas(w, h), c2 = cv.getContext('2d'), img = c2.createImageData(w, h), cnt = new Uint16Array(w * h), N = 1200;
      for (let i = 0; i < w; i++) { const r = m.win.x0 + (m.win.x1 - m.win.x0) * (i + 0.5) / w; let x = 0.5; for (let k = 0; k < 600; k++) x = r * x * (1 - x); for (let k = 0; k < N; k++) { x = r * x * (1 - x); const j = Math.floor((m.win.y1 - x) / (m.win.y1 - m.win.y0) * h); if (j >= 0 && j < h) cnt[j * w + i]++; } }
      const col = dark ? [150, 200, 255] : [20, 70, 150];
      for (let k = 0; k < w * h; k++) if (cnt[k]) { const a = Math.min(255, 70 + 60 * Math.log(1 + cnt[k])); img.data[4 * k] = col[0]; img.data[4 * k + 1] = col[1]; img.data[4 * k + 2] = col[2]; img.data[4 * k + 3] = a; }
      c2.putImageData(img, 0, 0); FR.feig = { key, cv };
    }
    S.img(m.L, m.T, m.R - m.L, m.B - m.T, FR.feig.cv);
  }
  shlBox(S, 'diag', m.L, m.T, m.R, m.B);
  // r-Linie (ziehbar)
  const xr = m.X(P.r);
  if (xr >= m.L && xr <= m.R) {
    S.line(xr, m.T, xr, m.B, { col: ST_R, lw: 2 }); shl(S, 'rline', [[xr, m.T], [xr, m.B]]);
    if (!C.exp) S.hits.push({ id: 'r', x: xr - 9, y: m.T, w: 18, h: m.B - m.T, move: qx => { P.r = kitClamp(kitR(m.IX(kitClamp(qx, m.L, m.R)), 4), 0.5, 4); } });
    S.rich(Math.min(xr + fs * 0.4, m.R - fs * 4), m.T + fs * 1.1, '\\col{r}{r=' + FracC.fmt(P.r, 4) + '}', { size: fs * 0.95, al: 'l', bs: 'm' });
  }
  // Spinnwebdiagramm
  const q = difFrame(S, R[1], { x0: 0, x1: 1, y0: 0, y1: 1 }, C, { title: '\\text{Spinnwebdiagramm}', xlab: 'x_n', ylab: 'x_{n+1}' }); S.maps.side = q;
  S.line(q.X(0), q.Y(0), q.X(1), q.Y(1), { col: 'M', lw: 1.2, dash: true });
  const fpts = []; for (let i = 0; i <= 120; i++) { const x = i / 120, y = P.r * x * (1 - x); fpts.push([q.X(x), q.Y(Math.max(-0.05, Math.min(1.05, y)))]); }
  S.poly(fpts, { col: ST_B, lw: 2.2 }); shl(S, 'parab', fpts);
  const O = FracC.lorbit(P.r, P.x0, 60), web = [[q.X(O[0]), q.Y(0)]];
  for (let i = 0; i < 60; i++) { if (!(Math.abs(O[i + 1]) < 2)) break; web.push([q.X(O[i]), q.Y(O[i + 1])], [q.X(O[i + 1]), q.Y(O[i + 1])]); }
  const cl = web.map(p => [kitClamp(p[0], q.L, q.R), kitClamp(p[1], q.T, q.B)]);
  S.poly(cl.slice(0, 17), { col: ST_O, lw: 1.8 }); if (cl.length > 17) S.poly(cl.slice(16), { col: ST_O, lw: 0.9, a: 0.6 }); shl(S, 'web', cl.slice(0, 17));
  if (P.r > 1) { const xs = 1 - 1 / P.r; if (xs > 0 && xs < 1) { S.circ(q.X(xs), q.Y(xs), 4.5, { fill: ST_G, stroke: 'W', lw: 1.2 }); shlC(S, 'fix', q.X(xs), q.Y(xs), 12); } }
  kitDragPt(S, q, C, 'x0', P.x0, 0, { col: ST_O, hl: 'x0', r: 6 }, x => { P.x0 = kitClamp(kitR(x, 3), 0.001, 0.999); });
  const A = FracC.attractor(P.r, P.x0);
  S.rich(q.L + fs * 0.5, q.T + fs * 1.1, A.p > 0 ? '\\col{g}{' + frcT('Periode') + '\\ ' + A.p + '}' : A.p === 0 ? '\\col{r}{' + frcT('Chaos') + '}' : '\\col{r}{' + frcT('flieht') + '}', { size: fs, al: 'l', bs: 'm' });
}
// Zellautomat: Zeilen als Bild, darunter die acht Nachbarschaften der Regel (anklicken schaltet die neue Zelle um)
function frSceneCA(S, W, H, C) {
  const P = C.P, fs = C.fs, rows = FracC.caRows(P.rule, P.start, P.seed, P.rows), w = rows[0].length, dark = typeof algPal === 'function' && algPal().dark;
  const tabH = fs * 5.2, top = fs * 2.4, avH = H - top - tabH - fs, avW = W - fs * 2, cell = Math.max(0.5, Math.min(avW / w, avH / rows.length)), gw = cell * w, gh = cell * rows.length, x0 = (W - gw) / 2, y0 = top;
  S.rich(W / 2, fs * 1.2, '\\text{Regel}\\ ' + P.rule + '=' + FracC.bits(P.rule).join('') + '_2', { size: fs * 1.05, col: 'T', al: 'c', bs: 'm' });
  shlBox(S, 'num', W / 2 - fs * 7, fs * 0.2, W / 2 + fs * 7, fs * 2.2);
  if (typeof document !== 'undefined') {
    const sc = frDpr(), cv = frCanvas(Math.max(1, gw * sc), Math.max(1, gh * sc)), c2 = cv.getContext('2d'), cs = cell * sc;
    c2.fillStyle = dark ? '#7db7f0' : '#1f4f99';
    rows.forEach((row, y) => row.forEach((c, x) => { if (c) c2.fillRect(Math.floor(x * cs), Math.floor(y * cs), Math.ceil(cs), Math.ceil(cs)); }));
    S.img(x0, y0, gw, gh, cv, { px: cell >= 2 });
  }
  S.rect(x0, y0, gw, gh, { stroke: 'G', lw: 1 }); shlBox(S, 'grid', x0, y0, x0 + gw, y0 + gh);
  // Regeltabelle
  const bt = FracC.bits(P.rule), bw = Math.min(fs * 4.2, (W - fs * 2) / 8), u = bw / 4.4, ty = H - tabH + fs * 0.3, tx = (W - bw * 8) / 2;
  ['111', '110', '101', '100', '011', '010', '001', '000'].forEach((nb, i) => {
    const bx = tx + i * bw + (bw - 3 * u) / 2, k = 7 - i;
    for (let j = 0; j < 3; j++) S.rect(bx + j * u, ty, u, u, { fill: nb[j] === '1' ? (dark ? '#7db7f0' : '#1f4f99') : 'W', stroke: 'M', lw: 1 });
    S.rect(bx + u, ty + u * 1.15, u, u, { fill: bt[i] ? ST_O : 'W', stroke: ST_O, lw: 1.6 });
    S.text(bx + 1.5 * u, ty + u * 2.75, String(k === 0 ? 1 : Math.pow(2, k)), { size: fs * 0.72, col: 'M', al: 'c', bs: 'm', notr: true });
    if (!C.exp) S.hits.push({ id: 'b' + k, x: bx - 2, y: ty - 2, w: 3 * u + 4, h: u * 2.3, on: () => { P.rule = P.rule ^ (1 << k); } });
  });
  shlBox(S, 'rule', tx, ty - 3, tx + bw * 8, ty + u * 3.1);
}
// Zufallswachstum: Teilchen nach Ankunft eingefärbt; rechts ln N über ln r
function frSceneDLA(S, W, H, C) {
  const P = C.P, fs = C.fs, R = stLayout(W, H, [{ w: 0.58, rows: [1] }, { w: 0.42, rows: [1] }]), D = FracC.dla(P.n, P.seed, P.stick), dark = typeof algPal === 'function' && algPal().dark;
  const m = C.t !== null && C.t !== undefined ? Math.max(1, Math.floor(C.t * D.n)) : D.n, r0 = R[0], side = Math.min(r0.w - fs, r0.h - fs * 2.4), cx = r0.x + r0.w / 2, cy = r0.y + fs * 2.2 + side / 2, s = side / 2 / Math.max(12, D.Rmax * 1.05);
  S.rich(r0.x + r0.w / 2, r0.y + fs * 1.1, '\\text{Teilchen}:\\ ' + m + (m < D.n ? '\\ /\\ ' + D.n : ''), { size: fs, col: 'T', al: 'c', bs: 'm' });
  if (typeof document !== 'undefined') {
    const sc = frDpr(), cv = frCanvas(side * sc, side * sc), c2 = cv.getContext('2d'), ps = Math.max(1, s * sc * 1.05);
    for (let i = 0; i < m; i++) { const t = i / Math.max(1, D.n - 1), col = dark ? [Math.round(120 + 135 * t), Math.round(200 - 60 * t), Math.round(255 - 150 * t)] : [Math.round(30 + 200 * t), Math.round(60 + 60 * t), Math.round(160 - 120 * t)];
      c2.fillStyle = 'rgb(' + col.join(',') + ')'; c2.fillRect((side / 2 + D.px[i] * s) * sc - ps / 2, (side / 2 - D.py[i] * s) * sc - ps / 2, ps, ps); }
    S.img(cx - side / 2, cy - side / 2, side, side, cv);
  }
  shlBox(S, 'cluster', cx - side * 0.35, cy - side * 0.35, cx + side * 0.35, cy + side * 0.35);
  S.circ(cx, cy, 4, { fill: ST_R, stroke: 'W', lw: 1 }); shlC(S, 'seed', cx, cy, 10);
  const M = FracC.massRadius(D, m);
  if (M.T.length >= 2 && isFinite(M.D)) {
    const xs = M.T.map(q => Math.log(q.r)), ys = M.T.map(q => Math.log(Math.max(1, q.N)));
    const q = difFrame(S, R[1], { x0: Math.min(...xs) - 0.2, x1: Math.max(...xs) + 0.2, y0: Math.max(0, Math.min(...ys) - 0.5), y1: Math.max(...ys) + 0.6 }, C, { xlab: '\\ln r', ylab: '\\ln N' }); S.maps.side = q;
    const xa = Math.log(4), xb = Math.max(...xs), a = [q.X(xa), q.Y(M.q + M.D * xa)], b = [q.X(xb), q.Y(M.q + M.D * xb)];
    S.line(a[0], a[1], b[0], b[1], { col: ST_R, lw: 2 }); shl(S, 'fit', [a, b]);
    xs.forEach((x, i) => { S.circ(q.X(x), q.Y(ys[i]), 4, { fill: ST_B, stroke: 'W', lw: 1 }); });
    shlBox(S, 'pts', q.L, q.T, q.R, q.B);
    S.rich(q.L + fs * 0.6, q.T + fs * 1.1, '\\col{r}{' + frcT('Steigung') + '\\ D\\approx ' + FracC.fmt(M.D, 2) + '}', { size: fs, al: 'l', bs: 'm' });
  }
}

if (typeof module !== 'undefined' && module.exports) module.exports = { FracC };
