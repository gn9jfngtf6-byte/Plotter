// ═══════════════════════════════════════════════════════════════════
// 34_alg_ui.js — Algebra: Panel, Zeichnung, Speichern, LaTeX (TikZ)
//
// Rechenkern und Beschreibung der Bilder: 33_alg_core.js (AlgCore).
// Hier: Zustand ALG, Panel (#alg-panel), Zeichnen auf dem Canvas, Anbindung an
// Rückgängig/Speichern (algCapture/algApply), Export (JPEG, TikZ).
// Die Umgebung selbst (Umschalten) steht in 32_env.js (Eintrag «alg»).
// ═══════════════════════════════════════════════════════════════════

const ALG_MODES = [['expand', 'Ausmultiplizieren'], ['bbin1', 'Beweis der ersten binomischen Formel'], ['bbin2', 'Beweis der zweiten binomischen Formel'], ['bbin3', 'Beweis der dritten binomischen Formel'], ['factor', 'Faktorisieren'], ['complete', 'Quadratische Ergänzung'], ['bqe', 'Beweis der quadratischen Ergänzung'], ['blf', 'Beweis der Lösungsformel'], ['binom', 'Binomischer Lehrsatz'], ['pow', 'Potenzen und Wurzeln'], ['log', 'Logarithmen'], ['frac', 'Bruchterme'], ['eq', 'Gleichungen'], ['sys', 'Gleichungssysteme']];
const ALG_MORE_MODES = ['pow', 'root', 'log', 'frac', 'eq', 'sys'];   // Darstellungen aus 35_alg_more.js
const ALG_HINTS = {
  expand: 'Produkte mit Klammern eingeben, z. B. (x+3)(x-2), (2a-b)^2 oder 3x(x+4).',
  factor: 'Summen eingeben, z. B. x^2+5x+6, 4a^2-9b^2 oder 6x^2+9x.',
  complete: 'Quadratische Terme eingeben, z. B. x^2+6x+5 oder 2x^2-8x+3.',
  binom: 'Gib eine Potenz mit einer Summe aus zwei oder drei Gliedern ein, z. B. (a + b)^5, (2x − 3)^6 oder (a + b + c)^3.',
  pow: 'Potenzen mit ^ schreiben, z. B. (a^2·b)^3 / (a·b^2), 2^3·2^4 oder x^-2. Auch Wurzeln und gebrochene Hochzahlen: sqrt(12), root(3, x), 8^(2/3), x^(3/2).',
  eq: 'Gleichungen mit = schreiben, z. B. 3x+2 = x+8, x^2-5x+6 = 0, 1/x + 1/(x+1) = 1, √(x+2) = x oder 2^x = 20.',
  log: 'Logarithmen mit log_2(8), log(100) oder ln(x). Auch Gleichungen wie 2^x = 20 oder log_2(x+1) = 3.',
  sys: 'Eine Gleichung pro Zeile, z. B. 2x+3y=7 und x-y=1. Auch drei Gleichungen mit x, y und z sowie Brüche wie x/2+y/3=1.',
  frac: 'Bruchterme mit / schreiben, z. B. (x^2-4)/(x+2) oder 1/x + 1/(x+1). Auch reine Zahlen wie 12/18.'
};
// Überschrift über dem Bild je Ansicht ({{Wort|Ziel}}: Ziel wird im Bild hervorgehoben; die Ziele legt algDraw in ALG.hlS ab)
const ALG_HEAD = {
  expand: 'Wähle links ein Beispiel oder tippe ein Produkt ein: Das {{Rechteck|fig}} hat die Klammern als Seiten, jedes Teilprodukt ist eine Teilfläche. Darunter steht die {{Ergebniszeile|cap}}.',
  factor: 'Wähle links ein Beispiel oder tippe eine Summe ein: Ihre Glieder werden als Teilflächen zu einem {{Rechteck|fig}} gelegt, dessen Seiten die Faktoren sind. Darunter steht die {{Ergebniszeile|cap}}.',
  complete: 'Wähle links ein Beispiel oder tippe einen quadratischen Term ein: Das {{Flächenbild|fig}} zeigt, welches Quadrat fehlt, damit ein vollständiges Quadrat entsteht. Darunter steht die {{Ergebniszeile|cap}}.',
  binom_tri: 'Klicke oben auf eine {{Schicht|fig}} der Pascal-Pyramide: Das {{grosse Dreieck|lay}} zeigt die Vorzahlen von (a + b + c)ⁿ, das {{Feld n|gen}} den allgemeinen Fall. Darunter steht die {{Ergebniszeile|cap}}.',
  binom: 'Klicke im {{Zahlendreieck|fig}} auf eine Zeile: Die {{markierte Zeile|row}} liefert die Vorzahlen von (a + b)ⁿ, die {{Zeile n|gen}} zeigt sie allgemein als Binomialkoeffizienten. Darunter steht die {{Ergebniszeile|cap}}.',
  pow: 'Wähle links ein Beispiel oder tippe einen Term mit Potenzen oder Wurzeln ein: Die {{Bausteine|fig}} zeigen jede Potenz als Reihe gleicher Faktoren. Darunter steht die {{Ergebniszeile|cap}}.',
  pow_neg: 'Das {{Potenzschema|fig}} zeigt oben Potenzen und unten ihre Hochzahlen. Ein Schritt nach links teilt oben durch die Basis und zieht unten 1 ab. Überlege, welche Zahl beim Fragezeichen steht, und decke sie dann auf (Klick ins Bild oder Knopf links). Die {{Rechnung zum neuen Schritt|calc}} hat dieselbe Farbe wie der Schritt im Schema. Was bedeuten die Hochzahl 0 und negative Hochzahlen?',
  pow_rat: 'Im {{Potenzschema|fig}} wächst die Hochzahl unten in gleichen Teilschritten. Bekannt sind nur die Potenzen mit ganzer Hochzahl: Ein ganzer Schritt bedeutet «mal Basis». Jeder Teilschritt multipliziert mit demselben unbekannten Faktor x. Decke Schritt für Schritt auf (Klick ins Bild oder Knopf links). Die {{Rechnung zum neuen Schritt|calc}} hat dieselbe Farbe wie der Schritt im Schema. Was bedeutet darum eine gebrochene Hochzahl?',
  log_log: 'Das {{Potenzschema|fig}} zeigt oben die Potenzen der Basis als Zahlen und unten ihre Hochzahlen. Der Logarithmus führt von der Zahl oben zur Hochzahl unten. Decke Schritt für Schritt auf (Klick ins Bild oder Knopf links): Was geschieht unten, wenn oben multipliziert, dividiert oder potenziert wird? Die {{Rechnung zum neuen Schritt|calc}} hat dieselbe Farbe wie der Schritt im Schema.',
  log_law: 'Im {{Potenzschema|fig}} steht oben die Rechnung mit den Zahlen. Überlege, welche Rechnung unten mit den Hochzahlen dazugehört, und decke sie dann auf (Klick ins Bild oder Knopf links). Die {{Rechnung zum neuen Schritt|calc}} hat dieselbe Farbe wie der Schritt im Schema.',
  log: 'Wähle links ein Beispiel oder tippe einen Logarithmus ein: Die {{Rechenzeilen|fig}} im Bild zeigen den Weg; gesucht ist die Hochzahl, mit der die Basis die Zahl ergibt. Umrahmt ist die {{letzte Zeile|cap}} mit dem Ergebnis.',
  frac: 'Wähle links ein Beispiel oder tippe einen Bruchterm ein: Die {{Rechenzeilen|fig}} im Bild zeigen den Weg; zuerst zerlegen, dann gemeinsame Faktoren kürzen. Umrahmt ist die {{letzte Zeile|cap}} mit dem Ergebnis.',
  eq: 'Wähle links ein Beispiel oder tippe eine Gleichung ein: Die {{Zeichnung|fig}} zeigt die Umformungen; eine lineare Gleichung ist eine Waage, die im Gleichgewicht bleibt, solange auf beiden Seiten dasselbe geschieht. Darunter steht die {{Ergebniszeile|cap}}.',
  sys: 'Tippe links zwei oder drei Gleichungen ein und wähle das Verfahren: Jede {{Gleichung|leg}} mit zwei Unbekannten ist eine Gerade, der {{gemeinsame Punkt|sol}} ist die Lösung; mit drei Unbekannten sind es Ebenen. Darunter steht die {{Ergebniszeile|cap}}.'
};
const ALG_HUES = ['#378ADD', '#2fa36b', '#f08a24', '#8a5cd0', '#d9486b', '#13a5a5'];
const ALG_DEF_VALS = [2, 1.2, 1, 2.5, 1.4, 1.8];
const ALG = { text: '', mode: 'expand', vals: {}, opt: { tiles: false, style: 'area', explode: 0, method: 'add', card: true, pv: 'blocks', pb: 2, pn: 2, pk: 0 }, res: null, ui: null, cardKey: '', hlS: null, pas: null, pasHover: -1 };

function algActive() { return typeof ENV !== 'undefined' && ENV.cur === 'alg'; }
const $alg = id => document.getElementById(id);
const algEl = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };

// ── Zustand ──────────────────────────────────────────────────────────
function algCapture() {
  return JSON.parse(JSON.stringify({ text: ALG.text, mode: ALG.mode, vals: ALG.vals, opt: ALG.opt }));
}
function algApply(s) {
  ALG.anim = null;                                                       // laufende Animation beenden (Rückgängig, Laden, Zurücksetzen)
  const d = { text: '', mode: 'expand', vals: {}, opt: ALG_OPT0() };
  if (s && typeof s === 'object') {
    if (typeof s.text === 'string') d.text = s.text.slice(0, 300);
    if (s.mode === 'root') s.mode = 'pow';   // früher eigene Darstellung «Wurzeln»
    if (ALG_MODES.some(m => m[0] === s.mode)) d.mode = s.mode;
    if (s.vals && typeof s.vals === 'object') Object.keys(s.vals).forEach(k => { const v = Number(s.vals[k]); if (/^[A-Za-z]$/.test(k) && isFinite(v) && v > 0 && v <= 20) d.vals[k] = v; });
    if (s.opt && typeof s.opt === 'object') {
      d.opt.tiles = !!s.opt.tiles;
      if (s.opt.style === 'box' || s.opt.style === 'area') d.opt.style = s.opt.style;
      if (s.opt.method === 'add' || s.opt.method === 'sub' || s.opt.method === 'eq' || s.opt.method === 'gauss') d.opt.method = s.opt.method;
      const e = Number(s.opt.explode); if (isFinite(e)) d.opt.explode = Math.max(0, Math.min(1, e));
      if (s.opt.card === false) d.opt.card = false;
      if (s.opt.bk === 'bin') d.opt.bk = 'bin';
      // Potenzschema (Ansicht «Potenzen und Wurzeln»): Darstellung, Basis, Nenner des Teilschritts, aufgedeckte Schritte
      if (s.opt.pv === 'neg' || s.opt.pv === 'rat' || s.opt.pv === 'log') d.opt.pv = s.opt.pv;
      if (ALG_LAWS.indexOf(s.opt.pl) >= 0) { d.opt.pl = s.opt.pl; ['pi', 'pj'].forEach(q => { const x = Math.round(Number(s.opt[q])); if (x >= 1 && x <= 6) d.opt[q] = x; }); }   // Beispiel zu einer Logarithmusregel
      { const b = Math.round(Number(s.opt.pb)); if (b >= 2 && b <= 10) d.opt.pb = b; const n = Number(s.opt.pn); if (n === 2 || n === 3 || n === 4) d.opt.pn = n; const k = Math.round(Number(s.opt.pk)); if (k >= 0 && k <= 8) d.opt.pk = k; }
    }
  }
  ALG.text = d.text; ALG.mode = d.mode; ALG.vals = d.vals; ALG.opt = d.opt;
  if (!ALG.text.trim()) algLoadDefault(ALG.mode);                        // Anfangszustand und Zurücksetzen: erstes Beispiel der Ansicht (nie ein leeres Bild)
  algRefresh(true);
}

// ── Rechnen ──────────────────────────────────────────────────────────
function algRecompute() {
  if (ALG_MORE_MODES.indexOf(ALG.mode) >= 0 && typeof AlgMore !== 'undefined') { ALG.res = AlgMore.process(ALG.text, ALG.mode, ALG.vals, algRunOpt()); return ALG.res; }
  let res = AlgCore.process(ALG.text, ALG.mode, ALG.vals, ALG.opt);
  let added = false;
  (res.vars || []).forEach((v, i) => { if (!(v in ALG.vals)) { ALG.vals[v] = ALG_DEF_VALS[i % ALG_DEF_VALS.length]; added = true; } });
  if (added) res = AlgCore.process(ALG.text, ALG.mode, ALG.vals, ALG.opt);
  ALG.res = res;
  return res;
}
// Passt die Darstellung an, wenn die Eingabe nicht mehr dazu passt (Klammern ↔ ausmultipliziert)
function algAutoMode() {
  if (ALG_MORE_MODES.indexOf(ALG.mode) >= 0) return;
  let info; try { info = AlgCore.expandInfo(ALG.text); } catch (e) { return; }
  const hasFactors = info.factors.length >= 2 || !!info.pw;
  if ((ALG.mode === 'expand' || ALG.mode === 'binom') && !hasFactors && info.result.length > 1 && ALG.mode === 'expand') ALG.mode = 'factor';
  else if (ALG.mode === 'binom' && !hasFactors && info.result.length > 1) ALG.mode = 'factor';
  else if ((ALG.mode === 'factor' || ALG.mode === 'complete') && hasFactors) ALG.mode = 'expand';
}

// ── Ansicht und Beispiele ────────────────────────────────────────────
const ALG_POLY = ['expand', 'factor', 'complete', 'binom'];             // Ansichten, zwischen denen dieselbe Aufgabe sinnvoll bleiben kann
const ALG_OPT0 = () => ({ tiles: false, style: 'area', explode: 0, method: 'add', card: true, pv: 'blocks', pb: 2, pn: 2, pk: 0, bk: 'num' });   // bk: Vorzahlen im binomischen Lehrsatz als Zahlen oder Binomialkoeffizienten
// Potenzschema statt Bausteine? (Ansicht «Potenzen und Wurzeln», 35_alg_more.js processSchema)
// Entdeckungsansicht im Potenzschema: 'neg' | 'rat' (Potenzen und Wurzeln), 'log' (Logarithmus), sonst ''
const algSchemaKind = () => (ALG.mode === 'pow' ? (ALG.opt.pv === 'neg' || ALG.opt.pv === 'rat' ? ALG.opt.pv : '') : ALG.mode === 'log' && ALG.opt.pv === 'log' ? 'log' : '');
const algSchemaOn = () => !!algSchemaKind();
// Logarithmus-Schema mit einem Beispiel zu einer Regel (pl = 'prod' | 'quot' | 'pow'), sonst die Entdeckungsfolge
const ALG_LAWS = ['prod', 'quot', 'pow'];
const algLogLaw = () => algSchemaKind() === 'log' && ALG_LAWS.indexOf(ALG.opt.pl) >= 0;
const algRunOpt = () => (algSchemaOn() ? Object.assign({}, ALG.opt, { narrow: !!ALG.narrow }) : ALG.opt);
function algExamples(mode) { return (typeof AlgLearn !== 'undefined' && AlgLearn.EXAMPLES && AlgLearn.EXAMPLES[mode]) || []; }
// Anfangsaufgabe einer Ansicht: ihr erstes Beispiel (wie in den anderen Themen zeigt jede Ansicht sofort ein Bild)
function algDefaultText(mode) { const e = algExamples(mode)[0]; return e ? e[1] : ''; }
function algLoadDefault(mode) {
  const e = algExamples(mode)[0]; if (!e) return false;
  ALG.text = e[1]; ALG.opt = Object.assign(ALG_OPT0(), { card: ALG.opt.card !== false, method: ALG.opt.method || 'add' }, e[3] || {});
  return true;
}
// Ansicht wechseln. Die Aufgabe bleibt nur stehen, wenn sie in der neuen Ansicht ein Bild ergibt (Ausmultiplizieren ↔ Faktorisieren
// ↔ Quadratische Ergänzung ↔ Binomischer Lehrsatz); sonst erscheint das erste Beispiel der neuen Ansicht.
function algSetMode(id) {
  if (!ALG_MODES.some(m => m[0] === id)) return;
  if (id === ALG.mode) { algRefresh(false); return; }
  const was = ALG.mode; ALG.anim = null; ALG.mode = id;
  let keep = ALG_POLY.indexOf(was) >= 0 && ALG_POLY.indexOf(id) >= 0 && !!ALG.text.trim();
  if (keep) { let r = null; try { r = algRecompute(); } catch (e) { r = null; } keep = !!(r && r.ok && r.fig); }
  if (!keep && !algLoadDefault(id)) ALG.text = '';
  algRefresh(true); algCommit();
}

