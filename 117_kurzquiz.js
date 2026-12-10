// 117_kurzquiz.js — Kurzquiz zu den Kapiteln der Dossiers: Standortbestimmung ohne Note (5 Fragen, etwa 5 Minuten)
//
// Wozu: Die Lernenden sehen nach einem Kapitel selbst, was sitzt und was sie noch üben können. Jede falsche Antwort steht für einen
// bestimmten, typischen Denkfehler; die Auswertung benennt ihn, zeigt die Musterlösung und nennt die passende Übung im Dossier.
//
// Aufbau: Ein Kurzquiz hat fünf Fragen zu fünf Stichworten des Kapitels (ks), in der Regel in dieser Folge: Begriff, Verfahren,
// Darstellungswechsel, typischer Irrtum, Anwenden (die Namen dieser Typen werden nicht gezeigt). Zu jedem Stichwort gibt es zwei
// gleichwertige Fassungen (A und B). Ein Durchgang zeigt eine Fassung; «Neuer Versuch» zeigt die andere, sodass derselbe Stoff mit
// neuen Zahlen geprüft wird. Ausgewertet wird erst am Schluss. «Weiss ich nicht» ist eine gültige Antwort.
//
// Dossiers: KQ_DOS, Schlüssel = Kennung des Dossiers; env = Thema (Kachel), in dem das Kurzquiz erscheint. Ein Thema kann mehrere
// Dossiers tragen; dann steht vor der Kapitelwahl die Wahl des Dossiers.
// Daten: kq_<dossier>.js, wird beim Öffnen nachgeladen: (window.KQ_DATA = window.KQ_DATA || {}).<dossier> = { <kapitel>: { goal, view, ks, us, qs } }
// Neues Dossier: Eintrag in KQ_DOS und Datei kq_<dossier>.js (Muster kq_quad.js; Prüfung mit tests/test_kq.js).
// Zugang: Knopf «Kurzquiz» in der Leiste oben (im Thema) und Einträge in der Kachel auf der Startseite (kqCards).
// Das Kurzquiz benutzt das Fenster des Quiz (116_quiz.js: QZ, quizEl, quizLayout, quizPeek) und gehört nicht zum Dokument
// (kein Rückgängig, kein Speichern). Das letzte Ergebnis je Kapitel wird nur auf dem eigenen Gerät gemerkt.
const KQ_DOS = {
  fkt: { env: 'intro', title: 'Funktionsbegriff', caps: [['wf', 'Was ist eine Funktion?'], ['wt', 'Funktionswerte, Wertetabelle und Graph'], ['dw', 'Definitionsmenge und Wertemenge (nur KG)'],
    ['ar', 'Ablesen und Rechnen: Punktprobe und Nullstellen'], ['sp', 'Schnittpunkte von Graphen']] },
  lin: { env: 'lin', title: 'Lineare Funktionen', caps: [['lg', 'Lineare Funktionen und Geraden'], ['sa', 'Steigung und Achsenabschnitt'], ['gb', 'Geradengleichung bestimmen'], ['sg', 'Schnittpunkte von Geraden'],
    ['av', 'Angebotsvergleiche'], ['ke', 'Kosten, Erlös, Gewinn und weitere Anwendungen'], ['ps', 'Parallele und senkrechte Geraden, Mittelpunkt, Abstand (nur KG)']] },
  quad: { env: 'quad', title: 'Quadratische Funktionen', caps: [['np', 'Die Normalparabel'], ['sp', 'Verschieben: die Scheitelpunktsform'], ['ss', 'Standardform und Scheitelpunktsform'],
    ['ns', 'Nullstellen und Nullstellenform'], ['sg', 'Schnittpunkte von Parabel und Gerade'], ['sa', 'Sachaufgaben: Brücken, Wurfparabeln, Gewinn'], ['pd', 'Parabel durch drei Punkte (nur KG)'], ['ex', 'Extremwertprobleme (nur KG)']] },
  men: { env: 'set', title: 'Mengenlehre', caps: [['ms', 'Mengen und Teilmengen'], ['mo', 'Mengenoperationen'], ['zm', 'Zahlenmengen'], ['iv', 'Intervalle'], ['bw', 'Beweise (nur KG)']] },
  ari: { env: 'alg', title: 'Arithmetik', caps: [['ro', 'Reihenfolge der Operationen'], ['nz', 'Rechnen mit negativen Zahlen'], ['tg', 'Teiler, ggT und kgV'], ['br', 'Bruchrechnen (Repetition)'], ['db', 'Doppelbrüche und Anwendungen']] },
  ter: { env: 'alg', title: 'Terme', caps: [['tw', 'Terme und Termwerte'], ['au', 'Terme aufstellen'], ['ff', 'Terme zu Figurenfolgen'], ['tb', 'Mit Termen begründen (nur KG)'], ['ua', 'Ungleichungen und Aussagen']] },
  tu: { env: 'alg', title: 'Termumformungen', caps: [['zm', 'Zusammenfassen und Monome'], ['ka', 'Klammern auflösen'], ['ps', 'Produkte von Summen'], ['bf', 'Binomische Formeln'], ['fa', 'Faktorisieren: Ausklammern und binomische Formeln'], ['fz', 'Faktorisieren: Zweiklammeransatz']] },
  gl: { env: 'alg', title: 'Gleichungen', caps: [['lg', 'Lineare Gleichungen'], ['pg', 'Produktgleichungen'], ['bg', 'Gleichungen mit Bruchtermen'], ['qw', 'Quadratwurzeln und reinquadratische Gleichungen'], ['qg', 'Quadratische Gleichungen']] },
  bt: { env: 'alg', title: 'Bruchterme', caps: [['ku', 'Kürzen'], ['as', 'Addieren und Subtrahieren'], ['md', 'Multiplizieren und Dividieren'], ['bg', 'Bruchgleichungen']] },
  ta: { env: 'alg', title: 'Textaufgaben', caps: [['ta', 'Textaufgaben']] },
  glp: { env: 'alg', title: 'Gleichungen mit Parametern (nur KG)', caps: [['gp', 'Gleichungen mit Parametern']] },
  lgs: { env: 'alg', title: 'Lineare Gleichungssysteme', caps: [['wg', 'Was ist ein Gleichungssystem?'], ['ge', 'Gleichsetzen und Einsetzen'], ['ad', 'Additionsverfahren'], ['sv', 'Spezialfälle und Verfahrenswahl'], ['ta', 'Textaufgaben'], ['du', 'Drei Unbekannte']] },
  pot: { env: 'alg', title: 'Potenzen', caps: [['pg', 'Potenzen und Potenzgesetze'], ['ne', 'Null und negative Exponenten'], ['ws', 'Zehnerpotenzen und wissenschaftliche Schreibweise']] },
  fin: { env: 'fin', title: 'Finanzmathematik', caps: [['mz', 'Marchzins'], ['kf', 'Kontoführung und Gleichungen mit Marchzins'], ['zw', 'Der Zeitwert des Geldes'], ['mzz', 'Mehrere Zahlungen'], ['sz', 'Das Summenzeichen'], ['sp', 'Sparpläne'], ['kr', 'Kredite und Renten'], ['kz', 'Konformer Zins und effektiver Jahreszins']] },
  ex: { env: 'exp', title: 'Exponentialfunktion', caps: [['pf', 'Prozentrechnung mit dem Faktor (nur HMS)'], ['ew', 'Exponentielles Wachstum'], ['ea', 'Exponentielle Abnahme'], ['vh', 'Faktor, Verdoppelungs- und Halbwertszeit'], ['zz', 'Zinseszins'], ['gr', 'Der Graph der Exponentialfunktion']] },
  log: { env: 'exp', title: 'Logarithmus', caps: [['de', 'Der Logarithmus'], ['gs', 'Logarithmusgesetze'], ['eb', 'Eulersche Zahl und Basiswechsel (nur KG)'], ['eg', 'Exponentialgleichungen'], ['lgl', 'Logarithmusgleichungen (nur HMS)'], ['lf', 'Die Logarithmusfunktion (nur KG)']] },
  pfn: { env: 'pow', title: 'Potenzfunktionen', caps: [['wu', 'Wurzeln'], ['rx', 'Potenzen mit rationalen Exponenten'], ['gp', 'Gleichungen mit Potenzen'], ['pf', 'Potenzfunktionen'], ['hy', 'Hyperbeln'], ['uw', 'Umkehrfunktionen und Wurzelfunktionen (nur HMS)']] },
  ukf: { env: 'inv', title: 'Umkehrfunktionen (nur KG)', caps: [['vk', 'Verknüpfungen'], ['uf', 'Die Umkehrfunktion'], ['ge', 'Graph und Einschränkung']] },
  kom: { env: 'komb', title: 'Kombinatorik', caps: [['pr', 'Die Produktregel'], ['fp', 'Fakultät und Permutation'], ['va', 'Variationen'], ['ko', 'Kombinationen'], ['go', 'Anordnungen mit gleichen Objekten']] },
  lop: { env: 'lo', title: 'Lineare Optimierung', caps: [['lu', 'Lineare Ungleichungen'], ['uz', 'Ungleichungen mit zwei Variablen'], ['pp', 'Ungleichungssysteme und Planungspolygon'], ['zo', 'Zielfunktion und Optimum'], ['ta', 'Lineare Optimierung: Textaufgaben']] },
  qo: { env: 'quad', title: 'Quadratische Optimierung (nur HMS)', caps: [['gk', 'Grösster und kleinster Wert'], ['ge', 'Geometrische Extremwertaufgaben'], ['pe', 'Preis, Nachfrage und Erlös'], ['kg', 'Kosten und Gewinn']] },
  ae: { env: 'sim', title: 'Ähnlichkeit (nur KG)', caps: [['ad', 'Ähnliche Dreiecke'], ['rh', 'Ähnliche Dreiecke im rechtwinkligen Dreieck'], ['pa', 'Ähnliche Dreiecke bei Parallelen'], ['ss', 'Anwendung: Strahlensätze']] },
  vek: { env: 'vec2', title: 'Vektoren (nur KG)', caps: [['wv', 'Was ist ein Vektor?'], ['rv', 'Rechnen mit Vektoren'], ['ba', 'Betrag, Abstand und Mittelpunkt'], ['vr', 'Vektoren im Raum']] },
  da: { env: 'prob', title: 'Datenanalyse (nur HMS)', caps: [['gh', 'Grundbegriffe und Häufigkeiten'], ['dg', 'Diagramme'], ['lm', 'Lagemasse'], ['sm', 'Streumasse'], ['qb', 'Quartile und Boxplot'], ['bv', 'Bivariate Daten']] },
  wr: { env: 'stat', title: 'Wahrscheinlichkeitsrechnung (nur KG)', caps: [['ze', 'Zufallsexperimente und Ereignisse'], ['rh', 'Relative Häufigkeit'], ['lr', 'Laplace-Wahrscheinlichkeit und Rechenregeln'], ['ms', 'Mehrstufige Zufallsexperimente'], ['me', '«Mindestens einmal»'], ['zo', 'Ziehen ohne Zurücklegen: Baum oder Kombinatorik?']] },
  bi: { env: 'prob', title: 'Binomialverteilung (nur KG)', caps: [['bk', 'Bernoulli-Ketten'], ['fb', 'Die Formel von Bernoulli'], ['bv', 'Die Binomialverteilung'], ['ku', 'Kumulierte Wahrscheinlichkeiten'], ['an', 'Anwendungen']] },
  gw: { env: 'diff', title: 'Grenzwerte von Funktionen (nur KG)', caps: [['un', 'Grenzwerte für x gegen unendlich'], ['st', 'Grenzwerte an einer Stelle'], ['kj', 'Unbestimmte Ausdrücke und die Konjugierte']] },
  d1: { env: 'diff', title: 'Differentialrechnung 1: Ableitung (nur KG)', caps: [['ma', 'Momentane Änderungsrate – die Ableitung an einer Stelle'], ['ga', 'Die Ableitungsfunktion – graphisches Ableiten']] },
  d2: { env: 'diff', title: 'Differentialrechnung 2: Ableitungsregeln (nur KG)', caps: [['pf', 'Potenz-, Faktor- und Summenregel'], ['pr', 'Produktregel'], ['qr', 'Quotientenregel'], ['kr', 'Kettenregel']] },
  d3: { env: 'diff', title: 'Differentialrechnung 3: Anwendungen (nur KG)', caps: [['me', 'Monotonie und Extrema'], ['kw', 'Krümmung und Wendepunkte'], ['kd', 'Kurvendiskussion'], ['ew', 'Extremwertprobleme'], ['pb', 'Bestimmen von Polynomfunktionen']] },
  fr: { env: 'seq', title: 'Folgen und Reihen (nur KG)', caps: [['fo', 'Folgen'], ['ar', 'Arithmetische Folgen'], ['ge', 'Geometrische Folgen'], ['rr', 'Reihen und arithmetische Reihen'], ['gr', 'Geometrische Reihen'], ['gu', 'Grenzwerte und unendliche geometrische Reihen'], ['vi', 'Vollständige Induktion']] },
  vg1: { env: '3d', title: 'Vektorgeometrie I (nur KG)', caps: [['vr', 'Vektoren im Raum'], ['sp', 'Das Skalarprodukt'], ['zw', 'Die Zwischenwinkelformel'], ['op', 'Orthogonale Projektion'], ['vp', 'Das Vektorprodukt'], ['fv', 'Flächen und Volumen']] },
  vg2: { env: '3d', title: 'Vektorgeometrie II (nur KG)', caps: [['gr', 'Geraden im Raum'], ['lg', 'Lage zweier Geraden'], ['ep', 'Ebenen in Parameterform'], ['nk', 'Normalenvektor und Koordinatenform'], ['ge', 'Gerade und Ebene'], ['ab', 'Abstände'], ['sg', 'Spiegelungen']] },
  bw: { env: 'prob', title: 'Bedingte Wahrscheinlichkeit (nur KG)', caps: [['vt', 'Die Vierfeldertafel'], ['bp', 'Bedingte Wahrscheinlichkeit'], ['ub', 'Der umgekehrte Baum'], ['ua', 'Unabhängigkeit']] },
  zg: { env: 'prob', title: 'Zufallsgrössen (nur KG)', caps: [['zv', 'Zufallsgrössen und Verteilungen'], ['ew', 'Der Erwartungswert'], ['fs', 'Faire Spiele'], ['vs', 'Varianz und Standardabweichung']] },
  nv: { env: 'prob', title: 'Normalverteilung (nur KG)', caps: [['sz', 'Stetige Zufallsgrössen'], ['nv', 'Die Normalverteilung'], ['wb', 'Wahrscheinlichkeiten berechnen'], ['si', 'Streubereiche und 95-%-Intervalle'], ['bn', 'Binomialverteilung und Normalverteilung']] },
  ht: { env: 'prob', title: 'Hypothesentests (nur KG)', caps: [['it', 'Die Idee des Hypothesentests'], ['rl', 'Rechts- und linksseitige Tests'], ['zs', 'Zweiseitige Tests'], ['fa', 'Fehler 1. und 2. Art']] },
  i1: { env: 'int', title: 'Integralrechnung I (nur KG)', caps: [['tw', 'Vom Tempo zum Weg'], ['rs', 'Riemannsche Summen'], ['bi', 'Das bestimmte Integral'], ['hs', 'Integralfunktion und Hauptsatz'], ['st', 'Stammfunktionen und unbestimmtes Integral'], ['fb', 'Flächen berechnen']] },
  i2: { env: 'int', title: 'Integralrechnung II (nur KG)', caps: [['fz', 'Flächen zwischen zwei Graphen'], ['rk', 'Rotationskörper'], ['pi', 'Partielle Integration'], ['su', 'Substitution']] },
  k2: { env: 'diff', title: 'Kurvendiskussion II (nur KG)', caps: [['pd', 'Polynomdivision'], ['gr', 'Gebrochenrationale Funktionen'], ['as', 'Asymptoten'], ['kd', 'Kurvendiskussion gebrochenrationaler Funktionen'], ['el', 'Exponential- und Logarithmusfunktionen'], ['wu', 'Wurzelfunktionen'], ['ew', 'Extremwertprobleme']] },
  kg: { env: '3d', title: 'Vektorgeometrie: Kugel (nur KG)', caps: [['kg', 'Kugelgleichung'], ['ge', 'Kugel und Gerade'], ['ee', 'Kugel und Ebene']] }
};
const KQ_N = 5, KQ_LS = 'j10_kq', KQ_COL = ['#2f6fd0', '#d63c5a', '#2f9e5c', '#c77700'];
const KQ = { dos: null, cap: null, C: null, ver: 0, hist: {} };

