// Test Lineare Funktionen (80_lin.js, 80b_lin_docs.js, 81_lin_draw.js) ohne Browser:
// Rechenkern (Gerade, Nullstelle, Schnitt, Senkrechte, Lot, Mittelsenkrechte, Anwendungen), Rechenwege, Szenen aller Ansichten
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const sb = { console, Math, JSON, BigInt, document: { getElementById: () => null, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {}, addEventListener() {} }), body: {} }, navigator: {}, setTimeout, clearTimeout, module: { exports: {} } };
sb.window = sb; vm.createContext(sb);
['14_mathinput.js', '16_calculus.js', '20_exact.js', '21_solver.js', '40_stat.js', '41_stat_draw.js', '60_dif.js', '60b_dif_rules.js', '60c_dif_kd.js', '61_dif_draw.js', '80_lin.js', '80b_lin_docs.js', '81_lin_draw.js'].forEach(f =>
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sb, { filename: f }));
const run = c => vm.runInContext(c, sb);
let ok = 0, bad = 0;
const T = (n, c) => { if (c) ok++; else { bad++; console.log('FAIL', n); } };
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-6);

// ── Zahl → Bruch ──
T('Qn(1/3) = 1/3', run('Lin.lineTex(Lin.mk(1/3, 0))') === 'y=\\frac{1}{3}x');
T('Qn(0.25)', run('Lin.lineTex(Lin.mk(0.25, 0))') === 'y=\\frac{1}{4}x');
T('Qn(0) und -0', run('Lin.lineTex(Lin.mk(-0, 0))') === 'y=0');
T('Qn(0.1234) bleibt Dezimalbruch', near(run('Lin.mk(0.1234, 0).m'), 0.1234, 1e-9) && run('Number(Lin.mk(0.1234, 0).mq.d)') > 1000);

// ── Gerade ──
T('durch zwei Punkte', run('(L => L.m === 2 && L.q === 0)(Lin.fromPoints(1, 2, 3, 6))'));
T('gleiche x → senkrecht', run('(L => L.vert && L.x === 2)(Lin.fromPoints(2, 1, 2, 5))'));
T('Punkt und Steigung', run('(L => L.m === -1 && L.q === 4)(Lin.fromPointSlope(1, 3, -1))'));
T('Gleichung f(x)', run("Lin.lineTex(Lin.mk(-1, 3), 'f(x)')") === 'f(x)=-x+3');
T('Gleichung konstant', run('Lin.lineTex(Lin.mk(0, 3))') === 'y=3');
T('Gleichung senkrecht', run('Lin.lineTex(Lin.vline(2))') === 'x=2');

// ── Nullstelle ──
T('Nullstelle 2x+1', run('(z => z.kind === "one" && near(z.x, -0.5))(Lin.zero(Lin.mk(2, 1)))'.replace('near', '((a, b) => Math.abs(a - b) < 1e-9)')));
T('keine Nullstelle y=3', run('Lin.zero(Lin.mk(0, 3)).kind') === 'none');
T('alle Nullstellen y=0', run('Lin.zero(Lin.mk(0, 0)).kind') === 'all');
T('senkrecht', run('Lin.zero(Lin.vline(1)).kind') === 'vert');

// ── Schnitt ──
run('__I = Lin.intersect(Lin.mk(2, 1), Lin.mk(-1, 5))');
T('Schnitt exakt 4/3 | 11/3', near(run('__I.x'), 4 / 3) && near(run('__I.y'), 11 / 3) && run('Number(__I.xq.n)') === 4 && run('Number(__I.xq.d)') === 3);
T('parallel', run('Lin.intersect(Lin.mk(2, 1), Lin.mk(2, 3)).kind') === 'parallel');
T('identisch', run('Lin.intersect(Lin.mk(2, 1), Lin.mk(2, 1)).kind') === 'same');
T('senkrecht × schief', run('(I => I.kind === "point" && I.x === 3 && I.y === 7)(Lin.intersect(Lin.vline(3), Lin.mk(2, 1)))'));
T('zwei senkrechte', run('Lin.intersect(Lin.vline(1), Lin.vline(2)).kind') === 'parallel');

