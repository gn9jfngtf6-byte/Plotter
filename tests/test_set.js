// Test Mengen und Intervalle (112_set.js, Rechenkern SetI) ohne Browser
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, '112_set.js'), 'utf8');
const sb = { console, Math, JSON, module: { exports: {} } }; vm.createContext(sb);
vm.runInContext(src.slice(0, src.indexOf('// ═════════════ Bild')), sb, { filename: '112_set.js' });
const S = sb.module.exports, I = (a, b, ca, cb) => S.mk(a, b, ca, cb), inf = Infinity;
let ok = 0, bad = 0;
const T = (n, c) => { if (c) ok++; else { bad++; console.log('FAIL', n); } };
const str = L => L.map(J => (J.ca ? '[' : '(') + J.a + ',' + J.b + (J.cb ? ']' : ')')).join('u');
const A = I(-2, 3, true, true), B = I(1, 5, false, true);
T('Schnitt', str(S.apply('and', A, B)) === '(1,3]');
T('Vereinigung', str(S.apply('or', A, B)) === '[-2,5]');
T('A ohne B', str(S.apply('amb', A, B)) === '[-2,1]');
T('B ohne A', str(S.apply('bma', A, B)) === '(3,5]');
T('Komplement', str(S.apply('ca', A, B)) === '(-Infinity,-2)u(3,Infinity)');
T('leerer Schnitt', S.apply('and', I(0, 1, true, false), I(1, 2, true, true)).length === 0);
T('Berührpunkt', str(S.apply('and', I(0, 1, true, true), I(1, 2, true, true))) === '[1,1]');
T('getrennte Vereinigung', S.apply('or', I(0, 1, false, false), I(1, 2, false, false)).length === 2);
T('verbundene Vereinigung', str(S.apply('or', I(0, 1, false, true), I(1, 2, false, false))) === '(0,2)');
T('Komplement von R', S.comp([I(-inf, inf)]).length === 0);
T('Komplement Strahl', str(S.comp([I(-inf, 2, false, true)])) === '(2,Infinity)');
T('unendlich offen', I(-inf, 3, true, true).ca === false);
T('Differenz mit Loch', str(S.apply('amb', I(-3, 4, false, true), I(-1, 2, true, false))) === '(-3,-1)u[2,4]');
T('Schreibweise f', S.ivTex(B, 'f').replace(/[{}]/g, '').replace('\\,', '') === ']1;5]');
T('Schreibweise r', S.ivTex(B, 'r') === '(1,\\,5]');
T('Ungleichung', S.ineqTex(B) === '1<x\\le 5' && S.ineqTex(I(-inf, 2, false, true)) === 'x\\le 2');
T('Mengenschreibweise leer', S.builder([]) === '\\{\\,\\}');
// Zufall: Gesetze der Mengenlehre
let err = 0;
const rnd = () => { const a = Math.round(Math.random() * 10 - 5), b = a + Math.round(Math.random() * 6); return I(Math.random() < 0.15 ? -inf : a, Math.random() < 0.15 ? inf : b, Math.random() < 0.5, Math.random() < 0.5); };
const has = (L, x) => L.some(J => (x > J.a || (x === J.a && J.ca)) && (x < J.b || (x === J.b && J.cb)));
for (let n = 0; n < 400; n++) {
  const P = rnd(), Q = rnd();
  for (let x = -7; x <= 12; x += 0.5) {
    const p = has([P], x), q = has([Q], x);
    if (has(S.apply('and', P, Q), x) !== (p && q) || has(S.apply('or', P, Q), x) !== (p || q) || has(S.apply('amb', P, Q), x) !== (p && !q) || has(S.apply('bma', P, Q), x) !== (q && !p) || has(S.apply('ca', P, Q), x) !== !p) err++;
  }
}
T('Zufallsprüfung Operationen', err === 0);
// ── Venn-Diagramme und Übungen (112a_set_venn.js) ──
vm.runInContext(fs.readFileSync(path.join(root, '112a_set_venn.js'), 'utf8'), sb, { filename: '112a_set_venn.js' });
const V = vm.runInContext('SetV', sb), X = vm.runInContext('SetEx', sb);
const val = (e, n) => { const r = V.parse(e, n); return r.ok ? V.val(r.t, n) : null; };
T('Venn Grundterme', val('A∩B', 2) === (1 << 3) && val('A∪B', 2) === 0b1110 && val('A\\B', 2) === 0b0010 && val("A'", 2) === 0b0101);
T('Venn Schreibweisen', val('AnB', 2) === val('A∩B', 2) && val('A u B', 2) === val('A∪B', 2) && val('A-B', 2) === val('A\\B', 2) && val('¬A', 2) === val("A'", 2) && val('A und nicht B', 2) === val('A\\B', 2));
T('De Morgan', val("(A∪B)'", 2) === val("A'∩B'", 2) && val("(A∩B)'", 3) === val("A'∪B'", 3));
T('drei Mengen', val('A∩B∩C', 3) === (1 << 7) && val('A∩(B∪C)', 3) === ((1 << 3) | (1 << 5) | (1 << 7)) && val('(A∪B)\\(B\\C)', 3) === ((1 << 1) | (1 << 5) | (1 << 6) | (1 << 7)));
T('Venn Fehler', !V.parse('A∩', 2).ok && !V.parse('A∩C', 2).ok && !V.parse('(A∪B', 3).ok);
T('Venn TeX', V.tex(V.parse("(A∪B)'∩C", 3).t) === '\\overline{A\\cup B}\\cap C');
const sets = [['1', '2', '3', '4'], ['2', '4', '6'], ['3', '6', '9']], U = V.universe(sets, []);
T('Elemente', V.elsOf(val('A∩(B∪C)', 3), sets, U).join() === '2,3,4' && V.elsOf(val('(A∪B)\\(B\\C)', 3), sets, U).join() === '1,3,6');
const iv = s => { const r = X.parseIv(s); return r && !r.bad ? r.map(I => (I.ca ? '[' : '(') + I.a + ',' + I.b + (I.cb ? ']' : ')')).join('u') : r && r.bad ? 'bad' : null; };
T('Intervall lesen', iv('[-2, 3)') === '[-2,3)' && iv(']-2;3[') === '(-2,3)' && iv('(−∞, 4]') === '(-Infinity,4]' && iv('[1,2]∪[3,4)') === '[1,2]u[3,4)' && iv('{}') === '' && iv('[1,5;3]') === '[1.5,3]' && iv('[2,∞]') === 'bad' && iv('abc') === null && iv('(1,3) u [2,4)') === '(1,4)');
// tr167: Ungleichung lesen und Übung «Intervall als Ungleichung schreiben»
{ const q = s => { const I = X.parseIneq(s); return I ? (I.ca ? '[' : '(') + I.a + ',' + I.b + (I.cb ? ']' : ')') : null; };
  T('Ungleichung lesen: beidseitig', q('-2<=x<3') === '[-2,3)' && q('−2 ≤ x < 3') === '[-2,3)' && q('-2\\le x<3') === '[-2,3)' && q('1<x<=4,5') === '(1,4.5]' && q('0≤x≤1') === '[0,1]');
  T('Ungleichung lesen: gedreht', q('3>x>=-2') === '[-2,3)' && q('3≥x>-2') === '(-2,3]');
  T('Ungleichung lesen: einseitig', q('x<4') === '(-Infinity,4)' && q('x≤4') === '(-Infinity,4]' && q('x>=-1') === '[-1,Infinity)' && q('x>-1') === '(-1,Infinity)' && q('4>x') === '(-Infinity,4)' && q('-1<=x') === '[-1,Infinity)' && q('X\\ge 2') === '[2,Infinity)');
  T('Ungleichung lesen: Unsinn → null', [null, '', 'abc', '3<x>5', '5<x<3', '2<x<2', 'x', '<', '≤', 'x<', '3<y<5', '[−2, 3)', 'x<3<5', '2<=x<=', 'x<<3', '1<x<2<3'].every(s => X.parseIneq(s) === null));
  let bad = 0, shows = new Set();
  for (let i = 0; i < 300; i++) { const t = X.make('ivq'), I = X.ivD(t.I); shows.add(t.show);
    const rel = c => (c ? '<=' : '<'), ok = I.a === -Infinity ? 'x' + rel(I.cb) + I.b : I.b === Infinity ? 'x' + (I.ca ? '>=' : '>') + I.a : I.a + rel(I.ca) + 'x' + rel(I.cb) + I.b;
    const flip = I.a === -Infinity ? 'x' + rel(!I.cb) + I.b : I.b === Infinity ? 'x' + (I.ca ? '>' : '>=') + I.a : I.a + rel(!I.ca) + 'x' + rel(I.cb) + I.b;
    const iv = (I.ca ? '[' : '(') + (I.a === -Infinity ? '-inf' : I.a) + ',' + (I.b === Infinity ? 'inf' : I.b) + (I.cb ? ']' : ')');
    const r1 = X.check(t, ok), r2 = X.check(t, flip), r3 = X.check(t, iv), r4 = X.check(t, ''), r5 = X.check(t, I.a === -Infinity ? 'x<' + (I.b + 1) : 'x>' + (I.a - 7));
    if (!r1.ok || r2.ok || !/Grenzen stimmen/.test(r2.msg) || r3.ok || !/Nicht lesbar/.test(r3.msg) || r4.ok || r5.ok || /NaN|undefined/.test(X.prompt(t))) bad++; }
  T('Übung Ungleichung: richtige Antwort stimmt, falsches Zeichen, Intervall statt Ungleichung und Leeres nicht (' + bad + ')', bad === 0);
  T('Übung Ungleichung: beide Darstellungen kommen vor', shows.has('iv') && shows.has('line'));
  T('Übung steht in der Liste', X.KINDS.some(k => k[0] === 'ivq') && X.KINDS.length === 6);
}
let exErr = 0;
['ivw', 'ivop', 'shade', 'el', 'cnt'].forEach(k => { for (let i = 0; i < 60; i++) { const t = X.make(k); let ans = '', xs = 0;
  if (k === 'shade') xs = val(t.expr, t.n); else if (k === 'el') ans = '{' + X.solveEl(t).res.join(',') + '}'; else if (k === 'cnt') ans = String(X.sum(t.c, X.qBits(t)));
  else { const R = k === 'ivw' ? [X.ivD(t.I)] : vm.runInContext('SetI', sb).apply(t.op, X.ivD(t.A), X.ivD(t.B)); ans = R.length ? R.map(I => (I.ca ? '[' : '(') + (I.a === -Infinity ? '-inf' : I.a) + ',' + (I.b === Infinity ? 'inf' : I.b) + (I.cb ? ']' : ')')).join('∪') : '{}'; }
  if (!X.check(t, ans, xs).ok || X.check(t, 'xyz', xs ^ 1).ok) exErr++;
  if (/NaN|undefined/.test(X.prompt(t))) exErr++; } });
