// ============================================================
// 24b_games.js — ein kleines Spiel zu jeder Kachel
// ------------------------------------------------------------
// Der Knopf «Spiel» in der Leiste oben (neben «Quiz») öffnet das Spiel zur Kachel, in der man gerade ist. Im Fenster lässt sich
// unten das Spiel jeder anderen Kachel wählen. Rein optional, ohne Ton, kein Eingriff in Berechnungen, Speichern oder Export;
// der Schalter «Spiele anzeigen» in den Einstellungen schaltet alles ab.
//
// Jedes Spiel ist ein Eintrag in GAMES[Kachel] mit name, sub (Anleitung), kind und make(level) → Zustand st:
//   fit    Schieber so stellen, dass alle Sterne getroffen sind        st.pars [{k, vals}], st.v, st.sol, st.f(x, v) + st.stars oder st.hits(v), st.eq(v), st.win
//   choose eine von mehreren Antworten wählen                          st.opts, st.ok
//   est    einen Wert schätzen (Schieber, dann «Prüfen»)               st.truth, st.min, st.max, st.step, st.tol (relativ) oder st.abs
//   click  Punkte im Bild anklicken                                    st.targets [{x, y}], st.win, st.snap (auf Gitterpunkte), st.single
//   custom eigene Bedienung                                            spec.ui(ctl, st, api), spec.done(st), spec.tip(st)
// spec.draw(pl, st) zeichnet das Bild (pl: Zeichenhilfen aus plot()). Texte im Bild sind nur Zahlen und Zeichen;
// alles Sprachliche steht im DOM und wird von 23_autotranslate.js übersetzt.
// Die Zustände entstehen ohne DOM (tests/test_games.js prüft jeden Generator); EGAMES._rnd(fn) ersetzt den Zufall.
// ============================================================
(function () {
  'use strict';
  const MINUS = '−', LS_LV = 'plotter_eggs_lv';
  const fmt = (v, d) => { const k = Math.pow(10, d === undefined ? 2 : d); let s = (Math.round(v * k) / k).toString(); if (s === '-0') s = '0'; return s.replace('-', MINUS).replace('.', ','); };
  let RND = Math.random;
  const ri = (lo, hi) => lo + Math.floor(RND() * (hi - lo + 1)), pick = a => a[Math.floor(RND() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(RND() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const range = (lo, hi, st) => { const r = []; for (let v = lo; v <= hi + 1e-9; v += st) r.push(Math.round(v * 1000) / 1000); return r; };
  const near = (a, b, e) => Math.abs(a - b) <= (e === undefined ? 1e-9 : e);
  const isDark = () => { try { return typeof darkMode !== 'undefined' && !!darkMode; } catch (e) { return false; } };
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const sgn = (v, lead) => (v < 0 ? (lead ? MINUS : ' ' + MINUS + ' ') : (lead ? '' : ' + ')) + fmt(Math.abs(v));   // «+ 3», «− 2»; lead: am Anfang
  // m·x + q als Text (ohne «1x», ohne «+ 0»)
  const linTxt = (m, q, x) => { x = x || 'x'; let s = near(m, 0) ? '' : (near(m, 1) ? '' : near(m, -1) ? MINUS : fmt(m)) + x; if (!near(q, 0) || !s) s += s ? sgn(q) : fmt(q); return s; };
  const pal = () => { const dk = isDark(); return { dk, bg: dk ? '#141a26' : '#f8fafc', grid: dk ? '#232c3d' : '#e5e9f0', axis: dk ? '#6b7690' : '#8a93a6', txt: dk ? '#c3cbe0' : '#475569', muted: dk ? '#94a0b8' : '#6b7280',
    blue: dk ? '#60a5fa' : '#2563eb', gold: '#f59e0b', green: dk ? '#34d399' : '#059669', red: dk ? '#f87171' : '#dc2626', violet: '#8b5cf6', orange: dk ? '#fb923c' : '#ea580c', fill: dk ? 'rgba(96,165,250,.22)' : 'rgba(37,99,235,.16)' }; };

  // ───────────────────────── Zeichenhilfen ─────────────────────────
  function plot(cv, win) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth || 560, H = cv.clientHeight || 420;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const cx = cv.getContext('2d'); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = pal(), x0 = win[0], x1 = win[1], y0 = win[2], y1 = win[3], X = x => (x - x0) / (x1 - x0) * W, Y = y => (y1 - y) / (y1 - y0) * H;
    cx.fillStyle = P.bg; cx.fillRect(0, 0, W, H); cx.lineJoin = 'round'; cx.lineCap = 'round';
    const FONT = 'px -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif';
    const o = { cx, P, W, H, X, Y, win, boxes: [], IX: px => x0 + px / W * (x1 - x0), IY: py => y1 - py / H * (y1 - y0),
      text(s, px, py, col, al, size, bold) {            // Text mit hellem Umriss (px, py in Pixeln)
        cx.font = (bold ? '600 ' : '') + (size || 12) + FONT; cx.textAlign = al || 'left'; cx.textBaseline = 'middle';
        cx.lineWidth = 3.5; cx.strokeStyle = P.bg; cx.strokeText(s, px, py); cx.fillStyle = col || P.txt; cx.fillText(s, px, py);
      },
      grid(sx, sy, noLab) {                              // Gitter, Achsen, Zahlen (so ausgedünnt, dass sie sich nicht berühren)
        sx = sx || 1; sy = sy || sx;
        cx.lineWidth = 1; cx.strokeStyle = P.grid; cx.beginPath();
        for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) { cx.moveTo(X(x), 0); cx.lineTo(X(x), H); }
        for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) { cx.moveTo(0, Y(y)); cx.lineTo(W, Y(y)); }
        cx.stroke();
        const ax = Math.min(Math.max(Y(0), 0), H), ay = Math.min(Math.max(X(0), 0), W);
        cx.strokeStyle = P.axis; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(0, ax); cx.lineTo(W, ax); cx.moveTo(ay, 0); cx.lineTo(ay, H); cx.stroke();
        if (noLab) return;
        const kx = Math.max(1, Math.ceil(30 / (X(sx) - X(0)))), ky = Math.max(1, Math.ceil(18 / (Y(0) - Y(sy))));
        cx.fillStyle = P.muted; cx.font = 11 + FONT; cx.textAlign = 'center'; cx.textBaseline = 'top';
        for (let i = Math.ceil(x0 / sx); i * sx <= x1 - sx * 0.3; i++) if (i && i % kx === 0 && i * sx >= x0 + sx * 0.3) cx.fillText(fmt(i * sx), X(i * sx), Math.min(ax + 4, H - 14));
        cx.textAlign = 'right'; cx.textBaseline = 'middle';
        for (let i = Math.ceil(y0 / sy); i * sy <= y1 - sy * 0.3; i++) if (i && i % ky === 0 && i * sy >= y0 + sy * 0.3) cx.fillText(fmt(i * sy), Math.max(ay - 5, 22), Y(i * sy));
      },
      curve(g, col, dash, lw, xa, xb) {
        cx.strokeStyle = col || P.blue; cx.lineWidth = lw || 2.6; cx.setLineDash(dash || []); cx.beginPath();
        const a = xa === undefined ? x0 : xa, b = xb === undefined ? x1 : xb, N = 480, span = y1 - y0; let pen = false, py = 0;
        for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N, y = g(x);
          if (!isFinite(y) || y > y1 + 3 * span || y < y0 - 3 * span || (pen && Math.abs(y - py) > 2.5 * span)) { pen = false; continue; }
          if (!pen) { cx.moveTo(X(x), Y(y)); pen = true; } else cx.lineTo(X(x), Y(y)); py = y; }
        cx.stroke(); cx.setLineDash([]);
      },
      seg(xa, ya, xb, yb, col, lw, dash) { cx.strokeStyle = col || P.axis; cx.lineWidth = lw || 1.5; cx.setLineDash(dash || []); cx.beginPath(); cx.moveTo(X(xa), Y(ya)); cx.lineTo(X(xb), Y(yb)); cx.stroke(); cx.setLineDash([]); },
      arrow(xa, ya, xb, yb, col, lw) {
        o.seg(xa, ya, xb, yb, col, lw || 2.4); const ax = X(xa), ay = Y(ya), bx = X(xb), by = Y(yb), L = Math.hypot(bx - ax, by - ay); if (L < 6) return;
        const ux = (bx - ax) / L, uy = (by - ay) / L, h = 9; cx.fillStyle = col || P.axis; cx.beginPath(); cx.moveTo(bx, by); cx.lineTo(bx - ux * h - uy * h * 0.5, by - uy * h + ux * h * 0.5); cx.lineTo(bx - ux * h + uy * h * 0.5, by - uy * h - ux * h * 0.5); cx.closePath(); cx.fill();
      },
      dot(x, y, col, r, ring) { cx.beginPath(); cx.arc(X(x), Y(y), r || 5, 0, 7); cx.fillStyle = col || P.blue; cx.fill(); cx.lineWidth = 1.3; cx.strokeStyle = ring || (P.dk ? '#0b0f18' : '#ffffff'); cx.stroke(); },
      poly(pts, fill, stroke, lw) { cx.beginPath(); pts.forEach((q, i) => (i ? cx.lineTo(X(q[0]), Y(q[1])) : cx.moveTo(X(q[0]), Y(q[1])))); cx.closePath(); if (fill) { cx.fillStyle = fill; cx.fill(); } if (stroke) { cx.strokeStyle = stroke; cx.lineWidth = lw || 2; cx.stroke(); } },
      star(x, y, hit) {
        const px = X(x), py = Y(y), R = 12, r = 5; cx.save(); if (hit) { cx.shadowColor = P.gold; cx.shadowBlur = 14; }
        cx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r : R; cx.lineTo(px + rad * Math.cos(a), py + rad * Math.sin(a)); }
        cx.closePath(); cx.fillStyle = hit ? P.gold : P.violet; cx.fill(); cx.lineWidth = 1.2; cx.strokeStyle = P.dk ? '#0b0f18' : '#ffffff'; cx.stroke(); cx.restore();
      },
      lab(s, x, y, col, dx, dy, al) {                    // Beschriftung neben einem Punkt; liegt sie auf einer früheren, wird die nächste der vier Lagen genommen
        dx = dx === undefined ? 10 : dx; dy = dy === undefined ? -10 : dy; al = al || 'left'; cx.font = 12 + FONT; const w = cx.measureText(s).width, px = X(x), py = Y(y);
        const box = (ddx, ddy, a) => { const x0 = px + ddx - (a === 'center' ? w / 2 : a === 'right' ? w : 0); return [x0 - 2, py + ddy - 8, x0 + w + 2, py + ddy + 8]; };
        const free = b => b[0] >= 0 && b[2] <= W && b[1] >= 0 && b[3] <= H && !o.boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
        const ax = Math.abs(dx) || 10, ay = Math.abs(dy) || 10, C = [[dx, dy, al], [ax, -ay, 'left'], [-ax, -ay, 'right'], [ax, ay + 2, 'left'], [-ax, ay + 2, 'right'], [0, -ay - 8, 'center'], [0, ay + 10, 'center']];
        const c = C.find(q => free(box(q[0], q[1], q[2]))) || C[0]; o.boxes.push(box(c[0], c[1], c[2])); o.text(s, px + c[0], py + c[1], col, c[2]);
      }
    };
    return o;
  }
  const ptTxt = (x, y) => '(' + fmt(x) + ' | ' + fmt(y) + ')';

  // ───────────────────────── Spiele ─────────────────────────
  const GAMES = {};
  // Sterne auf dem Graphen der Lösung: n verschiedene Stellen aus xs, alle im Fenster, genug Abstand, vom Startwert nicht schon getroffen
  function starsOn(f, sol, start, xs, n, win, tol) {
    for (let t = 0; t < 300; t++) {
      const S = shuffle(xs).slice(0, n).map(x => ({ x, y: f(x, sol) }));
      if (S.some(s => !isFinite(s.y) || s.y < win[2] + 0.4 || s.y > win[3] - 0.4)) continue;
      if (S.some((s, i) => S.some((q, j) => j > i && Math.hypot((s.x - q.x) / (win[1] - win[0]), (s.y - q.y) / (win[3] - win[2])) < 0.09))) continue;
      if (start && S.every(s => Math.abs(f(s.x, start) - s.y) <= tol)) continue;
      return S;
    }
    return null;
  }
  // allgemeines «fit»-Spiel für eine Funktionenschar
  function fitGame(o) {
    return n => {
      for (let t = 0; t < 400; t++) {
        const pars = o.pars(n), sol = {}, v = {};
        pars.forEach(p => { sol[p.k] = pick(p.vals); v[p.k] = p.start !== undefined ? p.start : p.vals[Math.floor(p.vals.length / 2)]; });
        if (pars.every(p => near(sol[p.k], v[p.k]))) continue;
        const win = o.win(n), stars = starsOn(o.f, sol, v, o.xs(n, sol), o.n || 2, win, o.tol || 0.1);
        if (!stars) continue;
        return { n, pars, sol, v, stars, win, f: o.f, tol: o.tol || 0.1 };
      }
      return null;
    };
  }

  GAMES.lin = { name: 'Geradenschiessen', kind: 'fit', sub: 'Stelle m und q so ein, dass die Gerade durch beide Sterne läuft.',
    make: fitGame({ f: (x, v) => v.m * x + v.q, win: () => [-6, 6, -4.5, 4.5], xs: () => range(-5, 5, 1),
      pars: n => [{ k: 'm', vals: n <= 2 ? range(-3, 3, 1) : n <= 5 ? range(-3, 3, 0.5) : range(-3, 3, 0.25), start: 1 }, { k: 'q', vals: n <= 2 ? range(-4, 4, 1) : range(-4, 4, 0.5), start: 0 }] }),
    eq: v => 'y = ' + linTxt(v.m, v.q) };

  const POW_N = [-2, -1, 0.5, 2, 3];
  const powTxt = (a, n) => 'y = ' + (near(a, 1) ? '' : near(a, -1) ? MINUS : fmt(a) + ' · ') + (near(n, 0.5) ? '√x' : n < 0 ? 'x^(' + fmt(n) + ')' : 'x' + (n === 2 ? '²' : '³'));
  GAMES.pow = { name: 'Potenzkurven', kind: 'fit', sub: 'Wähle den Exponenten n und den Faktor a so, dass die Kurve y = a · xⁿ durch beide Sterne läuft.',
    make: fitGame({ f: (x, v) => (v.n === 0.5 ? (x < 0 ? NaN : v.a * Math.sqrt(x)) : v.a * Math.pow(x, v.n)), win: () => [-1, 5, -4.5, 4.5], xs: () => [0.5, 1, 2, 3, 4],
      pars: n => [{ k: 'n', vals: n <= 2 ? [0.5, 2, 3] : POW_N, start: 2 }, { k: 'a', vals: (n <= 3 ? range(-2, 2, 0.5) : range(-3, 3, 0.25)).filter(v => v !== 0), start: 1 }] }),
    eq: v => powTxt(v.a, v.n) };

  GAMES.exp = { name: 'Wachstumskurve', kind: 'fit', sub: 'Stelle den Anfangswert a und den Wachstumsfaktor b so ein, dass die Kurve y = a · bˣ durch beide Sterne läuft.',
    make: fitGame({ f: (x, v) => v.a * Math.pow(v.b, x), win: () => [-3.5, 4.5, -1, 9], xs: () => range(-3, 4, 1),
      pars: n => [{ k: 'a', vals: n <= 2 ? range(1, 4, 1) : range(0.5, 4, 0.5), start: 1 }, { k: 'b', vals: n <= 2 ? [0.5, 2, 3] : [0.25, 0.5, 0.75, 1.25, 1.5, 2, 3], start: 2 }] }),
    eq: v => 'y = ' + (near(v.a, 1) ? '' : fmt(v.a) + ' · ') + fmt(v.b) + 'ˣ' };

  GAMES.trig = { name: 'Wellenreiten', kind: 'fit', sub: 'Stelle Amplitude a, Frequenz b und Verschiebung d so ein, dass die Welle y = a · sin(b · x) + d durch alle drei Sterne läuft.',
    make: fitGame({ n: 3, f: (x, v) => v.a * Math.sin(v.b * x) + v.d, win: () => [-6.6, 6.6, -5, 5], xs: () => range(-6, 6, 0.5).filter(x => x !== 0), tol: 0.12,
      pars: n => [{ k: 'a', vals: n <= 2 ? [1, 2, 3] : range(0.5, 3, 0.5), start: 1 }, { k: 'b', vals: n <= 2 ? [1, 2] : [0.5, 1, 2, 3], start: 1 }, { k: 'd', vals: n <= 1 ? [0] : range(-2, 2, n <= 4 ? 1 : 0.5), start: 0 }] }),
    eq: v => 'y = ' + (near(v.a, 1) ? '' : fmt(v.a) + ' · ') + 'sin(' + (near(v.b, 1) ? '' : fmt(v.b)) + 'x)' + (near(v.d, 0) ? '' : sgn(v.d)) };

  GAMES.rat = { name: 'Hyperbel-Slalom', kind: 'fit', sub: 'Stelle a, p und q so ein, dass die Hyperbel y = a / (x − p) + q durch alle drei Sterne läuft. Die gestrichelten Geraden sind ihre Asymptoten.',
    make: fitGame({ n: 3, f: (x, v) => (near(x, v.p, 1e-6) ? NaN : v.a / (x - v.p) + v.q), win: () => [-6, 6, -4.5, 4.5], xs: (n, s) => range(-5, 5, 1).filter(x => x !== s.p && near(s.a / (x - s.p) * 2, Math.round(s.a / (x - s.p) * 2))),
      pars: n => [{ k: 'a', vals: (n <= 2 ? [-2, -1, 1, 2] : range(-3, 3, 1).filter(v => v !== 0)), start: 1 }, { k: 'p', vals: n <= 1 ? [0] : range(-3, 3, 1), start: 0 }, { k: 'q', vals: n <= 2 ? [0] : range(-3, 3, 1), start: 0 }] }),
    eq: v => 'y = ' + fmt(v.a) + ' / ' + (near(v.p, 0) ? 'x' : '(' + linTxt(1, -v.p) + ')') + (near(v.q, 0) ? '' : sgn(v.q)),
    draw(pl, st) { pl.grid(1); pl.seg(st.v.p, st.win[2], st.v.p, st.win[3], pl.P.muted, 1.2, [5, 4]); pl.seg(st.win[0], st.v.q, st.win[1], st.v.q, pl.P.muted, 1.2, [5, 4]); fitDraw(pl, st, true); } };

  // Umkehrfunktion: f ist gegeben, g = f⁻¹ einstellen; die Sterne sind zwei an y = x gespiegelte Punkte von f
  GAMES.inv = { name: 'Umkehrgerade', kind: 'fit', sub: 'Die graue Gerade ist f. Stelle m und q so ein, dass die blaue Gerade die Umkehrfunktion von f ist – das Spiegelbild an der gestrichelten Geraden y = x.',
    make(n) {
      for (let t = 0; t < 400; t++) {
        const m0 = pick(n <= 2 ? [2, 0.5, -1] : [2, 0.5, -1, -2, -0.5, 4, 0.25]), q0 = pick(n <= 1 ? [-2, -1, 1, 2] : range(-3, 3, 1).filter(v => v !== 0));
        const sol = { m: 1 / m0, q: -q0 / m0 }, mv = [-2, -1, -0.5, 0.25, 0.5, 1, 2, 4], qv = range(-6, 6, 0.25);
        if (!mv.some(v => near(v, sol.m)) || !qv.some(v => near(v, sol.q))) continue;
        const win = [-6, 6, -4.5, 4.5], f = (x, v) => v.m * x + v.q, v = { m: 1, q: 3 };
        const stars = starsOn(f, sol, v, range(-5, 5, 1), 2, win, 0.1); if (!stars || stars.some(s => !near(s.y, Math.round(s.y * 2) / 2))) continue;
        return { n, pars: [{ k: 'm', vals: mv }, { k: 'q', vals: n <= 2 ? range(-6, 6, 0.5) : qv }], sol, v, stars, win, f, tol: 0.1, f0: x => m0 * x + q0, m0, q0 };
      }
      return null;
    },
    eq: v => 'f⁻¹(x) = ' + linTxt(v.m, v.q),
    draw(pl, st) { pl.grid(1); pl.curve(x => x, pl.P.muted, [5, 4], 1.2); pl.curve(st.f0, pl.P.muted, [], 2.2); pl.text('f(x) = ' + linTxt(st.m0, st.q0), 10, 16, pl.P.muted, 'left', 12.5); fitDraw(pl, st, true); } };

  // Vektoren: s·a + t·b soll die Fahne treffen (Linearkombination)
  GAMES.vec2 = { name: 'Vektor-Golf', kind: 'fit', sub: 'Der Ball rollt zuerst s-mal den Vektor a und dann t-mal den Vektor b. Stelle s und t so ein, dass er beim Stern ankommt.',
    make(n) {
      for (let t = 0; t < 400; t++) {
        const a = [ri(1, 3), ri(-1, 2)], b = [ri(-2, 1), ri(1, 3)]; if (Math.abs(a[0] * b[1] - a[1] * b[0]) < 2) continue;
        const vals = n <= 2 ? range(-2, 3, 1) : range(-3, 3, 0.5), sol = { s: pick(vals), t: pick(vals) }, v = { s: 1, t: 1 };
        if (near(sol.s, 0) || near(sol.t, 0) || (near(sol.s, 1) && near(sol.t, 1))) continue;
        const T = [sol.s * a[0] + sol.t * b[0], sol.s * a[1] + sol.t * b[1]]; if (Math.abs(T[0]) > 7 || Math.abs(T[1]) > 5.2 || Math.hypot(T[0], T[1]) < 1.5) continue;
        return { n, pars: [{ k: 's', vals }, { k: 't', vals }], sol, v, win: [-8, 8, -6, 6], a, b, T, tol: 0.05 };
      }
      return null;
    },
    hits: (st, v) => [Math.hypot(v.s * st.a[0] + v.t * st.b[0] - st.T[0], v.s * st.a[1] + v.t * st.b[1] - st.T[1]) <= st.tol],
    eq: v => fmt(v.s) + ' · a + ' + (v.t < 0 ? '(' + fmt(v.t) + ')' : fmt(v.t)) + ' · b',
    draw(pl, st) {
      const P = pl.P, a = st.a, b = st.b, v = st.v, M = [v.s * a[0], v.s * a[1]], E = [M[0] + v.t * b[0], M[1] + v.t * b[1]], hit = GAMES.vec2.hits(st, v)[0];
      pl.grid(1);
      if (st.reveal) { const s = st.sol, m = [s.s * a[0], s.s * a[1]]; pl.seg(0, 0, m[0], m[1], P.gold, 1.6, [6, 5]); pl.seg(m[0], m[1], st.T[0], st.T[1], P.gold, 1.6, [6, 5]); }
      pl.arrow(0, 0, a[0], a[1], P.green, 2); pl.arrow(0, 0, b[0], b[1], P.orange, 2);
      pl.arrow(0, 0, M[0], M[1], P.blue, 2.8); pl.arrow(M[0], M[1], E[0], E[1], P.blue, 2.8);
      pl.star(st.T[0], st.T[1], hit); pl.dot(E[0], E[1], P.blue, 6);
      pl.lab('a ' + ptTxt(a[0], a[1]), a[0], a[1], P.green, 8, -12); pl.lab('b ' + ptTxt(b[0], b[1]), b[0], b[1], P.orange, -8, -12, 'right');
    } };

  // Regression: Gerade nach Augenmass, verglichen mit der Ausgleichsgeraden
  function lsq(pts) { const n = pts.length, sx = pts.reduce((a, p) => a + p[0], 0) / n, sy = pts.reduce((a, p) => a + p[1], 0) / n; let sxx = 0, sxy = 0; pts.forEach(p => { sxx += (p[0] - sx) * (p[0] - sx); sxy += (p[0] - sx) * (p[1] - sy); }); const m = sxy / sxx; return { m, q: sy - m * sx }; }
  const sse = (pts, m, q) => pts.reduce((a, p) => a + Math.pow(p[1] - m * p[0] - q, 2), 0);
  GAMES.reg = { name: 'Gerade nach Augenmass', kind: 'fit', manual: true, sub: 'Lege die Gerade mit m und q so durch die Punktwolke, dass sie möglichst gut passt. «Prüfen» zeigt die Ausgleichsgerade zum Vergleich.',
    make(n) {
      for (let t = 0; t < 300; t++) {
        const m0 = pick([-1.5, -1, -0.5, 0.5, 1, 1.5]), q0 = ri(1, 7), noise = n <= 2 ? 0.5 : n <= 5 ? 0.9 : 1.3, pts = [];
        shuffle(range(0.5, 9.5, 0.5)).slice(0, 8 + Math.min(4, n)).forEach(x => pts.push([x, Math.round((m0 * x + q0 + (RND() + RND() + RND() - 1.5) * 2 * noise) * 10) / 10]));
        if (pts.some(p => p[1] < 0.3 || p[1] > 9.7)) continue;
        const L = lsq(pts), v = { m: 0, q: 5 }, best = sse(pts, L.m, L.q); if (!(best > 1.2) || sse(pts, 0, 5) < 3 * best) continue;
        const sm = Math.round(L.m * 20) / 20, sq = Math.round(pts.reduce((a, p) => a + p[1] - sm * p[0], 0) / pts.length * 10) / 10;      // beste Gerade, die sich mit den Schiebern einstellen lässt
        if (Math.abs(sm) > 2 || sq < -2 || sq > 12 || sse(pts, sm, sq) > 1.12 * best) continue;
        return { n, pars: [{ k: 'm', vals: range(-2, 2, 0.05) }, { k: 'q', vals: range(-2, 12, 0.1) }], sol: { m: sm, q: sq }, v, win: [-0.6, 10.4, -0.6, 10.4], pts, L, best };
      }
      return null;
    },
    score: st => sse(st.pts, st.v.m, st.v.q) / st.best,          // 1 = so gut wie die Ausgleichsgerade
    hits: st => [GAMES.reg.score(st) <= 1.3],
    eq: v => 'y = ' + linTxt(v.m, v.q),
    draw(pl, st) {
      const P = pl.P; pl.grid(1);
      st.pts.forEach(p => { if (st.checked) pl.seg(p[0], p[1], p[0], st.v.m * p[0] + st.v.q, P.red, 1, [3, 3]); });
      if (st.checked || st.reveal) pl.curve(x => st.L.m * x + st.L.q, P.gold, [6, 5], 2);
      pl.curve(x => st.v.m * x + st.v.q, P.blue, [], 2.6); st.pts.forEach(p => pl.dot(p[0], p[1], P.violet, 4.5));
    } };

  function fitDraw(pl, st, noGrid) {
    if (!noGrid) pl.grid(1);
    if (st.reveal) pl.curve(x => st.f(x, st.sol), pl.P.gold, [6, 5], 2);
    pl.curve(x => st.f(x, st.v), pl.P.blue, [], 2.6);
    st.stars.forEach(s => { const hit = Math.abs(st.f(s.x, st.v) - s.y) <= st.tol; pl.star(s.x, s.y, hit); pl.lab(ptTxt(s.x, s.y), s.x, s.y, pl.P.txt); });
  }
  const fitHits = (spec, st) => (spec.hits ? spec.hits(st, st.v) : st.stars.map(s => Math.abs(st.f(s.x, st.v) - s.y) <= st.tol));

  // ───────────────────────── Antwort wählen ─────────────────────────
  // drei falsche Antworten zur richtigen (alle verschieden)
  function options(ok, cand) { const out = [ok]; shuffle(cand).forEach(c => { if (out.length < 4 && !out.includes(c)) out.push(c); }); const o = shuffle(out); return { opts: o, ok: o.indexOf(ok) }; }

  // Funktionen: Einführung – welche Vorschrift steckt in der Maschine?
  function ruleSet(n) {
    const R = [], c = () => pick([-3, -2, -1, 1, 2, 3, 4, 5]), m = () => pick([2, 3, 4]);
    const add = (t, f) => R.push({ t: 'y = ' + t, f });
    for (let i = 0; i < 3; i++) { const a = m(), b = c(); add(linTxt(1, b), x => x + b); add(linTxt(a, 0), x => a * x); add(linTxt(a, b), x => a * x + b); }
    if (n >= 3) { const b = c(), d = c(); add('x²', x => x * x); add('x²' + sgn(b), x => x * x + b); add(linTxt(-1, d), x => -x + d); add(linTxt(-2, d), x => -2 * x + d); }
    if (n >= 6) { const b = c(); add('2ˣ', x => Math.pow(2, x)); add('|x|' + sgn(b), x => Math.abs(x) + b); add('x · (x + 1)', x => x * (x + 1)); }
    return R;
  }
  GAMES.intro = { name: 'Funktionsmaschine', kind: 'choose', sub: 'Die Maschine macht aus jeder Zahl x eine Zahl y. Welche Vorschrift steckt dahinter?',
    make(n) {
      for (let t = 0; t < 300; t++) {
        const R = ruleSet(n), ok = pick(R), xs = shuffle(n >= 6 ? range(0, 4, 1) : range(-2, 4, 1)).slice(0, 3).sort((a, b) => a - b), pairs = xs.map(x => [x, ok.f(x)]);
        const wrong = R.filter(r => r.t !== ok.t && pairs.some(p => !near(r.f(p[0]), p[1]))), same = R.filter(r => r.t !== ok.t && pairs.every(p => near(r.f(p[0]), p[1])));
        if (same.length || new Set(wrong.map(r => r.t)).size < 3) continue;
        return Object.assign({ n, pairs }, options(ok.t, wrong.map(r => r.t)));
      }
      return null;
    },
    draw(pl, st) {
      const cx = pl.cx, P = pl.P, W = pl.W, H = pl.H, bw = Math.min(150, W * 0.3), bh = H * 0.62, bx = (W - bw) / 2, by = (H - bh) / 2;
      cx.fillStyle = P.fill; cx.strokeStyle = P.blue; cx.lineWidth = 2; cx.beginPath(); cx.rect(bx, by, bw, bh); cx.fill(); cx.stroke();
      pl.text('f', W / 2, H / 2, P.blue, 'center', 34, true);
      st.pairs.forEach((p, i) => { const y = by + bh * (i + 0.5) / 3;
        pl.text(fmt(p[0]), bx - 70, y, P.txt, 'center', 22, true); pl.text(fmt(p[1]), bx + bw + 70, y, P.green, 'center', 22, true);
        cx.strokeStyle = P.axis; cx.lineWidth = 2; [[bx - 46, bx - 8], [bx + bw + 8, bx + bw + 46]].forEach(s => { cx.beginPath(); cx.moveTo(s[0], y); cx.lineTo(s[1], y); cx.moveTo(s[1] - 7, y - 5); cx.lineTo(s[1], y); cx.lineTo(s[1] - 7, y + 5); cx.stroke(); }); });
      pl.text('x', bx - 70, by - 16, P.muted, 'center', 14); pl.text('y', bx + bw + 70, by - 16, P.muted, 'center', 14);
    } };

  // Folgen: Wie geht es weiter?
  GAMES.seq = { name: 'Wie geht es weiter?', kind: 'choose', sub: 'Welche Zahl setzt die Folge fort?',
    make(n) {
      for (let t = 0; t < 300; t++) {
        const kind = pick(n <= 2 ? ['ari', 'ari', 'geo'] : n <= 4 ? ['ari', 'geo', 'sq', 'inc'] : ['ari', 'geo', 'sq', 'inc', 'fib', 'alt']), T = [];
        if (kind === 'ari') { const a = ri(-6, 12), d = pick([-7, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 9]); for (let i = 0; i < 6; i++) T.push(a + i * d); }
        else if (kind === 'geo') { const a = pick([1, 2, 3, 5]), q = pick(n <= 4 ? [2, 3] : [2, 3, -2]); for (let i = 0; i < 6; i++) T.push(a * Math.pow(q, i)); }
        else if (kind === 'sq') { const c = ri(-2, 3); for (let i = 1; i <= 6; i++) T.push(i * i + c); }
        else if (kind === 'inc') { let a = ri(1, 6); const s = ri(1, 3); for (let i = 0; i < 6; i++) { T.push(a); a += s + i; } }
        else if (kind === 'fib') { let a = ri(1, 3), b = ri(1, 4); for (let i = 0; i < 6; i++) { T.push(a); const c = a + b; a = b; b = c; } }
        else { const a = ri(2, 9), d = ri(2, 5); for (let i = 0; i < 6; i++) T.push((i % 2 ? -1 : 1) * (a + i * d)); }
        const ok = T[5], l = T[4], p = T[3], cand = [ok + 1, ok - 1, ok + 2, ok - 2, l + (l - p), l + (l - p) + 1, 2 * l, l + p, -ok, ok + (l - p), ok + 10, ok - 10].filter(v => v !== ok && Math.abs(v) < 5000);
        if (new Set(cand).size < 3) continue;
        const o = options(ok, cand); return { n, T: T.slice(0, 5), opts: o.opts.map(v => fmt(v)), ok: o.ok };
      }
      return null;
    },
    draw(pl, st) {
      const P = pl.P, T = st.T, lo = Math.min.apply(null, T.concat([0])), hi = Math.max.apply(null, T.concat([0])), pad = (hi - lo || 1) * 0.25;
      const q = plot(pl.cx.canvas, [0, 7, lo - pad, hi + pad * 2.2]); q.grid(1, Math.pow(10, Math.ceil(Math.log10((hi - lo || 1) / 4))), true);
      T.forEach((v, i) => { q.dot(i + 1, v, P.blue, 6); q.lab(fmt(v), i + 1, v, P.txt, 0, -16, 'center'); });
      q.text(T.map(v => fmt(v)).join('   ') + '   ?', q.W / 2, 24, P.txt, 'center', Math.min(24, q.W / 18), true);
      q.text('?', q.X(6), q.H / 2, P.violet, 'center', 30, true);
    } };

  // Ähnlichkeit: Streckfaktor einer zentrischen Streckung
  GAMES.sim = { name: 'Streckfaktor', kind: 'choose', sub: 'Das blaue Dreieck wurde vom Punkt Z aus gestreckt; das violette Dreieck ist das Bild. Wie gross ist der Streckfaktor k?',
    make(n) {
      for (let t = 0; t < 400; t++) {
        const k = pick(n <= 2 ? [2, 3] : n <= 4 ? [2, 3, 0.5, 1.5] : [2, 3, 0.5, 1.5, -1, -2, -0.5]), Z = [ri(-4, 4), ri(-3, 3)], ev = v => 2 * Math.round(v / 2);
        const A = [ev(ri(-4, 4)), ev(ri(-4, 4))], B = [ev(ri(-4, 4)), ev(ri(-4, 4))], C = [ev(ri(-4, 4)), ev(ri(-4, 4))];
        const ar = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])); if (ar < 6 || ar > 40) continue;
        const tri = [A, B, C].map(p => [Z[0] + p[0], Z[1] + p[1]]), img = [A, B, C].map(p => [Z[0] + k * p[0], Z[1] + k * p[1]]), all = tri.concat(img);
        if (all.some(p => Math.abs(p[0]) > 7.5 || Math.abs(p[1]) > 5.5)) continue;
        const o = options(k, [1 / k, -k, 2, 3, 0.5, 1.5, -1, -2].filter(v => !near(v, k))); return { n, Z, tri, img, opts: o.opts.map(v => 'k = ' + fmt(v)), ok: o.ok };
      }
      return null;
    },
    draw(pl, st) {
      const q = plot(pl.cx.canvas, [-8, 8, -6, 6]), P = q.P; q.grid(1, 1, true);
      st.tri.forEach((p, i) => q.seg(st.Z[0], st.Z[1], st.img[i][0], st.img[i][1], P.muted, 1, [4, 4]));
      q.poly(st.img, 'rgba(139,92,246,.18)', P.violet, 2.2); q.poly(st.tri, P.fill, P.blue, 2.2);
      q.dot(st.Z[0], st.Z[1], P.orange, 5.5); q.lab('Z', st.Z[0], st.Z[1], P.orange, 9, -11);
    } };

  // 3D: Koordinaten eines Punktes ablesen (Schrägbild, Weg entlang der Achsen)
  GAMES['3d'] = { name: 'Punkt im Raum', kind: 'choose', sub: 'Der Weg führt vom Ursprung zuerst in x-Richtung (rot), dann in y-Richtung (grün), dann in z-Richtung (blau) zum Punkt P. Welche Koordinaten hat P?',
    make(n) {
      for (let t = 0; t < 300; t++) {
        const c = () => (n <= 2 ? ri(1, 4) : pick([-3, -2, -1, 1, 2, 3, 4])), p = [c(), c(), c()], s = v => '(' + v.map(w => fmt(w)).join(' | ') + ')';
        const cand = [[p[1], p[0], p[2]], [p[0], p[2], p[1]], [p[2], p[1], p[0]], [p[0], p[1], -p[2]], [-p[0], p[1], p[2]], [p[0], p[1] + 1, p[2]], [p[0] + 1, p[1], p[2]]].map(s).filter(v => v !== s(p));
        if (new Set(cand).size < 3) continue;
        return Object.assign({ n, p }, options(s(p), cand));
      }
      return null;
    },
    draw(pl, st) {
      const cx = pl.cx, P = pl.P, W = pl.W, H = pl.H, u = Math.min(W / 12, H / 9.5), ox = W * 0.5, oy = H * 0.56, pr = v => [ox + (v[1] - 0.5 * v[0]) * u, oy - (v[2] - 0.5 * v[0]) * u];
      const seg = (a, b, col, lw, dash) => { const p = pr(a), q = pr(b); cx.strokeStyle = col; cx.lineWidth = lw; cx.setLineDash(dash || []); cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke(); cx.setLineDash([]); };
      [[[-4.5, 0, 0], [5.5, 0, 0], 'x'], [[0, -4.5, 0], [0, 5.5, 0], 'y'], [[0, 0, -3.6], [0, 0, 5], 'z']].forEach(a => { seg(a[0], a[1], P.axis, 1.5); const e = pr(a[1]); pl.text(a[2], e[0] + (a[2] === 'x' ? -12 : 10), e[1] + (a[2] === 'z' ? -8 : 8), P.muted, 'center', 13, true); });
      for (let i = -4; i <= 5; i++) if (i) { [[i, 0, 0], [0, i, 0], [0, 0, i]].forEach((v, k) => { if (k === 2 && (i < -3 || i > 4)) return; const p = pr(v); cx.fillStyle = P.axis; cx.beginPath(); cx.arc(p[0], p[1], 2, 0, 7); cx.fill(); if (i === 1) pl.text('1', p[0] + (k === 2 ? -10 : k === 0 ? -9 : 0), p[1] + (k === 2 ? 0 : k === 0 ? -8 : 12), P.muted, 'center', 10.5); }); }
      const p = st.p, a = [p[0], 0, 0], b = [p[0], p[1], 0];
      seg([0, 0, 0], a, P.red, 3); seg(a, b, P.green, 3); seg(b, p, P.blue, 3);
      seg([0, p[1], 0], b, P.muted, 1, [3, 3]); seg(p, [0, p[1], p[2]], P.muted, 1, [3, 3]); seg([0, p[1], 0], [0, p[1], p[2]], P.muted, 1, [3, 3]); seg([0, 0, p[2]], [0, p[1], p[2]], P.muted, 1, [3, 3]);
      const e = pr(p); cx.beginPath(); cx.arc(e[0], e[1], 6, 0, 7); cx.fillStyle = P.violet; cx.fill(); pl.text('P', e[0] + 11, e[1] - 11, P.violet, 'left', 14, true);
    } };

  // Investitionsrechnung: welche Zahlungsreihe hat den höheren Kapitalwert?
  const npv = (I, R, i) => R.reduce((a, r, t) => a + r / Math.pow(1 + i / 100, t + 1), -I);
  GAMES.invest = { name: 'A oder B?', kind: 'choose', sub: st => 'Beide Investitionen kosten heute ' + st.I + ' Franken und bringen die gezeigten Rückflüsse. Welche hat beim Zinssatz ' + st.i + ' % den höheren Kapitalwert?',
    make(n) {
      for (let t = 0; t < 600; t++) {
        const I = 1000, i = pick(n <= 2 ? [5, 10] : [4, 6, 8, 10, 12, 15]), yrs = n <= 2 ? 3 : 4, r = () => 100 * ri(0, 8), A = [], B = [];
        for (let k = 0; k < yrs; k++) { A.push(r()); B.push(r()); }
        const a = npv(I, A, i), b = npv(I, B, i), sa = A.reduce((x, y) => x + y, 0), sb = B.reduce((x, y) => x + y, 0), gap = Math.abs(a - b);
        if (gap < (n <= 3 ? 60 : 20) || gap > (n <= 3 ? 400 : 150) || sa < 1000 || sb < 1000 || sa > 2200 || sb > 2200) continue;
        if (n >= 3 && (a > b) === (sa > sb) && t < 500) continue;             // ab Level 3: die grössere Summe ist nicht die bessere Wahl
        return { n, I, i, A, B, a, b, opts: ['A', 'B'], ok: a > b ? 0 : 1 };
      }
      return null;
    },
    after: st => ['Kapitalwert A:', { raw: fmt(st.a, 0) + ',' }, 'Kapitalwert B:', { raw: fmt(st.b, 0) + '.' }],          // Zahlen getrennt (können negativ sein)
    draw(pl, st) {
      const cx = pl.cx, P = pl.P, W = pl.W, H = pl.H, hw = W / 2, mx = 1000, base = H * 0.5, sc = H * 0.36 / mx;
      [['A', st.A, 0, P.blue], ['B', st.B, hw, P.violet]].forEach(g => {
        const n = g[1].length + 1, bw = Math.min(46, (hw - 40) / n * 0.7), step = (hw - 40) / n, x0 = g[2] + 26;
        cx.strokeStyle = P.axis; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(g[2] + 14, base); cx.lineTo(g[2] + hw - 14, base); cx.stroke();
        pl.text(g[0], g[2] + hw / 2, 22, g[3], 'center', 22, true);
        [-st.I].concat(g[1]).forEach((v, k) => { const x = x0 + step * k + (step - bw) / 2, h = v * sc; cx.fillStyle = v < 0 ? P.red : g[3]; cx.globalAlpha = 0.8; cx.fillRect(x, base - Math.max(h, 0), bw, Math.abs(h)); cx.globalAlpha = 1;
          pl.text(fmt(v), x + bw / 2, v < 0 ? base - h + 12 : base - h - 11, P.txt, 'center', 11.5); pl.text(String(k), x + bw / 2, v < 0 ? base - 10 : base + 11, P.muted, 'center', 10.5); });
      });
      pl.text('i = ' + st.i + ' %', W / 2, H - 16, P.txt, 'center', 14, true);
    } };

  // Stochastik: Anteil unter der Glockenkurve
  const BELL = [[-1, 1, '68 %'], [-2, 2, '95 %'], [0, 1, '34 %'], [-1, 9, '84 %'], [1, 9, '16 %'], [1, 2, '14 %'], [-9, 0, '50 %'], [-2, 0, '48 %'], [2, 9, '2,5 %'], [-3, 3, '99,7 %'], [-1, 2, '82 %'], [-9, -1, '16 %'], [-2, 1, '82 %']];
  GAMES.prob = { name: 'Glockenkurve', kind: 'choose', sub: 'Welcher Anteil einer normalverteilten Grösse liegt im gefärbten Bereich?',
    make(n) { const c = pick(n <= 2 ? BELL.slice(0, 5) : n <= 4 ? BELL.slice(0, 9) : BELL); return Object.assign({ n, a: c[0], b: c[1] }, options(c[2], BELL.map(q => q[2]).filter(v => v !== c[2]))); },
    draw(pl, st) {
      const q = plot(pl.cx.canvas, [-3.7, 3.7, -0.09, 0.47]), P = q.P, g = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), a = Math.max(st.a, -3.7), b = Math.min(st.b, 3.7), pts = [[a, 0]];
      for (let i = 0; i <= 120; i++) { const x = a + (b - a) * i / 120; pts.push([x, g(x)]); } pts.push([b, 0]);
      q.poly(pts, P.fill, null); q.seg(-3.7, 0, 3.7, 0, P.axis, 1.4); q.curve(g, P.blue, [], 2.6);
      [-3, -2, -1, 0, 1, 2, 3].forEach(k => { q.seg(k, 0, k, -0.012, P.axis, 1.4); q.text(k === 0 ? 'μ' : 'μ' + (k < 0 ? ' ' + MINUS + ' ' : ' + ') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + 'σ', q.X(k), q.Y(-0.045), P.muted, 'center', q.W < 420 ? 9.5 : 11.5); });
      [st.a, st.b].forEach(x => { if (Math.abs(x) < 5) q.seg(x, 0, x, g(x), P.blue, 1.6); });
    } };

  // ───────────────────────── Schätzen ─────────────────────────
  // Startwert des Schiebers: irgendwo, aber deutlich neben dem richtigen Wert
  function estStart(st) { for (let t = 0; t < 60; t++) { const v = st.min + Math.round(RND() * (st.max - st.min) / st.step) * st.step; if (Math.abs(v - st.truth) > 3 * st.abs) { st.val = Math.round(v * 1000) / 1000; return st; } } st.val = st.truth - st.min > st.max - st.truth ? st.min : st.max; return st; }
  const simpson = (f, a, b) => { const N = 200, h = (b - a) / N; let s = f(a) + f(b); for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
  GAMES.int = { name: 'Flächen schätzen', kind: 'est', sub: 'Wie gross ist die gefärbte Fläche unter der Kurve? Ein Häuschen ist eine Flächeneinheit.',
    make(n) {
      for (let t = 0; t < 300; t++) {
        const kind = pick(n <= 2 ? ['lin', 'par'] : ['lin', 'par', 'sqrt', 'sin', 'par2']); let f;
        if (kind === 'lin') { const m = pick([-0.5, 0.25, 0.5, 1]), q = ri(1, 4); f = x => m * x + q; }
        else if (kind === 'par') { const p = ri(3, 5), h = ri(3, 6), k = pick([0.25, 0.5]); f = x => h - k * (x - p) * (x - p); }
        else if (kind === 'par2') { const k = pick([0.1, 0.15, 0.2]), c = ri(0, 2); f = x => k * x * x + c; }
        else if (kind === 'sqrt') { const k = pick([1, 1.5, 2]); f = x => (x < 0 ? NaN : k * Math.sqrt(x)); }
        else { const h = ri(2, 4), w = pick([4, 6, 8]), c = ri(1, 2); f = x => c + h * Math.pow(Math.sin(Math.PI * x / w), 2); }
        const a = ri(0, 3), b = a + ri(n <= 2 ? 3 : 2, 5); let ok = b <= 8.5;
        for (let x = a; x <= b + 1e-9 && ok; x += 0.25) { const y = f(x); if (!(y >= 0.3 && y <= 6.6)) ok = false; }
        if (!ok) continue;
        const truth = simpson(f, a, b); if (truth < 3) continue;
        return estStart({ n, f, a, b, truth, min: 0, max: 40, step: 0.5, val: 0, abs: Math.max(0.6, truth * (n <= 3 ? 0.1 : 0.06)), dec: 1 });
      }
      return null;
    },
    draw(pl, st) {
      const q = plot(pl.cx.canvas, [-1, 9.5, -1, 7.2]), P = q.P, pts = [[st.a, 0]]; for (let i = 0; i <= 80; i++) { const x = st.a + (st.b - st.a) * i / 80; pts.push([x, st.f(x)]); } pts.push([st.b, 0]);
      q.grid(1); q.poly(pts, P.fill, null); q.curve(st.f, P.blue, [], 2.6, Math.max(-1, st.a - 1.5), Math.min(9.5, st.b + 1.5)); q.seg(st.a, 0, st.a, st.f(st.a), P.blue, 1.6); q.seg(st.b, 0, st.b, st.f(st.b), P.blue, 1.6);
    } };

  GAMES.grow = { name: 'Verdopplungszeit', kind: 'est',
    sub: st => (st.down ? 'Ein Bestand nimmt jedes Jahr um ' + st.p + ' % ab. Nach wie vielen Jahren ist nur noch die Hälfte da?' : 'Ein Bestand wächst jedes Jahr um ' + st.p + ' %. Nach wie vielen Jahren hat er sich verdoppelt?'),
    make(n) {
      const down = n >= 4 && RND() < 0.4, p = pick(n <= 2 ? [2, 5, 10, 20] : down ? [2, 3, 5, 8, 10, 15, 20, 30] : [1, 2, 3, 4, 5, 7, 10, 14, 20, 25, 35, 50]);
      const truth = Math.log(down ? 0.5 : 2) / Math.log(1 + (down ? -p : p) / 100);
      return estStart({ n, p, down, truth, min: 1, max: 80, step: 0.5, val: 40, abs: Math.max(0.6, truth * (n <= 3 ? 0.15 : 0.1)), dec: 1 });
    },
    draw(pl, st) {
      const q = plot(pl.cx.canvas, [-6, 84, st.down ? -0.12 : -0.3, st.down ? 1.15 : 2.6]), P = q.P, b = 1 + (st.down ? -st.p : st.p) / 100, goal = st.down ? 0.5 : 2;
      q.grid(10, st.down ? 0.25 : 0.5); q.seg(0, goal, 84, goal, P.gold, 1.6, [6, 5]); q.text(st.down ? '½' : '× 2', q.X(84) - 8, q.Y(goal) - 11, P.gold, 'right', 13, true);
      if (st.checked) { q.curve(x => Math.pow(b, x), P.blue, [], 2.6, 0, 84); q.seg(st.truth, 0, st.truth, goal, P.green, 2); q.dot(st.truth, goal, P.green, 5.5); }
      q.seg(st.val, 0, st.val, goal, P.violet, 2.2, st.checked ? [4, 4] : []); q.dot(st.val, 0, P.violet, 6);
    } };

  GAMES.fin = { name: 'Zinseszins schätzen', kind: 'est', sub: st => 'Du legst ' + st.K + ' Franken zu ' + st.p + ' % Zins pro Jahr an und lässt die Zinsen stehen. Wie viele Franken sind es nach ' + st.yrs + ' Jahren?',
    make(n) {
      const K = pick([1000, 2000, 5000]), p = pick(n <= 2 ? [2, 5, 10] : [1, 2, 3, 4, 5, 6, 8, 10]), yrs = pick(n <= 2 ? [5, 10] : [5, 10, 15, 20, 30, 40]), truth = K * Math.pow(1 + p / 100, yrs);
      const max = K * Math.max(3, Math.ceil(truth / K * pick([1.4, 1.8, 2.3])));
      return estStart({ n, K, p, yrs, truth, min: K, max, step: K / 100, val: K, abs: truth * (n <= 3 ? 0.1 : 0.06), dec: 0 });
    },
    draw(pl, st) {
      const q = plot(pl.cx.canvas, [-st.yrs * 0.12, st.yrs * 1.08, -st.max * 0.06, st.max * 1.05]), P = q.P, b = 1 + st.p / 100, bw = 0.62;
      q.grid(st.yrs <= 10 ? 1 : 5, st.max / 5);
      for (let t = 0; t <= st.yrs; t++) { const v = st.checked ? st.K * Math.pow(b, t) : (t === 0 ? st.K : 0); if (v) q.poly([[t - bw / 2, 0], [t + bw / 2, 0], [t + bw / 2, v], [t - bw / 2, v]], t === 0 ? P.muted : P.fill, st.checked ? P.blue : null, 1); }
      q.seg(-st.yrs * 0.05, st.val, st.yrs * 1.05, st.val, P.violet, 2.2, [6, 4]); q.dot(st.yrs, st.val, P.violet, 6);
      if (st.checked) q.dot(st.yrs, st.truth, P.green, 6);
    } };

  GAMES.stat = { name: 'Mittelwert schätzen', kind: 'est', sub: 'Schiebe die Marke an die Stelle, an der du das arithmetische Mittel der Punkte vermutest.',
    make(n) {
      const N = 10 + Math.min(10, 2 * n), kind = pick(n <= 2 ? ['sym'] : n <= 4 ? ['sym', 'skew'] : ['sym', 'skew', 'two', 'out']), D = [], g = () => RND() + RND() + RND() - 1.5, c = ri(6, 14);
      for (let i = 0; i < N; i++) {
        let v = kind === 'sym' ? c + g() * 4 : kind === 'skew' ? 3 + Math.pow(RND(), 2.2) * 15 : kind === 'two' ? (RND() < 0.6 ? 4 + g() * 2 : 15 + g() * 2) : (i < 2 ? 18 + RND() * 2 : 5 + g() * 3);
        D.push(Math.max(0, Math.min(20, Math.round(v))));
      }
      const truth = D.reduce((a, b) => a + b, 0) / N;
      return estStart({ n, D, truth, min: 0, max: 20, step: 0.1, val: 10, abs: n <= 3 ? 0.6 : 0.4, dec: 1 });
    },
    draw(pl, st) {
      const cnt = {}; let top = 1; st.D.forEach(v => { cnt[v] = (cnt[v] || 0) + 1; top = Math.max(top, cnt[v]); });
      const q = plot(pl.cx.canvas, [-1.2, 21.2, -2.2, Math.max(7, top + 2)]), P = q.P, seen = {};
      q.seg(-0.6, 0, 20.6, 0, P.axis, 1.6); for (let k = 0; k <= 20; k++) { q.seg(k, 0, k, -0.22, P.axis, 1.2); if (k % (q.W < 420 ? 5 : 2) === 0) q.text(String(k), q.X(k), q.Y(-0.85), P.muted, 'center', 11); }
      st.D.forEach(v => { seen[v] = (seen[v] || 0) + 1; q.dot(v, seen[v] - 0.45, P.blue, Math.min(7, (q.X(1) - q.X(0)) * 0.42)); });
      const tri = (x, col) => { const px = q.X(x), py = q.Y(-1.25); q.cx.fillStyle = col; q.cx.beginPath(); q.cx.moveTo(px, py - 9); q.cx.lineTo(px - 8, py + 7); q.cx.lineTo(px + 8, py + 7); q.cx.closePath(); q.cx.fill(); q.seg(x, -0.3, x, top + 0.9, col, 1.6, [5, 4]); };
      tri(st.val, P.violet); if (st.checked) tri(st.truth, P.green);
    } };

  // ───────────────────────── Punkte anklicken ─────────────────────────
  // Differentialrechnung: alle Hoch- und Tiefpunkte
  GAMES.diff = { name: 'Extrema-Jagd', kind: 'click', sub: 'Klicke auf alle Hoch- und Tiefpunkte des Graphen.',
    make(n) {
      for (let t = 0; t < 300; t++) {
        const k = n <= 2 ? 2 : n <= 5 ? 3 : 4, r = shuffle(range(-4.5, 4.5, 0.5)).slice(0, k).sort((a, b) => a - b);
        if (r.some((v, i) => i && v - r[i - 1] < 1.5)) continue;
        const d = x => r.reduce((a, v) => a * (x - v), 1), F0 = x => { const N = 60, h = x / N; let s = d(0) + d(x); for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * d(i * h); return s * h / 3; };
        const ys = r.map(F0), lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys); if (hi - lo < 1e-6) continue;
        const sc = (pick([-1, 1]) * 6.4) / (hi - lo), sh = -(hi + lo) / 2 * sc, f = x => F0(x) * sc + sh;
        if (r.some((v, i) => i && Math.abs(f(v) - f(r[i - 1])) < 0.9)) continue;
        return { n, f, win: [-6, 6, -4.5, 4.5], targets: r.map(x => ({ x, y: f(x) })), miss: [] };
      }
      return null;
    },
    draw(pl, st) { pl.grid(1); pl.curve(st.f, pl.P.blue, [], 2.6); clickMarks(pl, st); } };

  // Geometrie: Spiegelbild eines Punktes an einer Geraden
  GAMES.geo = { name: 'Spiegelbild', kind: 'click', sub: 'Klicke auf den Gitterpunkt, an dem das Spiegelbild von P an der orangen Geraden liegt.',
    make(n) {
      for (let t = 0; t < 300; t++) {
        const kind = pick(n <= 2 ? ['x', 'y'] : n <= 4 ? ['x', 'y', 'd', 'v'] : ['d', 'e', 'v', 'h']), c = pick([-2, -1, 1, 2]), P = [ri(-5, 5), ri(-4, 4)];
        const img = kind === 'x' ? [P[0], -P[1]] : kind === 'y' ? [-P[0], P[1]] : kind === 'd' ? [P[1], P[0]] : kind === 'e' ? [-P[1], -P[0]] : kind === 'v' ? [2 * c - P[0], P[1]] : [P[0], 2 * c - P[1]];
        if (Math.abs(img[0]) > 5 || Math.abs(img[1]) > 4 || Math.hypot(img[0] - P[0], img[1] - P[1]) < 2) continue;
        const L = kind === 'x' ? [-6, 0, 6, 0] : kind === 'y' ? [0, -4.5, 0, 4.5] : kind === 'd' ? [-4.5, -4.5, 4.5, 4.5] : kind === 'e' ? [-4.5, 4.5, 4.5, -4.5] : kind === 'v' ? [c, -4.5, c, 4.5] : [-6, c, 6, c];
        return { n, P, L, win: [-6, 6, -4.5, 4.5], targets: [{ x: img[0], y: img[1] }], miss: [], snap: true, single: true };
      }
      return null;
    },
    draw(pl, st) {
      const P = pl.P, T = st.targets[0]; pl.grid(1); pl.seg(st.L[0], st.L[1], st.L[2], st.L[3], P.orange, 2.6);
      if (T.found || st.reveal) { pl.seg(st.P[0], st.P[1], T.x, T.y, P.muted, 1.2, [4, 4]); if (!T.found) pl.dot(T.x, T.y, P.gold, 5); }
      pl.dot(st.P[0], st.P[1], P.blue, 6); pl.lab('P', st.P[0], st.P[1], P.blue, 9, -11); clickMarks(pl, st);
      if (T.found) pl.lab("P'", T.x, T.y, P.gold, 9, -11);
    } };

  // Lineare Optimierung: optimale Ecke des Planungsvielecks
  GAMES.lo = { name: 'Bester Eckpunkt', kind: 'click', sub: 'Das blaue Vieleck zeigt alle erlaubten Punkte. Klicke auf den Eckpunkt, an dem z am grössten ist.',
    make(n) {
      for (let t = 0; t < 300; t++) {
        const A = ri(4, 8), B = ri(3, 6), S = ri(Math.max(A, B) + 1, A + B - 1), C = [[0, 0], [A, 0], [A, S - A], [S - B, B], [0, B]];
        const c1 = ri(1, n <= 2 ? 3 : 6), c2 = ri(1, n <= 2 ? 3 : 6), z = p => c1 * p[0] + c2 * p[1], Z = C.map(z), mx = Math.max.apply(null, Z);
        if (Z.filter(v => v === mx).length !== 1 || c1 === c2) continue;
        const k = Z.indexOf(mx); if (n >= 3 && k !== 2 && k !== 3 && t < 200) continue;
        return { n, C, c1, c2, win: [-1, 9.5, -1, 7.2], targets: [{ x: C[k][0], y: C[k][1] }], miss: [], single: true, corners: true };
      }
      return null;
    },
    wrong(st, x, y) { const c = st.C.find(p => near(p[0], x, 1e-6) && near(p[1], y, 1e-6)); return c ? 'An dieser Ecke ist z = ' + fmt(st.c1 * c[0] + st.c2 * c[1]) + '. Es geht noch mehr.' : 'Klicke auf einen Eckpunkt.'; },
    draw(pl, st) {
      const q = plot(pl.cx.canvas, st.win), P = q.P, T = st.targets[0]; q.grid(1); q.poly(st.C, P.fill, P.blue, 2.2);
      if (st.reveal || T.found) { const zz = st.reveal && !T.found ? 0 : st.c1 * T.x + st.c2 * T.y; q.curve(x => (zz - st.c1 * x) / st.c2, P.gold, [6, 5], 2); }
      st.C.forEach(p => q.dot(p[0], p[1], P.blue, 5)); clickMarks(q, st);
      q.text('z = ' + linTxt(st.c1, 0) + ' + ' + linTxt(st.c2, 0, 'y') + '  →  max', q.W - 12, 18, P.txt, 'right', 14, true);
    } };

  function clickMarks(pl, st) {
    (st.miss || []).forEach(m => { const x = pl.X(m[0]), y = pl.Y(m[1]), cx = pl.cx; cx.strokeStyle = pl.P.red; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x - 5, y - 5); cx.lineTo(x + 5, y + 5); cx.moveTo(x + 5, y - 5); cx.lineTo(x - 5, y + 5); cx.stroke(); });
    st.targets.forEach(t => { if (t.found) pl.dot(t.x, t.y, pl.P.gold, 7); });
  }

  // ───────────────────────── Spiele mit eigener Bedienung ─────────────────────────
  // Komplexe Zahlen: mit Drehstreckungen zum Ziel
  const CXM = [['· i', z => [-z[1], z[0]]], ['· 2', z => [2 * z[0], 2 * z[1]]], ['· ½', z => [z[0] / 2, z[1] / 2]], ['· (−1)', z => [-z[0], -z[1]]], ['· (1 + i)', z => [z[0] - z[1], z[0] + z[1]]], ['konjugieren', z => [z[0], -z[1]]]];
  const cxOk = z => Math.abs(z[0]) <= 6 && Math.abs(z[1]) <= 4.5 && near(z[0] * 2, Math.round(z[0] * 2)) && near(z[1] * 2, Math.round(z[1] * 2)) && (z[0] || z[1]);
  const cxKey = z => (z[0] + 0) + ',' + (z[1] + 0);
  function cxPath(from, to, nm) {                       // kürzeste Zugfolge (Breitensuche)
    const seen = {}, Q = [[from, []]]; seen[cxKey(from)] = 1;
    while (Q.length) { const c = Q.shift(); if (near(c[0][0], to[0]) && near(c[0][1], to[1])) return c[1]; if (c[1].length >= 7) continue;
      for (let i = 0; i < nm; i++) { const z = CXM[i][1](c[0]), k = cxKey(z); if (!cxOk(z) || seen[k]) continue; seen[k] = 1; Q.push([z, c[1].concat(i)]); } }
    return null;
  }
  const cxTxt = z => { const re = z[0], im = z[1]; if (!im) return fmt(re); const ia = Math.abs(im), it = (near(ia, 1) ? '' : fmt(ia)) + 'i'; if (!re) return (im < 0 ? MINUS : '') + it; return fmt(re) + (im < 0 ? ' ' + MINUS + ' ' : ' + ') + it; };
  GAMES.cx = { name: 'Zeiger-Golf', kind: 'custom', sub: 'Bringe die Zahl z mit möglichst wenigen Zügen auf den Stern. Multiplizieren mit i dreht den Zeiger um 90°, mit 2 oder ½ streckt oder staucht es ihn.',
    make(n) {
      for (let t = 0; t < 400; t++) {
        const nm = n <= 2 ? 4 : n <= 4 ? 5 : 6, z0 = pick([[1, 0], [2, 0], [1, 1], [0, 1]]); let z = z0, ok = true;
        for (let k = 0; k < 2 + Math.min(4, n) && ok; k++) { const w = CXM[ri(0, nm - 1)][1](z); if (cxOk(w)) z = w; }
        const path = cxPath(z0, z, nm); if (!path || path.length < (n <= 2 ? 2 : 3) || path.length > 5) continue;
        return { n, nm, z0, z, T: z, par: path.length, cur: z0, trail: [z0], moves: 0, win: [-7, 7, -5.25, 5.25] };
      }
      return null;
    },
    done: st => near(st.cur[0], st.T[0]) && near(st.cur[1], st.T[1]),
    after: st => ['Züge: ' + st.moves + '.', 'Kürzester Weg: ' + st.par + '.'],
    tip(st) { const p = cxPath(st.cur, st.T, st.nm); return p && p.length ? ['Tipp: Der nächste Zug ist', p[0] < 5 ? { raw: '«' + CXM[p[0]][0] + '»' } : '«konjugieren»'] : ''; },
    solve(st, api) { (cxPath(st.cur, st.T, st.nm) || []).forEach(i => GAMES.cx.move(st, i)); api.update(); },
    move(st, i) { const w = CXM[i][1](st.cur); if (!cxOk(w)) return false; st.cur = w; st.trail.push(w); st.moves++; return true; },
    ui(ctl, st, api) {
      const row = api.el('div', 'egg-row');
      for (let i = 0; i < st.nm; i++) { const b = api.el('button', '', CXM[i][0]); b.type = 'button'; if (i < 5) b.setAttribute('translate', 'no'); b.onclick = () => { if (st.solved) return; if (!GAMES.cx.move(st, i)) api.msg('Dieser Zug führt aus dem Bild.'); else api.msg('Züge: ' + st.moves + '.'); api.update(); }; row.appendChild(b); }
      const r = api.el('button', '', 'Zurück zum Start'); r.type = 'button'; r.onclick = () => { if (st.solved) return; st.cur = st.z0; st.trail = [st.z0]; st.moves = 0; api.msg(''); api.update(); }; row.appendChild(r);
      ctl.appendChild(row);
    },
    eq: st => 'z = ' + cxTxt(st.cur),
    draw(pl, st) {
      const P = pl.P; pl.grid(1); pl.text('Re', pl.W - 8, pl.Y(0) - 12, P.muted, 'right', 12); pl.text('Im', pl.X(0) + 8, 12, P.muted, 'left', 12);
      for (let i = 1; i < st.trail.length; i++) pl.seg(st.trail[i - 1][0], st.trail[i - 1][1], st.trail[i][0], st.trail[i][1], P.muted, 1.2, [4, 4]);
      pl.star(st.T[0], st.T[1], GAMES.cx.done(st)); pl.arrow(0, 0, st.cur[0], st.cur[1], P.blue, 2.8); pl.dot(st.cur[0], st.cur[1], P.blue, 6); pl.lab('z', st.cur[0], st.cur[1], P.blue, 10, -12);
    } };

  // Mengen: die Felder des Venn-Diagramms färben, die zum Ausdruck gehören
  const VENN = [
    [2, 'A ∩ B', (a, b) => a && b], [2, 'A ∪ B', (a, b) => a || b], [2, 'A \\ B', (a, b) => a && !b], [2, 'B \\ A', (a, b) => !a && b], [2, 'G \\ (A ∪ B)', (a, b) => !a && !b], [2, '(A \\ B) ∪ (B \\ A)', (a, b) => a !== b], [2, 'G \\ (A ∩ B)', (a, b) => !(a && b)],
    [3, 'A ∩ B ∩ C', (a, b, c) => a && b && c], [3, '(A ∪ B) \\ C', (a, b, c) => (a || b) && !c], [3, '(A ∩ B) ∪ C', (a, b, c) => (a && b) || c], [3, 'A \\ (B ∪ C)', (a, b, c) => a && !b && !c],
    [3, '(A ∩ B) \\ C', (a, b, c) => a && b && !c], [3, 'A ∩ (B ∪ C)', (a, b, c) => a && (b || c)], [3, '(A \\ B) ∪ (C \\ B)', (a, b, c) => (a || c) && !b], [3, 'G \\ (A ∪ B ∪ C)', (a, b, c) => !a && !b && !c], [3, '(A ∪ B) ∩ C', (a, b, c) => (a || b) && c]];
  const vennC = (k, W, H) => (k === 2 ? [[0.39, 0.52], [0.61, 0.52]] : [[0.4, 0.4], [0.6, 0.4], [0.5, 0.64]]).map((c, i) => ({ x: c[0] * W, y: c[1] * H, r: k === 2 ? Math.min(W * 0.23, H * 0.36) : Math.min(W * 0.2, H * 0.27), name: 'ABC'[i] }));
  GAMES.set = { name: 'Venn-Felder', kind: 'custom', check: true, sub: 'Klicke alle Felder an, die zur angegebenen Menge gehören. G ist die Grundmenge (das ganze Rechteck).',
    make(n) { const pool = VENN.filter((v, i) => (n <= 2 ? v[0] === 2 && i < 4 : n <= 4 ? v[0] === 2 || i < 11 : v[0] === 3)), e = pick(pool), k = e[0], want = []; for (let m = 0; m < (1 << k); m++) want.push(!!e[2](!!(m & 1), !!(m & 2), !!(m & 4))); return { n, k, expr: e[1], want, sel: want.map(() => false) }; },
    bad: st => st.want.filter((w, m) => w !== st.sel[m]).length,
    done: st => GAMES.set.bad(st) === 0,
    fail: st => 'Noch nicht: ' + GAMES.set.bad(st) + ' Felder stimmen nicht.',
    tip(st, api) { const m = st.want.findIndex((w, i) => w !== st.sel[i]); if (m < 0) return ''; st.sel[m] = st.want[m]; api.update(); return 'Tipp: Ein Feld ist jetzt richtig gesetzt.'; },
    solve(st, api) { st.sel = st.want.slice(); api.update(); },
    click(st, px, py, W, H) { let m = 0; vennC(st.k, W, H).forEach((c, i) => { if (Math.hypot(px - c.x, py - c.y) < c.r) m |= 1 << i; }); if (px < 8 || py < 8 || px > W - 8 || py > H - 8) return; st.sel[m] = !st.sel[m]; },
    eq: st => st.expr,
    draw(pl, st) {
      const cx = pl.cx, P = pl.P, W = pl.W, H = pl.H, C = vennC(st.k, W, H);
      const tmp = st._tmp || (st._tmp = document.createElement('canvas')); tmp.width = cx.canvas.width; tmp.height = cx.canvas.height; const t = tmp.getContext('2d'), s = cx.canvas.width / W;
      st.sel.forEach((on, m) => { if (!on) return;
        t.setTransform(s, 0, 0, s, 0, 0); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, W, H); t.fillStyle = P.dk ? 'rgba(96,165,250,.55)' : 'rgba(37,99,235,.38)'; t.fillRect(8, 8, W - 16, H - 16);
        C.forEach((c, i) => { t.globalCompositeOperation = (m >> i) & 1 ? 'destination-in' : 'destination-out'; t.beginPath(); t.arc(c.x, c.y, c.r, 0, 7); t.fill(); });
        cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(tmp, 0, 0); cx.restore(); });
      cx.strokeStyle = P.axis; cx.lineWidth = 1.6; cx.strokeRect(8, 8, W - 16, H - 16); pl.text('G', 22, 24, P.muted, 'left', 15, true);
      C.forEach((c, i) => { cx.strokeStyle = [P.blue, P.orange, P.green][i]; cx.lineWidth = 2.4; cx.beginPath(); cx.arc(c.x, c.y, c.r, 0, 7); cx.stroke();
        const a = st.k === 2 ? (i ? -0.6 : Math.PI + 0.6) : [Math.PI + 0.7, -0.7, Math.PI / 2][i]; pl.text(c.name, c.x + (c.r + 14) * Math.cos(a), c.y + (c.r + 14) * Math.sin(a) * (st.k === 3 && i === 2 ? 1 : -1), [P.blue, P.orange, P.green][i], 'center', 16, true); });
    } };

  // Aussagenlogik: Wahrheitstafel ausfüllen (1 = wahr, 0 = falsch)
  const imp = (a, b) => !a || b;
  const LOGIC = [[2, 'A ∧ B', (a, b) => a && b], [2, 'A ∨ B', (a, b) => a || b], [2, '¬A ∨ B', (a, b) => !a || b], [2, '¬(A ∧ B)', (a, b) => !(a && b)], [2, '¬A ∧ ¬B', (a, b) => !a && !b], [2, 'A → B', imp], [2, 'A ↔ B', (a, b) => a === b], [2, '(A ∨ B) ∧ ¬(A ∧ B)', (a, b) => a !== b], [2, '¬B → ¬A', (a, b) => imp(!b, !a)],
    [3, '(A ∧ B) ∨ C', (a, b, c) => (a && b) || c], [3, 'A ∧ (B ∨ C)', (a, b, c) => a && (b || c)], [3, '(A → B) ∧ C', (a, b, c) => imp(a, b) && c], [3, '¬A ∨ (B ∧ C)', (a, b, c) => !a || (b && c)], [3, '(A ∨ B) → C', (a, b, c) => imp(a || b, c)]];
  GAMES.logic = { name: 'Wahrheitstafel', kind: 'custom', check: true, noCanvas: true, sub: 'Fülle die letzte Spalte aus: Klicke in jeder Zeile, bis dort 1 (wahr) oder 0 (falsch) steht.',
    make(n) { const pool = LOGIC.filter((v, i) => (n <= 2 ? i < 5 : n <= 4 ? v[0] === 2 : true)), e = pick(n >= 6 ? LOGIC.filter(v => v[0] === 3) : pool), k = e[0], rows = [];
      for (let m = (1 << k) - 1; m >= 0; m--) { const v = [0, 1, 2].slice(0, k).map(i => !!((m >> (k - 1 - i)) & 1)); rows.push({ v, want: !!e[2](v[0], v[1], v[2]), val: null }); } return { n, k, expr: e[1], rows }; },
    bad: st => st.rows.filter(r => r.val !== r.want).length,
    done: st => GAMES.logic.bad(st) === 0,
    fail: st => 'Noch nicht: ' + GAMES.logic.bad(st) + ' Zeilen stimmen nicht.',
    tip(st, api) { const r = st.rows.find(q => q.val !== q.want); if (!r) return ''; r.val = r.want; r.lock = true; api.rebuild(); return 'Tipp: Eine Zeile ist jetzt ausgefüllt.'; },
    solve(st, api) { st.rows.forEach(r => { r.val = r.want; }); api.rebuild(); },
    ui(ctl, st, api) {
      const tb = api.el('table', 'egg-tt'); tb.setAttribute('translate', 'no'); const hd = api.el('tr'); 'ABC'.slice(0, st.k).split('').concat([st.expr]).forEach(h => hd.appendChild(api.el('th', '', h))); tb.appendChild(hd);
      st.rows.forEach(r => { const tr = api.el('tr'); r.v.forEach(x => tr.appendChild(api.el('td', '', x ? '1' : '0')));
        const td = api.el('td'), b = api.el('button', r.val === null ? 'q' : '', r.val === null ? '?' : r.val ? '1' : '0'); b.type = 'button'; b.disabled = !!r.lock;
        b.onclick = () => { if (st.solved) return; r.val = r.val === null ? true : !r.val; b.textContent = r.val ? '1' : '0'; b.className = ''; }; td.appendChild(b); tr.appendChild(td); tb.appendChild(tr); });
      ctl.appendChild(tb);
    },
    eq: st => st.expr };

  // Algebra: gleichwertige Terme paaren
  const TERMS = [['(a + b)²', 'a² + 2ab + b²', (a, b) => (a + b) * (a + b)], ['(a − b)²', 'a² − 2ab + b²', (a, b) => (a - b) * (a - b)], ['(a + b)(a − b)', 'a² − b²', (a, b) => a * a - b * b], ['2(x + 3)', '2x + 6', (a, b, x) => 2 * x + 6],
    ['x + x + x', '3x', (a, b, x) => 3 * x], ['x · x', 'x²', (a, b, x) => x * x], ['(x + 1)(x + 2)', 'x² + 3x + 2', (a, b, x) => x * x + 3 * x + 2], ['x(x − 4)', 'x² − 4x', (a, b, x) => x * x - 4 * x], ['(2x)²', '4x²', (a, b, x) => 4 * x * x],
    ['x² · x³', 'x⁵', (a, b, x) => Math.pow(x, 5)], ['(x³)²', 'x⁶', (a, b, x) => Math.pow(x, 6)], ['(x + 3)²', 'x² + 6x + 9', (a, b, x) => (x + 3) * (x + 3)], ['(x − 1)(x + 1)', 'x² − 1', (a, b, x) => x * x - 1], ['2x · 3x', '6x²', (a, b, x) => 6 * x * x],
    ['x² + x²', '2x²', (a, b, x) => 2 * x * x], ['−(x − 5)', '5 − x', (a, b, x) => 5 - x], ['(x + 2)² − 4', 'x² + 4x', (a, b, x) => x * x + 4 * x], ['a(b + 1) − a', 'ab', (a, b) => a * b], ['(a + b)² − (a − b)²', '4ab', (a, b) => 4 * a * b], ['x³ : x', 'x²  (x ≠ 0)', (a, b, x) => x * x + 1e-7]];
  GAMES.alg = { name: 'Term-Paare', kind: 'custom', noCanvas: true, sub: 'Je zwei Karten zeigen denselben Term in anderer Schreibweise. Klicke die Paare an.',
    make(n) {
      for (let t = 0; t < 200; t++) {
        const k = n <= 2 ? 3 : n <= 5 ? 4 : 5, P = shuffle(n <= 2 ? TERMS.slice(0, 12) : TERMS).slice(0, k), val = p => [p[2](1.3, 0.7, 1.9), p[2](-0.6, 2.1, 0.8)];
        if (P.some((p, i) => P.some((q, j) => j > i && near(val(p)[0], val(q)[0], 1e-6) && near(val(p)[1], val(q)[1], 1e-6)))) continue;
        const cards = []; P.forEach((p, i) => { cards.push({ t: p[0], id: i }); cards.push({ t: p[1], id: i }); });
        return { n, cards: shuffle(cards), pick: -1, moves: 0 };
      }
      return null;
    },
    done: st => st.cards.every(c => c.ok),
    after: st => 'Züge: ' + st.moves + '.',
    tip(st, api) { const c = st.cards.find(q => !q.ok); if (!c) return ''; st.cards.forEach(q => { if (q.id === c.id) q.ok = true; }); st.pick = -1; api.rebuild(); return 'Tipp: Ein Paar ist aufgedeckt.'; },
    solve(st, api) { st.cards.forEach(c => { c.ok = true; }); api.rebuild(); },
    ui(ctl, st, api) {
      const g = api.el('div', 'egg-cards'); g.setAttribute('translate', 'no');
      st.cards.forEach((c, i) => { const b = api.el('button', c.ok ? 'ok' : i === st.pick ? 'on' : '', c.t); b.type = 'button'; b.disabled = !!c.ok;
        b.onclick = () => { if (st.solved || c.ok) return;
          if (st.pick < 0) { st.pick = i; api.rebuild(); return; } if (st.pick === i) { st.pick = -1; api.rebuild(); return; }
          st.moves++; const o = st.cards[st.pick]; if (o.id === c.id) { o.ok = c.ok = true; api.msg('Richtig!'); } else api.msg('Diese beiden Terme sind nicht gleichwertig.'); st.pick = -1; api.rebuild(); };
        g.appendChild(b); });
      ctl.appendChild(g);
    } };

  // ───────────────────────── Fenster und Ablauf ─────────────────────────
  const TILE = { intro: 'Funktionen: Einführung', func: 'Funktionen: Werkzeug', lin: 'Lineare Funktionen', quad: 'Quadratische Funktionen', pow: 'Potenz- und Wurzelfunktionen', exp: 'Exponential- und Logarithmusfunktionen',
    trig: 'Trigonometrische Funktionen', inv: 'Umkehrfunktionen', rat: 'Gebrochenrationale Funktionen', grow: 'Wachstumsmodelle', diff: 'Differentialrechnung', int: 'Integralrechnung', seq: 'Folgen und Reihen', set: 'Mengen und Intervalle',
    alg: 'Algebra', cx: 'Komplexe Zahlen', logic: 'Aussagenlogik', geo: 'Geometrie (2D)', sim: 'Ähnlichkeit', '3d': '3D-Raum', vec2: 'Vektoren in der Ebene', stat: 'Wahrscheinlichkeit & Statistik', prob: 'Statistik und Stochastik rechnen',
    reg: 'Regression und Korrelation', fin: 'Finanzmathematik', invest: 'Investitionsrechnung', lo: 'Lineare Optimierung' };
  const OLD = { quad: ['parabel', 'Parabelschiessen'], func: ['zeros', 'Nullstellen-Jagd'] };          // die beiden Spiele aus 24_eggs.js
  const ORDER = ['intro', 'func', 'lin', 'quad', 'pow', 'exp', 'trig', 'inv', 'rat', 'grow', 'diff', 'int', 'seq', 'set', 'alg', 'cx', 'logic', 'geo', 'sim', '3d', 'vec2', 'stat', 'prob', 'reg', 'fin', 'invest', 'lo'];
  const nameOf = e => (OLD[e] ? OLD[e][1] : GAMES[e] ? GAMES[e].name : '');
  let ov = null, cv = null, cur = '', spec = null, st = null, openedAt = 0;
  let LV = {}; try { LV = JSON.parse(lsGet(LS_LV) || '{}') || {}; } catch (e) { LV = {}; }
  const $ = id => ov.querySelector('#' + id);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  // Meldung aus Teilen: jeder Teil ist ein eigener Textbaustein (so braucht es wenige Übersetzungen); {raw: '…'} bleibt unübersetzt (Formeln)
  function msg() { if (!ov) return; const m = $('g2-msg'); m.textContent = ''; [].concat.apply([], arguments).forEach(t => { if (!t) return; const sp = el('span', '', typeof t === 'string' ? t : t.raw); if (typeof t !== 'string') sp.setAttribute('translate', 'no'); m.appendChild(sp); m.appendChild(document.createTextNode(' ')); }); }
  const eggs = () => window.EGGS;

  function css() {
    if (document.getElementById('egg-g2-css')) return; const c = document.createElement('style'); c.id = 'egg-g2-css';
    c.textContent = `
.egg-more{display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:8px;border-top:1px solid var(--border,#d6dae1);font-size:12.5px;color:var(--text-muted,#6b7280);}
.egg-more select{flex:1;min-width:0;padding:5px 8px;border:1px solid var(--border,#d6dae1);border-radius:8px;background:var(--bg-input,#fff);color:var(--text,#1f2937);font-size:12.5px;}
.egg-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:8px 0 4px;}
.egg-opts button,.egg-cards button{border:1px solid var(--border,#d6dae1);background:var(--bg-input,#fff);color:var(--text,#1f2937);padding:9px 10px;border-radius:10px;cursor:pointer;font:600 16px/1.25 'KaTeX_Main','Cambria Math',Georgia,serif;}
.egg-opts button:hover:not(:disabled),.egg-cards button:hover:not(:disabled){border-color:#378ADD;}
.egg-opts button:disabled{opacity:.35;cursor:default;text-decoration:line-through;}
.egg-opts button.ok,.egg-cards button.ok{background:rgba(5,150,105,.14);border-color:#059669;opacity:1;text-decoration:none;}
.egg-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px;margin:8px 0 4px;}
.egg-cards button.on{border-color:#378ADD;box-shadow:0 0 0 2px rgba(55,138,221,.3);}
.egg-est{display:grid;grid-template-columns:1fr 92px;gap:10px;align-items:center;margin:8px 0 4px;font-size:15px;}
.egg-est input{width:100%;} .egg-est .egg-v{text-align:right;font-weight:600;font-variant-numeric:tabular-nums;}
.egg-tt{border-collapse:collapse;margin:6px auto 4px;font:16px/1.3 'KaTeX_Main','Cambria Math',Georgia,serif;}
.egg-tt th,.egg-tt td{border:1px solid var(--border,#d6dae1);padding:4px 14px;text-align:center;}
.egg-tt th{background:rgba(55,138,221,.10);}
.egg-tt button{min-width:44px;border:1px solid var(--border,#d6dae1);background:var(--bg-input,#fff);color:var(--text,#1f2937);border-radius:7px;padding:3px 8px;cursor:pointer;font:inherit;font-weight:600;}
.egg-tt button.q{color:var(--text-muted,#6b7280);font-weight:400;}
#egg-game2 .egg-cv{aspect-ratio:16/10;max-height:46vh;}
`;
    document.head.appendChild(c);
  }
  // Auswahl «Anderes Spiel» (auch im Fenster der beiden alten Spiele)
  function moreRow(sel) {
    const r = el('div', 'egg-more'); r.appendChild(el('span', '', 'Spiel zu einer anderen Kachel:')); const s = el('select');
    ORDER.forEach(e => { const o = el('option', '', TILE[e]); o.value = e; o.title = nameOf(e); if (e === sel) o.selected = true; s.appendChild(o); });
    s.onchange = () => open(s.value); r.appendChild(s); return r;
  }
  function build() {
    css();
    ov = el('div', 'egg-ov'); ov.id = 'egg-game2';
    ov.innerHTML = '<div class="egg-card" role="dialog" aria-modal="true"><div class="egg-head"><div class="egg-ttl" id="g2-ttl"></div><div class="egg-lvl" id="g2-lvl"></div><button type="button" class="egg-x" id="g2-x" aria-label="Schliessen">✕</button></div>'
      + '<p class="egg-sub" id="g2-sub"></p><canvas id="g2-cv" class="egg-cv"></canvas><div class="egg-eq" id="g2-eq" translate="no"></div><div id="g2-ctl"></div>'
      + '<div class="egg-foot"><div class="egg-msg" id="g2-msg"></div><button type="button" id="g2-hint">Tipp</button><button type="button" id="g2-chk">Prüfen</button><button type="button" id="g2-next">Neues Level</button></div><div id="g2-more"></div></div>';
    document.body.appendChild(ov); cv = $('g2-cv');
    ov.addEventListener('mousedown', e => { if (e.target === ov && Date.now() - openedAt > 700) close(); });   // nicht vom Klick, der das Fenster geöffnet hat, gleich wieder geschlossen
    $('g2-x').onclick = close; $('g2-hint').onclick = hint; $('g2-chk').onclick = check; $('g2-next').onclick = () => start();
    cv.addEventListener('pointerdown', onClick);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); close(); } }, true);
    window.addEventListener('resize', () => { if (isOpen()) update(); });
  }
  const isOpen = () => !!(ov && ov.classList.contains('open'));
  function close() { if (ov) ov.classList.remove('open'); }
  function curEnv() { try { return typeof ENV !== 'undefined' && ENV.cur ? ENV.cur : 'quad'; } catch (e) { return 'quad'; } }
  function open(env) {
    const E = eggs(); if (!E || !E.enabled()) return;
    env = env || curEnv(); if (!GAMES[env] && !OLD[env]) env = 'quad';
    if (OLD[env]) { close(); E.openGame(OLD[env][0]); const g = document.getElementById('egg-game'); if (g) { let m = g.querySelector('.egg-more'); if (m) m.remove(); g.querySelector('.egg-card').appendChild(moreRow(env)); } return; }
    if (!ov) build(); E.closeGame();
    cur = env; spec = GAMES[env]; if (!ov.classList.contains('open')) openedAt = Date.now(); ov.classList.add('open');
    const m = $('g2-more'); m.innerHTML = ''; m.appendChild(moreRow(env));
    start();
  }
  const api = { el, msg, update: () => update(), rebuild: () => { ctl(); update(); } };
  function start() {
    const n = Math.max(1, LV[cur] || 1); st = null;
    for (let t = 0; t < 5 && !st; t++) st = spec.make(n); if (!st) st = spec.make(1); if (!st) { close(); return; }
    st.n = n; st.hints = 0; st.solved = false; st.checked = false; st.reveal = false;
    $('g2-ttl').textContent = spec.name; $('g2-lvl').textContent = 'Level ' + n;
    $('g2-sub').textContent = typeof spec.sub === 'function' ? spec.sub(st) : spec.sub;
    cv.style.display = spec.noCanvas ? 'none' : ''; cv.style.cursor = spec.kind === 'click' || spec.click ? 'pointer' : '';
    $('g2-chk').style.display = spec.kind === 'est' || spec.manual || spec.check ? '' : 'none'; $('g2-chk').disabled = false;
    $('g2-hint').disabled = false; $('g2-next').classList.remove('primary'); $('g2-next').textContent = 'Neues Level';
    msg(''); ctl(); update();
  }
  // Bedienelemente je nach Spielart
  function ctl() {
    const c = $('g2-ctl'); c.innerHTML = '';
    if (spec.kind === 'fit') {
      const g = el('div', 'egg-sl');
      st.pars.forEach(p => {
        const lab = el('span', '', p.k), r = el('input'), v = el('span', 'egg-v', fmt(st.v[p.k])); lab.setAttribute('translate', 'no'); v.setAttribute('translate', 'no');
        let i0 = 0; p.vals.forEach((x, i) => { if (Math.abs(x - st.v[p.k]) < Math.abs(p.vals[i0] - st.v[p.k])) i0 = i; }); st.v[p.k] = p.vals[i0]; v.textContent = fmt(st.v[p.k]);
        r.type = 'range'; r.min = 0; r.max = p.vals.length - 1; r.step = 1; r.value = i0; r.setAttribute('aria-label', p.k);
        r.addEventListener('input', () => { if (st.solved) { r.value = p.vals.indexOf(st.v[p.k]); return; } st.v[p.k] = p.vals[+r.value]; v.textContent = fmt(st.v[p.k]); st.checked = false; update(); });
        g.appendChild(lab); g.appendChild(r); g.appendChild(v);
      });
      c.appendChild(g);
    } else if (spec.kind === 'choose') {
      const g = el('div', 'egg-opts'); g.setAttribute('translate', 'no');
      st.opts.forEach((t, i) => { const b = el('button', st.solved && i === st.ok ? 'ok' : '', t); b.type = 'button'; b.disabled = !!(st.off && st.off[i]) || (st.solved && i !== st.ok);
        b.onclick = () => { if (st.solved) return; if (i === st.ok) win(); else { (st.off || (st.off = {}))[i] = true; msg('Noch nicht.'); ctl(); } }; g.appendChild(b); });
      c.appendChild(g);
    } else if (spec.kind === 'est') {
      const g = el('div', 'egg-est'), r = el('input'), v = el('span', 'egg-v', fmt(st.val, st.dec)); v.setAttribute('translate', 'no');
      r.type = 'range'; r.min = st.min; r.max = st.max; r.step = st.step; r.value = st.val; r.setAttribute('aria-label', spec.name);
      r.addEventListener('input', () => { if (st.checked) { r.value = st.val; return; } st.val = +r.value; v.textContent = fmt(st.val, st.dec); update(); });
      g.appendChild(r); g.appendChild(v); c.appendChild(g);
    } else if (spec.ui) spec.ui(c, st, api);
  }
  function update() {
    if (!st) return;
    if (!spec.noCanvas) { const pl = plot(cv, st.win || [0, 1, 0, 1]); (spec.draw || fitDraw)(pl, st); }
    $('g2-eq').textContent = spec.eq ? spec.eq(spec.kind === 'fit' ? st.v : st) : ''; $('g2-eq').style.display = spec.eq ? '' : 'none';
    if (st.solved) return;
    if (spec.kind === 'fit' && !spec.manual) { const h = fitHits(spec, st), k = h.filter(Boolean).length; if (k === h.length) win(); else if (h.length > 1 && !st.hints) msg(k + ' von ' + h.length + ' Sternen getroffen'); }
    else if (spec.kind === 'custom' && !spec.check && spec.done(st)) win();
  }
  function win() {
    st.solved = true; LV[cur] = st.n + 1; lsSet(LS_LV, JSON.stringify(LV));
    try { eggs().confetti(120); } catch (e) {}
    msg('Geschafft!', spec.after ? spec.after(st) : '');
    $('g2-next').classList.add('primary'); $('g2-next').textContent = 'Nächstes Level'; $('g2-hint').disabled = true; $('g2-chk').disabled = true;
    if (spec.kind === 'choose') ctl(); update();
  }
  function check() {
    if (!st || st.solved) return;
    if (spec.kind === 'est') {
      st.checked = true; const ok = Math.abs(st.val - st.truth) <= st.abs + 1e-9, t = 'Deine Schätzung: ' + fmt(st.val, st.dec) + '. Genauer Wert: ' + fmt(st.truth, st.dec) + '.';
      if (ok) { win(); msg('Geschafft!', t); } else { msg(t, 'Das war noch zu weit weg.'); $('g2-next').textContent = 'Neuer Versuch'; $('g2-chk').disabled = true; $('g2-hint').disabled = true; update(); }
    } else if (spec.manual) {
      st.checked = true; const k = spec.score(st), t = 'Die Abweichung deiner Geraden ist ' + fmt(k, 1) + '-mal so gross wie bei der Ausgleichsgeraden (gestrichelt).';
      if (fitHits(spec, st).every(Boolean)) { win(); msg('Geschafft!', t); } else { msg(t, 'Schiebe weiter.'); update(); }
    } else if (spec.check) { if (spec.done(st)) win(); else msg(spec.fail ? spec.fail(st) : 'Noch nicht.'); }
  }
  function hint() {
    if (!st || st.solved) return; st.hints++;
    if (spec.kind === 'fit') { const p = st.pars[0]; if (st.hints === 1 && st.pars.length > 1) msg('Tipp:', { raw: p.k + ' = ' + fmt(st.sol[p.k]) }); else { st.reveal = true; msg('Die gestrichelte Linie zeigt eine mögliche Lösung.'); $('g2-hint').disabled = true; } update(); }
    else if (spec.kind === 'choose') { const w = st.opts.map((o, i) => i).filter(i => i !== st.ok && !(st.off && st.off[i])); if (w.length > 1) { (st.off || (st.off = {}))[pick(w)] = true; msg('Tipp: Eine falsche Antwort ist gestrichen.'); ctl(); } if (w.length <= 2) $('g2-hint').disabled = true; }
    else if (spec.kind === 'est') { const r = v => Math.round(v / (st.step * 5)) * st.step * 5; msg('Tipp: Der Wert liegt zwischen ' + fmt(Math.max(st.min, r(st.truth * 0.75)), st.dec) + ' und ' + fmt(Math.min(st.max, r(st.truth * 1.3 + st.step * 5)), st.dec) + '.'); $('g2-hint').disabled = true; }
    else if (spec.kind === 'click') { if (st.single) { st.reveal = true; msg('Tipp: Die gestrichelte Linie hilft dir.'); } else msg('Tipp: Es sind ' + st.targets.length + ' Punkte.'); $('g2-hint').disabled = true; update(); }
    else if (spec.tip) { const t = spec.tip(st, api); if (t) msg(t); update(); }
  }
  function onClick(e) {
    if (!st || st.solved) return; const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    if (spec.click) { spec.click(st, px, py, r.width, r.height); update(); return; }
    if (spec.kind !== 'click') return;
    const w = st.win, X = x => (x - w[0]) / (w[1] - w[0]) * r.width, Y = y => (w[3] - y) / (w[3] - w[2]) * r.height;
    let x = w[0] + px / r.width * (w[1] - w[0]), y = w[3] - py / r.height * (w[3] - w[2]);
    if (st.snap) { x = Math.round(x); y = Math.round(y); }
    if (st.corners) { let b = null, bd = 22; st.C.forEach(c => { const d = Math.hypot(X(c[0]) - px, Y(c[1]) - py); if (d < bd) { bd = d; b = c; } }); if (!b) { msg('Klicke auf einen Eckpunkt.'); return; } x = b[0]; y = b[1]; }
    const t = st.targets.find(q => !q.found && (st.snap || st.corners ? near(q.x, x, 1e-6) && near(q.y, y, 1e-6) : Math.hypot(X(q.x) - px, Y(q.y) - py) <= 18));
    if (t) { t.found = true; const left = st.targets.filter(q => !q.found).length; if (!left) win(); else msg('Getroffen! Noch ' + left + '.'); }
    else if (!st.targets.some(q => q.found && Math.hypot(X(q.x) - px, Y(q.y) - py) <= 18)) { st.miss.push([x, y]); if (st.miss.length > 6) st.miss.shift(); msg(spec.wrong ? spec.wrong(st, x, y) : st.single ? 'Noch nicht.' : 'Daneben.'); }
    update();
  }
  // für die Prüfskripte: aktuelles Spiel lösen
  function solve() {
    if (!st || st.solved) return;
    if (spec.kind === 'fit') { Object.keys(st.sol).forEach(k => { st.v[k] = st.sol[k]; }); ctl(); update(); if (spec.manual) check(); }
    else if (spec.kind === 'choose') win();
    else if (spec.kind === 'est') { st.val = Math.round(st.truth / st.step) * st.step; ctl(); check(); }
    else if (spec.kind === 'click') { st.targets.forEach(t => { t.found = true; }); win(); }
    else { spec.solve(st, api); if (spec.check) check(); else update(); }
  }

  // Knopf «Spiel» in der Leiste oben, gleich nach «Quiz»: öffnet das Spiel zur aktuellen Kachel. Unsichtbar, wenn die
  // Spiele in den Einstellungen abgeschaltet sind («Spiele anzeigen»).
  function btnSync() {
    const g = document.getElementById('env-group'); if (!g) return;
    let b = document.getElementById('egame-btn');
    if (!b) { b = el('button', '', 'Spiel'); b.id = 'egame-btn'; b.type = 'button'; b.title = 'Ein kleines Spiel zu diesem Thema'; b.addEventListener('click', () => open());
      const c = document.createElement('style'); c.textContent = '#egame-btn{font-weight:600;color:var(--accent);padding-left:12px;padding-right:12px}'; document.head.appendChild(c); }
    const q = document.getElementById('quiz-btn'); if (q && q.parentNode === g) { if (q.nextSibling !== b) g.insertBefore(b, q.nextSibling); } else if (b.parentNode !== g) g.appendChild(b);
    const E = eggs(), e = curEnv(); b.style.display = E && E.enabled() && (GAMES[e] || OLD[e]) ? '' : 'none';
  }
  function hooks() {
    try {
      if (typeof window.quizBtnSync === 'function' && !window.quizBtnSync._eg) { const q0 = window.quizBtnSync, q1 = function () { const r = q0.apply(this, arguments); try { btnSync(); } catch (e) {} return r; }; q1._eg = true; window.quizBtnSync = q1; }
      const E = eggs(); if (E && E.setEnabled && !E.setEnabled._eg) { const s0 = E.setEnabled, s1 = function () { const r = s0.apply(this, arguments); try { btnSync(); if (!E.enabled()) close(); } catch (e) {} return r; }; s1._eg = true; E.setEnabled = s1; }
      let last = null; if (typeof window.draw === 'function' && !window.draw._eg2) { const d0 = window.draw, d1 = function () { const r = d0.apply(this, arguments); try { const e = curEnv(); if (e !== last) { last = e; btnSync(); } } catch (x) {} return r; }; d1._eg2 = true; d1._egg = d0._egg; window.draw = d1; }
      btnSync();
    } catch (e) {}
  }

  const init = () => { hooks(); if (typeof setTimeout === 'function') setTimeout(hooks, 1500); };          // zweimal: 24_eggs.js und 116_quiz.js hängen sich beim Start ebenfalls ein
  if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init(); }

  window.EGAMES = { open, close, GAMES, ORDER, TILE, nameOf, isOpen, _solve: solve, _st: () => st, _cur: () => cur, _rnd: f => { RND = f || Math.random; }, _fitHits: fitHits, _lv: () => LV, _setLv: (e, n) => { LV[e] = n; } };
})();
