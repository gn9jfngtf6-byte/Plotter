// ═══════════════════════════════════════════════════════════════════
// 39_alg_learn_ui.js — Algebra: aufklappbarer Abschnitt «Gesetze» (Merkblatt) im Panel
//
// Inhalte: 38_alg_learn.js (AlgLearn). Die Beispiele wählt man in der Auswahlliste «Beispiel wählen …» (34_alg_ui.js);
// «Üben» gibt es seit tr51 nicht mehr (dafür das Quiz mit Lösungsweg).
// Wird von 34_alg_ui.js aufgerufen (algLearnBuild beim Aufbau, algLearnRefresh nach jeder Änderung).
// ═══════════════════════════════════════════════════════════════════
const ALG_LEARN = { lawKey: '' };

(function () {
  const css = `
.alg-learn{margin:0}
.alg-lbody{padding:6px 2px 4px}
.alg-lintro{font-size:11.5px;color:var(--text-muted,#667);margin:0 0 6px}
.alg-law{display:flex;align-items:center;gap:6px;padding:4px 0;border-top:1px solid var(--border-input,#e5e8ee)}
.alg-law:first-child{border-top:0}
.alg-law .t{flex:1;min-width:0}
.alg-law .n{font-size:11.5px;font-weight:600}
.alg-law .f{font-size:13px;overflow-x:auto;overflow-y:hidden}
.alg-law button{flex:0 0 auto;font-size:11px;border:1px solid var(--border-input,#d5dae3);background:transparent;border-radius:6px;padding:2px 7px;cursor:pointer;color:var(--text,#222)}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();

function algLHtml(tex) {
  if (typeof latexToMathLiveHtml !== 'function') return tex;
  // \neq wird von MathLive mit Überlappung gesetzt (hier unsauber) → eigenes Zeichen
  if (tex.indexOf('\\neq') >= 0) return tex.split('\\neq').map(t => latexToMathLiveHtml(t)).join('<span style="font-family:KaTeX_Main;margin:0 0.28em">\u2260</span>');
  return latexToMathLiveHtml(tex);
}
function algLMath(tex, cls) { const d = document.createElement('span'); d.setAttribute('translate', 'no'); if (cls) d.className = cls; d.innerHTML = algLHtml(tex); return d; }
function algLTex(x) { try { return AlgMore.fieldLatex(x); } catch (e) { return x; } }

function algLearnBuild() {
  if (typeof AlgLearn === 'undefined' || $alg('alg-learn')) return;
  const steps = $alg('alg-steps'); if (!steps || !steps.parentNode) return;
  const box = algEl('div', 'alg-learn'); box.id = 'alg-learn';
  const d = algEl('details', 'geo-box td-sec'); d.id = 'alg-sec-law'; d.appendChild(algEl('summary', null, 'Gesetze'));
  const body = algEl('div', 'alg-lbody'); body.id = 'alg-llaw'; d.appendChild(body);
  d.addEventListener('toggle', () => { ALG_LEARN.lawKey = ''; algLearnRefresh(); });
  box.appendChild(d);
  steps.parentNode.insertBefore(box, steps.nextSibling);              // nach «Rechenweg als Karte anzeigen», vor «Export»
}

// Ein Beispiel laden; Karte und Verfahren bleiben, wie sie eingestellt sind
function algLoadExample(mode, x, opt) {
  ALG.anim = null; ALG.mode = mode; ALG.text = x;
  ALG.opt = Object.assign({ tiles: false, style: 'area', explode: 0, method: ALG.opt.method || 'add', card: ALG.opt.card !== false }, opt || {});
  algRefresh(true); algCommit();
}

// ── Gesetze (Merkblatt) ──────────────────────────────────────────────
function algLearnLaws(body) {
  const mode = ALG.mode, list = AlgLearn.LAWS[mode] || [];
  body.appendChild(algEl('div', 'alg-lintro', 'Tippe auf «Beispiel», dann wird es vorgerechnet und gezeichnet.'));
  list.forEach(l => {
    const r = algEl('div', 'alg-law'), t = algEl('div', 't');
    t.appendChild(algEl('div', 'n', l[0])); const f = algEl('div', 'f'); f.appendChild(algLMath(l[1])); t.appendChild(f); r.appendChild(t);
    if (l[2]) { const b = algEl('button', '', 'Beispiel'); b.type = 'button'; b.addEventListener('click', () => algLoadExample(mode, l[2])); r.appendChild(b); }
    body.appendChild(r);
  });
}

function algLearnRefresh() {
  if (typeof AlgLearn === 'undefined') return;
  const sl = $alg('alg-sec-law'), bl = $alg('alg-llaw'); if (!sl || !bl) return;
  const mode = ALG.mode, has = (AlgLearn.LAWS[mode] || []).length > 0;   // nur Ansichten mit Gesetzen; gezeichnet wird, sobald der Abschnitt offen ist
  sl.style.display = has ? '' : 'none';
  if (has && sl.open && ALG_LEARN.lawKey !== mode) { ALG_LEARN.lawKey = mode; bl.replaceChildren(); algLearnLaws(bl); }
}

// Anfangsaufgabe: Beim Laden steht in jeder Ansicht ihr erstes Beispiel (34_alg_ui.js algLoadDefault)
if (typeof ALG !== 'undefined' && !ALG.text && typeof algLoadDefault === 'function') algLoadDefault(ALG.mode);
