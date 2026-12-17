// ═══════════════════════════════════════════════════════════════════
// 133_vollbild.js — Vollbild für das Bild in der Mitte und für den Rechenweg (tr164)
//
// Drei Knöpfe ⤢ (im Vollbild ⤡):
//   #fs-pic-btn   oben rechts im Bild: Das Bild füllt das ganze Fenster. Seitenleiste, Werkzeugleiste, Überschrift und
//                 Rechenweg-Karte sind solange ausgeblendet; das Bild wird so aufgebaut, als wäre die Karte geschlossen
//                 (stFsPic in 41_stat_draw.js: stCardW → 0, stCardSide → true).
//   #dif-card-fs  im Kopf der Rechenweg-Karte: Die Karte füllt das ganze Fenster; A− / A+ wählen dort die Schrift.
//   #solve-fs     im Kopf des Lösungswegs im Thema «Funktionen: Werkzeug» (#solve-tooltip): ebenso.
// Beenden: ⤡, Esc, Schliessen der Karte, Wechsel des Themas.
//
// Das Vollbild ist eine Einstellung der Anzeige (wie die Schriftgrösse der Formelfelder): Es steht nicht in
// Speichern/Laden, Rückgängig oder im LaTeX-Export. Nur die Schriftstufe wird im Browser gemerkt (localStorage 'j10-fscz').
// Bewusst kein echtes Browser-Vollbild (requestFullscreen): Das gibt es auf dem iPhone nicht und in eingebetteten
// Seiten (OneNote über Genially) nur mit Erlaubnis; «ganzes Fenster» geht überall.
// ═══════════════════════════════════════════════════════════════════
const J10FS = { mode: null, STEPS: [1, 1.25, 1.5, 1.75, 2, 2.5, 3], lvl: -1, el: {} };

// Schriftstufe: gewählt (gemerkt) oder Vorgabe nach Fensterbreite (schmal 1×, sonst 1.5×)
function fsLevel(w) { return J10FS.lvl >= 0 && J10FS.lvl < J10FS.STEPS.length ? J10FS.lvl : (w < 700 ? 0 : 2); }
function fsClampLevel(l) { return Math.max(0, Math.min(J10FS.STEPS.length - 1, Math.round(Number(l)) || 0)); }
if (typeof module !== 'undefined' && module.exports) module.exports = { J10FS, fsLevel, fsClampLevel };