// ── Winkel ──
T('Winkel 45°', near(run('Lin.angle(Lin.mk(1, 0))'), 45, 1e-9));
T('Schnittwinkel rechtwinklig', near(run('Lin.angleBetween(Lin.mk(2, 0), Lin.mk(-0.5, 1))'), 90, 1e-9));
T('Schnittwinkel 2x+1 / -x+5', near(run('Lin.angleBetween(Lin.mk(2, 1), Lin.mk(-1, 5))'), 71.565051, 1e-5));
T('Schnittwinkel Senkrechte', near(run('Lin.angleBetween(Lin.vline(0), Lin.mk(1, 0))'), 45, 1e-9));

// ── Senkrechte, Parallele, Lot, Mittelsenkrechte ──
T('Senkrechte zu 2x+1 durch (1|1): m = -1/2', run('(P => near(P.m, -0.5) && near(P.q, 1.5))(Lin.perpThrough(Lin.mk(2, 1), 1, 1))'.replace(/near/g, '((a, b) => Math.abs(a - b) < 1e-9)')));
T('Senkrechte zu waagrecht', run('Lin.perpThrough(Lin.mk(0, 3), 2, 1).vert') === true);
T('Senkrechte zu senkrecht', run('(P => !P.vert && P.m === 0 && P.q === 4)(Lin.perpThrough(Lin.vline(1), 5, 4))'));
T('Parallele', run('(P => P.m === 2 && P.q === -1)(Lin.parallelThrough(Lin.mk(2, 1), 1, 1))'));
run('__f = Lin.foot(Lin.mk(1, -2), -0.5, 2)');
T('Lotfusspunkt (7/4 | -1/4)', near(run('__f.F.x'), 1.75) && near(run('__f.F.y'), -0.25));
T('Abstand 9√2/4', near(run('__f.dist'), 9 * Math.SQRT2 / 4));
run('__b = Lin.bisector(-3, -1, 3, 3)');
T('Mittelsenkrechte: M (0|1), m = -3/2', run('__b.M.x') === 0 && run('__b.M.y') === 1 && near(run('__b.line.m'), -1.5));
T('Mittelsenkrechte fällt weg bei A = B', run('Lin.bisector(1, 1, 1, 1)') === null);
T('Mittelsenkrechte von waagrechter Strecke senkrecht', run('Lin.bisector(-2, 1, 4, 1).line.vert') === true);

// ── Anwendungen ──
run('__a = Lin.app({ a: 10, b: 0.05 }, { a: 0, b: 0.15 })');
T('Handy: Break-even bei 100 Minuten', near(run('__a.x'), 100) && near(run('__a.y'), 15));
T('Handy: links ist B günstiger', run('__a.belowA') === false);
T('Fitness: 6 Monate / 330', near(run('Lin.app(Lin.APPS[2].A, Lin.APPS[2].B).x'), 6) && near(run('Lin.app(Lin.APPS[2].A, Lin.APPS[2].B).y'), 330));
T('Bewegung: Treffpunkt bei 2 h', near(run('Lin.app(Lin.APPS[3].A, Lin.APPS[3].B).x'), 2));
T('alle Anwendungen haben einen Schnittpunkt', run('Lin.APPS.every(p => Lin.app(p.A, p.B).I.kind === "point")'));
T('gleiche Modelle: kein Punkt', run('Lin.app({ a: 1, b: 2 }, { a: 1, b: 2 }).I.kind') === 'same');

