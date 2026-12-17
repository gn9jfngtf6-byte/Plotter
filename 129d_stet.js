// ═══════════════════════════════════════════════════════════════════
// 129d_stet.js — Thema «Stetigkeit (ε-δ)» (Baukasten 120_kit.js, Gruppe Funktionen)
//
// Zwei Ansichten: «ed» ε-δ-Bedingung am Graphen einer stetigen Funktion (Stelle x₀, ε und δ wählbar, grösstes passendes δ),
// «un» unstetige Stellen (Sprung, falscher Wert in einer Lücke, Polstelle, sin(1/x)): zu kleinem ε passt kein δ.
// Stet: Rechenkern (Katalog der Funktionen, grösstes δ, grösste Abweichung, Zeugenpunkt, Rechenwege); danach die Szene und kitDefine.
// Bedingung: Für alle x im Definitionsbereich mit |x − x₀| < δ gilt |f(x) − f(x₀)| < ε.
// ═══════════════════════════════════════════════════════════════════

const Stet = (function () {
  const CAP = 8, EMIN = 0.05, EMAX = 3, DMIN = 0.01, DMAX = 3;
  const EA = 1e-4, DA = 1e-10, DU = 1e-5;                                 // kleinste Werte, die eine Animation erreichen darf (ε; δ in ed; δ in un)
  const r4 = v => Math.round(v * 1e4) / 1e4 + 0;
  // Zahl mit d Nachkommastellen ohne Nullen am Schluss (nie in Exponentenschreibweise)
  const nfix = (v, d) => { const t = (+v).toFixed(d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); return t === '-0' ? '0' : t; };
  // Nachkommastellen für kleine Werte: mindestens 4, bei kleinem v zwei Stellen mehr als die erste gültige Ziffer
  const decOf = v => Math.max(4, Math.min(12, v > 0 ? Math.ceil(-Math.log10(v) - 1e-9) + 2 : 4));
  const fmt = v => nfix(v, decOf(Math.abs(v))), par = s => (/^-/.test(String(s)) ? '(' + s + ')' : String(s));
  // Formatierer für einen Rechenweg: nach einer Animation sind ε und δ klein, dann braucht es mehr Stellen
  const fm = I => { const D = Math.max(4, Math.min(12, Math.ceil(-Math.log10(Math.min(I.eps, I.del)) - 1e-9) + 2)), F = v => nfix(v, D), p = Math.pow(10, D);
    return { D, F, EQ: v => (Math.abs(v - Math.round(v * p) / p) < 1e-5 / p ? '=' : '\\approx ') + F(v) }; };
  // ── stetige Funktionen (Ansicht ed): f, Term (tex), Rohsyntax (raw), Einsetzen (at), Definitionsbereich (dom), Ausschnitt ──
  const FN = {
    lin: { name: 'f(x) = 2x − 1', tex: '2x-1', raw: '2*x-1', f: x => 2 * x - 1, at: x => '2\\cdot ' + par(x) + '-1', win: { x0: -2, x1: 4, y0: -4, y1: 6 } },
    par: { name: 'f(x) = x²', tex: 'x^2', raw: 'x^2', f: x => x * x, at: x => par(x) + '^2', win: { x0: -3, x1: 3, y0: -1, y1: 6 } },
    cub: { name: 'f(x) = x³ − 3x', tex: 'x^3-3x', raw: 'x^3-3*x', f: x => x * x * x - 3 * x, at: x => par(x) + '^3-3\\cdot ' + par(x), win: { x0: -3, x1: 3, y0: -5, y1: 5 } },
    sqrt: { name: 'f(x) = √x', tex: '\\sqrt{x}', raw: 'sqrt(x)', f: x => (x >= 0 ? Math.sqrt(x) : NaN), at: x => '\\sqrt{' + x + '}', lo: 0, win: { x0: -1, x1: 6, y0: -1, y1: 3.5 } },
    rec: { name: 'f(x) = 1/x', tex: '\\frac{1}{x}', raw: '1/x', f: x => (x === 0 ? NaN : 1 / x), at: x => '\\frac{1}{' + x + '}', not: 0, win: { x0: -3, x1: 4, y0: -5, y1: 5 } },
    sin: { name: 'f(x) = sin x', tex: '\\sin x', raw: 'sin(x)', f: x => Math.sin(x), at: x => '\\sin(' + x + ')', win: { x0: -4, x1: 7, y0: -2, y1: 2 } },
    abs: { name: 'f(x) = |x|', tex: '|x|', raw: 'abs(x)', f: x => Math.abs(x), at: x => '|' + x + '|', win: { x0: -4, x1: 4, y0: -1, y1: 5 } }
  };
  // ── unstetige Stellen (Ansicht un): f mit dem Wert an der Stelle x₀; pieces: stetige Stücke zum Zeichnen; s: Schwelle für ε ──
  const UN = {
    jump: { name: 'Sprung', x0: 1, y0: 2, s: 1, f: x => (x < 1 ? x : x + 1), pieces: [{ f: x => (x < 1 ? x : NaN), raw: 'x' }, { f: x => (x >= 1 ? x + 1 : NaN), raw: 'x+1' }], open: [[1, 1]],
      tex: 'f(x)=x\\ \\,(x<1),\\qquad f(x)=x+1\\ \\,(x\\ge 1)', def: '**Funktion:** Für $x<1$ ist $y=x$, für $x\\geq 1$ ist $y=x+1$.', at: x => (Number(x) < 1 ? '' : par(x) + '+1'),
      why: 'Links von $x_0=1$ ist $f(x)<1$, also um mehr als $1$ von $f(1)=2$ entfernt. Für $\\varepsilon\\leq 1$ hilft kein noch so kleines $\\delta$.', win: { x0: -2, x1: 4, y0: -2, y1: 5 } },
    hole: { name: 'Falscher Wert in einer Lücke', x0: 1, y0: 3, s: 1, f: x => (x === 1 ? 3 : x + 1), pieces: [{ f: x => (x < 1 ? x + 1 : NaN), raw: 'x+1' }, { f: x => (x > 1 ? x + 1 : NaN), raw: 'x+1' }], open: [[1, 2]],
      tex: 'f(x)=x+1\\ \\,(x\\neq 1),\\qquad f(1)=3', def: '**Funktion:** Für $x\\neq 1$ ist $y=x+1$; an der Stelle $1$ ist der Funktionswert $3$.', at: x => par(x) + '+1',
      why: 'Links von $x_0=1$ ist $f(x)<2$, also um mehr als $1$ von $f(1)=3$ entfernt. Für $\\varepsilon\\leq 1$ hilft kein noch so kleines $\\delta$.', win: { x0: -2, x1: 4, y0: -2, y1: 5 } },
    pole: { name: 'Polstelle', x0: 0, y0: 0, s: Infinity, f: x => (x === 0 ? 0 : 1 / x), pieces: [{ f: x => (x < 0 ? 1 / x : NaN), raw: '1/x' }, { f: x => (x > 0 ? 1 / x : NaN), raw: '1/x' }], open: [],
      tex: 'f(x)=\\frac{1}{x}\\ \\,(x\\neq 0),\\qquad f(0)=0', def: '**Funktion:** Für $x\\neq 0$ ist $y=\\frac{1}{x}$; an der Stelle $0$ ist der Funktionswert $0$.', at: x => '\\frac{1}{' + x + '}',
      why: 'Nahe bei $0$ wird $\\frac{1}{x}$ beliebig gross. Zu jedem $\\varepsilon$ und jedem $\\delta$ gibt es deshalb Punkte ausserhalb des ε-Streifens.', win: { x0: -3, x1: 3, y0: -5, y1: 5 } },
    osc: { name: 'Schwingung sin(1/x)', x0: 0, y0: 0, s: 1, f: x => (x === 0 ? 0 : Math.sin(1 / x)), pieces: [{ f: x => (x < 0 ? Math.sin(1 / x) : NaN) }, { f: x => (x > 0 ? Math.sin(1 / x) : NaN) }], open: [],
      tex: 'f(x)=\\sin\\frac{1}{x}\\ \\,(x\\neq 0),\\qquad f(0)=0', def: '**Funktion:** Für $x\\neq 0$ ist $y=\\sin\\frac{1}{x}$; an der Stelle $0$ ist der Funktionswert $0$.', at: x => '\\sin\\frac{1}{' + x + '}',
      why: 'In jeder Nähe von $0$ nimmt $\\sin\\frac{1}{x}$ alle Werte von $-1$ bis $1$ an. Für $\\varepsilon\\leq 1$ hilft kein noch so kleines $\\delta$.', win: { x0: -1, x1: 1, y0: -1.6, y1: 1.6 } }
  };
  const fnOk = k => Object.prototype.hasOwnProperty.call(FN, k), unOk = k => Object.prototype.hasOwnProperty.call(UN, k);
  // Stelle x₀ in den Definitionsbereich holen
  function fixX0(k, x0) {
    const F = FN[k]; let x = Math.round((Number.isFinite(+x0) ? +x0 : 1) * 10) / 10; x = Math.max(-5, Math.min(5, x)) + 0;
    if (F.lo !== undefined && x < F.lo) x = F.lo; if (F.not !== undefined && Math.abs(x - F.not) < 0.05) x = F.not + 0.1;   // an der Lücke selbst gibt es keinen Funktionswert
    return Math.round(x * 10) / 10 + 0;
  }
  // Erste Stelle in Richtung dir (±1), an der |f(x) − y0| ≥ eps wird (Abstand von x0); Infinity, wenn der Graph bis CAP im Streifen bleibt.
  // Stellen ausserhalb des Definitionsbereichs (f nicht endlich) stellen keine Bedingung; eine Polstelle wird vorher erreicht.
  function exit(f, x0, y0, eps, dir) {
    const h = 1e-3; let prev = 0;
    for (let i = 1; i * h <= CAP + 1e-9; i++) {
      const d = i * h, y = f(x0 + dir * d);
      if (!Number.isFinite(y)) { prev = d; continue; }
      if (Math.abs(y - y0) >= eps) {
        let a = prev, b = d;                                              // a: noch im Streifen, b: draussen
        for (let k = 0; k < 50; k++) { const c = (a + b) / 2, yc = f(x0 + dir * c); if (!Number.isFinite(yc) || Math.abs(yc - y0) < eps) a = c; else b = c; }
        return b;
      }
      if (Math.abs(y - y0) >= eps - 1e-6) {                                // der Graph berührt den Rand des Streifens fast: grösste Abweichung in der Nähe genau suchen
        let a = Math.max(0, d - h), b = d + h; const g = c => { const yc = f(x0 + dir * c); return Number.isFinite(yc) ? Math.abs(yc - y0) : -1; };
        for (let k = 0; k < 60; k++) { const c1 = a + (b - a) / 3, c2 = b - (b - a) / 3; if (g(c1) < g(c2)) a = c1; else b = c2; }
        const c = (a + b) / 2; if (g(c) >= eps - 1e-9 && c > d - h * 0.999 && c < d + h * 0.999) return c;   // nur ein Scheitel im Innern zählt; sonst folgt die echte Austrittsstelle
      }
      prev = d;
    }
    return Infinity;
  }
  // Grösste Abweichung von y0 im abgeschlossenen δ-Streifen: { x, y, dev }
  function maxDev(f, x0, y0, del) {
    const N = 800; let best = { x: x0, y: y0, dev: 0 };
    for (let i = -N; i <= N; i++) { const x = x0 + del * i / N, y = f(x); if (!Number.isFinite(y)) continue; const dv = Math.abs(y - y0); if (dv > best.dev + 1e-12) best = { x, y, dev: dv }; }
    return best;
  }
  // Auswertung für die Ansicht ed
  function ed(P) {
    const F = FN[P.fn], x0 = P.x0, y0 = F.f(x0), eps = P.eps, del = P.del;
    const dl = exit(F.f, x0, y0, eps, -1), dr = exit(F.f, x0, y0, eps, 1), dmax = Math.min(dl, dr), ok = del <= dmax + 1e-9;
    let w = maxDev(F.f, x0, y0, del);
    if (!ok) {                                                           // Zeuge: eine Stelle echt im δ-Streifen, die nicht im ε-Streifen liegt (möglichst rund)
      const dir = dr <= dl ? 1 : -1, bad = x => { const y = F.f(x); return Math.abs(x - x0) < del - 1e-12 && Number.isFinite(y) && Math.abs(y - y0) >= eps; };
      const mid = x0 + dir * (dmax + del) / 2, cand = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => Math.round(mid * Math.pow(10, n)) / Math.pow(10, n)).concat([mid, x0 + dir * dmax]); let x = cand.find(bad);   // zuletzt die Austrittsstelle selbst (liegt immer draussen)
      if (x === undefined) { let bd = -1; for (let i = -799; i <= 799; i++) { const q = x0 + del * i / 800, y = F.f(q); if (bad(q) && Math.abs(y - y0) > bd) { bd = Math.abs(y - y0); x = q; } } }
      if (x !== undefined) { const y = F.f(x); w = { x, y, dev: Math.abs(y - y0) }; }
    }
    return { kind: 'ed', F, f: F.f, pieces: [{ f: F.f, raw: F.raw }], open: [], x0, y0, eps, del, dl, dr, dmax, ok, w, win: F.win, tex: 'f(x)=' + F.tex };
  }
  // Auswertung für die Ansicht un (alles exakt aus der Bauart der vier Funktionen)
  function un(P) {
    const U = UN[P.fn], x0 = U.x0, y0 = U.y0, eps = P.eps, del = P.del, k = P.fn;
    const dmax = k === 'pole' ? 0 : k === 'osc' ? (eps > 1 ? Infinity : 0) : Math.max(0, eps - 1), ok = del <= dmax + 1e-9;
    let w = null;
    if (!ok) {
      let x;
      if (k === 'pole') x = Math.min(del / 2, 1 / eps);
      else if (k === 'osc') { const n = Math.max(0, Math.floor((1 / del - Math.PI / 2) / (2 * Math.PI)) + 1); x = 1 / (Math.PI / 2 + 2 * Math.PI * n); }
      else x = x0 - (del + dmax) / 2;
      if (k !== 'osc') { const good = q => q !== x0 && Math.abs(q - x0) < del - 1e-12 && Math.abs(U.f(q) - y0) >= eps, c = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => Math.round(x * Math.pow(10, n)) / Math.pow(10, n)).find(good); if (c !== undefined) x = c; }
      const y = k === 'osc' ? 1 : U.f(x); w = { x, y, dev: Math.abs(y - y0) };
    }
    return { kind: 'un', U, f: U.f, pieces: U.pieces, open: U.open, x0, y0, eps, del, dl: dmax, dr: dmax, dmax, ok, w, win: U.win, tex: U.tex };
  }
  const info = (v, P) => (v === 'un' ? un(P) : ed(P));

  // ── Rechenwege ──
  const mk = () => { const st = []; const f = k => (s, sc) => { st.push({ k, s, sc }); }; return { st, p: f('p'), e: f('e'), res: f('res'), note: f('note') }; };
  const strips = (B, I, N) => { const F = N.F;
    B.p('**ε-Streifen:** alle $y$, die von $f(x_0)$ weniger als $\\varepsilon=' + F(I.eps) + '$ entfernt sind.'); B.e(F(I.y0 - I.eps) + '<y<' + F(I.y0 + I.eps), 'o');
    B.p('**δ-Streifen:** alle $x$, die von $x_0$ weniger als $\\delta=' + F(I.del) + '$ entfernt sind.'); B.e(F(I.x0 - I.del) + '<x<' + F(I.x0 + I.del), 'v');
  };
  // zwei Zeilen: Funktionswert an der Stelle, dann sein Abstand von f(x₀) (mit dem Vergleich cmp)
  const devLines = (B, I, at, cmp, col, N) => { const w = I.w, xs = N.F(w.x), a = at ? at(xs) : '';
    B.e('f(' + xs + ')' + (a && a !== xs ? '=' + a : '') + N.EQ(w.y), col); B.e('|' + N.F(w.y) + '-' + par(N.F(I.y0)) + '|' + N.EQ(w.dev) + cmp, col); };
  function docEd(P) {
    const B = mk(), I = ed(P), F = I.F, N = fm(I), fmt = N.F, eq = N.EQ, xs = fmt(I.x0);
    B.e('f(x)=' + F.tex + ',\\qquad x_0=' + xs, 'b');
    B.p('**Funktionswert an der Stelle** $x_0$: Um ihn herum liegt der ε-Streifen.');
    B.e('f(' + xs + ')=' + F.at(xs) + eq(I.y0), 'b');
    strips(B, I, N);
    B.p(I.ok ? '**Prüfen:** Am weitesten von $f(x_0)$ entfernt ist der Graph im δ-Streifen an dieser Stelle:' : '**Prüfen:** Ein Punkt im δ-Streifen, der nicht im ε-Streifen liegt:');
    const edge = Math.abs(Math.abs(I.w.x - I.x0) - I.del) < 1e-9, tie = Math.abs(I.w.dev - I.eps) < 1e-9;
    devLines(B, I, F.at, I.ok ? (tie ? '' : '<' + fmt(I.eps)) : '\\geq ' + fmt(I.eps), I.ok ? 'g' : 'r', N);
    if (I.ok && edge) B.note(tie ? 'Diese Stelle ist der Rand des δ-Streifens und gehört nicht mehr dazu: Im Streifen selbst ist die Abweichung überall kleiner als $\\varepsilon$.' : 'Diese Stelle ist der Rand des δ-Streifens; im Streifen selbst ist die Abweichung noch kleiner.');
    B.note(I.ok ? 'Im δ-Streifen bleibt der Graph im ε-Streifen: Dieses $\\delta$ passt zu diesem $\\varepsilon$.' : 'Im δ-Streifen verlässt der Graph den ε-Streifen: Dieses $\\delta$ ist zu gross.');
    B.p('**Grösstes passendes δ:** von $x_0$ aus nach links und nach rechts gehen, bis der Graph den Rand des ε-Streifens erreicht.');
    const side = (d, dir, nm) => {
      if (Number.isFinite(d)) B.e('x_{' + nm + '}\\approx ' + fmt(I.x0 + dir * d) + ',\\qquad ' + (dir < 0 ? xs + '-' + par(fmt(I.x0 + dir * d)) : fmt(I.x0 + dir * d) + '-' + par(xs)) + '\\approx ' + fmt(d), dir < 0 ? 'o' : 'g');
      else B.note(dir < 0 ? 'Nach links bleibt der Graph im ε-Streifen, oder die Funktion ist dort nicht definiert: Von dieser Seite kommt keine Einschränkung.' : 'Nach rechts bleibt der Graph im ε-Streifen: Von dieser Seite kommt keine Einschränkung.');
    };
    side(I.dl, -1, 'l'); side(I.dr, 1, 'r');
    if (Number.isFinite(I.dmax)) B.e('\\delta_{\\max}\\approx ' + fmt(I.dmax), 'v');
    B.note('Stetig an der Stelle $x_0$ heisst: Zu jedem noch so kleinen $\\varepsilon>0$ findet man ein passendes $\\delta>0$.');
    B.res(!Number.isFinite(I.dmax) ? 'Zu $\\varepsilon=' + fmt(I.eps) + '$ passt jedes $\\delta$' : I.ok ? 'Zu $\\varepsilon=' + fmt(I.eps) + '$ passt $\\delta=' + fmt(I.del) + '$ (und jedes kleinere)' : '$\\delta=' + fmt(I.del) + '$ ist zu gross; es passt jedes $\\delta$ bis $' + fmt(I.dmax) + '$');
    return { title: 'ε-δ-Bedingung prüfen', st: B.st };
  }
  function docUn(P) {
    const B = mk(), I = un(P), U = I.U, N = fm(I), fmt = N.F, xs = fmt(I.x0);
    B.p(U.def);
    B.e('x_0=' + xs + ',\\qquad f(' + xs + ')=' + fmt(I.y0), 'b');
    strips(B, I, N);
    if (!I.ok) {
      B.p('**Ein Punkt im δ-Streifen, der nicht im ε-Streifen liegt:**');
      devLines(B, I, P.fn === 'osc' ? null : U.at, '\\geq ' + fmt(I.eps), 'r', N);
      if (I.dmax === 0) { B.note(U.why); B.res('Zu $\\varepsilon=' + fmt(I.eps) + '$ gibt es kein passendes $\\delta$: $f$ ist an der Stelle $x_0=' + xs + '$ nicht stetig'); }
      else { B.note('Dieses $\\delta$ ist zu gross. Weil $\\varepsilon$ grösser als $1$ ist, hat der Sprung im ε-Streifen Platz: Es passt jedes $\\delta$ bis $\\varepsilon-1$.'); B.e('\\delta_{\\max}=' + fmt(I.eps) + '-1=' + fmt(I.dmax), 'v');
        B.res('Für dieses grosse $\\varepsilon$ gibt es ein $\\delta$. Stetig ist $f$ trotzdem nicht: Für $\\varepsilon\\leq 1$ passt kein $\\delta$'); }
    } else {
      if (P.fn === 'osc') B.note('Alle Funktionswerte liegen zwischen $-1$ und $1$, also näher als $\\varepsilon=' + fmt(I.eps) + '$ bei $f(0)=0$: Hier passt jedes $\\delta$.');
      else { B.p('**Dieses ε ist grösser als 1:** Der Sprung hat im ε-Streifen Platz, es passt jedes $\\delta$ bis $\\varepsilon-1$.'); B.e('\\delta_{\\max}=' + fmt(I.eps) + '-1=' + fmt(I.dmax), 'v'); }
      B.note('Stetig heisst aber: Zu jedem noch so kleinen $\\varepsilon>0$ gibt es ein passendes $\\delta$. Wähle $\\varepsilon\\leq 1$.');
      B.res('Für dieses grosse $\\varepsilon$ gibt es ein $\\delta$. Stetig ist $f$ trotzdem nicht: Für $\\varepsilon\\leq 1$ passt kein $\\delta$');
    }
    return { title: 'Warum kein δ passt', st: B.st };
  }
  const doc = (v, P) => (v === 'un' ? docUn(P) : docEd(P));
  // Animation: ε und δ schrumpfen logarithmisch, d. h. in gleichen Zeiten um denselben Faktor (ε fünfmal halbiert, δ sechsmal)
  const animEps = (e0, t) => e0 * Math.pow(2, -5 * Math.max(0, Math.min(1, t))), animDel = (d0, t) => d0 * Math.pow(2, -6 * Math.max(0, Math.min(1, t)));
  // Zustand zum Zeitpunkt t einer Animation: { eps, del, win }. Der Ausschnitt zoomt um (x₀ | f(x₀)) im selben Mass, wie ε (ed, beide Achsen)
  // bzw. δ (un, nur x) schrumpft. Am Ende der Animation wird dieser Zustand übernommen (animEnd): Das Bild bleibt gezoomt.
  // auf n gültige Ziffern runden (sig), abrunden (sigDown) oder aufrunden (sigUp)
  const sigP = (v, n) => Math.pow(10, n - 1 - Math.floor(Math.log10(v) + 1e-12)), r12 = v => Math.round(v * 1e12) / 1e12;
  const sig = (v, n) => (v > 0 ? r12(Math.round(v * sigP(v, n)) / sigP(v, n)) : v), sigDown = (v, n) => (v > 0 ? r12(Math.floor(v * sigP(v, n) * (1 + 1e-12)) / sigP(v, n)) : v), sigUp = (v, n) => (v > 0 ? r12(Math.ceil(v * sigP(v, n) * (1 - 1e-12)) / sigP(v, n)) : v);
  function animState(v, P, t, commit) {
    const I = info(v, P), b0 = P.win || I.win, x0 = I.x0, y0 = I.y0, isU = v === 'un', tt = Math.max(0, Math.min(1, t)), a0 = isU ? P.del : P.eps;
    // Zielwert: auf 2 gültige Ziffern gerundet (damit der Rechenweg nachher mit genau den gezeigten Zahlen rechnet); nie so klein, dass der Ausschnitt unter 0.002 schrumpft
    const lo = Math.max(isU ? DU : EA, a0 * 2e-3 / Math.min(b0.x1 - b0.x0, isU ? Infinity : b0.y1 - b0.y0));
    let aEnd = sig((isU ? animDel : animEps)(a0, 1), 2); if (aEnd < lo) aEnd = sigUp(lo, 2); if (!(aEnd < a0)) aEnd = a0;
    let a = tt >= 1 ? aEnd : a0 * Math.pow(aEnd / a0, tt); if (commit && tt < 1) a = Math.min(a0, Math.max(aEnd, sig(a, 3)));   // bei Pause: 3 gültige Ziffern
    const k = a / a0, zx = { x0: x0 + (b0.x0 - x0) * k, x1: x0 + (b0.x1 - x0) * k };
    if (isU) return { eps: P.eps, del: a, win: { x0: zx.x0, x1: zx.x1, y0: b0.y0, y1: b0.y1 } };
    const I1 = ed(Object.assign({}, P, { eps: a })), dm = Number.isFinite(I1.dmax) ? I1.dmax * 0.92 : P.del;
    const d = dm < P.del ? Math.max(DA, sigDown(dm, 3)) : P.del;         // δ folgt: zu jedem ε ein passendes δ
    return { eps: a, del: d, win: { x0: zx.x0, x1: zx.x1, y0: y0 + (b0.y0 - y0) * k, y1: y0 + (b0.y1 - y0) * k } };
  }
  function animEnd(v, P, t) { const A = animState(v, P, t, true); P.eps = A.eps; P.del = A.del; P.win = A.win; }
  // Schrittweite beim Ziehen der Griffe: passend zum Ausschnitt (1, 2 oder 5 mal eine Zehnerpotenz)
  const nice = raw => { const p = Math.pow(10, Math.floor(Math.log10(raw) + 1e-9)), m = raw / p; return (m <= 1.0001 ? 1 : m <= 2.0001 ? 2 : m <= 5.0001 ? 5 : 10) * p; };
  // Einstellungen bereinigen
  function fix(v, P) {
    // Werte unter EMIN bzw. DMIN (nach einer Animation oder beim Ziehen im gezoomten Bild) bleiben stehen; Unsinn fällt auf die Grenze der Regler
    const num = (x, lo, a, b, d) => { const n0 = Number(x), n = Number.isFinite(n0) ? n0 : d; return n >= lo ? Math.round(Math.min(b, n) * 1e12) / 1e12 : a; };
    P.eps = num(P.eps, EA, EMIN, EMAX, 0.5); P.del = num(P.del, DA, DMIN, DMAX, 0.4);
    if (v === 'un') { if (!unOk(P.fn)) P.fn = 'jump'; return P; }
    if (!fnOk(P.fn)) P.fn = 'par'; P.x0 = fixX0(P.fn, P.x0); P.best = !!P.best; return P;
  }
  return { CAP, EMIN, EMAX, DMIN, DMAX, EA, DA, DU, FN, UN, fmt, fm, nfix, par, fnOk, unOk, fixX0, exit, maxDev, ed, un, info, doc, fix, animEps, animDel, animState, animEnd, nice, sig };
})();