if (typeof document !== 'undefined') (function () {
  const st = document.createElement('style');
  st.textContent = `
#kq-btn{font-weight:700;color:var(--accent);border-color:var(--accent);background:var(--accent-soft);padding-left:12px;padding-right:12px}
#kq-btn:hover{filter:brightness(0.97)}
#j10quiz .kq-lead{margin:0 0 10px}
#j10quiz .kq-dos{font-size:13px;color:var(--text-muted);margin:0 0 10px}
#j10quiz .kq-dos b{color:var(--text)}
#j10quiz .kq-caps{display:grid;gap:8px}
#j10quiz .kq-cap{display:flex;align-items:center;gap:10px;text-align:left;width:100%;min-height:46px;padding:9px 12px;border-radius:10px;font-size:15px;line-height:1.35;white-space:normal}
#j10quiz .kq-cap span:first-child{flex:1;font-weight:600}
#j10quiz .kq-cap small{font-size:12.5px;color:var(--text-muted);white-space:nowrap}
#j10quiz .kq-goal{margin:0 0 12px;padding:10px 12px;border-radius:10px;background:var(--accent-soft)}
#j10quiz .kq-how{margin:0 0 4px 18px;padding:0;display:grid;gap:6px}
#j10quiz .kq-skip{margin-top:10px;min-height:38px;padding:6px 14px;border-radius:10px;font-size:14px;color:var(--text-muted)}
#j10quiz .kq-skip.sel{border-color:var(--accent);background:var(--accent-soft);color:var(--text)}
#j10quiz .kq-wt{overflow-x:auto;margin:2px 0 14px}
#j10quiz .kq-wt table{border-collapse:collapse;margin:0 auto;font-size:15px}
#j10quiz .kq-wt td,#j10quiz .kq-wt th{border:1px solid var(--border-input);padding:5px 12px;text-align:center;font-weight:400}
#j10quiz .kq-wt th{background:var(--bg-app);font-weight:600}
#j10quiz .kq-pic{display:block;max-width:100%;height:auto;margin:4px auto 14px;color:var(--text)}
#j10quiz .kq-pic text{font:11px system-ui,-apple-system,sans-serif;fill:currentColor}
#j10quiz .kq-pic .kq-g{stroke:currentColor;stroke-opacity:.14;stroke-width:1}
#j10quiz .kq-pic .kq-ax{stroke:currentColor;stroke-width:1.3;fill:currentColor}
#j10quiz .kq-pic .kq-lab{font-weight:700;font-size:13px}
#j10quiz .kq-tab{display:grid;gap:6px;margin:12px 0 16px}
#j10quiz .kq-tr{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;font-size:13.5px;padding:6px 10px;border-radius:9px;background:var(--bg-app)}
#j10quiz .kq-st{font-weight:700;white-space:nowrap}
#j10quiz .kq-st.ok{color:#2f9e5c}
#j10quiz .kq-st.no{color:#c2410c}
body.dark #j10quiz .kq-st.no{color:#fb923c}
#j10quiz .kq-fb{margin:8px 0;padding:9px 12px;border-radius:10px;border-left:4px solid #c2410c;background:var(--bg-app);font-size:14.5px}
#j10quiz .kq-sol{margin:8px 0 4px;font-size:14.5px}
#j10quiz .kq-sol ol{margin:4px 0 0 20px;padding:0;display:grid;gap:3px}
#j10quiz .kq-next{margin:8px 0 0;font-size:13.5px;color:var(--text-muted)}
#j10quiz .kq-next b{color:var(--text)}
#j10quiz .kq-end{margin-top:14px;padding:12px;border-radius:10px;background:var(--accent-soft);display:flex;flex-wrap:wrap;gap:10px;align-items:center}
#j10quiz .kq-end span{flex:1;min-width:200px}
#j10quiz .kq-end button{min-height:36px;padding:6px 12px;border-radius:9px;font-size:14px}
#j10quiz .kq-hist{font-size:13px;color:var(--text-muted);display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0 0}
#topics .tp-kq-h{font-size:10.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--text-muted);padding:7px 8px 2px;margin-top:4px;border-top:1px solid var(--border)}
.tp-more small.tp-kq-n{color:var(--accent);background:var(--accent-soft);font-weight:700}
@media (max-width:640px){#j10quiz .qz-foot{flex-wrap:wrap}}
@media (max-width:700px){#kq-btn{padding-left:8px;padding-right:8px}body.kq-has #env-btn .env-btn-t{max-width:16vw}}
`;
  document.head.appendChild(st);
})();