if (typeof document !== 'undefined' && typeof window !== 'undefined' && window.addEventListener) (function () {
  const $ = id => document.getElementById(id);
  const vis = x => !!x && x.getClientRects().length > 0;   // offsetParent taugt nicht: bei position:fixed ist es immer null
  const T = { pic: 'Bild im Vollbild zeigen', card: 'Rechenweg im Vollbild zeigen', off: 'Vollbild beenden', dn: 'Schrift im Rechenweg kleiner', up: 'Schrift im Rechenweg grösser' };
  try { const v = localStorage.getItem('j10-fscz'); if (v !== null && v !== '' && isFinite(Number(v))) J10FS.lvl = fsClampLevel(v); } catch (e) { /* kein Speicher */ }

  const st = document.createElement('style');
  st.textContent = `
#fs-pic-btn{position:absolute;top:8px;right:8px;z-index:45;width:30px;height:30px;min-width:0;padding:0;margin:0;display:flex;align-items:center;justify-content:center;border:1px solid var(--border);border-radius:8px;background:var(--bg-sidebar);color:var(--text);font:400 17px/1 system-ui,sans-serif;cursor:pointer;opacity:.6;box-shadow:0 1px 4px rgba(0,0,0,.12)}
#fs-pic-btn:hover,#fs-pic-btn:focus-visible{opacity:1}
#func-labels-overlay,#td-legend{right:48px}
.fs-tools{display:flex;align-items:center;gap:10px;flex-shrink:0;margin-left:auto}
.fs-b{cursor:pointer;opacity:.55;font:400 15px/1 system-ui,sans-serif;user-select:none;-webkit-user-select:none;padding:2px 3px;border-radius:5px}
.fs-b:hover,.fs-b:focus-visible{opacity:1}
.fs-b.fs-a{display:none;font-weight:600;font-size:13px;border:1px solid var(--border-input);padding:3px 7px;opacity:.8}
.fs-b.fs-a.fs-end{opacity:.3;cursor:default}
body.j10fs .sidebar,body.j10fs .sidebar-overlay,body.j10fs .range-bar,body.j10fs #env-hint,body.j10fs #topic-tip{display:none !important}
body.j10fs-pic #dif-card{display:none !important}
body.j10fs-pic #fs-pic-btn{opacity:.45}
body.j10fs-pic #fs-pic-btn:hover{opacity:1}
body.j10fs-card #fs-pic-btn,body.j10fs-tip #fs-pic-btn{display:none}
#dif-card.j10fs,#solve-tooltip.j10fs{position:fixed !important;inset:0 !important;top:0 !important;left:0 !important;right:0 !important;bottom:0 !important;width:auto !important;height:auto !important;max-width:none !important;max-height:none !important;z-index:10030 !important;border:0 !important;border-radius:0 !important;box-shadow:none !important}
#dif-card.j10fs .dif-card-head{font-size:16px;padding:10px 18px}
#dif-card.j10fs #dif-card-body{padding:10px 22px 28px}
#dif-card.j10fs .fs-a,#solve-tooltip.j10fs .fs-a{display:inline-block}
#dif-card.j10fs .fs-b,#solve-tooltip.j10fs .fs-b{font-size:17px}
#dif-card.j10fs .fs-b.fs-a,#solve-tooltip.j10fs .fs-b.fs-a{font-size:14px}
#dif-card.j10fs #dif-card-close{font-size:19px}
#dif-card.j10fs .sv,#solve-tooltip.j10fs .sv{font-size:calc(14px * var(--j10fsz, 1.5)) !important}
body.beam #dif-card.j10fs .sv,body.beam #solve-tooltip.j10fs .sv{font-size:calc(19px * var(--j10fsz, 1.5)) !important}
#dif-card.j10fs #dif-card-body > .sv{max-width:46em;margin:0 auto;column-width:auto !important;columns:auto !important}
#solve-tooltip.j10fs{padding:10px 22px 0 !important;font-size:calc(11.5px * var(--j10fsz, 1.5)) !important}
body.beam #solve-tooltip.j10fs{font-size:calc(15px * var(--j10fsz, 1.5)) !important}
#solve-tooltip.j10fs #solve-tooltip-title{font-size:16px !important;font-family:system-ui,sans-serif}
#solve-tooltip.j10fs #solve-tooltip-content{max-height:calc(100vh - 52px) !important;height:calc(100vh - 52px);box-sizing:border-box;padding-bottom:24px}
#solve-tooltip.j10fs #solve-tooltip-content > *{max-width:46em;margin-left:auto;margin-right:auto}
`;
  document.head.appendChild(st);

  const mkSpan = (id, txt, title, cls, fn) => {
    const b = document.createElement('span'); if (id) b.id = id; b._de = title; b.className = 'fs-b' + (cls ? ' ' + cls : ''); b.textContent = txt; b.title = title; b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0'); b.setAttribute('aria-label', title);
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); fn(); });
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
    return b;
  };
  // Der deutsche Text wird am Knopf gemerkt (angezeigt wird evtl. die Übersetzung aus 23_autotranslate.js)
  const setTitle = (b, t) => { if (b && b._de !== t) { b._de = t; b.title = t; b.setAttribute('aria-label', t); } };
  // Die Übersetzung liest title/aria-label von <span> erst, wenn sich das Attribut ändert: einmal anstossen
  const poke = () => document.querySelectorAll('.fs-b').forEach(b => { if (b._de) ['title', 'aria-label'].forEach(a => b.setAttribute(a, b._de)); });

  function fsSync() {
    const E = J10FS.el, m = J10FS.mode, lv = fsLevel(window.innerWidth), z = J10FS.STEPS[lv];
    document.body.classList.toggle('j10fs', !!m);
    ['pic', 'card', 'tip'].forEach(k => document.body.classList.toggle('j10fs-' + k, m === k));
    if (E.card) { E.card.classList.toggle('j10fs', m === 'card'); E.card.style.setProperty('--j10fsz', String(z)); }
    if (E.tip) { E.tip.classList.toggle('j10fs', m === 'tip'); E.tip.style.setProperty('--j10fsz', String(z)); }
    if (E.pic) { E.pic.textContent = m === 'pic' ? '⤡' : '⤢'; setTitle(E.pic, m === 'pic' ? T.off : T.pic); }
    if (E.cardB) { E.cardB.textContent = m === 'card' ? '⤡' : '⤢'; setTitle(E.cardB, m === 'card' ? T.off : T.card); }
    if (E.tipB) { E.tipB.textContent = m === 'tip' ? '⤡' : '⤢'; setTitle(E.tipB, m === 'tip' ? T.off : T.card); }
    document.querySelectorAll('.fs-dn').forEach(b => b.classList.toggle('fs-end', lv <= 0));
    document.querySelectorAll('.fs-up').forEach(b => b.classList.toggle('fs-end', lv >= J10FS.STEPS.length - 1));
    fsPlace();
  }
  // Der Knopf des Bildes steht links neben der Karte bzw. dem Lösungsweg, wenn diese rechts im Bild stehen
  function fsPlace() {
    const E = J10FS.el; if (!E.pic) return;
    let off = 0;
    const shown = x => vis(x) && !x.classList.contains('j10fs');
    const wrap = $('canvas-wrap');
    if (!J10FS.mode && wrap) {                                                  // geometrisch: wie weit ragt die Karte von rechts ins Bild? (in der Geometrie steht sie neben der Fläche)
      const wr = wrap.getBoundingClientRect();
      [E.card, E.tip].forEach(x => { if (!shown(x)) return; const r = x.getBoundingClientRect(); if (r.right > wr.right - 40 && r.left < wr.right && r.top < wr.top + 46 && r.bottom > wr.top + 8) off = Math.max(off, wr.right - r.left); });
      if (off > wr.width - 60) off = 0;                                         // Karte über die ganze Breite: Knopf bleibt in der Ecke
    }
    const r = (8 + off) + 'px'; if (E.pic.style.right !== r) E.pic.style.right = r;
  }
  function fsRedraw() {
    try { window.dispatchEvent(new Event('resize')); } catch (e) { /* alter Browser */ }
    if (typeof scheduleDraw === 'function') scheduleDraw();
    setTimeout(() => { fsPlace(); if (typeof scheduleDraw === 'function') scheduleDraw(); }, 60);
  }
  function fsSet(mode) {
    if (mode === 'card' && !vis(J10FS.el.card)) mode = null;
    if (mode === 'tip' && !vis(J10FS.el.tip)) mode = null;
    if (mode === J10FS.mode) return;
    const sc = J10FS.mode === 'card' || mode === 'card' ? $('dif-card-body') : null, top = sc && sc.scrollHeight > 0 ? sc.scrollTop / sc.scrollHeight : 0;
    J10FS.mode = mode || null; fsSync(); fsRedraw(); poke();
    if (sc) setTimeout(() => { sc.scrollTop = Math.round(top * sc.scrollHeight); }, 0);     // dieselbe Stelle des Rechenwegs bleibt oben
  }
  function fsToggle(mode) { fsSet(J10FS.mode === mode ? null : mode); }
  function fsSetLevel(l) {
    const lv = fsClampLevel(l); J10FS.lvl = lv; try { localStorage.setItem('j10-fscz', String(lv)); } catch (e) { /* kein Speicher */ }
    fsSync();
  }
  window.j10FsSet = fsSet; window.j10FsToggle = fsToggle; window.j10FsLevel = fsSetLevel;

  function fsBuild() {
    const E = J10FS.el, wrap = $('canvas-wrap'); if (!wrap || E.pic) return;
    // 1. Bild
    const b = E.pic = document.createElement('button'); b.id = 'fs-pic-btn'; b.type = 'button';
    b.addEventListener('click', e => { e.preventDefault(); fsToggle('pic'); b.blur(); });
    ['mousedown', 'pointerdown', 'touchstart', 'dblclick', 'wheel'].forEach(ev => b.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
    wrap.appendChild(b);
    const tools = (kind, zoomId) => { const t = document.createElement('span'); t.className = 'fs-tools';
      t.appendChild(mkSpan('', 'A−', T.dn, 'fs-a fs-dn', () => fsSetLevel(fsLevel(window.innerWidth) - 1)));
      t.appendChild(mkSpan('', 'A+', T.up, 'fs-a fs-up', () => fsSetLevel(fsLevel(window.innerWidth) + 1)));
      const z = mkSpan(zoomId, '⤢', T.card, '', () => fsToggle(kind)); t.appendChild(z); return [t, z]; };
    // 2. Rechenweg-Karte: A− A+ ⤢ ✕ stehen zusammen rechts im Kopf
    E.card = $('dif-card');
    const cl = $('dif-card-close');
    if (E.card && cl && cl.parentNode) { const [t, z] = tools('card', 'dif-card-fs'); E.cardB = z; cl.parentNode.insertBefore(t, cl); t.appendChild(cl); }
    // 3. Lösungsweg im Thema «Funktionen: Werkzeug»
    E.tip = $('solve-tooltip');
    const tt = $('solve-tooltip-title'), x = tt && tt.parentNode ? tt.parentNode.lastElementChild : null;
    if (E.tip && x && x !== tt) { const [t, z] = tools('tip', 'solve-fs'); E.tipB = z; tt.parentNode.insertBefore(t, x); t.appendChild(x); }
    // Karte oder Lösungsweg verschwindet, Thema wechselt, Themenübersicht geht auf: Vollbild beenden; sonst Knopf nachführen
    const watch = () => {
      const m = J10FS.mode;
      if (m === 'card' && !vis(E.card)) fsSet(null);
      else if (m === 'tip' && !vis(E.tip)) fsSet(null);
      else fsPlace();
    };
    if (typeof MutationObserver === 'function') {
      [E.card, E.tip].forEach(x => { if (x) new MutationObserver(watch).observe(x, { attributes: true, attributeFilter: ['style', 'class'] }); });
      new MutationObserver(() => { if (J10FS.mode) fsSet(null); }).observe(document.body, { attributes: true, attributeFilter: ['data-env'] });
      const tp = $('topics'); if (tp) new MutationObserver(() => { if (J10FS.mode && tp.style.display !== 'none') fsSet(null); }).observe(tp, { attributes: true, attributeFilter: ['style'] });
    }
    if (typeof ResizeObserver === 'function') [E.card, E.tip].forEach(x => { if (x) new ResizeObserver(fsPlace).observe(x); });
    window.addEventListener('resize', () => { if (J10FS.mode) fsSync(); else fsPlace(); });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || !J10FS.mode) return;
      const t = e.composedPath ? e.composedPath()[0] : e.target, tag = t && t.tagName ? t.tagName : '';
      if (/^(INPUT|TEXTAREA|SELECT|MATH-FIELD)$/.test(tag) || (t && t.closest && t.closest('math-field'))) return;   // Esc im Eingabefeld gehört dem Feld
      if (document.getElementById('j10quiz')) return;
      fsSet(null);
    });
    fsSync(); setTimeout(poke, 1200);
    document.addEventListener('langchange', () => setTimeout(poke, 50));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fsBuild); else fsBuild();
})();
