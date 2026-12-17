// ═══════════════════════════════════════════════════════════════════
// 129c_komb.js — Kombinatorik (Thema aus dem Baukasten 120_kit.js)
//
// Kb: Rechenkern ohne DOM (Fakultät, Binomialkoeffizient, Anordnungen mit gleichen Objekten, Wege im Gitter,
// Rechenwege). Vier Ansichten wie im Dossier «Kombinatorik»: Produktregel (Baum), Anordnen (Permutation, auch mit
// gleichen Buchstaben), Auswählen k aus n (die Urnenmodelle aus 43_stat_urn.js, dieselbe Darstellung wie im Thema
// «Wahrscheinlichkeit & Statistik») und Wege im Gitter (Binomialkoeffizient, Pascal-Dreieck). tr120
// ═══════════════════════════════════════════════════════════════════
const KOMB_VIEWS = [['tree', 'Produktregel (Baumdiagramm)'], ['perm', 'Anordnen (Permutation)'], ['sel', 'Auswählen k aus n'], ['grid', 'Wege im Gitter']];
const Kb = (function () {
  const fact = n => { let p = 1; for (let i = 2; i <= n; i++) p *= i; return p; };
  const binom = (n, k) => { if (k < 0 || k > n) return 0; let p = 1; for (let i = 1; i <= k; i++) p = p * (n - k + i) / i; return Math.round(p); };
  const N = v => (typeof urnRInt === 'function' ? urnRInt(v) : String(Math.round(v)));          // Tausender mit \,
  // ── Produktregel ──
  const NAMES = ['A', 'B', 'C', 'D'];
  function treeFix(P) {
    P.m = Math.max(1, Math.min(4, Math.round(Number(P.m)) || 1));
    for (let i = 0; i < 4; i++) { P['w' + i] = Math.max(1, Math.min(6, Math.round(Number(P['w' + i])) || 1)); P['o' + i] = !!P['o' + i]; }
    if (!Array.isArray(P.names)) P.names = NAMES.slice();
    P.names = [0, 1, 2, 3].map(i => (typeof P.names[i] === 'string' && P.names[i].length && P.names[i].length <= 24 ? P.names[i] : NAMES[i]));
    const t = treeTotal(P); P.pick = Math.max(0, Math.min(t - 1, Math.round(P.pick) || 0));
    return P;
  }
  const treeW = P => [0, 1, 2, 3].slice(0, P.m).map(i => P['w' + i]), treeO = P => [0, 1, 2, 3].slice(0, P.m).map(i => !!P['o' + i]);
  const treeB = P => treeW(P).map((w, i) => w + (P['o' + i] ? 1 : 0));          // Äste je Stufe
  const treeTotal = P => treeB(P).reduce((a, b) => a * b, 1);
  function treePath(P, idx) { const b = treeB(P), o = []; let r = idx; for (let i = b.length - 1; i >= 0; i--) { o.unshift(r % b[i]); r = Math.floor(r / b[i]); } return o; }
  const treeLab = (P, i, j) => (P['o' + i] && j === P['w' + i] ? '\\text{–}' : '\\text{' + P.names[i].charAt(0).toUpperCase() + '}_{' + (j + 1) + '}');
  // ── Anordnen ──
  const wordOk = t => { if (typeof t !== 'string') return null; const s = t.toUpperCase().replace(/[^A-ZÄÖÜ]/g, ''); return s.length >= 1 && s.length <= 12 ? s : null; };
  function groups(word) { const g = []; for (const ch of word) { const q = g.find(x => x[0] === ch); if (q) q[1]++; else g.push([ch, 1]); } return g; }
  const arrCount = word => groups(word).reduce((a, g) => a / fact(g[1]), fact(word.length));
  // verschiedene Anordnungen in alphabetischer Reihenfolge (höchstens max Stück)
  function arrList(word, max) {
    const a = word.split('').sort(), out = [], used = a.map(() => false), cur = [];
    (function rec() {
      if (out.length >= max) return;
      if (cur.length === a.length) { out.push(cur.join('')); return; }
      for (let i = 0; i < a.length; i++) {
        if (used[i] || (i > 0 && a[i] === a[i - 1] && !used[i - 1])) continue;
        used[i] = true; cur.push(a[i]); rec(); cur.pop(); used[i] = false;
        if (out.length >= max) return;
      }
    })();
    return out;
  }
  // ── Wege im Gitter ──
  function gridFix(P) { P.a = Math.max(1, Math.min(8, Math.round(P.a) || 1)); P.b = Math.max(1, Math.min(8, Math.round(P.b) || 1)); const t = binom(P.a + P.b, P.a); P.pick = Math.max(0, Math.min(t - 1, Math.round(P.pick) || 0)); return P; }
  function gridWord(a, b, idx) {                                  // idx-tes Wort aus a × O und b × N (alphabetisch: N vor O)
    let o = '', ra = a, rb = b, r = idx;
    while (ra + rb > 0) { const withN = rb > 0 ? binom(ra + rb - 1, ra) : 0; if (rb > 0 && r < withN) { o += 'N'; rb--; } else { r -= withN; o += 'O'; ra--; } }
    return o;
  }

  // ── Rechenwege ──
  const mk = () => { const st = []; const f = k => (s, sc) => { st.push({ k, s, sc }); }; return { st, p: f('p'), e: f('e'), res: f('res'), note: f('note') }; };
  const fr = (a, b) => a.map(String).join('\\cdot ');
  function docTree(P) {
    const B = mk(), b = treeB(P), T = treeTotal(P);
    B.p('**Stufen:** Die Auswahl geschieht in ' + P.m + (P.m === 1 ? ' Stufe' : ' Stufen') + '. Auf jeder Stufe zählt man die Möglichkeiten (Äste).');
    for (let i = 0; i < P.m; i++) B.p('Stufe ' + (i + 1) + ': ' + P['w' + i] + (P['o' + i] ? ' Möglichkeiten und «keine», also ' + b[i] : P['w' + i] === 1 ? ' Möglichkeit' : ' Möglichkeiten') + '.');
    B.p('**Produktregel:** Jeder Ast verzweigt sich auf der nächsten Stufe gleich oft. Darum werden die Anzahlen multipliziert, nicht addiert.');
    if (treeO(P).some(x => x)) B.e(treeW(P).map((w, i) => (P['o' + i] ? '(' + w + '+1)' : String(w))).join('\\cdot ') + '=' + fr(b) + (P.m > 1 ? '=' + N(T) : ''), 'v');
    else B.e(P.m > 1 ? fr(b) + '=' + N(T) : String(T), 'v');
    if (treeO(P).some(x => x)) B.note('Darf man auf eine Stufe verzichten, kommt dort der Ast «keine» dazu: eine Möglichkeit mehr.');
    B.res('Es gibt $' + N(T) + '$ ' + (T === 1 ? 'Möglichkeit' : 'Möglichkeiten') + ' (Pfade im Baum)');
    return { title: 'Produktregel', st: B.st };
  }
  function docPerm(P) {
    const B = mk(), w = P.word, n = w.length, g = groups(w), A = arrCount(w), same = g.filter(x => x[1] > 1);
    B.p('**Alle verschieden:** $' + n + '$ Objekte lassen sich auf $' + n + '!$ Arten anordnen: Für den ersten Platz gibt es $' + n + '$ Möglichkeiten, für den zweiten noch $' + (n - 1) + '$ usw.');
    B.e(n + '!=' + (n > 1 ? Array.from({ length: n }, (_, i) => n - i).join('\\cdot ') + '=' : '') + N(fact(n)), 'b');
    if (!same.length) { B.res('Aus $\\mathrm{' + w + '}$ lassen sich $' + N(A) + '$ verschiedene Wörter bilden'); return { title: 'Anordnungen', st: B.st }; }
    B.p('**Gleiche Buchstaben:** Vertauscht man gleiche Buchstaben, entsteht dasselbe Wort. Mehrfach kommen vor:');
    B.e(same.map(x => '\\mathrm{' + x[0] + '}:\\ ' + x[1]).join(',\\quad '), 'o');
    B.p('Jedes Wort ist darum in $' + n + '!$ so oft gezählt, wie man die gleichen Buchstaben untereinander anordnen kann:');
    B.e(same.map(x => x[1] + '!').join('\\cdot ') + '=' + N(same.reduce((p, x) => p * fact(x[1]), 1)), 'o');
    B.p('**Durch diese Zahl teilen:**');
    B.e('\\frac{' + n + '!}{' + same.map(x => x[1] + '!').join('\\cdot ') + '}=\\frac{' + N(fact(n)) + '}{' + N(same.reduce((p, x) => p * fact(x[1]), 1)) + '}=' + N(A), 'v');
    B.res('Aus $\\mathrm{' + w + '}$ lassen sich $' + N(A) + '$ verschiedene Wörter bilden');
    return { title: 'Anordnungen mit gleichen Objekten', st: B.st };
  }
  function docSel(P) {
    const B = mk(), kind = Stat.urnKind(P), info = URN_INFO[kind], F = urnFormula(kind, P.n, P.k);
    B.p('**Zwei Fragen:** Spielt die Reihenfolge eine Rolle? ' + (P.ord ? 'Ja.' : 'Nein.') + ' Darf ein Objekt mehrmals vorkommen (Zurücklegen)? ' + (P.repl ? 'Ja.' : 'Nein.'));
    B.p('**Modell:** ' + info.name + ' (' + info.sub + ').');
    B.e(F.gen, 'b');
    B.p('**Einsetzen:** $n=' + P.n + '$ Objekte, $k=' + P.k + '$ werden ausgewählt.');
    B.e(F.ins.replace(/^=/, ''), 'v');
    if (kind === 'kow' && P.k > 1) B.note('Ohne Reihenfolge: Jede Auswahl lässt sich auf $' + P.k + '!$ Arten anordnen. Darum ist die Anzahl um den Faktor $' + P.k + '!$ kleiner als mit Reihenfolge.');
    if (kind === 'kmw') B.note('Kombinationen mit Wiederholung kommen im Dossier nicht vor; die Formel zählt mit Sternen und Strichen.');
    B.res('Es gibt $' + urnRInt(F.res) + '$ Möglichkeiten');
    return { title: info.name, st: B.st };
  }
  function docGrid(P) {
    const B = mk(), a = P.a, b = P.b, T = binom(a + b, a), w = gridWord(a, b, P.pick);
    B.p('**Ein kürzester Weg** besteht aus $' + a + '$ Schritten nach Osten (O) und $' + b + '$ Schritten nach Norden (N). Jeder Weg ist ein Wort aus diesen Buchstaben, z.B. $\\mathrm{' + w + '}$.');
    B.p('**Anordnungen mit gleichen Objekten:** $' + (a + b) + '$ Buchstaben, davon $' + a + '$-mal O und $' + b + '$-mal N.');
    B.e('\\frac{' + (a + b) + '!}{' + a + '!\\cdot ' + b + '!}=\\frac{' + N(fact(a + b)) + '}{' + N(fact(a)) + '\\cdot ' + N(fact(b)) + '}=' + N(T), 'v');
    B.p('**Binomialkoeffizient:** Man wählt aus den $' + (a + b) + '$ Schritten die $' + b + '$ Schritte nach Norden aus.');
    B.e('\\binom{' + (a + b) + '}{' + b + '}=' + N(T), 'b');
    B.p('**Pascal-Dreieck:** An jeder Kreuzung ist die Anzahl Wege die Summe der Anzahlen links davon und darunter.');
    if (a >= 1 && b >= 1) B.e(N(binom(a + b - 1, b)) + '+' + N(binom(a + b - 1, a)) + '=' + N(T), 'o');
    B.res('Es gibt $' + N(T) + '$ kürzeste Wege');
    return { title: 'Wege im Gitter', st: B.st };
  }
  const doc = (v, P) => ({ tree: docTree, perm: docPerm, sel: docSel, grid: docGrid })[v](P);
  return { fact, binom, N, treeFix, treeW, treeB, treeTotal, treePath, treeLab, wordOk, groups, arrCount, arrList, gridFix, gridWord, doc };
})();

