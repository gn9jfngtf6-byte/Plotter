// ═══════════════════════════════════════════════════════════════════
// 134_loesungskarte.js — «Funktionen: Werkzeug»: Der Lösungsweg steht als Karte neben dem Bild (tr168)
//
// Bisher schwebte der Lösungsweg (#solve-tooltip) als kleines Fenster oben rechts über dem Graphen. Jetzt hat er denselben
// Aufbau wie die Rechenweg-Karte (#dif-card) der anderen Themen: rechts neben dem Bild über die ganze Höhe (Breite wie dort:
// stCardW), in schmalen Fenstern als Blatt unter dem Bild; Kopf «Rechenweg: …» mit ⤢ und ✕, darunter der Weg zum Scrollen.
// Das Bild wird nicht mehr verdeckt: Die Zeichenfläche (#canvas-wrap) tritt den Rand ab, in dem die Karte sitzt (wie bei
// der Musterlösung der Geometrie, 27_geo_ui.js geoCardSync).
//
// Alle Stellen, die den Lösungsweg füllen und ein-/ausblenden (06_ui_functions.js, 17_linopt.js, 22b/22c), bleiben, wie sie
// sind: Diese Datei beobachtet nur, ob #solve-tooltip sichtbar ist, und richtet Lage und Rand danach.
//
// tr169: Die Karte kann jetzt, was die Rechenweg-Karten der anderen Themen können:
//   dynamisch   Sie folgt jeder Änderung (Term, Schieber der Parameter, Definitionsbereich, Punkte, Rückgängig): Was die Karte
//               zeigt, steht in SOLVECARD.req und wird neu aufgebaut, sobald die besonderen Punkte neu berechnet sind (replay).
//   Zustand     req gehört zum Zustand (32_env.js envCaptureExt/envApplyExt → ext.solve): Speichern/Laden, Rückgängig/Wiederholen,
//               Themenwechsel und zurück. Öffnen, Wechseln und Schliessen der Karte sind Schritte im Verlauf.
//   LaTeX       solveCardLatex() («LaTeX (Rechenweg)» im Panel Export) schreibt den Rechenweg der offenen Karte (Dif.docTex).
//   Darstellung breite, niedrige Karte (Blatt unten): Tabellen quer, langer Weg in Spalten (22_steps.js svWideSync gilt für beide Karten).
//   Kontrolle   wie bisher über ST.renderDoc (JCheck.docNote).
// req: {t:'pt', fi, kind, n} ein besonderer Punkt (n = wievielter dieser Art von links) · {t:'pts', fi} alle Asymptoten und Polstellen ·
//      {t:'lim', fi} Grenzwerte im Unendlichen · {t:'inv', fi} Umkehrfunktion · {t:'panel', kind} Gerade/Senkrechte/Scheitelpunkt/Nullstellen
//      (22c_steps_panels.js) · {t:'lo'} alte lineare Optimierung · {t:'msg'} blosse Meldung (wird nicht nachgeführt).
// ═══════════════════════════════════════════════════════════════════
const SOLVECARD = { dock: false, env: ['func'], req: null, seen: null, sp: null, key: '', busy: 0, x: null, miss: false };
const SOLVE_PT = ['zero', 'max', 'min', 'inf', 'yaxis', 'isect', 'hole', 'pole', 'asymp'];
const SOLVE_PANEL = ['plin', 'pperp', 'pvertex', 'pzeros'];

