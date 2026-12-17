// Interdisziplinarität (130_idz_apps.js): Aufbau der Anwendungen und unabhängige Nachrechnung aller Zahlen in den Antworten.
const path = require('path'), fs = require('fs');
const { IDZ_APPS: A, IDZ_FACH: F } = require(path.join(__dirname, '..', '130_idz_apps.js'));
let ok = 0, bad = 0;
const T = (n, c, x) => { if (c) ok++; else { bad++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };
const app = (e, id) => (A[e] || []).find(a => a.id === id) || { text: '', ask: '', ans: '' };
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-9);
// Hilfen zum Nachrechnen
const bis = (f, a, b) => { let fa = f(a); for (let i = 0; i < 200; i++) { const m = (a + b) / 2, fm = f(m); if ((fa < 0) === (fm < 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
const argmax = (f, a, b) => { const g = (Math.sqrt(5) - 1) / 2; let c = b - g * (b - a), d = a + g * (b - a); for (let i = 0; i < 200; i++) { if (f(c) > f(d)) b = d; else a = c; c = b - g * (b - a); d = a + g * (b - a); } return (a + b) / 2; };
const simp = (f, a, b, N) => { N = N || 2000; const h = (b - a) / N; let s = f(a) + f(b); for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
const fx = (v, d) => v.toFixed(d).replace(/\.?0+$/, m => (m[0] === '.' ? '' : m)).replace(/^(-?\d+)\.(\d*?)0+$/, '$1.$2');
const has = (e, id, ...parts) => { const a = app(e, id), t = a.ans + ' ' + a.text + ' ' + a.ask; return parts.every(p => t.includes(String(p))); };

// ── Aufbau ──
const FIRST = ['intro', 'func', 'lin', 'quad', 'pow', 'exp', 'trig', 'inv', 'rat', 'grow', 'diff', 'int', 'seq'];
const SECOND = ['set', 'alg', 'cx', 'logic', 'geo', 'sim', '3d', 'vec2', 'stat', 'prob', 'reg', 'fin', 'invest', 'lo', 'frac', 'pat'];
T('alle 29 Kacheln mit je 3 bis 6 Anwendungen', FIRST.concat(SECOND).every(e => A[e] && A[e].length >= 3 && A[e].length <= 6) && Object.keys(A).length === 29, Object.keys(A).map(e => e + ':' + A[e].length));
const all = []; Object.keys(A).forEach(e => A[e].forEach(a => all.push([e, a])));
T('Anzahl Anwendungen', all.length >= 100, all.length);
T('Kennungen je Kachel eindeutig', Object.keys(A).every(e => new Set(A[e].map(a => a.id)).size === A[e].length));
T('Titel je Kachel eindeutig', Object.keys(A).every(e => new Set(A[e].map(a => a.t)).size === A[e].length));
T('jede Anwendung: Fach, Titel, Situation, Frage, Antwort', all.every(([e, a]) => F[a.f] && a.t && a.t.length <= 48 && a.text.length > 40 && /\?/.test(a.ask) && a.ans.length > 15), all.filter(([e, a]) => !(F[a.f] && a.t && a.t.length <= 48 && a.text.length > 40 && /\?/.test(a.ask) && a.ans.length > 15)).map(q => q[0] + '.' + q[1].id));
T('jede Anwendung: Ansicht mit Zustand oder eigene Funktion', all.every(([e, a]) => (e === 'func' || e === 'geo' ? typeof a.go === 'function' : typeof a.view === 'string' && a.s && (typeof a.s === 'object' || typeof a.s === 'function'))));
T('Geometrie: jede Anwendung endet, wenn eine andere Vorlage geladen wird (ok)', A.geo.every(a => typeof a.ok === 'function'));
// Finanzmathematik ist selbst das Fach Wirtschaft: dort genügt eines
T('jede Kachel: mindestens zwei Fächer (ausser Finanzmathematik)', Object.keys(A).every(e => e === 'fin' || new Set(A[e].map(a => a.f)).size >= 2), Object.keys(A).filter(e => new Set(A[e].map(a => a.f)).size < 2));
T('Fächer: alle verwendet', Object.keys(F).every(f => all.some(q => q[1].f === f)), Object.keys(F).filter(f => !all.some(q => q[1].f === f)));
const txt = a => a.text + '\n' + a.ask + '\n' + a.ans;
T('Formeln: $ paarweise, Klammern ausgeglichen', all.every(([e, a]) => [a.text, a.ask, a.ans].every(s => { if ((s.match(/\$/g) || []).length % 2) return false; return s.split('$').filter((p, i) => i % 2).every(m => { let d = 0; for (const c of m) { if (c === '{') d++; if (c === '}') d--; if (d < 0) return false; } return d === 0 && (m.match(/\\left/g) || []).length === (m.match(/\\right/g) || []).length; }); })), all.filter(([e, a]) => (txt(a).match(/\$/g) || []).length % 2).map(q => q[1].id));
T('fett: ** paarweise', all.every(([e, a]) => (txt(a).match(/\*\*/g) || []).length % 2 === 0));
T('Schweizer Schreibweise (kein ß), Dezimalpunkt in Formeln, kein «anfassen»', all.every(([e, a]) => !/ß/.test(txt(a)) && !/anfass/i.test(txt(a)) && !/\$[^$]*\d,\d[^$]*\$/.test(txt(a).replace(/\\,/g, ''))), all.filter(([e, a]) => /ß/.test(txt(a)) || /\$[^$]*\d,\d[^$]*\$/.test(txt(a).replace(/\\,/g, ''))).map(q => q[1].id));
T('Zahlen stehen in Formeln ($…$), nicht im Fliesstext', all.every(([e, a]) => !/(^|[\s(])\d+[.,]\d+(?=[\s.,;:)]|$)/.test(txt(a).split('$').filter((p, i) => i % 2 === 0).join(' '))), all.filter(([e, a]) => /(^|[\s(])\d+[.,]\d+(?=[\s.,;:)]|$)/.test(txt(a).split('$').filter((p, i) => i % 2 === 0).join(' '))).map(q => q[0] + '.' + q[1].id));
// Ansichten gibt es wirklich (Liste der Unterkapitel aus den Quelldateien)
{
  const src = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ids = (s, name) => { const m = s.match(new RegExp('const ' + name + ' = (\\[\\[[\\s\\S]*?\\]\\]);')); return m ? (m[1].match(/\['([a-z0-9]+)',/g) || []).map(x => x.slice(2, -2)) : []; };
  const V = { intro: ids(src('102_fun_ui.js'), 'FUN_VIEWS'), lin: ids(src('82_lin_ui.js'), 'LIN_VIEWS'), quad: ids(src('87_quad_ui.js'), 'QUAD_VIEWS'), pow: ids(src('92_pow_ui.js'), 'POW_VIEWS'), exp: ids(src('95_exp_ui.js'), 'EXP_VIEWS'), trig: ids(src('98_trig_ui.js'), 'TRIG_VIEWS'), inv: ids(src('99d_inv_ui.js'), 'INV_VIEWS'), diff: ids(src('62_dif_ui.js'), 'DIF_VIEWS'), int: ids(src('72_int_ui.js'), 'ITG_VIEWS'), seq: ids(src('108_seq_ui.js'), 'SEQ_VIEWS'), rat: ['gaps', 'asym', 'div', 'sign'], grow: ['lin', 'exp', 'bnd', 'log', 'cmp'],
    set: ids(src('112_set.js'), 'SET_VIEWS'), alg: ids(src('34_alg_ui.js'), 'ALG_MODES'), sim: ids(src('105_sim_ui.js'), 'SIM_VIEWS'), '3d': ids(src('31b_vg.js'), 'VG_VIEWS'), stat: ids(src('42_stat_ui.js'), 'STAT_MODES'), prob: ids(src('113_prob.js'), 'PB_VIEWS'), fin: ids(src('52_fin_ui.js'), 'FIN_MODES'), lo: ids(src('111_lop_ui.js'), 'LOP_VIEWS'),
    cx: ['plane', 'add', 'mul', 'pow', 'root', 'quad', 'color'], logic: ['ops', 'table', 'equiv', 'impl'], vec2: ['comp', 'add', 'dot', 'line', 'dist', 'bdt'], reg: ['cloud', 'line', 'fit', 'out'], invest: ['npv', 'irr', 'pay', 'cmp'], frac: ['koch', 'sierp', 'mandel', 'julia', 'tree', 'dragon', 'fern', 'feig', 'ca', 'dla', 'dim'], pat: ['four', 'spiro', 'sun', 'times', 'ulam', 'life', 'voronoi', 'billiard', 'tiling'] };
  T('Listen der Unterkapitel gelesen', Object.keys(V).every(e => V[e].length >= 3), Object.keys(V).filter(e => V[e].length < 3));
  T('jede Anwendung zeigt auf ein vorhandenes Unterkapitel', all.every(([e, a]) => e === 'func' || e === 'geo' || (V[e] || []).includes(a.view)), all.filter(([e, a]) => e !== 'func' && e !== 'geo' && !(V[e] || []).includes(a.view)).map(q => q[0] + '.' + q[1].id + ':' + q[1].view));
  T('Baukasten-Kacheln, Statistik und Finanzmathematik: Zustand unter P[Ansicht]', ['rat', 'grow', 'cx', 'logic', 'vec2', 'invest', 'stat', 'fin', 'frac', 'pat'].every(e => A[e].every(a => a.s.P && a.s.P[a.view])));
  T('Kacheln mit Ansicht unter «mode»: Zustand nennt dieselbe Ansicht', A.alg.every(a => a.s.mode === a.view));
}

// ── Zahlen nachrechnen ──
// Funktionen: Einführung
T('intro fall', 5 * 3 * 3 === 45 && 5 * 4 * 4 === 80 && has('intro', 'fall', '=45$', '$80$', '$4$ s') && app('intro', 'fall').s.app === 'fall');
T('intro brems', (50 / 10) ** 2 === 25 && (100 / 10) ** 2 === 100 && has('intro', 'brems', '$25$ m', '$100$ m', 'vierfachen'));
{ const h = t => 1.5 + 10 * t - 5 * t * t, t0 = argmax(h, 0, 2.5); T('intro wurf', near(t0, 1, 1e-6) && near(h(t0), 6.5, 1e-9) && has('intro', 'wurf', 'Nach $1$ s', '=6.5$')); }
{ const f = t => 15 - 8 * Math.cos(Math.PI * t / 12), tm = argmax(f, 0, 24), tn = argmax(t => -f(t), 6, 30); T('intro temp', near(tm, 12, 1e-5) && near(f(tm), 23) && near(f(0), 7) && near(tn, 24, 1e-5) && has('intro', 'temp', '$t=12$', '=23$', '=7$', '$16$')); }
T('intro tarif', near(20 + 0.1 * 150, 35) && near(20 + 0.1 * 300, 50) && has('intro', 'tarif', '=35$', '$300$ Minuten'));
// Funktionen: Werkzeug
{ const K = x => 0.02 * x ** 3 - 0.3 * x * x + 1.54 * x + 1, E = x => x, G = x => -0.02 * x ** 3 + 0.3 * x * x - 0.54 * x - 1, xm = argmax(G, 5, 12), r1 = bis(G, 2, 5), r2 = bis(G, 11, 14);
  let mono = true; for (let x = 0; x < 15; x += 0.05) if (K(x + 0.05) <= K(x)) mono = false;
  T('func gewinn', [0, 1, 4.5, 9, 13].every(x => near(G(x), E(x) - K(x), 1e-9)) && near(xm, 9, 1e-5) && near(G(9), 3.86, 1e-9) && fx(r1, 2) === '3.59' && fx(r2, 2) === '12.53' && mono && has('func', 'gewinn', '$x=9$', '=3.86$', '$3860$', '3.59$', '12.53$', '$360$', '$1250$'), [xm, G(9), r1, r2]); }
{ const c = x => 20 * (Math.exp(-0.2 * x) - Math.exp(-x)), xm = argmax(c, 0, 10); T('func wirk', near(xm, Math.log(5) / 0.8, 1e-6) && fx(xm, 2) === '2.01' && fx(c(xm), 1) === '10.7' && has('func', 'wirk', '2.01', '$10.7$'), [xm, c(xm)]); }
T('func schweb', [0.3, 1.7, 4.1, 9.9].every(x => near(Math.sin(10 * x) + Math.sin(11 * x), 2 * Math.sin(10.5 * x) * Math.cos(0.5 * x), 1e-12)) && near(Math.cos(0.5 * Math.PI), 0, 1e-12) && near(Math.cos(1.5 * Math.PI), 0, 1e-12) && fx(2 * Math.PI, 2) === '6.28' && has('func', 'schweb', '6.28$'));
// Lineare Funktionen
{ const s = app('lin', 'abo').s.ap, x = (s.A.a - s.B.a) / (s.B.b - s.A.b); T('lin abo', near(x, 100, 1e-9) && near(s.A.a + s.A.b * x, 15, 1e-9) && has('lin', 'abo', '$100$ Minuten', '$15$ CHF')); }
{ const s = app('lin', 'markt').s, x = (s.q2 - s.q) / (s.m - s.m2); T('lin markt', near(x, 4) && near(s.m * x + s.q, 3) && has('lin', 'markt', '(4\\mid 3)', '$400$ Schalen', '$3$ CHF', '0.5x+1', '-x+7')); }
{ const s = app('lin', 'treff').s.ap, t = (s.B.a - s.A.a) / (s.A.b - s.B.b); T('lin treff', near(t, 1) && near(s.A.a + s.A.b * t, 20) && has('lin', 'treff', '$1$ Stunde', '$20$ km', '$70$ km/h', '$90$ km')); }
{ const s = app('lin', 'fahr').s; T('lin fahr', s.m === 1.8 && s.q === 32 && near(1.8 * -40 + 32, -40) && has('lin', 'fahr', '$-40$', '$32$', '$1.8$')); }
T('lin pass', app('lin', 'pass').s.m === 0.12 && near(0.12 * 2500, 300) && has('lin', 'pass', '=300$'));
// Quadratische Funktionen
{ const s = app('quad', 'kugel').s, f = x => s.a * x * x + s.b * x + s.c; T('quad kugel', near(f(0), 2) && near(f(20), 0, 1e-9) && near(f(-2), 0, 1e-9) && has('quad', 'kugel', '$x=20$', '$x=-2$', '=2$ m', '-0.05x^2+0.9x+2')); }
{ const s = app('quad', 'nebel').s, f = x => s.a * x * x + s.b * x + s.c - s.lq; T('quad nebel', s.lm === 0 && near(f(50), 0, 1e-9) && near(f(-80), 0, 1e-9) && has('quad', 'nebel', '$x=50$', '$x=-80$', '$50$ km/h', '0.01x^2+0.3x')); }
{ const s = app('quad', 'ticket').s, x = p => s.oA - s.oB * p, U = p => p * x(p), G = p => U(p) - s.oKf - s.okv * x(p), pg = argmax(G, 0, 60), pu = argmax(U, 0, 60);
  T('quad ticket', near(pg, 35, 1e-5) && near(G(35), 6500) && near(pu, 30, 1e-5) && near(U(30), 18000) && has('quad', 'ticket', '$p=35$', '$6500$', '$p=30$', '18\\,000', '1200-20p', '$6000$', '$10$ CHF')); }
{ const s = app('quad', 'bogen').s, f = x => s.a * x * x + s.b * x + s.c, xs = -s.b / (2 * s.a); T('quad bogen', near(xs, 20) && near(f(xs), 8) && near(f(0), 0) && near(f(40), 0, 1e-9) && has('quad', 'bogen', 'S(20\\mid 8)', '$x=40$', '$40$ m', '$8$ m')); }
// Potenz- und Wurzelfunktionen
T('pow licht', app('pow', 'licht').s.n === 2 && has('pow', 'licht', '\\frac{1}{4}', '\\frac{1}{9}'));
T('pow tier', app('pow', 'tier').s.n === 3 && has('pow', 'tier', '2^2=4', '2^3=8'));
{ const s = app('pow', 'kepler').s; T('pow kepler (Exponent rm/k = 3/2)', s.rm / s.k === 1.5 && s.a === 1 && s.v === 0 && s.h === 0 && near(Math.pow(4, 1.5), s.y0) && near(Math.pow(8, 2 / 3), 4, 1e-12) && has('pow', 'kepler', 'x^{3/2}=8', '=4$')); }
{ const s = app('pow', 'pendel').s; T('pow pendel', s.etype === 'root' && s.k === 2 && s.a === 2 && near(s.a * Math.sqrt(2.25), s.y0) && has('pow', 'pendel', '=2.25$', '$2.25$ m', '2\\sqrt{x}=3')); }
// Exponential- und Logarithmusfunktionen
{ const s = app('exp', 'bakt').s; T('exp bakt', near(s.a * Math.pow(s.b, 5), s.c) && has('exp', 'bakt', '$t=5$', '2^t=32')); }
{ const s = app('exp', 'med').s, t = Math.log(s.c / s.a) / Math.log(s.b); T('exp med', near(s.c / s.a, 0.25) && fx(t, 1) === '8.5' && has('exp', 'med', '8.5$', '0.85^t=0.25'), t); }
{ const s = app('exp', 'zerf').s, t = Math.log(s.c / s.a) / Math.log(s.b); T('exp zerf', fx(t, 1) === '26.6' && Math.abs(Math.pow(s.b, 8) - 0.5) < 0.002 && near(1 - s.b, 0.083, 1e-9) && t / 8 > 3 && t / 8 < 3.5 && has('exp', 'zerf', '26.6$', '8.3'), [t, Math.pow(s.b, 8)]); }
{ const s = app('exp', 'zins').s, t = Math.log(s.c / s.a) / Math.log(s.b); T('exp zins', near(s.c / s.a, 2) && fx(t, 1) === '23.4' && Math.ceil(t) === 24 && has('exp', 'zins', '23.4$', '24. Jahr'), t); }
{ const s = app('exp', 'bev').s, t = Math.log(s.c / s.a) / Math.log(s.b); T('exp bev', fx(t, 1) === '11.7' && has('exp', 'bev', '11.7$'), t); }
T('exp ph', app('exp', 'ph').s.b === 10 && near(1e-2 / 1e-5, 1000, 1e-9) && has('exp', 'ph', '10^3', 'tausendmal'));
// Trigonometrische Funktionen
{ const s = app('trig', 'tag').s, f = x => s.a * Math.sin(s.b * (x - s.c)) + s.d, xm = argmax(f, 0, 6); T('trig tag', near(f(xm), 15.9, 1e-9) && near(s.d - s.a, 8.5, 1e-9) && fx(xm, 2) === '2.97' && xm / (2 * Math.PI) * 365 > 166 && xm / (2 * Math.PI) * 365 < 181 && has('trig', 'tag', '=15.9$', '=8.5$', '2.97$', '3.7\\cdot\\sin(x-1.4)+12.2'), [xm, xm / (2 * Math.PI) * 365]); }
{ const s = app('trig', 'feder').s; T('trig feder', s.a === 4 && s.b === Math.PI && near(2 * Math.PI / s.b, 2) && has('trig', 'feder', '=2$ s', '0.5$ Hz', '$4$ cm')); }
{ const s = app('trig', 'turm').s, h = 50 * Math.tan(32 * Math.PI / 180); T('trig turm', near(h, s.ra, 0.005) && s.rb === 50 && fx(h, 1) === '31.2' && has('trig', 'turm', '31.2$', '32°'), h); }
{ const s = app('trig', 'fluss').s, d = Math.PI / 180, b = 50 * Math.sin(71 * d) / Math.sin(47 * d), w = b * Math.sin(62 * d);
  T('trig fluss', fx(b, 1) === '64.6' && fx(w, 1) === '57.1' && near(s.tC[0], b * Math.cos(62 * d), 0.006) && near(s.tC[1], w, 0.006) && s.tB[0] === 50 && has('trig', 'fluss', '64.6$', '57.1$', '=47°'), [b, w]); }
// Umkehrfunktionen
T('inv fahr', near((392 - 32) / 1.8, 200, 1e-9) && has('inv', 'fahr', '=200$', '$392$'));
T('inv code', (17 - 3) / 2 === 7 && 2 * 7 + 3 === 17 && has('inv', 'code', '=7$', '\\frac{x-3}{2}'));
T('inv fallzeit', near(Math.sqrt(45 / 5), 3) && has('inv', 'fallzeit', '=3$ s', '$45$ m'));
// Gebrochenrationale Funktionen
{ const f = x => (0.5 * x + 30) / x; T('rat stueck', near(f(20), 2) && near(f(1e9), 0.5, 1e-6) && app('rat', 'stueck').s.P.asym.num === '0.5x+30' && has('rat', 'stueck', '=2$ CHF', '$y=0.5$')); }
{ const f = x => 60 * x / (x + 30); T('rat tempo', near(f(15), 20) && near(2 / (1 / 30 + 1 / 15), 20, 1e-12) && [5, 10, 40].every(x => near(f(x), 2 / (1 / 30 + 1 / x), 1e-9)) && near(f(1e9), 60, 1e-5) && near((30 + 15) / 2, 22.5) && has('rat', 'tempo', '=20$ km/h', '$22.5$', '$y=60$')); }
{ const f = x => 10 * x / (x + 2); T('rat enzym', near(f(2), 5) && near(f(1e9), 10, 1e-6) && has('rat', 'enzym', '=5$', '$y=10$')); }
// Wachstumsmodelle
{ const s = app('grow', 'bakt').s.P.exp, v = s.B0 * Math.pow(1 + s.p / 100, 6), td = Math.log(2) / Math.log(1 + s.p / 100); T('grow bakt', Math.round(v) === 376 && fx(td, 2) === '2.06' && has('grow', 'bakt', '376$', '2.06$'), [v, td]); }
{ const s = app('grow', 'kaffee').s.P.bnd, v = s.S + (s.B0 - s.S) * Math.pow(1 - s.k / 100, 10); T('grow kaffee', Math.round(v) === 49 && has('grow', 'kaffee', '49$ °C', '0.93^{10}'), v); }
{ const s = app('grow', 'grippe').s.P.log, t = Math.log(s.S / s.B0 - 1) / s.k, B = x => s.S / (1 + (s.S / s.B0 - 1) * Math.exp(-s.k * x)); T('grow grippe', near(B(t), 400, 1e-9) && fx(t, 1) === '6.7' && has('grow', 'grippe', '$6.7$', '$400$'), t); }
{ const m = fs.readFileSync(path.join(__dirname, '..', '122_grow.js'), 'utf8').match(/sun: \{[^}]*pts: (\[\[.*?\]\])/), pts = m ? JSON.parse(m[1]) : []; T('grow blume', pts.length === 12 && Math.round(pts[11][1]) === 255 && has('grow', 'blume', '$255$ cm', 'zwölf Wochen')); }
// Differentialrechnung
{ const f = x => 5 * x * x; T('diff tempo', near((f(3) - f(2)) / 1, 25) && near((f(2 + 1e-6) - f(2 - 1e-6)) / 2e-6, 20, 1e-5) && has('diff', 'tempo', '=25$ m/s', '=20$ m/s')); }
{ const f = x => x ** 3 - 6 * x * x + 15 * x + 10, d1 = x => 3 * x * x - 12 * x + 15, xm = argmax(x => -d1(x), -5, 10); T('diff grenz', near(xm, 2, 1e-5) && near(f(2), 24) && near(d1(2), 3) && has('diff', 'grenz', '(2\\mid 24)', '=3$', '$x=2$')); }
{ const s = app('diff', 'karton').s, V = x => x * (s.ep[0] - 2 * x) * (s.ep[1] - 2 * x), xm = argmax(V, 0, 10); T('diff karton', fx(xm, 2) === '3.92' && Math.round(V(xm)) === 1056 && has('diff', 'karton', '3.92$ cm', '$1056$ cm³'), [xm, V(xm)]); }
{ const s = app('diff', 'dose').s, O = r => 2 * Math.PI * r * r + 2 * s.ep[0] / r, rm = argmax(r => -O(r), 0.5, 10), h = s.ep[0] / (Math.PI * rm * rm); T('diff dose', near(rm, Math.cbrt(330 / (2 * Math.PI)), 1e-6) && (fx(rm, 2) === '3.74' || fx(rm, 2) === '3.75') && near(h, 2 * rm, 1e-5) && fx(h, 2) === '7.49' && has('diff', 'dose', '3.74$ cm', '7.49$ cm'), [rm, h]); }
// Integralrechnung
{ const I = simp(x => 2 * x - 0.1 * x * x, 0, 20); T('int weg', near(I, 400 - 8000 / 30, 1e-6) && fx(I, 1) === '133.3' && has('int', 'weg', '133.3$ m') && app('int', 'weg').s.b === 20, I); }
{ const I = simp(x => x - x * x, 0, 1); T('int gini', near(I, 1 / 6, 1e-9) && near(0.5 * 0.5, 0.25) && fx(2 * I, 2) === '0.33' && app('int', 'gini').s.mode === 'g' && has('int', 'gini', '\\frac{1}{6}', '0.33$', '25\\,\\%')); }
{ const x0 = bis(x => 12 - 0.5 * x * x - 4, 0, 10), I = simp(x => 12 - 0.5 * x * x - 4, 0, x0); T('int rente', near(x0, 4, 1e-9) && fx(I, 1) === '21.3' && app('int', 'rente').s.mode === 'g' && has('int', 'rente', '$x=4$', '21.3$ CHF'), I); }
{ const g = x => 0.5 * Math.sqrt(x) + 0.5, V = Math.PI * simp(x => g(x) * g(x), 0, 4, 200000), H = x => x * x / 8 + Math.pow(x, 1.5) / 3 + x / 4; T('int vase', near(V, 17 / 3 * Math.PI, 1e-4) && near(H(4) - H(0), 17 / 3, 1e-12) && fx(V, 1) === '17.8' && has('int', 'vase', '\\frac{17}{3}\\pi', '17.8$'), V); }
// Folgen und Reihen
{ const s = app('seq', 'lauf').s.A, a = n => s.a1 + (n - 1) * s.d; let n = 1; while (a(n) < 21.1) n++; T('seq lauf', near(a(10), 18.5) && n === 12 && near(a(12), 21.5) && has('seq', 'lauf', '=18.5$', 'Woche $12$', '=21.5$')); }
{ const q = Math.pow(2, 1 / 12), s = app('seq', 'ton').s.G; T('seq ton', fx(q, 4) === '1.0595' && s.q === 1.0595 && fx(440 * Math.pow(s.q, 12), 2) === '880.37' && near(440 * Math.pow(q, 12), 880, 1e-9) && has('seq', 'ton', '1.0595$', '880.37$', '$880$ Hz')); }
{ const s = app('seq', 'binaer').s.G; T('seq binaer', near(s.a1 * Math.pow(s.q, 10), 1) && Math.pow(2, 20) === 1048576 && has('seq', 'binaer', '$10$ Vergleichen', '1\\,048\\,576', '$20$ Vergleiche')); }
{ const S = n => (Math.pow(3, n) - 1) / 2; T('seq schnee', S(10) === 29524 && S(21) > 5e9 && S(21) < 8e9 && S(22) > 8.3e9 && app('seq', 'schnee').s.sum.q === 3 && has('seq', 'schnee', '29\\,524', '$21$ Stufen', '$5$ Milliarden', 'Stufe $22$')); }
{ const s = app('seq', 'tablette').s.lim; T('seq tablette', near(s.a1 / (1 - s.q), 200) && has('seq', 'tablette', '=200$ mg')); }
{ const s = app('seq', 'achill').s.lim; T('seq achill', fx(s.a1 / (1 - s.q), 1) === '111.1' && has('seq', 'achill', '111.1$ m')); }
// ───────────── Zweite Gruppe (tr81) ─────────────
const nums = t => t.split(',').map(x => +x.trim());
// Mengen und Intervalle
{ const s = app('set', 'suche').s, a = nums(s.vA), b = nums(s.vB), cap = a.filter(x => b.includes(x)), cup = [...new Set(a.concat(b))], dif = a.filter(x => !b.includes(x));
  T('set suche', cap.join() === '4,5,6' && cup.length === 8 && Math.max(...cup) === 8 && dif.join() === '1,2,3' && has('set', 'suche', '\\{4,\\ 5,\\ 6\\}', '$8$ Seiten', '\\{1,\\ 2,\\ 3\\}')); }
{ const s = app('set', 'blut').s, a = nums(s.vA), b = nums(s.vB), g = nums(s.vG), no = g.filter(x => !a.includes(x) && !b.includes(x)), cap = a.filter(x => b.includes(x)), dif = a.filter(x => !b.includes(x));
  T('set blut', s.vx === "(A∪B)'" && no.join() === '7,8,9,10' && cap.join() === '5' && dif.join() === '1,2,3,4' && has('set', 'blut', '\\{7,\\ 8,\\ 9,\\ 10\\}', '\\{5\\}', '\\{1,\\ 2,\\ 3,\\ 4\\}', '$4$ Personen')); }
{ const s = app('set', 'ph').s; T('set ph', s.op === 'or' && s.aa === 0 && s.ab === 7 && s.ba === 7 && s.bb === 14 && s.aca && !s.acb && !s.bca && s.bcb && has('set', 'ph', '[0;7[', ']7;14]', '[0;14]\\setminus\\{7\\}', 'leer')); }
{ const s = app('set', 'termin').s, lo = Math.max(s.aa, s.ba), hi = Math.min(s.ab, s.bb); T('set termin', s.op === 'and' && lo === 10 && hi === 15 && hi - lo === 5 && Math.max(s.ab, s.bb) - Math.min(s.aa, s.ba) === 11 && has('set', 'termin', '[10;15]', '$5$ Stunden', '[7;18]', '$11$ Stunden')); }
// Algebra
const lin2 = (a, b, c, d, e, f) => { const D = a * e - b * d; return [(c * e - b * f) / D, (a * f - c * d) / D]; };
{ const r = lin2(1, 1, 10, 15, 9, 114); T('alg kino', near(r[0], 4) && near(r[1], 6) && app('alg', 'kino').s.text === 'x+y=10; 15x+9y=114' && has('alg', 'kino', '$x=4$', '$y=6$', '$114$')); }
{ const r = lin2(1, 1, 6, 0.3, 0.6, 2.4); T('alg misch', near(r[0], 4, 1e-9) && near(r[1], 2, 1e-9) && near(0.4 * 6, 2.4) && app('alg', 'misch').s.text === 'x+y=6; 0.3x+0.6y=2.4' && has('alg', 'misch', '$x=4$', '$y=2$')); }
{ const f = x => 1.5 + 10 * x - 5 * x * x - 6, x1 = bis(f, 0, 1), x2 = bis(f, 1, 2); T('alg ball', fx(x1, 2) === '0.68' && fx(x2, 2) === '1.32' && near((x1 + x2) / 2, 1, 1e-9) && app('alg', 'ball').s.text === '1.5+10x-5x^2=6' && has('alg', 'ball', '0.68$', '1.32$', '$x=1$')); }
T('alg hardy', near(2 * 0.6 * 0.4, 0.48) && near(0.6 + 0.4, 1) && [[0.6, 0.4], [0.3, 0.7]].every(q => near((q[0] + q[1]) ** 2, q[0] ** 2 + 2 * q[0] * q[1] + q[1] ** 2)) && has('alg', 'hardy', 'p^2+2pq+q^2', '=0.48$', '48\\,\\%'));
// Komplexe Zahlen
{ const s = app('cx', 'strom').s.P.add, re = s.a1 + s.a2, im = s.b1 + s.b2, sum = Math.hypot(s.a1, s.b1) + Math.hypot(s.a2, s.b2); T('cx strom', re === 4 && im === 3 && Math.hypot(re, im) === 5 && fx(sum, 2) === '5.4' && near(Math.hypot(s.a1, s.b1) ** 2, 10) && near(Math.hypot(s.a2, s.b2) ** 2, 5) && has('cx', 'strom', '4+3i', '=5$ Volt', '5.40$', '\\sqrt{10}+\\sqrt{5}')); }
{ const s = app('cx', 'dreh').s.P.mul, re = s.a1 * s.a2 - s.b1 * s.b2, im = s.a1 * s.b2 + s.b1 * s.a2; T('cx dreh', s.op === '*' && re === -1 && im === 2 && near(Math.atan2(im, re) - Math.atan2(s.b1, s.a1), Math.PI / 2, 1e-12) && has('cx', 'dreh', '-1+2i', '90°', 'i^4=1')); }
{ const s = app('cx', 'mutter').s.P.root; let ok6 = true; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, re = Math.cos(6 * a), im = Math.sin(6 * a); if (!near(re, 1, 1e-9) || !near(im, 0, 1e-9)) ok6 = false; } T('cx mutter', s.n === 6 && s.a === 1 && s.b === 0 && ok6 && 360 / 6 === 60 && has('cx', 'mutter', '=60°', '$z=1$', '$z=-1$')); }
// Aussagenlogik
{ let n = 0, off = 0; for (const a of [true, false]) for (const b of [true, false]) for (const c of [true, false]) { if (a && (b || c)) n++; if (!a && (a && (b || c))) off++; } T('logic alarm', n === 3 && off === 0 && app('logic', 'alarm').s.P.table.f === 'A ∧ (B ∨ C)' && has('logic', 'alarm', 'In $3$ Fällen', '$8$')); }
{ let eq = true; for (const a of [true, false]) for (const b of [true, false]) if (!(a && b) !== (!a || !b)) eq = false; T('logic morgan', eq && has('logic', 'morgan', 'De Morgan', 'gleichwertig')); }
{ const imp = (a, b) => !a || b; let contra = true, conv = true; for (const a of [true, false]) for (const b of [true, false]) { if (imp(a, b) !== imp(!b, !a)) contra = false; if (imp(a, b) !== imp(b, a)) conv = false; } const s = app('logic', 'schluss').s.P.impl;
  T('logic schluss', contra && !conv && s.a === false && s.b === true && imp(s.a, s.b) === true && imp(s.b, s.a) === false && has('logic', 'schluss', 'Kontraposition', 'nicht gleichwertig')); }
// Geometrie (Vorlagen mit dem Dreieck A(−6|−4), B(6|−4), C(2|4))
{ const g = fs.readFileSync(path.join(__dirname, '..', '26_geo.js'), 'utf8'), tri = [[-6, -4], [6, -4], [2, 4]];
  T('geo Vorlagen: Dreieck der Vorlagen wie in den Texten', /const tri0 = \[\[-6, -4\], \[6, -4\], \[2, 4\]\];/.test(g) && ['circum', 'median', 'incirc'].every(id => new RegExp("case '" + id + "': \\{\\s*const T = triangle\\(\\.\\.\\.tri0\\)").test(g)) && /id: 'ellipse'/.test(g));
  const [P, Q, R] = tri, d = 2 * (P[0] * (Q[1] - R[1]) + Q[0] * (R[1] - P[1]) + R[0] * (P[1] - Q[1])), sq = p => p[0] * p[0] + p[1] * p[1];
  const ux = (sq(P) * (Q[1] - R[1]) + sq(Q) * (R[1] - P[1]) + sq(R) * (P[1] - Q[1])) / d, uy = (sq(P) * (R[0] - Q[0]) + sq(Q) * (P[0] - R[0]) + sq(R) * (Q[0] - P[0])) / d, r = Math.hypot(ux - P[0], uy - P[1]);
  T('geo brunnen', near(ux, 0, 1e-12) && near(uy, -2, 1e-12) && near(r * r, 40, 1e-9) && fx(r, 2) === '6.32' && tri.every(p => near(Math.hypot(ux - p[0], uy - p[1]), r, 1e-9)) && has('geo', 'brunnen', 'U(0\\mid -2)', '6.32$ km', 'A(-6\\mid -4)', 'B(6\\mid -4)', 'C(2\\mid 4)'));
  T('geo balance', near((P[0] + Q[0] + R[0]) / 3, 2 / 3) && near((P[1] + Q[1] + R[1]) / 3, -4 / 3) && has('geo', 'balance', '\\frac{2}{3}\\mid -\\frac{4}{3}', '$2:1$'));
  const a = Math.hypot(Q[0] - R[0], Q[1] - R[1]), b = Math.hypot(P[0] - R[0], P[1] - R[1]), c = Math.hypot(P[0] - Q[0], P[1] - Q[1]), s = (a + b + c) / 2, F2 = Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2;
  T('geo tisch', near(F2, 48) && fx(s, 2) === '16.13' && fx(F2 / s, 2) === '2.98' && near(Math.sqrt(s * (s - a) * (s - b) * (s - c)), 48, 1e-9) && has('geo', 'tisch', '\\frac{48}{16.13}', '2.98$ m'));
  T('geo planet', has('geo', 'planet', 'grosse Achse', 'Brennpunkt') && app('geo', 'planet').f === 'phy'); }
// Ähnlichkeit
{ const r = app('sim', 'baum').s.ray, C = [r.Z[0] + r.t * (r.A[0] - r.Z[0]), r.Z[1] + r.t * (r.A[1] - r.Z[1])], D = [r.Z[0] + r.s * (r.B[0] - r.Z[0]), r.Z[1] + r.s * (r.B[1] - r.Z[1])], L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  T('sim baum', r.t === r.s && near(L(r.A, r.B), 2) && near(L(r.Z, r.B), 3) && near(L(r.Z, D), 12) && near(L(C, D), 8) && near((r.A[0] - r.B[0]) * (r.Z[1] - r.B[1]) + 0, 0) && has('sim', 'baum', '$2$ m', '$3$ m', '$12$ m', '=8$ m')); }
T('sim modell', app('sim', 'modell').s.T.k === 2 && app('sim', 'modell').s.mk === 'dil' && has('sim', 'modell', '2^2=4', '2^3=8'));
{ const r = app('sim', 'dach').s.rt, p = r.d, q = (r.B[0] - r.A[0]) - r.d; T('sim dach', p === 4 && q === 9 && near(Math.sqrt(p * q), 6) && r.B[0] - r.A[0] === 13 && has('sim', 'dach', '4\\cdot 9=36', '$h=6$ m', '$13$ m')); }
// 3D-Raum
{ const g = app('3d', 'flug').s.vg, t = 2, s = 1, X = g.gP.map((v, i) => v + t * g.gu[i]), Y = g.gQ.map((v, i) => v + s * g.gv[i]);
  const det = g.gu[0] * -g.gv[1] - -g.gv[0] * g.gu[1], rt = ((g.gQ[0] - g.gP[0]) * -g.gv[1] - -g.gv[0] * (g.gQ[1] - g.gP[1])) / det, rs = (g.gu[0] * (g.gQ[1] - g.gP[1]) - (g.gQ[0] - g.gP[0]) * g.gu[1]) / det;
  T('3d flug', X.join() === '3,4,0' && Y.join() === '3,4,0' && near(rt, 2) && near(rs, 1) && g.gt === 2 && g.gs === 1 && has('3d', 'flug', '(3\\mid 4\\mid 0)', '$t=2$', '$s=1$', '(2\\mid -2\\mid 2)')); }
{ const g = app('3d', 'drohne').s.vg, d = Math.abs(2 * g.dX[0] + g.dX[1] + 2 * g.dX[2] - 6) / 3; T('3d drohne', g.dE === '2x+y+2z=6' && near(d, 16 / 3) && fx(d, 2) === '5.33' && Math.round(d * 10) === 53 && has('3d', 'drohne', '\\frac{16}{3}', '5.33$', '$53$ m')); }
{ const g = app('3d', 'funk').s.vg, d = Math.hypot(g.kX[0] - g.kM[0], g.kX[1] - g.kM[1], g.kX[2] - g.kM[2]); T('3d funk', near(d * d, 12) && fx(d, 2) === '3.46' && d > g.kr && g.kr === 3 && has('3d', 'funk', '\\sqrt{12}', '3.46$ km', 'Nein')); }
{ const g = app('3d', 'sonne').s.vg, dot = g.sa.reduce((q, v, i) => q + v * g.sb[i], 0), c = dot / (Math.hypot(...g.sa) * Math.hypot(...g.sb)), ph = Math.acos(c) * 180 / Math.PI; T('3d sonne', dot === 6 && near(Math.hypot(...g.sb), 3) && near(Math.hypot(...g.sa) ** 2, 5) && fx(c, 3) === '0.894' && fx(ph, 1) === '26.6' && has('3d', 'sonne', '0.894$', '26.6°', '0+2+4')); }
// Vektoren in der Ebene
{ const s = app('vec2', 'karte').s.P.comp, v = [s.B[0] - s.A[0], s.B[1] - s.A[1]]; T('vec2 karte', v.join() === '4,3' && Math.hypot(...v) === 5 && has('vec2', 'karte', '4\\\\3', '=5$ km')); }
{ const s = app('vec2', 'boot').s.P.add, v = [s.a[0] + s.b[0], s.a[1] + s.b[1]]; T('vec2 boot', s.mode === 'add' && v.join() === '3,4' && Math.hypot(...v) === 5 && has('vec2', 'boot', '3\\\\4', '=5$ m/s')); }
{ const s = app('vec2', 'arbeit').s.P.dot, w = s.a[0] * s.b[0] + s.a[1] * s.b[1]; T('vec2 arbeit', w === 20 && s.b[1] === 0 && has('vec2', 'arbeit', '=20$ Joule', '$4$ N', '$3$ N')); }
{ const s = app('vec2', 'pass').s.P.dist, ap = [s.P[0] - s.A[0], s.P[1] - s.A[1]], cr = Math.abs(s.v[0] * ap[1] - s.v[1] * ap[0]), d = cr / Math.hypot(...s.v); T('vec2 pass', ap.join() === '4,7' && cr === 20 && fx(d, 2) === '4.47' && has('vec2', 'pass', '4\\cdot 7-2\\cdot 4', '4.47$ m')); }
// Wahrscheinlichkeit & Statistik (Simulationen)
{ const s = app('stat', 'test').s.P.bayes, k = s.N * s.prev, tp = k * s.sens, fp = (s.N - k) * (1 - s.spec), pv = tp / (tp + fp); T('stat test', near(k, 10) && near(tp, 9) && near(fp, 49.5) && fx(pv * 100, 1) === '15.4' && has('stat', 'test', '\\frac{9}{9+49.5}', '15.4\\,\\%', '$49.5$', '$990$')); }
T('stat braun', app('stat', 'braun').s.P.walk.p === 0.5 && near(Math.sqrt(4 * 100) / Math.sqrt(100), 2) && has('stat', 'braun', '\\sqrt{n}', 'viermal'));
T('stat monte', fx(Math.PI / 4, 3) === '0.785' && has('stat', 'monte', '\\frac{\\pi}{4}\\approx 0.785'));
{ const s = app('stat', 'umfrage').s.P.ci, h = 1.96 * Math.sqrt(s.p * (1 - s.p) / s.n); T('stat umfrage', s.n === 1000 && s.level === 0.95 && fx(h, 3) === '0.031' && Math.round(h * 100) === 3 && has('stat', 'umfrage', '0.031$', '\\pm 3$', '$1000$')); }
// Statistik und Stochastik rechnen
const phi = z => 0.5 + simp(x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), 0, z, 4000);
{ const s = app('prob', 'gross').s, z = (190 - s.sm) / s.ss, pr = 1 - phi(z); T('prob gross', near(z, s.sz, 1e-5) && fx(z, 2) === '1.71' && fx(pr * 100, 1) === '4.3' && near(phi(1.96), 0.975, 1e-4) && has('prob', 'gross', '1.71$', '$4.3\\,\\%$', '$190$ cm'), pr); }
{ const s = app('prob', 'quali').s, n = s.bn, pp = 1 / 20, pr = 1 - Math.pow(1 - pp, n) - n * pp * Math.pow(1 - pp, n - 1); T('prob quali', s.bp === '1/20' && s.bq === 'ge' && s.bk === 2 && fx(pr * 100, 1) === '26.4' && near(n * pp, 1) && has('prob', 'quali', '26.4\\,\\%', '=1$ fehlerhafte'), pr); }
{ const s = app('prob', 'tombola').s, fr = t => { const q = t.split('/'); return q.length === 2 ? +q[0] / +q[1] : +t; }, E = s.er.reduce((q, r) => q + fr(r[0]) * fr(r[1]), 0), su = s.er.reduce((q, r) => q + fr(r[1]), 0); T('prob tombola', near(su, 1) && near(E, 1.5) && near(fr(s.ee) - E, 0.5) && has('prob', 'tombola', '=1.50$ Fr.', '$0.50$ Fr.', 'nicht fair')); }
{ const s = app('prob', 'tore').s, pr = Math.exp(-s.pr * s.pt); T('prob tore', s.pk === 0 && s.pq === 'eq' && fx(pr * 100, 1) === '5' && Math.round(1 / pr) === 20 && has('prob', 'tore', 'e^{-3}', '5.0\\,\\%', 'zwanzigste'), pr); }
// Regression und Korrelation (Daten aus 125_reg.js)
{ const src = fs.readFileSync(path.join(__dirname, '..', '125_reg.js'), 'utf8'), ds = k => JSON.parse(src.match(new RegExp(k + ': \\{ name: \'[^\']*\', pts: (\\[\\[.*?\\]\\]) \\}'))[1]);
  const fit = pts => { const n = pts.length, mx = pts.reduce((q, p) => q + p[0], 0) / n, my = pts.reduce((q, p) => q + p[1], 0) / n; let sxy = 0, sxx = 0, syy = 0; pts.forEach(p => { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) ** 2; syy += (p[1] - my) ** 2; }); const m = sxy / sxx, q = my - m * mx; return { m, q, r: sxy / Math.sqrt(sxx * syy), res: pts.map(p => p[1] - (m * p[0] + q)) }; };
  const sh = fit(ds('shoe')); T('reg schuh', ds('shoe').length === 12 && fx(sh.m, 2) === '0.3' && fx(sh.m * 182 + sh.q, 1) === '43.7' && Math.round(sh.m * 182 + sh.q) === 44 && has('reg', 'schuh', '$0.30$', '43.7$', '$44$', '$182$ cm', 'zwölf'), [sh.m, sh.m * 182 + sh.q]);
  const ic = fit(ds('ice')); T('reg glace', ds('ice').length === 10 && fx(ic.r, 3) === '0.996' && has('reg', 'glace', '0.996$', 'zehn Tagen'), ic.r);
  const br = fit(ds('brake')), R = br.res; T('reg brems', ds('brake').every(p => near(p[1], p[0] * p[0] / 100)) && R[0] > 0 && R[R.length - 1] > 0 && R.slice(2, 6).every(v => v < 0) && br.r * br.r > 0.95 && has('reg', 'brems', '\\frac{x^2}{100}', 'positiv', 'negativ'), R); }
// Finanzmathematik
{ const s = app('fin', 'verzug').s.P.march, d = (s.m2 - s.m1) * 30 + (s.d2 - s.d1), z = s.K * s.p / 100 * d / 360; T('fin verzug', d === 142 && fx(z, 2) === '47.33' && has('fin', 'verzug', '=142$ Zinstage', '47.33$ Fr.', 'Art. 104 OR')); }
{ const s = app('fin', 'auto').s.P.loan, q = 1 + s.p / 100, R = s.K * (q - 1) / (1 - Math.pow(q, -s.years)); T('fin auto', s.m === 1 && s.due === 0 && fx(R, 2) === '4747.93' && (5 * R).toFixed(2) === '23739.64' && (5 * R - s.K).toFixed(2) === '3739.64' && has('fin', 'auto', '4747.93$', '23\\,739.64$', '$3739.64$'), R); }
{ const s = app('fin', 'saeule').s.P.save, q = 1 + s.p / 100, K = s.R * (Math.pow(q, s.years) - 1) / (q - 1); T('fin saeule', s.due === 0 && s.m === 1 && K.toFixed(2) === '283976.55' && s.R * s.years === 210000 && (K - 210000).toFixed(2) === '73976.55' && has('fin', 'saeule', '283\\,976.55$', '$210\\,000$', '73\\,976.55$'), K); }
{ const s = app('fin', 'teuer').s.P.value, v = s.K / Math.pow(1 + s.p / 100, s.n); T('fin teuer', s.kind === 'ab' && v.toFixed(2) === '672.97' && Math.round(v) === 673 && has('fin', 'teuer', '672.97$', '$673$'), v); }
// Investitionsrechnung
const npv = (I0, cf, i) => cf.reduce((q, c, k) => q + c / Math.pow(1 + i / 100, k + 1), -I0);
{ const s = app('invest', 'solar').s.P.npv, pv = npv(0, s.cf, s.i), k0 = npv(s.I0, s.cf, s.i); T('invest solar', s.cf.length === 8 && s.cf.reduce((q, c) => q + c, 0) === 28000 && Math.round(pv) === 22621 && Math.round(k0) === -1379 && has('invest', 'solar', '28\\,000', '22\\,621', '-1379$'), [pv, k0]); }
{ const s = app('invest', 'zins').s.P.irr, r = bis(i => npv(s.I0, s.cf, i), 0, 20); T('invest zins', fx(r, 1) === '3.6' && fx(r, 2) === '3.56' && r < s.i && has('invest', 'zins', '$3.6\\,\\%$'), r); }
{ const s = app('invest', 'masch').s.P.cmp, af = (1 - Math.pow(1.08, -4)) / 0.08, ka = npv(s.IA, s.cfA, s.i), kb = npv(s.IB, s.cfB, s.i); T('invest masch', fx(af, 4) === '3.3121' && Math.round(ka) === 19364 && Math.round(kb) === 15861 && ka > kb && has('invest', 'masch', '3.3121', '19\\,364', '15\\,861'), [af, ka, kb]); }
// Lineare Optimierung
{ const z = (x, y) => 300 * x + 400 * y, ok2 = (x, y) => 2 * x + y <= 10 && x + 2 * y <= 8 && x >= 0 && y >= 0; let best = -1, at = null; for (let x = 0; x <= 12; x++) for (let y = 0; y <= 6; y++) if (ok2(x, y) && z(x, y) > best) { best = z(x, y); at = [x, y]; }
  T('lo moebel', best === 2000 && at.join() === '4,2' && z(5, 0) === 1500 && z(0, 4) === 1600 && ok2(5, 0) && ok2(0, 4) && !ok2(5, 1) && !ok2(1, 4) && app('lo', 'moebel').s.list.join('|') === '2x+y<=10|x+2y<=8' && has('lo', 'moebel', '=2000$', '(4\\mid 2)', '$1500$', '$1600$')); }
{ const z = (x, y) => 2 * x + 3 * y, ok2 = (x, y) => 2 * x + y >= 8 - 1e-9 && x + 2 * y >= 7 - 1e-9; let best = 1e9, at = null; for (let x = 0; x <= 10; x += 0.05) for (let y = 0; y <= 10; y += 0.05) if (ok2(x, y) && z(x, y) < best - 1e-9) { best = z(x, y); at = [x, y]; }
  T('lo futter', near(best, 12, 1e-6) && near(at[0], 3, 1e-6) && near(at[1], 2, 1e-6) && z(7, 0) === 14 && z(0, 8) === 24 && ok2(7, 0) && ok2(0, 8) && app('lo', 'futter').s.mode === 'min' && has('lo', 'futter', '=12$ CHF', '$14$ CHF', '$24$ CHF'), [best, at]); }
T('lo kasse', 15 * 2 + 6 * 4 === 54 && 54 <= 60 && 15 * 3 + 6 * 3 === 63 && 63 > 60 && app('lo', 'kasse').s.ih === '15x+6y<=60' && has('lo', 'kasse', '=54$ CHF', '=63$ CHF'));
// Fraktale
T('frac kueste', 200 * 10 === 2000 && 460 * 5 === 2300 && near(460 / 200, 2.3) && (Math.log(2.3) / Math.log(2)).toFixed(2) === '1.20' && has('frac', 'kueste', '=2000$ km', '=2300$ km', '\\approx 1.20$'));
T('frac lunge', Math.pow(2, 23) === 8388608 && (Math.pow(2, 23) / 1e6).toFixed(1) === '8.4' && (18 * Math.pow(0.79, 23)).toFixed(2) === '0.08' && has('frac', 'lunge', '8\\,388\\,608', '$8.4$', '\\approx 0.08$'));
T('frac antenne', fx(3 * 64 / 27, 2) === '7.11' && fx(3 * Math.pow(4 / 3, 4), 2) === '9.48' && fx(3 * Math.pow(4 / 3, 5), 2) === '12.64' && 3 * Math.pow(4 / 3, 4) < 10 && 3 * Math.pow(4 / 3, 5) > 10 && has('frac', 'antenne', '\\approx 7.11$', '\\approx 9.48$', '\\approx 12.64$', 'Stufe $5$.') && app('frac', 'antenne').s.P.koch.n === 3);
T('pat geige', 5 * 440 === 2200 && fx(20000 / 440, 1) === '45.5' && Math.floor(20000 / 440) === 45 && has('pat', 'geige', '=2200$ Hz', '20\\,\\%', '\\approx 45.5$', '$45$ Teiltöne'));
{ const g = (a, b) => (b ? g(b, a % b) : a); T('pat zahnrad', g(96, 36) === 12 && 96 / 12 === 8 && 36 / 12 === 3 && g(8, 3) === 1 && has('pat', 'zahnrad', '=12$', '=8$ Zacken', '=3$ Umläufen', '$R=8$ und $r=3$') && app('pat', 'zahnrad').s.P.spiro.R === 8); }
T('pat kerne', fx(15 / Math.sqrt(1500), 3) === '0.387' && fx(15 * Math.sqrt(600 / 1500), 2) === '9.49' && fx(Math.PI * 225 / 1500, 2) === '0.47' && has('pat', 'kerne', '\\approx 0.387$', '\\approx 9.49$', '\\approx 0.47$'));
T('pat code', 7 * 2 === 14 && 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[14] === 'O' && (13 * 2) % 26 === 0 && 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[13] === 'N' && has('pat', 'code', '=14$, also O', '(N)', 'also A') && app('pat', 'code').s.P.times.m === 7);
T('pat rsa', fx(Math.log(1e6), 1) === '13.8' && fx(100 / Math.log(1e6), 1) === '7.2' && fx(200 / Math.log(1e6), 1) === '14.5' && Math.round(Math.log(1e6) / 2) === 7 && has('pat', 'rsa', '13.8}', '7.2\\,\\%', '14.5\\,\\%', '$7$ ungerade'));
T('diff platte (Beweis)', 2 * 2000 * 2.4 === 9600 && fx(2.4 * 2.4, 2) === '5.76' && fx(9600 + 5.76, 2) === '9605.76' && fx(5.76 / 9605.76 * 100, 2) === '0.06' && has('diff', 'platte', '=9600+5.76=9605.76$', '\\approx 0.06\\,\\%$') && app('diff', 'platte').prf === 3 && app('diff', 'platte').view === 'bsq');
T('int zug (Beweis)', 0.5 * 20 === 10 && 0.5 * 21 === 10.5 && 0.25 * 21 * 21 - 0.25 * 20 * 20 === 10.25 && has('int', 'zug', '=10$ m', '=10.5$ m', '=110.25-100=10.25$ m'));
T('int umsatz (Beweis)', 500 * 8 - 200 * 5 === 3000 && 3000 - 1800 === 1200 && 1800 > 200 * 0 + 5 * 300 && 1800 < 8 * 300 && has('int', 'umsatz', '=4000-1000=3000$ CHF', '=3000-1800=1200$ CHF'));
T('sim schnur (Beweis)', 9 + 16 === 25 && 36 + 64 === 100 && has('sim', 'schnur', '=9+16=25$', 'Abstand $5$ m', '$36+64=100$, also $10$ m') && app('sim', 'schnur').view === 'bpy');
T('prob schnelltest (Beweis)', fx(0.02 * 0.95, 3) === '0.019' && fx(0.98 * 0.03, 4) === '0.0294' && fx(0.019 + 0.0294, 4) === '0.0484' && Math.round(0.019 / 0.0484 * 100) === 39 && has('prob', 'schnelltest', '=0.019$', '=0.0294$', '$4.84\\,\\%$', '\\approx 39\\,\\%$'));
T('pat niere', Math.sqrt(15 * 15 - 9 * 9) === 12 && 2 * 12 === 24 && 2 * 15 === 30 && has('pat', 'niere', '=12$ cm', '2c=24$ cm', '2a=30$ cm') && Math.sqrt(7.5 * 7.5 - 4.5 * 4.5) === 6 && app('pat', 'niere').s.P.billiard.sx === -6);
T('frac kompr', 1000 * 1000 * 3 === 3000000 && 4 * (6 + 1) === 28 && has('frac', 'kompr', '=3\\,000\\,000$', '=28$'));
{ const r = 3.2, d = Math.sqrt((r + 1) * (r - 3)), a = (r + 1 - d) / (2 * r), b = (r + 1 + d) / (2 * r); let x = 0.2; for (let k = 0; k < 3000; k++) x = r * x * (1 - x); const y = r * x * (1 - x); T('frac popul', near(3.2 * 0.2 * 0.8, 0.512) && a.toFixed(3) === '0.513' && b.toFixed(3) === '0.799' && near(Math.min(x, y), a, 1e-9) && near(Math.max(x, y), b, 1e-9) && has('frac', 'popul', '=0.512$', '\\approx 0.513$', '\\approx 0.799$')); }
T('frac genau', near(3e-13 / 1000, 3e-16, 1e-30) && Math.pow(2, -52) < 3e-16 && near(Math.pow(2, -52), 2.2e-16, 1e-17) && has('frac', 'genau', '=3\\cdot 10^{-16}$', '$10^{13}$') && near(app('frac', 'genau').s.P.mandel.lz, 12.6));
// jede Anwendung hat eine Nachrechnung in dieser Datei
{ const me = fs.readFileSync(__filename, 'utf8'); T('jede Anwendung wird oben nachgerechnet', all.every(([e, a]) => me.includes("T('" + e + ' ' + a.id + "'") || me.includes("T('" + e + ' ' + a.id + ' (')), all.filter(([e, a]) => !(me.includes("T('" + e + ' ' + a.id + "'") || me.includes("T('" + e + ' ' + a.id + ' ('))).map(q => q[0] + ' ' + q[1].id)); }

console.log(ok + ' ok, ' + bad + ' FAIL');
process.exit(bad ? 1 : 0);
