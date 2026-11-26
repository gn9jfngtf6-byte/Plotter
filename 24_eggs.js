// ============================================================
// 24_eggs.js — Herzkurve, zwei Spiele und gemeinsame Bausteine der Spiele
// ------------------------------------------------------------
// Alles hier ist rein optional und greift NICHT in Berechnungen, Rechenwege, Speichern
// oder den LaTeX-Export ein. Der Schalter «Spiele anzeigen» in den Einstellungen schaltet
// die Spiele und die Herzkurve ab (localStorage 'plotter_eggs_on'). Im Beamer-Modus gibt es kein Konfetti.
//
// Inhalt (seit tr49; alles Übrige ist entfernt):
//   · Herzkurve: «herz» in ein Funktionsfeld tippen («Funktionen: Werkzeug»)
//   · Spiele «Parabelschiessen» (Kachel Quadratische Funktionen) und «Nullstellen-Jagd» (Funktionen: Werkzeug);
//     geöffnet werden sie über den Knopf «Spiel» (24b_games.js, dort stehen die Spiele der übrigen Kacheln)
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

  const LS_ON = 'plotter_eggs_on', LS_BEST = 'plotter_eggs_best', LS_ZBEST = 'plotter_eggs_zbest';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const MINUS = '−';
  const isDark = () => { try { return typeof darkMode !== 'undefined' && !!darkMode; } catch (e) { return false; } };
  const isBeam = () => { try { return typeof beamMode !== 'undefined' && !!beamMode; } catch (e) { return false; } };
  const reducedMotion = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  function enabled() { return lsGet(LS_ON) !== '0'; }
  function setEnabled(on) {
    lsSet(LS_ON, on ? '1' : '0');
    const cb = document.getElementById('chk-eggs'); if (cb) cb.checked = !!on;
    if (!on) closeGame();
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
.egg-tabs{display:flex;gap:4px;}
.egg-tabs button{border:1px solid var(--border,#d6dae1);background:var(--bg-input,#fff);color:var(--text,#1f2937);padding:4px 10px;border-radius:8px;cursor:pointer;font-size:13px;}
.egg-tabs button.on{background:#378ADD;border-color:#378ADD;color:#fff;}
.egg-sub{font-size:12.5px;color:var(--text-muted,#6b7280);margin:4px 0 8px;}
.egg-cv{width:100%;aspect-ratio:4/3;display:block;border-radius:10px;border:1px solid var(--border,#d6dae1);touch-action:none;}
.egg-cv.wide{aspect-ratio:16/9;}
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

  const pal = () => { const dk = isDark(); return { dk, bg: dk ? '#141a26' : '#f8fafc', grid: dk ? '#232c3d' : '#e5e9f0', axis: dk ? '#6b7690' : '#8a93a6', txt: dk ? '#c3cbe0' : '#475569', muted: dk ? '#94a0b8' : '#6b7280', blue: dk ? '#60a5fa' : '#2563eb', gold: '#f59e0b', green: dk ? '#34d399' : '#059669', orange: dk ? '#fb923c' : '#ea580c', red: dk ? '#f87171' : '#dc2626', violet: '#8b5cf6' }; };
  const fmtN = v => { let s = (Math.round(v * 100) / 100).toString(); if (s === '-0') s = '0'; return s.replace('-', MINUS).replace('.', ','); };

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

  // ═════════════════════════ Spiele (Parabelschiessen, Nullstellen-Jagd) ═════════════════════════
  const XR = 6, YR = 4.5;
  let G = null, Z = null, gKind = 'parabel', gOv = null, gCv = null, gLevel = 1, gBest = parseInt(lsGet(LS_BEST) || '1', 10) || 1, zRaf = 0;
  function polyText(a, b, c) {
    let s = '', first = true;
    const term = (co, v) => {
      if (Math.abs(co) < 1e-9) return;
      const sign = co < 0 ? MINUS : '+', m = Math.abs(co), t = ((Math.abs(m - 1) < 1e-9 && v) ? '' : fmtN(m)) + v;
      if (first) { s += (co < 0 ? MINUS : '') + t; first = false; } else s += ' ' + sign + ' ' + t;
    };
    term(a, 'x²'); term(b, 'x'); term(c, '');
    return 'y = ' + (s || '0');
  }
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  function genLevel(n) {
    const range = (lo, hi, st) => { const r = []; for (let v = lo; v <= hi + 1e-9; v += st) r.push(Math.round(v * 100) / 100); return r; };
    let As, Bs, Cs, xr;
    if (n <= 2) { As = [-1, -0.5, 0.5, 1]; Bs = range(-2, 2, 1); Cs = range(-2, 2, 1); xr = [-3, 3]; }
    else if (n <= 5) { As = range(-1.5, 1.5, 0.25).filter(v => v !== 0); Bs = range(-3, 3, 0.5); Cs = range(-3, 3, 0.5); xr = [-4, 4]; }
    else { As = range(-2, 2, 0.25).filter(v => v !== 0); Bs = range(-4, 4, 0.25); Cs = range(-4, 4, 0.25); xr = [-5, 5]; }
    for (let tries = 0; tries < 4000; tries++) {
      const a = pick(As), b = pick(Bs), c = pick(Cs);
      const xs = []; let guard = 0;
      while (xs.length < 3 && guard++ < 50) { const x = xr[0] + Math.floor(Math.random() * (xr[1] - xr[0] + 1)); if (!xs.includes(x)) xs.push(x); }
      if (xs.length < 3) continue;
      const stars = xs.map(x => ({ x, y: a * x * x + b * x + c }));
      if (stars.some(s => Math.abs(s.y) > 3.7)) continue;
      let ok = true;
      for (let i = 0; i < 3 && ok; i++) for (let j = i + 1; j < 3; j++) if (Math.hypot(stars[i].x - stars[j].x, stars[i].y - stars[j].y) < 1.2) ok = false;
      if (!ok) continue;
      if (stars.some(s => Math.abs(s.x * s.x - s.y) < 0.4)) continue;
      return { n, sol: { a, b, c }, stars, a: 1, b: 0, c: 0, hints: 0, solved: false, reveal: false };
    }
    return { n, sol: { a: 1, b: 0, c: -2 }, stars: [{ x: -2, y: 2 }, { x: 0, y: -2 }, { x: 2, y: 2 }], a: 1, b: 0, c: 0, hints: 0, solved: false, reveal: false };
  }
  const TOL = 0.1;
  const hitOf = (g, s) => Math.abs(g.a * s.x * s.x + g.b * s.x + g.c - s.y) <= TOL;

  function buildGame() {
    gOv = document.createElement('div'); gOv.className = 'egg-ov'; gOv.id = 'egg-game';
    gOv.innerHTML = `
<div class="egg-card" role="dialog" aria-modal="true">
  <div class="egg-head"><div class="egg-tabs"><button type="button" data-g="parabel">Parabelschiessen</button><button type="button" data-g="zeros">Nullstellen-Jagd</button></div>
    <div class="egg-lvl" id="eg-level"></div><button type="button" class="egg-x" id="eg-close" aria-label="Schliessen">✕</button></div>
  <p class="egg-sub" id="eg-sub"></p>
  <canvas id="eg-cv" class="egg-cv"></canvas>
  <div class="egg-eq" id="eg-eq"></div>
  <div class="egg-sl" id="eg-sl">
    <span>a</span><input type="range" id="eg-a" min="-2" max="2" step="0.25"><span class="egg-v" id="eg-av"></span>
    <span>b</span><input type="range" id="eg-b" min="-4" max="4" step="0.25"><span class="egg-v" id="eg-bv"></span>
    <span>c</span><input type="range" id="eg-c" min="-4" max="4" step="0.25"><span class="egg-v" id="eg-cv2"></span>
  </div>
  <div class="egg-foot"><div class="egg-msg" id="eg-msg"></div>
    <button type="button" id="eg-hint">Tipp</button>
    <button type="button" id="eg-next">Neues Level</button></div>
</div>`;
    document.body.appendChild(gOv);
    gCv = gOv.querySelector('#eg-cv');
    gOv.addEventListener('mousedown', e => { if (e.target === gOv) closeGame(); });
    gOv.querySelector('#eg-close').onclick = closeGame;
    gOv.querySelectorAll('.egg-tabs button').forEach(b => b.onclick = () => openGame(b.getAttribute('data-g')));
    ['a', 'b', 'c'].forEach(k => gOv.querySelector('#eg-' + k).addEventListener('input', e => { if (!G) return; G[k] = parseFloat(e.target.value); gUpdate(); }));
    gOv.querySelector('#eg-hint').onclick = () => (gKind === 'zeros' ? zHint() : gHint());
    gOv.querySelector('#eg-next').onclick = () => { if (gKind === 'zeros') zStart(Z && Z.done ? Z.round + 1 : (Z ? Z.round : 1)); else { if (G && G.solved) gLevel++; startLevel(); } };
    gCv.addEventListener('pointerdown', zClick);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (gOv && gOv.classList.contains('open')) { e.stopPropagation(); closeGame(); } } }, true);
    window.addEventListener('resize', () => { if (gOv && gOv.classList.contains('open')) (gKind === 'zeros' ? zDraw() : gDraw()); });
  }
  function openGame(kind) {
    if (!gOv) buildGame();
    gKind = kind === 'zeros' ? 'zeros' : kind === 'parabel' ? 'parabel' : gKind;
    gOv.querySelectorAll('.egg-tabs button').forEach(b => b.classList.toggle('on', b.getAttribute('data-g') === gKind));
    const zz = gKind === 'zeros';
    gOv.querySelector('#eg-sl').style.display = zz ? 'none' : '';
    gOv.querySelector('#eg-eq').style.display = zz ? 'none' : '';
    gOv.querySelector('#eg-sub').textContent = zz ? 'Klicke so schnell wie möglich auf alle Nullstellen des Graphen. Ein Fehlklick kostet 2 Sekunden.' : 'Stelle a, b und c so ein, dass die Parabel durch alle drei Sterne läuft.';
    gOv.classList.add('open');
    cancelAnimationFrame(zRaf);
    if (zz) zStart(Z ? Z.round : 1); else startLevel();
  }
  function closeGame() { if (gOv) gOv.classList.remove('open'); cancelAnimationFrame(zRaf); }
  function startLevel() {
    G = genLevel(gLevel);
    ['a', 'b', 'c'].forEach(k => { gOv.querySelector('#eg-' + k).value = G[k]; });
    gOv.querySelector('#eg-next').classList.remove('primary');
    gOv.querySelector('#eg-next').textContent = 'Neues Level';
    gOv.querySelector('#eg-hint').disabled = false;
    gOv.querySelector('#eg-msg').textContent = '';
    gOv.querySelector('#eg-level').textContent = 'Level ' + G.n + (gBest > 1 ? ' · Rekord: Level ' + gBest : '');
    gUpdate();
  }
  function gHint() {
    if (!G || G.solved) return;
    G.hints++;
    const m = gOv.querySelector('#eg-msg');
    if (G.hints === 1) m.textContent = G.sol.a > 0 ? 'Tipp: Die Parabel ist nach oben geöffnet (a > 0).' : 'Tipp: Die Parabel ist nach unten geöffnet (a < 0).';
    else if (G.hints === 2) m.textContent = 'Tipp: Der Schnittpunkt mit der y-Achse ist c = ' + fmtN(G.sol.c) + '.';
    else { G.reveal = true; m.textContent = 'Die gestrichelte Linie zeigt eine mögliche Lösung.'; gOv.querySelector('#eg-hint').disabled = true; }
    gDraw();
  }
  function gUpdate() {
    const q = id => gOv.querySelector('#' + id);
    q('eg-av').textContent = fmtN(G.a); q('eg-bv').textContent = fmtN(G.b); q('eg-cv2').textContent = fmtN(G.c);
    q('eg-eq').textContent = polyText(G.a, G.b, G.c);
    const hits = G.stars.filter(s => hitOf(G, s)).length;
    if (hits === 3 && !G.solved) {
      G.solved = true;
      if (G.n + 1 > gBest) { gBest = G.n + 1; lsSet(LS_BEST, String(gBest)); }
      confetti(120);
      q('eg-next').classList.add('primary'); q('eg-next').textContent = 'Nächstes Level'; q('eg-hint').disabled = true;
      q('eg-msg').textContent = 'Geschafft! Die Parabel läuft durch alle Sterne.';
    } else if (!G.solved && !(G.hints >= 1 && hits === 0)) q('eg-msg').textContent = hits + ' von 3 Sternen getroffen';
    gDraw();
  }
  // gemeinsames Koordinatensystem der Spiele
  function gFrame() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), cw = gCv.clientWidth || 560, ch = gCv.clientHeight || 420;
    if (gCv.width !== Math.round(cw * dpr) || gCv.height !== Math.round(ch * dpr)) { gCv.width = Math.round(cw * dpr); gCv.height = Math.round(ch * dpr); }
    const cx = gCv.getContext('2d'); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = Object.assign(pal(), { curve: isDark() ? '#60a5fa' : '#2563eb', star: '#8b5cf6' }), W = cw, H = ch;
    const X = x => (x + XR) / (2 * XR) * W, Y = y => (YR - y) / (2 * YR) * H;
    cx.fillStyle = P.bg; cx.fillRect(0, 0, W, H);
    cx.lineWidth = 1; cx.strokeStyle = P.grid; cx.beginPath();
    for (let x = -XR; x <= XR; x++) { cx.moveTo(X(x), 0); cx.lineTo(X(x), H); }
    for (let y = -4; y <= 4; y++) { cx.moveTo(0, Y(y)); cx.lineTo(W, Y(y)); }
    cx.stroke();
    cx.strokeStyle = P.axis; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(0, Y(0)); cx.lineTo(W, Y(0)); cx.moveTo(X(0), 0); cx.lineTo(X(0), H); cx.stroke();
    cx.fillStyle = P.muted; cx.font = '11px -apple-system,system-ui,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'top';
    for (let x = -5; x <= 5; x++) if (x) cx.fillText(String(x).replace('-', MINUS), X(x), Y(0) + 4);
    cx.textAlign = 'right'; cx.textBaseline = 'middle';
    for (let y = -4; y <= 4; y++) if (y) cx.fillText(String(y).replace('-', MINUS), X(0) - 5, Y(y));
    const curve = (g, color, dash, lw) => {
      cx.strokeStyle = color; cx.lineWidth = lw; cx.setLineDash(dash); cx.beginPath();
      let pen = false;
      for (let i = 0; i <= 400; i++) { const x = -XR + 2 * XR * i / 400, y = g(x);
        if (!isFinite(y) || y > YR + 20 || y < -YR - 20) { pen = false; continue; }
        if (!pen) { cx.moveTo(X(x), Y(y)); pen = true; } else cx.lineTo(X(x), Y(y)); }
      cx.stroke(); cx.setLineDash([]);
    };
    const star = (px, py, fill, glow) => {
      const R = 12, r = 5; cx.save(); if (glow) { cx.shadowColor = P.gold; cx.shadowBlur = 14; }
      cx.beginPath(); for (let k = 0; k < 10; k++) { const ang = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r : R; cx.lineTo(px + rad * Math.cos(ang), py + rad * Math.sin(ang)); }
      cx.closePath(); cx.fillStyle = fill; cx.fill(); cx.lineWidth = 1.2; cx.strokeStyle = P.dk ? '#0b0f18' : '#ffffff'; cx.stroke(); cx.restore();
    };
    return { cx, P, W, H, X, Y, curve, star };
  }
  function gDraw() {
    if (!G || !gCv || gKind !== 'parabel') return;
    const { cx, P, X, Y, curve, star } = gFrame();
    if (G.reveal) curve(x => G.sol.a * x * x + G.sol.b * x + G.sol.c, P.dk ? '#fbbf24aa' : '#f59e0baa', [6, 5], 2);
    curve(x => G.a * x * x + G.b * x + G.c, P.curve, [], 2.6);
    G.stars.forEach(s => {
      const hit = hitOf(G, s), px = X(s.x), py = Y(s.y);
      star(px, py, hit ? P.gold : P.star, hit);
      cx.font = '11.5px -apple-system,system-ui,sans-serif'; cx.textAlign = 'left'; cx.textBaseline = 'bottom';
      const lbl = '(' + fmtN(s.x) + ' | ' + fmtN(Math.round(s.y * 100) / 100) + ')';
      cx.lineJoin = 'round'; cx.lineWidth = 3.5; cx.strokeStyle = P.bg; cx.strokeText(lbl, px + 10, py - 8);
      cx.fillStyle = P.txt; cx.fillText(lbl, px + 10, py - 8);
    });
  }
  // ── Nullstellen-Jagd: Polynom mit k Nullstellen (Vielfache von 0,5), Klick in die Nähe trifft ──
  function zGen(round) {
    const k = Math.min(5, 2 + Math.floor((round - 1) / 2));
    for (let tries = 0; tries < 500; tries++) {
      const R = [];
      while (R.length < k) { const r = Math.round((Math.random() * 9 - 4.5) * 2) / 2; if (R.every(q => Math.abs(q - r) >= 1)) R.push(r); }
      R.sort((a, b) => a - b);
      const raw = x => R.reduce((p, r) => p * (x - r), 1);
      let mx = 0; for (let i = 0; i <= 200; i++) { const x = R[0] - 0.6 + (R[k - 1] - R[0] + 1.2) * i / 200; mx = Math.max(mx, Math.abs(raw(x))); }
      if (!(mx > 0)) continue;
      const a = (Math.random() < 0.5 ? -1 : 1) * 3.2 / mx;
      return { round, R, f: x => a * raw(x), found: R.map(() => false), miss: [], t0: performance.now(), done: false, time: 0, hint: false };
    }
    return null;
  }
  function zStart(round) {
    Z = zGen(round || 1); if (!Z) return;
    const best = parseFloat(lsGet(LS_ZBEST) || '0');
    gOv.querySelector('#eg-level').textContent = 'Runde ' + Z.round + ' · ' + Z.R.length + ' Nullstellen' + (best > 0 ? ' · Bestzeit ' + fmtN(best) + ' s' : '');
    gOv.querySelector('#eg-next').classList.remove('primary'); gOv.querySelector('#eg-next').textContent = 'Neue Runde';
    gOv.querySelector('#eg-hint').disabled = false;
    cancelAnimationFrame(zRaf);
    (function loop() { zDraw(); if (Z && !Z.done && gOv.classList.contains('open') && gKind === 'zeros') zRaf = requestAnimationFrame(loop); })();
  }
  function zClick(e) {
    if (gKind !== 'zeros' || !Z || Z.done) return;
    const r = gCv.getBoundingClientRect(), x = -XR + 2 * XR * (e.clientX - r.left) / r.width, y = YR - 2 * YR * (e.clientY - r.top) / r.height;
    let bi = -1, bd = 1e9; Z.R.forEach((q, i) => { const d = Math.abs(q - x); if (!Z.found[i] && d < bd) { bd = d; bi = i; } });
    if (bi >= 0 && bd <= 0.3 && Math.abs(y) < 1.2) Z.found[bi] = true; else Z.miss.push([x, y]);
    if (Z.found.every(Boolean)) {
      Z.done = true; Z.time = (performance.now() - Z.t0) / 1000 + 2 * Z.miss.length;
      const best = parseFloat(lsGet(LS_ZBEST) || '0'), rec = !(best > 0) || Z.time < best;
      if (rec) lsSet(LS_ZBEST, String(Math.round(Z.time * 10) / 10));
      gOv.querySelector('#eg-msg').textContent = 'Alle ' + Z.R.length + ' Nullstellen in ' + fmtN(Z.time) + ' s' + (Z.miss.length ? ' (davon ' + 2 * Z.miss.length + ' s Strafe)' : '') + (rec ? ' – neue Bestzeit!' : '.');
      gOv.querySelector('#eg-next').classList.add('primary'); gOv.querySelector('#eg-next').textContent = 'Nächste Runde';
      gOv.querySelector('#eg-hint').disabled = true;
      confetti(110);
    }
    zDraw();
  }
  function zHint() { if (!Z || Z.done) return; Z.hint = true; Z.t0 -= 3000; gOv.querySelector('#eg-hint').disabled = true; zDraw(); }
  function zDraw() {
    if (!Z || !gCv || gKind !== 'zeros') return;
    const { cx, P, X, Y, curve, star } = gFrame();
    curve(Z.f, P.curve, [], 2.6);
    if (Z.hint) Z.R.forEach((r, i) => { if (Z.found[i]) return; cx.fillStyle = 'rgba(245,158,11,.18)'; cx.fillRect(X(Math.floor(r)), 0, X(1) - X(0), Y(-YR)); });
    Z.R.forEach((r, i) => { if (Z.found[i]) star(X(r), Y(0), P.gold, true); });
    cx.strokeStyle = P.red; cx.lineWidth = 2.2;
    Z.miss.forEach(m => { const px = X(m[0]), py = Y(m[1]); cx.beginPath(); cx.moveTo(px - 5, py - 5); cx.lineTo(px + 5, py + 5); cx.moveTo(px + 5, py - 5); cx.lineTo(px - 5, py + 5); cx.stroke(); });
    if (!Z.done) gOv.querySelector('#eg-msg').textContent = Z.found.filter(Boolean).length + ' von ' + Z.R.length + ' · ' + fmtN(Math.floor(((performance.now() - Z.t0) / 1000 + 2 * Z.miss.length) * 10) / 10) + ' s';
  }

  // ───────────────────────── Start ─────────────────────────
  function init() { const cb = document.getElementById('chk-eggs'); if (cb) cb.checked = enabled(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.EGGS = { onExpr, setEnabled, enabled, toast, confetti, openGame, closeGame, makeHeart, wordOf, _genLevel: genLevel, _zGen: zGen };
})();