function kqList(env) { return Object.keys(KQ_DOS).filter(d => KQ_DOS[d].env === env); }
function kqHas(env) { return kqList(env).length > 0; }
function kqKey() { return KQ.dos + '.' + KQ.cap; }
function kqSaved() { try { return JSON.parse(localStorage.getItem(KQ_LS) || '{}') || {}; } catch (e) { return {}; } }
function kqSave(key, r, n) { try { const o = kqSaved(); o[key] = [r, n]; localStorage.setItem(KQ_LS, JSON.stringify(o)); } catch (e) { /* ohne Speicher: nichts merken */ } }

// Knopf «Kurzquiz» in der Leiste oben, neben «Quiz»; sichtbar, wenn es zum Thema ein Dossier mit Kurzquiz gibt (Aufruf aus quizBtnSync)
function kqBtnSync() {
  const g = document.getElementById('env-group'); if (!g) return;
  let b = document.getElementById('kq-btn');
  if (!b) {
    b = document.createElement('button'); b.id = 'kq-btn'; b.type = 'button'; b.textContent = 'Kurzquiz';
    b.title = 'Kurzquiz zu den Kapiteln im Dossier: fünf Fragen, Auswertung mit Musterlösungen';
    b.addEventListener('click', () => kqOpen(typeof ENV !== 'undefined' ? ENV.cur : null)); g.appendChild(b);
  }
  const qb = document.getElementById('quiz-btn'); if (qb && qb.parentNode === g && qb.previousSibling !== b) g.insertBefore(b, qb);   // gleich vor «Quiz» (dahinter hängen sich «Spiel» und «Interdisziplinarität» ein)
  const on = kqHas(typeof ENV !== 'undefined' ? ENV.cur : null); b.style.display = on ? '' : 'none';
  if (document.body) document.body.classList.toggle('kq-has', on);   // schmale Fenster: Themenname kürzer, damit «Kurzquiz» und «Quiz» Platz haben
}