// ── Rechenwege ──
const docOk = (tag, d) => { T(tag + ' Doc', !!d && Array.isArray(d.b) && d.b.length > 0); try { JSON.stringify(d); T(tag + ' serialisierbar', true); } catch (e) { T(tag + ' serialisierbar', false); } };
const safe = (tag, c) => { let d = null, e = null; try { d = run(c); } catch (x) { e = x.message; } T(tag + ' wirft nicht: ' + e, !e); if (d) docOk(tag, d); };
const lines = [[2, 1], [-1, 3], [0.5, -2], [-1.5, 4], [1 / 3, -2 / 3], [0, 3], [0, 0], [1, 0], [-2, 0], [3.25, -0.5]];
lines.forEach(([m, q]) => {
  sb.__m = m; sb.__q = q;
  const tag = 'y=' + m + 'x+' + q;
  safe(tag + ' parDoc', 'Lin.parDoc(Lin.mk(__m, __q), 1)');
  safe(tag + ' zeroDoc', 'Lin.zeroDoc(Lin.mk(__m, __q))');
  safe(tag + ' perpDoc', 'Lin.perpDoc(Lin.mk(__m, __q), 1, 2)');
  safe(tag + ' relDoc par', 'Lin.relDoc(Lin.mk(__m, __q), -1, 2, "par")');
  safe(tag + ' relDoc perp', 'Lin.relDoc(Lin.mk(__m, __q), -1, 2, "perp")');
  lines.forEach(([m2, q2]) => { sb.__m2 = m2; sb.__q2 = q2; ['eq', 'sub', 'add'].forEach(me => { sb.__me = me; safe(tag + ' sysDoc ' + m2 + ',' + q2 + ' ' + me, 'Lin.sysDoc(Lin.mk(__m, __q), Lin.mk(__m2, __q2), __me)'); }); });
});
[[1, 2, 3, 6], [-2, 1, 2, -3], [0, 3, 4, 3], [2, 1, 2, 5]].forEach(p => { sb.__p = p; safe('twoDoc ' + p, 'Lin.twoDoc(...__p)'); });
safe('psDoc', 'Lin.psDoc(1, 2, 3)');
[[-3, -1, 3, 3], [-4, 2, 2, 2], [1, 1, 1, 5], [2, 2, 2, 2]].forEach(p => { sb.__p = p; safe('midDoc ' + p, 'Lin.midDoc(...__p)'); });
for (let i = 0; i < 5; i++) { sb.__i = i; safe('appDoc ' + i, 'Lin.appDoc(Lin.app(Lin.APPS[__i].A, Lin.APPS[__i].B), Lin.APPS[__i])'); }
safe('appDoc parallel', 'Lin.appDoc(Lin.app({ a: 1, b: 2 }, { a: 5, b: 2 }), Lin.APPS[0])');
T('parDoc: Steigungsformel', JSON.stringify(run('Lin.parDoc(Lin.mk(2, 1), 1)')).indexOf('frac{\\\\Delta y}{\\\\Delta x}') >= 0);
T('sysDoc: Schnittwinkel', JSON.stringify(run('Lin.sysDoc(Lin.mk(2, 1), Lin.mk(-1, 5), "eq")')).indexOf('tan') >= 0);

