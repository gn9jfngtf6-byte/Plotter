// ============================================================
// 24b_games.js — ein kleines Spiel zu jeder Kachel
// ------------------------------------------------------------
// Der Knopf «Spiel» in der Leiste oben (neben «Quiz») öffnet das Spiel zur Kachel, in der man gerade ist. Im Fenster lässt sich
// unten das Spiel jeder anderen Kachel wählen. Rein optional, ohne Ton, kein Eingriff in Berechnungen, Speichern oder Export;
// der Schalter «Spiele anzeigen» in den Einstellungen schaltet alles ab.
//
// Jedes Spiel ist ein Eintrag in GAMES[Kachel] mit name und einem oder mehreren Aufgabentypen (modes; tr79), die von Level zu Level
// wechseln. Jeder Aufgabentyp hat sub (Anleitung), kind und make(Schwierigkeit) → Zustand st:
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
        for (let i = Math.ceil(x0 / sx); i * sx <= x1 - sx * 0.3; i++) if (i && i % kx === 0 && i * sx >= x0 + sx * 0.3) { const t = fmt(i * sx), ty = Math.min(ax + 4, H - 14), hw = cx.measureText(t).width / 2; cx.fillText(t, X(i * sx), ty); o.boxes.push([X(i * sx) - hw, ty, X(i * sx) + hw, ty + 11]); }          // Zahlen an den Achsen: Beschriftungen von Punkten weichen ihnen aus (lab)
        cx.textAlign = 'right'; cx.textBaseline = 'middle';
        for (let i = Math.ceil(y0 / sy); i * sy <= y1 - sy * 0.3; i++) if (i && i % ky === 0 && i * sy >= y0 + sy * 0.3) { const t = fmt(i * sy), tx = Math.max(ay - 5, 22); cx.fillText(t, tx, Y(i * sy)); o.boxes.push([tx - cx.measureText(t).width, Y(i * sy) - 6, tx, Y(i * sy) + 6]); }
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
    st.stars.forEach(s => { pl.star(s.x, s.y, Math.abs(st.f(s.x, st.v) - s.y) <= st.tol); pl.boxes.push([pl.X(s.x) - 7, pl.Y(s.y) - 7, pl.X(s.x) + 7, pl.Y(s.y) + 7]); });          // zuerst alle Sterne, dann die Beschriftungen: keine liegt auf einem anderen Stern
    st.stars.forEach(s => pl.lab(ptTxt(s.x, s.y), s.x, s.y, pl.P.txt));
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

  GAMES.grow = { name: 'Wachstum einschätzen', kind: 'est',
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
  GAMES.diff = { name: 'Kurven-Jagd', kind: 'click', sub: 'Klicke auf alle Hoch- und Tiefpunkte des Graphen.',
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
  // Das Vieleck entsteht aus einem Rechteck [a, A] × [b, B], dem Ecken schräg abgeschnitten werden – jede Schräge ist eine Bedingung
  // wie 2x + 3y ≤ 18 (oben rechts, auch zwei hintereinander), x + y ≥ 3 (unten links) oder y ≤ x + 2 (oben links). a, b > 0 sind
  // Mindestmengen. So entstehen Dreiecke, Vierecke, Fünf- und Sechsecke mit verschiedenen Steigungen; alle Ecken sind Gitterpunkte.
  function loPoly(n) {
    const lv = n <= 2 ? 0 : n <= 4 ? 1 : 2, chance = p => RND() < p;
    const a = lv && chance(0.15) ? ri(1, 2) : 0, b = lv && chance(0.15) ? 1 : 0, A = ri(a + 3, 9), B = ri(b + 3, 6), w = A - a, h = B - b;
    // Schnitt an einer Ecke: [u, v] = abgeschnittene Längen auf der waagrechten und der senkrechten Seite
    const tr = chance(0.93) ? [ri(1, w), ri(1, h)] : null;
    const tl = lv && chance(lv === 1 ? 0.25 : 0.4) ? [ri(1, Math.max(1, w - 1)), ri(1, Math.max(1, h - 1))] : null;
    const br = lv && chance(lv === 1 ? 0.25 : 0.4) ? [ri(1, Math.max(1, w - 1)), ri(1, Math.max(1, h - 1))] : null;
    const bl = lv && !a && !b && chance(lv === 1 ? 0.15 : 0.28) ? [ri(1, Math.max(1, w - 2)), ri(1, Math.max(1, h - 2))] : null;
    if ((tr ? tr[0] : 0) + (tl ? tl[0] : 0) > w || (br ? br[0] : 0) + (bl ? bl[0] : 0) > w || (tr ? tr[1] : 0) + (br ? br[1] : 0) > h || (tl ? tl[1] : 0) + (bl ? bl[1] : 0) > h) return null;
    let C = [];
    if (bl) C.push([a + bl[0], b]); else C.push([a, b]);
    if (br) C.push([A - br[0], b], [A, b + br[1]]); else C.push([A, b]);
    if (tr) { C.push([A, B - tr[1]]);
      if (lv && chance(lv === 1 ? 0.35 : 0.5) && tr[0] >= 2 && tr[1] >= 2) C.push([A - ri(1, tr[0] - 1), B - ri(1, tr[1] - 1)]);   // zwei Schrägen hintereinander
      C.push([A - tr[0], B]); } else C.push([A, B]);
    if (tl) C.push([a + tl[0], B], [a, B - tl[1]]); else C.push([a, B]);
    if (bl) C.push([a, b + bl[1]]);
    // doppelte Punkte und Punkte auf einer Geraden entfernen, dann prüfen: echt konvex, 3 bis 6 Ecken, nicht zu klein, Ecken gut zu treffen
    C = C.filter((p, i) => { const q = C[(i + C.length - 1) % C.length]; return p[0] !== q[0] || p[1] !== q[1]; });
    const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
    C = C.filter((p, i) => cr(C[(i + C.length - 1) % C.length], p, C[(i + 1) % C.length]) !== 0);
    const m = C.length; if (m < 3 || m > 6 || (lv === 0 && m > 5) || (lv === 2 && m < 4)) return null;
    for (let i = 0; i < m; i++) if (cr(C[i], C[(i + 1) % m], C[(i + 2) % m]) <= 0) return null;
    for (let i = 0; i < m; i++) for (let k = i + 1; k < m; k++) if (Math.hypot(C[i][0] - C[k][0], C[i][1] - C[k][1]) < 1.4) return null;
    let ar = 0; C.forEach((p, i) => { const q = C[(i + 1) % m]; ar += p[0] * q[1] - q[0] * p[1]; });
    if (!C.some((p, i) => { const q = C[(i + 1) % m]; return p[0] !== q[0] && p[1] !== q[1]; })) return null;      // ein blosses Rechteck wäre keine Aufgabe
    return ar / 2 >= 10 ? C : null;
  }
  GAMES.lo = { name: 'Bester Eckpunkt', kind: 'click', sub: 'Das blaue Vieleck zeigt alle erlaubten Punkte. Klicke auf den Eckpunkt, an dem z am grössten ist.',
    make(n) {
      for (let t = 0; t < 600; t++) {
        const C = loPoly(n); if (!C) continue;
        const cm = n <= 2 ? 3 : 6; let c1 = ri(1, cm), c2 = ri(1, cm);
        if (n >= 5 && RND() < 0.3) { if (RND() < 0.5) c1 = -ri(1, 3); else c2 = -ri(1, 3); }     // ein Anteil zählt negativ (Kosten): Die beste Ecke liegt dann nicht mehr oben rechts
        const z = p => c1 * p[0] + c2 * p[1], Z = C.map(z), mx = Math.max.apply(null, Z);
        if (Z.filter(v => v === mx).length !== 1) continue;
        // ab Level 3: Die beste Ecke soll nicht die einzige ganz rechts oder ganz oben sein (sonst genügt ein Blick)
        const k = Z.indexOf(mx), X1 = Math.max.apply(null, C.map(p => p[0])), Y1 = Math.max.apply(null, C.map(p => p[1])), uniq = (v, i) => C.filter(p => p[i] === v).length === 1;
        if (n >= 3 && t < 400 && c1 > 0 && c2 > 0 && ((C[k][0] === X1 && uniq(X1, 0)) || (C[k][1] === Y1 && uniq(Y1, 1)))) continue;
        return { n, C, c1, c2, win: [-1, 9.5, -1, 7.2], targets: [{ x: C[k][0], y: C[k][1] }], miss: [], single: true, corners: true };
      }
      return null;
    },
    wrong(st, x, y) { const c = st.C.find(p => near(p[0], x, 1e-6) && near(p[1], y, 1e-6)); return c ? 'An dieser Ecke ist z = ' + fmt(st.c1 * c[0] + st.c2 * c[1]) + '. Es geht noch mehr.' : 'Klicke auf einen Eckpunkt.'; },
    draw(pl, st) {
      const q = plot(pl.cx.canvas, st.win), P = q.P, T = st.targets[0]; q.grid(1); q.poly(st.C, P.fill, P.blue, 2.2);
      if (st.reveal || T.found) { const zz = st.reveal && !T.found ? 0 : st.c1 * T.x + st.c2 * T.y; q.curve(x => (zz - st.c1 * x) / st.c2, P.gold, [6, 5], 2); }
      st.C.forEach(p => q.dot(p[0], p[1], P.blue, 5)); clickMarks(q, st);
      q.text('z = ' + linTxt(st.c1, 0) + (st.c2 < 0 ? ' ' + MINUS + ' ' : ' + ') + linTxt(Math.abs(st.c2), 0, 'y') + '  →  max', q.W - 12, 18, P.txt, 'right', 14, true);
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

  // ═════════════════════════ Mehrere Aufgabentypen je Spiel (tr79) ═════════════════════════
  // GAMES[Kachel] = { name, modes: [Aufgabentyp, …] }: Die Aufgabentypen wechseln von Level zu Level der Reihe nach.
  // Ein Aufgabentyp hat dieselben Felder wie bisher ein Spiel (kind, sub, make, draw, eq, after, tipText …).
  const modesOf = g => (g && g.modes ? g.modes : g ? [g] : []);
  function addModes(env, list) { const g = GAMES[env]; GAMES[env] = { name: g.name, modes: [g].concat(list) }; }
  const WIN = [-6, 6, -4.5, 4.5], inWin = (x, y, w, m) => isFinite(y) && x > w[0] + (m || 0.4) && x < w[1] - (m || 0.4) && y > w[2] + (m || 0.4) && y < w[3] - (m || 0.4);
  const quadTxt = (a, b, c) => { let s = (near(a, 1) ? '' : near(a, -1) ? MINUS : fmt(a)) + 'x²'; if (!near(b, 0)) s += (b < 0 ? ' ' + MINUS + ' ' : ' + ') + (near(Math.abs(b), 1) ? '' : fmt(Math.abs(b))) + 'x'; if (!near(c, 0)) s += sgn(c); return 'y = ' + s; };
  const vtxTxt = (a, d, e) => 'y = ' + (near(a, 1) ? '' : near(a, -1) ? MINUS : fmt(a) + ' · ') + (near(d, 0) ? 'x²' : '(' + linTxt(1, -d) + ')²') + (near(e, 0) ? '' : sgn(e));
  const ratTxt = v => 'y = ' + fmt(v.a) + ' / ' + (near(v.p, 0) ? 'x' : '(' + linTxt(1, -v.p) + ')') + (near(v.q, 0) ? '' : sgn(v.q));
  const numD = (f, x) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;

  // «Welcher Graph?»: Kandidaten als Kurven A, B, C … im selben Bild (cand[0] ist der richtige); extra.base: grau gezeichnete Ausgangskurve
  const LET = ['A', 'B', 'C', 'D'];
  function curveChoice(n, cand, win, extra) {
    const xs = range(win[0] + 0.25, win[1] - 0.25, 0.25), vis = f => xs.filter(x => inWin(x, f(x), win, 0.3)).length;
    if (cand.some(f => vis(f) < xs.length * 0.22)) return null;                                           // jede Kurve ist ein gutes Stück weit zu sehen
    for (let i = 0; i < cand.length; i++) for (let j = i + 1; j < cand.length; j++) {                    // und je zwei unterscheiden sich deutlich
      const d = xs.filter(x => { const a = cand[i](x), b = cand[j](x), va = inWin(x, a, win, 0), vb = inWin(x, b, win, 0); return va && vb ? Math.abs(a - b) > 0.45 : va !== vb; });
      if (d.length < xs.length * 0.3) return null; }
    const ord = shuffle(cand.map((f, i) => i));
    return Object.assign({ n, win, curves: ord.map(i => cand[i]), opts: LET.slice(0, cand.length), ok: ord.indexOf(0) }, extra || {});
  }
  function curveChoiceDraw(pl, st) {
    const P = pl.P, cx = pl.cx, cols = [P.blue, P.orange, P.green, P.violet], w = st.win, all = st.curves.concat(st.base ? [st.base] : []); pl.grid(1);
    if (st.diag) pl.curve(x => x, P.muted, [5, 4], 1.2);
    if (st.base) pl.curve(st.base, P.muted, [], 3.2);
    st.curves.forEach((f, i) => pl.curve(f, cols[i], [], st.solved && i === st.ok ? 3.6 : 2.3));
    // Buchstabe dort auf die Kurve, wo sie am weitesten von den anderen Kurven und den schon gesetzten Buchstaben entfernt ist
    const xs = range(w[0] + 0.5, w[1] - 0.5, 0.25), put = [];
    st.curves.forEach((f, i) => { let bx = null, bd = -1;
      xs.forEach(x => { const y = f(x); if (!inWin(x, y, w, 0.6)) return; let d = 9; all.forEach(g => { if (g === f) return; const v = g(x); if (isFinite(v)) d = Math.min(d, Math.abs(v - y)); });
        put.forEach(q => { d = Math.min(d, Math.hypot(q[0] - x, q[1] - y) * 0.8); }); if (d > bd) { bd = d; bx = x; } });
      if (bx === null) return; put.push([bx, f(bx)]); const px = pl.X(bx), py = pl.Y(f(bx));
      cx.beginPath(); cx.arc(px, py, 11, 0, 7); cx.fillStyle = cols[i]; cx.fill(); cx.lineWidth = 1.5; cx.strokeStyle = P.bg; cx.stroke();
      cx.font = '600 13px -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#ffffff'; cx.fillText(LET[i], px, py + 0.5); });
  }
  // offene Kurve aus Punkten (für Kurven, die keine Funktionsgraphen sind)
  function pathDraw(pl, pts, col, lw) { const cx = pl.cx; cx.strokeStyle = col; cx.lineWidth = lw || 2.6; cx.beginPath(); pts.forEach((q, i) => (i ? cx.lineTo(pl.X(q[0]), pl.Y(q[1])) : cx.moveTo(pl.X(q[0]), pl.Y(q[1])))); cx.stroke(); }

  // ── Funktionen: Einführung ──
  const SHAPES = [                                       // [Funktion?, Kurve als Punkte(t), t-Bereich, Stelle für die senkrechte Probe-Gerade]
    [true, t => [t, 0.5 * t + 1], [-6, 6], 2], [true, t => [t, 0.3 * t * t - 3], [-6, 6], 1], [true, t => [t, Math.abs(t) - 2], [-6, 6], -2], [true, t => [t, 2 * Math.sin(t)], [-6, 6], 1.5],
    [true, t => [t, 0.1 * t * t * t - t], [-6, 6], 2], [true, t => [t, t < -4 ? NaN : 1.5 * Math.sqrt(t + 4) - 2], [-4, 6], 0],
    [false, t => [3 * Math.cos(t), 3 * Math.sin(t)], [0, 6.2832], 1.5], [false, t => [0.5 * t * t - 3, t], [-4.2, 4.2], 1], [false, t => [2, t], [-4.5, 4.5], 2], [false, t => [4.5 * Math.cos(t), 2.5 * Math.sin(t)], [0, 6.2832], -2],
    [false, t => [0.5 * t * t * t - 2 * t, t], [-2.6, 2.6], 0.5], [false, t => [Math.abs(t) - 3, t], [-4.2, 4.2], 0]];
  addModes('intro', [
    { kind: 'click', sub: st => 'Klicke auf den Punkt des Graphen an der Stelle x = ' + fmt(st.x0) + '.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const kind = pick(n <= 2 ? ['lin', 'par'] : ['lin', 'par', 'cub', 'abs']), d = ri(-2, 2), e = ri(-3, 2); let f;
          if (kind === 'lin') { const m = pick([-1, -0.5, 0.5, 1, 2]); f = x => m * x + e; } else if (kind === 'par') { const a = pick([0.5, -0.5, 0.25]); f = x => a * (x - d) * (x - d) + e; }
          else if (kind === 'cub') { const a = pick([0.1, -0.1]); f = x => a * x * x * x - 10 * a * x + e * 0.5; } else f = x => Math.abs(x - d) + e;
          const x0 = n <= 4 ? ri(-5, 5) : pick(range(-5, 5, 0.5)), y0 = f(x0); if (!inWin(x0, y0, WIN, 0.5)) continue;
          return { n, f, x0, win: WIN, targets: [{ x: x0, y: y0 }], miss: [], single: true };
        }
        return null;
      },
      draw(pl, st) { const T = st.targets[0]; pl.grid(1); pl.curve(st.f, pl.P.blue, [], 2.6); if (st.reveal || T.found) pl.seg(st.x0, 0, st.x0, T.y, pl.P.gold, 1.8, [6, 5]); clickMarks(pl, st); if (T.found) pl.lab(ptTxt(T.x, T.y), T.x, T.y, pl.P.txt); } },
    { kind: 'choose', sub: 'Ist die Kurve der Graph einer Funktion? Zu jedem x darf es höchstens ein y geben.', tipText: 'Tipp: Schneidet eine senkrechte Gerade die Kurve mehr als einmal?',
      make(n) { const i = ri(0, n <= 2 ? 3 : 5), j = 6 + ri(0, n <= 2 ? 2 : 5), k = RND() < 0.5 ? i : j, s = SHAPES[k]; return { n, k, isF: s[0], opts: ['Ja', 'Nein'], ok: s[0] ? 0 : 1, tr: true, win: WIN }; },
      after: st => (st.isF ? 'Jede senkrechte Gerade trifft die Kurve höchstens einmal.' : 'Eine senkrechte Gerade trifft die Kurve an mehreren Stellen.'),
      draw(pl, st) { const s = SHAPES[st.k], pts = []; for (let i = 0; i <= 240; i++) { const q = s[1](s[2][0] + (s[2][1] - s[2][0]) * i / 240); if (isFinite(q[1])) pts.push(q); } pl.grid(1); if (st.reveal || st.solved) pl.seg(s[3], WIN[2], s[3], WIN[3], pl.P.gold, 1.8, [6, 5]); pathDraw(pl, pts, pl.P.blue); } }
  ]);

  // ── Funktionen: Werkzeug (ersetzt die «Nullstellen-Jagd» aus 24_eggs.js) ──
  const FAM = [                                          // Funktionstypen für «Welcher Graph?»: [Text, Funktion]
    () => { const m = pick([0.5, 1, 2, -1]), q = ri(-2, 2); return [linTxt(m, q), x => m * x + q]; }, () => { const c = ri(-3, 0), a = pick([1, 0.5, -0.5]); return [quadTxt(a, 0, a < 0 ? -c : c).slice(4), x => a * x * x + (a < 0 ? -c : c)]; },
    () => { const a = pick([0.25, -0.25, 0.1]); return [fmt(a) + 'x³', x => a * x * x * x]; }, () => { const k = pick([1, 2]); return [(k === 1 ? '' : '2 · ') + '√x', x => (x < 0 ? NaN : k * Math.sqrt(x))]; },
    () => { const a = pick([1, 2, -2]); return [fmt(a) + ' / x', x => (near(x, 0, 1e-6) ? NaN : a / x)]; }, () => { const c = ri(-3, 0); return ['2ˣ' + (c ? sgn(c) : ''), x => Math.pow(2, x) + c]; },
    () => { const c = ri(-3, 0); return ['|x|' + (c ? sgn(c) : ''), x => Math.abs(x) + c]; }, () => { const a = pick([1, 2, 3]); return [(a === 1 ? '' : a + ' · ') + 'sin(x)', x => a * Math.sin(x)]; }];
  GAMES.func = { name: 'Graphen-Jagd', modes: [
    { kind: 'click', sub: 'Klicke auf alle Nullstellen des Graphen.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const k = n <= 2 ? 2 : n <= 4 ? 3 : 4, R = shuffle(range(-4.5, 4.5, 0.5)).slice(0, k).sort((a, b) => a - b); if (R.some((v, i) => i && v - R[i - 1] < 1)) continue;
          const dbl = n >= 5 && RND() < 0.4 ? ri(0, k - 1) : -1, raw = x => R.reduce((p, r, i) => p * (x - r) * (i === dbl ? (x - r) : 1), 1);           // ab Level 5 manchmal eine doppelte Nullstelle (Graph berührt die Achse)
          let mx = 0; for (let i = 0; i <= 200; i++) mx = Math.max(mx, Math.abs(raw(R[0] - 0.6 + (R[k - 1] - R[0] + 1.2) * i / 200))); if (!(mx > 0)) continue;
          const a = pick([-1, 1]) * 3.4 / mx, f = x => a * raw(x); if (R.some((r, i) => i !== dbl && Math.abs(numD(f, r)) < 0.5)) continue;
          return { n, f, R, win: WIN, targets: R.map(x => ({ x, y: 0 })), miss: [] };
        }
        return null;
      },
      draw(pl, st) { pl.grid(1); pl.curve(st.f, pl.P.blue, [], 2.6); clickMarks(pl, st); } },
    { kind: 'click', sub: 'Klicke auf alle Schnittpunkte der beiden Graphen.',
      make(n) {
        for (let t = 0; t < 400; t++) {
          const k = n <= 3 ? 2 : pick([2, 3]), R = shuffle(range(-4, 4, 1)).slice(0, k).sort((a, b) => a - b), m = pick([-1, -0.5, 0, 0.5, 1]), q = ri(-2, 2), L = x => m * x + q;
          const a = pick([-1, 1]) * (k === 2 ? pick([0.25, 0.5, 1]) : pick([0.1, 0.2, 0.25])), g = x => L(x) + a * R.reduce((p, r) => p * (x - r), 1);
          if (R.some(r => !inWin(r, L(r), WIN, 0.6))) continue; const xs = range(-5.75, 5.75, 0.25); if (xs.filter(x => inWin(x, g(x), WIN, 0.1)).length < 14) continue;
          if (R.some((r, i) => i && Math.hypot(r - R[i - 1], L(r) - L(R[i - 1])) < 1.5) || R.some(r => Math.abs(numD(g, r) - m) < 0.4)) continue;
          return { n, f: L, g, win: WIN, targets: R.map(x => ({ x, y: L(x) })), miss: [] };
        }
        return null;
      },
      draw(pl, st) { pl.grid(1); pl.curve(st.f, pl.P.orange, [], 2.4); pl.curve(st.g, pl.P.blue, [], 2.6); clickMarks(pl, st); } },
    { kind: 'choose', sub: 'Welcher Graph gehört zur angegebenen Gleichung?',
      make(n) { for (let t = 0; t < 300; t++) { const F = shuffle(FAM).slice(0, n <= 2 ? 3 : 4).map(g => g()), s = curveChoice(n, F.map(q => q[1]), WIN, { capt: 'y = ' + F[0][0] }); if (s) return s; } return null; },
      eq: st => st.capt, draw: curveChoiceDraw }
  ] };

  // ── Lineare Funktionen ──
  addModes('lin', [
    { kind: 'click', sub: 'Die Gerade g ist gezeichnet, von der Geraden h steht nur die Gleichung da. Klicke auf den Gitterpunkt, in dem sich g und h schneiden.',
      make(n) {
        for (let t = 0; t < 400; t++) {
          const S = [ri(-4, 4), ri(-3, 3)], ms = n <= 2 ? [-2, -1, 1, 2] : [-3, -2, -1, -0.5, 0.5, 1, 2, 3], m1 = pick(ms), m2 = pick(ms); if (m1 === m2) continue;
          const q1 = S[1] - m1 * S[0], q2 = S[1] - m2 * S[0]; if (Math.abs(q1) > 4 || Math.abs(q2) > 6 || !near(q2 * 2, Math.round(q2 * 2))) continue;
          return { n, m1, q1, m2, q2, win: WIN, targets: [{ x: S[0], y: S[1] }], miss: [], snap: true, single: true };
        }
        return null;
      },
      eq: st => 'h:  y = ' + linTxt(st.m2, st.q2),
      draw(pl, st) { const P = pl.P, T = st.targets[0]; pl.grid(1); if (st.reveal || T.found) pl.curve(x => st.m2 * x + st.q2, P.gold, [6, 5], 2); pl.curve(x => st.m1 * x + st.q1, P.blue, [], 2.6); let gx = st.m1 > 0 ? 5.4 : -5.4; while (Math.abs(st.m1 * gx + st.q1) > 3.7 && Math.abs(gx) > 0.3) gx -= Math.sign(gx) * 0.1;          // «g» dort an die Gerade, wo sie nahe am Rand noch im Bild ist
        pl.text('g', pl.X(gx) + (st.m1 > 0 ? -12 : 12), pl.Y(st.m1 * gx + st.q1) - 12, P.blue, 'center', 14, true); clickMarks(pl, st); } },
    { kind: 'choose', sub: 'Welche Gleichung hat die gezeichnete Gerade?',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const m = pick(n <= 2 ? [-2, -1, 1, 2, 3] : [-3, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 3]), q = pick([-3, -2, -1, 1, 2, 3]);
          const cand = [[-m, q], [m, -q], [-m, -q], [near(Math.abs(m), 1) ? 2 * m : 1 / m, q], [q, m], [m, q + (q > 0 ? -1 : 1) * 2]].filter(c => !(near(c[0], m) && near(c[1], q)) && near(c[0] * 4, Math.round(c[0] * 4))).map(c => 'y = ' + linTxt(c[0], c[1]));
          if (new Set(cand).size < 3) continue; return Object.assign({ n, m, q, win: WIN }, options('y = ' + linTxt(m, q), cand));
        }
        return null;
      },
      draw(pl, st) { pl.grid(1); pl.curve(x => st.m * x + st.q, pl.P.blue, [], 2.6); } },
    { kind: 'est', sub: 'Welche Steigung hat die Gerade durch P und Q? Stelle sie mit dem Schieber ein.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const dx = pick(n <= 2 ? [1, 2] : [1, 2, 4]), dy = ri(-6, 6), m = dy / dx; if (!dy || Math.abs(m) > 4) continue;
          const P = [ri(-5, 5 - dx), ri(-4, 4)], Q = [P[0] + dx, P[1] + dy]; if (Math.abs(Q[1]) > 4) continue;
          return estStart({ n, P, Q, truth: m, min: -4, max: 4, step: 0.25, val: 0, abs: 0.05, dec: 2, win: WIN });
        }
        return null;
      },
      draw(pl, st) { const P = pl.P, a = st.P, b = st.Q; pl.grid(1);
        if (st.checked) { pl.curve(x => a[1] + st.truth * (x - a[0]), P.green, [], 2.2); pl.seg(a[0], a[1], b[0], a[1], P.muted, 1.4, [4, 4]); pl.seg(b[0], a[1], b[0], b[1], P.muted, 1.4, [4, 4]); }
        pl.curve(x => a[1] + st.val * (x - a[0]), P.violet, st.checked ? [5, 4] : [], 2);
        pl.dot(a[0], a[1], P.blue, 6); pl.dot(b[0], b[1], P.blue, 6); pl.lab('P ' + ptTxt(a[0], a[1]), a[0], a[1], P.blue, -10, 14, 'right'); pl.lab('Q ' + ptTxt(b[0], b[1]), b[0], b[1], P.blue, 10, -12); } }
  ]);

  // ── Quadratische Funktionen (ersetzt das «Parabelschiessen» aus 24_eggs.js) ──
  GAMES.quad = { name: 'Parabelschiessen', modes: [
    { kind: 'fit', sub: 'Stelle a, b und c so ein, dass die Parabel y = a · x² + b · x + c durch alle drei Sterne läuft.',
      make: fitGame({ n: 3, f: (x, v) => v.a * x * x + v.b * x + v.c, win: () => WIN, xs: n => range(n <= 2 ? -3 : n <= 5 ? -4 : -5, n <= 2 ? 3 : n <= 5 ? 4 : 5, 1),
        pars: n => [{ k: 'a', vals: n <= 2 ? [-1, -0.5, 0.5, 1] : (n <= 5 ? range(-1.5, 1.5, 0.25) : range(-2, 2, 0.25)).filter(v => v !== 0), start: 1 }, { k: 'b', vals: n <= 2 ? range(-2, 2, 1) : n <= 5 ? range(-3, 3, 0.5) : range(-4, 4, 0.25), start: 0 }, { k: 'c', vals: n <= 2 ? range(-2, 2, 1) : n <= 5 ? range(-3, 3, 0.5) : range(-4, 4, 0.25), start: 0 }] }),
      eq: v => quadTxt(v.a, v.b, v.c) },
    { kind: 'click', sub: 'Klicke auf den Scheitelpunkt und auf beide Nullstellen der Parabel.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const w = pick(n <= 2 ? [1, 2] : [1, 1.5, 2, 3]), a = pick(n <= 2 ? [-1, 1] : [-1, -0.5, 0.5, 1, 2, -2, 0.25, -0.25]), d = pick(range(-3, 3, n <= 3 ? 1 : 0.5)), e = -a * w * w;
          if (Math.abs(e) > 4 || Math.abs(e) < 1 || Math.abs(d) + w > 5.4) continue;
          return { n, f: x => a * (x - d) * (x - d) + e, win: WIN, targets: [{ x: d, y: e }, { x: d - w, y: 0 }, { x: d + w, y: 0 }], miss: [] };
        }
        return null;
      },
      draw(pl, st) { pl.grid(1); pl.curve(st.f, pl.P.blue, [], 2.6); clickMarks(pl, st); } },
    { kind: 'fit', sub: 'Stelle a, d und e so ein, dass die Parabel y = a · (x − d)² + e durch alle drei Sterne läuft. Der Punkt (d | e) ist ihr Scheitelpunkt.',
      make: fitGame({ n: 3, f: (x, v) => v.a * (x - v.d) * (x - v.d) + v.e, win: () => WIN, xs: (n, s) => [s.d - 2, s.d - 1, s.d, s.d + 1, s.d + 2].filter(x => Math.abs(x) <= 5.5),
        pars: n => [{ k: 'a', vals: n <= 2 ? [-1, -0.5, 0.5, 1] : range(-2, 2, n <= 5 ? 0.5 : 0.25).filter(v => v !== 0), start: 1 }, { k: 'd', vals: range(-4, 4, n <= 4 ? 1 : 0.5), start: 0 }, { k: 'e', vals: range(-4, 4, n <= 4 ? 1 : 0.5), start: 0 }] }),
      eq: v => vtxTxt(v.a, v.d, v.e) },
    { kind: 'choose', sub: 'Welche Gleichung hat die gezeichnete Parabel?',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const a = pick(n <= 2 ? [1, -1] : [1, -1, 0.5, -0.5, 2]), d = pick([-3, -2, -1, 1, 2, 3]), e = pick([-3, -2, -1, 1, 2, 3]); if (Math.abs(e) > 3.5) continue;
          const cand = [[a, -d, e], [a, d, -e], [-a, d, e], [a, e, d], [a, -d, -e]].filter(c => !(c[0] === a && c[1] === d && c[2] === e)).map(c => vtxTxt(c[0], c[1], c[2]));
          if (new Set(cand).size < 3) continue; return Object.assign({ n, f: x => a * (x - d) * (x - d) + e, win: WIN }, options(vtxTxt(a, d, e), cand));
        }
        return null;
      },
      draw(pl, st) { pl.grid(1); pl.curve(st.f, pl.P.blue, [], 2.6); } }
  ] };

  // ── Potenz- und Wurzelfunktionen ──
  const POWF = [['x²', x => x * x], ['x³', x => x * x * x], ['√x', x => (x < 0 ? NaN : Math.sqrt(x))], ['1 / x', x => (near(x, 0, 1e-6) ? NaN : 1 / x)], ['1 / x²', x => (near(x, 0, 1e-6) ? NaN : 1 / (x * x))], ['x⁴', x => x * x * x * x]];
  addModes('pow', [
    { kind: 'choose', sub: 'Welcher Graph gehört zur angegebenen Gleichung?',
      make(n) { for (let t = 0; t < 300; t++) { const a = n <= 2 ? 1 : pick([1, 1, -1, 0.5, 2]), F = shuffle(POWF).slice(0, n <= 2 ? 3 : 4), w = [-4, 4, -3, 3], s = curveChoice(n, F.map(q => x => a * q[1](x)), w, { capt: 'y = ' + (a === 1 ? '' : a === -1 ? MINUS : fmt(a) + ' · ') + F[0][0] }); if (s) return s; } return null; },
      eq: st => st.capt, draw: curveChoiceDraw },
    { kind: 'click', sub: st => 'Der Graph ist nicht gezeichnet. Klicke auf den Gitterpunkt, durch den er an der Stelle x = ' + fmt(st.x0) + ' geht.',
      make(n) {
        for (let t = 0; t < 400; t++) {
          const e = pick(n <= 2 ? [2, 3] : [2, 3, 0.5, -1, -2]), a = pick(n <= 2 ? [1, -1] : [1, -1, 2, 0.5, -0.5, -2, 4]), x0 = pick(e === 0.5 ? [1, 4] : [-4, -3, -2, -1, 1, 2, 3, 4]), y0 = a * Math.pow(x0, e);
          if (!near(y0, Math.round(y0)) || Math.abs(y0) > 4 || (near(x0, 1) && RND() < 0.7)) continue;
          return { n, f: x => (e === 0.5 ? (x < 0 ? NaN : a * Math.sqrt(x)) : near(x, 0, 1e-6) && e < 0 ? NaN : a * Math.pow(x, e)), a, e, x0, win: WIN, targets: [{ x: x0, y: Math.round(y0) }], miss: [], snap: true, single: true };
        }
        return null;
      },
      eq: st => powTxt(st.a, st.e),
      draw(pl, st) { const T = st.targets[0]; pl.grid(1); if (st.reveal || T.found) pl.curve(st.f, pl.P.gold, [6, 5], 2); pl.seg(st.x0, WIN[2], st.x0, WIN[3], pl.P.muted, 1.2, [3, 4]); clickMarks(pl, st); } }
  ]);

  // ── Exponential- und Logarithmusfunktionen ──
  addModes('exp', [
    { kind: 'choose', sub: 'Welcher Graph gehört zur angegebenen Gleichung?',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const a = pick(n <= 2 ? [1, 2] : [1, 2, 3, 0.5]), b = pick(n <= 2 ? [2, 0.5] : [2, 0.5, 1.5, 3, 0.75]), a2 = pick([1, 2, 3, 4].filter(v => v !== a)), b2 = pick([2, 3, 1.5, 0.5].filter(v => v !== b && v !== 1 / b));
          const C = [x => a * Math.pow(b, x), x => a * Math.pow(1 / b, x), x => a2 * Math.pow(b, x)]; if (n >= 3) C.push(x => a * Math.pow(b2, x));
          const s = curveChoice(n, C, [-3.5, 4.5, -1, 9], { capt: 'y = ' + (a === 1 ? '' : fmt(a) + ' · ') + fmt(b) + 'ˣ' }); if (s) return s;
        }
        return null;
      },
      eq: st => st.capt, draw: curveChoiceDraw },
    { kind: 'est', sub: st => 'Für welches x ist ' + fmt(st.b) + 'ˣ = ' + fmt(st.c) + '? Schätze mit dem Schieber.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const b = pick(n <= 2 ? [2, 3] : [2, 3, 1.5, 10, 5]), c = pick(n <= 2 ? [5, 6, 10, 12, 20, 30] : [3, 5, 7, 12, 20, 30, 50, 75, 100, 200, 500]), truth = Math.log(c) / Math.log(b);
          if (truth < 0.8 || truth > 6.6 || near(truth, Math.round(truth), 0.08)) continue;
          return estStart({ n, b, c, truth, min: 0, max: 7, step: 0.1, val: 0, abs: n <= 3 ? 0.2 : 0.12, dec: 1, hide: n >= 5, win: [-0.6, 7.4, -c * 0.12, c * 1.35] });
        }
        return null;
      },
      draw(pl, st) { const P = pl.P, g = x => Math.pow(st.b, x); pl.grid(1, Math.pow(10, Math.floor(Math.log10(st.c))) * (st.c / Math.pow(10, Math.floor(Math.log10(st.c))) < 3 ? 0.5 : 1));
        pl.seg(-0.6, st.c, 7.4, st.c, P.gold, 1.8, [6, 5]); if (!st.hide || st.checked) pl.curve(g, P.blue, [], 2.6, -0.6, 7.4);
        pl.seg(st.val, 0, st.val, st.c, P.violet, 2.2, st.checked ? [4, 4] : []); pl.dot(st.val, 0, P.violet, 6); if (st.checked) { pl.seg(st.truth, 0, st.truth, st.c, P.green, 2); pl.dot(st.truth, st.c, P.green, 5.5); } } },
    { kind: 'choose', noCanvas: true,
      sub: st => (st.two ? 'Ein Preis steigt zuerst um ' + st.p + ' % und sinkt danach um ' + st.p2 + ' %. Mit welchem Faktor wird er insgesamt multipliziert?' : st.down ? 'Ein Wert nimmt jedes Jahr um ' + st.p + ' % ab. Mit welchem Faktor wird er jedes Jahr multipliziert?' : 'Ein Wert wächst jedes Jahr um ' + st.p + ' %. Mit welchem Faktor wird er jedes Jahr multipliziert?'),
      make(n) {
        for (let t = 0; t < 300; t++) {
          const two = n >= 5 && RND() < 0.5, down = !two && n >= 2 && RND() < 0.5, p = pick(n <= 2 ? [5, 10, 20, 25, 50] : [2, 3.5, 8, 12, 15, 30, 40, 75]), p2 = pick([10, 20, 25, 50]);
          const f = two ? (1 + p / 100) * (1 - p2 / 100) : 1 + (down ? -p : p) / 100, r = v => Math.round(v * 10000) / 10000;
          const cand = (two ? [1 + (p - p2) / 100, (1 + p / 100) * (1 + p2 / 100), 1, (p - p2) / 100, 1 - (p + p2) / 100] : [1 + (down ? p : -p) / 100, p / 100, 1 + p / 10, 1 - p / 1000, 1 + p / 1000, 100 + (down ? -p : p)]).map(r).filter(v => v > 0 && !near(v, r(f)));
          if (new Set(cand).size < 3) continue; const o = options(r(f), cand); return { n, two, down, p, p2: two ? p2 : 0, opts: o.opts.map(v => fmt(v, 4)), ok: o.ok };
        }
        return null;
      } }
  ]);

  // ── Trigonometrische Funktionen ──
  const ANG = [[30, 'π/6'], [45, 'π/4'], [60, 'π/3'], [90, 'π/2'], [120, '2π/3'], [135, '3π/4'], [150, '5π/6'], [180, 'π'], [210, '7π/6'], [225, '5π/4'], [240, '4π/3'], [270, '3π/2'], [300, '5π/3'], [315, '7π/4'], [330, '11π/6']];
  const TRV = [[0, '0'], [0.5, '½'], [-0.5, MINUS + '½'], [Math.SQRT1_2, '√2 / 2'], [-Math.SQRT1_2, MINUS + '√2 / 2'], [Math.sqrt(3) / 2, '√3 / 2'], [-Math.sqrt(3) / 2, MINUS + '√3 / 2'], [1, '1'], [-1, MINUS + '1']];
  const UC = [-2.4, 2.4, -1.5, 1.5];
  function circDraw(pl, st, withPts) {
    const P = pl.P, cx = pl.cx, a = st.deg * Math.PI / 180; pl.seg(UC[0], 0, UC[1], 0, P.axis, 1.4); pl.seg(0, UC[2], 0, UC[3], P.axis, 1.4);
    cx.strokeStyle = P.blue; cx.lineWidth = 2.2; cx.beginPath(); cx.ellipse(pl.X(0), pl.Y(0), pl.X(1) - pl.X(0), pl.Y(0) - pl.Y(1), 0, 0, 7); cx.stroke();
    pl.text('1', pl.X(1) + 9, pl.Y(0) + 11, P.muted, 'center', 11); pl.text('1', pl.X(0) - 9, pl.Y(1) - 8, P.muted, 'center', 11);
    if (withPts) ANG.concat([[0, '0']]).forEach(q => pl.dot(Math.cos(q[0] * Math.PI / 180), Math.sin(q[0] * Math.PI / 180), P.muted, 3.2));
    return a;
  }
  addModes('trig', [
    { kind: 'click', sub: 'Klicke auf den Punkt des Einheitskreises, der zum angegebenen Winkel gehört. Der Winkel wird von der positiven x-Achse aus gegen den Uhrzeigersinn gemessen.', eq: st => 'α = ' + st.lab,          // Winkel in der Formelzeile: ein Text für alle Winkel (Übersetzung)
      make(n) { const q = pick(n <= 2 ? ANG.filter(a => a[0] % 90 === 0 || a[0] < 90) : ANG), rad = n >= 4 && RND() < 0.6, a = q[0] * Math.PI / 180; return { n, deg: q[0], lab: rad ? q[1] : q[0] + '°', win: UC, targets: [{ x: Math.cos(a), y: Math.sin(a) }], miss: [], single: true }; },
      draw(pl, st) { const T = st.targets[0], a = circDraw(pl, st, true); if (st.reveal || T.found) { pl.seg(0, 0, T.x, T.y, pl.P.gold, 1.8, [6, 5]); const cx = pl.cx; cx.strokeStyle = pl.P.gold; cx.lineWidth = 1.6; cx.beginPath(); cx.ellipse(pl.X(0), pl.Y(0), (pl.X(1) - pl.X(0)) * 0.28, (pl.Y(0) - pl.Y(1)) * 0.28, 0, 0, -a, true); cx.stroke(); } clickMarks(pl, st); } },
    { kind: 'choose', sub: 'Wie gross ist der angegebene Wert? Im Bild ist er als farbige Strecke eingezeichnet.', eq: st => st.fn + '(' + st.lab + ')',
      make(n) {
        for (let t = 0; t < 200; t++) {
          const q = pick(n <= 2 ? ANG.filter(a => a[0] <= 180) : ANG), fn = RND() < 0.5 ? 'sin' : 'cos', a = q[0] * Math.PI / 180, v = fn === 'sin' ? Math.sin(a) : Math.cos(a), ok = TRV.find(w => near(w[0], v, 1e-9)); if (!ok) continue;
          const cand = TRV.filter(w => w !== ok && (near(Math.abs(w[0]), Math.abs(v), 1e-9) || RND() < 0.6)).map(w => w[1]); if (cand.length < 3) continue;
          return Object.assign({ n, deg: q[0], fn, v, lab: n >= 4 && RND() < 0.5 ? q[1] : q[0] + '°', win: UC }, options(ok[1], cand));
        }
        return null;
      },
      draw(pl, st) { const P = pl.P, a = circDraw(pl, st, false), x = Math.cos(a), y = Math.sin(a); pl.seg(0, 0, x, y, P.txt, 1.8); pl.seg(x, y, st.fn === 'sin' ? x : 0, st.fn === 'sin' ? 0 : y, P.muted, 1.2, [4, 4]);
        if (st.fn === 'sin') pl.seg(x, 0, x, y, P.orange, 4); else pl.seg(0, y, x, y, P.orange, 4); pl.dot(x, y, P.blue, 5.5); } },
    { kind: 'est', sub: 'Wie lang ist eine Periode der Welle? Schiebe die violette Marke so, dass die Strecke von 0 bis zur Marke genau eine Periode lang ist.',
      make(n) { const b = pick(n <= 2 ? [1, 2, Math.PI / 2] : [0.5, 1, 2, 3, Math.PI / 2, Math.PI, Math.PI / 4, 1.5]), a = pick([1, 2, 3]), d = n <= 3 ? 0 : ri(-1, 1), cos = n >= 4 && RND() < 0.4, truth = 2 * Math.PI / b;
        return estStart({ n, f: x => a * (cos ? Math.cos(b * x) : Math.sin(b * x)) + d, truth, min: 0.5, max: 13.5, step: 0.1, val: 1, abs: n <= 3 ? 0.3 : 0.2, dec: 1, win: [-1, 14, -5, 5] }); },
      draw(pl, st) { const P = pl.P; pl.grid(1); pl.curve(st.f, P.blue, [], 2.6); const br = (x, col, y) => { pl.seg(0, y, x, y, col, 3); pl.seg(0, y - 0.25, 0, y + 0.25, col, 3); pl.seg(x, y - 0.25, x, y + 0.25, col, 3); pl.seg(x, st.win[2], x, st.win[3], col, 1.2, [4, 4]); };
        br(st.val, P.violet, -4.3); if (st.checked) br(st.truth, P.green, -3.6); } }
  ]);

  // ── Umkehrfunktionen ──
  const EQW = [-7.2, 7.2, -4.5, 4.5];                    // gleicher Massstab auf beiden Achsen (Spiegelung an y = x)
  addModes('inv', [
    { kind: 'click', sub: 'Der Punkt P liegt auf dem Graphen von f. Klicke auf den Gitterpunkt, der deshalb auf dem Graphen der Umkehrfunktion liegt.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const P = [ri(-4, 4), ri(-4, 4)], m = pick([-2, -1, -0.5, 0.5, 1, 2, 3]); if (Math.abs(P[0] - P[1]) < 2 || (n <= 2 && (P[0] < 0 || P[1] < 0))) continue;
          return { n, P, f: x => P[1] + m * (x - P[0]), win: EQW, targets: [{ x: P[1], y: P[0] }], miss: [], snap: true, single: true };
        }
        return null;
      },
      draw(pl, st) { const P = pl.P, T = st.targets[0]; pl.grid(1); if (st.reveal || T.found) { pl.curve(x => x, P.gold, [6, 5], 1.8); pl.seg(st.P[0], st.P[1], T.x, T.y, P.muted, 1.2, [4, 4]); }
        pl.curve(st.f, P.muted, [], 2.4); pl.dot(st.P[0], st.P[1], P.blue, 6); pl.lab('P ' + ptTxt(st.P[0], st.P[1]), st.P[0], st.P[1], P.blue, 10, -12); clickMarks(pl, st); } },
    { kind: 'choose', sub: 'Die graue Kurve ist f. Welche der farbigen Kurven ist die Umkehrfunktion von f? Die gestrichelte Gerade ist y = x.',
      make(n) {
        const cb = x => Math.sign(x) * Math.pow(Math.abs(x), 1 / 3);
        const F = [[x => 2 * x + 1, x => (x - 1) / 2], [x => 0.5 * x - 2, x => 2 * x + 4], [x => x * x * x / 4, x => cb(4 * x)], [x => Math.exp(x) - 2, x => (x <= -2 ? NaN : Math.log(x + 2))], [x => (x < 0 ? NaN : Math.sqrt(x) + 1), x => (x < 1 ? NaN : (x - 1) * (x - 1))], [x => Math.pow(2, x), x => (x <= 0 ? NaN : Math.log(x) / Math.LN2)], [x => -x + 3, x => 3.0001 - x]];
        for (let t = 0; t < 300; t++) {
          const q = pick(n <= 2 ? F.slice(0, 3) : F), f = q[0], C = [q[1], x => -f(x), x => f(-x)]; if (n >= 3) C.push(x => { const v = f(x); return near(v, 0, 1e-6) ? NaN : 1 / v; });
          const s = curveChoice(n, C, EQW, { base: f, diag: true }); if (s) return s;
        }
        return null;
      },
      draw: curveChoiceDraw }
  ]);

  // ── Gebrochenrationale Funktionen ──
  addModes('rat', [
    { kind: 'click', sub: 'Klicke auf den Gitterpunkt, in dem sich die beiden Asymptoten der Hyperbel schneiden.',
      make(n) { const a = pick(n <= 2 ? [1, 2, -1, -2] : [1, 2, 3, -1, -2, -3, 0.5, -0.5]), p = ri(-3, 3), q = ri(-2, 2); return { n, a, p, q, f: x => (near(x, p, 1e-6) ? NaN : a / (x - p) + q), win: WIN, targets: [{ x: p, y: q }], miss: [], snap: true, single: true }; },
      draw(pl, st) { const P = pl.P, T = st.targets[0]; pl.grid(1); if (st.reveal || T.found) { pl.seg(st.p, WIN[2], st.p, WIN[3], P.gold, 1.6, [6, 5]); pl.seg(WIN[0], st.q, WIN[1], st.q, P.gold, 1.6, [6, 5]); } pl.curve(st.f, P.blue, [], 2.6); clickMarks(pl, st); } },
    { kind: 'choose', sub: 'Welche Gleichung hat die gezeichnete Hyperbel? Die gestrichelten Geraden sind ihre Asymptoten.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const a = pick(n <= 2 ? [1, 2] : [1, 2, 3, -1, -2]), p = pick([-3, -2, -1, 1, 2, 3]), q = pick([-3, -2, -1, 1, 2, 3]); if (p === q || p === -q) continue;
          const cand = [{ a, p: -p, q }, { a, p, q: -q }, { a: -a, p, q }, { a, p: q, q: p }, { a, p: -p, q: -q }].map(ratTxt);
          return Object.assign({ n, a, p, q, f: x => (near(x, p, 1e-6) ? NaN : a / (x - p) + q), win: WIN }, options(ratTxt({ a, p, q }), cand));
        }
        return null;
      },
      draw(pl, st) { const P = pl.P; pl.grid(1); pl.seg(st.p, WIN[2], st.p, WIN[3], P.muted, 1.2, [5, 4]); pl.seg(WIN[0], st.q, WIN[1], st.q, P.muted, 1.2, [5, 4]); pl.curve(st.f, P.blue, [], 2.6); } },
    { kind: 'choose', noCanvas: true, sub: st => (st.zero ? 'An welcher Stelle hat die Funktion eine Nullstelle?' : 'An welchen Stellen hat die Funktion eine Polstelle?'),
      make(n) {
        for (let t = 0; t < 300; t++) {
          const z = ri(-5, 5), R = shuffle(range(-5, 5, 1).filter(v => v !== z && v !== -z)).slice(0, 2).sort((a, b) => a - b), zero = n >= 3 && RND() < 0.4; if (!z || R.some(v => !v) || R[0] === -R[1]) continue;
          const two = (a, b) => 'x₁ = ' + fmt(a) + ',  x₂ = ' + fmt(b), one = a => 'x = ' + fmt(a), ok = zero ? one(z) : two(R[0], R[1]);
          const cand = zero ? [one(-z), two(R[0], R[1]), two(-R[1], -R[0]), one(R[0])] : [two(-R[1], -R[0]), one(z), one(-z), two(Math.min(z, R[0]), Math.max(z, R[0]))];
          if (new Set(cand.concat([ok])).size < 4) continue;
          return Object.assign({ n, zero, capt: 'f(x) = (' + linTxt(1, -z) + ') / ((' + linTxt(1, -R[0]) + ') · (' + linTxt(1, -R[1]) + '))' }, options(ok, cand));
        }
        return null;
      },
      eq: st => st.capt }
  ]);

  // ── Wachstumsmodelle ──
  const GROW = [['linear', 'Gleiche Zunahme in jedem Schritt.'], ['exponentiell', 'Gleicher Faktor in jedem Schritt.'], ['beschränkt', 'Die Zunahme wird immer kleiner, der Bestand nähert sich einer Schranke.'], ['logistisch', 'Zuerst immer schneller, dann immer langsamer: eine S-Kurve mit Schranke.']];
  addModes('grow', [
    { kind: 'choose', sub: 'Die Punkte zeigen einen Bestand zu den Zeiten 0, 1, 2 … Nach welchem Modell wächst er?',
      make(n) {
        const k = ri(0, n <= 2 ? 1 : 3), S = pick([60, 80, 100]), N = 9, D = [];
        for (let t = 0; t < N; t++) D.push(k === 0 ? 10 + t * (S - 15) / 8 : k === 1 ? S * 0.06 * Math.pow(Math.pow(1 / 0.06, 1 / 8.3), t) : k === 2 ? S - (S - 8) * Math.pow(0.66, t) : S / (1 + 24 * Math.exp(-0.85 * t)));
        return { n, k, D, S, opts: GROW.map(g => g[0]), ok: k, tr: true, win: [-0.8, N - 0.2, -S * 0.1, S * 1.15] };
      },
      after: st => GROW[st.k][1],
      draw(pl, st) { pl.grid(1, 20); st.D.forEach((v, t) => { if (t) pl.seg(t - 1, st.D[t - 1], t, v, pl.P.muted, 1, [3, 3]); }); st.D.forEach((v, t) => pl.dot(t, v, pl.P.blue, 5.5)); } },
    { kind: 'est', sub: st => (st.fall ? 'Der Bestand nimmt ab, aber immer langsamer.' : 'Der Bestand wächst beschränkt: Die Zunahme wird immer kleiner.') + ' Welcher Schranke nähert er sich? Schiebe die violette Linie dorthin.',
      make(n) { const fall = n >= 4 && RND() < 0.4, S = fall ? pick(range(20, 60, 5)) : pick(n <= 2 ? [40, 50, 60, 80] : range(30, 90, 5)), k = pick(n <= 2 ? [0.55, 0.6, 0.65] : [0.6, 0.65, 0.7]), B0 = fall ? S + pick([25, 30, 35, 40]) : pick([5, 10, 15]), N = 12, D = [];
        for (let t = 0; t < N; t++) D.push(S - (S - B0) * Math.pow(k, t));                                     // zwölf Punkte: Der letzte liegt so nahe an der Schranke, dass das Bild zum Ablesen genügt
        return estStart({ n, D, fall, truth: S, min: 0, max: 100, step: 1, val: fall ? 100 : 0, abs: n <= 3 ? 5 : 3, dec: 0, win: [-0.8, 12.2, -10, 108] }); },
      draw(pl, st) { const P = pl.P; pl.grid(1, 20); pl.seg(-0.8, st.val, 12.2, st.val, P.violet, 2.2, st.checked ? [5, 4] : []); if (st.checked) pl.seg(-0.8, st.truth, 12.2, st.truth, P.green, 2);
        st.D.forEach((v, t) => pl.dot(t, v, P.blue, 5.5)); } }
  ]);

  // ── Differentialrechnung ──
  addModes('diff', [
    { kind: 'click', sub: 'Klicke auf alle Wendepunkte des Graphen. Dort wechselt er von einer Linkskurve in eine Rechtskurve oder umgekehrt.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const two = n >= 3 && RND() < 0.6, W = two ? shuffle(range(-3.5, 3.5, 0.5)).slice(0, 2).sort((a, b) => a - b) : [pick(range(-3, 3, 0.5))]; if (two && W[1] - W[0] < 2) continue;
          const b = pick([-1, -0.5, 0.5]), raw = two ? x => x * x * x * x / 12 - (W[0] + W[1]) * x * x * x / 6 + W[0] * W[1] * x * x / 2 + b * x : x => Math.pow(x - W[0], 3) / 3 + b * 3 * (x - W[0]);
          let lo = Infinity, hi = -Infinity; for (let x = -5; x <= 5; x += 0.25) { const v = raw(x); lo = Math.min(lo, v); hi = Math.max(hi, v); }
          const sc = pick([-1, 1]) * 7.6 / (hi - lo), sh = -(hi + lo) / 2 * sc, f = x => raw(x) * sc + sh; if (W.some(w => !inWin(w, f(w), WIN, 0.5))) continue;
          return { n, f, W, win: WIN, targets: W.map(x => ({ x, y: f(x) })), miss: [] };
        }
        return null;
      },
      draw(pl, st) { pl.grid(1); pl.curve(st.f, pl.P.blue, [], 2.6); clickMarks(pl, st); } },
    { kind: 'est', sub: 'Wie gross ist die Steigung des Graphen im Punkt P? Drehe die violette Gerade mit dem Schieber, bis sie den Graphen in P berührt.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const r = shuffle(range(-4, 4, 0.5)).slice(0, 2).sort((a, b) => a - b), a = pick([0.1, 0.15, 0.2, -0.1, -0.15]), c = ri(-1, 1); if (r[1] - r[0] < 2.5) continue;
          const f = n <= 2 ? x => a * 2 * (x - r[0]) * (x - r[0]) + c - 2 * Math.sign(a) : x => a * (x * x * x / 3 - (r[0] + r[1]) * x * x / 2 + r[0] * r[1] * x) + c, x0 = pick(range(-4, 4, 0.5)), y0 = f(x0), m = numD(f, x0);
          if (!inWin(x0, y0, WIN, 0.8) || Math.abs(m) > 3.6 || Math.abs(m) < 0.3 || range(-5.5, 5.5, 0.5).filter(x => inWin(x, f(x), WIN, 0)).length < 12) continue;
          return estStart({ n, f, x0, y0, truth: m, min: -4, max: 4, step: 0.1, val: 0, abs: n <= 3 ? 0.35 : 0.25, dec: 1, win: WIN });
        }
        return null;
      },
      draw(pl, st) { const P = pl.P; pl.grid(1); pl.curve(st.f, P.blue, [], 2.6); if (st.checked) pl.curve(x => st.y0 + st.truth * (x - st.x0), P.green, [], 2);
        pl.curve(x => st.y0 + st.val * (x - st.x0), P.violet, st.checked ? [5, 4] : [], 2.2); pl.dot(st.x0, st.y0, P.orange, 6); pl.lab('P', st.x0, st.y0, P.orange, 10, -12); } },
    { kind: 'choose', sub: 'Die graue Kurve ist f. Welche der farbigen Kurven ist die Ableitung f′?',
      make(n) {
        for (let t = 0; t < 400; t++) {
          const r = shuffle(range(-3, 3, 0.5)).slice(0, 2).sort((a, b) => a - b), a = pick([0.3, 0.4, 0.5, -0.3, -0.4, -0.5]); if (r[1] - r[0] < 2) continue;
          const d = x => a * (x - r[0]) * (x - r[1]), F = x => a * (x * x * x / 3 - (r[0] + r[1]) * x * x / 2 + r[0] * r[1] * x), c = -(F(r[0]) + F(r[1])) / 2, f = x => F(x) + c, s0 = pick([-1.5, 1.5]);
          const C = [d, x => -d(x), x => d(x - s0)]; if (n >= 4) C.push(x => 2 * a * (x - (r[0] + r[1]) / 2));
          const s = curveChoice(n, C, WIN, { base: f }); if (s && range(-5.5, 5.5, 0.25).filter(x => inWin(x, f(x), WIN, 0.2)).length > 14) return s;
        }
        return null;
      },
      draw: curveChoiceDraw }
  ]);

  // ── Integralrechnung ──
  const SGN = ['positiv', 'negativ', 'null'];
  addModes('int', [
    { kind: 'choose', sub: 'Flächen über der x-Achse zählen positiv, Flächen darunter negativ. Ist das Integral über den gefärbten Bereich positiv, negativ oder null?',
      make(n) {
        for (let t = 0; t < 400; t++) {
          const zero = n >= 3 && RND() < 0.25, c = ri(2, 6); let f, a, b;
          if (zero) { const w = pick([1.5, 2, 2.5]), k = pick([-1, 1]), kind = pick(['lin', 'cub', 'sin']); a = c - w; b = c + w; f = kind === 'lin' ? x => k * (x - c) : kind === 'cub' ? x => k * 0.4 * Math.pow(x - c, 3) : x => k * 2.5 * Math.sin(Math.PI * (x - c) / w); }
          else { const r = pick(range(2, 6, 0.5)), k = pick([-1, 1]) * pick([0.5, 0.75, 1]), q = n <= 2 ? 0 : pick([0, 0, 0.15, -0.15]); f = x => k * (x - r) + q * (x - r) * (x - r) * (x - r); a = pick(range(0, r - 0.5, 0.5)); b = pick(range(r + 0.5, 8.5, 0.5)); }
          if (a < -0.5 || b > 9 || range(a, b, 0.25).some(x => Math.abs(f(x)) > 3.8)) continue;
          const I = simpson(f, a, b); if (!zero && (Math.abs(I) < (n <= 3 ? 1.5 : 0.7) || Math.abs(I) > 12)) continue;
          return { n, f, a, b, I: zero ? 0 : I, opts: SGN.slice(), ok: zero ? 2 : I > 0 ? 0 : 1, tr: true, win: [-1, 9.5, -4.3, 4.3] };
        }
        return null;
      },
      after: st => ['Wert des Integrals:', { raw: fmt(st.I, 1) + '.' }],
      draw(pl, st) { const P = pl.P, N = 160, up = [[st.a, 0]], dn = [[st.a, 0]]; for (let i = 0; i <= N; i++) { const x = st.a + (st.b - st.a) * i / N, y = st.f(x); up.push([x, Math.max(0, y)]); dn.push([x, Math.min(0, y)]); } up.push([st.b, 0]); dn.push([st.b, 0]);
        pl.grid(1); pl.poly(up, P.dk ? 'rgba(52,211,153,.3)' : 'rgba(5,150,105,.22)', null); pl.poly(dn, P.dk ? 'rgba(251,146,60,.32)' : 'rgba(234,88,12,.22)', null);
        pl.curve(st.f, P.blue, [], 2.6, Math.max(-1, st.a - 1), Math.min(9.5, st.b + 1)); pl.seg(st.a, 0, st.a, st.f(st.a), P.blue, 1.6); pl.seg(st.b, 0, st.b, st.f(st.b), P.blue, 1.6); } },
    { kind: 'est', sub: st => 'Schiebe die rechte Grenze so, dass die gefärbte Fläche ' + fmt(st.A, 1) + ' Flächeneinheiten gross ist. Ein Häuschen ist eine Flächeneinheit.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const kind = pick(n <= 2 ? ['const', 'lin'] : ['const', 'lin', 'par']), a = ri(0, 2), q = ri(1, 4), m = pick([-0.25, 0.25, 0.5]), p = ri(3, 5), h = ri(3, 5);
          const f = kind === 'const' ? () => q : kind === 'lin' ? x => m * x + q : x => h - 0.25 * (x - p) * (x - p), bs = pick(range(a + 2, 8, 0.5));
          if (range(a, 9, 0.25).some(x => !(f(x) >= 0.4 && f(x) <= 6.4))) continue;
          const A = Math.round(simpson(f, a, bs) * 2) / 2; if (A < 3) continue;
          let lo = a, hi = 9; for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (simpson(f, a, mid) < A) lo = mid; else hi = mid; }          // die Grenze, die genau A ergibt
          const truth = (lo + hi) / 2; if (truth > 8.7) continue;
          return estStart({ n, f, a, A, truth, min: a, max: 9, step: 0.1, val: a, abs: n <= 3 ? 0.3 : 0.2, dec: 1, win: [-1, 9.5, -1, 7.2] });
        }
        return null;
      },
      draw(pl, st) { const P = pl.P, sh = (b, fill) => { const pts = [[st.a, 0]]; for (let i = 0; i <= 80; i++) { const x = st.a + (b - st.a) * i / 80; pts.push([x, st.f(x)]); } pts.push([b, 0]); pl.poly(pts, fill, null); };
        pl.grid(1); sh(st.val, P.fill); pl.curve(st.f, P.blue, [], 2.6); pl.seg(st.a, 0, st.a, st.f(st.a), P.blue, 1.6); pl.seg(st.val, 0, st.val, st.f(st.val), P.violet, 2.4); pl.dot(st.val, 0, P.violet, 6);
        if (st.checked) { pl.seg(st.truth, 0, st.truth, st.f(st.truth), P.green, 2.4); pl.dot(st.truth, 0, P.green, 5.5); } } },
    { kind: 'choose', sub: 'Die graue Kurve ist f. Welche der farbigen Kurven ist eine Stammfunktion F von f? Für sie gilt F′ = f.',
      make(n) {
        for (let t = 0; t < 400; t++) {
          const r = shuffle(range(-3, 3, 0.5)).slice(0, 2).sort((a, b) => a - b), a = pick([0.3, 0.4, 0.5, -0.3, -0.4, -0.5]); if (r[1] - r[0] < 2) continue;
          const f = x => a * (x - r[0]) * (x - r[1]), F0 = x => a * (x * x * x / 3 - (r[0] + r[1]) * x * x / 2 + r[0] * r[1] * x), c = -(F0(r[0]) + F0(r[1])) / 2, F = x => F0(x) + c;
          const C = [F, x => -F(x), x => 2 * a * (x - (r[0] + r[1]) / 2)]; if (n >= 4) C.push(x => F(x - pick([-1.5, 1.5])));
          const s = curveChoice(n, C, WIN, { base: f }); if (s && range(-5.5, 5.5, 0.25).filter(x => inWin(x, f(x), WIN, 0.2)).length > 10) return s;
        }
        return null;
      },
      draw: curveChoiceDraw }
  ]);

  // ── Folgen und Reihen ──
  function seqDraw(T, q0) { return (pl, st) => { const V = T(st), P = pl.P, lo = Math.min.apply(null, V.concat([0])), hi = Math.max.apply(null, V.concat([0])), pad = (hi - lo || 1) * 0.25;
    const q = plot(pl.cx.canvas, [0, V.length + (q0 ? 2 : 1), lo - pad, hi + pad * 2.2]); q.grid(1, Math.pow(10, Math.ceil(Math.log10((hi - lo || 1) / 4))), true);
    V.forEach((v, i) => { q.dot(i + 1, v, P.blue, 6); q.lab(fmt(v), i + 1, v, P.txt, 0, -16, 'center'); }); q.text(st.head, q.W / 2, 24, P.txt, 'center', Math.min(22, q.W / 20), true); }; }
  addModes('seq', [
    { kind: 'choose', sub: 'Die ersten fünf Glieder der Folge sind gegeben (n = 1, 2, 3 …). Welche Formel beschreibt sie?',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const d = pick([2, 3, 4, 5, -2, -3]), c = ri(-4, 6), q = pick([2, 3]), k = pick([1, 2, 3, 5]), sg = (v) => (v ? sgn(v) : '');
          const R = [[linTxt(d, c, 'n'), i => d * i + c], [linTxt(c || 2, d, 'n'), i => (c || 2) * i + d], ['n²' + sg(c), i => i * i + c], [(k === 1 ? '' : k + ' · ') + q + 'ⁿ', i => k * Math.pow(q, i)], [q + 'ⁿ' + sg(c), i => Math.pow(q, i) + c], ['n · (n + 1)', i => i * (i + 1)], [linTxt(d, c + d, 'n'), i => d * i + c + d]];
          const pool = n <= 2 ? [R[0], R[1], R[2], R[6]] : R, ok = pick(pool), T = [1, 2, 3, 4, 5].map(ok[1]), wrong = pool.filter(r => r !== ok && [1, 2, 3, 4, 5].some(i => r[1](i) !== ok[1](i))).map(r => 'aₙ = ' + r[0]);
          if (new Set(wrong).size < 3 || new Set(wrong).has('aₙ = ' + ok[0]) || pool.some(r => r !== ok && [1, 2, 3, 4, 5].every(i => r[1](i) === ok[1](i))) || T.some(v => Math.abs(v) > 999)) continue;
          return Object.assign({ n, T, head: T.map(v => fmt(v)).join('   ') + '   …' }, options('aₙ = ' + ok[0], wrong));
        }
        return null;
      },
      draw: seqDraw(st => st.T) },
    { kind: 'choose', noCanvas: true, sub: 'Wie gross ist die Summe? Die Summanden haben immer denselben Abstand.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const a = ri(1, 9), d = pick(n <= 2 ? [1, 2, 5, 10] : [2, 3, 4, 5, 7]), N = ri(n <= 2 ? 5 : 6, n <= 2 ? 8 : n <= 5 ? 12 : 20), l = a + (N - 1) * d, S = N * (a + l) / 2;
          const cand = [S + d, S - d, S + l, S - a, N * l, (a + l) * N, S + N, (N - 1) * (a + l) / 2, S + 10, S - 10].filter(v => v !== S && v > 0 && near(v, Math.round(v))); if (new Set(cand).size < 3) continue;
          const o = options(S, cand); return { n, capt: a + ' + ' + (a + d) + ' + ' + (a + 2 * d) + ' + … + ' + l, opts: o.opts.map(v => fmt(v)), ok: o.ok, N };
        }
        return null;
      },
      eq: st => st.capt, after: st => ['Anzahl Summanden:', { raw: st.N + '.' }] },
    { kind: 'est', sub: 'Die Folge nähert sich einem Grenzwert. Bestimme ihn aus der Formel oder aus dem Bild und schiebe die violette Linie auf diesen Wert.',
      make(n) {
        for (let t = 0; t < 300; t++) {
          const g = pick(n <= 2 ? [2, 3, 4, 5] : range(1, 6, 0.5)), k = pick([-4, -3, -2, 2, 3, 4]), kind = pick(n <= 2 ? ['inv'] : ['inv', 'frac', 'geo', 'alt']), s = ri(1, 4), N = 12, T = [];
          for (let i = 1; i <= N; i++) T.push(kind === 'inv' ? g + k / i : kind === 'frac' ? (g * i + k) / (i + s) : kind === 'geo' ? g + k * Math.pow(0.7, i) : g + k * Math.pow(-0.7, i));
          if (T.some(v => v < 0.2 || v > 9.6) || Math.abs(T[N - 1] - g) < (kind === 'geo' || kind === 'alt' ? 0 : 0.12)) continue;
          const kk = fmt(Math.abs(k)), capt = 'aₙ = ' + (kind === 'frac' ? '(' + fmt(g) + 'n' + sgn(k) + ') / (n + ' + s + ')' : fmt(g) + (k < 0 ? ' ' + MINUS + ' ' : ' + ') + kk + (kind === 'inv' ? ' / n' : kind === 'geo' ? ' · 0,7ⁿ' : ' · (' + MINUS + '0,7)ⁿ'));
          return estStart({ n, T, capt, truth: g, min: 0, max: 10, step: 0.1, val: 0, abs: n <= 3 ? 0.3 : 0.2, dec: 1, win: [0, 13.4, -0.8, 10.6] });
        }
        return null;
      },
      eq: st => st.capt,
      draw(pl, st) { const P = pl.P; pl.grid(1); pl.seg(0, st.val, 13.4, st.val, P.violet, 2.2, st.checked ? [5, 4] : []); if (st.checked) pl.seg(0, st.truth, 13.4, st.truth, P.green, 2); st.T.forEach((v, i) => pl.dot(i + 1, v, P.blue, 5)); } }
  ]);

  // Fraktale: Teile der nächsten Stufen zählen; Dimension einer Bauregel bestimmen
  const FRF = { koch: { nm: 'die Koch-Kurve', unit: 'Strecken', N: 4, kmax: 3 }, sierp: { nm: 'das Sierpinski-Dreieck', unit: 'Dreiecke', N: 3, kmax: 3 }, carpet: { nm: 'den Sierpinski-Teppich', unit: 'Quadrate', N: 8, kmax: 2 }, dragon: { nm: 'die Drachenkurve', unit: 'Strecken', N: 2, kmax: 5 } };
  function frParts(fig, k) {                                            // Teile der Stufe k: Strecken als [a, b], Dreiecke und Quadrate als Eckenliste
    if (fig === 'koch') { let P = [[0, 0], [1, 0]]; for (let j = 0; j < k; j++) { const Q = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = (b[0] - a[0]) / 3, dy = (b[1] - a[1]) / 3, p1 = [a[0] + dx, a[1] + dy], p2 = [a[0] + 2 * dx, a[1] + 2 * dy], q = [p1[0] + dx / 2 - dy * Math.sqrt(3) / 2, p1[1] + dy / 2 + dx * Math.sqrt(3) / 2]; Q.push(p1, q, p2, b); } P = Q; } return { segs: P.slice(1).map((b, i) => [P[i], b]) }; }
    if (fig === 'dragon') { let P = [[0, 0], [1, 0]]; for (let j = 0; j < k; j++) { const Q = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = (b[0] - a[0]) / 2, dy = (b[1] - a[1]) / 2; Q.push(i % 2 ? [a[0] + dx - dy, a[1] + dy + dx] : [a[0] + dx + dy, a[1] + dy - dx], b); } P = Q; } return { segs: P.slice(1).map((b, i) => [P[i], b]) }; }
    if (fig === 'sierp') { let T = [[[0, 0], [1, 0], [0.5, Math.sqrt(3) / 2]]]; for (let j = 0; j < k; j++) T = [].concat.apply([], T.map(t => { const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = m(t[0], t[1]), bc = m(t[1], t[2]), ca = m(t[2], t[0]); return [[t[0], ab, ca], [ab, t[1], bc], [ca, bc, t[2]]]; })); return { polys: T }; }
    let S = [[0, 0, 1]]; for (let j = 0; j < k; j++) S = [].concat.apply([], S.map(q => { const o = [], t = q[2] / 3; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== 1 || b !== 1) o.push([q[0] + a * t, q[1] + b * t, t]); return o; }));
    return { polys: S.map(q => [[q[0], q[1]], [q[0] + q[2], q[1]], [q[0] + q[2], q[1] + q[2]], [q[0], q[1] + q[2]]]) };
  }
  GAMES.frac = { name: 'Fraktal-Zähler', kind: 'choose', sub: st => 'Hier siehst du ' + st.nm + ' in Stufe ' + st.stg + '. Wie viele ' + st.unit + ' hat die Figur in Stufe ' + (st.stg + st.stp) + '?',
    make(n) {
      const fig = pick(n <= 2 ? ['koch', 'sierp'] : ['koch', 'sierp', 'carpet', 'dragon']), F = FRF[fig], stg = ri(0, Math.min(F.kmax, n <= 3 ? 1 : 2)), stp = n <= 4 ? 1 : pick([1, 2]), N = F.N;
      const ok = Math.pow(N, stg + stp), cand = [Math.pow(N, stg) * 2, Math.pow(N, stg) + N, Math.pow(N, stg + stp + 1), ok + N, ok - N, Math.pow(N + 1, stg + stp), (stg + stp) * N, ok * 2].filter(v => v > 0 && v !== ok);
      const o = options(String(ok), shuffle(cand).map(String).filter((v, i, a) => a.indexOf(v) === i));
      return Object.assign({ n, fig, stg, stp, nm: F.nm, unit: F.unit, N }, o);
    },
    after: st => 'Aus jedem Teil werden ' + st.N + ' neue: Stufe ' + (st.stg + st.stp) + ' hat ' + st.N + '^' + (st.stg + st.stp) + ' = ' + Math.pow(st.N, st.stg + st.stp) + ' ' + st.unit + '.',
    draw(pl, st) {
      const P = pl.P, W = pl.W, H = pl.H, R = frParts(st.fig, st.stg), win = st.fig === 'dragon' ? [-0.55, 1.4, -0.85, 0.55] : st.fig === 'koch' ? [-0.1, 1.1, -0.25, 0.55] : [-0.1, 1.1, -0.08, 1.02];
      const sx = (win[1] - win[0]) / W, sy = (win[3] - win[2]) / H, s = Math.max(sx, sy), cx = (win[0] + win[1]) / 2, cy = (win[2] + win[3]) / 2;
      const q = plot(pl.cx.canvas, [cx - W * s / 2, cx + W * s / 2, cy - H * s / 2, cy + H * s / 2]);
      if (R.segs) R.segs.forEach(g => q.seg(g[0][0], g[0][1], g[1][0], g[1][1], st.fig === 'dragon' ? P.red : P.blue, 2.6));
      else R.polys.forEach(p => q.poly(p, st.fig === 'carpet' ? 'rgba(139,92,246,.55)' : P.fill, st.fig === 'carpet' ? P.violet : P.blue, 1.4));
    } };
  addModes('frac', [
    { kind: 'choose', sub: st => 'Jedes Quadrat wird in ' + st.sq + ' × ' + st.sq + ' Teile zerlegt, ' + st.N + ' davon bleiben (links Stufe 1, rechts Stufe 2). Welche fraktale Dimension hat die Grenzfigur?',
      make(n) {
        for (let t = 0; t < 200; t++) {
          const s = pick(n <= 3 ? [2, 3] : [2, 3, 4]), N = ri(2, s * s - 1), D = Math.log(N) / Math.log(s), cells = shuffle(Array.from({ length: s * s }, (_, i) => i)).slice(0, N).sort((a, b) => a - b);
          const f = v => fmt(v, 3), cand = [N / s, Math.log(s) / Math.log(N), Math.log(N) / Math.log(s * s), Math.log(N + 1) / Math.log(s), Math.log(N - 1) / Math.log(s), N / (s * s) * 2].filter(v => isFinite(v) && v > 0).map(f).filter(v => v !== f(D));
          if (new Set(cand).size < 3) continue;
          return Object.assign({ n, sq: s, N, D, cells }, options(f(D), cand.filter((v, i, a) => a.indexOf(v) === i)));
        }
        return null;
      },
      after: st => 'D = log ' + st.N + ' / log ' + st.sq + ' ≈ ' + fmt(st.D, 3) + ': ' + st.N + ' Kopien, jede mit dem Faktor 1/' + st.sq + '.',
      draw(pl, st) {
        const P = pl.P, W = pl.W, H = pl.H, side = Math.min(W * 0.4, H * 0.8), y0 = (H - side) / 2, cx = pl.cx, s = st.sq, C = st.cells.map(i => [i % s, Math.floor(i / s)]);
        const box = (x0, k) => { const c = side / Math.pow(s, k); cx.strokeStyle = P.axis; cx.lineWidth = 1; cx.strokeRect(x0, y0, side, side); cx.fillStyle = 'rgba(139,92,246,.6)';
          (k === 1 ? C : [].concat.apply([], C.map(a => C.map(b => [a[0] * s + b[0], a[1] * s + b[1]])))).forEach(p => cx.fillRect(x0 + p[0] * c, y0 + p[1] * c, c, c)); };
        box(W * 0.06, 1); box(W * 0.54, 2);
      } }
  ]);

  // Mathematische Muster (tr92): Einmaleins auf dem Kreis (k ↦ m·k modulo N) und Spirograph (Umläufe bis zum Schliessen)
  const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
  GAMES.pat = { name: 'Muster-Detektiv', kind: 'choose', sub: st => 'Auf dem Kreis liegen die Zahlen 0 bis ' + (st.pts - 1) + '. Mit welcher Zahl wird ' + st.k + ' beim Faktor ' + st.m + ' verbunden?',
    make(n) {
      for (let t = 0; t < 200; t++) {
        const pts = pick(n <= 2 ? [10, 12] : n <= 5 ? [10, 12, 20, 24] : [24, 30, 36, 50]), m = ri(2, n <= 3 ? 3 : 9), k = ri(1, pts - 1), mk = m * k;
        if ((n >= 3 && mk < pts) || mk % pts === k) continue;
        const ok = mk % pts, cand = [mk, (ok + 1) % pts, (ok + pts - 1) % pts, (k + m) % pts, (mk + k) % pts, pts - ok, Math.floor(mk / pts)].filter(v => v !== ok);
        if (new Set(cand).size < 3) continue;
        return Object.assign({ n, pts, m, k, mk }, options(String(ok), cand.map(String).filter((v, i, a) => a.indexOf(v) === i)));
      }
      return null;
    },
    after: st => st.m + ' · ' + st.k + ' = ' + st.mk + (st.mk >= st.pts ? '; modulo ' + st.pts + ' bleibt ' + (st.mk % st.pts) : '') + '.',
    draw(pl, st) {
      const P = pl.P, W = pl.W, H = pl.H, s = 1.3, a = W >= H ? s * W / H : s, b = W >= H ? s : s * H / W, q = plot(pl.cx.canvas, [-a, a, -b, b]);
      const N = st.pts, pt = v => [Math.cos(2 * Math.PI * v / N), Math.sin(2 * Math.PI * v / N)];
      for (let j = 0; j < N; j++) { const a = pt(j), b = pt((st.m * j) % N); if (j !== (st.m * j) % N && j !== st.k) q.seg(a[0], a[1], b[0], b[1], 'rgba(120,130,150,.35)', 1); }
      for (let j = 0; j < N; j++) { const a = pt(j); q.dot(a[0], a[1], j === st.k ? P.red : P.blue, j === st.k ? 6 : 3.5); if (N <= 30 || j % 5 === 0) q.text(String(j), q.X(a[0] * 1.13), q.Y(a[1] * 1.13), j === st.k ? P.red : P.txt, 'center', 12, j === st.k); }
    } };
  addModes('pat', [
    { kind: 'choose', sub: st => 'Ein Rad mit dem Radius r = ' + st.r + ' rollt innen in einem Ring mit dem Radius R = ' + st.R + '. Nach wie vielen Umläufen schliesst sich die Kurve?',
      make(n) {
        for (let t = 0; t < 200; t++) {
          const R = ri(3, n <= 3 ? 8 : 16), r = ri(n <= 2 ? 2 : 1, R - 1), g = pgcd(R, r);
          if (n >= 4 && g === 1 && Math.random() < 0.6) continue;
          const ok = r / g, cand = [r, R / g, g, R, ok + 1, R - r].filter(v => v > 0 && v !== ok);
          if (new Set(cand).size < 3) continue;
          return Object.assign({ n, R, r, g, tn: ok }, options(String(ok), cand.map(String).filter((v, i, a) => a.indexOf(v) === i)));
        }
        return null;
      },
      after: st => 'ggT(' + st.R + ', ' + st.r + ') = ' + st.g + ': Das Rad läuft ' + st.r + ' : ' + st.g + ' = ' + st.tn + '-mal um, und die Kurve hat ' + st.R + ' : ' + st.g + ' = ' + (st.R / st.g) + ' Zacken.',
      draw(pl, st) {
        const P = pl.P, W = pl.W, H = pl.H, a = W / Math.min(W, H) * st.R * 1.08, b = H / Math.min(W, H) * st.R * 1.08, q = plot(pl.cx.canvas, [-a, a, -b, b]);
        const R = st.R, r = st.r, d = r * 0.75, w = (R - r) / r, T = 2 * Math.PI * r / st.g, pts = [];
        for (let i = 0; i <= 1600; i++) { const th = T * i / 1600; pts.push([(R - r) * Math.cos(th) + d * Math.cos(w * th), (R - r) * Math.sin(th) - d * Math.sin(w * th)]); }
        const c = pl.cx; c.beginPath(); c.arc(q.X(0), q.Y(0), q.X(R) - q.X(0), 0, 7); c.strokeStyle = P.axis; c.lineWidth = 1.5; c.stroke();
        c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(q.X(p[0]), q.Y(p[1])) : c.moveTo(q.X(p[0]), q.Y(p[1])))); c.strokeStyle = P.blue; c.lineWidth = 2; c.stroke();
        c.beginPath(); c.arc(q.X(R - r), q.Y(0), q.X(r) - q.X(0), 0, 7); c.strokeStyle = P.green || P.red; c.lineWidth = 2; c.stroke();
      } }
  ]);

  // ───────────────────────── Fenster und Ablauf ─────────────────────────
  const TILE = { intro: 'Funktionen: Einführung', func: 'Funktionen: Werkzeug', lin: 'Lineare Funktionen', quad: 'Quadratische Funktionen', pow: 'Potenz- und Wurzelfunktionen', exp: 'Exponential- und Logarithmusfunktionen',
    trig: 'Trigonometrische Funktionen', inv: 'Umkehrfunktionen', rat: 'Gebrochenrationale Funktionen', grow: 'Wachstumsmodelle', diff: 'Differentialrechnung', int: 'Integralrechnung', seq: 'Folgen und Reihen', set: 'Mengen und Intervalle',
    alg: 'Algebra', cx: 'Komplexe Zahlen', logic: 'Aussagenlogik', geo: 'Geometrie (2D)', sim: 'Ähnlichkeit', '3d': '3D-Raum', vec2: 'Vektoren in der Ebene', stat: 'Wahrscheinlichkeit & Statistik', prob: 'Statistik und Stochastik rechnen',
    reg: 'Regression und Korrelation', fin: 'Finanzmathematik', invest: 'Investitionsrechnung', lo: 'Lineare Optimierung', frac: 'Fraktale', pat: 'Mathematische Muster' };
  const ORDER = ['intro', 'func', 'lin', 'quad', 'pow', 'exp', 'trig', 'inv', 'rat', 'grow', 'diff', 'int', 'seq', 'set', 'alg', 'cx', 'logic', 'geo', 'sim', '3d', 'vec2', 'stat', 'prob', 'reg', 'fin', 'invest', 'lo', 'frac', 'pat'];
  const nameOf = e => (GAMES[e] ? GAMES[e].name : '');
  let ov = null, cv = null, cur = '', spec = null, st = null, openedAt = 0;      // spec: der Aufgabentyp des laufenden Levels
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
.egg-opts.wide{grid-template-columns:repeat(auto-fit,minmax(240px,1fr));}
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
  // Auswahl «Anderes Spiel»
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
    env = env || curEnv(); if (!GAMES[env]) env = 'quad';
    if (!ov) build();
    cur = env; if (!ov.classList.contains('open')) openedAt = Date.now(); ov.classList.add('open');
    const m = $('g2-more'); m.innerHTML = ''; m.appendChild(moreRow(env));
    start();
  }
  const api = { el, msg, update: () => update(), rebuild: () => { ctl(); update(); } };
  function start() {
    // Aufgabentyp: der Reihe nach, von Level zu Level ein anderer. Schwierigkeit d: wächst bei mehreren Typen langsamer als das Level,
    // damit jeder Typ zuerst leicht vorkommt (bei 4 Typen: Level 1–2 → 1, 3–4 → 2, 5–6 → 3 …).
    const n = Math.max(1, LV[cur] || 1), M = modesOf(GAMES[cur]), d = M.length <= 2 ? n : 1 + Math.floor((n - 1) * 2 / M.length); st = null; spec = M[(n - 1) % M.length];
    for (let t = 0; t < 5 && !st; t++) st = spec.make(d); if (!st) st = spec.make(1); if (!st) { close(); return; }
    st.n = n; st.d = d; st.hints = 0; st.solved = false; st.checked = false; st.reveal = false;
    $('g2-ttl').textContent = GAMES[cur].name; $('g2-lvl').textContent = 'Level ' + n;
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
      const g = el('div', 'egg-opts' + (st.opts.some(t => String(t).length > 13) ? ' wide' : '')); if (!st.tr) g.setAttribute('translate', 'no');          // st.tr: Antworten sind Wörter (werden übersetzt), sonst Formeln und Zahlen
      st.opts.forEach((t, i) => { const b = el('button', st.solved && i === st.ok ? 'ok' : '', t); b.type = 'button'; b.disabled = !!(st.off && st.off[i]) || (st.solved && i !== st.ok);
        b.onclick = () => { if (st.solved) return; if (i === st.ok) win(); else { (st.off || (st.off = {}))[i] = true; msg('Noch nicht.'); ctl(); } }; g.appendChild(b); });
      c.appendChild(g);
    } else if (spec.kind === 'est') {
      const g = el('div', 'egg-est'), r = el('input'), v = el('span', 'egg-v', fmt(st.val, st.dec)); v.setAttribute('translate', 'no');
      r.type = 'range'; r.min = st.min; r.max = st.max; r.step = st.step; r.value = st.val; r.setAttribute('aria-label', GAMES[cur].name);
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
    else if (spec.kind === 'choose') { const w = st.opts.map((o, i) => i).filter(i => i !== st.ok && !(st.off && st.off[i]));
      if (spec.tipText && (st.hints === 1 || w.length <= 1)) { st.reveal = true; msg(spec.tipText); update(); if (w.length <= 1) $('g2-hint').disabled = true; }          // eigener Tipp zuerst (bei nur zwei Antworten der einzige)
      else { if (w.length > 1) { (st.off || (st.off = {}))[pick(w)] = true; msg('Tipp: Eine falsche Antwort ist gestrichen.'); ctl(); } if (w.length <= 2) $('g2-hint').disabled = true; } }
    else if (spec.kind === 'est') {            // Bereich um den richtigen Wert, zufällig verschoben (stimmt auch für negative Werte)
      const g = st.step * 5, w = Math.max(st.abs * 3, g), o = (RND() - 0.5) * w, lo = Math.max(st.min, Math.floor((st.truth - w + o) / g) * g), hi = Math.min(st.max, Math.ceil((st.truth + w + o) / g) * g);
      msg('Tipp: Der Wert liegt zwischen ' + fmt(lo, st.dec) + ' und ' + fmt(hi, st.dec) + '.'); $('g2-hint').disabled = true; }
    else if (spec.kind === 'click') { if (st.single) { st.reveal = true; msg(spec.tipText || 'Tipp: Die gestrichelte Linie hilft dir.'); } else msg('Tipp: Es sind ' + st.targets.length + ' Punkte.'); $('g2-hint').disabled = true; update(); }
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
    const E = eggs(), e = curEnv(); b.style.display = E && E.enabled() && GAMES[e] ? '' : 'none';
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

  window.EGAMES = { open, close, GAMES, ORDER, TILE, nameOf, modesOf, isOpen, _mode: () => spec, _shape: k => SHAPES[k], _solve: solve, _st: () => st, _cur: () => cur, _rnd: f => { RND = f || Math.random; }, _fitHits: fitHits, _lv: () => LV, _setLv: (e, n) => { LV[e] = n; } };
})();