T('Übungen erzeugen und prüfen', exErr === 0);
// ── Schrittweite der Zahlengerade (tr48): setLine mit gewählter Schrittweite ──
{ const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
  const dsrc = fs.readFileSync(path.join(root, '41_stat_draw.js'), 'utf8'), tl = dsrc.slice(dsrc.indexOf('const stTickLabel ='), dsrc.indexOf('\n', dsrc.indexOf('const stTickLabel =')));
  const nice = (range, n) => { const raw = range / n, e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; };
  const sb2 = { Math, Stat: { niceStep: nice }, shl() {}, shlC() {}, difLabel() {}, SetI: { num: String } }; vm.createContext(sb2);
  vm.runInContext(tl + '\n' + cut('function setLine(', '\nfunction setWin(') + '\nthis.setLine = setLine;', sb2);
  const run = (tick, x0, x1, px) => { const lines = [], texts = [], Sx = { line: (a, b, c, d, o) => { if (o.lw === 1) lines.push(a); }, text: (x, y, s, o) => texts.push({ x, s, size: o.size }), poly() {}, rich() {}, circ() {}, pts: [] };
    const L = 40, R = L + px, win = { x0, x1 }, m = { L, R, win, X: x => L + (x - x0) / (x1 - x0) * (R - L) };
    sb2.setLine(Sx, m, 100, [], 'C0', { fs: 15, tick }, {}); const num = t => Number(t.s.replace('−', '-'));
    const gap = texts.slice(1).map((t, i) => t.x - texts[i].x - 0.5 * t.size * 0.55 * (t.s.length + texts[i].s.length));   // freier Platz zwischen zwei Zahlen
    return { n: lines.length, texts, vals: texts.map(num), minGap: gap.length ? Math.min(...gap) : 99, pos: texts.every(t => Math.abs(t.x - m.X(num(t))) < 1e-6), step: lines.length > 1 ? (lines[1] - lines[0]) / px * (x1 - x0) : 0 }; };
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  const a0 = run(0, -3.75, 4.75, 900), a1 = run(0.25, -3.75, 4.75, 900), a2 = run(0.1, -3.75, 4.75, 900), a3 = run(2, -3.75, 4.75, 900);
  T('Skala automatisch: Schritt 0.5 oder 1, jede Marke beschriftet', (near(a0.step, 0.5) || near(a0.step, 1)) && a0.texts.length === a0.n);
  T('Skala 0.25: Striche im Abstand 0.25, mehr als automatisch', near(a1.step, 0.25) && a1.n === 35 && a1.n > a0.n);
  T('Skala 0.25: Zahlen mit allen Stellen an runden Vielfachen', a1.vals.every(v => near(v * 4, Math.round(v * 4))) && a1.pos && a1.texts.length >= 8);
  T('Skala 0.1: Striche 0.1, Zahlen ausgedünnt auf runde Werte', near(a2.step, 0.1) && a2.n === 85 && a2.texts.length < a2.n && a2.vals.every(v => near(v * 2, Math.round(v * 2))) && a2.pos);
  T('Skala 2: nur gerade Zahlen', near(a3.step, 2) && a3.vals.join() === '-2,0,2,4');
  let touch = 0, few = 0, odd = 0; [0, 0.1, 0.25, 0.5, 1, 2, 5, 10].forEach(t => [[-1, 1], [-3.75, 4.75], [-12, 14], [-60, 80], [-400, 300], [0.2, 0.9]].forEach(([x0, x1]) => [300, 620, 900].forEach(px => {
    const r = run(t, x0, x1, px); if (t && r.minGap < 1) touch++; if (r.texts.length < 2 || r.n < 2 || r.n > 170) few++; if (!r.pos) odd++;
    const d = r.vals.length > 1 ? r.vals[1] - r.vals[0] : 1, mm = d / Math.pow(10, Math.floor(Math.log10(d) + 1e-9)); if (t && !near(d, r.step) && ![1, 2, 5].some(b => near(mm, b))) odd++; })));
  T('Skala: Zahlen berühren sich bei keiner Schrittweite (' + touch + ')', touch === 0);
  T('Skala: zu grobe oder zu feine Schrittweite fällt auf automatisch zurück (' + few + ')', few === 0);
  T('Skala: beschriftet werden nur runde Vielfache am richtigen Ort (' + odd + ')', odd === 0);
  T('Skala: Anfangswert automatisch (tick 0)', /function setDefaults\(\) \{ return \{ tick: 0,/.test(src) && /SET_TICKS = \[0\.1, 0\.25, 0\.5, 1, 2, 5, 10\]/.test(src) && /tick: SET\.tick \|\| 0/.test(src) && /SET_TICKS\.includes\(Number\(s\.tick\)\)/.test(src)); }
console.log(ok + ' ok, ' + bad + ' fehlgeschlagen');
process.exit(bad ? 1 : 0);
