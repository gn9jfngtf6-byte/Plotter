// Test Lineare Optimierung (109_lop.js, 109b_lop_docs.js, 110_lop_draw.js) ohne Browser
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const sb = { console, Math, JSON, BigInt, document: { getElementById: () => null, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {}, addEventListener() {} }), body: {} }, navigator: {}, setTimeout, clearTimeout, module: { exports: {} } };
sb.window = sb; vm.createContext(sb);
['14_mathinput.js', '16_calculus.js', '20_exact.js', '21_solver.js', '21b_equation.js', '22_steps.js', '40_stat.js', '41_stat_draw.js', '51_fin_draw.js', '60_dif.js', '60b_dif_rules.js', '60c_dif_kd.js', '61_dif_draw.js', '80_lin.js', '80b_lin_docs.js', '81_lin_draw.js', '109_lop.js', '109b_lop_docs.js', '110_lop_draw.js'].forEach(f => {
  try { vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sb, { filename: f }); } catch (e) { if (!/22_steps|21b|51_fin/.test(f)) throw e; }
});
const run = c => vm.runInContext(c, sb);
let ok = 0, bad = 0;
const T = (n, c) => { if (c) ok++; else { bad++; console.log('FAIL', n); } };
const P = s => 'Lp.parseIneq(' + JSON.stringify(s) + ')';

// ── Parser ──
T('parse', run('JSON.stringify([' + P('x+3y<=12') + '].map(I => [I.a, I.b, I.c, I.rel]))') === '[[1,3,12,"<="]]');
T('parse rechts', run('(I => Math.abs(I.a - 2/3) < 1e-12 && I.b === 1 && I.c === 4)(' + P('y≤-2/3x+4') + ')'));
T('parse Klammern Komma', run('(I => I.a === 2 && I.b === 2 && I.rel === "<")(' + P('2(x+y)<10') + ')') && run('(I => I.a === 0.5)(' + P('0,5x - y > 1') + ')'));
T('parse Fehler', run('[' + P('x*y<3') + ', ' + P('x+') + ', ' + P('3<5') + ', ' + P('x<y<3') + '].every(v => v === null)'));
T('tex ganzzahlig', run('[Lp.tex(' + P('y<=-2/3x+4') + '), Lp.tex(' + P('0.3x+0.4y<=360') + '), Lp.texRaw(' + P('-2x+5>=1') + ')].join("|")') === '2x+3y\\le12|3x+4y\\le3600|-2x+5\\ge1');
// ── eine Variable ──
T('solve1', run('(R => R.flip && R.bound === 2 && R.iv === "(-\\\\infty,\\\\,2]")(Lp.solve1(' + P('-2x+5>=1') + '))'));
T('solve1 offen', run('(R => !R.flip && R.bound === 150 && R.iv === "(150,\\\\,\\\\infty)")(Lp.solve1(' + P('20+0.1x>35') + '))'));
// ── Polygon, Optimum ──
const L1 = '[' + P('x+3y<=12') + ',' + P('x+y<=6') + ']';
T('Ecken', run('JSON.stringify(Lp.vertices(' + L1 + ', true).map(v => [v.x, v.y]))') === '[[0,0],[6,0],[3,3],[0,4]]');
T('Optimum', run('(r => r.value === 9000 && r.best[0].x === 3 && !r.edge && !r.unbounded)(Lp.optimum(' + L1 + ', true, Lp.parseObj("Z=1000x+2000y"), "max"))'));
T('Kante', run('(r => r.edge && r.best.length === 2)(Lp.optimum(' + L1 + ', true, Lp.parseObj("2000x+2000y"), "max"))'));
T('Minimum', run('(r => r.value === 13 && r.best[0].x === 3 && r.best[0].y === 2)(Lp.optimum([' + P('2x+y>=8') + ',' + P('x+3y>=9') + '], true, Lp.parseObj("3x+2y"), "min"))'));
T('unbeschränkt', run('Lp.optimum([' + P('x-y<=2') + ',' + P('y-x<=3') + '], true, Lp.parseObj("x+y"), "max").unbounded'));
T('leer', run('Lp.optimum([' + P('x+y<=-1') + '], true, Lp.parseObj("x+y"), "max").empty'));
T('Kaffee', run('(r => r.value === 15600 && r.best[0].x === 400)(Lp.optimum([' + P('0.3x+0.4y<=360') + ',' + P('0.2x+0.4y<=320') + ',' + P('0.5x+0.2y<=390') + '], true, Lp.parseObj("12x+18y"), "max"))'));
T('Architekten', run('(r => r.best[0].x === 24 && r.best[0].y === 9)(Lp.optimum([' + P('500x+2000y<=30000') + ',' + P('750000x+2000000y<=36000000') + '], true, Lp.parseObj("36000x+120000y"), "max"))'));
T('ganzzahlig', run('(r => r.value === 9000 && r.n === 23)(Lp.intOpt(' + L1 + ', true, Lp.parseObj("1000x+2000y"), "max"))'));
T('ganzzahlig anders', run('(r => r.pts.length && r.value <= 22)(Lp.intOpt([' + P('2x+3y<=12.5') + ',' + P('3x+y<=9.5') + '], true, Lp.parseObj("3x+4y"), "max"))'));
// ── Rechenwege ──
const docs = ['Lp.st.ung1(' + P('-2x+5>=1') + ')', 'Lp.st.ung1(' + P('3x-4<2x+1') + ')', 'Lp.st.half(' + P('15x+6y<=60') + ', [0,0])', 'Lp.st.half(' + P('y>2x') + ', [1,0])', 'Lp.st.poly(' + L1 + ', true, { int: true, vars: "x, y" })', 'Lp.st.poly([' + P('x+y<=-1') + '], true, {})',
  'Lp.st.opt(' + L1 + ', true, Lp.parseObj("1000x+2000y"), "max", { int: true, unit: "CHF", answer: (x, y, z) => x + "/" + y })', 'Lp.st.opt([' + P('x-y<=2') + '], true, Lp.parseObj("x+y"), "max", {})', 'Lp.st.opt(' + L1 + ', true, Lp.parseObj("2000x+2000y"), "max", {})'];