// ── Bilder ──
const KB_COL = [ST_B, ST_G, ST_O, ST_V, ST_R, ST_T];
function kbSceneTree(S, W, H, C) {
  const P = C.P, fs = C.fs, b = Kb.treeB(P), T = Kb.treeTotal(P), path = Kb.treePath(P, P.pick), m = P.m;
  const top = fs * 3.2, bot = H - fs * 4.6, x0 = fs * 2.2, x1 = W - fs * 9, dx = (x1 - x0) / m, X = i => x0 + dx * i;
  // Stufen oben
  for (let i = 0; i < m; i++) {
    const xc = X(i) + dx / 2;
    S.text(xc, fs * 1.0, 'Stufe ' + (i + 1) + ': ' + b[i] + (b[i] === 1 ? ' Ast' : ' Äste'), { size: fs * 0.85, col: 'M', al: 'c', bs: 'm' });
    S.text(xc, fs * 2.1, P.names[i], { size: fs * 0.95, col: KB_COL[i], al: 'c', bs: 'm', bold: true });
    shlBox(S, 'lev', xc - dx * 0.45, fs * 0.3, xc + dx * 0.45, fs * 2.8);
  }
  if (T <= 48) {
    const yL = j => top + (bot - top) * (j + 0.5) / T;                // Blatt j
    const nodes = [[{ x: X(0), y: (top + bot) / 2, lo: 0, n: T, path: true }]];
    S.circ(X(0), (top + bot) / 2, fs * 0.35, { fill: 'T', stroke: 'T' });
    for (let i = 0; i < m; i++) {
      const lvl = [], per = nodes[i][0].n / b[i], fz = Math.min(fs * 0.95, (bot - top) / Math.max(1, nodes[i].length * b[i]) * 0.9);
      nodes[i].forEach(nd => {
        for (let j = 0; j < b[i]; j++) {
          const lo = nd.lo + j * per, y = (yL(lo) + yL(lo + per - 1)) / 2, x = X(i + 1), on = nd.path && path[i] === j;
          S.line(nd.x, nd.y, x, y, { col: on ? ST_V : KB_COL[i], lw: on ? 3.4 : 1.4, a: on ? 1 : 0.75 });
          S.circ(x, y, fs * 0.22, { fill: on ? ST_V : KB_COL[i], stroke: on ? ST_V : KB_COL[i] });
          if (fz >= fs * 0.42) S.rich(x - fs * 0.35, y - fz * 0.55, Kb.treeLab(P, i, j), { size: fz, col: on ? ST_V : KB_COL[i], al: 'r', bs: 'b', bold: on });
          if (i === 0 && j === 0) shlBox(S, 'br', nd.x, Math.min(nd.y, y) - 4, x + 4, Math.max(nd.y, yL(nd.lo + T - 1)) + 4);
          lvl.push({ x, y, lo, n: per, path: on });
        }
      });
      nodes.push(lvl);
    }
    // Blätter anklickbar, Pfadnummern
    const lf = nodes[m], fz = Math.min(fs * 0.85, (bot - top) / T * 0.85);
    lf.forEach((nd, j) => {
      if (fz >= fs * 0.4) S.text(nd.x + fs * 0.6, nd.y, String(j + 1), { size: fz, col: j === P.pick ? ST_V : 'M', al: 'l', bs: 'm', bold: j === P.pick, notr: true });
      if (!C.exp) S.hits.push({ id: 'leaf' + j, x: X(0), y: nd.y - (bot - top) / T / 2, w: W - X(0) - fs * 7, h: (bot - top) / T, on: () => { P.pick = j; } });
    });
    const pp = [[X(0), (top + bot) / 2]]; let lo = 0, nn = T; path.forEach((j, i) => { const per = nn / b[i]; lo += j * per; nn = per; pp.push([X(i + 1), (yL(lo) + yL(lo + nn - 1)) / 2]); });
    shl(S, 'path', pp, false);
  } else {
    // zu viele Pfade: je Stufe die Äste als Punkte, dazwischen «mal»
    const yc = (top + bot) / 2, pp = [];
    S.circ(X(0), yc, fs * 0.35, { fill: 'T', stroke: 'T' }); pp.push([X(0), yc]);
    for (let i = 0; i < m; i++) {
      const x = X(i + 1), h = Math.min(bot - top, b[i] * fs * 2.2), yj = j => yc - h / 2 + h * (j + 0.5) / b[i];
      for (let j = 0; j < b[i]; j++) {
        const on = path[i] === j, px = pp[pp.length - 1];
        S.line(X(i), i === 0 ? yc : px[1], x, yj(j), { col: on ? ST_V : KB_COL[i], lw: on ? 3.4 : 1.2, a: on ? 1 : 0.6 });
        S.circ(x, yj(j), fs * 0.22, { fill: on ? ST_V : KB_COL[i], stroke: on ? ST_V : KB_COL[i] });
        S.rich(x - fs * 0.35, yj(j) - fs * 0.45, Kb.treeLab(P, i, j), { size: fs * 0.8, col: on ? ST_V : KB_COL[i], al: 'r', bs: 'b', bold: on });
        if (i === 0 && j === 0) shlBox(S, 'br', X(0), yc - h / 2 - 4, x + 4, yc + h / 2 + 4);
      }
      if (i < m - 1) S.text(x + dx * 0.5, yc + h / 2 + fs * 1.2, 'jeder Ast verzweigt sich ' + b[i + 1] + '-mal', { size: fs * 0.72, col: 'M', al: 'c', bs: 'm' });
      pp.push([x, yj(path[i])]);
    }
    shl(S, 'path', pp, false);
    S.text((x0 + x1) / 2, top - fs * 0.3, 'Gezeigt ist nur ein Teil der ' + T + ' Pfade.', { size: fs * 0.8, col: 'M', al: 'c', bs: 'm' });
  }
  // Pfad und Anzahl unten
  const lab = path.map((j, i) => Kb.treeLab(P, i, j)).join(',\\ ');
  S.rich(fs * 1.2, H - fs * 2.9, '\\text{Pfad ' + (P.pick + 1) + ':}\\ \\col{v}{(' + lab + ')}', { size: fs * 1.0, col: 'T', al: 'l', bs: 'm' });
  const prod = b.join('\\cdot ') + '=' + Kb.N(T);
  S.rich(W - fs * 1.2, H - fs * 1.2, '\\col{v}{' + (m > 1 ? prod : String(T)) + '\\ \\text{Pfade}}', { size: fs * 1.3, col: 'T', al: 'r', bs: 'm', bold: true });
  shlBox(S, 'tot', W * 0.45, H - fs * 2.4, W - fs * 0.6, H - fs * 0.1);
}
function kbScenePerm(S, W, H, C) {
  const P = C.P, fs = C.fs, w = P.word, n = w.length, g = Kb.groups(w), A = Kb.arrCount(w), max = 120, L = Kb.arrList(w, max), pick = Math.min(P.pick || 0, L.length - 1), cur = L[pick] || w;
  const colOf = ch => KB_COL[g.findIndex(x => x[0] === ch) % KB_COL.length];
  // Kärtchen: die gewählte Anordnung
  const tw = Math.min(fs * 3.2, (W - fs * 4) / n), x0 = (W - tw * n) / 2, y0 = fs * 1.4;
  S.text(W / 2, fs * 0.7, 'Anordnung Nr. ' + (pick + 1), { size: fs * 0.85, col: 'M', al: 'c', bs: 'm' });
  cur.split('').forEach((ch, i) => { const x = x0 + i * tw; S.rect(x + tw * 0.06, y0, tw * 0.88, tw * 1.05, { fill: colOf(ch), a: 0.2, stroke: colOf(ch), lw: 2, r: 6 }); S.text(x + tw / 2, y0 + tw * 0.55, ch, { size: tw * 0.55, col: colOf(ch), al: 'c', bs: 'm', bold: true, notr: true }); });
  shlBox(S, 'tiles', x0, y0 - 2, x0 + tw * n, y0 + tw * 1.05 + 2);
  // gleiche Buchstaben
  const yg = y0 + tw * 1.05 + fs * 1.6, gw = Math.min(fs * 6, (W - fs * 2) / g.length), gx0 = (W - gw * g.length) / 2;
  g.forEach((q, i) => { const x = gx0 + i * gw; S.rich(x + gw / 2, yg, '\\text{' + q[0] + '}:\\ ' + q[1] + '\\text{-mal}', { size: fs * 0.95, col: colOf(q[0]), al: 'c', bs: 'm', bold: q[1] > 1 }); });
  shlBox(S, 'same', gx0, yg - fs * 0.8, gx0 + gw * g.length, yg + fs * 0.8);
  // Formel
  const same = g.filter(x => x[1] > 1), yf = yg + fs * 2.4;
  const F = same.length ? '\\frac{' + n + '!}{' + same.map(x => x[1] + '!').join('\\cdot ') + '}=\\frac{' + Kb.N(Kb.fact(n)) + '}{' + Kb.N(same.reduce((p, x) => p * Kb.fact(x[1]), 1)) + '}=\\col{v}{' + Kb.N(A) + '}' : n + '!=\\col{v}{' + Kb.N(A) + '}';
  S.rich(W / 2, yf, F, { size: fs * 1.25, col: 'T', al: 'c', bs: 'm', bold: true });
  shlBox(S, 'form', W * 0.2, yf - fs * 1.4, W * 0.8, yf + fs * 1.4);
  // Liste aller Anordnungen
  const yl = yf + fs * 2.2, avH = H - yl - fs * 1.6, cw = fs * 0.62 * n + fs * 1.4, cols = Math.max(1, Math.floor((W - fs * 2) / cw)), rows = Math.ceil(L.length / cols), rh = Math.min(fs * 1.35, avH / Math.max(1, rows)), fz = Math.min(fs * 0.85, rh * 0.8);
  if (fz >= fs * 0.36) {
    const lx0 = (W - cols * cw) / 2;
    L.forEach((s, i) => {
      const x = lx0 + (i % cols) * cw, y = yl + Math.floor(i / cols) * rh + rh / 2, on = i === pick;
      if (on) S.rect(x + 2, y - rh / 2 + 1, cw - 4, rh - 2, { fill: ST_V, a: 0.15, r: 4 });
      S.text(x + cw / 2, y, s, { size: fz, col: on ? ST_V : 'T', al: 'c', bs: 'm', bold: on, notr: true });
      if (!C.exp) S.hits.push({ id: 'w' + i, x, y: y - rh / 2, w: cw, h: rh, on: () => { P.pick = i; } });
    });
    shlBox(S, 'list', lx0, yl, lx0 + cols * cw, yl + rows * rh);
  } else shlBox(S, 'list', fs, yl, W - fs, H - fs * 1.6);
  S.text(W / 2, H - fs * 0.7, A > max ? 'Gezeigt sind die ersten ' + max + ' von ' + A + ' Anordnungen (alphabetisch).' : 'Alle ' + A + ' Anordnungen (alphabetisch). Klicke ein Wort an.', { size: fs * 0.8, col: 'M', al: 'c', bs: 'm' });
}
function kbSceneSel(S, W, H, C) {
  const P = C.P, Q = { n: P.n, k: P.k, repl: P.repl, ord: P.ord, view: P.cmp ? 'cmp' : 'one' };
  const rng = Stat.makeRng(P.seed >>> 0 || 1), D = { draw: Stat.urnDraw(Q, rng) }, C2 = Object.assign({}, C, { P: Q, D });
  if (P.cmp) { stSceneUrnCmp(S, W, H, C2); shlBox(S, 'urn', 4, C.fs * 2.2, W - 4, H * 0.72); shlBox(S, 'calc', 4, C.fs * 2.2, W - 4, H * 0.72); return; }
  stSceneUrnOne(S, W, H, C2);
  const R = stLayout(W, H, [{ w: 0.46, rows: [1.15] }, { w: 0.54, rows: [1] }]);
  shlBox(S, 'urn', R[0].x, R[0].y, R[0].x + R[0].w, R[0].y + R[0].h); shlBox(S, 'calc', R[1].x, R[1].y, R[1].x + R[1].w, R[1].y + R[1].h);
}
function kbSceneGrid(S, W, H, C) {
  const P = C.P, fs = C.fs, a = P.a, b = P.b, T = Kb.binom(a + b, a), word = Kb.gridWord(a, b, P.pick);
  const wide = W >= 860, tH = wide ? 0 : fs * 9.5, gw = wide ? W * 0.58 : W, nn = Math.max(a, b, 4);
  const cs = Math.min((gw - fs * 5) / nn, (H - tH - fs * 4) / nn), ox = fs * 2.2 + (wide ? 0 : Math.max(0, (W - fs * 4 - cs * a) / 2)), oy = tH + fs * 2.2 + b * cs + Math.max(0, (H - tH - fs * 4 - nn * cs) / 2), X = i => ox + i * cs, Y = j => oy - j * cs;
  for (let i = 0; i <= a; i++) S.line(X(i), Y(0), X(i), Y(b), { col: 'L', lw: 1.4 });
  for (let j = 0; j <= b; j++) S.line(X(0), Y(j), X(a), Y(j), { col: 'L', lw: 1.4 });
  // Weg
  const pts = [[X(0), Y(0)]]; let i = 0, j = 0; for (const ch of word) { if (ch === 'O') i++; else j++; pts.push([X(i), Y(j)]); }
  for (let q = 1; q < pts.length; q++) S.line(pts[q - 1][0], pts[q - 1][1], pts[q][0], pts[q][1], { col: ST_V, lw: 4.5 });
  shl(S, 'path', pts, false);
  // Anzahlen an den Kreuzungen
  if (P.nums) for (let x = 0; x <= a; x++) for (let y = 0; y <= b; y++) {
    const v = Kb.binom(x + y, x), fz = Math.min(fs * 0.85, cs * 0.34) * (String(v).length > 3 ? 0.8 : 1);
    S.rect(X(x) + 3, Y(y) - fz * 1.25, fz * 0.62 * String(v).length + 6, fz * 1.1, { fill: 'W', a: 0.85, r: 3 });
    S.text(X(x) + 6, Y(y) - fz * 0.7, String(v), { size: fz, col: ST_O, al: 'l', bs: 'm', bold: x === a && y === b, notr: true });
  }
  if (P.nums) shlBox(S, 'num', X(0), Y(b) - fs, X(a) + fs * 2, Y(0) + 2);
  else shlBox(S, 'num', X(0), Y(b), X(a), Y(0));
  // Start und Ziel
  S.circ(X(0), Y(0), fs * 0.45, { fill: ST_B, stroke: 'W', lw: 2 }); S.text(X(0) - fs * 0.6, Y(0) + fs * 0.8, 'A', { size: fs, col: ST_B, al: 'r', bs: 'm', bold: true, notr: true });
  S.circ(X(a), Y(b), fs * 0.55, { fill: ST_R, stroke: 'W', lw: 2 }); S.text(X(a) + fs * 0.9, Y(b) - fs * 1.2, 'B', { size: fs, col: ST_R, al: 'l', bs: 'm', bold: true, notr: true });
  shlC(S, 'A', X(0), Y(0), 14); shlC(S, 'B', X(a), Y(b), 16);
  if (!C.exp) S.hits.push({ id: 'B', x: X(a) - 16, y: Y(b) - 16, w: 32, h: 32, move: (px, py) => { P.a = Math.max(1, Math.min(8, Math.round((px - ox) / cs))); P.b = Math.max(1, Math.min(8, Math.round((oy - py) / cs))); P.pick = 0; } });
  // rechts: Wort und Anzahl
  const rx = wide ? gw + fs * 0.5 : fs * 1.2, rw = W - rx - fs;
  S.text(rx, fs * 1.4, a + '-mal Osten (O), ' + b + '-mal Norden (N)', { size: fs * 0.92, col: 'T', al: 'l', bs: 'm', bold: true });
  S.text(rx, fs * 3.0, 'Weg ' + (P.pick + 1) + ' von ' + T + ':', { size: fs * 0.88, col: 'M', al: 'l', bs: 'm' });
  const lw = Math.min(fs * 1.6, rw / Math.max(1, word.length));
  word.split('').forEach((ch, q) => S.text(rx + lw * (q + 0.5), fs * 4.6, ch, { size: lw * 0.85, col: ch === 'O' ? ST_B : ST_G, al: 'c', bs: 'm', bold: true, notr: true }));
  shlBox(S, 'word', rx - 4, fs * 3.7, rx + lw * word.length + 4, fs * 5.5);
  S.rich(rx, fs * 7.4, '\\frac{' + (a + b) + '!}{' + a + '!\\cdot ' + b + '!}=\\binom{' + (a + b) + '}{' + b + '}=\\col{v}{' + Kb.N(T) + '}', { size: fs * 1.15, col: 'T', al: 'l', bs: 'm', bold: true });
  shlBox(S, 'cnt', rx - 4, fs * 6.2, W - fs * 0.5, fs * 8.6);
  S.text(rx, fs * 10, 'Ziehe B, um das Gitter zu ändern.', { size: fs * 0.8, col: 'M', al: 'l', bs: 'm' });
}

