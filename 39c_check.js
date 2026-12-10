// ═══════════════════════════════════════════════════════════════════
// 39c_check.js — Kontrolle der Rechenwege (ohne DOM, node-testbar)
//
// Zweite, unabhängige Rechnung zu dem, was J√10 anzeigt. Gelesen wird der angezeigte
// LaTeX-Text mit einem eigenen kleinen Leser (nicht mit dem Leser der Algebra), gerechnet wird
// mit gewöhnlichen Kommazahlen:
//   JCheck.alg(out)   Algebra: Termumformungen an Probestellen, Lösungen durch Einsetzen,
//                     vergessene Lösungen durch Absuchen der Zahlengeraden
//   JCheck.docBad(d)  Rechenweg-Karten aller Themen: jede Zahlenrechnung «a = b» und «a ≈ b»
//                     in den Formelzeilen wird nachgerechnet; dazu Funktionswerte, Ableitungen (Differenzenquotient),
//                     bestimmte Integrale (Simpson) und Lösungen (Einsetzen in die zuletzt gezeigte Gleichung)
// Ergebnis: Liste der Zeilen, die nicht stimmen. Die Oberfläche zeigt dann den Hinweis JCheck.MSG.
// Kann eine Zeile nicht gelesen werden, wird sie übersprungen (kein Fehlalarm).
// ═══════════════════════════════════════════════════════════════════
const JCheck = (function () {
  const WARN = '#c2410c';   // Farbe des Hinweises (auf hellem und dunklem Grund lesbar)
  const MSG = 'Kontrolle: Eine zweite Rechnung kommt an dieser Stelle auf ein anderes Ergebnis. Bitte von Hand nachprüfen.';

  // ───────────────────── LaTeX lesen ─────────────────────
  function clean(s) {
    s = String(s == null ? '' : s);
    for (let g = 0; g < 8; g++) { const t = s.replace(/\\cancel\{([^{}]*)\}/g, '$1'); if (t === s) break; s = t; }
    // Multinomialkoeffizient (tr114): \binom{n}{i,j,k} = n!/(i!·j!·k!)
    s = s.replace(/\\binom\s*\{([^{}]*)\}\s*\{([^{},]*(?:,[^{},]*)+)\}/g, (m, n, ks) => '\\frac{(' + n + ')!}{' + ks.split(',').map(k => '(' + k.replace(/\\[,;:! ]/g, '').trim() + ')!').join('\\cdot ') + '}');
    return s.replace(/\\[dt]frac/g, '\\frac').replace(/\\left\s*\|/g, '\\labs ').replace(/\\right\s*\|/g, '\\rabs ').replace(/\\left|\\right|\\displaystyle|\\big+[lr]?|\\Big+[lr]?/g, '')
      .replace(/(\d)\\,(?=\d{3}(?!\d))/g, '$1').replace(/\\[,;!:]|\\ |~/g, ' ').replace(/[−–]/g, '-').replace(/[·⋅]/g, '\\cdot ').replace(/\\mathrm\{e\}/g, '\\econst ').replace(/\\operatorname\{(\w+)\}/g, '\\$1 ');
  }
  // Rechnen mit gewöhnlichen Zahlen oder mit komplexen Zahlen {re, im} (die Variable i als imaginäre Einheit)
  const isC = v => v !== null && typeof v === 'object';
  const cx = v => (isC(v) ? v : { re: v, im: 0 });
  const cs = v => (isC(v) && Math.abs(v.im) <= 1e-14 * Math.max(1, Math.abs(v.re)) ? v.re : v);
  const ADD = (a, b) => (isC(a) || isC(b) ? cs({ re: cx(a).re + cx(b).re, im: cx(a).im + cx(b).im }) : a + b);
  const NEG = a => (isC(a) ? { re: -a.re, im: -a.im } : -a);
  const SUB = (a, b) => ADD(a, NEG(b));
  const MUL = (a, b) => { if (!isC(a) && !isC(b)) return a * b; a = cx(a); b = cx(b); return cs({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }); };
  const DIV = (a, b) => { if (!isC(a) && !isC(b)) return a / b; a = cx(a); b = cx(b); const n = b.re * b.re + b.im * b.im; return cs({ re: (a.re * b.re + a.im * b.im) / n, im: (a.im * b.re - a.re * b.im) / n }); };
  const POW = (a, x, pw) => { if (!isC(a) && !isC(x)) return pw(a, x); if (isC(x) || x !== Math.round(x) || Math.abs(x) > 64) return NaN; let r = 1; for (let k = 0; k < Math.abs(x); k++) r = MUL(r, a); return x < 0 ? DIV(1, r) : r; };
  const REAL = (fn, a) => (isC(a) ? NaN : fn(a));
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, lg: Math.log10, log: Math.log10, exp: Math.exp, arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan };
  const GREEK = /^(alpha|beta|gamma|delta|lambda|mu|sigma|varphi|phi|omega|tau|rho|theta|epsilon|varepsilon)$/;
  function tokens(s) {
    const T = []; let i = 0;
    while (i < s.length) {
      const c = s[i], r = s.slice(i);
      if (c === ' ') { i++; continue; }
      let m = /^\d+(?:\.\d+)?/.exec(r);
      if (m) { T.push({ t: 'num', v: parseFloat(m[0]), d: m[0].indexOf('.') < 0 ? 0 : m[0].length - m[0].indexOf('.') - 1, int: m[0].indexOf('.') < 0 }); i += m[0].length; continue; }
      m = /^\\([A-Za-z]+)/.exec(r);
      if (m) { T.push({ t: 'cmd', v: m[1] }); i += m[0].length; continue; }
      if (c === '\\' && s[i + 1] === '%') { T.push({ t: 'pct' }); i += 2; continue; }
      if (/[A-Za-z]/.test(c)) { T.push({ t: 'id', v: c }); i++; continue; }
      if ('+-*/^(){}[]_!:|=\''.indexOf(c) >= 0) { T.push({ t: c }); i++; continue; }
      throw new Error('Zeichen ' + c);
    }
    return T;
  }
  // parse(tex) → { f(env, lits), vars:Set, lits:[{v,d}] , bare: nackte Zahl? }
  // strict: «f(2)», «F(x)» sind Funktionswerte und keine Produkte → nicht lesbar (nur x, y, z, a, b, c, k, n, t gelten vor einer Klammer als Faktor)
  // defs: bekannte Funktionen der Karte, z. B. { "f": x => …, "f'": x => … } → «f(3)» wird ausgerechnet
  function parse(tex, strict, defs) {
    const T = tokens(clean(tex)); let p = 0, calls = 0, inExp = 0; const vars = new Set(), lits = [], callSl = [];
    const pk = () => T[p], is = t => p < T.length && T[p].t === t, cmd = v => p < T.length && T[p].t === 'cmd' && T[p].v === v;
    const need = t => { if (!is(t)) throw new Error('erwartet ' + t); p++; };
    const group = () => { need('{'); const e = expr(); need('}'); return e; };
    const arg1 = () => { if (is('{')) return group(); const k = pk(); if (!k) throw new Error('Ende'); if (k.t === 'num') { p++; return lit(k); } if (k.t === 'id') { p++; return vr(k.v); } if (k.t === 'cmd') return primary(); throw new Error('Argument'); };
    const lit = k => { const ix = lits.length; lits.push({ v: k.v, d: k.d, int: k.int, exp: inExp > 0 }); return (env, L) => (L ? L[ix] : k.v); };
    const vr = n => { vars.add(n); return env => { if (!(n in env)) throw new Error('Variable ' + n); return env[n]; }; };
    function expr() {
      let sg = 1; if (is('-')) { p++; sg = -1; } else if (is('+')) p++;
      let a = term(); if (sg < 0) { const a0 = a; a = (e, L) => NEG(a0(e, L)); }
      while (is('+') || is('-')) { const neg = pk().t === '-'; p++; const b = term(), a0 = a; a = neg ? (e, L) => SUB(a0(e, L), b(e, L)) : (e, L) => ADD(a0(e, L), b(e, L)); }
      return a;
    }
    const startsFactor = () => { const k = pk(); if (!k) return false; if (k.t === 'num' || k.t === 'id' || k.t === '(' || k.t === '{') return true; return k.t === 'cmd' && /^(frac|sqrt|pi|econst|binom|labs|sum|sin|cos|tan|ln|lg|log|exp|arcsin|arccos|arctan)$/.test(k.v) || (k.t === 'cmd' && GREEK.test(k.v)); };
    function term() {
      let a = signed();
      for (;;) {
        if (is('*') || cmd('cdot') || cmd('times')) { p++; const b = signed(), a0 = a; a = (e, L) => MUL(a0(e, L), b(e, L)); }
        else if (is('/') || is(':') || cmd('div')) { p++; const b = signed(), a0 = a; a = (e, L) => DIV(a0(e, L), b(e, L)); }
        else if (startsFactor()) { const b = power(), a0 = a; a = (e, L) => MUL(a0(e, L), b(e, L)); }
        else break;
      }
      return a;
    }
    function signed() { if (is('-')) { p++; const a = signed(); return (e, L) => NEG(a(e, L)); } if (is('+')) { p++; return signed(); } return power(); }
    function power() {
      let b = primary();
      for (;;) {
        if (is('^')) { p++; inExp++; const x = is('-') ? (p++, (() => { const u = arg1(); return (e, L) => NEG(u(e, L)); })()) : arg1(), b0 = b; inExp--; b = (e, L) => POW(b0(e, L), x(e, L), pw); }
        else if (is('!')) { p++; const b0 = b; b = (e, L) => REAL(fact, b0(e, L)); }
        else if (is('pct')) { p++; const b0 = b; b = (e, L) => DIV(b0(e, L), 100); }
        else break;
      }
      return b;
    }
    const pw = (a, x) => { if (a < 0 && Math.abs(x * 3 - Math.round(x * 3)) < 1e-12 && Math.abs(x - Math.round(x)) > 1e-12 && Math.round(x * 3) % 2) return -Math.pow(-a, x); return Math.pow(a, x); };
    const fact = n => { if (n < 0 || n > 170 || n !== Math.floor(n)) return NaN; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
    function fnArg() {   // \sin(…), \ln 20, \ln x, \sin 2x
      if (is('(')) { p++; const e = expr(); need(')'); return e; }
      if (is('{')) return group();
      let a = power();
      while (p < T.length && (T[p].t === 'num' || T[p].t === 'id')) { const b = power(), a0 = a; a = (e, L) => MUL(a0(e, L), b(e, L)); }
      return a;
    }
    function primary() {
      const k = pk(); if (!k) throw new Error('Ende');
      if (k.t === 'num') { p++; return lit(k); }
      if (k.t === 'id') {
        p++; let n = k.v;
        if (n === 'e' && is('^')) return () => Math.E;
        let key = n; while (is('\'')) { p++; key += '\''; }
        if (is('(') && defs && defs[key]) { p++; const a = expr(); need(')'); const fn = defs[key]; calls++; if (fn.sl) callSl.push(e => { const u = a(e); return isC(u) ? 0 : fn.sl(u); }); return (e, L) => REAL(fn, a(e, L)); }
        if (key !== n) throw new Error('Ableitung');
        if (strict && is('(') && !/^[xyzabcknt]$/.test(n)) throw new Error('Funktionswert');
        if (is('_')) { p++; if (is('{')) { p++; let s = ''; while (!is('}')) { const q = T[p++]; if (!q) throw new Error('Index'); s += (q.v !== undefined ? q.v : q.t); } p++; n += '_' + s; } else { const q = T[p++]; if (!q) throw new Error('Index'); n += '_' + q.v; } }
        return vr(n);
      }
      if (k.t === '(') { p++; const e = expr(); need(')'); return e; }
      if (k.t === '{') return group();
      if (k.t === 'cmd') {
        p++;
        if (k.v === 'frac') { const a = group(), b = group(); return (e, L) => DIV(a(e, L), b(e, L)); }
        if (k.v === 'binom') { const a = group(), b = group(); return (e, L) => { const n = a(e, L), j = b(e, L); return fact(n) / (fact(j) * fact(n - j)); }; }
        if (k.v === 'sqrt') { let ix = null; if (is('[')) { p++; const q = T[p++]; if (!q || q.t !== 'num') throw new Error('Wurzel'); ix = q.v; need(']'); } const a = arg1(); return ix ? (e, L) => REAL(v => pw(v, 1 / ix), a(e, L)) : (e, L) => REAL(Math.sqrt, a(e, L)); }
        if (k.v === 'sum') {   // \sum_{k=a}^{b} Glied  (das Glied reicht bis zum nächsten + oder −)
          need('_'); need('{'); const kv = T[p++]; if (!kv || kv.t !== 'id') throw new Error('Summe'); need('='); const lo = expr(); need('}'); need('^'); const hi = arg1();
          const had = vars.has(kv.v), body = term(); if (!had) vars.delete(kv.v);
          return (e, L) => { const a = lo(e, L), b = hi(e, L); if (isC(a) || isC(b) || a !== Math.round(a) || b !== Math.round(b) || b - a > 5000) return NaN; let r = 0; const e2 = Object.assign({}, e); for (let j = a; j <= b; j++) { e2[kv.v] = j; r = ADD(r, body(e2, L)); } return r; };
        }
        if (k.v === 'pi') return () => Math.PI;
        if (k.v === 'econst') return () => Math.E;
        if (k.v === 'labs') { const e0 = expr(); if (!cmd('rabs')) throw new Error('Betrag'); p++; return (e, L) => { const v = e0(e, L); return isC(v) ? Math.sqrt(v.re * v.re + v.im * v.im) : Math.abs(v); }; }
        if (FN[k.v]) {
          let base = null, pwr = null;
          if (k.v === 'log' && is('_')) { p++; base = arg1(); }
          if (is('^')) { p++; pwr = arg1(); }
          const a = fnArg(), fn = FN[k.v];
          return (e, L) => { const u = a(e, L); if (isC(u)) return NaN; let v = base ? Math.log(u) / Math.log(base(e, L)) : fn(u); if (pwr) v = Math.pow(v, pwr(e, L)); return v; };
        }
        if (GREEK.test(k.v)) return vr(k.v);
      }
      throw new Error('unbekannt');
    }
    if (!T.length) throw new Error('leer');
    const f = expr(); if (p < T.length) throw new Error('Rest');
    const bare = T.filter(t => t.t !== '-' && t.t !== 'pct').length === 1 && lits.length === 1 && T.every(t => t.t === 'num' || t.t === '-' || t.t === 'pct');
    return { f, vars, lits, bare, calls, callSl, pct: bare && T.some(t => t.t === 'pct'), src: tex, strict, defs };
  }
  function simpson(f, a, b) { const n = 2000, h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }
  const tryParse = (tex, strict, defs) => {
    try { return parse(tex, strict, defs); } catch (e) { /* unten: bestimmtes Integral */ }
    if (!defs) return null;
    try {   // «∫_a^b … dx» als Zahl (Simpson)
      const m = /^\s*\\int\s*_\s*(\{[^{}]*\}|[^{}\s])\s*\^\s*(\{[^{}]*\}|[^{}\s])(.+?)d\s*([a-z])\s*$/.exec(clean(tex)); if (!m) return null;
      const a = parse(m[1], true, defs), b = parse(m[2], true, defs), B = parse(m[3], true, defs), v = m[4];
      if (a.vars.size || b.vars.size || ![...B.vars].every(x => x === v)) return null;
      const val = simpson(x => { const e = {}; e[v] = x; return B.f(e); }, a.f({}), b.f({}));
      return typeof val === 'number' && isFinite(val) ? { f: () => val, vars: new Set(), lits: [], bare: false, extra: 1e-6 * Math.max(1, Math.abs(val)) } : null;
    } catch (e) { return null; }
  };

  // ───────────────────── Zeile zerlegen ─────────────────────
  // → Liste von Ketten; Kette = { parts:[tex], rel:[Zeichen zwischen den Teilen] }
  const REL = ['\\approx', '\\neq', '\\ne', '\\leq', '\\geq', '\\le', '\\ge', '=', '<', '>'];
  const SEP = ['\\Rightarrow', '\\Leftrightarrow', '\\Longrightarrow', '\\rightarrow', '\\to', '\\quad', '\\qquad', '\\colon', '\\wedge', '\\vee', '\\land', '\\lor', '\\checkmark', '\\implies', '\\iff', '\\Leftarrow', '\\mapsto', '\\in', '\\notin'];
  function chains(tex) {
    const s = String(tex).replace(/\\(?:text|textbf|textit|mathrm|small|scriptstyle|mbox)\s*\{[^{}]*\}/g, m => (/^\\mathrm\{e\}$/.test(m) ? m : ' \\quad ')).replace(/(\d)\\,(?=\d{3}(?!\d))/g, '$1').replace(/\\[,;!:]|\\ |~/g, ' ');
    const out = []; let cur = { parts: [], rel: [] }, buf = '', depth = 0, i = 0;
    const flushPart = () => { cur.parts.push(buf.trim()); buf = ''; };
    const flushChain = () => { flushPart(); if (cur.parts.length > 1) out.push(cur); cur = { parts: [], rel: [] }; };
    while (i < s.length) {
      const r = s.slice(i);
      if (/^\\left\s*[|(\[]/.test(r) || /^[({\[]/.test(r) && !/^\\/.test(r)) { const m = /^\\left\s*./.exec(r) || [r[0]]; depth++; buf += m[0]; i += m[0].length; continue; }
      if (/^\\right\s*[|)\]]/.test(r) || /^[)}\]]/.test(r)) { const m = /^\\right\s*./.exec(r) || [r[0]]; depth = Math.max(0, depth - 1); buf += m[0]; i += m[0].length; continue; }
      if (/^\\[{}]/.test(r)) { buf += r.slice(0, 2); i += 2; continue; }
      if (depth === 0) {
        const sp = SEP.find(k => r.startsWith(k) && !/^[A-Za-z]/.test(r.slice(k.length)));
        if (sp) { flushChain(); i += sp.length; continue; }
        if (r[0] === ',' || r[0] === ';' || (r[0] === ':' && /^:\s/.test(r))) { flushChain(); i++; continue; }   // «t = 1: …» ist eine Beschriftung, «6:2» eine Division
        const rl = REL.find(k => r.startsWith(k) && (k[0] !== '\\' || !/^[A-Za-z]/.test(r.slice(k.length))));
        if (rl) { flushPart(); cur.rel.push(rl); i += rl.length; continue; }
      }
      buf += r[0]; i++;
    }
    flushChain();
    return out;
  }

  // ───────────────────── Zahlen vergleichen ─────────────────────
  const STAT = { pairs: 0 };   // Zahl der wirklich nachgerechneten Stellen (für die Tests)
  const fin = v => typeof v === 'number' && isFinite(v);
  // Rundungsspielraum eines Teils: nackte Kommazahl → halbe letzte Stelle; Kommazahlen in einer Rechnung → deren Einfluss
  function slack(P, env) {
    if (!P.lits.length) return P.extra || 0;
    if (P.bare) { const L = P.lits[0]; return L.int && !P.pct ? 0 : 0.5000001 * Math.pow(10, -L.d) * (P.pct ? 0.01 : 1); }
    return slack2(P, env)[0] + slack2(P, env)[1];
  }
  // Einfluss der Kommazahlen einer Rechnung: [wohl gerundet, wohl genau]. Als gerundet gelten Zahlen mit drei oder mehr
  // Nachkommastellen (Zwischenergebnisse wie 3.3691), ausser Zinsfaktoren mit höchstens vier Stellen (1.0325); alles andere (1.05, 188.84) ist meist genau.
  function slack2(P, env) {
    let hard = 0, soft = 0; (P.callSl || []).forEach(g => { try { const t = g(env); if (fin(t)) hard += t; } catch (e) { /* ohne Spielraum */ } });   // gerundete Zahlen in der Funktionsgleichung
    if (P.bare || !P.lits.length) return [hard, 0]; const base = P.lits.map(l => l.v), v0 = P.f(env, base);
    P.lits.forEach((l, i) => { if (l.int) return; const L2 = base.slice(); L2[i] = l.v + 0.5 * Math.pow(10, -l.d); const v = P.f(env, L2); if (!fin(v) || !fin(v0)) return; const t = Math.abs(v - v0) * 1.0001; const u = 0.5 * Math.pow(10, -l.d); if (l.exp || (l.d >= 3 && !(l.d <= 4 && l.v >= 1 && l.v < 1.25))) hard += t; else soft += Math.min(t, 20 * u); });   // wohl genaue Zahl: höchstens das Zwanzigfache ihrer halben letzten Stelle
    return [hard, soft];
  }
  // Grösse der Summanden (tr112): dieselbe Zeile mit «+» statt «−» und Beträgen der Variablen. Bei langen Summen mit Vorzeichenwechsel
  // (z. B. (2x − 3)¹² ausmultipliziert) heben sich grosse Glieder auf; die Rundungsfehler richten sich nach dieser Grösse, nicht nach dem Ergebnis.
  const _mag = new Map();
  function magTol(A, B, env) {
    if (!A.src || !B.src) return 0;
    const ab = {}; Object.keys(env).forEach(k => { ab[k] = typeof env[k] === 'number' ? Math.abs(env[k]) : env[k]; });
    let M = 0;
    for (const X of [A, B]) {
      const key = X.src; let P = _mag.get(key);
      if (P === undefined) { try { P = parse(String(X.src).replace(/-/g, '+').replace(/−/g, '+'), X.strict, X.defs); } catch (e) { P = null; } if (_mag.size > 500) _mag.clear(); _mag.set(key, P); }
      if (!P) continue; let v; try { v = P.f(ab); } catch (e) { v = NaN; }
      if (typeof v === 'number' && isFinite(v)) M = Math.max(M, Math.abs(v));
    }
    return 1e-12 * M;
  }
  function same(A, B, rel, env) {
    let a = A.f(env), b = B.f(env);
    if (isC(a) || isC(b)) {   // komplex: Real- und Imaginärteil vergleichen
      a = cx(a); b = cx(b); if (![a.re, a.im, b.re, b.im].every(fin) || (rel !== '=' && rel !== '\\approx')) return null;
      const sc = Math.max(1, Math.abs(a.re), Math.abs(a.im), Math.abs(b.re), Math.abs(b.im)), tol = (rel === '=' ? 1e-9 : 2e-3) * sc + (B.lits.some(l => !l.int) || A.lits.some(l => !l.int) ? 0.5 * Math.pow(10, -Math.min(...A.lits.concat(B.lits).filter(l => !l.int).map(l => l.d))) * (1 + sc) : 0);
      return Math.abs(a.re - b.re) <= tol && Math.abs(a.im - b.im) <= tol;
    }
    if (!fin(a) || !fin(b)) return null;
    const sc = Math.max(1, Math.abs(a), Math.abs(b));
    if (rel === '=' || rel === '\\approx') {
      // unit: halbe letzte Stelle einer nackten Kommazahl (Ziel der Rundung); sl: Einfluss gerundeter Zahlen in der Rechnung,
      // für wohl genaue Zahlen gedeckelt (slack2) – sonst würde ein Zinsfaktor 1.05 die Prüfung wertlos machen
      let unit = (A.bare ? slack(A, env) : 0) + (B.bare ? slack(B, env) : 0);
      const sa = slack2(A, env), sb2 = slack2(B, env), hard = sa[0] + sb2[0], soft = sa[1] + sb2[1];
      if (rel === '\\approx') { const lt = A.bare ? A : B.bare ? B : null; unit += lt ? (lt.lits[0].int && !lt.pct ? 1.5000001 : 0) : 2e-3 * sc; }   // auf Ganze gerundet (Franken): dazu Rundung der eingesetzten Beträge
      const tol = 1e-9 * sc + unit + (A.extra || 0) + (B.extra || 0) + hard + soft;
      return Math.abs(a - b) <= tol || (rel === '=' && Math.abs(a - b) <= tol + magTol(A, B, env));
    }
    const e = 1e-9 * sc + slack(A, env) + slack(B, env);
    if (rel === '<') return a < b + e; if (rel === '>') return a > b - e;
    if (rel === '\\le' || rel === '\\leq') return a <= b + e; if (rel === '\\ge' || rel === '\\geq') return a >= b - e;
    if (rel === '\\ne' || rel === '\\neq') return Math.abs(a - b) > 1e-12 * sc;
    return null;
  }
  const PTS = [[1.37, 2.61, 0.83, 3.19, 1.91, 2.23, 0.59, 4.13], [2.29, 1.13, 3.47, 0.71, 2.83, 1.61, 3.89, 0.47], [0.61, 3.31, 1.79, 2.47, 0.89, 3.67, 1.21, 2.03], [-1.43, 2.17, -0.67, 1.31, -2.39, 0.53, 3.11, -1.87], [3.71, -2.13, 1.09, -0.79, 2.57, -3.23, 0.43, 1.69]];
  // Sind A und B als Terme gleich? true | false | null (nicht entscheidbar)
  function identical(A, B, rel, pos) {
    const vs = [...new Set([...A.vars, ...B.vars])].sort(); let n = 0;
    for (const pt of (pos ? PTS.slice(0, 3) : PTS)) {
      const env = {}; vs.forEach((v, i) => { env[v] = v === 'i' ? { re: 0, im: 1 } : pt[i % pt.length] + 0.137 * Math.floor(i / pt.length); });   // i als imaginäre Einheit: eine Gleichheit, die für jede Zahl i gilt, gilt auch dort
      let r; try { r = same(A, B, rel || '=', env); } catch (e) { return null; }
      if (r === false) return false; if (r === true) n++;
      if (!vs.length) break;
    }
    return n >= (vs.length ? 2 : 1) ? true : null;
  }
  // Zahlenrechnungen einer Formelzeile → Liste der Stellen, die nicht stimmen
  function line(tex, withVars, allowed, pos, defs, o) {
    o = o || {};
    const bad = []; if (!/=|\\approx|<|>|\\le|\\ge|\\ne/.test(tex)) return bad;
    let ch; try { ch = chains(tex); } catch (e) { return bad; }
    ch.forEach(c => {
      const P = c.parts.map(x => tryParse(o.units ? String(x).replace(/^\s*(?:[A-Za-zäöüÄÖÜ]{2,}\s+)+(?=[-\d(\\])/, '').replace(/(?:\s+[A-Za-zäöüÄÖÜ]{2,}\.?)+\s*$/, '') : x, !withVars, defs));   // units: Wörter um die Zahl (CHF, Jahre) weglassen
      for (let i = 0; i + 1 < P.length; i++) {
        const A = P[i], B = P[i + 1]; if (!A || !B) continue;
        const nv = A.vars.size + B.vars.size;
        if (!nv && A.bare && B.bare && !A.pct && !B.pct && (c.rel[i] === '=' || A.lits[0].int && B.lits[0].int)) continue;
        if (!nv && c.rel[i] === '=' && [[A, i], [B, i + 1]].some(([Q, j]) => Q.bare && Q.lits[0].v === 0 && /^\s*-?\s*\\frac\s*\{\d+\}\s*\{\d+\}\s*$/.test(clean(c.parts[j === i ? i + 1 : i])))) continue;   // «5/2 = 0» ebenso   // «3 = 0» ist ein gezeigter Widerspruch, keine Rechnung
        if (nv && !withVars) {   // Rechenweg-Karten: nur Umformungsketten «… = T1 = T2» mit denselben Variablen
          if (i < 1 || c.parts.length < 3 || !A.vars.size || A.vars.size !== B.vars.size || ![...A.vars].every(v => B.vars.has(v)) ) continue;
        }
        if (nv && allowed && ![...A.vars, ...B.vars].every(v => allowed.has(v))) continue;
        if (c.rel[i] !== '=' && c.rel[i] !== '\\approx' && (nv || !o.ineq || (A.bare && B.bare))) continue;   // Ungleichungen nur zwischen ausgerechneten Zahlen und nur, wo keine verletzte Bedingung gezeigt wird
        if (c.rel[i] === '\\approx' && !nv && !B.bare) continue;   // «≈» wird nur als Rundung geprüft (Rechnung ≈ Kommazahl); «0.4375 ≈ 1.6 · 0.25» ist eine Näherung in der Sache
        let r; try { r = identical(A, B, c.rel[i], pos); } catch (e) { r = null; }
        if (r !== null) STAT.pairs++;
        if (r === false) bad.push(c.parts[i] + ' ' + c.rel[i] + ' ' + c.parts[i + 1]);
      }
    });
    return bad;
  }

  // ───────────────────── Rechenweg-Karten ─────────────────────
  // Die Karte wird von oben nach unten gelesen und dabei wird mitgeführt:
  //   defs  Funktionsgleichungen «f(x) = …» (damit «f(3) = …» und «f'(x) = …» geprüft werden können)
  //   eq    die zuletzt gezeigte Gleichung mit einer Unbekannten (damit «x = 2» eingesetzt werden kann)
  const NOSOL = /\\times|\\not|\\ne|\\cancel|✗|keine|entfällt|nicht|Scheinl/;
  function docBad(d) {
    const bad = [], ctx = { defs: {}, eq: null, amb: {}, alts: {}, cont: false };
    const formula = (tex, isLine, op) => {
      const lo = { ineq: !NOSOL.test(tex) && !NOSOL.test(String(op || '')) };
      const multi = Object.keys(ctx.alts).filter(n => new RegExp('(^|[^A-Za-z\\\\])' + n + '\\s*(\\\\left)?\\s*\\(').test(tex));
      if (multi.length === 1) {   // derselbe Name für mehrere Funktionen (z. B. vier Modelle B(t)): die Zeile stimmt, wenn sie zu einer davon passt
        const rs = ctx.alts[multi[0]].map(fn => { const D = Object.assign({}, ctx.defs); D[multi[0]] = fn; return line(tex, false, null, false, D, lo); });
        if (rs.every(r => r.length)) rs[0].forEach(x => bad.push(x));
      } else if (!multi.length) line(tex, false, null, false, ctx.defs, lo).forEach(x => bad.push(x));
      let ch; try { ch = chains(tex); } catch (e) { return; }
      ch.forEach(c => {
        if (c.rel.some(r => r !== '=' && r !== '\\approx')) return;
        const head = c.parts[0].replace(/\\left|\\right|\s/g, '');
        // 1) Funktionsgleichung: merken; eine Ableitung wird mit dem Differenzenquotienten verglichen
        let m = /^([A-Za-z])('*)\(([a-z])\)$/.exec(head);
        if (m && c.rel.every(r => r === '=')) {
          const key = m[1] + m[2], v = m[3]; let P = null;
          for (let i = c.parts.length - 1; i >= 1; i--) { const Q = tryParse(c.parts[i], true, ctx.defs); if (Q && [...Q.vars].every(x => x === v) && (!P || (P.calls && !Q.calls))) P = Q; }   // lieber die ausgeschriebene Formel als «= f(x)»
          if (!P) { delete ctx.defs[key]; return; }
          const fn = x => { const e = {}; e[v] = x; return P.f(e); }; if (P.lits.some(l => !l.int)) fn.sl = x => { const e = {}; e[v] = x; const base = P.lits.map(l => l.v), v0 = P.f(e, base); let t = 0; P.lits.forEach((l, i) => { if (l.int) return; const L2 = base.slice(); L2[i] = l.v + 0.5 * Math.pow(10, -Math.max(l.d, 2)); const w = P.f(e, L2); if (fin(w) && fin(v0)) t += Math.abs(w - v0) * 1.0001; }); return t; };   // Zahlen der Funktionsgleichung: auf mindestens zwei Stellen genau angeschrieben (20.67 kann gerundet sein)
          const prev = m[2] ? ctx.defs[m[1] + m[2].slice(1)] : null;
          const formel = P.vars.size > 0 && !P.calls;   // «f'(x) = 0» oder «f(x) = g(x)» sind Bedingungen, keine Funktionsgleichungen
          if (prev) { const r = claimOk('deriv', [prev, fn]); if (r !== null && formel) STAT.pairs++; if (r === false) { if (formel) bad.push(c.parts.join(' = ')); return; } }
          else if (!formel && !(isLine && !ctx.defs[key] && !P.calls && c.parts.length === 2 && P.vars.size)) { if (!ctx.defs[key] && isLine && !P.calls) ctx.defs[key] = fn; return; }
          if (ctx.defs[key] && !m[2]) {   // schon bekannt und jetzt etwas anderes: als Gleichung lesen, die alte Funktion gilt weiter
            let diff = false; for (const x of [0.37, 1.91, -2.13]) { const a = ctx.defs[key](x), b = fn(x); if (fin(a) && fin(b) && Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))) diff = true; }
            if (diff && (!isLine || !formel)) return;
            if (diff) { ctx.amb[m[1]] = true; ctx.alts[m[1]] = [ctx.defs[key], fn]; Object.keys(ctx.defs).forEach(k => { if (k[0] === m[1]) delete ctx.defs[k]; }); return; }   // derselbe Name für zwei Funktionen (z. B. vier Modelle B(t)): nichts mehr damit prüfen
          }
          if (ctx.amb[m[1]]) { if (!m[2] && isLine && formel && ctx.alts[m[1]] && ctx.alts[m[1]].length < 8) ctx.alts[m[1]].push(fn); return; }
          ctx.defs[key] = fn;
          if (!m[2]) ['\'', '\'\'', '\'\'\''].forEach(s => { delete ctx.defs[key + s]; });
          return;
        }
        if (!isLine) return;
        // 2) «x = Zahl» nach einer Gleichung in x: einsetzen
        m = /^([a-z])(?:_\{?\d(?:,\d)*\}?)?$/.exec(head);
        if (m && ctx.eq && ctx.eq.v === m[1] && !NOSOL.test(tex)) {
          const last = c.parts[c.parts.length - 1], vals = [];
          (/\\pm/.test(last) ? [last.replace(/\\pm/g, '+'), last.replace(/\\pm/g, '-')] : [last]).forEach(t => { const Q = tryParse(t, true, ctx.defs); if (Q && !Q.vars.size) vals.push(Q); });
          vals.forEach(Q => {
            const x = Q.f({}), E = ctx.eq, f = u => { const e = {}; e[E.v] = u; return E.L.f(e) - E.R.f(e); }, mag = u => { const e = {}; e[E.v] = u; return Math.max(1, Math.abs(E.L.f(e)), Math.abs(E.R.f(e))); };
            if (!fin(x)) return; const y = f(x); if (!fin(y)) return; STAT.pairs++; E.used = true;
            if (Math.abs(y) <= 1e-8 * mag(x)) return;
            const rough = c.rel[c.rel.length - 1] !== '=' || Q.lits.some(l => !l.int), tolx = rough ? 0.6 * Math.pow(10, -Math.max(0, ...Q.lits.map(l => l.d))) : 0;
            if (tolx) { const a = f(x - tolx), b = f(x + tolx); if (fin(a) && fin(b) && (a * b <= 0 || Math.min(Math.abs(a), Math.abs(b)) <= 1e-8 * mag(x))) return; if (Math.abs(y) <= 2e-3 * mag(x)) return; }
            bad.push(c.parts.join(' = ') + '\\quad(' + E.tex + ')');
          });
          return;
        }
        // 3) Gleichung mit genau einer Unbekannten: merken
        if (c.parts.length === 2 && c.rel[0] === '=') {
          const L = tryParse(c.parts[0], true, ctx.defs), R = tryParse(c.parts[1], true, ctx.defs); if (!L || !R) return;
          const vs = [...new Set([...L.vars, ...R.vars])];
          if (vs.length === 1 && /^[a-z]$/.test(vs[0]) && !/^[a-z]$/.test(head)) ctx.eq = { L, R, v: vs[0], tex: c.parts.join('=') };
        }
      });
    };
    const inl = t => { String(t == null ? '' : t).split(/(\$[^$]+\$)/).forEach(x => { if (x.length > 2 && x[0] === '$' && x[x.length - 1] === '$') formula(x.slice(1, -1), false); }); };
    (function walk(bl) {
      (bl || []).forEach(b => {
        if (!b || b.nochk) return;
        if (b.k !== 'e') ctx.cont = false;
        if (b.k === 'h' || (b.k === 'p' && ctx.eq && ctx.eq.used)) ctx.eq = null;   // nach den Lösungen beginnt mit dem nächsten Absatz etwas Neues
        else if (b.k === 'e') { const t = String(b.t), cont = ctx.cont || /^\s*(\\qquad|\\quad|=|\+|-\s*\\|\\ldots)/.test(t); ctx.cont = /[+\-=]\s*$|\\cdot\s*$/.test(t); if (!cont) formula(t, true, b.op); }
        else if (b.k === 'p' || b.k === 'res' || b.k === 'note') { inl(b.t); if (b.k === 'res') ctx.eq = null; }
        else if (b.k === 'tab') (b.rows || []).forEach(r => r.forEach(inl));
        else if (b.k === 'sub') walk(b.b);
      });
    })(d && d.b);
    return [...new Set(bad)];
  }
  // ───────────────────── Zeichenfläche (Szenen) ─────────────────────
  // Texte einer Szene (statPaint): Formeltexte (rich, LaTeX mit \col{f}{…}) und gewöhnliche Texte («10 · 1000.00 = 10 000.00 CHF»).
  function uncol(s) {
    s = String(s);
    for (let g = 0; g < 40; g++) {
      const m = /\\col\{[^{}]*\}\{/.exec(s); if (!m) break;
      let d = 1, j = m.index + m[0].length; for (; j < s.length && d; j++) { if (s[j] === '{') d++; else if (s[j] === '}') d--; }
      s = s.slice(0, m.index) + s.slice(m.index + m[0].length, j - 1) + s.slice(j);
    }
    return s;
  }
  const plain2tex = s => String(s).replace(/[\u202f\u2009\u00a0]/g, ' ').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/[·×]/g, '\\cdot ').replace(/−/g, '-').replace(/≈/g, '\\approx ').replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ').replace(/≠/g, '\\ne ')
    .replace(/%/g, '\\%').replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, '\\pi ').replace(/[→⇒]/g, '\\Rightarrow ').replace(/\b(log|ln|sin|cos|tan)\b/g, '\\$1 ');
  const sceneMemo = new Map();
  function sceneBad(S) {
    const T = ((S && S.p) || []).filter(p => p && p.t === 'text' && typeof p.s === 'string' && /[=≈]|\\approx/.test(p.s));
    if (!T.length) return [];
    const key = T.map(p => p.s).join('\u0001'); if (sceneMemo.has(key)) return sceneMemo.get(key);
    const L = [];
    ((S && S.p) || []).forEach(p => {
      if (!p || p.t !== 'text' || typeof p.s !== 'string') return;
      const t = p.rich ? uncol(p.s) : plain2tex(p.s), last = L[L.length - 1];
      if (last && last.rich && p.rich && /^\s*(=|\\approx)/.test(t) && /=|\\approx|\\sum/.test(last.t) && chains(last.t).length <= 1) last.t += ' ' + t;   // Fortsetzung auf der nächsten Zeile
      else L.push({ t, rich: !!p.rich });
    });
    const bad = [];
    L.forEach(l => { if (!/=|\\approx/.test(l.t)) return; try { line(l.t, false, null, false, null, { units: true }).forEach(x => { if (bad.indexOf(x) < 0) bad.push(x); }); } catch (e) { /* nicht lesbar */ } });
    if (sceneMemo.size > 40) sceneMemo.clear(); sceneMemo.set(key, bad);
    return bad;
  }
  // Hinweis als Szenen-Elemente (unten links), leer, wenn alles stimmt
  function sceneNote(S, W, H) {
    let bad; try { bad = sceneBad(S); } catch (e) { bad = []; }
    if (!bad.length) return [];
    const size = Math.max(9, Math.min(12.5, W / 62)), h = size * 1.9;
    return [{ t: 'rect', x: 8, y: H - h - 8, w: Math.min(W - 16, size * 60), h, r: 6, fill: '#fff7ed', stroke: WARN, lw: 1.2, noclip: true },
      { t: 'text', x: 16, y: H - 8 - h / 2, s: MSG, size, col: WARN, bold: true, al: 'l', bs: 'm', noclip: true }];
  }

  // Hinweisblock für die Karte (oder null); die Kontrolle läuft pro Dokument nur einmal
  function docNote(d) {
    if (!d || !d.b) return null;
    if (d.b.some(b => b && b.k === 'note' && String(b.t).indexOf(MSG) >= 0)) return null;   // die Algebra meldet es schon selbst
    let bad; try { bad = docBad(d); } catch (e) { bad = []; }
    d.checkBad = bad;
    return bad.length ? { k: 'note', t: '**' + MSG + '** $' + bad[0].replace(/\$/g, '') + '$', nochk: true, warn: true } : null;
  }

  // ───────────────────── einzelne Proben ─────────────────────
  //   'root'  f, x            f(x) = 0 ?                'eqn'  f, g, x    f(x) = g(x) ?
  //   'deriv' f, f1 [, a, b]  f1 ist die Ableitung von f (Differenzenquotient an Probestellen)
  //   'int'   f, a, b, v      ∫ f von a bis b = v (Simpson)      'val'  ist, soll
  function claimOk(art, A) {
    try {
      if (art === 'root') { const [f, x] = A; const v = f(x); if (!fin(v)) return null; const h = 1e-4 * Math.max(1, Math.abs(x)); const sl = Math.max(Math.abs(f(x + h) - v), Math.abs(f(x - h) - v)) || 0; return Math.abs(v) <= 1e-7 * Math.max(1, Math.abs(f(x + 1) || 0), Math.abs(f(x - 1) || 0)) + 1e-3 * sl; }
      if (art === 'eqn') { const [f, g, x] = A; const a = f(x), b = g(x); if (!fin(a) || !fin(b)) return null; return Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b)); }
      if (art === 'val') { const [a, b, tol] = A; if (!fin(a) || !fin(b)) return null; return Math.abs(a - b) <= (tol || 1e-7) * Math.max(1, Math.abs(a), Math.abs(b)); }
      if (art === 'deriv') {
        const [f, f1, lo, hi] = A; let n = 0; const a = fin(lo) ? lo : -3, b = fin(hi) ? hi : 3;
        for (let i = 0; i < 9; i++) {
          const x = a + (b - a) * (i + 0.37) / 9.2, h = 1e-5 * Math.max(1, Math.abs(x));
          const d = (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h), v = f1(x);
          if (!fin(d) || !fin(v)) continue;
          if (Math.abs(d - v) > 1e-5 * Math.max(1, Math.abs(d), Math.abs(v))) { if (![x - 2 * h, x + 2 * h].every(u => fin(f(u)))) continue; return false; }
          n++;
        }
        return n >= 3 ? true : null;
      }
      if (art === 'int') { const [f, a, b, v] = A; if (!fin(a) || !fin(b) || !fin(v)) return null; const s = simpson(f, a, b); if (!fin(s)) return null; return Math.abs(s - v) <= 1e-6 * Math.max(1, Math.abs(s), Math.abs(v)); }
    } catch (e) { return null; }
    return null;
  }

  // ───────────────────── Algebra ─────────────────────
  const TERM = { expand: 1, factor: 1, complete: 1, binom: 1, frac: 1, pow: 1, log: 1 };
  // Schritte, deren Zeile keine Umformung des Terms ist (Regeln, Zuordnungen, Nebenrechnungen)
  const NOID = /^(Wähle|Koeffizienten|Frage|Definitionsmenge|Hauptnenner|Scheitelpunkt|Binomischer Lehrsatz|Pascalsches Dreieck)/;
  function solList(tex) {   // «\mathbb{L}=\{a;\,b\}», «x=…», «x\approx…» → {kind, vals:[{P,approx}]}
    const t = String(tex).trim();
    if (/\\mathbb\{L\}\s*=\s*\\mathbb\{R\}\s*$/.test(t)) return { kind: 'all' };
    let m = /\\mathbb\{L\}\s*=\s*\\\{(.*)\\\}\s*$/.exec(t);
    if (m) {
      const inner = m[1].replace(/\\,/g, ' ').trim(); if (!inner) return { kind: 'list', vals: [] };
      const vals = inner.split(';').map(x => ({ P: tryParse(x), approx: false })); return vals.every(v => v.P && !v.P.vars.size) ? { kind: 'list', vals } : null;
    }
    m = /^\s*([a-z])\s*(=|\\approx)\s*(.+)$/.exec(t);
    if (m) { const P = tryParse(m[3]); return P && !P.vars.size ? { kind: 'list', vals: [{ P, approx: m[2] !== '=' }], v: m[1] } : null; }
    return null;
  }
  function eqCheck(givenTex, solTex) {   // → null (nicht prüfbar) | Text der Abweichung | ''
    const c = chains(givenTex).filter(k => k.rel.length === 1 && k.rel[0] === '=')[0]; if (!c) return null;
    const L = tryParse(c.parts[0]), R = tryParse(c.parts[1]); if (!L || !R) return null;
    const vs = [...new Set([...L.vars, ...R.vars])]; if (vs.length !== 1) return null;
    const v = vs[0], f = x => { const e = {}; e[v] = x; return L.f(e) - R.f(e); }, mag = x => { const e = {}; e[v] = x; return Math.max(1, Math.abs(L.f(e)), Math.abs(R.f(e))); };
    const S = solList(solTex); if (!S) return null;
    if (S.kind === 'all') { for (const x of [1.37, -2.61, 0.83, 5.19]) { const y = f(x); if (fin(y) && Math.abs(y) > 1e-8 * mag(x)) return 'L = R, aber x = ' + x + ' erfüllt die Gleichung nicht'; } return ''; }
    const xs = [];
    for (const s of S.vals) {
      const x = s.P.f({}); if (!fin(x)) return null; xs.push(x);
      const y = f(x); if (!fin(y)) return 'x = ' + x + ' liegt nicht im Definitionsbereich';
      const tolx = s.approx || !s.P.lits.every(l => l.int) ? 0.6 * Math.pow(10, -Math.max(0, ...s.P.lits.map(l => l.d))) : 0;
      if (Math.abs(y) <= 1e-8 * mag(x)) continue;
      if (tolx) { const a = f(x - tolx), b = f(x + tolx); if (fin(a) && fin(b) && (a * b <= 0 || Math.min(Math.abs(a), Math.abs(b)) <= 1e-8 * mag(x))) continue; if (Math.abs(y) <= 1e-3 * mag(x)) continue; }
      return 'x = ' + x + ' erfüllt die Gleichung nicht';
    }
    // vergessene Lösungen: Vorzeichenwechsel zwischen −60 und 60 suchen
    const found = []; let px = -60.0137, py = f(px);
    for (let i = 1; i <= 24000 && found.length <= 12; i++) {
      const x = -60.0137 + i * 0.005, y = f(x);
      if (fin(py) && fin(y) && py * y < 0) {
        let a = px, b = x, fa = py; for (let k = 0; k < 60; k++) { const m = (a + b) / 2, fm = f(m); if (!fin(fm)) break; if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
        const r = (a + b) / 2, fr = f(r), rr = Math.round(r * 1e6) / 1e6;
        // hebbare Lücke (z. B. (x²−1)/(x−1) = 2 bei x = 1): an der runden Stelle selbst ist die Gleichung nicht definiert → keine Lösung
        if (fin(fr) && Math.abs(fr) <= 1e-6 * mag(r) && fin(f(rr))) found.push(r);
      }
      px = x; py = y;
    }
    if (found.length <= 12) for (const r of found) if (!xs.some(x => Math.abs(x - r) <= 1e-3 * Math.max(1, Math.abs(r)))) return 'x = ' + Math.round(r * 1e4) / 1e4 + ' ist auch eine Lösung';
    return '';
  }
  function sysCheck(givenTex, capTex) {
    const as = {}, env = { t: 0.7391, s: -1.2173 }; let any = false;
    chains(capTex).forEach(c => { if (c.rel.length === 1 && c.rel[0] === '=' && /^[a-z]$/.test(c.parts[0])) { const P = tryParse(c.parts[1]); if (P) { as[c.parts[0]] = P; any = true; } } });
    if (!any) return null;
    try { Object.keys(as).forEach(k => { env[k] = as[k].f(env); }); } catch (e) { return null; }
    for (const c of chains(givenTex)) {
      if (c.rel.length !== 1 || c.rel[0] !== '=') continue;
      const L = tryParse(c.parts[0].replace(/^\s*\((?:I|II|III|IV|V)\)\s*/, '')), R = tryParse(c.parts[1]); if (!L || !R) continue;
      let a, b; try { a = L.f(env); b = R.f(env); } catch (e) { return null; }
      if (fin(a) && fin(b) && Math.abs(a - b) > 1e-8 * Math.max(1, Math.abs(a), Math.abs(b))) return c.parts[0] + ' = ' + c.parts[1];
    }
    return '';
  }
  // alg(out): prüft ein Ergebnis der Algebra, setzt out.check ('ok' | 'fail' | 'skip'), out.checkBad und bei Abweichung den Hinweis
  function alg(out) {
    if (!out || !out.ok || out.check) return out;
    const bad = []; let did = false;
    try {
      const steps = out.steps || [], given = (steps.find(s => s.label === 'Gegeben') || {}).tex, cap = String(out.caption || '');
      const arrow = cap.indexOf('\\Rightarrow');
      if (out.mode === 'sys') { const r = sysCheck(given || '', cap); if (r !== null) { did = true; if (r) bad.push(r); } }
      else if (arrow >= 0) { const r = eqCheck(cap.slice(0, arrow), cap.slice(arrow + 11).replace(/^(?:\s|\\;)+/, '')); if (r !== null) { did = true; if (r) bad.push(r); } }
      else if (TERM[out.mode]) {
        const G = tryParse(given || cap.split(/\s=\s/)[0] || ''), allowed = G ? G.vars : null;
        const pos = out.mode === 'pow' || out.mode === 'log';   // Potenz- und Logarithmengesetze gelten für positive Basen
        line(cap, true, null, pos).forEach(b => { bad.push(b); }); if (/=|\\approx/.test(cap)) did = true;
        steps.forEach(s => {
          if (NOID.test(s.label)) return;
          if (/=|\\approx/.test(s.tex)) { line(s.tex, true, allowed, pos).forEach(b => bad.push(b)); return; }
          if (!G || /^\s*\\approx/.test(s.tex)) return;
          const P = tryParse(s.tex); if (!P || ![...P.vars].every(v => allowed.has(v))) return;
          if (!P.vars.size && G.vars.size) return;
          if (identical(G, P, '=', pos) === false) bad.push(s.tex);
        });
      }
      steps.forEach(s => { line(s.tex, false).forEach(b => { if (bad.indexOf(b) < 0) bad.push(b); }); });
    } catch (e) { /* nicht lesbar: keine Aussage */ }
    if (did) STAT.pairs++;
    out.checkBad = bad; out.check = bad.length ? 'fail' : did ? 'ok' : 'skip';
    if (bad.length) { out.hints = (out.hints || []).slice(); if (out.hints.indexOf(MSG) < 0) out.hints.push(MSG); }
    return out;
  }

  return { MSG, WARN, STAT, sceneBad, sceneNote, parse, tryParse, chains, line, identical, docBad, docNote, claimOk, alg, eqCheck, sysCheck, solList };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = JCheck;