T('Rechenwege', docs.every(c => run('Lp.doc(' + c + ').b.length') >= 3));
T('docTex', docs.every(c => run('Dif.docTex(Lp.doc(' + c + '))').length > 80));
T('fett ohne $', docs.every(c => run('JSON.stringify(' + c + '.st)').split('**').filter((s, i) => i % 2 === 1).every(s => s.indexOf('$') < 0)));
// ── Szenen ──
const base = () => ({ view: 'opt', I1: run(P('-2x+5>=1')), Ih: run(P('15x+6y<=60')), T: [0, 0], L: run(L1), nn: true, int: true, O: run('Lp.parseObj("1000x+2000y")'), mode: 'max', z: null, P: [2, 4], ctx: {}, win: { x0: null, x1: null, y0: null, y1: null }, fs: 13, exp: false, smooth: false, show: { intpts: true, level: true, card: true } });
const scene = (C, W, H) => { sb.__C = C; return run('lpBuildScene(' + (W || 1000) + ', ' + (H || 640) + ', __C)'); };
T('ung1', scene(Object.assign(base(), { view: 'ung1' })).p.length > 20);
T('half', (S => S.pts.some(p => p.id === 'T'))(scene(Object.assign(base(), { view: 'half' }))));
T('poly', (S => S.pts.some(p => p.id === 'P') && S.p.length > 30)(scene(Object.assign(base(), { view: 'poly' }))));
T('opt', (S => S.pts.some(p => p.id === 'N'))(scene(base())));
T('opt z', (S => S.pts.some(p => p.id === 'N'))(scene(Object.assign(base(), { z: 4000 }))));
let crashes = 0, nans = 0;
const lists = [L1, '[' + P('x<=600') + ',' + P('y<=300') + ',' + P('x+y<=750') + ']', '[' + P('x-y<=2') + ']', '[' + P('x+y<=-1') + ']', '[]', '[' + P('y>2x-1') + ',' + P('x<4') + ']'];
['ung1', 'half', 'poly', 'opt'].forEach(v => lists.forEach((Ls, i) => ['max', 'min'].forEach(mode => [[1000, 640], [480, 900]].forEach(([W, H]) => {
  try {
    const S = scene(Object.assign(base(), { view: v, L: run(Ls), mode, nn: i % 2 === 0, int: i % 3 === 0, I1: run(P(['-2x+5>=1', '3x<2x+1', 'x/2+3>1', '-3x<=12', 'x>=0', '2x=4'][i])), Ih: run(P(['15x+6y<=60', 'y>2x-1', 'x>=3', 'x+y<0', 'y<=4', '2x-3y>6'][i])), T: [i, -i] }), W, H);
    S.p.forEach(p => { ['x', 'y', 'x1', 'y1', 'x2', 'y2'].forEach(q => { if (q in p && !isFinite(p[q])) nans++; }); if (p.pts) p.pts.forEach(q => { if (!isFinite(q[0]) || !isFinite(q[1])) nans++; }); });
  } catch (e) { crashes++; if (crashes < 4) console.log('crash', v, i, e.message); }
}))));
// ── Textaufgaben der Ansicht «Zielfunktion und Optimum» (tr167: für J√10 erfunden, jede mit eigenem Planungspolygon) ──
{ const src = fs.readFileSync(path.join(root, '111_lop_ui.js'), 'utf8'), a = src.indexOf('const LOP_EX = ['), b = src.indexOf('const LOP_WIN0');
  vm.runInContext(src.slice(a, b).replace('const LOP_EX', 'var LOP_EX'), sb);
  const EX = run('LOP_EX');
  T('acht Beispiele', EX.length === 8);
  T('keine Aufgabe aus dem Dossier', !/Computer|Schreinerei|Automobil|Architekt|Kaffee|Futter|Dossier/.test(JSON.stringify(EX.map(e => [e.name, e.sit, e.ask, e.vars]))));
  const want = [[4, 6, 2100], [4, 8, 840], [300, 400, 5000], [80, 20, 120000], [225, 375, 2775], [2, 4, 14]], sig = [];
  EX.forEach((e, k) => { sb.__e = e;
    const r = run('(() => { const L = __e.list.map(s => Lp.parseIneq(s)); if (L.some(x => !x)) return null; const o = Lp.optimum(L, __e.nn, Lp.parseObj(__e.obj), __e.mode), pg = Lp.polygon ? Lp.polygon(L, __e.nn) : null; return { best: o.best ? o.best.map(b => [Lp.q ? Number(Lp.q(b.x)) : b.x, Number(Lp.q ? Lp.q(b.y) : b.y)]) : null, value: o.value, kind: o.kind, verts: o.verts ? o.verts.map(v => [v.x, v.y, v.z]) : (o.corners || []).map(v => [v.x, v.y, v.z]), keys: Object.keys(o) }; })()');
    T(e.name + ': Ungleichungen und Zielfunktion lesbar', !!r);
    if (!r) return;
    if (k < 6) { const w = want[k];
      T(e.name + ': Optimum (' + w[0] + ' | ' + w[1] + ') mit Z = ' + w[2] + ' (' + JSON.stringify(r.best) + ', ' + r.value + ')', r.best && r.best.length === 1 && Math.abs(r.best[0][0] - w[0]) < 1e-9 && Math.abs(r.best[0][1] - w[1]) < 1e-9 && Math.abs(r.value - w[2]) < 1e-6);
      // unabhängig nachgerechnet: Ecken als Schnittpunkte aller Paare von Grenzgeraden (mit den Achsen), zulässige behalten
      const G = e.list.map(s => run('Lp.parseIneq(' + JSON.stringify(s) + ')')).map(I => [I.a, I.b, I.c, I.rel]).concat([[1, 0, 0, '>='], [0, 1, 0, '>=']]);
      const okP = (x, y) => G.every(g => (g[3][0] === '<' ? g[0] * x + g[1] * y <= g[2] + 1e-7 : g[0] * x + g[1] * y >= g[2] - 1e-7)), V = [];
      for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const d = G[i][0] * G[j][1] - G[j][0] * G[i][1]; if (Math.abs(d) < 1e-12) continue; const x = (G[i][2] * G[j][1] - G[j][2] * G[i][1]) / d, y = (G[i][0] * G[j][2] - G[j][0] * G[i][2]) / d; if (okP(x, y) && !V.some(v => Math.abs(v[0] - x) < 1e-7 && Math.abs(v[1] - y) < 1e-7)) V.push([x, y]); }
      const O = run('Lp.parseObj(' + JSON.stringify(e.obj) + ')'), z = v => (O.p !== undefined ? O.p * v[0] + O.q * v[1] : O.a * v[0] + O.b * v[1]), zs = V.map(z), ext = e.mode === 'max' ? Math.max(...zs) : Math.min(...zs);
      T(e.name + ': Ecken ganzzahlig (' + JSON.stringify(V) + ')', V.length >= 3 && V.every(v => Math.abs(v[0] - Math.round(v[0])) < 1e-7 && Math.abs(v[1] - Math.round(v[1])) < 1e-7));
      T(e.name + ': Optimum in genau einer Ecke, von Hand nachgerechnet ' + ext, Math.abs(ext - w[2]) < 1e-6 && zs.filter(v => Math.abs(v - ext) < 1e-6).length === 1);
      T(e.name + ': jede Bedingung bildet eine Kante des Polygons', G.slice(0, e.list.length).every(g => V.filter(v => Math.abs(g[0] * v[0] + g[1] * v[1] - g[2]) < 1e-6).length >= 2));
      const sx = Math.max(...V.map(v => v[0])), sy = Math.max(...V.map(v => v[1])); sig.push(V.length + ':' + V.map(v => (v[0] / sx).toFixed(2) + '/' + (v[1] / sy).toFixed(2)).sort().join(' '));
      // alle Zahlen der Ungleichungen und der Zielfunktion stehen im Aufgabentext
      const nums = (e.list.join(' ') + ' ' + e.obj).match(/\d+(\.\d+)?/g).filter(n => n !== '1'), txt = e.sit.replace(/(\d) (\d{3})/g, '$1$2');
      T(e.name + ': Zahlen stehen im Text (' + nums.filter(n => txt.indexOf(n) < 0).join(',') + ')', nums.every(n => txt.indexOf(n) >= 0));
      T(e.name + ': Text, Frage, Variablen vorhanden', e.sit.length > 80 && /\?$/.test(e.ask) && /\$x\$/.test(e.vars) && /\$y\$/.test(e.vars));
    }
    if (k === 6) T('Kante: mehrere beste Lösungen (' + (r.best ? r.best.length : 0) + '), Wert 2400', r.best && r.best.length >= 2 && Math.abs(r.value - 2400) < 1e-6);
  });
  T('sechs verschiedene Planungspolygone', new Set(sig).size === 6);
}
T('keine Abstürze', crashes === 0);
T('keine NaN-Koordinaten', nans === 0);
console.log(ok + ' ok, ' + bad + ' fehlgeschlagen');
process.exit(bad ? 1 : 0);
