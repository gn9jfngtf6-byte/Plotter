// 131_idz.js — Interdisziplinarität: zweites Menü neben den Unterkapiteln. Knopf «Interdisziplinarität» oben in der Leiste
// (nach «Quiz» und «Spiel»); die Liste zeigt die Anwendungen der aktuellen Kachel, nach Fach geordnet. Eine Anwendung öffnet die
// passende Ansicht mit eingesetztem Beispiel und zeigt unter der Überschrift Fach, Situation, Frage und (auf Wunsch) die Antwort.
// Daten: IDZ_APPS in 130_idz_apps.js. Bedienung des Menüs wird übersetzt; Titel und Texte der Anwendungen gibt es nur auf Deutsch
// (wie die Quizfragen) – ihre Elemente tragen translate="no".
// Zustand: IDZ.cur = { env, id } steht in captureState()/applyState() (09_events.js) → Rückgängig, Speichern/Laden.
// Platz: Zwischen 701 und 1500 px Fensterbreite rücken die Knöpfe der Leiste etwas zusammen, damit sie mit dem neuen Knopf einzeilig bleibt.
// LaTeX: Ist eine Anwendung aktiv, stellen die Exporte «LaTeX (Bild)» und «LaTeX (Rechenweg)» Situation und Frage voran.
(function () {
  'use strict';
  const IDZ = { cur: null, ans: false, shown: '', menu: null, box: null, btn: null };
  const APPS = () => (typeof IDZ_APPS !== 'undefined' ? IDZ_APPS : {});
  const FACH = () => (typeof IDZ_FACH !== 'undefined' ? IDZ_FACH : {});
  const $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const curEnv = () => { try { return typeof ENV !== 'undefined' && ENV.cur ? ENV.cur : null; } catch (e) { return null; } };
  const listOf = env => APPS()[env] || [];
  const find = (env, id) => listOf(env).find(a => a.id === id) || null;
  // Auswahlfeld der Unterkapitel je Kachel (zum Lesen der aktuellen Ansicht)
  const VIEW_SEL = { intro: 'intro-view', lin: 'lin-view', quad: 'quad-view', pow: 'pow-view', exp: 'exp-view', trig: 'trig-view', inv: 'inv-view', diff: 'dif-view', int: 'itg-view', seq: 'seq-view', lo: 'lo-view', sim: 'sim-view', set: 'set-view', prob: 'prob-view', '3d': 'td-view', stat: 'stat-mode', fin: 'fin-mode' };
  function curView(env) {
    if (env === 'func') return null;
    if (env === 'alg') return typeof ALG !== 'undefined' && ALG.mode ? ALG.mode : null;
    const s = $(VIEW_SEL[env] || env + '-view'); return s ? s.value : null;
  }
  // Offen ist eine Anwendung nur in ihrer Kachel und ihrem Unterkapitel; a.ok() (z. B. Geometrie: die Vorlage ist noch geladen) kann sie zusätzlich beenden
  const active = () => { const c = IDZ.cur; if (!c || c.env !== curEnv()) return null; const a = find(c.env, c.id); if (!a) return null; const v = curView(c.env); if (a.view && v && v !== a.view) return null; if (typeof a.ok === 'function') { try { if (!a.ok()) return null; } catch (e) { return null; } } return a; };

  // ── Texte: Situation, Frage, Antwort als Rechenweg-Dokument (Formeln in $…$, fett in **…**) ──
  function doc(a, withAns) {
    const B = Dif.DOC(); B.p(a.text); B.p('**Frage:** ' + a.ask); if (withAns && a.ans) B.p('**Antwort:** ' + a.ans); return B;
  }
  function tex() {
    const a = active(); if (!a || typeof Dif === 'undefined') return '';
    const f = FACH()[a.f] || '';
    return '% Interdisziplinarität (' + f + '): ' + a.t + '\n\\textbf{' + f + ': ' + a.t + '}\\par\n' + Dif.docTex(doc(a, false)) + '\n' + (a.ans ? '% Antwort: ' + a.ans.replace(/\n/g, ' ') + '\n' : '') + '\n';
  }

  // ── Anwendung öffnen ──
  function go(env, id) {
    const a = find(env, id); if (!a) return false;
    menuClose();
    if (curEnv() !== env && typeof envSwitch === 'function') envSwitch(env);
    try {
      if (typeof a.go === 'function') a.go();
      else { const r = typeof ENV_RESET !== 'undefined' ? ENV_RESET[env] : null, app = r && window[r[0] + 'Apply']; if (typeof app !== 'function') return false; const s = JSON.parse(JSON.stringify((typeof a.s === 'function' ? a.s() : a.s) || {})); if (a.view) s[r[1]] = a.view; if (a.prf !== undefined && a.view && typeof PrfHost !== 'undefined' && PrfHost.on(env, a.view)) { const q = PrfHost.state(a.view); q.st = a.prf; q.hl = null; }   // Beweis im Bild: Schritt der Anwendung
        app(s); }
    } catch (e) { console.warn('Interdisziplinarität', e); return false; }
    IDZ.cur = { env, id }; IDZ.ans = false;
    sync(); if (typeof scheduleDraw === 'function') scheduleDraw(); if (typeof pushHistory === 'function') pushHistory();
    return true;
  }
  function closeApp() { if (!IDZ.cur) return; IDZ.cur = null; IDZ.ans = false; sync(); if (typeof pushHistory === 'function') pushHistory(); }

  // ── Kasten unter der Überschrift ──
  function css() {
    if ($('idz-css')) return; const c = el('style'); c.id = 'idz-css';
    c.textContent = `
#idz-btn{font-weight:600;color:#fff;background:#7c3aed;border-color:#7c3aed;padding-left:12px;padding-right:12px;}
#idz-btn:hover{background:#6d28d9;border-color:#6d28d9;}
#idz-btn.on{box-shadow:0 0 0 2px rgba(124,58,237,.35);}
#idz-menu{position:fixed;z-index:9999;min-width:270px;max-width:min(380px,94vw);max-height:min(70vh,560px);overflow:auto;background:var(--bg-sidebar,#fff);color:var(--text,#1f2937);border:1px solid var(--border,#d6dae1);border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.18);padding:6px 0 8px;font-size:13.5px;}
#idz-menu .idz-m-info{padding:6px 14px 8px;color:var(--text-muted,#6b7280);font-size:12px;line-height:1.35;border-bottom:1px solid var(--border,#d6dae1);margin-bottom:4px;}
#idz-menu .idz-m-f{padding:8px 14px 3px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#7c3aed;}
#idz-menu button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:6px 14px 6px 22px;cursor:pointer;border-radius:0;}
#idz-menu button:hover,#idz-menu button:focus{background:rgba(124,58,237,.10);outline:none;}
#idz-menu button.cur{font-weight:700;background:rgba(124,58,237,.14);}
.idz-box{flex-shrink:0;border-bottom:1px solid var(--border,#d6dae1);border-left:4px solid #7c3aed;background:rgba(124,58,237,.06);padding:6px 14px 7px 12px;max-height:34vh;overflow:auto;}
.idz-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;position:relative;z-index:1;}
.idz-fach{font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#fff;background:#7c3aed;border-radius:999px;padding:2px 9px;}
.idz-ttl{font-weight:700;font-size:14.5px;color:var(--text,#1f2937);}
.idz-sp{flex:1;}
.idz-head button{border:1px solid var(--border,#d6dae1);background:var(--bg-input,#fff);color:var(--text,#1f2937);border-radius:7px;padding:3px 9px;font-size:12.5px;cursor:pointer;}
.idz-head button:hover{border-color:#7c3aed;}
.idz-body{font-size:13.5px;line-height:1.5;margin-top:5px;}
.idz-body .sv{font-size:inherit;} .idz-body .sv p{margin:3px 0;}
@media (min-width:701px) and (max-width:1500px){.range-bar{gap:4px;padding-left:8px;padding-right:8px;} .tb-group{padding:2px;} .tb-group > button,.tb-group > div > button{padding-left:7px;padding-right:7px;} #idz-btn{padding-left:9px;padding-right:9px;}}
@media (max-width:700px){.idz-box{padding:5px 8px 6px 8px;max-height:40vh;} .idz-body{font-size:12.5px;} .idz-ttl{font-size:13.5px;}}
`;
    document.head.appendChild(c);
  }
  function box() {
    if (IDZ.box) return IDZ.box; const h = $('env-hint'); if (!h || !h.parentNode) return null;
    const b = el('div', 'idz-box'); b.id = 'idz-box'; b.style.display = 'none'; h.parentNode.insertBefore(b, h.nextSibling); IDZ.box = b; return b;
  }
  function relayout() { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }
  function boxSync() {
    const b = box(); if (!b) return; const a = active(), key = a ? a.id + '|' + IDZ.cur.env + '|' + (IDZ.ans ? 1 : 0) : '';
    if (key === IDZ.shown) return; IDZ.shown = key;
    if (!a) { b.style.display = 'none'; b.replaceChildren(); relayout(); return; }
    const head = el('div', 'idz-head'), f = el('span', 'idz-fach', FACH()[a.f] || ''), t = el('span', 'idz-ttl', a.t), body = el('div', 'idz-body');
    t.setAttribute('translate', 'no'); body.setAttribute('translate', 'no');
    const bA = el('button', '', IDZ.ans ? 'Antwort verbergen' : 'Antwort zeigen'), bR = el('button', '', '⟲ Ausgangslage'), bX = el('button', '', '✕');
    bA.type = bR.type = bX.type = 'button'; bA.id = 'idz-ans'; bR.id = 'idz-reset'; bX.id = 'idz-x';
    bR.title = 'Die Zahlen dieser Anwendung wieder einsetzen'; bX.title = 'Anwendung schliessen'; bX.setAttribute('aria-label', 'Anwendung schliessen');
    bA.onclick = () => { IDZ.ans = !IDZ.ans; boxSync(); }; bR.onclick = () => go(IDZ.cur.env, IDZ.cur.id); bX.onclick = closeApp;
    head.append(f, t, el('span', 'idz-sp')); if (a.ans) head.append(bA); head.append(bR, bX);
    try { body.innerHTML = ST.renderDoc(doc(a, IDZ.ans)); } catch (e) { body.textContent = a.text + ' ' + a.ask; }
    b.replaceChildren(head, body); b.style.display = ''; relayout();
  }

  // ── Knopf und Menü ──
  function menuClose() { if (IDZ.menu) { IDZ.menu.remove(); IDZ.menu = null; } if (IDZ.btn) { IDZ.btn.classList.remove('on'); IDZ.btn.setAttribute('aria-expanded', 'false'); } }
  function menuOpen() {
    const env = curEnv(), L = listOf(env); if (!L.length || !IDZ.btn) return;
    menuClose(); const m = el('div'); m.id = 'idz-menu'; m.setAttribute('role', 'menu');
    m.appendChild(el('div', 'idz-m-info', 'Anwendungen aus anderen Fächern zu diesem Thema. Die Texte der Anwendungen gibt es nur auf Deutsch.'));
    const order = []; L.forEach(a => { if (!order.includes(a.f)) order.push(a.f); });
    const cur = active();
    order.forEach(f => { m.appendChild(el('div', 'idz-m-f', FACH()[f] || f)); L.filter(a => a.f === f).forEach(a => { const b = el('button', cur === a ? 'cur' : '', a.t); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.setAttribute('translate', 'no'); b.dataset.id = a.id; b.onclick = () => go(env, a.id); m.appendChild(b); }); });
    document.body.appendChild(m); IDZ.menu = m;
    const r = IDZ.btn.getBoundingClientRect(), w = m.offsetWidth; m.style.top = Math.round(r.bottom + 6) + 'px'; m.style.left = Math.max(6, Math.min(Math.round(r.left), window.innerWidth - w - 6)) + 'px';
    IDZ.btn.classList.add('on'); IDZ.btn.setAttribute('aria-expanded', 'true');
  }
  function btnSync() {
    const g = $('env-group'); if (!g) return; css();
    let b = IDZ.btn;
    if (!b) { b = el('button', '', 'Interdisziplinarität'); b.id = 'idz-btn'; b.type = 'button'; b.title = 'Anwendungen dieses Themas in anderen Fächern'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', e => { e.stopPropagation(); if (IDZ.menu) menuClose(); else menuOpen(); }); IDZ.btn = b;
      document.addEventListener('pointerdown', e => { if (IDZ.menu && !IDZ.menu.contains(e.target) && e.target !== IDZ.btn) menuClose(); }, true);   // in der Fangphase: die Zeichenfläche hält ihre Zeigerereignisse zurück
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && IDZ.menu) { e.stopPropagation(); menuClose(); IDZ.btn.focus(); } }, true);
      window.addEventListener('resize', () => { if (IDZ.menu) menuClose(); }); }
    const after = $('egame-btn') && $('egame-btn').parentNode === g ? $('egame-btn') : $('quiz-btn') && $('quiz-btn').parentNode === g ? $('quiz-btn') : null;
    if (after) { if (after.nextSibling !== b) g.insertBefore(b, after.nextSibling); } else if (b.parentNode !== g) g.appendChild(b);
    const on = listOf(curEnv()).length > 0; b.style.display = on ? '' : 'none'; if (!on) menuClose();
  }
  let lastKey = null;
  function sync() {
    // Ansicht gewechselt oder andere Kachel: Die Anwendung ist beendet (der Kasten gehört zu genau einer Ansicht)
    if (IDZ.cur && IDZ.cur.env === curEnv() && !active()) { IDZ.cur = null; IDZ.ans = false; }
    btnSync(); boxSync();
  }
  function hooks() {
    try {
      if (typeof window.quizBtnSync === 'function' && !window.quizBtnSync._idz) { const q0 = window.quizBtnSync, q1 = function () { const r = q0.apply(this, arguments); try { btnSync(); } catch (e) {} return r; }; q1._idz = true; q1._eg = q0._eg; window.quizBtnSync = q1; }
      if (typeof window.draw === 'function' && !window.draw._idz) { const d0 = window.draw, d1 = function () { const r = d0.apply(this, arguments); try { const e = curEnv(), k = e + '|' + curView(e) + '|' + (IDZ.cur ? IDZ.cur.id + (IDZ.cur.env === e && !active() ? '!' : '') : ''); if (k !== lastKey) { lastKey = k; sync(); } } catch (x) {} return r; }; d1._idz = true; d1._eg2 = d0._eg2; d1._egg = d0._egg; window.draw = d1; }
      // «Zurücksetzen» beendet die Anwendung
      if (typeof window.envReset === 'function' && !window.envReset._idz) { const r0 = window.envReset, r1 = function () { IDZ.cur = null; IDZ.ans = false; const r = r0.apply(this, arguments); try { sync(); } catch (e) {} return r; }; r1._idz = true; window.envReset = r1; }
      // LaTeX: Situation und Frage voranstellen
      const wrap = n => { const o = window[n]; if (typeof o !== 'function' || o._idz) return; const w = function () { const r = o.apply(this, arguments); if (typeof r !== 'string') return r; let h = ''; try { h = tex(); } catch (e) { h = ''; } return h ? h + r : r; }; w._idz = true; window[n] = w; };
      ['dif', 'itg', 'lin', 'quad', 'pow', 'exp', 'trig', 'inv', 'fun', 'seq', 'kit', 'sim', 'lop', 'set', 'prob', 'fin', 'stat', 'alg'].forEach(p => { wrap(p + 'Latex'); wrap(p + 'CardLatex'); });
      wrap('algCalcLatex'); wrap('vgCardLatex');
      // Rechenweg-Karten als Objekte (Statistik, Finanzmathematik)
      [typeof STAT_CARD !== 'undefined' ? STAT_CARD : null, typeof FIN_CARD !== 'undefined' ? FIN_CARD : null].forEach(C => { if (!C || typeof C.latex !== 'function' || C.latex._idz) return; const o = C.latex, w = function () { const r = o.apply(this, arguments); if (typeof r !== 'string') return r; let h = ''; try { h = tex(); } catch (e) { h = ''; } return h ? h + r : r; }; w._idz = true; C.latex = w; });
      // «LaTeX (Bild)» des Funktionswerkzeugs, der Geometrie und des 3D-Raums schreibt in das Feld #latex-out
      if (typeof window.generateLatex === 'function' && !window.generateLatex._idz) { const g0 = window.generateLatex, g1 = function () { const r = g0.apply(this, arguments); try { const h = tex(), ta = $('latex-out'); if (h && ta && ta.value && ta.value.indexOf('% Interdisziplinarität') !== 0) ta.value = h + ta.value; } catch (e) {} return r; }; g1._idz = true; window.generateLatex = g1; }
      sync();
    } catch (e) {}
  }
  // Zustand (09_events.js)
  // Gespeichert wird die Anwendung nur, solange sie wirklich offen ist (Kachel, Unterkapitel, ok): Sonst stünde nach einem Wechsel des
  // Unterkapitels noch die alte Anwendung im Verlauf, und ein Schritt «Rückgängig» bliebe ohne Wirkung.
  window.idzCapture = () => (active() ? { env: IDZ.cur.env, id: IDZ.cur.id } : null);
  window.idzApply = s => { IDZ.cur = s && typeof s === 'object' && find(s.env, s.id) ? { env: s.env, id: s.id } : null; IDZ.ans = false; IDZ.shown = '\u0000'; lastKey = null; try { boxSync(); } catch (e) {} };
  window.IDZ = { go, close: closeApp, active, tex, list: listOf, menuOpen, menuClose, sync, _st: IDZ };
  const init = () => { hooks(); setTimeout(hooks, 1600); };          // zweimal: 116_quiz.js und 24b_games.js hängen sich beim Start ebenfalls ein
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