function kqLoad(dos, done) {
  if (window.KQ_DATA && window.KQ_DATA[dos]) { done(true); return; }
  const s = document.createElement('script'); s.src = 'kq_' + dos + '.js';
  s.onload = () => done(!!(window.KQ_DATA && window.KQ_DATA[dos])); s.onerror = () => done(false);
  document.head.appendChild(s);
}
// Kurzquiz öffnen: ohne Angabe die Wahl des Dossiers (bei nur einem Dossier gleich dessen Kapitel), mit Dossier die Kapitelwahl, mit Kapitel dessen Startseite
function kqOpen(env, dos, cap) {
  const list = kqList(env); if (!list.length) return;
  if (!dos && list.length === 1) dos = list[0];
  const show = () => { quizEl(); QZ.peek = false; QZ.el.style.display = 'flex'; quizRender(); };
  Object.assign(QZ, { kq: true, env, view: null, title: '', src: [], qs: [], i: 0, phase: 'dos', tex: false });
  KQ.dos = null; KQ.cap = null; KQ.C = null;
  if (dos && KQ_DOS[dos] && KQ_DOS[dos].env === env) kqLoad(dos, ok => { if (ok) { KQ.dos = dos; QZ.phase = 'pick'; if (cap && window.KQ_DATA[dos][cap]) kqPick(cap, true); } show(); });
  else show();
}
function kqDos(dos) { kqLoad(dos, ok => { if (!ok) return; KQ.dos = dos; KQ.cap = null; KQ.C = null; QZ.phase = 'pick'; QZ.tex = false; quizRender(); }); }
function kqDosList() { KQ.dos = null; KQ.cap = null; KQ.C = null; QZ.phase = 'dos'; QZ.tex = false; quizRender(); }
function kqPick(cap, quiet) { KQ.cap = cap; KQ.C = window.KQ_DATA[KQ.dos][cap]; QZ.phase = 'start'; QZ.tex = false; if (!quiet) quizRender(); }
function kqCaps() { KQ.cap = null; KQ.C = null; QZ.phase = 'pick'; QZ.tex = false; quizRender(); }
// Fünf Fragen einer Fassung (0 = A, 1 = B): je Stichwort eine; die Antworten werden gemischt (mit ord: nach dem Text geordnet)
function kqDeal(C, ver) {
  return C.ks.map((nm, t) => {
    const src = C.qs[2 * t + ver]; let opts = src.a.map((txt, k) => ({ t: txt, ok: k === 0, f: k ? src.f[k - 1] : '' }));
    opts = src.ord ? opts.sort((p, q) => (p.t < q.t ? -1 : p.t > q.t ? 1 : 0)) : quizShuffle(opts);
    return { ty: t, q: src.q, opts, pick: -1, src };
  });
}
// Start: beim ersten Mal entscheidet der Zufall über die Fassung (Banknachbarn haben so oft verschiedene), danach wird gewechselt
function kqStart(ver) {
  const h = KQ.hist[kqKey()] || [];
  KQ.ver = ver === 0 || ver === 1 ? ver : h.length ? 1 - h[h.length - 1].ver : (Math.random() < 0.5 ? 0 : 1);
  QZ.qs = kqDeal(KQ.C, KQ.ver); QZ.i = 0; QZ.phase = 'run'; QZ.tex = false; quizRender();
}
function kqRight(q) { return q.pick >= 0 && q.opts[q.pick].ok; }
function kqFinish() {
  const ok = QZ.qs.map(kqRight), key = kqKey();
  (KQ.hist[key] = KQ.hist[key] || []).push({ ver: KQ.ver, ok });
  kqSave(key, ok.filter(Boolean).length, ok.length);
  QZ.phase = 'done'; quizRender();
}
// passende Ansicht des Themas zeigen; das Kurzquiz tritt zurück («Zurück zum Quiz» holt es wieder)
function kqShow() {
  if (typeof topicGo === 'function') topicGo(QZ.env, (KQ.C && KQ.C.view) || undefined);
  setTimeout(() => quizPeek(true), 80);
}