// ── Panel ────────────────────────────────────────────────────────────
function algBuildUI() {
  if (ALG.ui || !$alg('alg-panel')) return;
  const ui = ALG.ui = {};
  // Ansicht: Auswahlliste wie in den anderen Themen (#alg-view), darunter die Idee des Bildes (#alg-desc)
  const vs = ui.sel = $alg('alg-view');
  ALG_MODES.forEach(([id, label]) => { const o = algEl('option', null, label); o.value = id; vs.appendChild(o); });
  vs.addEventListener('change', () => algSetMode(vs.value));
  // Beispiele der Ansicht (#alg-ex); die Erklärung zum gewählten Beispiel steht darunter (#alg-ex-note)
  const xs = ui.ex = $alg('alg-ex');
  xs.addEventListener('change', () => {
    const k = xs.value; xs.value = ''; if (k === '') return;
    const e = algExamples(ALG.mode)[+k]; if (!e) return;
    if (typeof algLoadExample === 'function') algLoadExample(ALG.mode, e[1], e[3]); else { ALG.text = e[1]; algRefresh(true); algCommit(); }
  });
  // Term-Eingabe (wie bei den Folgen: math-field)
  const wrap = $alg('alg-inp-wrap');
  const inp = ui.inp = document.createElement('math-field');
  inp.className = 'func-inp-ce alg-inp';
  inp.style.cssText = 'font-size:15px;padding:4px 8px;border:1px solid var(--border-input);border-radius:6px;background:var(--bg-input);color:var(--text);flex:1;min-width:0;box-sizing:border-box;';
  inp.mathVirtualKeyboardPolicy = 'manual';
  if (inp.shadowRoot) { const f = document.createElement('style'); f.textContent = '.ML__selection{background:var(--_selection-background-color, rgba(55,138,221,0.25)) !important;}'; inp.shadowRoot.appendChild(f); }
  inp.setAttribute('placeholder', 'z. B. (3x-4y)^2');
  inp.addEventListener('focusin', () => { inp.style.borderColor = '#378ADD'; if (typeof setActiveInput === 'function') setActiveInput(inp, -1); });
  inp.addEventListener('focusout', () => { inp.style.borderColor = ''; });
  inp.addEventListener('input', () => {
    let raw;
    try { raw = ALG_MORE_MODES.indexOf(ALG.mode) >= 0 ? inp.getValue('latex') : asciiMathToRaw(inp.getValue('ascii-math')); } catch (e) { return; }
    ALG.text = raw; inp.setAttribute('data-raw', raw);
    algAutoMode(); algChanged(false, true);
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
  inp.addEventListener('change', () => algCommit());
  wrap.appendChild(inp);
  // Gleichungssysteme: je Gleichung ein eigenes Eingabefeld ((I), (II), optional (III))
  const sw = ui.sysWrap = algEl('div', 'alg-sys-wrap'); sw.style.cssText = 'display:none;flex:1;min-width:0;flex-direction:column;gap:4px;';
  ui.sysRows = []; ui.sysN = 2;
  const ROMS = ['(I)', '(II)', '(III)'], PHS = ['z. B. 2x+3y=7', 'z. B. x-y=1', 'z. B. x+y+z=6'];
  const collect = () => {
    const parts = ui.sysRows.slice(0, ui.sysN).map(f => { try { return f.getValue('latex').trim(); } catch (e) { return ''; } }).filter(x => x);
    ALG.text = parts.join('; '); sw.setAttribute('data-raw', ALG.text);
  };
  for (let i = 0; i < 3; i++) {
    const row = algEl('div', 'alg-sys-row'); row.style.cssText = 'display:flex;align-items:center;gap:6px;';
    const lb = algEl('span', 'alg-sys-lb', ROMS[i]); lb.setAttribute('translate', 'no'); lb.style.cssText = 'width:30px;flex:none;font-size:12px;color:var(--text-muted, #888);font-style:italic;';
    const f = document.createElement('math-field');
    f.className = 'func-inp-ce alg-inp'; f.style.cssText = inp.style.cssText;
    f.mathVirtualKeyboardPolicy = 'manual';
    if (f.shadowRoot) { const st = document.createElement('style'); st.textContent = '.ML__selection{background:var(--_selection-background-color, rgba(55,138,221,0.25)) !important;}'; f.shadowRoot.appendChild(st); }
    f.setAttribute('placeholder', PHS[i]);
    f.addEventListener('focusin', () => { f.style.borderColor = '#378ADD'; if (typeof setActiveInput === 'function') setActiveInput(f, -1); });
    f.addEventListener('focusout', () => { f.style.borderColor = ''; });
    f.addEventListener('input', () => { collect(); algChanged(false, true); });
    f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const nx = ui.sysRows[i + 1]; if (nx && i + 1 < ui.sysN) nx.focus(); else f.blur(); } });
    f.addEventListener('change', () => algCommit());
    row.appendChild(lb); row.appendChild(f); sw.appendChild(row);
    ui.sysRows.push(f); row.setAttribute('data-i', i);
  }
  const bar = algEl('div', 'alg-sys-bar'); bar.style.cssText = 'display:flex;gap:6px;margin-left:36px;';
  const bAdd = ui.sysAdd = algEl('button', 'alg-sys-btn', '+ 3. Gleichung'); bAdd.type = 'button';
  const bDel = ui.sysDel = algEl('button', 'alg-sys-btn', '− 3. Gleichung'); bDel.type = 'button';
  [bAdd, bDel].forEach(b => { b.style.cssText = 'font-size:11px;padding:2px 8px;border:1px solid var(--border-input);border-radius:6px;background:var(--bg-input);color:var(--text);cursor:pointer;'; bar.appendChild(b); });
  bAdd.addEventListener('click', () => { ui.sysN = 3; algRefresh(false); ui.sysRows[2].focus(); });
  bDel.addEventListener('click', () => { ui.sysN = 2; try { ui.sysRows[2].value = ''; } catch (e) {} collect(); algRefresh(false); algCommit(); });
  sw.appendChild(bar);
  wrap.appendChild(sw);
  // Optionen
  const tl = $alg('alg-tiles'); if (tl) tl.addEventListener('change', () => { ALG.opt.tiles = tl.checked; algChanged(false); algCommit(); });
  const st = $alg('alg-style'); if (st) st.addEventListener('change', () => { ALG.opt.style = st.value; algChanged(false); algCommit(); });
  const mt = $alg('alg-method'); if (mt) mt.addEventListener('change', () => { ALG.opt.method = mt.value; algChanged(false); algCommit(); });
  const ex = $alg('alg-explode'); if (ex) {
    ex.addEventListener('input', () => { ALG.opt.explode = parseFloat(ex.value) || 0; algChanged(false); });
    ex.addEventListener('change', () => algCommit());
  }
  // Potenzschema (Ansicht «Potenzen und Wurzeln»): Darstellung, Basis, Teilschritt, Aufdecken
  { const box = document.querySelector('#alg-panel .alg-opts'), first = box && box.firstChild;
    if (box) {
      const row = (id, label) => { const r = algEl('div', 'settings-row'); r.id = id; r.style.gap = '8px'; if (label) r.appendChild(algEl('label', null, label)); box.insertBefore(r, first); return r; };
      const sel = (r, opts, get, set) => { const e = algEl('select'); e.style.cssText = 'flex:1;min-width:0;'; opts.forEach(o => e.appendChild(Object.assign(algEl('option', null, o[1]), { value: String(o[0]) }))); e.addEventListener('change', () => { set(e.value); ALG.opt.pk = 0; algChanged(false); }); r.appendChild(e); r._sync = () => { e.value = String(get()); }; return e; };
      const r1 = row('alg-pv-row', 'Darstellung');
      ui.pv = sel(r1, [['blocks', 'Bausteine (Term eingeben)'], ['neg', 'Schema: negative Hochzahlen'], ['rat', 'Schema: gebrochene Hochzahlen']], () => (ALG.mode === 'pow' && algSchemaKind()) || 'blocks', v => { ALG.opt.pv = v; });
      const r0 = row('alg-lv-row', 'Darstellung');
      ui.lv = sel(r0, [['blocks', 'Rechenzeilen (Logarithmus eingeben)'], ['log', 'Schema: Logarithmus entdecken'], ['law', 'Schema: Regeln an Beispielen']], () => (ALG.mode === 'log' && algSchemaKind() ? (algLogLaw() ? 'law' : 'log') : 'blocks'),
        v => { if (v === 'law') { ALG.opt.pv = 'log'; if (ALG_LAWS.indexOf(ALG.opt.pl) < 0) ALG.opt.pl = 'prod'; } else { ALG.opt.pv = v; delete ALG.opt.pl; delete ALG.opt.pi; delete ALG.opt.pj; } });
      const r5 = row('alg-pl-row', 'Regel');
      ui.pl = sel(r5, [['prod', 'Produktregel'], ['quot', 'Quotientenregel'], ['pow', 'Potenzregel']], () => (algLogLaw() ? ALG.opt.pl : 'prod'), v => { ALG.opt.pl = v; delete ALG.opt.pi; delete ALG.opt.pj; });
      const r2 = row('alg-pb-row', 'Basis');
      ui.pb = j10Field({ num: true, width: '70px', label: 'Basis', value: String(ALG.opt.pb || 2), onChange: (tx, el) => { const x = Math.round(el.num()); if (x >= 2 && x <= 10) { ALG.opt.pb = x; ALG.opt.pk = 0; } el.setPlain(String(ALG.opt.pb || 2)); algChanged(false); } });
      r2.appendChild(ui.pb); r2.appendChild(Object.assign(algEl('span', 'act-hint', 'ganze Zahl von 2 bis 10'), { style: 'margin:0;' })); r2._sync = () => { if (document.activeElement !== ui.pb) ui.pb.setPlain(String(ALG.opt.pb || 2)); };
      const r3 = row('alg-pn-row', 'Teilschritt der Hochzahl');
      ui.pn = sel(r3, [[2, '1/2 (Quadratwurzel)'], [3, '1/3 (dritte Wurzel)'], [4, '1/4 (vierte Wurzel)']], () => ALG.opt.pn || 2, v => { ALG.opt.pn = Number(v); });
      const r6 = row('alg-bk-row', 'Vorzahlen');                              // binomischer Lehrsatz: Vorzahlen als Zahlen oder als Binomialkoeffizienten
      ui.bk = sel(r6, [['num', 'als Zahlen'], ['bin', 'als Binomialkoeffizienten']], () => (ALG.opt.bk === 'bin' ? 'bin' : 'num'), v => { ALG.opt.bk = v === 'bin' ? 'bin' : 'num'; });
      const r4 = row('alg-pk-row', ''); r4.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;';
      const mk = (txt, fn) => { const bt = algEl('button', null, txt); bt.type = 'button'; bt.style.cssText = 'flex:1 1 auto;min-width:0;white-space:normal;'; bt.addEventListener('click', fn); r4.appendChild(bt); return bt; };
      ui.pkNext = mk('Nächsten Schritt aufdecken', () => algSchemaStep(1)); ui.pkBack = mk('Alles wieder verdecken', () => algSchemaStep(0));
      [r4, r3, r2, r5, r0, r1, r6].forEach(r => box.insertBefore(r, box.firstChild));        // Reihenfolge: Darstellung, Basis, Teilschritt, Knöpfe
      ui.schemaRows = [r1, r0, r5, r2, r3, r4, r6];
    } }
  // Export
  const bj = $alg('alg-jpeg'); if (bj) bj.addEventListener('click', () => { if (typeof exportJPEG === 'function') exportJPEG(); });
  const bl = $alg('alg-latex'); if (bl) bl.addEventListener('click', algMakeLatex);
  const br = $alg('alg-latex-calc'); if (br) br.addEventListener('click', () => { const ta = $alg('alg-latex-out'); if (ta) ta.value = algCalcLatex(); });
  const bc = $alg('alg-latex-copy'); if (bc) bc.addEventListener('click', algCopyLatex);
  if (typeof algLearnBuild === 'function') algLearnBuild();
}

function algCommit() { if (typeof pushHistory === 'function') pushHistory(); }