// ── Bild: Graph, ε-Streifen (waagrecht), δ-Streifen (senkrecht), Kästchen, Punkte und Griffe ──
function stetScene(S, W, H, C) {
  const fs = C.fs, v = C.view, P0 = C.P, t = C.t;
  // Animation: ed lässt ε schrumpfen und δ folgt (zu jedem ε ein δ); un lässt δ schrumpfen (kein δ hilft); beides logarithmisch und mit Zoom
  const A = t !== null && t !== undefined ? Stet.animState(v, P0, t) : null, P = A ? Object.assign({}, P0, { eps: A.eps, del: A.del }) : P0;
  const I = Stet.info(v, P), x0 = I.x0, y0 = I.y0, eps = I.eps, del = I.del;
  const r = { x: fs * 0.4, y: fs * 1.1, w: W - fs * 0.8, h: H - fs * 1.4 };
  // Während der Animation zoomt der Ausschnitt mit (Stet.animState); sonst gilt der eingestellte Ausschnitt
  let m;
  if (A) { m = difFrame(S, r, A.win, C, { title: '\\col{b}{' + I.tex + '}' }); S.maps.main = m; }
  else m = kitFrame(S, r, C, I.win, { title: '\\col{b}{' + I.tex + '}' });
  if (!(m.R - m.L > 20 && m.B - m.T > 20)) return;
  const w = m.win, cy = y => kitClamp(y, w.y0, w.y1), cx = x => kitClamp(x, w.x0, w.x1);
  S.text(m.R, r.y + fs * 1.1, I.ok ? 'δ passt zu diesem ε' : I.dmax === 0 ? 'Kein δ passt zu diesem ε' : 'δ ist zu gross', { size: fs, col: I.ok ? ST_G : ST_R, al: 'r', bs: 'm', bold: true });
  // Streifen
  const ya = m.Y(cy(y0 + eps)), yb = m.Y(cy(y0 - eps)), xa = m.X(cx(x0 - del)), xb = m.X(cx(x0 + del));
  if (yb - ya > 0.5) { S.rect(m.L, ya, m.R - m.L, yb - ya, { fill: ST_O, a: 0.13 }); shlBox(S, 'eps', m.L, ya, m.R, yb); }
  if (xb - xa > 0.5) { S.rect(xa, m.T, xb - xa, m.B - m.T, { fill: ST_V, a: 0.11 }); shlBox(S, 'del', xa, m.T, xb, m.B); }
  [y0 + eps, y0 - eps].forEach(y => difSeg(S, m, w.x0, y, w.x1, y, { col: ST_O, lw: 1.4, dash: [7, 4] }));
  [x0 - del, x0 + del].forEach(x => difSeg(S, m, x, w.y0, x, w.y1, { col: ST_V, lw: 1.4, dash: [7, 4] }));
  if (xb - xa > 0.5 && yb - ya > 0.5) { S.rect(xa, ya, xb - xa, yb - ya, { stroke: 'T', lw: 1.8 }); shlBox(S, 'box', xa, ya, xb, yb); }
  // grösstes passendes δ
  if (P.best && I.dmax > 0 && Number.isFinite(I.dmax)) {
    [x0 - I.dmax, x0 + I.dmax].forEach(x => difSeg(S, m, x, w.y0, x, w.y1, { col: ST_G, lw: 1.8, dash: [3, 3], hl: 'best' }));
    const px = m.X(cx(x0 + I.dmax)); if (difInside(m, px, m.T, 2)) difLabel(S, m, px + fs * 3.6, m.T + fs * 1.0, '\\col{g}{\\delta_{\\max}\\approx ' + Stet.fmt(I.dmax) + '}', C, {});
  }
  // Hilfslinien zu x₀ und f(x₀)
  difSeg(S, m, x0, cy(0), x0, y0, { col: 'M', lw: 1, dash: [3, 3] }); difSeg(S, m, cx(0), y0, x0, y0, { col: 'M', lw: 1, dash: [3, 3] });
  // Graph: ausserhalb des δ-Streifens blau, darin grün (im ε-Streifen) oder rot (ausserhalb)
  const colAt = x => (Math.abs(x - x0) < del ? (Math.abs(I.f(x) - y0) < eps ? ST_G : ST_R) : ST_B);
  I.pieces.forEach(pc => difCurve(S, m, pc.raw ? difRaw(pc.f, pc.raw) : pc.f, { colorAt: colAt, hl: 'f', exp: C.exp, lw: 2.6 }));
  // Verweisziele «grün» und «rot»: zusammenhängende Stücke im δ-Streifen
  { const N = 240; let cur = null, key = '';
    const flush = () => { if (cur && cur.length > 1) shl(S, key, cur); cur = null; };
    for (let i = 0; i <= N; i++) { const x = x0 - del + 2 * del * i / N, y = I.f(x), px = m.X(x), py = m.Y(y); if (!Number.isFinite(y) || !difInside(m, px, py, 1) || x === x0 && I.kind === 'un') { flush(); continue; }
      const k = Math.abs(y - y0) < eps ? 'in' : 'out'; if (!cur || k !== key || Math.abs(py - cur[cur.length - 1][1]) > (m.B - m.T) * 0.2) { flush(); key = k; cur = []; } cur.push([px, py]); }
    flush(); }
  // offene und volle Punkte an der unstetigen Stelle
  I.open.forEach(q => { const px = m.X(q[0]), py = m.Y(q[1]); if (difInside(m, px, py, 1)) S.circ(px, py, 5, { fill: 'W', stroke: ST_B, lw: 2.2 }); });
  // Zeugenpunkt (liegt im δ-Streifen, aber nicht im ε-Streifen)
  if (!I.ok && I.w && I.kind === 'un') { const q = difDot(S, m, I.w.x, cy(I.w.y), { fill: ST_R, r: 5 }); if (q) shlC(S, 'wit', q[0], q[1], 12); }
  // Punkt P(x₀ | f(x₀)): in ed ziehbar
  if (v === 'ed' && (t === null || t === undefined)) kitDragPt(S, m, C, 'P', x0, y0, { col: ST_B, hl: 'P', r: 6.5 }, x => { P0.x0 = Stet.fixX0(P0.fn, x); });
  else { const q = difDot(S, m, x0, y0, { fill: ST_B, r: 5.5 }); if (q) shlC(S, 'P', q[0], q[1], 13); }
  if (difInside(m, m.X(x0), m.B, 2)) difLabel(S, m, m.X(x0), m.Y(cy(0)) + (m.Y(cy(0)) > m.B - fs * 1.6 ? -fs * 0.9 : fs * 0.9), 'x_0', C, { size: 0.95 });
  if (difInside(m, m.L, m.Y(y0), 2)) difLabel(S, m, m.X(cx(0)) + (m.X(cx(0)) < m.L + fs * 3.4 ? fs * 2 : -fs * 2), m.Y(y0), 'f(x_0)', C, { size: 0.95 });
  // Griffe für ε (am linken Rand) und δ (am unteren Rand); Beschriftung daneben
  const anim = t !== null && t !== undefined, hx = m.IX(m.L + fs * 1.3), hy = m.IY(m.B - fs * 1.3);
  const ye = y0 + eps <= w.y1 ? y0 + eps : y0 - eps, xd = x0 + del <= w.x1 ? x0 + del : x0 - del;
  if (ye >= w.y0 && ye <= w.y1) { if (!anim) kitDragPt(S, m, C, 'he', hx, ye, { col: ST_O, hl: 'eps', r: 6 }, (x, y) => { const st = Math.min(0.05, Stet.nice((w.y1 - w.y0) / 200)); P0.eps = kitClamp(Math.round(Math.abs(y - y0) / st) * st, st, Stet.EMAX); });
    difLabel(S, m, m.L + fs * 3.6, m.Y(ye) + (ye > y0 ? fs * 0.95 : -fs * 0.95), '\\col{o}{\\varepsilon=' + Stet.fmt(eps) + '}', C, { size: 0.95 }); }
  if (xd >= w.x0 && xd <= w.x1) { if (!anim) kitDragPt(S, m, C, 'hd', xd, hy, { col: ST_V, hl: 'del', r: 6 }, x => { const st = Math.min(0.01, Stet.nice((w.x1 - w.x0) / 1000)); P0.del = kitClamp(Math.round(Math.abs(x - x0) / st) * st, st, Stet.DMAX); });
    difLabel(S, m, m.X(xd) + (xd > x0 ? fs * 3.0 : -fs * 3.0), m.B - fs * 2.6, '\\col{v}{\\delta=' + Stet.fmt(del) + '}', C, { size: 0.95 }); }
}