// ── Szenen aller Ansichten ──
const sizes = [[760, 520], [1100, 700], [420, 700], [1400, 800], [640, 460]];
const wins = [{ x0: null, x1: null, y0: null, y1: null }, { x0: -3, x1: 12, y0: -4, y1: 9 }];
const views = ['par', 'two', 'sys', 'app', 'perp'];
const mk = (W, H, view, m, q, m2, q2, win, extra) => {
  sb.__a = { W, H, view, m, q, m2, q2, win, extra };
  return run(`(() => { const a = __a, L = Lin.mk(a.m, a.q), G = Lin.mk(a.m2, a.q2), pre = Lin.APPS[a.extra.pi];
    return linBuildScene(a.W, a.H, Object.assign({ view: a.view, L, G, win: a.win, fs: 12, exp: false, show: { tri: true, zero: true, par: true, perp: true, card: true }, dx: 1, xp: 1, tmode: a.extra.tmode, p1: a.extra.p1, p2: a.extra.p2, tm: 2, R: [-2, 3], meth: a.extra.meth,
      app: Lin.app(pre.A, pre.B), pre, xv: 3, pmode: a.extra.pmode }, {})); })()`);
};
const extras = [];
['pts', 'ps'].forEach(tmode => ['eq', 'sub', 'add'].forEach(meth => ['zero', 'perp', 'mid'].forEach(pmode => [[[1, 2], [3, 6]], [[2, 1], [2, 5]], [[0, 0], [0, 0]], [[-3, 4], [5, -2]]].forEach(([p1, p2]) => [0, 3, 4].forEach(pi => extras.push({ tmode, meth, pmode, p1, p2, pi }))))));
let n = 0;
views.forEach(view => sizes.forEach(([W, H]) => wins.forEach(win => lines.forEach(([m, q], li) => {
  const [m2, q2] = lines[(li * 3 + 1) % lines.length], extra = extras[(n++ * 7) % extras.length];
  let S = null, err = null;
  try { S = mk(W, H, view, m, q, m2, q2, win, extra); } catch (e) { err = e.message; }
  const tag = view + ' ' + W + 'x' + H + ' y=' + m + 'x+' + q + '/' + m2 + 'x+' + q2 + ' ' + JSON.stringify(extra);
  T(tag + ' Fehler ' + err, !err);
  if (!S) return;
  T(tag + ' Primitive', S.p.length > 5);
  T(tag + ' endlich', S.p.every(p => ['x', 'y', 'x1', 'y1', 'x2', 'y2', 'w', 'h', 'r', 'size'].every(k => p[k] === undefined || isFinite(p[k])) && (!p.pts || p.pts.every(q => isFinite(q[0]) && isFinite(q[1])))));
  T(tag + ' Rahmen', !!S.maps.main);
  const rich = S.p.filter(p => p.rich), keys = rich.map(p => p.x.toFixed(2) + '|' + p.y.toFixed(2) + '|' + p.s);
  T(tag + ' keine Doppelungen', new Set(keys).size === keys.length);
  T(tag + ' kein Unicode-Subskript in Rich', rich.every(p => !/[₀₁₂]|[Δ]/.test(p.s)));
  T(tag + ' Ziehpunkte endlich', S.pts.every(q => isFinite(q.x) && isFinite(q.y)));
  if (view === 'par' && !win.x0) T(tag + ' gleicher Massstab', (m => { const sx = (m.R - m.L) / (m.win.x1 - m.win.x0), sy = (m.B - m.T) / (m.win.y1 - m.win.y0); return Math.abs(sx / sy - 1) < 0.02; })(S.maps.main));
}))));