// Nach jeder Änderung: neu rechnen, Oberfläche und Bild aktualisieren
function algChanged(rebuildInput, typing) {
  if (typing) { clearTimeout(algChanged._t); algChanged._t = setTimeout(() => { algRefresh(false); }, 120); return; }
  algRefresh(!!rebuildInput && false);
  algCommit();
}
function algRefresh(setInput) {
  algBuildUI();
  const ui = ALG.ui; if (!ui) { algRecompute(); if (typeof scheduleDraw === 'function') scheduleDraw(); return; }
  { const ds = $alg('alg-desc');                                                    // Beweis im Bild: der Gastgeber baut das Panel (132b_beweise.js)
    if (typeof PrfHost !== 'undefined' && ds && PrfHost.panel('alg', ALG.mode, { root: ds.parentElement, sel: ui.sel, desc: ds })) { ds.style.display = ''; if (typeof scheduleDraw === 'function') scheduleDraw(); return; } }
  const res = algRecompute();
  if (setInput || (document.activeElement !== ui.inp && ui.inp.getAttribute('data-raw') !== ALG.text)) {
    const more = ALG_MORE_MODES.indexOf(ALG.mode) >= 0 && typeof AlgMore !== 'undefined';
    try { ui.inp.value = ALG.text.trim() ? (more ? AlgMore.fieldLatex(ALG.text) : rawToLatex(ALG.text)) : ''; } catch (e) { ui.inp.value = ALG.text; }
    ui.inp.setAttribute('data-raw', ALG.text);
  }
  // Ansicht, Überschrift über dem Bild, Idee des Bildes, Beispiele dieser Ansicht
  if (ui.sel.value !== ALG.mode) ui.sel.value = ALG.mode;
  if (typeof envHint === 'function') envHint('alg', (algSchemaOn() ? ALG_HEAD[algLogLaw() ? 'log_law' : ALG.mode + '_' + algSchemaKind()] : ALG_HEAD[ALG.mode === 'binom' && res && res.tri ? 'binom_tri' : ALG.mode]) || '', () => ALG.hlS);
  { const ds = $alg('alg-desc'), tx = (typeof AlgLearn !== 'undefined' && AlgLearn.INTRO && AlgLearn.INTRO[ALG.mode]) || ''; if (ds && ds.textContent !== tx) ds.textContent = tx; if (ds) ds.style.display = tx ? '' : 'none'; }
  { const list = algExamples(ALG.mode);
    if (ui.exMode !== ALG.mode) { ui.exMode = ALG.mode; ui.ex.replaceChildren(Object.assign(algEl('option', null, 'Beispiel wählen …'), { value: '' })); list.forEach((e, k) => { const o = algEl('option', null, e[0]); o.value = String(k); if (/^\(/.test(e[0])) o.setAttribute('translate', 'no'); ui.ex.appendChild(o); }); ui.ex.value = ''; }
    ui.ex.style.display = list.length ? '' : 'none';
    const pvOf = e => (e[3] && e[3].pv) || 'blocks', pvNow = algSchemaKind() || 'blocks';
    const plOf = e => (e[3] && e[3].pl) || '', plNow = algLogLaw() ? ALG.opt.pl : '';   // Beispiele zu den Logarithmusregeln: Regel und Aufgabe müssen passen
    const cur = list.find(e => pvOf(e) === pvNow && plOf(e) === plNow && ((pvNow !== 'blocks' && !plNow) || e[1] === ALG.text)), nt = $alg('alg-ex-note'), tx = cur ? cur[2] || '' : '';
    if (nt) { if (nt.textContent !== tx) nt.textContent = tx; nt.style.display = tx ? '' : 'none'; } }
  { // Gleichungssysteme: eigene Zeilen statt eines Feldes
    const sys = ALG.mode === 'sys';
    ui.inp.style.display = sys ? 'none' : ''; ui.sysWrap.style.display = sys ? 'flex' : 'none';
    if (sys) {
      const parts = ALG.text.split(/\s*(?:;|\\;|\\\\|\n)\s*/).filter(x => x.trim());
      ui.sysN = setInput ? (parts.length >= 3 ? 3 : 2) : Math.max(ui.sysN, parts.length >= 3 ? 3 : 2);
      if (setInput || (!ui.sysRows.includes(document.activeElement) && ui.sysWrap.getAttribute('data-raw') !== ALG.text)) {
        ui.sysRows.forEach((f, i) => { let v = ''; try { v = parts[i] ? AlgMore.fieldLatex(parts[i]) : ''; } catch (e) { v = parts[i] || ''; } f.value = v; });
        ui.sysWrap.setAttribute('data-raw', ALG.text);
      }
      ui.sysWrap.querySelectorAll('.alg-sys-row').forEach(r => { r.style.display = +r.getAttribute('data-i') < ui.sysN ? 'flex' : 'none'; });
      ui.sysAdd.style.display = ui.sysN === 2 ? '' : 'none'; ui.sysDel.style.display = ui.sysN === 3 ? '' : 'none';
    }
  }
  algRenderVars(res);
  const hint = $alg('alg-hint');
  if (hint) { if (!hint.hasAttribute('data-orig')) hint.setAttribute('data-orig', hint.textContent); const hv = ALG_HINTS[ALG.mode] || hint.getAttribute('data-orig'); if (hint.textContent !== hv) hint.textContent = hv; }
  algRenderSteps(res);
  algRenderOptions(res);
  const er = $alg('alg-err'); if (er) er.textContent = !ALG.text.trim() ? '' : (res.error || '');
  if (typeof algLearnRefresh === 'function') algLearnRefresh();
  if (typeof scheduleDraw === 'function') scheduleDraw();
}
// Werte der Variablen: keine Schieberegler; die Seitenlängen im Bild kommen aus festen Standardwerten (ALG_DEF_VALS)
function algRenderVars() { const box = $alg('alg-vars'); if (box && box.firstChild) box.replaceChildren(); }
// Der Rechenweg steht wie in allen anderen Umgebungen rechts in der Karte (#dif-card, algCardRender);
// in der Seitenleiste bleibt nur der Schalter dafür.
function algRenderSteps(res) {
  const box = $alg('alg-steps'); if (!box) return;
  let cb = $alg('alg-card-on');
  if (!cb) {
    const grp = algEl('div', 'subpanel-label', 'Rechenweg'); grp.style.marginTop = '8px';
    const row = algEl('div', 'settings-row'); row.style.gap = '8px';
    const lb = algEl('label'); cb = algEl('input'); cb.type = 'checkbox'; cb.id = 'alg-card-on';
    lb.append(cb, document.createTextNode(' '), algEl('span', null, 'Rechenweg als Karte anzeigen')); row.appendChild(lb);
    cb.addEventListener('change', () => { ALG.opt.card = cb.checked; ALG.cardKey = ''; if (typeof scheduleDraw === 'function') scheduleDraw(); if (typeof difCommit === 'function') difCommit(); });
    box.replaceChildren(grp, row);
  }
  cb.checked = ALG.opt.card !== false;
  ALG.cardKey = '';
}
// ── Lösungsweg im Quiz (116_quiz.js: QUIZ_WAY.alg) ──
// Steht in der Frage eine Aufgabe, die diese Ansicht rechnen kann («Was ergibt $(x+3)^2$?»), liefert der Rechenkern denselben
// Rechenweg wie die Karte rechts. Fragen ohne solche Aufgabe (Begriffe, Wahr/Falsch zu Aussagen) haben nur die Begründung.
function algQuizTask(q, view) {
  if (!q || !ALG_MODES.some(m => m[0] === view) || typeof AlgMore === 'undefined') return null;
  const segs = []; String(q.q).replace(/\$([^$]+)\$/g, (m, t) => { segs.push(t); return m; });
  const norm = t => t.replace(/\\log_([0-9a-z])\s*([0-9]+(?:\.[0-9]+)?)(?![0-9.])/g, '\\log_{$1}($2)');   // \log_28 heisst log₂(8)
  const isTask = t => t.length >= 3 && /[+\-(^=]|\\frac|\\sqrt|\\log|\\lg|\\ln|\\cdot/.test(t);
  let cand;
  if (view === 'sys') { const eqs = segs.filter(t => /=/.test(t) && !/\\ne|\\le|\\ge|[<>]|\\cdot\s*[a-z]|[a-z]\s*\\cdot/.test(t)); cand = eqs.length >= 2 && eqs.length <= 3 && eqs.length === segs.length ? [eqs.join('; ')] : []; }
  else cand = segs.filter(isTask).map(norm);
  const more = ALG_MORE_MODES.indexOf(view) >= 0, opt = { tiles: false, style: 'area', explode: 0, method: 'add', card: true }, hits = [];
  for (const c of cand) {
    if (hits.some(h => h.text === c)) continue;
    let res = null;
    try { res = more ? AlgMore.process(c, view, {}, opt) : AlgCore.process(AlgMore.normalize(c), view, {}, opt); } catch (e) { res = null; }
    if (!res || !res.ok || !(res.steps && res.steps.length) || !/=|\\Rightarrow|\\mathbb/.test(res.caption || '')) continue;
    if ((res.hints || []).some(h => typeof JCheck !== 'undefined' && h === JCheck.MSG)) continue;             // die Kontrolle zweifelt: lieber keinen Weg zeigen
    hits.push({ text: c, res });
  }
  if (hits.length !== 1) return null;                                    // keine oder mehrere Aufgaben in der Frage: kein eindeutiger Weg
  const t = hits[0], solve = view === 'eq' || view === 'sys';
  const parts = String(t.res.caption).split(/\;\\Rightarrow\;|\\Rightarrow|\\approx|=/).map(x => x.trim()).filter(Boolean), flat = x => x.replace(/\s|\\,|\\left|\\right/g, '');
  if (!solve && parts.length === 2 && flat(parts[0]) === flat(parts[1])) return null;                         // nichts umgeformt
  if ('tf' in q) return solve || q.tf === true ? t : null;               // Aussage: Der Weg darf einer falschen Aussage nicht scheinbar recht geben
  // Fragt die Frage nach dem Wert des Terms, muss der Weg bei der richtigen Antwort ankommen (sonst kein Weg, z. B. √(x²) = |x|)
  if (!solve && /^(Was ergibt|Wie lautet|Wie gross ist|Was bedeutet|Was ist dasselbe wie|Welcher Term ist dasselbe wie)\b/.test(String(q.q))) {
    const m = /^\$([^$]+)\$$/.exec(String(q.a[0]).trim());
    if (!m || /\|/.test(m[1]) || !algQuizSame(parts, m[1])) return null;
  }
  return t;
}
// Stimmt einer der Teile der Ergebniszeile mit der Antwort überein? (Zahlenprobe an mehreren Stellen; nicht vergleichbar → nein)
function algQuizSame(parts, ansTex) {
  if (typeof JCheck === 'undefined' || !JCheck.tryParse) return false;
  const parse = t => { let P = null; try { P = JCheck.tryParse(t); } catch (e) { P = null; } if (!P) { try { P = JCheck.tryParse(AlgMore.normalize(t)); } catch (e) { P = null; } } return P; };   // auch Kurzformen wie \frac12
  const A = parse(ansTex); if (!A) return false;
  const S = [[1.37, 0.83, 2.21, 0.59], [-1.21, 1.73, 0.47, 2.9], [2.63, -0.71, 1.19, 1.4]];
  return parts.some(pt => {
    const B = parse(pt); if (!B) return false;
    const vs = [...new Set([...A.vars, ...B.vars])]; let n = 0;
    for (const smp of S) { const env = {}; vs.forEach((v, k) => { env[v] = smp[k % smp.length] * (1 + 0.137 * Math.floor(k / smp.length)); }); if ('e' in env) env.e = Math.E; let a = NaN, b = NaN; try { a = A.f(env); b = B.f(env); } catch (e) { a = NaN; } if (!isFinite(a) || !isFinite(b)) continue; n++; if (Math.abs(a - b) > 5e-3 * Math.max(1, Math.abs(a))) return false; }
    return n > 0;
  });
}
function algQuizWay(q, view) {
  const t = algQuizTask(q, view); if (!t || typeof Dif === 'undefined' || typeof ST === 'undefined') return null;
  const d = Dif.DOC(); d.h('Lösungsweg');
  t.res.steps.forEach(st => { if (st.label) d.p('**' + String(st.label).replace(/\*/g, '') + '**'); if (st.tex) d.e(st.wrap ? algWrapTex(st.tex, st.wrap) : st.tex); });
  if (t.res.caption) d.res('$' + (t.res.capWrap ? algWrapTex(t.res.caption, t.res.capWrap) : t.res.caption) + '$');
  return { html: ST.renderDoc(d), tex: Dif.docTex(d) };
}
if (typeof window !== 'undefined') (window.QUIZ_WAY = window.QUIZ_WAY || {}).alg = algQuizWay;

// ── Rechenweg-Karte rechts ──
// Rechenweg als LaTeX (Knopf «LaTeX (Rechenweg)» wie in den anderen Themen)
function algCalcLatex() {
  const d = algCardDoc(ALG.res), m = ALG_MODES.find(q => q[0] === ALG.mode); if (!d) return '% Für diese Ansicht gibt es keinen Rechenweg.';
  let tex = Dif.docTex(d), need = 'amsmath,amssymb', defs = '';
  const C = ALG.res && ALG.res.calc;
  if (C) {                                                                  // Potenzschema: jede Rechnung in der Farbe ihres Schritts im Bild
    const q = []; C.groups.forEach(g => g.items.forEach(it => { if (it.tex) q.push([it.tex, g.hue]); }));
    const used = new Set(); let i = 0;
    tex = tex.split('\n').map(ln => { const mm = /^\\\[ (.*) \\\]$/.exec(ln); if (!mm || i >= q.length || mm[1] !== q[i][0]) return ln; const h = q[i++][1]; if (!(h >= 0)) return ln; used.add(h % 6); return '\\[ \\color{algH' + (h % 6) + '} ' + mm[1] + ' \\]'; }).join('\n');
    if (used.size) { need += ',xcolor'; used.forEach(h => { const n = parseInt(ALG_HUES[h].slice(1), 16); defs += '\\definecolor{algH' + h + '}{RGB}{' + [n >> 16, (n >> 8) & 255, n & 255].join(',') + '}\n'; }); }
  }
  return '% Rechenweg: ' + (m ? m[1] : 'Algebra') + ' aus J\\sqrt{10} — benötigt \\usepackage{' + need + '}\n' + defs + tex;
}
function algCardDoc(res) {
  if (!res || !res.ok || typeof Dif === 'undefined' || !((res.steps && res.steps.length) || res.caption)) return null;
  const d = Dif.DOC(), m = (typeof ALG_MODES !== 'undefined' ? ALG_MODES.find(q => q[0] === ALG.mode) : null);
  d.h(m ? m[1] : 'Rechenweg');
  (res.steps || []).forEach(st => { if (st.label) d.p('**' + String(st.label).replace(/\*/g, '') + '**'); if (st.tex) d.e(st.wrap ? algWrapTex(st.tex, st.wrap) : st.tex); });
  (res.hints || []).forEach(h => { d.note(h); if (typeof JCheck !== 'undefined' && h === JCheck.MSG) d.last().warn = true; });
  if (res.caption) d.res('$' + (res.capWrap ? algWrapTex(res.caption, res.capWrap) : res.caption) + '$');
  return d;
}
const algCardShown = () => algActive() && ALG.opt.card !== false && !algSchemaOn() && !!(ALG.res && ALG.res.ok && ((ALG.res.steps && ALG.res.steps.length) || ALG.res.caption));
const algDock = w => (algCardShown() && stCardSide(w) ? stCardW(w, 0.34) : 0);
const algDockH = (w, h) => (algCardShown() && !stCardSide(w) ? Math.round(h * 0.5) : 0);
function algCardRender(w, h) {
  const card = $alg('dif-card'), body = $alg('dif-card-body'); if (!card || !body) return;
  if (typeof PrfHost !== 'undefined' && PrfHost.cur()) return;   // Beweis im Bild: keine Rechenweg-Karte
  const show = algCardShown();
  if (algActive()) card.style.display = show ? 'flex' : 'none';
  if (!show) return;
  const dock = algDock(w), dh = algDockH(w, h);
  card.classList.remove('dif-card-float'); card.classList.toggle('dif-card-sheet', !!dh);
  card.style.width = dock ? dock + 'px' : ''; card.style.height = dh ? dh + 'px' : '';
  const key = ALG.mode + '|' + JSON.stringify([ALG.res.steps, ALG.res.caption, ALG.res.hints]);
  if (key === ALG.cardKey) return;
  ALG.cardKey = key;
  const d = algCardDoc(ALG.res), m = (typeof ALG_MODES !== 'undefined' ? ALG_MODES.find(q => q[0] === ALG.mode) : null);
  $alg('dif-card-title').textContent = 'Rechenweg: ' + (m ? m[1] : 'Algebra');
  body.innerHTML = d && typeof ST !== 'undefined' ? ST.renderDoc(d) : '<div class="sv"><div class="sv-p">Für diese Aufgabe gibt es keinen Rechenweg.</div></div>';
  body.scrollTop = 0;
}
(function () {
  const cl = typeof document !== 'undefined' ? document.getElementById('dif-card-close') : null;
  if (cl) cl.addEventListener('click', () => { if (!algActive()) return; ALG.opt.card = false; const cb = $alg('alg-card-on'); if (cb) cb.checked = false; algCardRender(1, 1); if (typeof scheduleDraw === 'function') scheduleDraw(); if (typeof difCommit === 'function') difCommit(); });
})();
function algRenderOptions(res) {
  const exp = res.expand, kind = res.kind;
  const show = (id, on) => { const e = $alg(id); if (e) e.style.display = on ? '' : 'none'; };
  const styleRelevant = ALG.mode === 'expand' && ((kind === 'sq' && exp && exp.sq && exp.sq.neg) || kind === 'diffsq');
  show('alg-style-row', styleRelevant);
  const tilesRelevant = (ALG.mode === 'expand' && (kind === 'sq' || kind === 'diffsq' || kind === 'prod')) || ALG.mode === 'factor';
  show('alg-tiles-row', tilesRelevant);
  show('alg-explode-row', ALG.mode === 'expand' && kind === 'cube' && !!res.fig);
  show('alg-method-row', ALG.mode === 'sys');
  { // Potenzschema: eigene Zeilen; die Term-Eingabe gehört zur Darstellung «Bausteine»
    const pw = ALG.mode === 'pow', sch = algSchemaOn(), u = ALG.ui || {}, sc = (res && res.schema) || { k: 0, kMax: 0 };
    show('alg-bk-row', ALG.mode === 'binom'); show('alg-pv-row', pw); show('alg-lv-row', ALG.mode === 'log'); show('alg-pl-row', algLogLaw()); show('alg-pb-row', sch); show('alg-pn-row', algSchemaKind() === 'rat'); const r4 = $alg('alg-pk-row'); if (r4) r4.style.display = sch ? 'flex' : 'none';
    (u.schemaRows || []).forEach(r => { if (r._sync) r._sync(); });
    if (u.pkNext) { u.pkNext.disabled = !sch || sc.k >= sc.kMax; u.pkBack.disabled = !sch || sc.k <= 0; }
    ['alg-inp-wrap', 'alg-hint', 'alg-err', 'alg-steps'].forEach(id => { const e = $alg(id); if (e) e.style.display = sch ? 'none' : ''; });   // im Schema steht die Rechnung neben dem Bild, nicht in der Karte
    const lab = $alg('alg-inp-wrap'), tl = lab && lab.previousElementSibling; if (tl && tl.classList.contains('subpanel-label')) tl.style.display = sch ? 'none' : '';
  }
  // Quadratische Ergänzung als Bewegung (Knopf wird beim ersten Mal angelegt)
  let ar = $alg('alg-anim-row');
  if (!ar) { const ref = $alg('alg-explode-row'); if (ref && ref.parentNode) { ar = document.createElement('div'); ar.id = 'alg-anim-row'; ar.className = 'settings-row'; const b = document.createElement('button'); b.type = 'button'; b.id = 'alg-anim-btn'; b.style.width = '100%'; b.addEventListener('click', algAnimToggle); ar.appendChild(b); ref.parentNode.insertBefore(ar, ref.nextSibling); } }
  const canAnim = ALG.mode === 'complete' && !!(res.fig && res.fig.complete);
  if (!canAnim && ALG.anim) ALG.anim = null;
  show('alg-anim-row', canAnim);
  const ab = $alg('alg-anim-btn'); if (ab) ab.textContent = ALG.anim ? '⏸ Pause' : '▶ Ergänzung als Bewegung zeigen';
  const mt = $alg('alg-method');
  if (mt && ALG.mode === 'sys') {
    const n3 = (res.n || (ALG.ui && ALG.ui.sysN)) === 3, want = n3 ? ['add', 'sub', 'gauss'] : ['add', 'sub', 'eq'];
    if (!ALG.ui.mOpts) { ALG.ui.mOpts = {}; [...mt.options].forEach(o => { ALG.ui.mOpts[o.value] = o; }); }
    const have = [...mt.options].map(o => o.value).join();
    if (have !== want.join()) mt.replaceChildren(...want.map(k => ALG.ui.mOpts[k]).filter(Boolean));
    mt.value = want.indexOf(ALG.opt.method) >= 0 ? ALG.opt.method : 'add';
  }
  const tl = $alg('alg-tiles'); if (tl) tl.checked = !!ALG.opt.tiles;
  const st = $alg('alg-style'); if (st) st.value = ALG.opt.style;
  const ex = $alg('alg-explode'); if (ex && parseFloat(ex.value) !== ALG.opt.explode) ex.value = ALG.opt.explode;
  const note = $alg('alg-tiles-note');
  if (note) note.style.display = (tilesRelevant && ALG.opt.tiles && res.ok && res.fig && !res.fig.tiles) ? '' : 'none';
}

// ── Animation: quadratische Ergänzung ──
// Das Rechteck «b·x» neben dem Quadrat x² wird halbiert, eine Hälfte wandert unter das Quadrat; die offene Ecke ist die Ergänzung.
function algAnimToggle() {
  if (ALG.anim) { ALG.anim = null; algRenderOptions(ALG.res || {}); if (typeof scheduleDraw === 'function') scheduleDraw(); return; }
  ALG.anim = { last: 0, u: 0 }; algRenderOptions(ALG.res || {}); requestAnimationFrame(algAnimFrame);
}
function algAnimFrame(ts) {
  const a = ALG.anim; if (!a) return;
  if (!algActive() || ALG.mode !== 'complete') { ALG.anim = null; return; }
  const dt = a.last ? Math.min(0.1, (ts - a.last) / 1000) : 0.016; a.last = ts;
  a.u = Math.min(1, a.u + dt / 8);
  if (a.u >= 1) { ALG.anim = null; algRenderOptions(ALG.res || {}); }
  if (typeof scheduleDraw === 'function') scheduleDraw();
  if (ALG.anim) requestAnimationFrame(algAnimFrame);
}
// Bild der quadratischen Ergänzung zum Zeitpunkt u ∈ [0, 1]
function algDrawCompleteAnim(res, u, mL, mT, aw, ah, P, fs) {
  const fig = res.fig, R = fig.prims.filter(p => p.k === 'rect'), T = fig.prims.filter(p => p.k === 'text');
  const sq = R[0], lo = R[1], ri = R[2], co = R[3]; if (!sq || !lo || !ri || !co) return false;
  const xw = sq.w, hw = ri.w, W0 = fig.W, Wa = xw + 2 * hw + 0.3 * hw;
  const uA = 0.16, uB = 0.34, uC = 0.80, ez = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const Wd = u < uC ? Wa : Wa + (W0 - Wa) * ez((u - uC) / (1 - uC));
  const s = Math.min(aw / Wd, ah / fig.H), ox = mL + (aw - Wd * s) / 2, oy = mT + (ah - fig.H * s) / 2;
  const cell = (cx, cy, w, h, ang, p, label, o) => {
    o = o || {}; const col = ALG_HUES[p.hue % 6] || ALG_HUES[0], X = ox + cx * s, Y = oy + cy * s, rw = w * s, rh = h * s;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(ang || 0); ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
    if (o.fresh) { ctx.fillStyle = algRgba(col, 0.16); ctx.fillRect(-rw / 2, -rh / 2, rw, rh); ctx.setLineDash([6, 4]); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(-rw / 2, -rh / 2, rw, rh); ctx.setLineDash([]); }
    else { ctx.fillStyle = algRgba(col, p.neg ? P.alpha * 0.45 : P.alpha); ctx.fillRect(-rw / 2, -rh / 2, rw, rh); if (p.neg) algHatch(-rw / 2, -rh / 2, rw, rh, algRgba(col, 0.95), 7); ctx.strokeStyle = p.neg ? col : P.line; ctx.lineWidth = 1.6; ctx.strokeRect(-rw / 2, -rh / 2, rw, rh); }
    ctx.restore();
    if (label) { ctx.save(); ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha; const tx = algLabelTex(label), lim = Math.min(rw, rh); let fz = Math.min(fs * 1.5, lim * 0.5); while (fz > 9 && algMathW(tx, fz) > Math.max(rw, rh) - 6) fz -= 1; algDrawMath(tx, X, Y, fz, P.text, 'center', 'middle'); ctx.restore(); }
  };
  const top = (str, x, al) => { ctx.save(); ctx.globalAlpha = al === undefined ? 1 : al; algDrawMath(algLabelTex(str), ox + x * s, oy - 7, fs * 1.25, P.text, 'center', 'bottom'); ctx.restore(); };
  const left = (str, y, al) => { ctx.save(); ctx.globalAlpha = al === undefined ? 1 : al; algDrawMath(algLabelTex(str), ox - 8, oy + y * s, fs * 1.25, P.text, 'right', 'middle'); ctx.restore(); };
  const tX = T.find(t => t.dock === 'top' && t.x < xw), tH = T.find(t => t.dock === 'top' && t.x >= xw), lX = T.find(t => t.dock === 'left' && t.y < xw), lH = T.find(t => t.dock === 'left' && t.y >= xw);
  let whole = '', wholeTop = '';
  try { const cs = res.cs; whole = AlgCore.termStr({ c: cs.p, m: { [cs.v]: 1 } }, true, false); wholeTop = AlgCore.termStr({ c: cs.p, m: {} }, true, false); } catch (e) { whole = ''; }
  cell(xw / 2, xw / 2, xw, xw, 0, sq, sq.label);
  if (tX) top(tX.s, xw / 2); if (lX) left(lX.s, xw / 2);
  if (u < uA) {                                                             // ein Rechteck b·x
    cell(xw + hw, xw / 2, 2 * hw, xw, 0, ri, whole || ri.label); if (wholeTop) top(wholeTop, xw + hw);
  } else if (u < uB) {                                                      // halbieren
    const g = 0.3 * hw * ez((u - uA) / (uB - uA));
    cell(xw + hw / 2, xw / 2, hw, xw, 0, ri, ri.label); cell(xw + hw * 1.5 + g, xw / 2, hw, xw, 0, lo, lo.label);
    if (tH) { top(tH.s, xw + hw / 2); top(tH.s, xw + hw * 1.5 + g); }
  } else {
    const t = ez((u - uB) / (uC - uB)), c0 = [xw + hw * 1.5 + 0.3 * hw, xw / 2], c1 = [xw / 2, xw + hw / 2];
    cell(xw + hw / 2, xw / 2, hw, xw, 0, ri, ri.label); if (tH) top(tH.s, xw + hw / 2);
    cell(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t + Math.sin(Math.PI * t) * 0.55 * Math.max(hw, xw), hw, xw, -Math.PI / 2 * t, lo, lo.label);   // eine Hälfte wandert nach unten
    if (u >= uC) { const al = ez((u - uC) / (1 - uC) * 1.6); cell(xw + hw / 2, xw + hw / 2, hw, hw, 0, co, co.label, { fresh: true, alpha: al }); if (lH) left(lH.s, xw + hw / 2, al); }
  }
  return true;
}

// ── Zeichnen ─────────────────────────────────────────────────────────
function algPal() {
  const dark = typeof darkMode !== 'undefined' && darkMode;
  return { dark, bg: dark ? '#16181d' : '#ffffff', text: dark ? '#e6e8ee' : '#1f2937', muted: dark ? '#9aa3b2' : '#6b7280', line: dark ? '#cbd2dd' : '#334155', alpha: dark ? 0.55 : 0.42 };
}
function algRgba(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
function algShade(hex, f) { // f>0 heller, f<0 dunkler
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = f > 0 ? 255 : 0, k = Math.abs(f);
  r = Math.round(r + (t - r) * k); g = Math.round(g + (t - g) * k); b = Math.round(b + (t - b) * k);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
function algHatch(x, y, w, h, col, gap) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = col; ctx.lineWidth = 1.3; ctx.beginPath();
  for (let d = -h; d < w; d += gap) { ctx.moveTo(x + d, y + h); ctx.lineTo(x + d + h, y); }
  ctx.stroke(); ctx.restore();
}
function algDrawText(s, x, y, size, col, align, base, bold) {
  ctx.font = (bold ? '600 ' : '') + size + 'px -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif';
  ctx.fillStyle = col; ctx.textAlign = align || 'center'; ctx.textBaseline = base || 'middle';
  ctx.fillText(s, x, y);
}
function algMeasure(s, size, bold) { ctx.font = (bold ? '600 ' : '') + size + 'px -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif'; return ctx.measureText(s).width; }

// ── Formelsatz auf dem Canvas: Brüche, Hochzahlen, mitwachsende Klammern ─────────
// Kleiner Setzer für die Teilmenge von LaTeX, die der Rechenkern erzeugt
// (\frac{}{}, ^{}, Klammern, + − = · und Buchstaben). Gibt Boxen {w, a, d, draw(x, y)} (y = Grundlinie).
const ALG_FONT = '"STIX Two Text","Times New Roman","Cambria Math",Georgia,serif';
function algLabelTex(s) { // Beschriftung (Unicode) → LaTeX-Teilmenge
  const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  let out = '', run = '';
  for (const ch of String(s)) {
    if (ch in SUP) { run += SUP[ch]; continue; }
    if (run) { out += '^{' + run + '}'; run = ''; }
    out += ch === '−' ? '-' : ch === '·' ? '\\cdot ' : ch;
  }
  if (run) out += '^{' + run + '}';
  return out.replace(/\((-?\d+)\/(\d+)\)/g, '\\frac{$1}{$2}').replace(/(-?\d+)\/(\d+)/g, '\\frac{$1}{$2}');
}
function algTexParse(src) {
  const s = String(src).replace(/\\left|\\right/g, '').replace(/\\middle\|/g, '|').replace(/\\[,:! ]/g, ' ');   // \; bleibt: mittlerer Abstand (siehe atom)
  let i = 0;
  function seq(stop) { const out = []; while (i < s.length && s[i] !== stop) { const n = atom(); if (n) out.push(n); } return out; }
  function group() { i++; const r = seq('}'); i++; return r; }
  function post(n) {
    for (;;) {
      if (s[i] === '^' || s[i] === '_') {
        const kind = s[i] === '^' ? 'sup' : 'sub'; i++; let sp;
        if (s[i] === '{') sp = group(); else { sp = [{ t: 'ch', s: s[i] }]; i++; }
        n = { t: kind, b: n, p: sp };
        continue;
      }
      return n;
    }
  }
  function atom() {
    const c = s[i];
    if (c === '\\') {
      const m = /^\\([a-zA-Z]+|.)/.exec(s.slice(i)); i += m[0].length; const cmd = m[1];
      if (cmd === 'frac') { const a = group(), b = group(); return post({ t: 'frac', a, b }); }
      if (cmd === 'binom') { const a = group(), b = group(); return post({ t: 'paren', a: [{ t: 'stack', a, b }] }); }   // Binomialkoeffizient: zwei Zahlen übereinander in Klammern
      if (cmd === 'cdot') return { t: 'op', s: '·', sp: 0.16 };
      if (cmd === 'quad') return { t: 'sp', w: 1 };
      if (cmd === ';') return { t: 'sp', w: 0.3 };
      if (cmd === 'in') return { t: 'op', s: '∈', sp: 0.25 };
      if (cmd === 'approx') return { t: 'op', s: '≈', sp: 0.25 };
      if (cmd === 'neq') return { t: 'op', s: '≠', sp: 0.25 };
      if (cmd === 'Rightarrow') return { t: 'op', s: '⇒', sp: 0.32 };
      if (cmd === 'setminus') return { t: 'op', s: '∖', sp: 0.18 };
      if (cmd === 'dots' || cmd === 'ldots' || cmd === 'cdots') return { t: 'ch', s: '…' };
      if (cmd === 'cancel') { if (s[i] === '{') return { t: 'cancel', a: group() }; return null; }
      if (cmd === 'sqrt') {
        let idx = null;
        if (s[i] === '[') { const j = s.indexOf(']', i); if (j > 0) { idx = s.slice(i + 1, j); i = j + 1; } }
        if (s[i] === '{') return post({ t: 'sqrt', a: group(), idx });
        return null;
      }
      if (cmd === 'mathbb') { const g = s[i] === '{' ? group() : []; const l = g.length && g[0].s; return { t: 'ch', s: { R: 'ℝ', D: 'D', N: 'ℕ', Z: 'ℤ', Q: 'ℚ' }[l] || l || '' }; }
      if (cmd === 'lg' || cmd === 'ln' || cmd === 'log') return post({ t: 'name', s: cmd });
      if (cmd === '{' || cmd === '}') return post({ t: 'ch', s: cmd });
      return null;
    }
    if (c === '{') { const g = group(); return post({ t: 'grp', a: g }); }
    if (c === '(') { i++; const inner = seq(')'); i++; return post({ t: 'paren', a: inner }); }
    if (c === ')') { i++; return null; }
    i++;
    if (c === ' ') return null;
    if (c === '+' || c === '-' || c === '=') return { t: 'op', s: c === '-' ? '−' : c, sp: 0.24, un: true };
    if (c === ',' || c === ';') return { t: 'ch', s: c, comma: true };
    if (c === '<' || c === '>') return { t: 'op', s: c, sp: 0.25 };
    return post({ t: 'ch', s: c });
  }
  return seq(null);
}
const _algBoxCache = new Map();
function algBox(nodes, size) {
  const font = it => (it ? 'italic ' : '') + size + 'px ' + ALG_FONT;
  const boxes = []; let prevOp = true;   // am Anfang ist ein Minus einstellig
  nodes.forEach(n => {
    let b;
    if (n.t === 'ch') {
      const it = /[A-Za-z]/.test(n.s); ctx.font = font(it);
      const w = ctx.measureText(n.s).width + (it ? size * 0.04 : 0);
      b = { w, a: size * 0.72, d: size * 0.2, draw: (x, y) => { ctx.font = font(it); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(n.s, x, y); } };
      if (n.comma) b.w += size * 0.2;
      prevOp = false;
    } else if (n.t === 'op') {
      const unary = prevOp && n.un; const sp = unary ? 0.02 : n.sp;
      ctx.font = font(false); const w = ctx.measureText(n.s).width;
      b = { w: w + size * (sp * (unary ? 1 : 2)), a: size * 0.66, d: size * 0.1, draw: (x, y) => { ctx.font = font(false); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(n.s, x + size * (unary ? 0.01 : sp), y); } };
      prevOp = true;
    } else if (n.t === 'name') {
      ctx.font = font(false); const w = ctx.measureText(n.s).width + size * 0.16;
      b = { w, a: size * 0.72, d: size * 0.2, draw: (x, y) => { ctx.font = font(false); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(n.s, x, y); } };
      prevOp = false;
    } else if (n.t === 'sub') {
      const base = algBox([n.b], size), sb = algBox(n.p, size * 0.7), lower = size * 0.2, trim = n.b.t === 'name' ? size * 0.16 : 0;
      b = { w: base.w - trim + sb.w + size * 0.03 + trim, a: base.a, d: Math.max(base.d, lower + sb.d), draw: (x, y) => { base.draw(x, y); sb.draw(x + base.w - trim + size * 0.03, y + lower); } };
      prevOp = false;
    } else if (n.t === 'cancel') {
      const inner = algBox(n.a, size);
      b = { w: inner.w, a: inner.a, d: inner.d, draw: (x, y) => {
        inner.draw(x, y); ctx.save(); ctx.beginPath(); ctx.moveTo(x - size * 0.05, y + inner.d); ctx.lineTo(x + inner.w + size * 0.05, y - inner.a);
        ctx.lineWidth = Math.max(1.4, size * 0.09); ctx.strokeStyle = '#d9486b'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); } };
      prevOp = false;
    } else if (n.t === 'sqrt') {
      const inner = algBox(n.a, size), lw = size * 0.55, top = inner.a + size * 0.2;
      const ib = n.idx ? algBox(algTexParse(n.idx), size * 0.62) : null, iw = ib ? Math.max(0, ib.w - lw * 0.35) : 0;
      b = { w: inner.w + lw + size * 0.08 + iw, a: top + size * 0.05 + (ib ? Math.max(0, ib.a + ib.d - top * 0.45) : 0), d: inner.d, draw: (x0, y) => {
        const x = x0 + iw; if (ib) ib.draw(x0, y - top * 0.5 - ib.d);
        ctx.beginPath(); ctx.moveTo(x + lw * 0.05, y - inner.a * 0.25); ctx.lineTo(x + lw * 0.3, y + inner.d * 0.6); ctx.lineTo(x + lw * 0.8, y - top); ctx.lineTo(x + lw + inner.w + size * 0.06, y - top);
        ctx.lineWidth = Math.max(1, size * 0.065); ctx.strokeStyle = ctx.fillStyle; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.stroke(); inner.draw(x + lw, y); } };
      prevOp = false;
    } else if (n.t === 'sp') { b = { w: size * n.w, a: 0, d: 0, draw() {} }; prevOp = true; }
    else if (n.t === 'grp') { b = algBox(n.a, size); prevOp = false; }
    else if (n.t === 'paren') {
      const inner = algBox(n.a, size), pad = size * 0.06;
      const a = Math.max(inner.a, size * 0.72) + pad, d = Math.max(inner.d, size * 0.2) + pad, bw = size * 0.3;
      const arc = (x, y, left) => {
        const x0 = left ? x + bw * 0.78 : x + bw * 0.22, x1 = left ? x + bw * 0.12 : x + bw * 0.88, top = y - a, bot = y + d, h = a + d;
        ctx.beginPath(); ctx.moveTo(x0, top); ctx.bezierCurveTo(x1, top + h * 0.22, x1, bot - h * 0.22, x0, bot); ctx.lineWidth = Math.max(1, size * 0.065); ctx.strokeStyle = ctx.fillStyle; ctx.lineCap = 'round'; ctx.stroke();
      };
      b = { w: inner.w + 2 * bw, a, d, draw: (x, y) => { arc(x, y, true); inner.draw(x + bw, y); arc(x + bw + inner.w, y, false); } };
      prevOp = false;
    } else if (n.t === 'stack') {
      const ns = size * 0.78, up = algBox(n.a, ns), dn = algBox(n.b, ns), gap = size * 0.1, ax = size * 0.3, w = Math.max(up.w, dn.w) + size * 0.08;
      b = { w, a: ax + gap + up.d + up.a, d: gap + dn.a + dn.d - ax, draw: (x, y) => { const by = y - ax; up.draw(x + (w - up.w) / 2, by - gap - up.d); dn.draw(x + (w - dn.w) / 2, by + gap + dn.a); } };
      prevOp = false;
    } else if (n.t === 'frac') {
      const ns = size * 0.86, nu = algBox(n.a, ns), de = algBox(n.b, ns), gap = size * 0.14, ax = size * 0.3;
      const w = Math.max(nu.w, de.w) + size * 0.24;
      b = { w, a: ax + gap + nu.d + nu.a, d: gap + de.a + de.d - ax,
        draw: (x, y) => {
          const by = y - ax;
          nu.draw(x + (w - nu.w) / 2, by - gap - nu.d); de.draw(x + (w - de.w) / 2, by + gap + de.a);
          ctx.beginPath(); ctx.moveTo(x + size * 0.04, by); ctx.lineTo(x + w - size * 0.04, by); ctx.lineWidth = Math.max(1, size * 0.06); ctx.strokeStyle = ctx.fillStyle; ctx.lineCap = 'butt'; ctx.stroke();
        } };
      prevOp = false;
    } else if (n.t === 'sup') {
      const base = algBox([n.b], size), sp = algBox(n.p, size * 0.7);
      const raise = Math.max(size * 0.42, base.a * 0.78 - sp.d * 0.2);
      b = { w: base.w + sp.w + size * 0.03, a: Math.max(base.a, raise + sp.a), d: base.d, draw: (x, y) => { base.draw(x, y); sp.draw(x + base.w + size * 0.03, y - raise); } };
      prevOp = false;
    } else return;
    boxes.push(b);
  });
  let w = 0, a = 0, d = 0; boxes.forEach(b => { w += b.w; a = Math.max(a, b.a); d = Math.max(d, b.d); });
  return { w, a, d, draw: (x, y) => { let cx = x; boxes.forEach(b => { b.draw(cx, y); cx += b.w; }); } };
}
function algMath(tex, size) {
  const k = size + '|' + tex;
  let b = _algBoxCache.get(k);
  if (!b) { b = algBox(algTexParse(tex), size); if (_algBoxCache.size > 400) _algBoxCache.clear(); _algBoxCache.set(k, b); }
  return b;
}
const algMathW = (tex, size) => algMath(tex, size).w;
// anchor: 'middle' | 'top' | 'bottom' (senkrecht), align: 'center' | 'left' | 'right'
function algDrawMath(tex, x, y, size, col, align, anchor) {
  const b = algMath(tex, size);
  const bx = align === 'left' ? x : align === 'right' ? x - b.w : x - b.w / 2;
  const by = anchor === 'top' ? y + b.a : anchor === 'bottom' ? y - b.d : y + (b.a - b.d) / 2;
  ctx.save(); ctx.fillStyle = col; b.draw(bx, by); ctx.restore();
  return b;
}
// Ziele für die Verweise der Überschrift (02_core.js envHintPlace): Kästen in Canvas-Koordinaten, bei jedem Zeichnen neu
function algHl(id, x0, y0, x1, y1) { if (ALG.hlS && isFinite(x0 + y0 + x1 + y1)) ALG.hlS.hl.push({ id, box: [x0, y0, x1, y1] }); }
// Lange Summen umbrechen (binomischer Lehrsatz): Zerlegen an « + », « - », « = » ausserhalb von Klammern; das Zeichen bleibt am Anfang des nächsten Stücks
function algSplitTop(tex) {
  const s = String(tex), out = []; let d = 0, st = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '{' || c === '(') d++; else if (c === '}' || c === ')') d--;
    else if (d === 0 && c === ' ' && (s[i + 1] === '+' || s[i + 1] === '-' || s[i + 1] === '=') && s[i + 2] === ' ' && i > st) { out.push(s.slice(st, i).trim()); st = i + 1; }
  }
  out.push(s.slice(st).trim());
  return out.filter(Boolean);
}
// Für Karte und LaTeX: höchstens «per» Glieder je Zeile, als aligned-Block (die Kontrolle prüft die ungeteilte Zeile im Ergebnis)
function algWrapTex(tex, per) {
  const T = algSplitTop(tex); if (!per || T.length <= per + 1) return tex;
  const rows = []; let cur = [], lhs = '';
  if (T.length > 1 && /^=/.test(T[1])) { lhs = T[0]; T.splice(0, 1); }
  T.forEach(t => { if (/^=/.test(t) && cur.length) { rows.push(cur); cur = []; } else if (cur.length >= per) { rows.push(cur); cur = []; } cur.push(t); });
  if (cur.length) rows.push(cur);
  return '\\begin{aligned}' + rows.map((r, i) => { const head = /^=/.test(r[0]) ? '&' + r[0] : (i === 0 ? '&' + (lhs ? '= ' : '') + r[0] : '&\\quad ' + r[0]); return (i === 0 ? lhs + ' ' : '') + [head].concat(r.slice(1)).join(' '); }).join(' \\\\ ') + '\\end{aligned}';
}
// Ergebniszeile im Bild auf bis zu vier Zeilen verteilen, wenn sie sonst zu klein würde
function algCapLines(tex, maxW, size) {
  if (!tex || algMathW(tex, size * 0.78) <= maxW) { let z = size; while (tex && z > 9 && algMathW(tex, z) > maxW) z -= 1; return { lines: [tex], size: z }; }
  const T = algSplitTop(tex);
  for (let sz = size; sz >= 11; sz -= 1) for (let n = 2; n <= 4; n++) {
    const tot = T.reduce((q, t) => q + algMathW(t + ' ', sz), 0), L = []; let cur = '';
    T.forEach((t, q) => { const nx = cur ? cur + ' ' + t : t, eqBreak = /^=/.test(t) && q > 1;   // ein zweites «=» beginnt eine neue Zeile
      if (cur && (eqBreak || algMathW(nx, sz) > Math.max(maxW * 0.98, tot / n * 1.06))) { L.push(cur); cur = t; } else cur = nx; });
    if (cur) L.push(cur);
    if (L.length <= n && L.every(l => algMathW(l, sz) <= maxW)) return { lines: L, size: sz };
  }
  return { lines: [tex], size };
}
// Rechnung unter dem Bild (Ziel «cap»)
function algCap(res, cx, cy, maxW, size, col) {
  if (!res.caption) return;
  const sz = algFitMath(res.caption, cx, cy, maxW, size, col), b = algMath(res.caption, sz), hh = (b.a + b.d) / 2;
  algHl('cap', cx - b.w / 2 - 8, cy - hh - 5, cx + b.w / 2 + 8, cy + hh + 5);
}
function algFitMath(tex, x, y, maxW, size, col) {
  let sz = size; while (sz > 9 && algMathW(tex, sz) > maxW) sz -= 1;
  algDrawMath(tex, x, y, sz, col, 'center', 'middle');
  return sz;
}

