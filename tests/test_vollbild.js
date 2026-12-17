// Test Vollbild (133_vollbild.js, Einhängepunkt stFsPic in 41_stat_draw.js) ohne Browser:
// Im Vollbild des Bildes bekommt die Rechenweg-Karte keinen Platz (stCardW = 0, Karte gilt als «neben dem Bild»), sonst bleibt alles wie bisher.
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const sb = { console, Math, JSON, BigInt, document: { getElementById: () => null, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {}, addEventListener() {} }), body: {} }, navigator: {}, setTimeout, clearTimeout };
vm.createContext(sb);   // ohne window: die Oberfläche von 133_vollbild.js richtet sich nicht ein
['40_stat.js', '41_stat_draw.js', '133_vollbild.js', '134_loesungskarte.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sb, { filename: f }));
const run = c => vm.runInContext(c, sb);
let ok = 0, bad = 0;
const T = (n, c) => { if (c) ok++; else { bad++; console.log('FAIL', n); } };

T('Anfang: kein Vollbild', run('J10FS.mode') === null && run('stFsPic()') === false);
const W = [320, 390, 600, 700, 759, 760, 1000, 1400, 1920, 2560];
const before = W.map(w => [run(`stCardW(${w}, 0.36)`), run(`stCardSide(${w})`)]);
T('ohne Vollbild: Kartenbreite zwischen 270 und 480', before.every(b => b[0] >= 270 && b[0] <= 480));
T('ohne Vollbild: ab 760 px steht die Karte neben dem Bild, schmal darunter', before[5][1] === true && before[0][1] === false && before[1][1] === false);
run("J10FS.mode = 'pic'");
T('Bild im Vollbild: stFsPic', run('stFsPic()') === true);
T('Bild im Vollbild: Karte braucht keinen Platz (jede Breite)', W.every(w => run(`stCardW(${w}, 0.36)`) === 0 && run(`stCardW(${w})`) === 0));
T('Bild im Vollbild: kein Blatt unter dem Bild (jede Breite)', W.every(w => run(`stCardSide(${w})`) === true));
for (const m of ['card', 'tip', null]) { run('J10FS.mode = ' + JSON.stringify(m));
  T('Modus ' + m + ': Karte wie ohne Vollbild', W.every((w, i) => run(`stCardW(${w}, 0.36)`) === before[i][0] && run(`stCardSide(${w})`) === before[i][1])); }
// Schriftstufen
T('Stufen aufsteigend, erste 1', run('J10FS.STEPS[0]') === 1 && run('J10FS.STEPS.every((v, i, a) => i === 0 || v > a[i - 1])'));
T('Vorgabe: schmal 1×, breit 1.5×', run('J10FS.STEPS[fsLevel(390)]') === 1 && run('J10FS.STEPS[fsLevel(1400)]') === 1.5);
run('J10FS.lvl = 4'); T('gewählte Stufe gilt bei jeder Breite', run('fsLevel(390)') === 4 && run('fsLevel(1400)') === 4); run('J10FS.lvl = -1');
T('unsinnige Stufen werden begrenzt', run("fsClampLevel(-3)") === 0 && run("fsClampLevel(99)") === run('J10FS.STEPS.length - 1') && run("fsClampLevel('abc')") === 0 && run("fsClampLevel('2')") === 2 && run('fsClampLevel(NaN)') === 0);
// Lösungsweg-Karte im Werkzeug (134_loesungskarte.js): gleiche Lage wie die Rechenweg-Karte der anderen Themen
run('J10FS.mode = null');
T('Karte breit: rechts, Breite wie stCardW, kein Blatt', [760, 1000, 1104, 1400, 1920].every(w => { const r = run(`solveCardPlace(${w}, 700)`); return r.dock === run(`stCardW(${w}, 0.36)`) && r.dh === 0 && r.dock >= 270 && r.dock <= 480; }));
T('Karte schmal: Blatt mit halber Höhe', [320, 390, 600].every(w => { const r = run(`solveCardPlace(${w}, 700)`); return r.dock === 0 && r.dh === 350; }));
T('nur im Werkzeug', run('SOLVECARD.env.join()') === 'func' && run('SOLVECARD.dock') === false);
// tr169: Anfrage der Lösungskarte (Zustand) und Wahl des Punktes nach einer Änderung
{ const C = o => JSON.stringify(run('solveReqClean(' + JSON.stringify(o) + ')'));
  T('gültige Anfragen bleiben', C({ t: 'pt', fi: 0, kind: 'zero', n: 1 }) === '{"t":"pt","fi":0,"kind":"zero","n":1}' && C({ t: 'pts', fi: 2 }) === '{"t":"pts","fi":2}' && C({ t: 'lim', fi: 0 }) === '{"t":"lim","fi":0}' && C({ t: 'inv', fi: 1 }) === '{"t":"inv","fi":1}' && C({ t: 'panel', kind: 'pvertex' }) === '{"t":"panel","kind":"pvertex"}' && C({ t: 'lo' }) === '{"t":"lo"}');
  T('fremde Felder werden entfernt', C({ t: 'pt', fi: 0, kind: 'max', n: 0, x: 3, böse: '<script>' }) === '{"t":"pt","fi":0,"kind":"max","n":0}');
  T('Unsinn → null', [null, 5, 'x', {}, { t: 'pt' }, { t: 'pt', fi: -1, kind: 'zero', n: 0 }, { t: 'pt', fi: 0, kind: 'böse', n: 0 }, { t: 'pt', fi: 0, kind: 'zero', n: -2 }, { t: 'pt', fi: 0.5, kind: 'zero', n: 0 }, { t: 'pt', fi: 'x', kind: 'zero', n: 0 }, { t: 'lim' }, { t: 'panel', kind: 'x' }, { t: 'msg' }, { t: 'anders', fi: 0 }, { t: 'pt', fi: 9999, kind: 'zero', n: 0 }].every(o => C(o) === 'null'));
  sb.__L = [{ fi: 0, kind: 'zero', x: 3 }, { fi: 0, kind: 'zero', x: -3 }, { fi: 0, kind: 'max', x: 0 }, { fi: 1, kind: 'zero', x: 1 }, { fi: 0, kind: 'zero', x: 0 }];
  const P = (req, x) => { sb.__r = req; sb.__x = x; const r = run('solvePick(__L, __r, __x)'); return r ? r.pt.x + '/' + r.n : null; };
  T('ohne letzte Stelle: der n-te von links', P({ fi: 0, kind: 'zero', n: 0 }) === '-3/0' && P({ fi: 0, kind: 'zero', n: 2 }) === '3/2' && P({ fi: 0, kind: 'zero', n: 9 }) === '3/2');
  T('mit letzter Stelle: der nächste Punkt', P({ fi: 0, kind: 'zero', n: 0 }, 2.6) === '3/2' && P({ fi: 0, kind: 'zero', n: 2 }, -0.4) === '0/1');
  T('andere Funktion oder Art zählt nicht; nichts da → null', P({ fi: 1, kind: 'zero', n: 0 }) === '1/0' && P({ fi: 0, kind: 'min', n: 0 }) === null && P({ fi: 3, kind: 'zero', n: 0 }) === null);
}
console.log(`test_vollbild: ${ok} ok, ${bad} FAIL`); process.exit(bad ? 1 : 0);