(function () {
  const sel = o => Object.keys(o).map(id => [id, o[id].name]);
  const eps = { k: 'eps', t: 'range', l: 'ε (halbe Höhe des Streifens)', min: Stet.EMIN, max: Stet.EMAX, step: 0.05, d: 6 }, del = { k: 'del', t: 'range', l: 'δ (halbe Breite des Streifens)', min: Stet.DMIN, max: Stet.DMAX, step: 0.01, d: 6 };
  kitDefine({
    id: 'stet', icon: 'ε', title: 'Stetigkeit (ε-δ)', group: 'fn',
    desc: 'Stetigkeit mit der ε-δ-Bedingung am Graphen: ε-Streifen um f(x₀), δ-Streifen um x₀, grösstes passendes δ; unstetige Stellen (Sprung, falscher Wert in einer Lücke, Polstelle, sin(1/x)), bei denen zu kleinem ε kein δ passt',
    about: 'Die ε-δ-Bedingung am Graphen: Zu jedem ε-Streifen um f(x₀) gibt es einen δ-Streifen um x₀, in dem der Graph im ε-Streifen bleibt. An einer unstetigen Stelle gelingt das nicht.',
    tip: 'Ziehe am orangen Griff, um ε zu ändern, und am violetten Griff, um δ zu ändern. Grün ist der Graph im δ-Streifen dort, wo er im ε-Streifen bleibt.',
    help: ['Der waagrechte orange Streifen enthält alle y, die von f(x₀) weniger als ε entfernt sind. Der senkrechte violette Streifen enthält alle x, die von x₀ weniger als δ entfernt sind.',
      'Das δ passt zum ε, wenn der Graph im violetten Streifen ganz grün ist. Rote Stücke liegen im δ-Streifen, aber nicht im ε-Streifen: Dann ist δ zu gross.',
      'Stetig an der Stelle x₀ ist die Funktion, wenn es zu jedem noch so kleinen ε ein passendes δ gibt. Die Animation «ε → 0» zeigt das; in der Ansicht «Unstetige Stellen» zeigt «δ → 0», dass kein δ hilft.'],
    kw: { _: 'Stetigkeit stetig unstetig Epsilon Delta Grenzwert Analysis', ed: 'Epsilon-Delta-Kriterium ε-δ-Definition stetige Funktion Streifen Umgebung grösstes Delta Stelle x0', un: 'unstetig Unstetigkeitsstelle Sprungstelle Sprung hebbare Lücke Polstelle Oszillation sin(1/x) kein Delta' },
    views: [['ed', 'ε-δ-Bedingung am Graphen'], ['un', 'Unstetige Stellen: kein δ passt']],
    quiz: ['ed', 'un'],
    descs: {
      ed: ['Der {{orange ε-Streifen|eps}} liegt um f(x₀), der {{violette δ-Streifen|del}} um x₀. Verkleinere δ am violetten Griff, bis der Graph im δ-Streifen nirgends mehr {{rot|out}} ist, sondern überall {{grün|in}}: Dann bleibt er im {{schwarz umrandeten Rechteck|box}}, und δ passt zu ε. Ziehe auch den {{Punkt auf dem Graphen|P}} und den orangen Griff für ε.',
        'ε-δ-Bedingung: Eine Funktion f ist an der Stelle x₀ stetig, wenn es zu jedem ε > 0 ein δ > 0 gibt, sodass für alle x mit |x − x₀| < δ gilt: |f(x) − f(x₀)| < ε. Kleine Änderungen von x bewirken dann nur kleine Änderungen von f(x).'],
      un: ['An der {{Stelle mit dem blauen Punkt|P}} macht der Graph einen Sprung, hat einen falschen Wert, eine Polstelle oder schwingt unendlich oft. Verkleinere δ: Im {{violetten δ-Streifen|del}} bleiben immer {{rote Stücke|out}} ausserhalb des {{orangen ε-Streifens|eps}}, zum Beispiel der {{rote Punkt|wit}}. Zu diesem ε passt kein δ.',
        'Eine Funktion ist an der Stelle x₀ unstetig, wenn es ein ε > 0 gibt, zu dem kein δ passt: Wie nahe man auch an x₀ herangeht, es gibt immer Stellen x, deren Funktionswert um mindestens ε von f(x₀) abweicht.']
    },
    def: { ed: { fn: 'par', x0: 1, eps: 0.5, del: 0.4, best: false, win: null }, un: { fn: 'jump', eps: 0.5, del: 0.5, win: null } },
    controls(v) {
      if (v === 'un') return [{ k: 'fn', t: 'select', l: 'Funktion', o: sel(Stet.UN) }, eps, del];
      return [{ k: 'fn', t: 'select', l: 'Funktion', o: sel(Stet.FN) }, { k: 'x0', t: 'num', l: 'Stelle x₀', min: -5, max: 5, step: 0.1 }, eps, del, { k: 'best', t: 'check', l: 'Grösstes passendes δ zeigen' }];
    },
    presets: {
      ed: [['Parabel: δ ist noch zu gross', { fn: 'par', x0: 1, eps: 0.5, del: 0.4 }], ['Gerade: δ = ε/2 passt genau', { fn: 'lin', x0: 1.5, eps: 1, del: 0.5, best: true }], ['Parabel weiter aussen: kleineres δ nötig', { fn: 'par', x0: 2, eps: 0.5, del: 0.12, best: true }],
        ['Wurzel am Rand des Definitionsbereichs', { fn: 'sqrt', x0: 0, eps: 0.5, del: 0.25, best: true }], ['Hyperbel nahe bei der Polstelle', { fn: 'rec', x0: 0.5, eps: 0.5, del: 0.1, best: true }], ['Sinus: ein grosses ε', { fn: 'sin', x0: 1, eps: 2, del: 2, best: false }],
        ['Kubische Funktion am Hochpunkt', { fn: 'cub', x0: -1, eps: 0.5, del: 0.4, best: true }], ['Betrag an der Knickstelle', { fn: 'abs', x0: 0, eps: 0.5, del: 0.5, best: true }]],
      un: [['Sprung: links bleibt es rot', { fn: 'jump', eps: 0.5, del: 0.5 }], ['Sprung mit grossem ε: jetzt passt ein δ', { fn: 'jump', eps: 1.5, del: 0.4 }], ['Falscher Wert in einer Lücke', { fn: 'hole', eps: 0.5, del: 0.4 }],
        ['Polstelle: kein ε hilft', { fn: 'pole', eps: 3, del: 0.2 }], ['Schwingung sin(1/x)', { fn: 'osc', eps: 0.5, del: 0.3 }], ['Schwingung mit ε über 1', { fn: 'osc', eps: 1.2, del: 0.5 }]]
    },
    fix(v, P) { Stet.fix(v, P); },
    // kleine Werte unter den Grenzen der Regler (Zustand nach einer Animation) aus gespeicherten Daten übernehmen
    sanitize(v, P, src) { const e = Number(src.eps), d = Number(src.del); if (e >= Stet.EA && e < Stet.EMIN) P.eps = e; if (d >= Stet.DA && d < Stet.DMIN) P.del = d; },
    animEnd(v, P, t) { Stet.animEnd(v, P, t); },
    scene: { ed: stetScene, un: stetScene },
    anim: { ed: ['▶ ε → 0', 7000], un: ['▶ δ → 0', 6000] },
    doc: (v, P) => Stet.doc(v, P)
  });
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { Stet };