function algDraw(w0, h0) {
  const P = algPal();
  ctx.setLineDash([]); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w0, h0);
  try { if (typeof clearMathLabelOverlay === 'function') clearMathLabelOverlay(); } catch (e) {}
  if (!ALG.res) algRecompute();
  { const nar = w0 - algDock(w0) < 560; if (algSchemaOn() && nar !== !!ALG.narrow) { ALG.narrow = nar; algRecompute(); if (ALG.ui) algRenderOptions(ALG.res); } }   // Potenzschema: im schmalen Fenster fünf statt sieben Spalten
  ALG.sch = null;
  ALG.hlS = { hl: [], pts: [] };                                         // neues Objekt je Bild: daran erkennt die Überschrift, dass neu gezeichnet wurde
  algCardRender(w0, h0);
  const w = w0 - algDock(w0), h = h0 - algDockH(w0, h0);                // Platz neben bzw. über der Rechenweg-Karte
  const res = ALG.res, fs = bf(14);
  if (res.error && !ALG.text.trim()) {
    // leere Eingabe: nichts zeigen
  } else if (res.error) {
    algDrawText(res.error, w / 2, h / 2, fs * 1.1, P.muted, 'center', 'middle');
  } else if (!res.fig) {
    if (res.steps && res.steps.length > 1) algDrawSteps(res, w, h, P, fs);
    else {
      algCap(res, w / 2, h / 2 - fs, w - 40, fs * 2.1, P.text);
      (res.hints || []).forEach((t, i) => algDrawText(t, w / 2, h / 2 + fs * 1.6 + i * fs * 1.5, fs, algHintCol(t, P), 'center', 'middle'));
    }
  } else if (res.fig.schema && res.calc) {
    // Potenzschema: Die Rechnung steht nicht in der Karte, sondern gross neben dem Schema (schmales Fenster: darunter)
    const side = w >= 820, sw = side ? Math.round(w * 0.56) : w, sh = side ? h : Math.round(h * 0.5);
    algDrawScene(res, sw, sh, P, fs);
    if (side) algDrawSchemaCalc(res, sw + 6, 18, w - sw - 22, h - 36, P, fs, false); else algDrawSchemaCalc(res, 12, sh + 4, w - 24, h - sh - 12, P, fs, true);
  } else {
    algDrawFigure(res, w, h, P, fs);
  }
  if (typeof drawLaserPointer === 'function') drawLaserPointer();
}
// Potenzschema: Rechnung zum Schema. Jede Gruppe gehört zu einem Schritt und trägt dessen Farbe (wie im Schema); der neue Schritt steht
// in einem Kasten mit grösserer Schrift. Frühere Schritte zeigen nur noch ihre Formeln. compact (schmales Fenster): nur der neue Schritt
// und die Regeln. Passt nicht alles, wird die Schrift schrittweise kleiner.
function algWrapLines(text, size, maxW, bold) {
  const words = String(text).split(/\s+/), lines = []; let cur = '';
  words.forEach(wd => { const t = cur ? cur + ' ' + wd : wd; if (cur && algMeasure(t, size, bold) > maxW) { lines.push(cur); cur = wd; } else cur = t; });
  if (cur) lines.push(cur); return lines;
}
function algDrawSchemaCalc(res, x0, y0, w, h, P, fs, compact) {
  const C = res.calc; if (!C || w < 80 || h < 40) return;
  const tr = s => { try { return (window.AI18N && AI18N.tr) ? AI18N.tr(s) : s; } catch (e) { return s; } };
  const cv = t => String(t).replace(/\\dfrac/g, '\\frac').replace(/\\left\(/g, '(').replace(/\\right\)/g, ')');       // die Zeichenfläche setzt \frac und einfache Klammern
  const groups = C.groups.filter(g => !compact || g.id === C.now || g.id === 'rule');
  const hints = (res.hints || []).slice();
  let k = 1, plan = null;
  for (let guard = 0; guard < 14; guard++) {
    const fN = fs * 1.5 * k, fC = fs * 2.0 * k, fL = fs * 1.06 * k, pad = 12, iw = w - 2 * pad - 8; let y = 0; const rows = [];
    groups.forEach(g => {
      const cur = g.id === C.now, full = cur || !!g.full || g.id === 'rule' || (g.id === 'known' && C.now === 'known'), items = [];
      let gh = cur ? 16 : 6;
      (compact && C.ruleLast && g.id === 'rule' ? g.items.slice(-1) : g.items).forEach(it => {
        if (it.brief && !cur) return;                                       // Zwischenzeilen stehen nur beim aktuellen Schritt
        const lab = full && it.label ? algWrapLines(tr(it.label), fL, iw, cur) : [], tex = it.tex ? cv(it.tex) : '';
        let sz = cur ? fC : fN; if (tex) while (sz > 10 && algMathW(tex, sz) > iw) sz -= 1;
        const b = tex ? algMath(tex, sz) : null, mh = b ? Math.max(b.a + b.d, sz * 1.05) + 6 : 0, lh = lab.length * fL * 1.32 + (lab.length ? 3 : 0);
        if (!lab.length && !tex) return;
        items.push({ lab, tex, sz, mh, lh }); gh += lh + mh + (cur ? 5 : 3);
      });
      if (!items.length) return;
      rows.push({ g, cur, items, y, h: gh }); y += gh + (cur ? 10 : 6);
    });
    const askL = C.ask ? algWrapLines(tr(C.ask), fL, w - 2 * pad, false) : [], askH = askL.length ? askL.length * fL * 1.32 + 8 : 0;
    plan = { rows, total: y + askH + hints.length * fL * 1.5, fL, pad, askL, askH };
    if (plan.total <= h || k <= 0.62) break;
    k -= 0.06;
  }
  const top = y0 + Math.max(0, compact ? 0 : Math.min(40, (h - plan.total) / 2));
  let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
  plan.rows.forEach(r => {
    const col = r.g.hue >= 0 ? ALG_HUES[r.g.hue % 6] : P.muted, y = top + r.y, pad = plan.pad;
    ctx.save();
    if (r.cur) { ctx.fillStyle = algRgba(col.startsWith('#') ? col : '#888888', P.dark ? 0.2 : 0.1); ctx.strokeStyle = algRgba(col.startsWith('#') ? col : '#888888', 0.6); ctx.lineWidth = 1.6; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0, y, w, r.h, 10); else ctx.rect(x0, y, w, r.h); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = r.g.hue >= 0 ? col : algRgba('#888888', 0.45); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0 + (r.cur ? 5 : 0), y + (r.cur ? 8 : 3), 4, r.h - (r.cur ? 16 : 6), 2); else ctx.rect(x0, y + 3, 4, r.h - 6); ctx.fill();
    ctx.restore();
    let yy = y + (r.cur ? 9 : 3); const tx = x0 + pad + 6;
    r.items.forEach(it => {
      it.lab.forEach(ln => { algDrawText(ln, tx, yy + plan.fL * 0.66, plan.fL, r.cur ? P.text : P.muted, 'left', 'middle', r.cur); yy += plan.fL * 1.32; });
      if (it.lab.length) yy += 3;
      if (it.tex) { algDrawMath(it.tex, tx + 4, yy + it.mh / 2, it.sz, r.g.hue >= 0 ? col : P.text, 'left', 'middle'); yy += it.mh; }
      yy += r.cur ? 5 : 3;
    });
    bx0 = Math.min(bx0, x0); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x0 + w); by1 = Math.max(by1, y + r.h);
    if (r.cur) algHl('calc', x0 - 4, y - 4, x0 + w + 4, y + r.h + 4);
  });
  let ya = top + (plan.rows.length ? plan.rows[plan.rows.length - 1].y + plan.rows[plan.rows.length - 1].h + 10 : 0);
  plan.askL.forEach(ln => { algDrawText(ln, x0 + plan.pad, ya + plan.fL * 0.66, plan.fL, P.muted, 'left', 'middle'); ya += plan.fL * 1.32; });
  hints.forEach(t => { algDrawText(tr(t), x0 + plan.pad, ya + plan.fL * 0.9, plan.fL, algHintCol(t, P), 'left', 'middle'); ya += plan.fL * 1.5; });
}
// Rechenweg ohne Bild (Logarithmen, Bruchterme): Beschriftung links, Formel rechts, Ergebnis hervorgehoben
// Hinweis der Kontrolle (39c_check.js) in Warnfarbe, andere Hinweise gedämpft
function algHintCol(t, P) { return typeof JCheck !== 'undefined' && t === JCheck.MSG ? JCheck.WARN : P.muted; }
function algDrawSteps(res, w, h, P, fs) {
  const steps = res.steps, hints = res.hints || [];
  let size = fs * 1.9, rows, gap, lw, totalH, totalW;
  const label = (s) => { try { return (window.AI18N && AI18N.tr) ? AI18N.tr(s) : s; } catch (e) { return s; } };
  for (;;) {
    gap = size * 0.55;
    lw = 0; rows = steps.map(st => { const b = algMath(st.tex, size), lb = label(st.label || ''); lw = Math.max(lw, algMeasure(lb, size * 0.5)); return { b, lb, h: Math.max(b.a + b.d, size * 1.1) }; });
    totalH = rows.reduce((a, r) => a + r.h + gap, -gap) + (hints.length ? size * 0.5 * 1.6 * hints.length + gap : 0);
    totalW = lw + 24 + Math.max(...rows.map(r => r.b.w));
    if ((totalH <= h - 70 && totalW <= w - 60) || size <= 11) break;
    size -= 1;
  }
  const x0 = Math.max(20, (w - totalW) / 2), x1 = x0 + lw + 24;
  let y = Math.max(20, (h - totalH) / 2);
  algHl('fig', x0 - 10, y - 10, x0 + totalW + 14, y + rows.reduce((a, r) => a + r.h + gap, -gap) + 10);
  rows.forEach((r, i) => {
    const last = i === rows.length - 1;
    if (last) algHl('cap', x1 - 14, y - 10, x1 + r.b.w + 14, y + r.h + 10);
    if (last) { ctx.save(); ctx.fillStyle = algRgba(ALG_HUES[0], 0.1); ctx.strokeStyle = algRgba(ALG_HUES[0], 0.45); ctx.lineWidth = 1.5; const bx = x1 - 10, bw = r.b.w + 20; ctx.beginPath(); (ctx.roundRect ? ctx.roundRect(bx, y - 6, bw, r.h + 12, 8) : ctx.rect(bx, y - 6, bw, r.h + 12)); ctx.fill(); ctx.stroke(); ctx.restore(); }
    algDrawText(r.lb, x0 + lw, y + r.h / 2, size * 0.5, P.muted, 'right', 'middle');
    algDrawMath(steps[i].tex, x1, y + r.h / 2, size, last ? P.text : P.text, 'left', 'middle');
    y += r.h + gap;
  });
  hints.forEach((t, i) => { algDrawText(t, w / 2, y + size * 0.5 * 0.8 + i * size * 0.8, size * 0.5, algHintCol(t, P), 'center', 'middle'); });
}
// ── Szenen (Potenzen, Logarithmen, Bruchterme): Bausteine, Strecken, Klammern ─────
function algHueCol(P, h) { return h === undefined || h < 0 ? P.muted : ALG_HUES[h % 6]; }
function algDrawScene(res, w, h, P, fs) {
  const fig = res.fig, prims = fig.prims;
  const lineH = fs * 1.9;
  const sch = !!fig.schema;                                              // Potenzschema: braucht die ganze Höhe; die Ergebniszeile steht in der Karte
  const capB = res.caption && !sch ? algMath(res.caption, fs * 1.9) : null;
  const capH = sch ? 0 : capB ? Math.max(lineH, capB.a + capB.d + 14) : lineH;
  const padX = sch ? 24 : 40, padT = sch ? 30 : 46, padB = sch ? 18 : 34 + capH;
  const aw = Math.max(40, w - 2 * padX), ah = Math.max(40, h - padT - padB);
  const s = Math.min(aw / fig.W, ah / fig.H, fs * 4.4);
  const ox = padX + (aw - fig.W * s) / 2 - fig.X0 * s, oy = padT + (ah - fig.H * s) / 2 - fig.Y0 * s;
  const X = x => ox + x * s, Y = y => oy + y * s;
  const rrect = (x, y, rw, rh, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, rw, rh, r); else ctx.rect(x, y, rw, rh); };
  algHl('fig', X(fig.X0) - 8, Y(fig.Y0) - 8, X(fig.X0 + fig.W) + 8, Y(fig.Y0 + fig.H) + 8);
  if (fig.schema) ALG.sch = { x0: X(fig.X0) - 14, y0: Y(fig.Y0) - 30, x1: X(fig.X0 + fig.W) + 14, y1: Y(fig.Y0 + fig.H) + 30 };   // Potenzschema: Klick ins Bild deckt auf
  prims.forEach(p => { if (p.k === 'dot' && p.hue === 3 && ALG.hlS) ALG.hlS.pts.push({ id: 'sol', x: X(p.x), y: Y(p.y) }); });   // Lösungspunkt (Gleichungssysteme)
  // gefüllte Vielecke (z. B. Ebenen im Schrägbild)
  prims.forEach(p => {
    if (p.k !== 'fpoly' || p.pts.length < 3) return;
    const col = algHueCol(P, p.hue === undefined ? -1 : p.hue), base = col.startsWith('#') ? col : '#888888';
    ctx.save(); ctx.beginPath(); p.pts.forEach((q, i) => { if (i) ctx.lineTo(X(q[0]), Y(q[1])); else ctx.moveTo(X(q[0]), Y(q[1])); }); ctx.closePath();
    ctx.fillStyle = algRgba(base, (p.a === undefined ? 0.3 : p.a) * (P.dark ? 1.25 : 1)); ctx.fill();
    ctx.strokeStyle = algRgba(base, 0.85); ctx.lineWidth = 1.4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  });
  // Rahmen
  prims.forEach(p => {
    if (p.k !== 'rr') return;
    ctx.save(); ctx.setLineDash(p.dash ? [5, 4] : []); ctx.strokeStyle = algHueCol(P, p.hue === undefined ? -1 : p.hue); ctx.lineWidth = 1.4;
    rrect(X(p.x), Y(p.y), p.w * s, p.h * s, 8); ctx.stroke(); ctx.restore();
  });
  // Linien / Pfeile
  prims.forEach(p => {
    if (p.k !== 'line') return;
    const x1 = X(p.x1), y1 = Y(p.y1), x2 = X(p.x2), y2 = Y(p.y2), col = p.hue !== undefined ? algHueCol(P, p.hue) : P.line;
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = p.thick ? 2.6 : 1.3; ctx.setLineDash(p.dash ? [4, 4] : []); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
    if (p.arrow) {
      const ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - L * Math.cos(ang - 0.4), y2 - L * Math.sin(ang - 0.4)); ctx.lineTo(x2 - L * Math.cos(ang + 0.4), y2 - L * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  });
  // Kurven
  prims.forEach(p => {
    if (p.k !== 'curve' || p.pts.length < 2) return;
    const col = p.hue !== undefined ? algHueCol(P, p.hue) : P.line;
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = p.thick ? 2.8 : 1.6; ctx.setLineDash(p.dash ? [6, 5] : []); ctx.lineJoin = 'round'; ctx.beginPath();
    p.pts.forEach((q, i) => { if (i) ctx.lineTo(X(q[0]), Y(q[1])); else ctx.moveTo(X(q[0]), Y(q[1])); }); ctx.stroke(); ctx.restore();
  });
  // Bausteine
  prims.forEach(p => {
    if (p.k !== 'chip') return;
    const x = X(p.x), y = Y(p.y), cw = p.w * s, ch = p.h * s, col = algHueCol(P, p.hue);
    ctx.save();
    const cut = p.st === 'cut', fresh = p.st === 'new';
    rrect(x, y, cw, ch, Math.min(8, ch * 0.2));
    ctx.fillStyle = algRgba(col.startsWith('#') ? col : '#888888', cut ? 0.10 : fresh ? (P.dark ? 0.62 : 0.5) : (P.dark ? 0.5 : 0.36)); ctx.fill();
    ctx.setLineDash(fresh ? [5, 3] : []); ctx.strokeStyle = cut ? algRgba(col.startsWith('#') ? col : '#888888', 0.45) : col; ctx.lineWidth = fresh ? 2.2 : 1.5; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    let fz = Math.min(s * 0.6, fs * 1.7); const tex = p.s;
    while (fz > 8 && algMathW(tex, fz) > cw - 6) fz -= 1;
    algDrawMath(tex, x + cw / 2, y + ch / 2, fz, cut ? P.muted : P.text, 'center', 'middle');
    if (cut) { ctx.save(); ctx.strokeStyle = '#d9486b'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 3, y + ch - 3); ctx.lineTo(x + cw - 3, y + 3); ctx.stroke(); ctx.restore(); }
  });
  // Punkte
  prims.forEach(p => {
    if (p.k !== 'dot') return;
    const col = algHueCol(P, p.hue === undefined ? 0 : p.hue);
    ctx.save(); ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 6, 0, Math.PI * 2); ctx.fillStyle = p.open ? P.bg : col; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();
  });
  // Klammern
  prims.forEach(p => {
    if (p.k === 'br') {
      const xa = X(p.x1), xb = X(p.x2), y = Y(p.y), t = p.dir === 'd' ? -6 : 6;
      ctx.save(); ctx.strokeStyle = P.muted; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(xa, y + t); ctx.lineTo(xa, y); ctx.lineTo(xb, y); ctx.lineTo(xb, y + t); ctx.stroke(); ctx.restore();
      if (p.s) algDrawMath(p.s, (xa + xb) / 2, y + (p.dir === 'd' ? 5 : -5), fs * 1.15, P.text, 'center', p.dir === 'd' ? 'top' : 'bottom');
    } else if (p.k === 'vbr') {
      const ya = Y(p.y1), yb = Y(p.y2), x = X(p.x), t = p.dir === 'r' ? -6 : 6;
      ctx.save(); ctx.strokeStyle = P.muted; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + t, ya); ctx.lineTo(x, ya); ctx.lineTo(x, yb); ctx.lineTo(x + t, yb); ctx.stroke(); ctx.restore();
      if (p.s) algDrawMath(p.s, x + (p.dir === 'r' ? 7 : -7), (ya + yb) / 2, fs * 1.15, P.text, p.dir === 'r' ? 'left' : 'right', 'middle');
    }
  });
  // Texte. Ganze Beschriftungen überdecken sich nie – auch nicht auf dem Handy, wo der Massstab s klein wird, die Schrift aber nicht:
  //  · Legende (p.leg, Gleichungen in der Farbe ihrer Geraden/Ebenen): nebeneinander, wenn der Platz reicht, sonst untereinander
  //    mit festem Zeilenabstand in Pixeln (verankert an der untersten Zeile).
  //  · Danach der Reihe nach: zuerst farbige Texte (Legende, Lösung, Namen), dann graue (Achsenzahlen, Achsennamen). Liegt ein Text
  //    auf einem früheren, weicht er in kleinen Schritten aus; ein grauer ohne freien Platz fällt weg.
  const kS = sch ? Math.max(0.7, Math.min(1, s / 27)) : 1;               // Potenzschema im kleinen Massstab (Handy): Schrift geht ein Stück mit
  const TX = prims.filter(p => p.k === 'text').map((p, i) => ({ p, i, x: X(p.x), y: Y(p.y), fz: (p.big ? Math.min(fs * 2, Math.max(fs * 1.2, s * 0.8)) : p.emph ? fs * 1.6 : fs * 1.15) * kS }));
  const tRect = (t, dx, dy) => { const b = algMath(t.p.s, t.fz), x = t.x + dx, y = t.y + dy, x0 = t.p.ax === 'l' ? x : t.p.ax === 'r' ? x - b.w : x - b.w / 2, y0 = t.p.ay === 't' ? y : t.p.ay === 'b' ? y - b.a - b.d : y - (b.a + b.d) / 2; return [x0, y0, x0 + b.w, y0 + b.a + b.d]; };
  { const LG = TX.filter(t => t.p.leg !== undefined).sort((a, b) => a.p.leg - b.p.leg);
    if (LG.length > 1) {
      const R = LG.map(t => tRect(t, 0, 0)), lh = Math.max(...R.map(r => r[3] - r[1])) + 5; let clash = false;
      for (let a = 0; a < R.length && !clash; a++) for (let b = a + 1; b < R.length; b++) if (R[a][0] < R[b][2] + 10 && R[b][0] < R[a][2] + 10 && R[a][1] < R[b][3] + 2 && R[b][1] < R[a][3] + 2) { clash = true; break; }
      if (clash) { const x0 = Math.max(4, Math.min(...LG.map(t => t.x), w - 4 - Math.max(...R.map(r => r[2] - r[0])))), yb = Math.max(...LG.map(t => t.y)), n = LG.length; LG.forEach((t, k) => { t.x = x0; t.y = Math.max(lh * (k + 0.6), yb - (n - 1 - k) * lh); }); }
    } }
  const done = [], tHit = r => done.some(q => r[0] < q[2] - 1 && q[0] < r[2] - 1 && r[1] < q[3] - 1 && q[1] < r[3] - 1);
  TX.slice().sort((a, b) => (a.p.muted ? 1 : 0) - (b.p.muted ? 1 : 0) || a.i - b.i).forEach(t => {
    let r = tRect(t, 0, 0); t.dx = 0; t.dy = 0; t.on = true;
    if (tHit(r)) { const st = (r[3] - r[1]) * 0.5; let ok = false;
      for (let k = 1; k <= 8 && !ok; k++) for (const u of [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1]]) { const c = tRect(t, u[0] * k * st, u[1] * k * st); if (!tHit(c) && c[0] >= 2 && c[2] <= w - 2 && c[1] >= 2 && c[3] <= h - capH - 2) { t.dx = u[0] * k * st; t.dy = u[1] * k * st; r = c; ok = true; break; } }
      if (!ok && t.p.muted) { t.on = false; return; } }
    done.push(r);
  });
  { const LG = TX.filter(t => t.on && t.p.leg !== undefined).map(t => tRect(t, t.dx, t.dy)); if (LG.length) algHl('leg', Math.min(...LG.map(r => r[0])) - 6, Math.min(...LG.map(r => r[1])) - 4, Math.max(...LG.map(r => r[2])) + 6, Math.max(...LG.map(r => r[3])) + 4); }
  TX.forEach(t => {
    if (!t.on) return; const p = t.p;
    const col = p.hue !== undefined ? algHueCol(P, p.hue) : (p.muted ? P.muted : P.text);
    const al = p.ax === 'l' ? 'left' : p.ax === 'r' ? 'right' : 'center', an = p.ay === 't' ? 'top' : p.ay === 'b' ? 'bottom' : 'middle';
    algDrawMath(p.s, t.x + t.dx, t.y + t.dy, t.fz, col, al, an);
  });
  if (!sch) algCap(res, w / 2, h - capH / 2 - 4, w - 28, fs * 1.9, P.text);
}
// ── Würfel (a+b)³: durchsichtig und drehbar ───────────────────────────
const ALG_VIEW0 = { yaw: -0.62, pitch: 0.42 };
const ALG_VIEW = { yaw: ALG_VIEW0.yaw, pitch: ALG_VIEW0.pitch };
function algCubeActive() { return algActive() && ALG.res && ALG.res.fig && ((ALG.mode === 'expand' && ALG.res.fig.cube) || (ALG.mode === 'sys' && ALG.res.fig.planes)); }
function algDrawCube(res, w, h, P, fs) {
  const fig = res.fig, C = fig.cube, lineH = fs * 1.9;
  const capB = res.caption ? algMath(res.caption, fs * 1.9) : null;
  const capH = capB ? Math.max(lineH, capB.a + capB.d + 14) : lineH;
  const legH = fig.legend ? fs * 2 : 0, mT = 14, mB = 14 + capH + legH;
  const aw = Math.max(40, w - 28), ah = Math.max(40, h - mT - mB);
  const L = C.a + C.b + C.e, c0 = L / 2;               // Würfelmitte (Drehzentrum)
  const R = Math.sqrt(3) * L / 2;                        // Umkugel → Grösse bleibt beim Drehen gleich
  const sc = Math.min(aw, ah) / 2 * 0.94 / R, cx = w / 2, cy = mT + ah / 2;
  algHl('fig', cx - R * sc * 0.86, cy - R * sc * 0.86, cx + R * sc * 0.86, cy + R * sc * 0.86);
  const cy_ = Math.cos(ALG_VIEW.yaw), sy_ = Math.sin(ALG_VIEW.yaw), cp = Math.cos(ALG_VIEW.pitch), sp = Math.sin(ALG_VIEW.pitch);
  const tr = (x, y, z) => {                              // Welt → Bild (x rechts, y Tiefe, z oben)
    const X = x - c0, Y = y - c0, Z = z - c0;
    const X1 = X * cy_ - Y * sy_, Y1 = X * sy_ + Y * cy_;
    return { x: cx + X1 * sc, y: cy - (Z * cp + Y1 * sp) * sc, d: Y1 * cp - Z * sp };
  };
  const trn = (x, y, z) => {                             // Richtungsvektor (ohne Verschiebung)
    const X1 = x * cy_ - y * sy_, Y1 = x * sy_ + y * cy_;
    return { x: X1, u: z * cp + Y1 * sp, d: Y1 * cp - z * sp };
  };
  const faces = [];
  const LIGHT = (() => { const v = [-0.35, -0.55, 0.75], m = Math.hypot(...v); return v.map(q => q / m); })();
  C.blocks.forEach(B => {
    const x0 = B.x0, x1 = B.x0 + B.dx, y0 = B.y0, y1 = B.y0 + B.dy, z0 = B.z0, z1 = B.z0 + B.dz;
    const V = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    const F = [[[0, 3, 2, 1], [0, 0, -1]], [[4, 5, 6, 7], [0, 0, 1]], [[0, 1, 5, 4], [0, -1, 0]], [[2, 3, 7, 6], [0, 1, 0]], [[1, 2, 6, 5], [1, 0, 0]], [[3, 0, 4, 7], [-1, 0, 0]]];
    F.forEach(([idx, n]) => {
      const pts = idx.map(i => tr(V[i][0], V[i][1], V[i][2]));
      const nn = trn(n[0], n[1], n[2]);                  // Normale in Betrachterkoordinaten (d<0 → zeigt zum Betrachter)
      const dep = pts.reduce((a, q) => a + q.d, 0) / 4;
      const lam = Math.abs(nn.x * LIGHT[0] + nn.u * LIGHT[2] + nn.d * LIGHT[1]);
      faces.push({ pts, dep, hue: B.nb, shade: -0.28 + lam * 0.5, front: nn.d < 0 });
    });
  });
  faces.sort((p, q) => q.dep - p.dep);                   // hinten zuerst
  const A = P.dark ? 0.42 : 0.38;
  const rgba = (hex, f, a) => algShade(hex, f).replace('rgb(', 'rgba(').replace(')', ',' + a + ')');
  ctx.save(); ctx.lineJoin = 'round';
  faces.forEach(f => {
    ctx.beginPath(); f.pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath();
    ctx.fillStyle = rgba(ALG_HUES[f.hue % 6], f.shade, f.front ? A + 0.1 : A - 0.08); ctx.fill();
    ctx.strokeStyle = P.dark ? (f.front ? 'rgba(235,240,250,.55)' : 'rgba(235,240,250,.25)') : (f.front ? 'rgba(30,41,59,.65)' : 'rgba(30,41,59,.28)');
    ctx.lineWidth = f.front ? 1.2 : 0.9; ctx.stroke();
  });
  ctx.restore();
  const baseY = mT + ah;
  if (fig.legend) {
    const items = fig.legend, ws = items.map(it => algMathW(algLabelTex(it.s), fs * 1.2) + fs * 1.6 + 14);
    let total = ws.reduce((a, b) => a + b, 0), x = (w - total) / 2;
    items.forEach((it, i) => {
      ctx.fillStyle = rgba(ALG_HUES[it.hue % 6], 0, 0.55); ctx.fillRect(x, baseY + fs * 0.6, fs, fs);
      ctx.strokeStyle = ALG_HUES[it.hue % 6]; ctx.lineWidth = 1.2; ctx.strokeRect(x, baseY + fs * 0.6, fs, fs);
      algDrawMath(algLabelTex(it.s), x + fs * 1.4, baseY + fs * 1.1, fs * 1.2, P.text, 'left', 'middle');
      x += ws[i];
    });
  }
  algCap(res, w / 2, h - capH / 2 - 4, w - 28, fs * 1.9, P.text);
}
(function () {   // Drehen per Maus/Finger; muss vor dem Sperr-Block unten registriert werden
  const cv = document.getElementById('canvas'); if (!cv) return;
  const blocked = () => typeof pointerMode !== 'undefined' && pointerMode;
  let drag = null;
  const redraw = () => { if (typeof scheduleDraw === 'function') scheduleDraw(); };
  const begin = (x, y, e) => { drag = { x, y }; cv.style.cursor = 'grabbing'; e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
  const move = (x, y) => {
    if (!drag) return;
    ALG_VIEW.yaw += (x - drag.x) * 0.011;
    ALG_VIEW.pitch = Math.max(-1.5, Math.min(1.5, ALG_VIEW.pitch + (y - drag.y) * 0.011));
    drag.x = x; drag.y = y; redraw();
  };
  const end = () => { if (drag) { drag = null; cv.style.cursor = algCubeActive() ? 'grab' : ''; } };
  cv.addEventListener('mousedown', e => { if (e.button !== 0 || !algCubeActive() || blocked()) return; begin(e.clientX, e.clientY, e); }, { capture: true, passive: false });
  window.addEventListener('mousemove', e => { if (drag) { move(e.clientX, e.clientY); e.preventDefault(); } }, true);
  window.addEventListener('mouseup', end, true);
  cv.addEventListener('mousemove', e => { if (!drag) cv.style.cursor = algCubeActive() && !blocked() ? 'grab' : ''; }, { capture: true, passive: true });
  cv.addEventListener('dblclick', e => { if (!algCubeActive() || blocked()) return; ALG_VIEW.yaw = ALG_VIEW0.yaw; ALG_VIEW.pitch = ALG_VIEW0.pitch; redraw(); e.stopImmediatePropagation(); e.preventDefault(); }, { capture: true, passive: false });
  cv.addEventListener('touchstart', e => { if (!algCubeActive() || blocked() || e.touches.length !== 1) return; begin(e.touches[0].clientX, e.touches[0].clientY, e); }, { capture: true, passive: false });
  cv.addEventListener('touchmove', e => { if (!drag) return; if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY); e.stopImmediatePropagation(); e.preventDefault(); }, { capture: true, passive: false });
  ['touchend', 'touchcancel'].forEach(ev => cv.addEventListener(ev, e => { if (drag) { end(); e.stopImmediatePropagation(); } }, { capture: true, passive: false }));
})();

