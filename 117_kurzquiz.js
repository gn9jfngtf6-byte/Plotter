// 117_kurzquiz.js — Kurzquiz zu den Kapiteln eines Dossiers: Standortbestimmung ohne Note (5 Fragen, etwa 5 Minuten)
//
// Wozu: Die Lernenden sehen nach einem Kapitel selbst, was sitzt und was sie noch üben können. Jede falsche Antwort steht für einen
// bestimmten, typischen Denkfehler; die Auswertung benennt ihn, zeigt die Musterlösung und nennt die passende Übung im Dossier.
//
// Aufbau: Ein Kurzquiz hat fünf Fragetypen (KQ_TYPES), in dieser Reihenfolge. Zu jedem Typ gibt es zwei gleichwertige Fassungen
// (A und B). Ein Durchgang zeigt eine Fassung; «Neuer Versuch» zeigt die andere, sodass derselbe Stoff mit neuen Zahlen geprüft wird.
// Ausgewertet wird erst am Schluss. «Weiss ich nicht» ist eine gültige Antwort (Raten würde die Auswertung verfälschen).
//
// Daten: kq_<thema>.js, wird beim Öffnen nachgeladen: (window.KQ_DATA = window.KQ_DATA || {}).quad = { np: { goal, view, ks, us, qs }, … }
// Neues Dossier: Kapitel unten in KQ_ENVS eintragen (Thema = Kachel, in der das Kurzquiz erscheint) und kq_<thema>.js anlegen.
// Zugang: Knopf «Kurzquiz» in der Leiste oben (im Thema) und Einträge in der Kachel auf der Startseite (kqCards).
// Das Kurzquiz benutzt das Fenster des Quiz (116_quiz.js: QZ, quizEl, quizLayout, quizPeek) und gehört nicht zum Dokument
// (kein Rückgängig, kein Speichern). Das letzte Ergebnis je Kapitel wird nur auf dem eigenen Gerät gemerkt.
const KQ_ENVS = {
  quad: { dossier: 'Quadratische Funktionen', caps: [['np', 'Die Normalparabel'], ['sp', 'Verschieben: die Scheitelpunktsform'], ['ss', 'Standardform und Scheitelpunktsform'],
    ['ns', 'Nullstellen und Nullstellenform'], ['sg', 'Schnittpunkte von Parabel und Gerade'], ['sa', 'Sachaufgaben: Brücken, Wurfparabeln, Gewinn']] }
};
const KQ_TYPES = ['Begriff', 'Verfahren', 'Darstellungswechsel', 'Typischer Irrtum', 'Anwenden'];
const KQ_LS = 'j10_kq', KQ_COL = ['#2f6fd0', '#d63c5a', '#2f9e5c', '#c77700'];
const KQ = { cap: null, C: null, ver: 0, hist: {} };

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
#j10quiz .kq-chip{background:var(--bg-app);color:var(--text);border:1px solid var(--border);white-space:nowrap}
#j10quiz .kq-tr .kq-chip{background:var(--bg-canvas)}
#j10quiz .kq-skip{margin-top:10px;min-height:38px;padding:6px 14px;border-radius:10px;font-size:14px;color:var(--text-muted)}
#j10quiz .kq-skip.sel{border-color:var(--accent);background:var(--accent-soft);color:var(--text)}
#j10quiz .kq-pic{display:block;max-width:100%;height:auto;margin:4px auto 14px;color:var(--text)}
#j10quiz .kq-pic text{font:11px system-ui,-apple-system,sans-serif;fill:currentColor}
#j10quiz .kq-pic .kq-g{stroke:currentColor;stroke-opacity:.14;stroke-width:1}
#j10quiz .kq-pic .kq-ax{stroke:currentColor;stroke-width:1.3;fill:currentColor}
#j10quiz .kq-pic .kq-lab{font-weight:700;font-size:13px}
#j10quiz .kq-tab{display:grid;gap:6px;margin:12px 0 16px}
#j10quiz .kq-tr{display:grid;grid-template-columns:190px 1fr auto;gap:10px;align-items:center;font-size:13.5px;padding:6px 10px;border-radius:9px;background:var(--bg-app)}
#j10quiz .kq-tr .qz-chip{justify-self:start}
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
@media (max-width:640px){#j10quiz .kq-tr{grid-template-columns:1fr auto}#j10quiz .kq-tr .qz-chip{grid-column:1 / -1}#j10quiz .qz-foot{flex-wrap:wrap}}
@media (max-width:700px){#kq-btn{padding-left:8px;padding-right:8px}body.kq-has #env-btn .env-btn-t{max-width:16vw}}
`;
  document.head.appendChild(st);
})();

function kqHas(env) { return !!KQ_ENVS[env]; }
function kqKey() { return QZ.env + '.' + KQ.cap; }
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

function kqLoad(env, done) {
  if (window.KQ_DATA && window.KQ_DATA[env]) { done(true); return; }
  const s = document.createElement('script'); s.src = 'kq_' + env + '.js';
  s.onload = () => done(!!(window.KQ_DATA && window.KQ_DATA[env])); s.onerror = () => done(false);
  document.head.appendChild(s);
}
// Kurzquiz öffnen: ohne Kapitel die Kapitelwahl, mit Kapitel gleich dessen Startseite
function kqOpen(env, cap) {
  const def = KQ_ENVS[env]; if (!def) return;
  kqLoad(env, ok => {
    if (!ok) return;
    Object.assign(QZ, { kq: true, env, view: null, title: def.dossier, src: [], qs: [], i: 0, phase: 'pick', tex: false });
    KQ.cap = null; KQ.C = null;
    if (cap && window.KQ_DATA[env][cap]) kqPick(cap, true);
    quizEl(); QZ.peek = false; QZ.el.style.display = 'flex'; quizRender();
  });
}
function kqPick(cap, quiet) { KQ.cap = cap; KQ.C = window.KQ_DATA[QZ.env][cap]; QZ.phase = 'start'; QZ.tex = false; if (!quiet) quizRender(); }
function kqCaps() { KQ.cap = null; KQ.C = null; QZ.phase = 'pick'; QZ.tex = false; quizRender(); }
// Fünf Fragen einer Fassung (0 = A, 1 = B): je Fragetyp eine; die Antworten werden gemischt (mit ord: nach dem Text geordnet)
function kqDeal(C, ver) {
  return KQ_TYPES.map((nm, t) => {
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
  if (typeof topicGo === 'function') topicGo(QZ.env, KQ.C && KQ.C.view);
  setTimeout(() => quizPeek(true), 80);
}

// ── Bild zu einer Frage: Koordinatensystem mit Parabeln/Geraden (p = Koeffizienten, höchste Potenz zuerst) und Punkten ──
function kqVal(p, x) { return p.reduce((s, c) => s * x + c, 0); }
// Stelle für die Beschriftung einer Kurve: der äusserste Punkt rechts, der noch gut im Bild liegt
function kqLabPos(p, pic) {
  const [x0, x1] = pic.x, [y0, y1] = pic.y;
  for (let x = x1 - 0.35; x > x0; x -= 0.05) { const y = kqVal(p, x); if (y <= y1 - 0.45 && y >= y0 + 0.45) return [x, y]; }
  return [x1 - 0.5, y1 - 0.5];
}
function kqTicks(a, b) { const st = b - a > 10 ? 2 : 1, o = []; for (let i = Math.ceil(a / st) * st; i <= b; i += st) if (i !== 0) o.push(i); return o; }
let kqPicNr = 0;
function kqPlot(pic) {
  const u = 28, m = 20, [x0, x1] = pic.x, [y0, y1] = pic.y, W = (x1 - x0) * u + 2 * m, H = (y1 - y0) * u + 2 * m;
  const X = x => +(m + (x - x0) * u).toFixed(1), Y = y => +(m + (y1 - y) * u).toFixed(1), o = [], id = 'kqc' + (++kqPicNr);
  o.push('<svg class="kq-pic" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img">');
  o.push('<defs><clipPath id="' + id + '"><rect x="' + X(x0) + '" y="' + Y(y1) + '" width="' + (x1 - x0) * u + '" height="' + (y1 - y0) * u + '"/></clipPath></defs>');
  for (let i = x0; i <= x1; i++) o.push('<line class="kq-g" x1="' + X(i) + '" y1="' + Y(y0) + '" x2="' + X(i) + '" y2="' + Y(y1) + '"/>');
  for (let j = y0; j <= y1; j++) o.push('<line class="kq-g" x1="' + X(x0) + '" y1="' + Y(j) + '" x2="' + X(x1) + '" y2="' + Y(j) + '"/>');
  const ax = X(x1) + 12, ay = Y(y1) - 12;
  o.push('<line class="kq-ax" x1="' + X(x0) + '" y1="' + Y(0) + '" x2="' + ax + '" y2="' + Y(0) + '"/><path class="kq-ax" d="M' + (ax + 5) + ' ' + Y(0) + 'l-7 -3.5v7z"/>');
  o.push('<line class="kq-ax" x1="' + X(0) + '" y1="' + Y(y0) + '" x2="' + X(0) + '" y2="' + ay + '"/><path class="kq-ax" d="M' + X(0) + ' ' + (ay - 5) + 'l-3.5 7h7z"/>');
  o.push('<text x="' + (ax + 4) + '" y="' + (Y(0) - 7) + '" text-anchor="end" font-style="italic">x</text><text x="' + (X(0) + 7) + '" y="' + (ay + 2) + '" font-style="italic">y</text>');
  kqTicks(x0, x1).forEach(i => o.push('<text x="' + X(i) + '" y="' + (Y(0) + 13) + '" text-anchor="middle">' + (i < 0 ? '−' + (-i) : i) + '</text>'));
  kqTicks(y0, y1).forEach(j => o.push('<text x="' + (X(0) - 5) + '" y="' + (Y(j) + 4) + '" text-anchor="end">' + (j < 0 ? '−' + (-j) : j) + '</text>'));
  (pic.c || []).forEach((c, k) => {
    const col = KQ_COL[k % KQ_COL.length]; let d = '';
    for (let i = 0, n = Math.round((x1 - x0) / 0.05); i <= n; i++) { const x = x0 + i * 0.05, y = Math.max(y0 - 3, Math.min(y1 + 3, kqVal(c.p, x))); d += (i ? 'L' : 'M') + X(x) + ' ' + Y(y); }
    o.push('<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linejoin="round" clip-path="url(#' + id + ')"/>');
    if (c.n) { const [lx, ly] = kqLabPos(c.p, pic); o.push('<text class="kq-lab" x="' + (X(lx) + 7) + '" y="' + (Y(ly) + 4) + '" style="fill:' + col + '">' + c.n + '</text>'); }
  });
  (pic.pts || []).forEach(([px, py, nm]) => { o.push('<circle cx="' + X(px) + '" cy="' + Y(py) + '" r="3.4" fill="currentColor"/>'); if (nm) o.push('<text class="kq-lab" x="' + (X(px) + 7) + '" y="' + (Y(py) + (py < 0 ? 15 : -6)) + '" font-style="italic">' + nm + '</text>'); });
  o.push('</svg>');
  return o.join('');
}
// dasselbe Bild als TikZ (für das Arbeitsblatt)
function kqPlotTex(pic) {
  const [x0, x1] = pic.x, [y0, y1] = pic.y, col = ['blue', 'red', 'teal', 'orange'], L = [], num = v => String(+(+v).toFixed(3));
  const term = p => p.map((c, i) => '(' + num(c) + ')' + '*\\x'.repeat(p.length - 1 - i)).join('+');
  L.push('\\begin{center}\\begin{tikzpicture}[scale=0.5]', '\\draw[gray!40, very thin] (' + x0 + ',' + y0 + ') grid (' + x1 + ',' + y1 + ');');
  L.push('\\draw[->] (' + x0 + ',0) -- (' + (x1 + 0.5) + ',0) node[right] {$x$};', '\\draw[->] (0,' + y0 + ') -- (0,' + (y1 + 0.5) + ') node[above] {$y$};');
  L.push('\\foreach \\i in {' + kqTicks(x0, x1).join(',') + '} \\node[below, font=\\scriptsize] at (\\i,0) {$\\i$};', '\\foreach \\j in {' + kqTicks(y0, y1).join(',') + '} \\node[left, font=\\scriptsize] at (0,\\j) {$\\j$};');
  L.push('\\begin{scope}\\clip (' + x0 + ',' + y0 + ') rectangle (' + x1 + ',' + y1 + ');');
  (pic.c || []).forEach((c, k) => L.push('\\draw[' + col[k % 4] + ', very thick, domain=' + x0 + ':' + x1 + ', samples=80, smooth] plot (\\x, {' + term(c.p) + '});'));
  L.push('\\end{scope}');
  (pic.c || []).forEach((c, k) => { if (c.n) { const [lx, ly] = kqLabPos(c.p, pic); L.push('\\node[' + col[k % 4] + ', fill=white, inner sep=1pt, font=\\small, right] at (' + num(lx) + ',' + num(ly) + ') {$' + c.n + '$};'); } });
  (pic.pts || []).forEach(([px, py, nm]) => L.push('\\fill (' + px + ',' + py + ') circle (3pt)' + (nm ? ' node[' + (py < 0 ? 'below' : 'above') + ' right] {$' + nm + '$}' : '') + ';'));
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
  const PIC = q => { if (!q.src.pic) return null; const d = N('div'); d.innerHTML = kqPlot(q.src.pic); return d; };
  const def = KQ_ENVS[QZ.env], C = KQ.C, capT = C ? (def.caps.find(c => c[0] === KQ.cap) || [0, ''])[1] : '';
  const box = E('div', 'qz-box'), head = E('div', 'qz-head'), body = E('div', 'qz-body'), foot = E('div', 'qz-foot');
  const ttl = E('div', 'qz-title'); ttl.append(E('span', null, 'Kurzquiz')); if (C) ttl.append(': ', N('span', null, capT));
  const x = B('✕', quizClose); x.title = 'Kurzquiz schliessen'; head.append(ttl, x);
  box.append(head, body, foot);
  const dos = () => { const d = E('div', 'kq-dos'); d.append(E('span', null, 'Dossier'), ' ', N('b', null, '«' + def.dossier + '»')); return d; };
  const hist = C ? (KQ.hist[kqKey()] || []) : [], n = KQ_TYPES.length;

  if (QZ.tex) {                                   // LaTeX-Fassung (Arbeitsblatt: beide Fassungen mit Lösungen und Rückmeldungen)
    const ta = E('textarea'); ta.readOnly = true; ta.setAttribute('translate', 'no'); ta.value = kqLatex(); const msg = E('span', 'qz-note');
    body.append(ta);
    foot.append(B('Kopieren', () => texCopy({ ta, msg }, () => {})), msg, E('span', 'qz-sp'), B('Zurück', () => { QZ.tex = false; quizRender(); }));
  } else if (QZ.phase === 'pick') {               // Kapitelwahl
    const saved = kqSaved(), list = E('div', 'kq-caps');
    body.append(E('div', 'kq-lead', 'Zu jedem Kapitel des Dossiers gibt es ein Kurzquiz: fünf Fragen, etwa fünf Minuten, ohne Note.'), dos());
    def.caps.forEach(([id, t]) => {
      const b = B('', () => kqPick(id), 'kq-cap'), r = saved[QZ.env + '.' + id]; b.append(N('span', null, t));
      if (r) b.append(E('small', null, 'zuletzt ' + r[0] + ' von ' + r[1]));
      b.append(E('span', 'tp-view-go', '›')); list.append(b);
    });
    body.append(list);
    if (typeof currentLang !== 'undefined' && currentLang !== 'de') body.append(E('div', 'qz-note', 'Die Fragen gibt es nur auf Deutsch.'));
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
    if (typeof currentLang !== 'undefined' && currentLang !== 'de') body.append(E('div', 'qz-note', 'Die Fragen gibt es nur auf Deutsch.'));
    foot.append(B('‹ Kapitel', kqCaps), B('LaTeX', () => { QZ.tex = true; quizRender(); }), E('span', 'qz-sp'), B(hist.length ? 'Neuer Versuch' : 'Kurzquiz starten', () => kqStart(), 'qz-go'));
  } else if (QZ.phase === 'run') {
    const q = QZ.qs[QZ.i], last = QZ.i === n - 1;
    const bar = E('div', 'qz-bar'), fill = E('i'); fill.style.width = Math.round(100 * (QZ.i + (q.pick !== -1 ? 1 : 0)) / n) + '%'; bar.append(fill);
    const meta = E('div', 'qz-meta'); meta.append(E('span', 'qz-chip kq-chip', KQ_TYPES[q.ty]), E('span', null, 'Frage ' + (QZ.i + 1) + ' von ' + n));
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
      row.append(E('span', 'qz-chip kq-chip', KQ_TYPES[q.ty]), M('span', null, C.ks[q.ty]), E('span', 'kq-st ' + (ok[k] ? 'ok' : 'no'), (ok[k] ? '✓ ' : '○ ') + st)); tab.append(row);
    });
    body.append(tab);
    QZ.qs.forEach((q, k) => {
      const rev = E('div', 'qz-rev'), meta = E('div', 'qz-meta'), right = q.opts.find(o => o.ok);
      meta.append(E('span', 'qz-chip kq-chip', KQ_TYPES[q.ty]), E('span', null, 'Frage ' + (k + 1)), E('b', 'kq-st ' + (ok[k] ? 'ok' : 'no'), ok[k] ? 'richtig beantwortet' : q.pick === -2 ? 'nicht beantwortet' : 'falsch beantwortet'));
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
    const end = E('div', 'kq-end');
    end.append(E('span', null, r === n ? 'Du kannst das Gelernte am Bild ausprobieren.' : 'Probiere am Bild aus, was du in den Musterlösungen gelesen hast, und komm dann zurück.'), B('Passende Ansicht öffnen', kqShow));
    body.append(end);
    foot.append(B('LaTeX', () => { QZ.tex = true; quizRender(); }), E('span', 'qz-sp'), B('‹ Kapitel', kqCaps), B('Neuer Versuch', () => kqStart(), 'qz-go'));
  }
  QZ.el.replaceChildren(box); quizLayout();
  body.scrollTop = 0;
}

// Arbeitsblatt zum Kapitel als LaTeX: Fassung A und B, danach die Lösungen mit Musterlösung und den Rückmeldungen zu den falschen Antworten
function kqLatex() {
  const tx = s => Dif.texInline(s), C = KQ.C, def = KQ_ENVS[QZ.env], capT = (def.caps.find(c => c[0] === KQ.cap) || [0, ''])[1], L = [], S = [];
  L.push('% Kurzquiz «' + capT + '» zum Dossier «' + def.dossier + '» aus J\\sqrt{10} — benötigt \\usepackage{amsmath,amssymb,tikz}');
  L.push('\\section*{Kurzquiz: ' + tx(capT) + '}', '\\noindent\\textbf{Lernziel:} ' + tx(C.goal) + '\\par');
  [0, 1].forEach(ver => {
    L.push('\\subsection*{Fassung ' + 'AB'[ver] + '}', '\\begin{enumerate}\\sloppy'); S.push('\\paragraph{Fassung ' + 'AB'[ver] + '}', '\\begin{enumerate}');
    KQ_TYPES.forEach((nm, t) => {
      const q = C.qs[2 * t + ver]; let o = q.a.map((a, k) => ({ a, k }));
      if (q.ord) o.sort((p, r) => (p.a < r.a ? -1 : p.a > r.a ? 1 : 0)); else { const pos = (t * 3 + ver * 2 + 1) % o.length, c = o.shift(); o.splice(pos, 0, c); }
      L.push('\\item \\textbf{' + nm + '.} ' + tx(q.q) + (q.pic ? '\n' + kqPlotTex(q.pic) + '\n' : '\\\\'), o.map((e, k) => '(' + 'abcd'[k] + ')~' + tx(e.a)).join(o.some(e => e.a.length > 34) ? '\\\\ ' : ' \\quad '));
      S.push('\\item \\textbf{(' + 'abcd'[o.findIndex(e => e.k === 0)] + ')} ' + q.s.map(tx).join(' ') + '\\\\ \\emph{Typische Fehler:} ' + o.map((e, k) => e.k ? '(' + 'abcd'[k] + ')~' + tx(q.f[e.k - 1]) : '').filter(Boolean).join(' '));
    });
    L.push('\\end{enumerate}'); S.push('\\end{enumerate}');
  });
  L.push('\\subsection*{Lösungen und Rückmeldungen}');
  return Dif.texGuil(L.concat(S).join('\n'));
}

// Kacheln der Startseite: Kapitel mit Kurzquiz in der Liste der Unterthemen ergänzen (Aufruf aus topicsOpen und beim Laden)
function kqCards() {
  document.querySelectorAll('#tp-groups .tp-card').forEach(card => {
    const env = card.getAttribute('data-env'), def = KQ_ENVS[env], list = card.querySelector('.tp-views'), more = card.querySelector('.tp-more');
    if (!def || !list || !more || card.querySelector('.tp-kq')) return;
    const h = document.createElement('div'); h.className = 'tp-kq-h'; h.textContent = 'Kurzquiz zum Dossier'; list.appendChild(h);
    def.caps.forEach(([id, t]) => {
      const b = document.createElement('button'), s = document.createElement('span'), go = document.createElement('span'); b.type = 'button'; b.className = 'tp-view tp-kq';
      b.setAttribute('data-kq', id); b.setAttribute('data-kw', 'kurzquiz test standortbestimmung dossier'); s.textContent = t; s.setAttribute('translate', 'no'); go.className = 'tp-view-go'; go.textContent = '›';
      b.append(s, go); b.addEventListener('click', () => { if (typeof topicGo === 'function') topicGo(env); kqOpen(env, id); }); list.appendChild(b);
    });
    const pill = document.createElement('small'); pill.className = 'tp-kq-n'; pill.textContent = 'Kurzquiz'; more.insertBefore(pill, more.querySelector('.tp-caret'));
  });
}
if (typeof document !== 'undefined') (function () { try { kqCards(); kqBtnSync(); } catch (e) { /* Startseite noch nicht aufgebaut */ } })();
if (typeof module !== 'undefined' && module.exports) module.exports = { KQ_ENVS, KQ_TYPES, kqDeal, kqPlot, kqPlotTex, kqLabPos, kqVal };