// Reine Hilfe (node-testbar): Wo sitzt die Karte? W, H = Fläche samt dem Rand der Karte
function solveCardPlace(W, H) {
  const side = typeof stCardSide === 'function' ? stCardSide(W) : W >= 760;
  const dock = side ? (typeof stCardW === 'function' ? stCardW(W, 0.36) : Math.round(Math.min(480, Math.max(330, W * 0.36)))) : 0;
  return { dock, dh: side ? 0 : Math.round(H * 0.5) };
}
// Gespeicherte Anfrage prüfen (fremde oder beschädigte Dateien): nur bekannte Formen, sonst null
function solveReqClean(r) {
  if (!r || typeof r !== 'object') return null;
  const fi = Number(r.fi), okFi = Number.isInteger(fi) && fi >= 0 && fi < 200;
  if (r.t === 'pt') { const n = Number(r.n); return okFi && SOLVE_PT.indexOf(r.kind) >= 0 && Number.isInteger(n) && n >= 0 && n < 1000 ? { t: 'pt', fi, kind: r.kind, n } : null; }
  if (r.t === 'pts' || r.t === 'lim' || r.t === 'inv') return okFi ? { t: r.t, fi } : null;
  if (r.t === 'panel') return SOLVE_PANEL.indexOf(r.kind) >= 0 ? { t: 'panel', kind: r.kind } : null;
  if (r.t === 'lo') return { t: 'lo' };
  return null;                                                           // 'msg' (blosse Meldung) wird nicht gespeichert
}
// Der gemeinte Punkt in der neuen Liste der besonderen Punkte: gleiche Funktion und Art; der nächste zur letzten Stelle x, sonst der n-te von links
function solvePick(list, req, x) {
  const c = (list || []).filter(q => q && q.fi === req.fi && q.kind === req.kind && isFinite(q.x)).sort((a, b) => a.x - b.x);
  if (!c.length) return null;
  if (typeof x === 'number' && isFinite(x)) { let best = c[0]; c.forEach(q => { if (Math.abs(q.x - x) < Math.abs(best.x - x) - 1e-12) best = q; }); return { pt: best, n: c.indexOf(best) }; }
  const n = Math.min(req.n || 0, c.length - 1); return { pt: c[n], n };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { SOLVECARD, solveCardPlace, solveReqClean, solvePick, SOLVE_PT, SOLVE_PANEL };

if (typeof document !== 'undefined' && typeof window !== 'undefined' && window.addEventListener) (function () {
  const $ = id => document.getElementById(id);
  const st = document.createElement('style');
  st.textContent = `
#canvas-wrap #solve-tooltip.sc-dock:not(.j10fs){top:0 !important;right:var(--sc-r,0) !important;bottom:0 !important;left:auto !important;width:var(--sc-w,420px) !important;height:auto !important;max-height:none !important;padding:0 !important;border:0 !important;border-left:1.5px solid var(--border) !important;border-radius:0 !important;box-shadow:none !important;box-sizing:border-box;z-index:40 !important}
#canvas-wrap #solve-tooltip.sc-dock.sc-sheet:not(.j10fs){top:auto !important;left:0 !important;right:0 !important;bottom:var(--sc-b,0) !important;width:auto !important;height:var(--sc-hh,50%) !important;border-left:0 !important;border-top:1.5px solid var(--border) !important}
#solve-tooltip.sc-dock{font-size:13px !important;line-height:1.5 !important}
#solve-tooltip.sc-dock > div:first-child{padding:8px 12px;margin:0 !important;border-bottom:1px solid var(--border);gap:8px !important;font:700 13px/1.25 var(--font-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif);box-sizing:border-box}
#solve-tooltip.sc-dock #solve-pre{flex-shrink:0;color:var(--text)}
#solve-tooltip #solve-pre{display:none}
#solve-tooltip.sc-dock #solve-pre{display:inline}
#solve-tooltip.sc-dock #solve-tooltip-title{flex:1;min-width:0;overflow:hidden !important;text-overflow:ellipsis;font-size:13px !important;font-family:inherit}
#solve-tooltip.sc-dock #solve-tooltip-content{max-height:none !important;height:calc(100% - var(--sc-head,38px));overflow-y:auto;box-sizing:border-box;padding:6px 12px 14px !important}
#solve-tooltip.sc-dock.j10fs > div:first-child{padding:10px 0;font-size:16px}
#solve-tooltip.sc-dock.j10fs #solve-tooltip-content{padding:10px 0 28px !important}
body:has(#solve-tooltip.sc-dock) #func-labels-overlay{right:48px !important;left:auto !important}
body.j10fs-pic #solve-tooltip{display:none !important}
`;
  document.head.appendChild(st);

  const px = v => (v ? v + 'px' : '');
  function shown(tip) { const d = tip.style.display; return d !== 'none' && d !== ''; }
  function sync() {
    const tip = $('solve-tooltip'), wrap = $('canvas-wrap'); if (!tip || !wrap) return;
    const env = typeof ENV !== 'undefined' ? ENV.cur : (document.body.getAttribute('data-env') || 'func');
    const pic = typeof J10FS !== 'undefined' && J10FS.mode === 'pic';
    const on = shown(tip) && SOLVECARD.env.indexOf(env) >= 0 && !pic && !document.body.classList.contains('mode3d');
    if (!on) {
      if (SOLVECARD.dock) {
        SOLVECARD.dock = false; tip.classList.remove('sc-dock', 'sc-sheet');
        if (wrap.dataset.scw && wrap.style.marginRight === wrap.dataset.scw) wrap.style.marginRight = ''; delete wrap.dataset.scw;
        if (wrap.dataset.cardh) { if (wrap.style.marginBottom === wrap.dataset.cardh) wrap.style.marginBottom = ''; delete wrap.dataset.cardh; }
        redraw();
      }
      return;
    }
    // verfügbare Fläche = Zeichenfläche samt dem Rand, den die Karte gerade belegt
    const W = wrap.clientWidth + (parseFloat(wrap.style.marginRight) || 0), H = wrap.clientHeight + (wrap.dataset.cardh && wrap.style.marginBottom === wrap.dataset.cardh ? parseFloat(wrap.style.marginBottom) || 0 : 0);
    const { dock, dh } = solveCardPlace(W, H);
    let ch = false;
    if (wrap.style.marginRight !== px(dock)) { wrap.style.marginRight = px(dock); ch = true; }
    if (dock) wrap.dataset.scw = px(dock); else delete wrap.dataset.scw;
    // unten (schmale Fenster): Der Rand gehört sonst dem aufgeklappten Seitenblatt (sbSheetSync in index.html); es übernimmt unsere Höhe aus data-cardh
    if (dh) { if (wrap.dataset.cardh !== px(dh)) { wrap.dataset.cardh = px(dh); ch = true; } if (!wrap.style.marginBottom) { wrap.style.marginBottom = px(dh); ch = true; } }
    else if (wrap.dataset.cardh) { if (wrap.style.marginBottom === wrap.dataset.cardh) wrap.style.marginBottom = ''; delete wrap.dataset.cardh; ch = true; }
    const set = (k, v) => { if (wrap.style.getPropertyValue(k) !== v) wrap.style.setProperty(k, v); };
    set('--sc-w', px(dock) || 'auto'); set('--sc-r', dock ? -dock + 'px' : '0px'); set('--sc-b', dh ? -dh + 'px' : '0px'); set('--sc-hh', px(dh) || 'auto');
    if (!tip.classList.contains('sc-dock')) { tip.classList.add('sc-dock'); ch = true; }
    if (tip.classList.contains('sc-sheet') !== !!dh) { tip.classList.toggle('sc-sheet', !!dh); ch = true; }
    const head = tip.firstElementChild, hh = head ? Math.ceil(head.getBoundingClientRect().height) : 38; set('--sc-head', hh + 'px');
    if (!SOLVECARD.dock) { SOLVECARD.dock = true; ch = true; }
    if (ch) redraw();
  }
  function redraw() {
    if (typeof sbSheetSync === 'function') { try { sbSheetSync(); } catch (e) { /* ohne Seitenblatt */ } }
    if (typeof scheduleDraw === 'function') scheduleDraw();
    try { window.dispatchEvent(new Event('resize')); } catch (e) { /* alter Browser */ }
  }
  let busy = false;
  const soon = () => { if (busy) return; busy = true; requestAnimationFrame(() => { busy = false; sync(); }); };
  window.solveCardSync = sync;

  // ───────────── dynamisch: Anfrage merken und nach jeder Änderung neu aufbauen ─────────────
  const SC = SOLVECARD;
  const tipEl = () => $('solve-tooltip');
  const envNow = () => (typeof ENV !== 'undefined' ? ENV.cur : (document.body.getAttribute('data-env') || 'func'));
  const switching = () => typeof ENV !== 'undefined' && ENV.busy;
  const commit = () => { if (SC.busy || switching()) return; try { if (typeof pushHistory === 'function') pushHistory(); } catch (e) { /* ohne Verlauf */ } };
  const sameReq = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null);
  function stateKey() {
    try { return JSON.stringify([typeof functions !== 'undefined' ? functions.map(f => [f.expr, f.visible, f.domainMin, f.domainMax, f.color]) : 0, typeof params !== 'undefined' ? params : 0, typeof points !== 'undefined' ? points : 0, typeof linkedLines !== 'undefined' ? linkedLines : 0,
      typeof perpMeta !== 'undefined' ? perpMeta : 0, typeof loConstraints !== 'undefined' ? [loConstraints, loObjA, loObjB, loMode] : 0, typeof precision !== 'undefined' ? precision : 0, typeof currentLang !== 'undefined' ? currentLang : 0]); } catch (e) { return String(Math.random()); }
  }
  function setReq(r, x) {
    const ch = !sameReq(SC.req, r);
    SC.req = r; SC.x = typeof x === 'number' ? x : null; SC.miss = false; SC.key = stateKey(); SC.sp = typeof specials !== 'undefined' ? specials : null;
    if (ch) commit();
  }
  // Anfrage aus dem, was eine der alten Stellen gerade geöffnet hat (window._activeTooltipPt)
  function reqFromActive(a, many) {
    if (!a || typeof a !== 'object') return null;
    if (a.kind === 'liminf') return { t: 'lim', fi: a.fi };
    if (a.kind === 'inverse') return { t: 'inv', fi: a.fi };
    if (a.kind === 'lo') return { t: 'lo' };
    if (SOLVE_PANEL.indexOf(a.kind) >= 0) return { t: 'panel', kind: a.kind };
    if (SOLVE_PT.indexOf(a.kind) >= 0 && Number.isInteger(a.fi)) {
      if (many) return { t: 'pts', fi: a.fi };
      const c = (typeof specials !== 'undefined' ? specials : []).filter(q => q.fi === a.fi && q.kind === a.kind && isFinite(q.x)).sort((p, q) => p.x - q.x);
      let n = c.indexOf(a); if (n < 0) n = Math.max(0, c.findIndex(q => Math.abs(q.x - a.x) < 1e-9));
      return { t: 'pt', fi: a.fi, kind: a.kind, n };
    }
    return { t: 'msg' };
  }
  // Was eine der alten Stellen geöffnet hat, wird zur Anfrage (läuft nach jedem Öffnen; im Aufbau durch replay nicht)
  function adopt(many) {
    if (SC.busy) return;
    const tip = tipEl(); if (!tip) return;
    if (!shown(tip)) { if (SC.req && !switching()) { SC.seen = null; setReq(null); } return; }
    const a = window._activeTooltipPt; if (a === SC.seen && SC.req) return;
    SC.seen = a; setReq(reqFromActive(a, !!many), a && typeof a.x === 'number' ? a.x : null);
  }
  const fnOk = fi => typeof functions !== 'undefined' && functions[fi] && String(functions[fi].expr || '').trim() !== '';
  function emptyCard(req) {
    const tip = tipEl(), title = $('solve-tooltip-title'), content = $('solve-tooltip-content'); if (!tip || !title || !content) return;
    if (!SC.miss) { content.innerHTML = '<div class="sv"><div class="sv-note">Für die aktuelle Funktion gibt es diesen Rechenweg nicht mehr. Sobald er wieder möglich ist, erscheint er hier.</div></div>'; SC.miss = true; }
    tip.style.display = 'block';
  }
  // Karte nach einer Änderung neu aufbauen (ohne Schritt im Verlauf, Scrollstelle bleibt)
  function replay() {
    const req = SC.req, tip = tipEl(); if (!req || !tip || SC.env.indexOf(envNow()) < 0) return;
    const content = $('solve-tooltip-content'), top = content ? content.scrollTop : 0;
    SC.busy++;
    try {
      if ('fi' in req && !fnOk(req.fi)) { SC.req = null; SC.seen = null; origHide(); return; }               // die Funktion gibt es nicht mehr
      if (req.t === 'pt') {
        const r = solvePick(typeof specials !== 'undefined' ? specials : [], req, SC.x);
        if (!r) emptyCard(req);
        else { req.n = r.n; SC.x = r.pt.x; SC.miss = false; window.showSolveTooltip(r.pt); }
      } else if (req.t === 'pts') {
        const pts = (typeof specials !== 'undefined' ? specials : []).filter(q => q.fi === req.fi && (q.kind === 'asymp' || q.kind === 'pole'));
        if (!pts.length) emptyCard(req); else { SC.miss = false; window.showSolveTooltip(pts); }
      } else if (req.t === 'lim') { if (typeof showLimitsInfinityTooltip === 'function') window.showLimitsInfinityTooltip(req.fi); }
      else if (req.t === 'inv') { if (typeof showInverseInfo === 'function') window.showInverseInfo(req.fi); }
      else if (req.t === 'panel') { window._activeTooltipPt = { fi: -1, kind: req.kind }; tip.style.display = 'block'; if (typeof refreshPanelCard === 'function') window.refreshPanelCard(req.kind); if (tip.style.display !== 'none' && !$('solve-tooltip-content').firstChild) emptyCard(req); }
      else if (req.t === 'lo') { window._activeTooltipPt = null; if (typeof loShowSolution === 'function') window.loShowSolution(); }
      SC.seen = window._activeTooltipPt;
    } catch (e) { if (window.console) console.warn('Lösungskarte:', e); }
    finally { SC.busy--; SC.key = stateKey(); SC.sp = typeof specials !== 'undefined' ? specials : null; if (content) content.scrollTop = top; }
  }
  // Nach jedem Zeichnen: hat sich etwas geändert? Punkte erst, wenn die besonderen Punkte neu berechnet sind (specials ist dann ein neues Feld)
  let last = 0, timer = 0;
  function watch() {
    const req = SC.req; if (!req || req.t === 'msg' || SC.busy || SC.env.indexOf(envNow()) < 0) return;
    const spNew = typeof specials !== 'undefined' && specials !== SC.sp, usesSp = req.t === 'pt' || req.t === 'pts';
    if (!(usesSp ? spNew : (spNew || stateKey() !== SC.key))) return;
    const now = Date.now(), wait = 120 - (now - last);
    if (wait > 0) { clearTimeout(timer); timer = setTimeout(watch, wait + 5); return; }
    last = now; replay();
  }
  let origHide = () => { const t = tipEl(); if (t) t.style.display = 'none'; window._activeTooltipPt = null; };
  function hook() {
    if (typeof window.showSolveTooltip === 'function' && !window.showSolveTooltip._sc) {
      const o = window.showSolveTooltip; window.showSolveTooltip = function (pts) { const r = o.apply(this, arguments); try { adopt(Array.isArray(pts) && pts.length > 1); } catch (e) { /* nur merken */ } return r; }; window.showSolveTooltip._sc = true;
    }
    if (typeof window.hideSolveTooltip === 'function' && !window.hideSolveTooltip._sc) {
      origHide = window.hideSolveTooltip;
      window.hideSolveTooltip = function () { const r = origHide.apply(this, arguments); if (!SC.busy && !switching() && SC.req) { SC.seen = null; setReq(null); } return r; }; window.hideSolveTooltip._sc = true;
    }
    if (typeof window.draw === 'function' && !window.draw._sc) {
      const o = window.draw; window.draw = function () { const r = o.apply(this, arguments); try { watch(); } catch (e) { /* Zeichnen geht vor */ } return r; }; window.draw._sc = true;
    }
  }
  // Zustand: von envCaptureExt / envApplyExt (32_env.js) aufgerufen
  window.solveCardCapture = () => { const r = SC.req; return r && r.t !== 'msg' ? solveReqClean(r) : null; };
  window.solveCardRestore = r => {
    const q = solveReqClean(r), tip = tipEl();
    SC.busy++;
    try { SC.req = q; SC.x = null; SC.miss = false; SC.seen = null; SC.key = '';
      SC.sp = typeof specials !== 'undefined' ? specials : null;        // Punkte: Aufbau, sobald die besonderen Punkte neu berechnet sind (neues Feld)
      if (!q && tip && shown(tip)) origHide(); }
    finally { SC.busy--; }
    if (!q) return;
    if (q.t !== 'pt' && q.t !== 'pts') setTimeout(() => { if (SC.req === q) replay(); }, 0);
    else setTimeout(() => { if (SC.req === q && (SC.sp === (typeof specials !== 'undefined' ? specials : null))) replay(); }, 1500);   // falls nichts neu berechnet wurde
  };
  // LaTeX des Rechenwegs der offenen Karte
  window.solveCardLatex = function () {
    const req = SC.req, tip = tipEl(), out = $('latex-out');
    let tex = '';
    try {
      if (!req || !tip || !shown(tip)) tex = '% Zuerst einen Rechenweg öffnen: einen besonderen Punkt im Bild oder einen Knopf unter der Funktion anklicken.';
      else {
        const docs = [];
        if (req.t === 'pt') { const r = solvePick(specials, req, SC.x); if (r) docs.push(ST.buildFor(r.pt)); }
        else if (req.t === 'pts') specials.filter(q => q.fi === req.fi && (q.kind === 'asymp' || q.kind === 'pole')).forEach(q => { const d = ST.buildFor(q); if (d && d.b.length) docs.push(d); });
        else if (req.t === 'lim') docs.push(ST.buildLimitsInf(req.fi));
        else if (req.t === 'panel' && typeof window.panelCardDoc === 'function') docs.push(window.panelCardDoc(req.kind));
        const ok = docs.filter(d => d && d.b && d.b.length), title = ($('solve-tooltip-title').textContent || '').replace(/\s+/g, ' ').trim();
        tex = ok.length ? '% Rechenweg: ' + title + ' aus J\\sqrt{10} — benötigt \\usepackage{amsmath,amssymb}\n' + ok.map(d => Dif.docTex(d)).join('\n\\medskip\n') : '% Für diesen Rechenweg gibt es kein LaTeX.';
      }
    } catch (e) { tex = '% Fehler beim Erzeugen: ' + e.message; }
    if (out) out.value = tex;
    return tex;
  };

  function build() {
    const tip = $('solve-tooltip'), title = $('solve-tooltip-title'); if (!tip || !title || $('solve-pre')) return;
    const pre = document.createElement('span'); pre.id = 'solve-pre'; pre.textContent = 'Rechenweg:';
    title.parentNode.insertBefore(pre, title);
    if (typeof MutationObserver === 'function') {
      new MutationObserver(soon).observe(tip, { attributes: true, attributeFilter: ['style'] });
      new MutationObserver(soon).observe(document.body, { attributes: true, attributeFilter: ['data-env', 'class'] });
    }
    window.addEventListener('resize', soon);
    hook();
    if (typeof MutationObserver === 'function') new MutationObserver(() => { try { adopt(false); } catch (e) { /* nur merken */ } }).observe(tip, { attributes: true, attributeFilter: ['style'] });   // Karten, die nicht über showSolveTooltip kommen (Grenzwerte, Umkehrfunktion, Gerade …)
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