// ── Pascal'sches Dreieck: Klick auf eine Zeile zeigt (a + b)ⁿ zu dieser Zeile ─────────
function algPascalOn() { if (algActive() && ALG.mode === 'binom' && ALG.pyrHit && ALG.res && ALG.res.ok && ALG.res.fig && ALG.res.fig.pyr) return true; return algActive() && ALG.mode === 'binom' && !!ALG.pas && !!(ALG.res && ALG.res.ok && ALG.res.fig && ALG.res.fig.prims && ALG.res.fig.prims[0] && ALG.res.fig.prims[0].k === 'cellnum'); }
function algPascalRowAt(x, y) {                                         // Canvas-Koordinaten → Zeile n oder −1
  if (!algPascalOn()) return -1;
  if (ALG.res && ALG.res.fig && ALG.res.fig.pyr) { const h = (ALG.pyrHit || []).find(q => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1); return h ? h.m : -1; }   // Pascal-Pyramide: Klick auf eine Schicht
  const g = ALG.pas, row = Math.round((y - g.oy) / (0.9 * g.s));
  if (row < 1 || row > g.N || Math.abs(y - (g.oy + row * 0.9 * g.s)) > 0.42 * g.s) return -1;   // Zeile 0 gehört zu (a + b)⁰ = 1: keine Formel
  return x >= g.ox - (row / 2 + 1.4) * g.s && x <= g.ox + (row / 2 + 0.6) * g.s ? row : -1;   // Zellen und «n=…» davor
}
function algPascalPick(n) {
  if (!(n >= 0 && n <= 12)) return false;
  const old = ALG.text, m = /^(.*\))\s*\^\s*\{?\(?\s*\d+\s*\)?\}?\s*$/.exec(old);   // Summe behalten, nur die Hochzahl wechseln
  const tryText = t => { ALG.text = t; let r = null; try { r = algRecompute(); } catch (e) { r = null; } return !!(r && r.ok && r.kind === 'binom' && r.n === n); };
  if (!(m && tryText(m[1] + '^' + n)) && !tryText('(a+b)^' + n)) { ALG.text = old; algRecompute(); return false; }
  ALG.anim = null; algRefresh(true); algCommit(); return true;
}
// Potenzschema: nächsten Schritt aufdecken (dir = 1) oder alles wieder verdecken (dir = 0)
function algSchemaStep(dir) {
  if (!algSchemaOn()) return false;
  const sc = (ALG.res && ALG.res.schema) || { k: 0, kMax: 0 }, k = dir ? Math.min(sc.kMax, sc.k + 1) : 0;
  if (k === sc.k) return false;
  ALG.opt.pk = k; algChanged(false); return true;
}
function algSchemaHit(x, y) { const g = ALG.sch; return algActive() && algSchemaOn() && !!g && x >= g.x0 && x <= g.x1 && y >= g.y0 && y <= g.y1; }
(function () {
  const cv = typeof document !== 'undefined' ? document.getElementById('canvas') : null; if (!cv) return;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('click', e => { const q = pos(e); if (!algSchemaHit(q[0], q[1])) return; e.stopImmediatePropagation(); e.preventDefault(); algSchemaStep(1); }, true);
  cv.addEventListener('mousemove', e => { if (!algActive() || !algSchemaOn()) { if (ALG.schCur) { ALG.schCur = false; cv.style.cursor = ''; } return; } const q = pos(e), on = algSchemaHit(q[0], q[1]) && !!(ALG.res && ALG.res.schema && ALG.res.schema.k < ALG.res.schema.kMax); if (on !== !!ALG.schCur) { ALG.schCur = on; cv.style.cursor = on ? 'pointer' : ''; } }, { capture: true, passive: true });
})();
(function () {
  const cv = typeof document !== 'undefined' ? document.getElementById('canvas') : null; if (!cv) return;
  const at = e => { const r = cv.getBoundingClientRect(); return algPascalRowAt(e.clientX - r.left, e.clientY - r.top); };
  const hover = row => { if (row === ALG.pasHover) return; ALG.pasHover = row; if (typeof scheduleDraw === 'function') scheduleDraw(); };
  cv.addEventListener('click', e => { if (!algPascalOn()) return; const row = at(e); if (row < 0) return; e.stopImmediatePropagation(); e.preventDefault(); algPascalPick(row); }, true);
  cv.addEventListener('mousemove', e => { if (!algPascalOn()) { if (ALG.pasHover >= 0) hover(-1); return; } const row = at(e); cv.style.cursor = row >= 0 ? 'pointer' : ''; hover(row); }, { capture: true, passive: true });
  cv.addEventListener('mouseleave', () => hover(-1), { passive: true });
})();