// ── Bild zu einer Frage ──
// pic = { x: [x0, x1], y: [y0, y1], kx, ky (Einheiten je Kästchen, Vorgabe 1), ax: false (ohne Achsen und Gitter),
//   c:   Kurven [{ p: Koeffizienten (höchste Potenz zuerst) oder fn: x => …, d: [von, bis], n: Beschriftung, dash }],
//   seg: Strecken [[x1, y1, x2, y2, 'd' (gestrichelt) | 'a' (Pfeil), Farbe 0–3]],   fill: Flächen [[[x, y], …], Farbe],
//   ell: Ellipsen [[mx, my, rx, ry, Farbe]],   pts: Punkte [[x, y, Name, 'o' (hohl)]],   txt: Texte [[x, y, Text, 'm' | 's' | 'e']] }
function kqVal(p, x) { return p.reduce((s, c) => s * x + c, 0); }
function kqF(c) { return c.fn ? c.fn : x => kqVal(c.p, x); }
// Stelle für die Beschriftung einer Kurve: der äusserste Punkt rechts, der noch gut im Bild liegt
function kqLabPos(c, pic) {
  const f = typeof c === 'function' ? c : Array.isArray(c) ? x => kqVal(c, x) : kqF(c), d = (c && c.d) || pic.x, kx = pic.kx || 1, ky = pic.ky || 1;
  const [x0, x1] = [Math.max(pic.x[0], d[0]), Math.min(pic.x[1], d[1])], [y0, y1] = pic.y;
  for (let x = x1 - 0.35 * kx; x > x0; x -= 0.05 * kx) { const y = f(x); if (y <= y1 - 0.45 * ky && y >= y0 + 0.45 * ky) return [x, y]; }
  return [x1 - 0.5 * kx, y1 - 0.5 * ky];
}
function kqNum(v) { const s = String(+(+v).toFixed(3)); return s.charAt(0) === '-' ? '−' + s.slice(1) : s; }
// Beschriftete Stellen einer Achse: jedes Kästchen, bei mehr als 10 Kästchen jedes zweite; ohne die Null
function kqTicks(a, b, k) { k = k || 1; const n = Math.round((b - a) / k), st = n > 10 ? 2 : 1, o = []; for (let i = Math.ceil(a / (k * st) - 1e-9); i * k * st <= b + 1e-9; i++) if (i !== 0) o.push(+(i * k * st).toFixed(6)); return o; }
function kqGeo(pic) {
  const [x0, x1] = pic.x, [y0, y1] = pic.y, kx = pic.kx || 1, ky = pic.ky || 1, nx = (x1 - x0) / kx, ny = (y1 - y0) / ky;
  const u = pic.u || Math.max(14, Math.min(28, Math.floor(336 / nx))), m = 22, ox = Math.max(x0, Math.min(x1, 0)), oy = Math.max(y0, Math.min(y1, 0));
  // linker Rand: breiter, wenn die y-Achse am linken Bildrand steht und lange Zahlen trägt
  const ml = pic.ax !== false && ox === x0 ? Math.max(m, 10 + 6.4 * Math.max(...kqTicks(y0, y1, ky).map(v => kqNum(v).length), 1)) : m;
  return { x0, x1, y0, y1, kx, ky, nx, ny, u, m, W: Math.round(nx * u + ml + m), H: Math.round(ny * u + 2 * m), X: x => +(ml + (x - x0) / kx * u).toFixed(1), Y: y => +(m + (y1 - y) / ky * u).toFixed(1), ox, oy };
}
let kqPicNr = 0;
function kqPlot(pic) {
  const G = kqGeo(pic), { x0, x1, y0, y1, kx, ky, u, W, H, X, Y, ox, oy } = G, o = [], id = 'kqc' + (++kqPicNr), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  o.push('<svg class="kq-pic" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img">');
  o.push('<defs><clipPath id="' + id + '"><rect x="' + X(x0) + '" y="' + Y(y1) + '" width="' + (X(x1) - X(x0)) + '" height="' + (Y(y0) - Y(y1)) + '"/></clipPath></defs>');
  (pic.fill || []).forEach(([pts, col]) => o.push('<polygon points="' + pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' ') + '" fill="' + KQ_COL[(col || 0) % 4] + '" fill-opacity=".2"/>'));
  if (pic.ax !== false) {
    for (let i = 0; i <= Math.round(G.nx); i++) { const x = x0 + i * kx; o.push('<line class="kq-g" x1="' + X(x) + '" y1="' + Y(y0) + '" x2="' + X(x) + '" y2="' + Y(y1) + '"/>'); }
    for (let j = 0; j <= Math.round(G.ny); j++) { const y = y0 + j * ky; o.push('<line class="kq-g" x1="' + X(x0) + '" y1="' + Y(y) + '" x2="' + X(x1) + '" y2="' + Y(y) + '"/>'); }
    const ax = X(x1) + 12, ay = Y(y1) - 12;
    o.push('<line class="kq-ax" x1="' + X(x0) + '" y1="' + Y(oy) + '" x2="' + ax + '" y2="' + Y(oy) + '"/><path class="kq-ax" d="M' + (ax + 5) + ' ' + Y(oy) + 'l-7 -3.5v7z"/>');
    o.push('<line class="kq-ax" x1="' + X(ox) + '" y1="' + Y(y0) + '" x2="' + X(ox) + '" y2="' + ay + '"/><path class="kq-ax" d="M' + X(ox) + ' ' + (ay - 5) + 'l-3.5 7h7z"/>');
    o.push('<text x="' + (ax + 4) + '" y="' + (Y(oy) - 7) + '" text-anchor="end" font-style="italic">' + esc(pic.lx || 'x') + '</text><text x="' + (X(ox) + 7) + '" y="' + (ay + 2) + '" font-style="italic">' + esc(pic.ly || 'y') + '</text>');
    kqTicks(x0, x1, kx).forEach(i => o.push('<text x="' + X(i) + '" y="' + (Y(oy) + 13) + '" text-anchor="middle">' + kqNum(i) + '</text>'));
    kqTicks(y0, y1, ky).forEach(j => o.push('<text x="' + (X(ox) - 5) + '" y="' + (Y(j) + 4) + '" text-anchor="end">' + kqNum(j) + '</text>'));
  }
  (pic.ell || []).forEach(([mx, my, rx, ry, col]) => o.push('<ellipse cx="' + X(mx) + '" cy="' + Y(my) + '" rx="' + (rx / kx * u).toFixed(1) + '" ry="' + (ry / ky * u).toFixed(1) + '" fill="' + KQ_COL[(col || 0) % 4] + '" fill-opacity=".1" stroke="' + KQ_COL[(col || 0) % 4] + '" stroke-width="2"/>'));
  (pic.c || []).forEach((c, k) => {
    const col = KQ_COL[(c.col === undefined ? k : c.col) % 4], f = kqF(c), d = c.d || [x0, x1], n = 160; let path = '', pen = false;
    for (let i = 0; i <= n; i++) { const x = d[0] + (d[1] - d[0]) * i / n, y0c = f(x); if (!Number.isFinite(y0c)) { pen = false; continue; } const y = Math.max(y0 - 3 * ky, Math.min(y1 + 3 * ky, y0c)); path += (pen ? 'L' : 'M') + X(x) + ' ' + Y(y); pen = true; }
    o.push('<path d="' + path + '" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linejoin="round"' + (c.dash ? ' stroke-dasharray="6 4"' : '') + ' clip-path="url(#' + id + ')"/>');
    if (c.n) { const [lx, ly] = c.at || kqLabPos(c, pic); o.push('<text class="kq-lab" x="' + (X(lx) + 7) + '" y="' + (Y(ly) + 4) + '" style="fill:' + col + '">' + esc(c.n) + '</text>'); }
  });
  (pic.seg || []).forEach(([a, b, c, d, st, col]) => {
    const cs = col === undefined ? 'currentColor' : KQ_COL[col % 4];
    o.push('<line x1="' + X(a) + '" y1="' + Y(b) + '" x2="' + X(c) + '" y2="' + Y(d) + '" stroke="' + cs + '" stroke-width="' + (st === 'd' ? 1.3 : 2) + '"' + (st === 'd' ? ' stroke-dasharray="5 4"' : '') + '/>');
    if (st === 'a') { const dx = X(c) - X(a), dy = Y(d) - Y(b), L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = X(c), py = Y(d); o.push('<path d="M' + px + ' ' + py + 'L' + (px - 9 * ux + 4 * uy).toFixed(1) + ' ' + (py - 9 * uy - 4 * ux).toFixed(1) + 'L' + (px - 9 * ux - 4 * uy).toFixed(1) + ' ' + (py - 9 * uy + 4 * ux).toFixed(1) + 'z" fill="' + cs + '"/>'); }
  });
  (pic.pts || []).forEach(([px, py, nm, st]) => { o.push('<circle cx="' + X(px) + '" cy="' + Y(py) + '" r="3.6" ' + (st === 'o' ? 'fill="var(--bg-canvas,#fff)" stroke="currentColor" stroke-width="1.8"' : 'fill="currentColor"') + '/>'); if (nm) o.push('<text class="kq-lab" x="' + (X(px) + 7) + '" y="' + (Y(py) + (py < oy ? 15 : -6)) + '" font-style="italic">' + esc(nm) + '</text>'); });
  (pic.txt || []).forEach(([tx, ty, s, an]) => o.push('<text class="kq-lab" x="' + X(tx) + '" y="' + (Y(ty) + 4) + '" text-anchor="' + (an === 's' ? 'start' : an === 'e' ? 'end' : 'middle') + '">' + esc(s) + '</text>'));
  o.push('</svg>');
  return o.join('');
}
// dasselbe Bild als TikZ (für das Arbeitsblatt)
function kqPlotTex(pic) {
  const G = kqGeo(pic), { x0, x1, y0, y1, kx, ky, ox, oy } = G, col = ['blue', 'red', 'teal', 'orange'], L = [], num = v => String(+(+v).toFixed(3));
  const lab = s => (/^[A-Za-z](['′]|_?\d)?$|^-?[\d.]+$/.test(s) ? '$' + String(s).replace('′', "'") + '$' : String(s).replace(/−/g, '$-$').replace(/([%&#_])/g, '\\$1'));
  const term = p => p.map((c, i) => '(' + num(c) + ')' + '*\\x'.repeat(p.length - 1 - i)).join('+'), P = (x, y) => '(' + num(x) + ',' + num(y) + ')';
  L.push('\\begin{center}\\begin{tikzpicture}[x=' + num(0.5 / kx) + 'cm, y=' + num(0.5 / ky) + 'cm]');
  (pic.fill || []).forEach(([pts, c]) => L.push('\\fill[' + col[(c || 0) % 4] + '!18] ' + pts.map(([x, y]) => P(x, y)).join(' -- ') + ' -- cycle;'));
  if (pic.ax !== false) {
    L.push('\\draw[gray!40, very thin, xstep=' + num(kx) + ', ystep=' + num(ky) + '] ' + P(x0, y0) + ' grid ' + P(x1, y1) + ';');
    L.push('\\draw[->] ' + P(x0, oy) + ' -- ' + P(x1 + 0.5 * kx, oy) + ' node[right] {' + lab(pic.lx || 'x') + '};', '\\draw[->] ' + P(ox, y0) + ' -- ' + P(ox, y1 + 0.5 * ky) + ' node[above] {' + lab(pic.ly || 'y') + '};');
    const tx = kqTicks(x0, x1, kx), ty = kqTicks(y0, y1, ky);
    if (tx.length) L.push('\\foreach \\i in {' + tx.join(',') + '} \\node[below, font=\\scriptsize] at (\\i,' + num(oy) + ') {$\\i$};');
    if (ty.length) L.push('\\foreach \\j in {' + ty.join(',') + '} \\node[left, font=\\scriptsize] at (' + num(ox) + ',\\j) {$\\j$};');
  }
  (pic.ell || []).forEach(([mx, my, rx, ry, c]) => L.push('\\draw[' + col[(c || 0) % 4] + ', thick, fill=' + col[(c || 0) % 4] + '!8, fill opacity=0.6] ' + P(mx, my) + ' ellipse [x radius=' + num(rx) + ', y radius=' + num(ry) + '];'));
  L.push('\\begin{scope}\\clip ' + P(x0, y0) + ' rectangle ' + P(x1, y1) + ';');
  (pic.c || []).forEach((c, k) => {
    const cl = col[(c.col === undefined ? k : c.col) % 4], d = c.d || [x0, x1], st = cl + ', very thick' + (c.dash ? ', dashed' : '');
    if (c.p) L.push('\\draw[' + st + ', domain=' + num(d[0]) + ':' + num(d[1]) + ', samples=80, smooth] plot (\\x, {' + term(c.p) + '});');
    else { const f = kqF(c), pts = []; for (let i = 0; i <= 60; i++) { const x = d[0] + (d[1] - d[0]) * i / 60, y = f(x); if (Number.isFinite(y) && y > y0 - 2 * ky && y < y1 + 2 * ky) pts.push(P(x, y)); } L.push('\\draw[' + st + '] plot[smooth] coordinates {' + pts.join(' ') + '};'); }
  });
  L.push('\\end{scope}');
  (pic.c || []).forEach((c, k) => { if (c.n) { const [lx, ly] = c.at || kqLabPos(c, pic); L.push('\\node[' + col[(c.col === undefined ? k : c.col) % 4] + ', fill=white, inner sep=1pt, font=\\small, right] at ' + P(lx, ly) + ' {' + lab(c.n) + '};'); } });
  (pic.seg || []).forEach(([a, b, c, d, st, cl]) => L.push('\\draw[' + (cl === undefined ? '' : col[cl % 4] + ', ') + (st === 'd' ? 'dashed' : st === 'a' ? 'thick, -stealth' : 'thick') + '] ' + P(a, b) + ' -- ' + P(c, d) + ';'));
  (pic.pts || []).forEach(([px, py, nm, st]) => L.push((st === 'o' ? '\\draw[fill=white] ' : '\\fill ') + P(px, py) + ' circle (3pt)' + (nm ? ' node[' + (py < oy ? 'below' : 'above') + ' right] {' + lab(nm) + '}' : '') + ';'));
  (pic.txt || []).forEach(([tx, ty, s, an]) => L.push('\\node[font=\\small' + (an === 's' ? ', right' : an === 'e' ? ', left' : '') + '] at ' + P(tx, ty) + ' {' + lab(s) + '};'));
  L.push('\\end{tikzpicture}\\end{center}');
  return L.join('\n');
}

function kqRender() {
  const E = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const B = (txt, fn, cls) => { const b = E('button', cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const N = (tag, cls, txt) => { const e = E(tag, cls, txt); e.setAttribute('translate', 'no'); return e; };   // Inhalt auf Deutsch (wird nicht übersetzt)
  const M = (tag, cls, src) => {
    const e = N(tag, cls);
    e.innerHTML = String(src).split(/(\$[^$]+\$[.,;:?!)]+)/).map(part => { const m = /^(\$[^$]+\$)([.,;:?!)]+)$/.exec(part); return m ? '<span class="qz-nb">' + ST.inline(m[1]) + ST.inline(m[2]) + '</span>' : ST.inline(part); }).join('');
    return e;
  };
  // Beigaben zur Frage: Wertetabelle (tab: Zeilen, erste Zelle = Kopf der Zeile) und Bild (pic)
  const PIC = q => {
    if (!q.src.pic && !q.src.tab) return null; const d = N('div');
    if (q.src.tab) { const w = E('div', 'kq-wt'), t = E('table'); q.src.tab.forEach(row => { const tr = E('tr'); row.forEach((c, i) => tr.append(M(i ? 'td' : 'th', null, String(c)))); t.append(tr); }); w.append(t); d.append(w); }
    if (q.src.pic) { const g = E('div'); g.innerHTML = kqPlot(q.src.pic); d.append(g); }
    return d;
  };
  const list = kqList(QZ.env), def = KQ.dos ? KQ_DOS[KQ.dos] : null, C = KQ.C, capT = C ? (def.caps.find(c => c[0] === KQ.cap) || [0, ''])[1] : '';
  const box = E('div', 'qz-box'), head = E('div', 'qz-head'), body = E('div', 'qz-body'), foot = E('div', 'qz-foot');
  const ttl = E('div', 'qz-title'); ttl.append(E('span', null, 'Kurzquiz')); if (C) ttl.append(': ', N('span', null, capT));
  const x = B('✕', quizClose); x.title = 'Kurzquiz schliessen'; head.append(ttl, x);
  box.append(head, body, foot);
  const dos = () => { const d = E('div', 'kq-dos'); d.append(E('span', null, 'Dossier'), ' ', N('b', null, '«' + def.title + '»')); return d; };
  const hist = C ? (KQ.hist[kqKey()] || []) : [], n = KQ_N, german = () => { if (typeof currentLang !== 'undefined' && currentLang !== 'de') body.append(E('div', 'qz-note', 'Die Fragen gibt es nur auf Deutsch.')); };

  if (QZ.tex) {                                   // LaTeX-Fassung (Arbeitsblatt: beide Fassungen mit Lösungen und Rückmeldungen)
    const ta = E('textarea'); ta.readOnly = true; ta.setAttribute('translate', 'no'); ta.value = kqLatex(); const msg = E('span', 'qz-note');
    body.append(ta);
    foot.append(B('Kopieren', () => texCopy({ ta, msg }, () => {})), msg, E('span', 'qz-sp'), B('Zurück', () => { QZ.tex = false; quizRender(); }));
  } else if (QZ.phase === 'dos') {                // Wahl des Dossiers (Themen mit mehreren Dossiers)
    const caps = E('div', 'kq-caps');
    body.append(E('div', 'kq-lead', 'Zu jedem Kapitel des Dossiers gibt es ein Kurzquiz: fünf Fragen, etwa fünf Minuten, ohne Note.'), E('div', 'kq-dos', 'Wähle zuerst das Dossier.'));
    list.forEach(d => { const b = B('', () => kqDos(d), 'kq-cap'); b.append(N('span', null, KQ_DOS[d].title), E('span', 'tp-view-go', '›')); caps.append(b); });
    body.append(caps); german();
    foot.append(E('span', 'qz-sp'), B('Schliessen', quizClose));
  } else if (QZ.phase === 'pick') {               // Kapitelwahl
    const saved = kqSaved(), caps = E('div', 'kq-caps');
    body.append(E('div', 'kq-lead', 'Zu jedem Kapitel des Dossiers gibt es ein Kurzquiz: fünf Fragen, etwa fünf Minuten, ohne Note.'), dos());
    def.caps.forEach(([id, t]) => {
      const b = B('', () => kqPick(id), 'kq-cap'), r = saved[KQ.dos + '.' + id]; b.append(N('span', null, t));
      if (r) b.append(E('small', null, 'zuletzt ' + r[0] + ' von ' + r[1]));
      b.append(E('span', 'tp-view-go', '›')); caps.append(b);
    });
    body.append(caps); german();
    if (list.length > 1) foot.append(B('‹ Dossiers', kqDosList));
    foot.append(E('span', 'qz-sp'), B('Schliessen', quizClose));
  } else if (QZ.phase === 'start') {
    body.append(dos());
    const goal = E('div', 'kq-goal'); goal.append(E('b', null, 'Lernziel:'), ' ', M('span', null, C.goal)); body.append(goal);
    const how = E('ul', 'kq-how');
    ['Fünf Fragen, etwa fünf Minuten, ohne Note.',
      'Rechne auf Papier, bevor du antwortest. Wenn du etwas nicht weisst, wähle «Weiss ich nicht»: Raten verfälscht deine Auswertung.',
      'Am Schluss siehst du, was sitzt und was du noch üben kannst, mit einer Musterlösung zu jeder Frage.'].forEach(t => how.append(E('li', null, t)));
    body.append(how);
    if (hist.length) { const h = hist[hist.length - 1]; body.append(E('div', 'qz-note', 'Letzter Versuch: ' + h.ok.filter(Boolean).length + ' von ' + n + ' richtig. Der neue Versuch bringt andere Fragen zum selben Stoff.')); }
    german();
    foot.append(B('‹ Kapitel', kqCaps), B('LaTeX', () => { QZ.tex = true; quizRender(); }), E('span', 'qz-sp'), B(hist.length ? 'Neuer Versuch' : 'Kurzquiz starten', () => kqStart(), 'qz-go'));
  } else if (QZ.phase === 'run') {
    const q = QZ.qs[QZ.i], last = QZ.i === n - 1;
    const bar = E('div', 'qz-bar'), fill = E('i'); fill.style.width = Math.round(100 * (QZ.i + (q.pick !== -1 ? 1 : 0)) / n) + '%'; bar.append(fill);
    const meta = E('div', 'qz-meta'); meta.append(E('span', null, 'Frage ' + (QZ.i + 1) + ' von ' + n));
    const as = E('div', 'qz-as');
    q.opts.forEach((o, k) => {
      const b = B('', () => { q.pick = k; quizRender(); }, 'qz-a' + (k === q.pick ? ' sel' : ''));
      b.append(N('span', 'qz-k', 'ABCD'[k]), M('span', null, o.t)); as.append(b);
    });
    body.append(bar, meta, M('div', 'qz-q', q.q)); { const p = PIC(q); if (p) body.append(p); }
    body.append(as, B('Weiss ich nicht', () => { q.pick = -2; quizRender(); }, 'kq-skip' + (q.pick === -2 ? ' sel' : '')));
    if (QZ.i > 0) foot.append(B('‹ Zurück', () => { QZ.i--; quizRender(); }));
    foot.append(E('span', 'qz-sp'));
    const go = B(last ? 'Auswerten' : 'Weiter ›', () => { if (last) kqFinish(); else { QZ.i++; quizRender(); } }, 'qz-go');
    go.disabled = q.pick === -1; foot.append(go);
  } else {                                        // Auswertung
    const ok = QZ.qs.map(kqRight), r = ok.filter(Boolean).length, prev = hist.length > 1 ? hist[hist.length - 2].ok : null;
    body.append(E('div', 'qz-score', r + ' von ' + n + ' richtig'));
    body.append(E('div', null, r === n ? 'Alle Fragen richtig: Dieses Kapitel sitzt. Als Nächstes passen die Aufgaben mit Stern im Dossier.'
      : r >= 3 ? 'Das meiste sitzt. Lies bei den übrigen Fragen, was vermutlich passiert ist, und mach danach den neuen Versuch.'
        : 'Hier lohnt sich ein zweiter Anlauf. Lies die Musterlösungen, löse die genannten Übungen im Dossier und mach danach den neuen Versuch.'));
    if (hist.length > 1) { const hl = E('div', 'kq-hist'); hist.forEach((h, k) => hl.append(E('span', null, 'Versuch ' + (k + 1) + ': ' + h.ok.filter(Boolean).length + ' von ' + n))); body.append(hl); }
    const tab = E('div', 'kq-tab');
    QZ.qs.forEach((q, k) => {
      const row = E('div', 'kq-tr'), st = ok[k] ? (prev && !prev[k] ? 'jetzt richtig' : 'sitzt') : 'noch üben';
      row.append(M('span', null, C.ks[q.ty]), E('span', 'kq-st ' + (ok[k] ? 'ok' : 'no'), (ok[k] ? '✓ ' : '○ ') + st)); tab.append(row);
    });
    body.append(tab);
    QZ.qs.forEach((q, k) => {
      const rev = E('div', 'qz-rev'), meta = E('div', 'qz-meta'), right = q.opts.find(o => o.ok);
      meta.append(E('span', null, 'Frage ' + (k + 1)), E('b', 'kq-st ' + (ok[k] ? 'ok' : 'no'), ok[k] ? 'richtig beantwortet' : q.pick === -2 ? 'nicht beantwortet' : 'falsch beantwortet'));
      rev.append(meta, M('div', 'qz-q', q.q)); { const p = PIC(q); if (p) rev.append(p); }
      const line = (lab, o) => { const d = E('div', 'qz-l'); d.append(E('b', null, lab), ' ', M('span', null, o.t)); return d; };
      if (!ok[k] && q.pick >= 0) {
        rev.append(line('Deine Antwort:', q.opts[q.pick]));
        const fb = E('div', 'kq-fb'); fb.append(E('b', null, 'Was vermutlich passiert ist:'), ' ', M('span', null, q.opts[q.pick].f)); rev.append(fb);
      }
      rev.append(line('Richtig ist:', right));
      const sol = E('div', 'kq-sol'), ol = N('ol'); q.src.s.forEach(s => ol.append(M('li', null, s))); sol.append(E('b', null, 'Musterlösung:'), ol); rev.append(sol);
      if (!ok[k]) { const nx = E('div', 'kq-next'); nx.append(E('b', null, 'Weiter üben im Dossier:'), ' ', M('span', null, 'Kapitel «' + capT + '», ' + C.us[q.ty] + '.')); rev.append(nx); }
      body.append(rev);
    });
    if (KQ.C.view !== null) {   // view: null = zu diesem Kapitel gibt es im Thema keine passende Ansicht
      const end = E('div', 'kq-end');
      end.append(E('span', null, r === n ? 'Du kannst das Gelernte am Bild ausprobieren.' : 'Probiere am Bild aus, was du in den Musterlösungen gelesen hast, und komm dann zurück.'), B('Passende Ansicht öffnen', kqShow));
      body.append(end);
    }
    foot.append(B('LaTeX', () => { QZ.tex = true; quizRender(); }), E('span', 'qz-sp'), B('‹ Kapitel', kqCaps), B('Neuer Versuch', () => kqStart(), 'qz-go'));
  }
  QZ.el.replaceChildren(box); quizLayout();
  body.scrollTop = 0;
}

// Arbeitsblatt zum Kapitel als LaTeX: Fassung A und B, danach die Lösungen mit Musterlösung und den Rückmeldungen zu den falschen Antworten
function kqLatex() {
  const tx = s => Dif.texInline(s), C = KQ.C, def = KQ_DOS[KQ.dos], capT = (def.caps.find(c => c[0] === KQ.cap) || [0, ''])[1], L = [], S = [];
  L.push('% Kurzquiz «' + capT + '» zum Dossier «' + def.title + '» aus J\\sqrt{10} — benötigt \\usepackage{amsmath,amssymb,tikz}');
  L.push('\\section*{Kurzquiz: ' + tx(capT) + '}', '\\noindent\\textbf{Lernziel:} ' + tx(C.goal) + '\\par');
  [0, 1].forEach(ver => {
    L.push('\\subsection*{Fassung ' + 'AB'[ver] + '}', '\\begin{enumerate}\\sloppy'); S.push('\\paragraph{Fassung ' + 'AB'[ver] + '}', '\\begin{enumerate}');
    C.ks.forEach((nm, t) => {
      const q = C.qs[2 * t + ver]; let o = q.a.map((a, k) => ({ a, k }));
      if (q.ord) o.sort((p, r) => (p.a < r.a ? -1 : p.a > r.a ? 1 : 0)); else { const pos = (t * 3 + ver * 2 + 1) % o.length, c = o.shift(); o.splice(pos, 0, c); }
      const tab = q.tab ? '\n\\begin{center}\\begin{tabular}{|c|' + 'c|'.repeat(q.tab[0].length - 1) + '}\\hline\n' + q.tab.map(row => row.map(c => tx(String(c))).join(' & ') + '\\\\\\hline').join('\n') + '\n\\end{tabular}\\end{center}\n' : '';
      L.push('\\item ' + tx(q.q) + tab + (q.pic ? '\n' + kqPlotTex(q.pic) + '\n' : tab ? '' : '\\\\'), o.map((e, k) => '(' + 'abcd'[k] + ')~' + tx(e.a)).join(o.some(e => e.a.length > 34) ? '\\\\ ' : ' \\quad '));
      S.push('\\item \\textbf{(' + 'abcd'[o.findIndex(e => e.k === 0)] + ')} ' + q.s.map(tx).join(' ') + '\\\\ \\emph{Typische Fehler:} ' + o.map((e, k) => e.k ? '(' + 'abcd'[k] + ')~' + tx(q.f[e.k - 1]) : '').filter(Boolean).join(' '));
    });
    L.push('\\end{enumerate}'); S.push('\\end{enumerate}');
  });
  L.push('\\subsection*{Lösungen und Rückmeldungen}');
  return Dif.texGuil(L.concat(S).join('\n'));
}

// Kacheln der Startseite: Kurzquiz in der Liste der Unterthemen ergänzen (Aufruf aus topicsOpen und beim Laden).
// Bis 12 Kapitel stehen die Kapitel selbst da (bei mehreren Dossiers mit dem Namen des Dossiers als Zwischentitel), sonst die Dossiers.
function kqCards() {
  document.querySelectorAll('#tp-groups .tp-card').forEach(card => {
    const env = card.getAttribute('data-env'), ds = kqList(env), list = card.querySelector('.tp-views'), more = card.querySelector('.tp-more');
    if (!ds.length || !list || !more || card.querySelector('.tp-kq')) return;
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
    const head = (dosT) => { const h = el('div', 'tp-kq-h'); h.append(el('span', null, dosT ? 'Kurzquiz' : 'Kurzquiz zum Dossier')); if (dosT) { const s = el('span', null, ': ' + dosT); s.setAttribute('translate', 'no'); h.append(s); } list.appendChild(h); };
    const entry = (t, dos, cap) => {
      const b = el('button', 'tp-view tp-kq'), s = el('span', null, t), go = el('span', 'tp-view-go', '›'); b.type = 'button'; s.setAttribute('translate', 'no');
      b.setAttribute('data-kq', dos); if (cap) b.setAttribute('data-kqc', cap); b.setAttribute('data-kw', 'kurzquiz test standortbestimmung dossier ' + KQ_DOS[dos].title.toLowerCase());
      b.append(s, go); b.addEventListener('click', () => { if (typeof topicGo === 'function') topicGo(env); kqOpen(env, dos, cap); }); list.appendChild(b);
    };
    const total = ds.reduce((s, d) => s + KQ_DOS[d].caps.length, 0);
    if (total <= 12) ds.forEach(d => { head(ds.length > 1 ? KQ_DOS[d].title : ''); KQ_DOS[d].caps.forEach(([id, t]) => entry(t, d, id)); });
    else { head(''); ds.forEach(d => entry(KQ_DOS[d].title, d)); }
    more.insertBefore(el('small', 'tp-kq-n', 'Kurzquiz'), more.querySelector('.tp-caret'));
  });
}
if (typeof document !== 'undefined') (function () { try { kqCards(); kqBtnSync(); } catch (e) { /* Startseite noch nicht aufgebaut */ } })();
if (typeof module !== 'undefined' && module.exports) module.exports = { KQ_DOS, kqDeal, kqPlot, kqPlotTex, kqLabPos, kqVal };
