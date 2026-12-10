// ============================================================
// 24_eggs.js — Herzkurve und gemeinsame Bausteine der Spiele
// ------------------------------------------------------------
// Alles hier ist rein optional und greift NICHT in Berechnungen, Rechenwege, Speichern
// oder den LaTeX-Export ein. Der Schalter «Spiele anzeigen» in den Einstellungen schaltet
// die Spiele und die Herzkurve ab (localStorage 'plotter_eggs_on'). Im Beamer-Modus gibt es kein Konfetti.
//
// Inhalt (seit tr49; alles Übrige ist entfernt):
//   · Herzkurve: «herz» in ein Funktionsfeld tippen («Funktionen: Werkzeug»)
//   · Stile der Spielfenster (.egg-…), Schalter «Spiele anzeigen»; die Spiele selbst stehen in 24b_games.js
//     (das alte Fenster mit «Parabelschiessen» und «Nullstellen-Jagd» ist seit tr85 entfernt, beide gibt es in 24b_games.js)
//   · Hinweis unten am Bildschirm (toast) und Konfetti, auch von 24b_games.js und 09_events.js benutzt
//
// Texte stehen auf Deutsch im DOM; 23_autotranslate.js übersetzt sie.
//
// Einhängepunkte (optional-verkettet, d.h. ohne diese Datei läuft alles):
//   06_ui_functions.js  → EGGS.onExpr(fn, i, raw)   im 'input'-Handler der Funktionsfelder
//   04_analysis.js      → fn.noSpecials             überspringt Spezialpunkte (Herz)
// ============================================================
(function () {
  'use strict';

  const LS_ON = 'plotter_eggs_on';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const isBeam = () => { try { return typeof beamMode !== 'undefined' && !!beamMode; } catch (e) { return false; } };
  const reducedMotion = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  function enabled() { return lsGet(LS_ON) !== '0'; }
  function setEnabled(on) {
    lsSet(LS_ON, on ? '1' : '0');
    const cb = document.getElementById('chk-eggs'); if (cb) cb.checked = !!on;
  }

  // ───────────────────────── Styles ─────────────────────────
  const css = document.createElement('style');
  css.textContent = `
#egg-toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,16px);max-width:min(600px,calc(100vw - 32px));
  background:var(--bg-sidebar,#fff);color:var(--text,#1f2937);border:1px solid var(--border,#d6dae1);border-radius:12px;
  box-shadow:0 8px 28px rgba(20,28,50,.22);padding:10px 16px;font-size:13.5px;line-height:1.45;z-index:10050;
  opacity:0;pointer-events:none;transition:opacity .25s ease,transform .25s ease;text-align:center;}
#egg-toast.show{opacity:1;transform:translate(-50%,0);}
body.beamer #egg-toast,body.beam #egg-toast{font-size:20px;}
#egg-confetti{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:10040;}
.egg-ov{position:fixed;inset:0;background:rgba(15,20,35,.5);z-index:10030;display:none;align-items:center;justify-content:center;padding:12px;}
.egg-ov.open{display:flex;}
.egg-card{background:var(--bg-sidebar,#fff);color:var(--text,#1f2937);border:1px solid var(--border,#d6dae1);border-radius:16px;
  box-shadow:0 18px 60px rgba(0,0,0,.35);width:min(640px,100%);max-height:calc(100vh - 24px);overflow:auto;padding:14px 16px 14px;}
.egg-head{display:flex;align-items:center;gap:10px;margin-bottom:2px;flex-wrap:wrap;}
.egg-head .egg-ttl{font-size:16px;font-weight:700;}
.egg-head .egg-lvl{margin-left:auto;font-size:12px;color:var(--text-muted,#6b7280);}
.egg-head .egg-x{border:0;background:transparent;color:var(--text-muted,#6b7280);font-size:16px;cursor:pointer;padding:2px 6px;border-radius:6px;}
.egg-head .egg-x:hover{background:rgba(127,127,127,.15);}
.egg-sub{font-size:12.5px;color:var(--text-muted,#6b7280);margin:4px 0 8px;}
.egg-cv{width:100%;aspect-ratio:4/3;display:block;border-radius:10px;border:1px solid var(--border,#d6dae1);touch-action:none;}
.egg-eq{margin:8px 0 4px;font-family:'KaTeX_Main','Cambria Math',Georgia,serif;font-size:17px;text-align:center;min-height:24px;}
.egg-sl{display:grid;grid-template-columns:22px 1fr 54px;gap:6px 10px;align-items:center;margin:4px 0 8px;font-size:13px;}
.egg-sl input[type=range]{width:100%;}
.egg-sl .egg-v{text-align:right;font-variant-numeric:tabular-nums;}
.egg-foot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;}
.egg-foot .egg-msg{flex:1;min-width:160px;font-size:13px;}
.egg-foot button,.egg-row button{border:1px solid var(--border,#d6dae1);background:var(--bg-input,#fff);color:var(--text,#1f2937);padding:6px 12px;border-radius:8px;cursor:pointer;font-size:12.5px;}
.egg-foot button.primary{background:#378ADD;border-color:#378ADD;color:#fff;}
.egg-foot button:disabled{opacity:.45;cursor:default;}
.egg-row{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:13px;flex-wrap:wrap;}
.egg-row input[type=number]{width:90px;padding:4px 6px;border:1px solid var(--border,#d6dae1);border-radius:6px;background:var(--bg-input,#fff);color:var(--text,#1f2937);}
`;
  document.head.appendChild(css);

  // ───────────────────────── Hinweis unten am Bildschirm ─────────────────────────
  let toastEl = null, toastTimer = null;
  function toast(text, ms) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.id = 'egg-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = text;
    // Zwei Frames warten, damit die Übersetzungs-Engine (MutationObserver) den Text vor dem Einblenden erwischt
    requestAnimationFrame(() => requestAnimationFrame(() => toastEl.classList.add('show')));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms || 4800);
  }

  // ───────────────────────── Konfetti ─────────────────────────
  let confCv = null, confRaf = 0;
  function fxCanvas() {
    if (!confCv) { confCv = document.createElement('canvas'); confCv.id = 'egg-confetti'; document.body.appendChild(confCv); }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    confCv.width = innerWidth * dpr; confCv.height = innerHeight * dpr;
    return { cx: confCv.getContext('2d'), W: confCv.width, H: confCv.height, dpr };
  }
  function confetti(n) {
    if (reducedMotion() || isBeam()) return;
    const { cx, W, H, dpr } = fxCanvas();
    const cols = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
    const P = [];
    for (let i = 0; i < (n || 140); i++) P.push({
      x: W * (0.2 + 0.6 * Math.random()), y: H * 0.35 + (Math.random() - .5) * 40 * dpr,
      vx: (Math.random() - .5) * 14 * dpr, vy: (-6 - Math.random() * 11) * dpr,
      s: (4 + Math.random() * 6) * dpr, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, c: cols[i % cols.length]
    });
    cancelAnimationFrame(confRaf);
    const t0 = performance.now();
    (function step(now) {
      const dt = now - t0;
      cx.clearRect(0, 0, W, H);
      P.forEach(p => {
        p.vy += 0.38 * dpr; p.vx *= 0.995; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
        cx.globalAlpha = Math.max(0, 1 - dt / 3200);
        cx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.6); cx.restore();
      });
      if (dt < 3300) confRaf = requestAnimationFrame(step); else cx.clearRect(0, 0, W, H);
    })(t0);
  }


  // ═════════════════════════ Herzkurve ═════════════════════════
  function normWord(raw) {
    return String(raw || '').replace(/EC/g, 'e').toLowerCase().replace(/\\[a-z]+/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/œ/g, 'oe').replace(/[^a-zα-ω]/g, '');
  }
  const wordSet = arr => new Set(arr.map(normWord));
  const HEART_WORDS = wordSet(['herz', 'heart', 'coeur', 'cœur', 'corazón', 'cuore', 'serce', 'srdce', 'szív', 'καρδιά']);
  const wordOf = raw => { const w = normWord(raw); return w && w.length <= 24 && HEART_WORDS.has(w) ? 'herz' : ''; };

  const HEART_UP = '(x^2)^(1/3)+a*sqrt(1-x^2)', HEART_UP_NOA = '(x^2)^(1/3)+sqrt(1-x^2)';
  const HEART_DN = '(x^2)^(1/3)-a*sqrt(1-x^2)', HEART_DN_NOA = '(x^2)^(1/3)-sqrt(1-x^2)';
  function fitView(hh, cx0, cy0) {
    try {
      const r = canvas.clientWidth / Math.max(1, canvas.clientHeight);
      view = { xmin: (cx0 || 0) - hh * r, xmax: (cx0 || 0) + hh * r, ymin: (cy0 || 0) - hh, ymax: (cy0 || 0) + hh };
      syncInputs();
    } catch (e) {}
  }
  function refreshFns() { try { clearEvalCache(); renderFuncList(); syncParams(); scheduleComputeSpecials(); scheduleDraw(); pushHistory(); } catch (e) {} }
  function makeHeart(i) {
    if (!functions[i]) return;
    const aUsedElsewhere = functions.some((f, j) => j !== i && typeof extractParams === 'function' && extractParams(f.expr).includes('a'));
    const col = '#e11d48';
    const f1 = functions[i];
    f1.expr = aUsedElsewhere ? HEART_UP_NOA : HEART_UP; f1.color = col; f1.noSpecials = true; f1.visible = true;
    functions.push({ expr: aUsedElsewhere ? HEART_DN_NOA : HEART_DN, color: col, visible: true, noSpecials: true });
    if (!aUsedElsewhere) params.a = { val: 1, min: 0.6, max: 1.4, step: 0.01 };
    fitView(2.4, 0, 0.3);
    refreshFns();
    if (!aUsedElsewhere && params.a) { params.a = { val: 1, min: 0.6, max: 1.4, step: 0.01 }; try { syncParams(); } catch (e) {} }
    toast('Das ist die Herzkurve: x² + (y − ∛(x²))² = 1', 6000);
    if (!aUsedElsewhere && !reducedMotion()) beat();
  }
  let beatRaf = 0;
  // Während des Herzschlags ändert sich der Parameter a. Zustände, die in dieser Zeit in den Verlauf (Rückgängig) geraten sind,
  // bekommen wieder a = 1; gleiche Nachbarn fallen zusammen. So zeigt Rückgängig/Wiederholen nie ein verzogenes Herz.
  function beatTidy(mark) {
    try {
      const isHeart = st => st && st.params && st.params.a && Array.isArray(st.functions) && st.functions.some(f => f && (f.expr === HEART_UP || f.expr === HEART_DN));
      for (let i = mark; i < undoStack.length; i++) if (isHeart(undoStack[i])) undoStack[i].params.a.val = 1;
      for (let i = undoStack.length - 1; i > Math.max(0, mark); i--) if (JSON.stringify(undoStack[i]) === JSON.stringify(undoStack[i - 1])) { undoStack.splice(i, 1); if (historyIdx >= i) historyIdx--; }
      if (typeof updateUndoButtons === 'function') updateUndoButtons();
    } catch (e) {}
  }
  function beat() {
    cancelAnimationFrame(beatRaf);
    const t0 = performance.now(), T = 3000;
    let mark = 0; try { mark = Math.max(0, undoStack.length - 1); } catch (e) {}
    (function step(now) {
      const k = (now - t0) / T;
      if (!params.a) return;
      if (k >= 1) { params.a.val = 1; clearEvalCache(); scheduleDraw(); try { syncParams(); } catch (e) {} beatTidy(mark); return; }
      const ph = (k * 3) % 1;    // drei Schläge, je «Lub-dub»
      const pulse = Math.exp(-Math.pow((ph - 0.12) / 0.07, 2)) + 0.6 * Math.exp(-Math.pow((ph - 0.34) / 0.08, 2));
      params.a.val = 1 + 0.16 * pulse * (1 - k * 0.5);
      clearEvalCache(); scheduleDraw();
      beatRaf = requestAnimationFrame(step);
    })(t0);
  }

  // Hook aus 06_ui_functions.js (Funktionsfelder der Umgebung «Funktionen: Werkzeug»)
  let lastKey = '';
  function onExpr(fn, i, raw) {
    if (!enabled() || !raw) return;
    const key = wordOf(raw);
    if (key && key !== lastKey) { lastKey = key; setTimeout(() => { if (enabled()) { try { makeHeart(i); } catch (e) {} } }, 0); return; }
    if (!key) lastKey = '';
  }

  // ───────────────────────── Start ─────────────────────────
  function init() { const cb = document.getElementById('chk-eggs'); if (cb) cb.checked = enabled(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.EGGS = { onExpr, setEnabled, enabled, toast, confetti, makeHeart, wordOf };
})();