// ── Treppe aus Steigungsdreiecken ──
{
  const J = require(path.join(root, '39c_check.js'));
  const st = (W, H, m, q, sdx, win, o) => { sb.__a = { W, H, m, q, sdx, win, o: o || {} };
    return run(`(() => { const a = __a, L = Lin.mk(a.m, a.q); return linBuildScene(a.W, a.H, Object.assign({ view: 'par', L, G: L, win: a.win, fs: 12, exp: !!a.o.exp, show: { tri: true, zero: true, card: true }, dx: 1, xp: 1, stairs: true, sline: !!a.o.sline, sdx: a.sdx }, {})); })()`); };
  const W0 = { x0: -6, x1: 6, y0: -4, y1: 4 };
  [[2, 1], [-1.5, 2], [0, 3], [1 / 3, -2], [5, 0], [-0.25, 0]].forEach(([m, q]) => [2, 1, 0.5, 0.27, 0.1].forEach(dx => {
    const S = st(900, 600, m, q, dx, W0), mp = S.maps.main, tag = 'Treppe m=' + m + ' Δx=' + dx;
    sb.__mp = mp; sb.__L = [m, q, dx]; const I = run('linStairsInfo(__mp, Lin.mk(__L[0], __L[1]), __L[2])');
    const dots = S.p.filter(p => p.t === 'circ' && p.fill === '#378ADD'), legs = S.p.filter(p => p.t === 'line' && p.a !== undefined && (p.col === '#378ADD' || p.col === '#d9486b'));
    T(tag + ' ist eine Treppe', I.mode === 'stairs' && dots.length >= 1);
    T(tag + ' Punkte liegen auf der Geraden im Abstand Δx', dots.every(p => { const x = mp.IX(p.x), y = mp.IY(p.y); return Math.abs(y - (m * x + q)) < 1e-6 && Math.abs(x / dx - Math.round(x / dx)) < 1e-6; }));
    T(tag + ' kein Punkt fehlt im Bild', (() => { let n = 0; for (let k = Math.ceil(W0.x0 / dx); k <= Math.floor(W0.x1 / dx); k++) { const y = m * k * dx + q; if (y > mp.win.y0 + 1e-9 && y < mp.win.y1 - 1e-9 && k * dx > mp.win.x0 + 1e-9 && k * dx < mp.win.x1 - 1e-9) n++; } return dots.length >= n && dots.length <= n + 4; })());
    T(tag + ' Katheten waagrecht oder senkrecht', legs.length >= 2 && legs.every(p => Math.abs(p.x1 - p.x2) < 1e-6 || Math.abs(p.y1 - p.y2) < 1e-6));
    T(tag + ' keine Hypotenuse (die Gerade wird nicht gezeichnet)', !S.p.some(p => p.t === 'line' && p.lw === 2.6));
    T(tag + ' Verweisziele', ['stair', 'stp'].every(id => (S.hl || []).some(h => h.id === id)) && S.pts.some(p => p.id === 'q') && !S.pts.some(p => p.id === 'p'));
    T(tag + ' ohne NaN', !/NaN|undefined|Infinity/.test(JSON.stringify(S.p.map(p => p.s || ''))) && S.p.every(p => p.t !== 'circ' || (isFinite(p.x) && isFinite(p.y))));
    const d = run('Lin.parDoc(Lin.mk(__L[0], __L[1]), 1, __L[2])'); const es = d.b.filter(b => b.k === 'e'); T(tag + ' Rechenweg hat Rechenzeilen', es.length >= 4); es.forEach(b => { const r = J.line(b.t); T(tag + ' Rechenweg besteht die Kontrolle: ' + b.t + ' ' + JSON.stringify(r), r.length === 0); });
    T(tag + ' Rechenweg: Δy = m·Δx stimmt', (() => { const e = es.find(b => /^\\Delta y=/.test(b.t)), v = e && e.t.split('=').pop(), num = /frac/.test(v) ? (x => +x[1] / +x[2])(/(-?\d+)\}\{(\d+)/.exec(v)) * (/^-/.test(v) ? -1 : 1) : +v; return Math.abs(num - m * dx) < 1e-5; })());
    T(tag + ' Rechenweg nennt die Treppe', /Treppe aus Steigungsdreiecken/.test(JSON.stringify(d)) && !/NaN|undefined/.test(JSON.stringify(d)));
  }));
  { const S = st(900, 600, 2, 1, 0.01, W0); T('sehr kleines Δx: die Punkte bilden die Gerade', S.p.some(p => p.t === 'line' && p.lw === 2.6 && p.col === '#378ADD') && S.p.filter(p => p.t === 'circ').length < 5 && ['stair', 'stp'].every(id => (S.hl || []).some(h => h.id === id))); }
  { const t0 = Date.now(), S = st(900, 600, 2, 1, 0.0001, { x0: -50000, x1: 50000, y0: -40000, y1: 40000 }); T('riesiger Ausschnitt: Gerade, schnell', S.p.length < 400 && Date.now() - t0 < 500); }
  { const S = st(900, 600, 2, 1, 0.2, W0, { sline: true }); T('Gerade zeigen: blasse Gerade unter der Treppe', S.p.some(p => p.t === 'line' && p.a === 0.4)); }
  { const A = st(900, 600, 2, 1, 0.07, W0), B = st(900, 600, 2, 1, 0.07, W0, { exp: true }); T('Export: viele kleine Stufen als ein Linienzug', A.p.length > B.p.length && B.p.some(p => p.t === 'poly' && p.pts.length > 100)); }
  { const S = st(900, 600, 2, 1, 1, W0), mp = S.maps.main; sb.__mp = mp; const r = run('linStairsRange(__mp, Lin.mk(2, 1))'), lo = run('linStairsInfo(__mp, Lin.mk(2, 1), ' + r.lo + ')'), hi = run('linStairsInfo(__mp, Lin.mk(2, 1), ' + r.hi + ')');
    T('Reglerbereich: unten Gerade, oben Treppe', r.lo > 0 && r.lo < r.hi / 5 && lo.mode === 'line' && hi.mode === 'stairs' && run('linStairsInfo(__mp, Lin.mk(2, 1), ' + r.lo * 1.3 + ')').mode === 'stairs'); }
  // tr165: periodische Dezimalzahlen als Bruch
  { const F = v => run('linFracOf(' + v + ')'), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    T('1/3 und 0.333333 → 1/3', eq(F(1 / 3), [1, 3]) && eq(F(0.333333), [1, 3]));
    T('−2/3, 5/3, 5/9, 1/7, −7/6', eq(F(-2 / 3), [-2, 3]) && eq(F(5 / 3), [5, 3]) && eq(F(0.555556), [5, 9]) && eq(F(1 / 7), [1, 7]) && eq(F(-7 / 6), [-7, 6]));
    T('ganze Zahlen und endliche Dezimalzahlen bleiben', [0, 1, -4, 0.5, 0.25, -1.5, 0.125, 0.3333, 0.6667, 2.75, 0.03125, 0.0625, 1e6].every(v => F(v) === null));
    T('kein einfacher Bruch (Wurzel, π) bleibt dezimal', [Math.SQRT2, Math.PI, 2.5298221, 18.434949, 0.123459].every(v => F(v) === null));
    T('Unsinn → null', run('linFracOf(NaN)') === null && run('linFracOf(Infinity)') === null && run('linFracOf(undefined)') === null);
    T('linFmt: Bruch als LaTeX, sonst wie bisher', run('linFmt(1/3)') === '\\frac{1}{3}' && run('linFmt(-2/3)') === '-\\frac{2}{3}' && run('linFmt(0.5)') === '0.5' && run('linFmt(2)') === '2' && run('linFmtS(5/9)') === '\\frac{5}{9}' && run('linFmtS(1.23456)') === run('difNum(1.23456, 3)'));
    T('linDec bleibt dezimal', run('linDec(1/3)') === run('difNum(1/3, 4)'));
    T('linFracPlain für Felder', run('linFracPlain(1/3)') === '1/3' && run('linFracPlain(-5/3)') === '-5/3' && run('linFracPlain(0.5)') === null);
    const all = (m, q, view, extra) => { sb.__b = Object.assign({ m, q }, extra || {}); const S = run(`(() => { const a = __b, L = Lin.mk(a.m, a.q), L2 = Lin.mk(-2 / 3, 5 / 3); return linBuildScene(900, 600, { view: '${view}', L, G: L, L1: L, L2, win: { x0: null, x1: null, y0: null, y1: null }, fs: 12, exp: false, show: { tri: true, zero: true, card: false, table: true }, dx: 1, xp: 1, sdx: 0.5, stairs: !!a.stairs, scoord: !!a.stairs, meth: 'eq', pmode: 'zero', P: [1, 2] }); })()`); return S.p.filter(p => typeof p.s === 'string').map(p => p.s).concat(S.p.filter(p => p.rows).flatMap(p => p.rows.flat())).join(' ¦ '); };
    for (const [view, ex] of [['par', {}], ['par', { stairs: true }], ['sys', {}], ['perp', {}]]) { let txt = ''; try { txt = all(1 / 3, -2 / 3, view, ex); } catch (e) { txt = 'FEHLER ' + e.message; }
      T('Bild ' + view + (ex.stairs ? ' (Treppe)' : '') + ' mit f(x) = x/3 − 2/3: kein 0.3333/0.6667/1.6667, dafür Brüche', !/FEHLER/.test(txt) && !/\d\.\d*(333|666|667)\d*/.test(txt) && /\\frac\{\d+\}\{3\}/.test(txt)); } }
  // Koordinaten einiger Punkte
  [[2, 1], [-1.5, 2], [0, 3], [1 / 3, -2], [5, 0], [-0.25, 0]].forEach(([m, q]) => [2, 1, 0.5, 0.27, 0.1, 0.03, 0.004].forEach(dx => {
    sb.__a = { m, q, sdx: dx, win: W0 };
    const S = run(`(() => { const a = __a, L = Lin.mk(a.m, a.q); return linBuildScene(900, 600, { view: 'par', L, G: L, win: a.win, fs: 12, exp: false, show: { tri: true, zero: true, card: true }, dx: 1, xp: 1, stairs: true, scoord: true, sdx: a.sdx }); })()`);
    const mp = S.maps.main, tag = 'Koordinaten m=' + m + ' Δx=' + dx, ring = S.p.filter(p => p.t === 'circ' && p.fill === 'W' && p.stroke === '#378ADD'), labs = S.p.filter(p => p.t === 'text' && /^\((-?[\d.]+|-?\\frac\{\d+\}\{\d+\})\\,\|\\,(-?[\d.]+|-?\\frac\{\d+\}\{\d+\})\)$/.test(p.s));
    T(tag + ' einige Punkte beschriftet (' + ring.length + ')', ring.length >= (dx <= 0.5 ? 2 : 0) && ring.length <= 9 && labs.length === ring.length);
    T(tag + ' beschriftete Punkte sind Punkte der Treppe', ring.every(p => { const x = mp.IX(p.x), y = mp.IY(p.y); return Math.abs(y - (m * x + q)) < 1e-6 && Math.abs(x / dx - Math.round(x / dx)) < 1e-4 && Math.abs(x) > dx / 2; }));
    T(tag + ' Zahlen der Beschriftung stimmen', labs.every(l => { const NUM = '(-?[\\d.]+|-?\\\\frac\\{\\d+\\}\\{\\d+\\})', val = t => { const f = /^(-?)\\frac\{(\d+)\}\{(\d+)\}$/.exec(t); return f ? (f[1] ? -1 : 1) * f[2] / f[3] : +t; }, v = new RegExp('^\\(' + NUM + '\\\\,\\|\\\\,' + NUM + '\\)$').exec(l.s), x = val(v[1]), y = val(v[2]); return Math.abs(y - (m * x + q)) < 0.0011 * (1 + Math.abs(m)) && ring.some(p => Math.abs(mp.IX(p.x) - x) < 0.0006); }));
    T(tag + ' Beschriftungen berühren sich nicht', labs.every((a, i) => labs.every((b, j) => j <= i || Math.abs(a.y - b.y) >= 12 * 0.9 * 1.1 || Math.abs(a.x - b.x) >= 30)));
    T(tag + ' Verweisziele bleiben', ['stair', 'stp'].every(id => (S.hl || []).some(h => h.id === id)));
  }));
  { const S = st(900, 600, 2, 1, 0.5, W0); T('ohne Schalter keine Koordinaten', !S.p.some(p => p.t === 'circ' && p.fill === 'W')); }
  T('Rechenweg ohne Treppe unverändert', JSON.stringify(run('Lin.parDoc(Lin.mk(2, 1), 1)')) === JSON.stringify(run('Lin.parDoc(Lin.mk(2, 1), 1, 0)')) && !/Treppe/.test(JSON.stringify(run('Lin.parDoc(Lin.mk(2, 1), 1)'))));
}

console.log(ok + ' ok, ' + bad + ' fehlgeschlagen'); process.exit(bad ? 1 : 0);