// ── Pascal-Pyramide (tr114): oben die Schichten 0 … N zum Anklicken und das Feld des allgemeinen Falls, darunter die Schicht n gross ──
function algDrawPyr(res, w, h, P, fs) {
  const fig = res.fig, n = fig.n, N = fig.N, BIN = !!res.capBin;
  ALG.pas = null; ALG.pyrHit = [];
  const CL = res.caption ? algCapLines(res.caption, w - 28, fs * 1.9) : null;
  const capB = CL ? algMath(CL.lines[0], CL.size) : null, lh = capB ? capB.a + capB.d + CL.size * 0.5 : 0;
  const capH = capB ? capB.a + capB.d + (CL.lines.length - 1) * lh + 14 : fs * 1.9;
  const mL = 14, aw = w - 28, top = 14, ah = Math.max(60, h - top - capH - 14);
  const round = (x, y, ww, hh, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, ww, hh, r); else ctx.rect(x, y, ww, hh); };
  const fit = (tex, size, maxW, maxH) => { let z = size; while (z > 6 && (algMathW(tex, z) > maxW || (b => b.a + b.d)(algMath(tex, z)) > maxH)) z -= 0.5; return z; };
  // Streifen mit den Schichten
  const genTex = '\\binom{n}{i,j,k}', gap = 0.9;
  let units = 0; for (let m = 0; m <= N; m++) units += m + 1 + gap;
  const gwMin = fs * 3.8, c0 = Math.max(6, Math.min((aw - gwMin) / units, fs * 1.9, (ah * 0.3) / ((N + 1) * 0.87 + 1.2))), gw = Math.max(gwMin, 3 * c0);
  const labH = Math.min(fs * 0.9, c0 * 0.7) * 1.5, stripB = top + (N + 1) * 0.87 * c0;   // Unterkante der Schichten
  const used = (() => { let u = 0; for (let m = 0; m <= N; m++) u += (m + 1) * c0 + (m < N ? gap * c0 : 0); return u + gap * c0 + gw; })();
  let x = mL + (aw - used) / 2;
  for (let m = 0; m <= N; m++) {
    const L = fig.layers[m], wL = (m + 1) * c0, sel = m === n, hov = m === ALG.pasHover && !sel;
    for (let r = 0; r <= m; r++) for (let t = 0; t <= r; t++) {
      const cx = x + wL / 2 + (t - r / 2) * c0, cy = stripB - (m - r) * 0.87 * c0 - c0 / 2;
      round(cx - c0 * 0.45, cy - c0 * 0.4, c0 * 0.9, c0 * 0.8, Math.min(4, c0 * 0.2));
      ctx.fillStyle = sel ? algRgba(ALG_HUES[0], P.dark ? 0.7 : 0.55) : hov ? algRgba(ALG_HUES[0], 0.25) : algRgba(ALG_HUES[0], 0.07); ctx.fill();
      ctx.strokeStyle = sel || hov ? ALG_HUES[0] : (P.dark ? '#3a4050' : '#d5dae3'); ctx.lineWidth = sel ? 1.4 : 1; ctx.stroke();
      if (c0 >= 15) { const tx = String(L[r][t]), z = Math.min(c0 * 0.42, (c0 * 0.82) / Math.max(1, tx.length * 0.6)); algDrawText(tx, cx, cy, z, sel ? P.text : P.muted, 'center', 'middle', sel); }
    }
    algDrawText('n=' + m, x + wL / 2, stripB + labH * 0.55, Math.min(fs * 0.85, c0 * 0.7), sel ? P.text : P.muted, 'center', 'middle', sel);
    ALG.pyrHit.push({ m, x0: x - c0 * 0.3, y0: stripB - (m + 1) * 0.87 * c0 - 4, x1: x + wL + c0 * 0.3, y1: stripB + labH });
    x += wL + gap * c0;
  }
  { // Feld des allgemeinen Falls
    const gh = Math.max(c0 * 1.6, fs * 2.6, Math.min((N + 1) * 0.87 * c0, c0 * 2.4)), gx = x, gy = stripB - gh;
    round(gx, gy, gw, gh, 6); ctx.fillStyle = algRgba(ALG_HUES[1], 0.1); ctx.fill(); ctx.setLineDash([4, 3]); ctx.strokeStyle = algRgba(ALG_HUES[1], 0.85); ctx.lineWidth = 1.3; ctx.stroke(); ctx.setLineDash([]);
    algDrawMath(genTex, gx + gw / 2, gy + gh / 2, fit(genTex, fs * 1.4, gw - 8, gh - 6), P.text, 'center', 'middle');
    algDrawMath('n', gx + gw / 2, stripB + labH * 0.55, Math.min(fs * 0.95, Math.max(c0 * 0.75, fs * 0.7)), P.text, 'center', 'middle');
    algHl('gen', gx - 4, gy - 4, gx + gw + 4, stripB + labH);
  }
  algHl('fig', mL + (aw - used) / 2 - c0 * 0.4, top - 4, mL + (aw + used) / 2 - gw - gap * c0 + c0 * 0.4, stripB + labH);
  // Schicht n gross
  const y0 = stripB + labH + fs * 1.2, hm = top + ah - y0 - fs * 1.6, L = fig.layers[n];
  const lbW = algMathW('a^{' + n + '}', fs * 1.3) + 12;
  const rightTex = r => '= ' + AlgCore.binom(n, r) + '\\cdot(' + AlgCore.pascalRow(r).join(',\\,') + ')';
  let S = Math.max(14, Math.min(hm / ((n + 1) * 0.87 + 0.2), (aw - 2 * lbW) / (n + 1.2), fs * (BIN ? 5.8 : 4.4)));
  const rW = Math.max(...L.map((q, r) => algMathW(rightTex(r), Math.min(fs * 1.05, S * 0.36))));
  const showR = (n + 1) * S / 2 + rW + 24 <= aw / 2;                       // Zeile r = C(n, r) · Zeile r des Pascal-Dreiecks, wenn Platz ist
  const ox = mL + aw / 2 - (showR ? Math.min(rW / 2, aw / 2 - (n + 1) * S / 2 - lbW) : 0), oy = y0 + S * 0.45;
  for (let r = 0; r <= n; r++) {
    const cy = oy + r * 0.87 * S;
    for (let t = 0; t <= r; t++) {
      const cx = ox + (t - r / 2) * S, e = [n - r, r - t, t];
      round(cx - S * 0.45, cy - S * 0.4, S * 0.9, S * 0.8, 6); ctx.fillStyle = algRgba(ALG_HUES[0], P.dark ? 0.55 : 0.4); ctx.fill(); ctx.strokeStyle = ALG_HUES[0]; ctx.lineWidth = 1.6; ctx.stroke();
      if (BIN) { const tx = '\\binom{' + n + '}{' + e.join(',') + '}'; algDrawMath(tx, cx, cy, fit(tx, S * 0.42, S * 0.84, S * 0.74), P.text, 'center', 'middle'); }
      else { const tx = String(L[r][t]), z = Math.min(S * 0.42, fs * 1.6, (S * 0.84) / Math.max(1, tx.length * 0.62)); algDrawText(tx, cx, cy, z, P.text, 'center', 'middle', true); }
    }
    algDrawMath('a^{' + (n - r) + '}', ox - (r / 2 + 0.5) * S - 8, cy, Math.min(fs * 1.2, S * 0.4), P.muted, 'right', 'middle');
    if (showR) algDrawMath(rightTex(r), ox + (r / 2 + 0.5) * S + 10, cy, Math.min(fs * 1.05, S * 0.36), P.muted, 'left', 'middle');
  }
  if (n > 0) { const yb = oy + n * 0.87 * S + S * 0.62, zb = Math.min(fs * 1.2, S * 0.4); algDrawMath('b^{' + n + '}', ox - n / 2 * S, yb, zb, P.muted, 'center', 'top'); algDrawMath('c^{' + n + '}', ox + n / 2 * S, yb, zb, P.muted, 'center', 'top'); }
  algHl('lay', ox - (n / 2 + 0.55) * S, oy - S * 0.48, ox + (n / 2 + 0.55) * S, oy + (n * 0.87 + 0.48) * S);
  // Ergebniszeile
  if (CL) {
    const yc = h - capH / 2 - 4 - (CL.lines.length - 1) * lh / 2; let wMax = 0;
    CL.lines.forEach((l, q) => { const b = algDrawMath(l, w / 2, yc + q * lh, CL.size, P.text, 'center', 'middle'); wMax = Math.max(wMax, b.w); });
    algHl('cap', w / 2 - wMax / 2 - 8, yc - lh / 2, w / 2 + wMax / 2 + 8, yc + (CL.lines.length - 0.5) * lh);
  }
}
function algDrawFigure(res, w, h, P, fs) {
  if (res.fig && res.fig.pyr) return algDrawPyr(res, w, h, P, fs);
  ALG.pyrHit = null;
  if (res.fig && res.fig.planes && typeof AlgMore !== 'undefined' && AlgMore.Sys) {
    const f = AlgMore.Sys.planesFig(res.fig.planes, ALG_VIEW.yaw, ALG_VIEW.pitch);
    return algDrawScene(Object.assign({}, res, { fig: f }), w, h, P, fs);
  }
  if (res.fig && res.fig.scene) return algDrawScene(res, w, h, P, fs);
  if (res.fig && res.fig.cube) return algDrawCube(res, w, h, P, fs);
  const fig = res.fig, prims = fig.prims;
  const lineH = fs * 1.9;
  // Ränder je nach Beschriftungen
  const widest = dock => Math.max(0, ...prims.filter(p => p.k === 'text' && p.dock === dock).map(p => algMathW(algLabelTex(p.s), fs * 1.25)));
  const has = dock => prims.some(p => p.k === 'text' && p.dock === dock);
  let mL = has('left') ? widest('left') + 16 : 14, mR = has('right') ? widest('right') + 16 : 14;
  const tallest = dock => Math.max(0, ...prims.filter(p => p.k === 'text' && p.dock === dock).map(p => { const b = algMath(algLabelTex(p.s), fs * 1.25); return b.a + b.d; }));
  const CL = res.kind === 'binom' && res.caption ? algCapLines(res.caption, w - 28, fs * 1.9) : null;   // binomischer Lehrsatz: lange Ergebniszeile auf mehrere Zeilen
  const capB = res.caption ? algMath(CL ? CL.lines[0] : res.caption, CL ? CL.size : fs * 1.9) : null;
  const capH = capB ? Math.max(lineH, (capB.a + capB.d) * (CL ? CL.lines.length : 1) + (CL ? (CL.lines.length - 1) * CL.size * 0.5 : 0) + 14) : lineH;
  let mT = has('top') ? Math.max(fs + 18, tallest('top') + 14) : 14, mB = (has('bottom') ? Math.max(fs + 18, tallest('bottom') + 14) : 14) + capH + (fig.legend ? fs * 2 : 0);
  mL = Math.min(mL, w * 0.3); mR = Math.min(mR, w * 0.3);
  const aw = Math.max(40, w - mL - mR), ah = Math.max(40, h - mT - mB);
  const kind = prims.length && prims[0].k;
  let s, ox, oy;
  if (fig.prims[0] && fig.prims[0].k === 'cellnum') {
    const bw = 1.0, bh = 0.9;
    const rows = fig.N + (fig.gen ? 2 : 1), cols = fig.N + (fig.gen ? 2 : 1);   // mit der Zeile des allgemeinen Falls eine Zeile und eine Spalte mehr
    s = Math.min(aw / (cols + 1.7), ah / (rows * bh + 0.2));               // links und rechts Platz für «n=…»
    ox = mL + aw / 2; oy = mT + (ah - rows * bh * s) / 2 + bh * s / 2;
    ALG.pas = { ox, oy, s, N: fig.N, n: fig.n };                          // Lage des Dreiecks: Klick auf eine Zeile (algPascalRowAt)
    { const R = fig.N + (fig.gen ? 1 : 0); algHl('fig', ox - (R / 2 + 1.35) * s, oy - 0.5 * s, ox + (R / 2 + 0.6) * s, oy + (R * bh + 0.5) * s); }
    algHl('row', ox - (fig.n / 2 + 1.35) * s, oy + (fig.n * bh - 0.44) * s, ox + (fig.n / 2 + 0.6) * s, oy + (fig.n * bh + 0.44) * s);
    prims.forEach(p => {                                                   // Zeile des allgemeinen Falls: Binomialkoeffizienten, gestrichelt in der zweiten Farbe
      if (p.k !== 'cellgen') return;
      const cx = ox + p.x * s, cy = oy + p.y * s, cw = s * 0.9, ch = s * 0.72;
      if (!p.dots) {
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 6); else ctx.rect(cx - cw / 2, cy - ch / 2, cw, ch);
        ctx.fillStyle = algRgba(ALG_HUES[1], 0.1); ctx.fill(); ctx.setLineDash([4, 3]); ctx.strokeStyle = algRgba(ALG_HUES[1], 0.85); ctx.lineWidth = 1.3; ctx.stroke(); ctx.setLineDash([]);
      }
      let fz = Math.min(fs * 1.7, s * 0.46); while (fz > 7 && (algMathW(p.s, fz) > cw - 6 || (b => b.a + b.d)(algMath(p.s, fz)) > ch - 4)) fz -= 0.5;
      algDrawMath(p.s, cx, cy, fz, P.text, 'center', 'middle');
    });
    prims.forEach(p => {
      if (p.k !== 'cellnum') return;
      const cx = ox + p.x * s, cy = oy + p.y * s, cw = s * 0.9, ch = s * 0.72;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 6); else ctx.rect(cx - cw / 2, cy - ch / 2, cw, ch);
      if (p.hi) { ctx.fillStyle = algRgba(ALG_HUES[0], P.dark ? 0.7 : 0.6); ctx.fill(); ctx.strokeStyle = ALG_HUES[0]; ctx.lineWidth = 2; }
      else if (p.row === ALG.pasHover) { ctx.fillStyle = algRgba(ALG_HUES[0], 0.2); ctx.fill(); ctx.strokeStyle = algRgba(ALG_HUES[0], 0.8); ctx.lineWidth = 1.4; }   // Zeile unter der Maus: anklickbar
      else { ctx.fillStyle = algRgba(ALG_HUES[0], p.row < fig.n ? 0.07 : 0.03); ctx.fill(); ctx.strokeStyle = P.dark ? '#3a4050' : '#d5dae3'; ctx.lineWidth = 1; }
      ctx.stroke();
      const fz = Math.min(s * 0.38, fs * (p.hi ? 1.5 : 1.15), (cw - 4) / Math.max(1, String(p.s).length * 0.62));
      algDrawText(p.s, cx, cy, fz, p.hi ? P.text : P.muted, 'center', 'middle', p.hi);
    });
    // Zeilennummern am linken Rand
    for (let r = 0; r <= fig.N; r++) algDrawText('n=' + r, ox - (r / 2 + 0.75) * s, oy + r * 0.9 * s, Math.min(fs * 0.85, s * 0.3), r === fig.n ? P.text : P.muted, 'right', 'middle', r === fig.n);
    if (fig.gen) { const G = fig.N + 1; algDrawMath('n', ox - (G / 2 + 0.75) * s, oy + G * 0.9 * s, Math.min(fs * 0.95, s * 0.34), P.text, 'right', 'middle'); algHl('gen', ox - (G / 2 + 1.0) * s, oy + (G * bh - 0.44) * s, ox + (G / 2 + 0.5) * s, oy + (G * bh + 0.44) * s); }
  } else if (prims[0] && prims[0].k === 'poly') {
    s = Math.min(aw / fig.W, ah / fig.H); ox = mL + (aw - fig.W * s) / 2 - fig.X0 * s; oy = mT + (ah - fig.H * s) / 2 - fig.Y0 * s;
    algHl('fig', ox + fig.X0 * s - 6, oy + fig.Y0 * s - 6, ox + (fig.X0 + fig.W) * s + 6, oy + (fig.Y0 + fig.H) * s + 6);
    prims.forEach(p => {
      if (p.k !== 'poly') return;
      const base = ALG_HUES[p.hue % 6], shade = [0, 0.28, -0.22][p.shade];
      ctx.beginPath(); p.pts.forEach((q, i) => { const X = ox + q[0] * s, Y = oy + q[1] * s; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.closePath();
      ctx.fillStyle = algShade(base, shade); ctx.fill();
      ctx.strokeStyle = P.dark ? 'rgba(0,0,0,.65)' : 'rgba(30,41,59,.75)'; ctx.lineWidth = 1.2; ctx.stroke();
    });
  } else {
    s = Math.min(aw / fig.W, ah / fig.H); ox = mL + (aw - fig.W * s) / 2; oy = mT + (ah - fig.H * s) / 2;
    algHl('fig', ox - 4, oy - 4, ox + fig.W * s + 4, oy + fig.H * s + 4);
    const anim = fig.complete && ALG.anim && !ALG._exporting && algDrawCompleteAnim(res, ALG.anim.u, mL, mT, aw, ah, P, fs);
    // erst Flächen, dann Texte
    if (!anim) prims.forEach(p => {
      if (p.k !== 'rect') return;
      const x = ox + p.x * s, y = oy + p.y * s, rw = p.w * s, rh = p.h * s;
      if (rw < 0.5 || rh < 0.5) return;
      const col = ALG_HUES[p.hue % 6] || ALG_HUES[0];
      if (p.outline) { ctx.strokeStyle = P.line; ctx.lineWidth = 2; ctx.strokeRect(x, y, rw, rh); return; }
      if (p.ghost || p.fresh) {
        ctx.fillStyle = algRgba(col, p.fresh ? 0.16 : 0.08); ctx.fillRect(x, y, rw, rh);
        ctx.setLineDash([6, 4]); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(x, y, rw, rh); ctx.setLineDash([]);
      } else {
        ctx.fillStyle = algRgba(col, p.neg ? P.alpha * 0.45 : P.alpha); ctx.fillRect(x, y, rw, rh);
        if (p.neg) algHatch(x, y, rw, rh, algRgba(col, 0.95), 7);
        ctx.strokeStyle = p.neg ? col : P.line; ctx.lineWidth = p.tile ? 1.1 : 1.6; ctx.strokeRect(x, y, rw, rh);
      }
      if (p.label) {
        // Beschriftung ggf. in einem Teilbereich (lbox), z. B. wenn sich Flächen überlagern
        let lx = x, ly = y, lw = rw, lh = rh;
        if (p.lbox) { lx = ox + p.lbox[0] * s; ly = oy + p.lbox[1] * s; lw = p.lbox[2] * s; lh = p.lbox[3] * s; }
        let fz = Math.min(fs * 1.25, lh * 0.5);
        fz = Math.min(fs * 1.5, lh * 0.55); const ltex = algLabelTex(p.label);
        while (fz > 9 && algMathW(ltex, fz) > lw - 4) fz -= 1;
        if (fz >= 8 && algMathW(ltex, fz) < lw - 4) {
          // Beschriftung mit Hintergrundfahne für die Lesbarkeit auf schraffierten Flächen
          if (p.neg) { const bx = algMath(ltex, fz); ctx.fillStyle = P.dark ? 'rgba(22,24,29,.78)' : 'rgba(255,255,255,.82)'; ctx.fillRect(lx + lw / 2 - bx.w / 2 - 3, ly + lh / 2 - (bx.a + bx.d) / 2 - 2, bx.w + 6, bx.a + bx.d + 4); }
          algDrawMath(ltex, lx + lw / 2, ly + lh / 2, fz, P.text, 'center', 'middle');
        }
      }
    });
    if (!anim) prims.forEach(p => {
      if (p.k !== 'text') return;
      const x = ox + p.x * s, y = oy + p.y * s;
      if (p.big) { algDrawText(p.s, x, y, fs * 2.2, P.muted, 'center', 'middle'); return; }
      const fz = fs * 1.25, tx = algLabelTex(p.s);
      if (p.dock === 'top') algDrawMath(tx, x, y - 7, fz, P.text, 'center', 'bottom');
      else if (p.dock === 'left') algDrawMath(tx, x - 8, y, fz, P.text, 'right', 'middle');
      else if (p.dock === 'right') algDrawMath(tx, x + 8, y, fz, P.text, 'left', 'middle');
      else if (p.dock === 'bottom') algDrawMath(tx, x, y + 7, fz, P.text, 'center', 'top');
    });
  }
  // Legende (Würfel)
  const baseY = mT + ah;
  if (fig.legend) {
    const items = fig.legend, ws = items.map(it => algMathW(algLabelTex(it.s), fs * 1.2) + fs * 1.6 + 14);
    let total = ws.reduce((a, b) => a + b, 0), x = (w - total) / 2;
    items.forEach((it, i) => {
      ctx.fillStyle = ALG_HUES[it.hue % 6]; ctx.fillRect(x, baseY + fs * 0.6, fs, fs);
      algDrawMath(algLabelTex(it.s), x + fs * 1.4, baseY + fs * 1.1, fs * 1.2, P.text, 'left', 'middle');
      x += ws[i];
    });
  }
  // Rechnung unter dem Bild
  if (CL && CL.lines.length > 1) {
    const lh = capB.a + capB.d + CL.size * 0.5, y0 = h - capH / 2 - 4 - (CL.lines.length - 1) * lh / 2; let wMax = 0;
    CL.lines.forEach((l, q) => { const b = algDrawMath(l, w / 2, y0 + q * lh, CL.size, P.text, 'center', 'middle'); wMax = Math.max(wMax, b.w); });
    algHl('cap', w / 2 - wMax / 2 - 8, y0 - lh / 2, w / 2 + wMax / 2 + 8, y0 + (CL.lines.length - 0.5) * lh);
  } else algCap(res, w / 2, h - capH / 2 - 4, w - 28, fs * 1.9, P.text);
}

// ── LaTeX (TikZ) ─────────────────────────────────────────────────────
function algUniToTex(s) { return AlgCore.bigParens(algLabelTex(s)); }
// LaTeX mit dem Hinweis der Kontrolle (39c_check.js), falls eine zweite Rechnung nicht übereinstimmt
function algLatex() {
  const t = algLatexRaw(), r = ALG.res;
  return r && !r.error && r.check === 'fail' && typeof JCheck !== 'undefined' ? '\\emph{' + JCheck.MSG + '}\\par\n' + t : t;
}
function algLatexRaw() {
  if (!ALG.res) algRecompute();
  const res = ALG.res, f = x => { const r = Math.round(x * 1e3) / 1e3; return String(Object.is(r, -0) ? 0 : r); };
  const L = [];
  if (res.error) return '% ' + res.error;
  L.push('% Algebra aus J\\sqrt{10} — benötigt \\usepackage{tikz}, \\usetikzlibrary{patterns} und \\usepackage{cancel}');
  L.push('% ' + (res.lineTxt || ''));
  if (!res.fig) {
    if (res.steps && res.steps.length > 1) {
      L.push('\\[ \\begin{array}{l}');
      res.steps.forEach((st, i) => { L.push('  % ' + (st.label || '')); L.push('  ' + st.tex + (i < res.steps.length - 1 ? ' \\\\[4pt]' : '')); });
      L.push('\\end{array} \\]');
    } else L.push('\\[ ' + (res.caption || '') + ' \\]');
    return L.join('\n');
  }
  if (res.fig.pyr) {                                                       // Pascal-Pyramide: Schichten 0 … N klein, Schicht n gross
    const fig = res.fig, n = fig.n, N = fig.N, BIN = !!res.capBin, Lr = [];
    [0, 1].forEach(h => { const v = parseInt(ALG_HUES[h].slice(1), 16); Lr.push('\\definecolor{algH' + h + '}{RGB}{' + [v >> 16, (v >> 8) & 255, v & 255].join(',') + '}'); });
    const ux = Math.min(0.32, 15.5 / ((N + 1) * (N + 4) / 2 + 3));      // Breite des Streifens höchstens etwa 16 cm
    Lr.push('\\begin{tikzpicture}[x=' + f(ux) + 'cm, y=' + f(ux) + 'cm, font=\\tiny]');
    let x = 0; const bot = (N + 1) * 0.87;
    for (let m = 0; m <= N; m++) {
      for (let r = 0; r <= m; r++) for (let t = 0; t <= r; t++) Lr.push('\\node[draw=' + (m === n ? 'algH0, fill=algH0!35' : 'black!25') + ', rounded corners=1pt, minimum size=0.28cm, inner sep=0pt] at (' + f(x + (m + 1) / 2 + t - r / 2) + ',' + f(-(bot - (m - r) * 0.87)) + ') {' + (N <= 5 ? fig.layers[m][r][t] : '') + '};');
      Lr.push('\\node at (' + f(x + (m + 1) / 2) + ',' + f(-bot - 1) + ') {$n=' + m + '$};'); x += m + 2;
    }
    Lr.push('\\node[draw=algH1, dashed, fill=algH1!8, rounded corners=2pt] at (' + f(x + 1.5) + ',' + f(-bot + 1) + ') {$\\binom{n}{i,j,k}$}; \\node at (' + f(x + 1.5) + ',' + f(-bot - 1) + ') {$n$};');
    Lr.push('\\end{tikzpicture}\\par\\medskip');
    Lr.push('\\begin{tikzpicture}[x=' + (BIN ? 1.35 : 0.95) + 'cm, y=' + (BIN ? 1.35 : 0.95) + 'cm]');
    for (let r = 0; r <= n; r++) {
      for (let t = 0; t <= r; t++) Lr.push('\\node[draw=algH0, fill=algH0!30, thick, rounded corners=2pt, minimum width=' + (BIN ? '1.2' : '0.85') + 'cm, minimum height=' + (BIN ? '1.0' : '0.65') + 'cm] at (' + f(t - r / 2) + ',' + f(-r * 0.87) + ') {' + (BIN ? '$\\binom{' + n + '}{' + [n - r, r - t, t].join(',') + '}$' : fig.layers[n][r][t]) + '};');
      Lr.push('\\node[anchor=east] at (' + f(-r / 2 - 0.6) + ',' + f(-r * 0.87) + ') {$a^{' + (n - r) + '}$};');
      Lr.push('\\node[anchor=west, text=black!60] at (' + f(r / 2 + 0.6) + ',' + f(-r * 0.87) + ') {$=' + AlgCore.binom(n, r) + '\\cdot(' + AlgCore.pascalRow(r).join(',\\,') + ')$};');
    }
    if (n > 0) Lr.push('\\node at (' + f(-n / 2) + ',' + f(-n * 0.87 - 0.75) + ') {$b^{' + n + '}$}; \\node at (' + f(n / 2) + ',' + f(-n * 0.87 - 0.75) + ') {$c^{' + n + '}$};');
    Lr.push('\\node[anchor=north] at (0,' + f(-n * 0.87 - 1.3) + ') {$' + (res.capWrap ? algWrapTex(res.caption, res.capWrap + 2) : res.caption) + '$};');
    Lr.push('\\end{tikzpicture}');
    return L.concat(Lr).join('\n');
  }
  if (res.fig.planes && typeof AlgMore !== 'undefined' && AlgMore.Sys) return algSceneLatex(Object.assign({}, res, { fig: AlgMore.Sys.planesFig(res.fig.planes, ALG_VIEW.yaw, ALG_VIEW.pitch) }), f);
  if (res.fig.scene) return algSceneLatex(res, f);
  const fig = res.fig, prims = fig.prims;
  const isPascal = prims[0] && prims[0].k === 'cellnum', isPoly = prims[0] && prims[0].k === 'poly';
  const W = isPoly ? fig.W : fig.W, H = fig.H;
  const u = isPascal ? 0.95 : Math.min(8 / Math.max(W, 1e-6), 6 / Math.max(H, 1e-6));
  const usedHues = new Set(); prims.forEach(p => { if (p.hue !== undefined) usedHues.add(p.hue % 6); if (p.k === 'cellnum' && p.hi) usedHues.add(0); if (p.k === 'cellgen') usedHues.add(1); });   // Pascal: markierte Zellen in Farbe 0
  if (fig.legend) fig.legend.forEach(l => usedHues.add(l.hue % 6));
  usedHues.forEach(h => { const n = parseInt(ALG_HUES[h].slice(1), 16); L.push('\\definecolor{algH' + h + '}{RGB}{' + [n >> 16, (n >> 8) & 255, n & 255].join(',') + '}'); });
  L.push('\\begin{tikzpicture}[x=' + f(u) + 'cm, y=' + f(u) + 'cm, line cap=round, line join=round, font=\\small]');
  const ox = isPoly ? -fig.X0 : 0, oy = isPoly ? -fig.Y0 : 0;
  const P2 = (x, y) => '(' + f(x + ox) + ',' + f(-(y + oy)) + ')';
  prims.forEach(p => {
    if (p.k === 'rect') {
      if (p.outline) { L.push('\\draw[thick] ' + P2(p.x, p.y) + ' rectangle ' + P2(p.x + p.w, p.y + p.h) + ';'); return; }
      const hc = 'algH' + (p.hue % 6);
      let st;
      if (p.ghost || p.fresh) st = 'dashed, thick, draw=' + hc + ', fill=' + hc + '!' + (p.fresh ? 12 : 6);
      else if (p.neg) st = 'draw=' + hc + ', fill=' + hc + '!12, pattern=north east lines, pattern color=' + hc;
      else st = 'draw=black!70, fill=' + hc + '!45';
      L.push('\\draw[' + st + '] ' + P2(p.x, p.y) + ' rectangle ' + P2(p.x + p.w, p.y + p.h) + ';');
      if (p.label) {
        const lb = p.lbox || [p.x, p.y, p.w, p.h];
        if (lb[2] * u > 0.5 && lb[3] * u > 0.35) L.push('\\node[' + (p.neg ? 'fill=white, fill opacity=0.8, text opacity=1, inner sep=1pt' : '') + '] at ' + P2(lb[0] + lb[2] / 2, lb[1] + lb[3] / 2) + ' {$' + algUniToTex(p.label) + '$};');
      }
    } else if (p.k === 'text') {
      const anc = { top: 'south', left: 'east', right: 'west', bottom: 'north' }[p.dock] || 'center';
      L.push('\\node[anchor=' + anc + '] at ' + P2(p.x, p.y) + ' {$' + algUniToTex(p.s) + '$};');
    } else if (p.k === 'poly') {
      const hc = 'algH' + (p.hue % 6);
      const fillc = p.shade === 2 ? hc + '!80!black' : hc + '!' + (p.shade === 1 ? 35 : 60) + '!white';
      L.push('\\filldraw[fill=' + fillc + ', draw=black!70] ' + p.pts.map(q => P2(q[0], q[1])).join(' -- ') + ' -- cycle;');
    } else if (p.k === 'cellnum') {
      L.push('\\node[draw=' + (p.hi ? 'algH0' : 'black!25') + ', rounded corners=2pt, minimum width=0.85cm, minimum height=0.65cm, ' + (p.hi ? 'fill=algH0!30, thick' : '') + '] at ' + P2(p.x, p.y) + ' {' + p.s + '};');    } else if (p.k === 'cellgen') {
      L.push(p.dots ? '\\node at ' + P2(p.x, p.y) + ' {$\\dots$};' : '\\node[draw=algH1, dashed, fill=algH1!8, rounded corners=2pt, minimum width=0.85cm, minimum height=0.65cm, inner sep=1pt] at ' + P2(p.x, p.y) + ' {$\\scriptstyle ' + p.s + '$};');
    }
  });
  if (fig.legend) {
    let lx = 0; const ly = -(H + oy) - 0.8;
    fig.legend.forEach(l => { L.push('\\fill[algH' + (l.hue % 6) + '] (' + f(lx) + ',' + f(ly - 0.1) + ') rectangle (' + f(lx + 0.35) + ',' + f(ly + 0.25) + '); \\node[anchor=west] at (' + f(lx + 0.45) + ',' + f(ly + 0.08) + ') {$' + algUniToTex(l.s) + '$};'); lx += 2.6; });
  }
  L.push('\\node[anchor=north] at (' + f((isPascal ? 0 : W / 2) + ox) + ',' + f(-(H + oy) - (fig.legend ? 1.1 : 0.5)) + ') {$' + (res.kind === 'binom' && res.capWrap && res.caption ? algWrapTex(res.caption, res.capWrap + 2) : (res.caption || '')) + '$};');   // binomischer Lehrsatz: lange Zeile umbrechen
  L.push('\\end{tikzpicture}');
  return L.join('\n');
}
// TikZ für Szenen (Potenzen, Logarithmen, Bruchterme)
function algSceneLatex(res, f) {
  const fig = res.fig, prims = fig.prims, L = [];
  L.push('% Algebra aus J\\sqrt{10} — benötigt \\usepackage{tikz} und \\usepackage{amssymb}');
  L.push('% ' + (res.lineTxt || ''));
  const u = Math.min(0.85, 15 / fig.W, 8 / fig.H);
  const used = new Set(); prims.forEach(p => { if (p.hue !== undefined && p.hue >= 0) used.add(p.hue % 6); });
  used.forEach(h => { const n = parseInt(ALG_HUES[h].slice(1), 16); L.push('\\definecolor{algH' + h + '}{RGB}{' + [n >> 16, (n >> 8) & 255, n & 255].join(',') + '}'); });
  L.push('\\begin{tikzpicture}[x=' + f(u) + 'cm, y=' + f(u) + 'cm, line cap=round, line join=round, font=' + (u < 0.55 ? '\\scriptsize' : '\\small') + ']');
  const P2 = (x, y) => '(' + f(x - fig.X0) + ',' + f(-(y - fig.Y0)) + ')';
  const col = h => (h === undefined || h < 0 ? 'black!45' : 'algH' + (h % 6));
  // Legende (p.leg): Reicht der Platz nebeneinander nicht (geschätzte Textbreite in cm), stehen die Gleichungen untereinander
  const legPos = new Map();
  { const LG = prims.filter(p => p.k === 'text' && p.leg !== undefined).sort((a, b) => a.leg - b.leg);
    if (LG.length > 1) {
      const cw = u < 0.55 ? 0.155 : 0.19, lh = 0.46 / u;   // Zeichenbreite in cm, Zeilenabstand in Bildeinheiten
      const tl = t => String(t).replace(/\\quad/g, 'MM').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (m, a, b) => (a.length > b.length ? a : b)).replace(/\\[a-zA-Z]+/g, 'M').replace(/[{}^_\s]/g, '').length;
      const W = LG.map(p => tl(p.s) * cw / u); let clash = false;
      for (let a = 0; a < LG.length && !clash; a++) for (let b = a + 1; b < LG.length; b++) if (Math.abs(LG[a].y - LG[b].y) < lh * 0.95 && LG[a].x < LG[b].x + W[b] + 0.3 / u && LG[b].x < LG[a].x + W[a] + 0.3 / u) { clash = true; break; }
      if (clash) { const x0 = Math.min(...LG.map(p => p.x)), yb = Math.max(...LG.map(p => p.y)), n = LG.length; LG.forEach((p, k) => legPos.set(p, [x0, yb - (n - 1 - k) * lh])); }
    } }
  prims.forEach(p => {
    if (p.k === 'rr') L.push('\\draw[rounded corners=3pt, ' + (p.dash ? 'dashed, ' : '') + 'black!45] ' + P2(p.x, p.y) + ' rectangle ' + P2(p.x + p.w, p.y + p.h) + ';');
    else if (p.k === 'fpoly') { if (p.pts.length > 2) L.push('\\filldraw[fill=' + col(p.hue) + ', fill opacity=' + (p.a === undefined ? 0.3 : p.a) + ', draw=' + col(p.hue) + '] ' + p.pts.map(q => P2(q[0], q[1])).join(' -- ') + ' -- cycle;'); }
    else if (p.k === 'line') L.push('\\draw[' + (p.arrow ? '->, ' : '') + (p.thick ? 'thick, ' : '') + (p.dash ? 'dashed, ' : '') + (p.hue !== undefined ? col(p.hue) : 'black!70') + '] ' + P2(p.x1, p.y1) + ' -- ' + P2(p.x2, p.y2) + ';');
    else if (p.k === 'curve') { if (p.pts.length > 1) L.push('\\draw[' + (p.thick ? 'thick, ' : '') + (p.dash ? 'dashed, ' : '') + col(p.hue) + '] ' + p.pts.map((q, i) => (i ? ' -- ' : '') + P2(q[0], q[1])).join('') + ';'); }
    else if (p.k === 'chip') {
      const c = col(p.hue), cut = p.st === 'cut';
      L.push('\\node[draw=' + c + ', rounded corners=2pt, fill=' + c + '!' + (cut ? 10 : p.st === 'new' ? 40 : 28) + (p.st === 'new' ? ', dashed' : '') + ', minimum width=' + f(p.w * u) + 'cm, minimum height=' + f(u) + 'cm, inner sep=0pt' + (cut ? ', text=black!50' : '') + '] at ' + P2(p.x + p.w / 2, p.y + 0.5) + ' {$' + p.s + '$};');
      if (cut) L.push('\\draw[red!70!black, thick] ' + P2(p.x + 0.08, p.y + 0.92) + ' -- ' + P2(p.x + p.w - 0.08, p.y + 0.08) + ';');
    } else if (p.k === 'dot') L.push('\\filldraw[draw=' + col(p.hue === undefined ? 0 : p.hue) + ', fill=' + (p.open ? 'white' : col(p.hue === undefined ? 0 : p.hue)) + ', thick] ' + P2(p.x, p.y) + ' circle (2.2pt);');
    else if (p.k === 'br') { const t = p.dir === 'd' ? -0.22 : 0.22; L.push('\\draw[black!55] ' + P2(p.x1, p.y + t) + ' -- ' + P2(p.x1, p.y) + ' -- ' + P2(p.x2, p.y) + ' -- ' + P2(p.x2, p.y + t) + ';'); if (p.s) L.push('\\node[anchor=' + (p.dir === 'd' ? 'north' : 'south') + '] at ' + P2((p.x1 + p.x2) / 2, p.y) + ' {$' + p.s + '$};'); }
    else if (p.k === 'vbr') { const t = p.dir === 'r' ? -0.22 : 0.22; L.push('\\draw[black!55] ' + P2(p.x + t, p.y1) + ' -- ' + P2(p.x, p.y1) + ' -- ' + P2(p.x, p.y2) + ' -- ' + P2(p.x + t, p.y2) + ';'); if (p.s) L.push('\\node[anchor=' + (p.dir === 'r' ? 'west' : 'east') + '] at ' + P2(p.x, (p.y1 + p.y2) / 2) + ' {$' + p.s + '$};'); }
    else if (p.k === 'text') {
      const a = (p.ay === 'b' ? 'south' : p.ay === 't' ? 'north' : '') + (p.ax === 'l' ? ' west' : p.ax === 'r' ? ' east' : '');
      L.push('\\node[' + (a.trim() ? 'anchor=' + a.trim() + ', ' : '') + (p.hue !== undefined ? 'text=' + col(p.hue) : p.muted ? 'text=black!55' : '') + (p.big ? ', scale=1.4' : p.emph ? ', scale=1.25' : '') + '] at ' + (legPos.has(p) ? P2(legPos.get(p)[0], legPos.get(p)[1]) : P2(p.x, p.y)) + ' {$' + p.s + '$};');
    }
  });
  L.push('\\node[anchor=north] at (' + f(fig.W / 2) + ',' + f(-fig.H - 0.9) + ') {$' + (res.caption || '') + '$};');
  L.push('\\end{tikzpicture}');
  return L.join('\n').replace(/\n\\node\[\] /g, '\n\\node ').replace(/\[, /g, '[');
}
function algMakeLatex() { const ta = $alg('alg-latex-out'); if (!ta) return; ta.value = algLatex(); return ta.value; }
function algCopyLatex() {
  const ta = $alg('alg-latex-out'); if (!ta) return;
  if (!ta.value) algMakeLatex();
  const m = $alg('alg-latex-msg');
  const done = () => { if (m) { m.textContent = (typeof t === 'function' ? t('msg_copied') : 'Kopiert'); setTimeout(() => { m.textContent = ''; }, 2500); } };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done).catch(() => { ta.select(); document.execCommand('copy'); done(); });
  else { ta.select(); document.execCommand('copy'); done(); }
}

// ── Canvas in der Algebra-Umgebung: keine Verschiebe-/Zoom-/Punkt-Aktionen ──
(function () {
  const cv = document.getElementById('canvas'); if (!cv) return;
  const stop = e => { if (algActive()) { e.stopImmediatePropagation(); if (e.cancelable && e.type !== 'wheel') e.preventDefault(); } };
  ['mousedown', 'mousemove', 'mouseup', 'mouseleave', 'dblclick', 'contextmenu', 'wheel', 'touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(ev =>
    cv.addEventListener(ev, stop, { capture: true, passive: false }));
})();

algBuildUI();
algRecompute();
