// ═══════════════════════════════════════════════════════════════════
// 63_par.js — Parameter in Funktionstermen (tr68)
//
// Steht im Funktionsfeld ausser x ein weiterer Buchstabe (z. B. a·x² + b), erscheint dafür ein Schieber.
// Gerechnet wird mit dem eingesetzten Wert: Aus dem Term mit Buchstaben (sym) und den Schieberwerten (store)
// entsteht ein gewöhnlicher Term in x (Par.eff), den die Umgebungen wie bisher verarbeiten. Das Feld zeigt
// weiterhin den Term mit den Buchstaben.
// Benutzt von: 62_dif_ui.js (Differentialrechnung), 72_int_ui.js (Integralrechnung), 102_fun_ui.js (Funktionen),
// 99d_inv_ui.js (Umkehrfunktionen).
//   store = { a: { v: 1, lo: -5, hi: 5 }, … }   (wird mit dem Zustand gespeichert)
// ═══════════════════════════════════════════════════════════════════
const Par = (() => {
  const NO = new Set(['x', 'e', 'E']);                     // x ist die Variable, e die Eulersche Zahl
  const r6 = v => Math.round(v * 1e6) / 1e6 + 0;
  const STEPS = [0.01, 0.1, 0.25, 0.5, 1];                  // wählbare Schrittweiten der Schieber
  // Buchstaben, die als Parameter gelten (einzelne Buchstaben ausser x und e), in alphabetischer Reihenfolge
  function names(raw) {
    let ast; try { ast = miParseRaw(String(raw || '').trim()); } catch (e) { return []; }
    const s = new Set();
    (function walk(n) { if (!n || typeof n !== 'object') return; if (n.type === 'id' && /^[A-Za-z]$/.test(n.v) && !NO.has(n.v)) s.add(n.v); for (const k in n) { const v = n[k]; if (v && typeof v === 'object') walk(v); } })(ast);
    return [...s].sort();
  }
  // Schieberwerte einsetzen: a + (−3) → a − 3, a − (−3) → a + 3; danach vereinfachen (1·x → x, + 0 entfällt)
  function eff(raw, store) {
    let ast; try { ast = miParseRaw(String(raw || '').trim()); } catch (e) { return raw; }
    const val = n => { const p = store && store[n]; return p && isFinite(p.v) ? r6(p.v) : 1; };
    const num = v => (v < 0 ? { type: 'neg', x: { type: 'num', v: String(-v) } } : { type: 'num', v: String(v) });
    const isP = n => n && n.type === 'id' && /^[A-Za-z]$/.test(n.v) && !NO.has(n.v);
    const sub = n => {
      if (!n || typeof n !== 'object') return n;
      if (Array.isArray(n)) return n.map(sub);
      if (isP(n)) return num(val(n.v));
      if ((n.type === 'add' || n.type === 'sub') && isP(n.b) && val(n.b.v) < 0) return { type: n.type === 'add' ? 'sub' : 'add', a: sub(n.a), b: num(-val(n.b.v)) };
      const o = {}; for (const k in n) o[k] = sub(n[k]); return o;
    };
    let A = sub(ast);
    try { if (typeof Dif !== 'undefined' && Dif.simp) A = Dif.simp(A); } catch (e) { /* unvereinfacht */ }
    A = signs(A);
    try { return miToRaw(A, 0); } catch (e) { return raw; }
  }
  // «+ (−2)·x» → «− 2·x», «− (−2)·x» → «+ 2·x» (auch bei Brüchen −2/x und bei verschachtelten Summen)
  function negPart(n) {
    if (!n) return null;
    if (n.type === 'neg') return n.x;
    if ((n.type === 'mul' || n.type === 'div') && n.a) { const q = negPart(n.a); if (q) return Object.assign({}, n, { a: q }); }
    if (n.type === 'num' && /^-/.test(n.v)) return { type: 'num', v: n.v.slice(1) };
    return null;
  }
  function signs(n) {
    if (!n || typeof n !== 'object') return n;
    if (Array.isArray(n)) return n.map(signs);
    const o = {}; for (const k in n) o[k] = signs(n[k]);
    if ((o.type === 'add' || o.type === 'sub') && o.b) { const q = negPart(o.b); if (q) return { type: o.type === 'add' ? 'sub' : 'add', a: o.a, b: q }; }
    return o;
  }
  // Neue Parameter mit 1 (Bereich −5 … 5) anlegen, nicht mehr gebrauchte entfernen
  function sync(store, ns) {
    ns.forEach(n => { if (!store[n]) store[n] = { v: 1, lo: -5, hi: 5, st: 0.1 }; });
    Object.keys(store).forEach(n => { if (ns.indexOf(n) < 0) delete store[n]; });
    return store;
  }
  // Gespeicherten Zustand prüfen
  function clean(o) {
    const out = {}; if (!o || typeof o !== 'object') return out;
    Object.keys(o).slice(0, 12).forEach(n => {
      const p = o[n]; if (!/^[A-Za-z]$/.test(n) || NO.has(n) || !p || typeof p !== 'object') return;
      const v = Number(p.v); let lo = Number(p.lo), hi = Number(p.hi);
      if (!isFinite(v) || Math.abs(v) > 1e6) return;
      if (!isFinite(lo) || !isFinite(hi) || !(hi > lo) || Math.abs(lo) > 1e6 || Math.abs(hi) > 1e6) { lo = -5; hi = 5; }
      out[n] = { v: r6(v), lo: Math.min(lo, v), hi: Math.max(hi, v), st: STEPS.indexOf(Number(p.st)) >= 0 ? Number(p.st) : 0.1 };
    });
    return out;
  }
  const fmt = v => String(r6(v)).replace('-', '−');
  // «2 \cdot a \cdot x» → «2ax»: Malpunkt zwischen Zahl bzw. Buchstabe und folgendem Buchstaben weglassen
  const tidy = t => { let o = String(t), q; do { q = o; o = o.replace(/(^|[^\\A-Za-z])([0-9.]*[A-Za-z]*) \\cdot ([A-Za-z])(?![A-Za-z])/g, (m, a, b, c) => (b ? a + b + c : m)); } while (o !== q); return o; };
  // Schieber ins Panel: je Parameter «a =» Zahlfeld und Schieber. onInput beim Ziehen, onCommit beim Loslassen bzw. Enter.
  function ui(box, store, ns, onInput, onCommit) {
    box.replaceChildren(); if (!ns.length) { box.style.display = 'none'; return; }
    box.style.display = '';
    const lab = document.createElement('div'); lab.className = 'subpanel-label'; lab.textContent = 'Parameter (Schieber)'; box.appendChild(lab);
    ns.forEach(n => {
      const p = store[n]; if (!p) return;
      const row = document.createElement('div'); row.className = 'settings-row par-row'; row.style.cssText = 'gap:8px;align-items:center;';
      const row2 = document.createElement('div'); row2.className = 'settings-row par-row2'; row2.style.cssText = 'margin:0 0 6px;';
      const nm = document.createElement('b'); nm.textContent = n + ' ='; nm.setAttribute('translate', 'no'); nm.style.minWidth = '28px';
      const sl = document.createElement('input'); sl.type = 'range'; sl.min = p.lo; sl.max = p.hi; sl.step = p.st || 0.1; sl.value = p.v; sl.style.cssText = 'flex:1;width:100%;'; sl.setAttribute('aria-label', n);
      const fld = typeof j10Field === 'function' ? j10Field({ num: true, width: '64px', label: n, value: fmt(p.v).replace('−', '-'),
        onChange: (t, el) => { const v = el.num(); el.bad(!isFinite(v)); if (!isFinite(v)) return; p.v = r6(Math.max(-1e6, Math.min(1e6, v))); if (p.v < p.lo) p.lo = Math.floor(p.v); if (p.v > p.hi) p.hi = Math.ceil(p.v); sl.min = p.lo; sl.max = p.hi; sl.value = p.v; onCommit(); } }) : null;
      sl.addEventListener('input', () => { p.v = r6(parseFloat(sl.value)); if (fld && fld.setPlain) fld.setPlain(String(p.v)); onInput(); });
      sl.addEventListener('change', () => onCommit());
      // Schrittweite des Schiebers: 0.01 … 1 (Vorgabe 0.1)
      const dl = document.createElement('span'); dl.textContent = 'Δ'; dl.setAttribute('translate', 'no'); dl.style.cssText = 'margin-left:auto;color:var(--text-muted,#6b7280);';
      const st = document.createElement('select'); st.title = 'Schrittweite des Schiebers'; st.setAttribute('aria-label', 'Schrittweite des Schiebers'); st.style.cssText = 'width:auto;font-size:12px;padding:2px 4px;';
      STEPS.forEach(v => { const o = document.createElement('option'); o.value = String(v); o.textContent = String(v); o.setAttribute('translate', 'no'); st.appendChild(o); });
      st.value = String(p.st || 0.1);
      st.addEventListener('change', () => { const v = Number(st.value); if (STEPS.indexOf(v) < 0) return; p.st = v; sl.step = v; onCommit(); });
      row.append(nm); if (fld) row.append(fld); row.append(dl, st); row2.append(sl); box.append(row, row2);
    });
  }
  // Hinweis für den Rechenweg: «Mit den Werten der Schieber (a = 2) wird aus f(x) = a x² die Funktion f(x) = 2x².»
  function note(sym, effTex, store, fn) {
    fn = fn || 'f(x)';
    let symTex = ''; try { symTex = tidy(rawToLatex(sym)); } catch (e) { symTex = sym; }
    const vals = '$' + names(sym).map(n => n + ' = ' + fmt(store[n] ? store[n].v : 1).replace('−', '-')).join(',\\; ') + '$';   // eine Formel: gleicher Satz für jede Anzahl Parameter
    return { k: 'note', t: 'Mit den Werten der Schieber (' + vals + ') wird aus $' + fn + ' = ' + symTex + '$ die Funktion $' + fn + ' = ' + effTex + '$.' };
  }
  // Ableitung mit den Buchstaben (nur zur Anzeige): LaTeX oder null
  function symDeriv(sym) {
    try {
      const A = miParseRaw(sym); let d = typeof calcDiff === 'function' ? calcDiff(A, 'x') : null;
      if (!d) return null; if (typeof Dif !== 'undefined' && Dif.simp) d = Dif.simp(d);
      return tidy(rawToLatex(miToRaw(d, 0)));
    } catch (e) { return null; }
  }
  return { names, eff, sync, clean, ui, note, symDeriv, fmt, tidy, STEPS };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = { Par };