(function () {
  const btn = (box, api, txt, fn) => { const row = api.el('div', 'settings-row'); row.appendChild(api.btn(txt, () => { fn(); api.changed(false); })); box.appendChild(row); };
  kitDefine({
    id: 'komb', icon: 'n!', title: 'Kombinatorik', group: 'sto', before: 'stat',
    desc: 'Produktregel mit Baumdiagramm, Anordnungen (Permutationen) auch mit gleichen Objekten, Auswählen k aus n mit den vier Urnenmodellen, kürzeste Wege im Gitter und Binomialkoeffizient',
    about: 'Möglichkeiten zählen, ohne sie aufzuschreiben: Produktregel, Fakultät, Variationen, Kombinationen und Binomialkoeffizient. Wie viele Wörter lassen sich aus ANANAS bilden?',
    tip: 'Stelle links die Zahlen ein oder wähle ein Beispiel. Im Bild kannst du Pfade, Wörter und Wege anklicken.',
    help: ['Die Ansichten folgen dem Dossier «Kombinatorik»: zuerst die Produktregel, dann das Anordnen aller Objekte, dann das Auswählen von k aus n Objekten.',
      'Beim Anordnen tippst du ein Wort ein (höchstens 12 Buchstaben). Gleiche Buchstaben gelten als gleiche Objekte; bis 120 Wörter werden alle aufgelistet.',
      '«Auswählen k aus n» zeigt dieselben Urnenmodelle wie das Thema «Wahrscheinlichkeit & Statistik». Zwei Fragen legen das Modell fest: Reihenfolge wichtig? Wiederholung erlaubt?'],
    kw: { tree: 'Produktregel Baumdiagramm Stufe Pfad Möglichkeiten zählen Menü Outfit Code multiplizieren Zählprinzip', perm: 'Permutation Fakultät anordnen Anordnung Sitzordnung Wörter Buchstaben gleiche Objekte ANANAS MISSISSIPPI', sel: 'Variation Kombination Binomialkoeffizient Urne Zurücklegen Reihenfolge Lotto Podest k aus n Auswahl', grid: 'Gitter Wege Stadtplan kürzester Weg Binomialkoeffizient Pascal-Dreieck Osten Norden' },
    views: KOMB_VIEWS,
    quiz: ['tree', 'perm', 'sel', 'grid'],
    descs: {
      tree: ['Stelle für jede {{Stufe im Baum|lev}} die Anzahl Möglichkeiten ein: Jeder {{Ast|br}} verzweigt sich auf der nächsten Stufe gleich oft. Klicke auf einen {{einzelnen Pfad|path}}; die {{Anzahl Pfade|tot}} ist das Produkt der Anzahlen.', 'Produktregel: Besteht eine Auswahl aus mehreren Schritten mit w₁, w₂, … Möglichkeiten, gibt es insgesamt w₁ · w₂ · … Möglichkeiten. Darf man auf einen Schritt verzichten, kommt dort eine Möglichkeit («keine») dazu.'],
      perm: ['Tippe links ein Wort ein: Die {{Buchstaben|tiles}} werden auf alle Arten angeordnet. {{Gleiche Buchstaben|same}} ergeben vertauscht dasselbe Wort; darum teilt die {{Formel|form}} durch deren Fakultäten. Unten stehen {{alle Anordnungen|list}}.', 'n verschiedene Objekte lassen sich auf n! = n · (n − 1) · … · 1 Arten anordnen. Sind darunter k₁, k₂, … gleiche, gibt es n! : (k₁! · k₂! · …) verschiedene Anordnungen.'],
      sel: ['Aus der {{Urne|urn}} mit n Kugeln werden k gezogen. Stelle links ein, ob die Reihenfolge zählt und ob zurückgelegt wird: Daraus ergibt sich das Modell und die {{Anzahl Möglichkeiten|calc}}.', 'Reihenfolge wichtig, mit Wiederholung: nᵏ. Reihenfolge wichtig, ohne Wiederholung: n! : (n − k)!. Reihenfolge egal, ohne Wiederholung: Binomialkoeffizient (n über k). Reihenfolge egal, mit Wiederholung: (n + k − 1 über k). Dieselbe Darstellung steht auch im Thema «Wahrscheinlichkeit & Statistik».'],
      grid: ['Ziehe das {{Ziel B|B}}: Jeder {{kürzeste Weg|path}} von {{A|A}} nach B ist ein {{Wort aus O und N|word}}. An jeder Kreuzung steht die {{Anzahl Wege|num}} dorthin; sie ist die Summe der Zahlen links und darunter. Die {{Anzahl aller Wege|cnt}} ist ein Binomialkoeffizient.', 'Ein Weg mit a Schritten nach Osten und b nach Norden ist eine Anordnung mit gleichen Objekten: (a + b)! : (a! · b!) = (a + b über b). Die Zahlen an den Kreuzungen bilden das Pascal-Dreieck.']
    },
    def: {
      tree: { m: 3, w0: 3, w1: 4, w2: 2, w3: 2, o0: false, o1: false, o2: false, o3: false, names: ['Suppe', 'Hauptgericht', 'Dessert', 'D'], pick: 0 },
      perm: { word: 'ANANAS', pick: 0 },
      sel: { n: 5, k: 3, repl: false, ord: true, cmp: false, seed: 12345 },
      grid: { a: 4, b: 3, pick: 0, nums: true }
    },
    controls(v, P) {
      if (v === 'tree') {
        const c = [{ k: 'm', t: 'select', l: 'Anzahl Stufen', o: [[1, '1'], [2, '2'], [3, '3'], [4, '4']] }];
        for (let i = 0; i < 4; i++) if (i < (P.m || 1)) c.push({ k: 'w' + i, t: 'range', l: 'Stufe ' + (i + 1) + ': Möglichkeiten', min: 1, max: 6, step: 1 }, { k: 'o' + i, t: 'check', l: 'Stufe ' + (i + 1) + ': auch «keine» erlaubt' });
        return c;
      }
      if (v === 'perm') return [{ k: 'word', t: 'text', l: 'Wort (höchstens 12 Buchstaben)', ok: Kb.wordOk, err: 'Bitte 1 bis 12 Buchstaben eingeben.' }];
      if (v === 'sel') return [{ k: 'cmp', t: 'check', l: 'Alle vier Modelle vergleichen' }, { k: 'n', t: 'range', l: 'Kugeln in der Urne n', min: 2, max: Stat.URN_MAX_N, step: 1 }, { k: 'k', t: 'range', l: 'Gezogene Kugeln k', min: 1, max: P.repl ? Stat.URN_MAX_K : Math.min(Stat.URN_MAX_K, P.n || 2), step: 1 }, { k: 'ord', t: 'check', l: 'Mit Reihenfolge' }, { k: 'repl', t: 'check', l: 'Mit Zurücklegen' }];
      return [{ k: 'a', t: 'range', l: 'Schritte nach Osten a', min: 1, max: 8, step: 1 }, { k: 'b', t: 'range', l: 'Schritte nach Norden b', min: 1, max: 8, step: 1 }, { k: 'nums', t: 'check', l: 'Anzahlen an den Kreuzungen zeigen' }];
    },
    presets: {
      tree: [['Mensa: Suppe, Hauptgericht, Dessert', { m: 3, w0: 3, w1: 4, w2: 2, w3: 2, names: ['Suppe', 'Hauptgericht', 'Dessert', 'D'] }], ['Mensa: Suppe freiwillig', { m: 3, w0: 3, w1: 4, w2: 2, w3: 2, o0: true, names: ['Suppe', 'Hauptgericht', 'Dessert', 'D'] }],
        ['Kleider: Hose und T-Shirt', { m: 2, w0: 3, w1: 4, w2: 2, w3: 2, names: ['Hose', 'T-Shirt', 'C', 'D'] }], ['Münze dreimal werfen', { m: 3, w0: 2, w1: 2, w2: 2, w3: 2, names: ['1. Wurf', '2. Wurf', '3. Wurf', 'D'] }],
        ['Velo: Farbe, Grösse, Ausstattung', { m: 3, w0: 5, w1: 3, w2: 2, w3: 2, names: ['Farbe', 'Grösse', 'Ausstattung', 'D'] }], ['Vier Stufen mit vielen Pfaden', { m: 4, w0: 4, w1: 3, w2: 5, w3: 3, names: ['A', 'B', 'C', 'D'] }]],
      perm: [['ANANAS', { word: 'ANANAS' }], ['OTTO', { word: 'OTTO' }], ['Lauter verschiedene: MATHE', { word: 'MATHE' }], ['Drei Personen: ABC', { word: 'ABC' }], ['KAPPA', { word: 'KAPPA' }], ['Bauklötze: 4 rote, 2 blaue (RRRRBB)', { word: 'RRRRBB' }], ['MISSISSIPPI', { word: 'MISSISSIPPI' }], ['STATISTIK', { word: 'STATISTIK' }]],
      sel: [['Podest bei 10 Pferden', { n: 10, k: 3, ord: true, repl: false }], ['Zahlenschloss mit 3 Ringen (10 Ziffern)', { n: 10, k: 3, ord: true, repl: true }], ['Dreiergruppe aus 5 Personen', { n: 5, k: 3, ord: false, repl: false }], ['Ämter für 3 von 5 Personen', { n: 5, k: 3, ord: true, repl: false }], ['Münze sechsmal werfen (2 Seiten)', { n: 2, k: 6, ord: true, repl: true }], ['Alle vier Modelle: 5 Kugeln, 3 Züge', { n: 5, k: 3, cmp: true }]],
      grid: [['Stadtplan: 4 nach Osten, 3 nach Norden', { a: 4, b: 3 }], ['5 nach Osten, 2 nach Norden', { a: 5, b: 2 }], ['Quadrat 3 × 3', { a: 3, b: 3 }], ['Gross: 8 × 8', { a: 8, b: 8, nums: false }], ['Ein Schritt nach Norden', { a: 6, b: 1 }]]
    },
    sanitize(v, P, src) {
      if (v === 'tree') { if (Array.isArray(src.names)) P.names = src.names.slice(0, 4); if (isFinite(Number(src.pick))) P.pick = Number(src.pick); for (let i = 0; i < 4; i++) { if (isFinite(Number(src['w' + i]))) P['w' + i] = Number(src['w' + i]); if ('o' + i in src) P['o' + i] = !!src['o' + i]; } }
      if ((v === 'perm' || v === 'grid') && isFinite(Number(src.pick))) P.pick = Number(src.pick);
      if (v === 'sel' && isFinite(Number(src.seed))) P.seed = Math.abs(Math.round(Number(src.seed))) % 2147483647 || 1;
    },
    fix(v, P) {
      if (v === 'tree') {
        Kb.treeFix(P);
      } else if (v === 'perm') { P.word = Kb.wordOk(P.word) || 'ANANAS'; P.pick = Math.max(0, Math.min(Math.min(120, Kb.arrCount(P.word)) - 1, Math.round(P.pick) || 0)); }
      else if (v === 'sel') { Stat.urnFix(P); P.repl = !!P.repl; P.ord = !!P.ord; P.cmp = !!P.cmp; }
      else Kb.gridFix(P);
    },
    extra(v, P, box, api) {
      if (v === 'tree') btn(box, api, 'Nächster Pfad', () => { P.pick = (P.pick + 1) % Kb.treeTotal(P); });
      if (v === 'perm') btn(box, api, 'Nächste Anordnung', () => { P.pick = (P.pick + 1) % Math.min(120, Kb.arrCount(P.word)); });
      if (v === 'sel') btn(box, api, 'Neu ziehen', () => { P.seed = (P.seed * 48271) % 2147483647 || 1; });
      if (v === 'grid') btn(box, api, 'Nächster Weg', () => { P.pick = (P.pick + 1) % Kb.binom(P.a + P.b, P.a); });
    },
    scene: { tree: kbSceneTree, perm: kbScenePerm, sel: kbSceneSel, grid: kbSceneGrid },
    doc: (v, P) => Kb.doc(v, P)
  });
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { Kb, KOMB_VIEWS };
