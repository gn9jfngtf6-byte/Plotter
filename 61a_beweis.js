// ═══════════════════════════════════════════════════════════════════
// 61a_beweis.js — Baustein «Beweis im Bild»: oben ein Bild, darunter die Beweisrechnung Zeile für Zeile
//
// Ein Beweis ist eine Beschreibung P:
//   steps [{ n Name, s Formel (Rich-Text), op Randnotiz, ids [Flächen], hue Farbe, t Satz zum Bild }]
//         In s markiert \mk{id}{…} einen Teil der Formel, der zu einer Fläche gehört (Zeigen und Klicken).
//         Zeilen, die mit «=» beginnen, werden um die Breite von P.pre eingerückt (Gleichheitszeichen untereinander).
//   scroll: lange Rechnung, auch im breiten Fenster wie im Beamer scrollen (Bild oben fest, höchstens picMax der Höhe; fzK Schriftgrösse ausser im Beamer);  res, resName   Ergebnis (eingerahmt) und sein Name;  sep  nach dieser Zeile (oder diesen Zeilen: Liste) steht eine Trennlinie;  hc {id: Farbe}
//   Schritt zusätzlich: box (Zwischenergebnis eingerahmt), pre (eigene Einrückung für Zeilen mit «=» am Anfang)
//   pic { fit(R, st, C) → { q Güte (1 = gut), h nötige Höhe }, draw(S, R, st, on, C, hit) }   Bild zum Schritt st
// Prf.scene baut alles: Aufteilung, gewählte Zeile hinterlegt, Satz dazu, Klickflächen S.prfHit
// ({ b: [x0, y0, x1, y1], st, k: 'z' Zeile | 't' Teil der Formel (id) | 'a' Fläche im Bild (zs: Zeilen) }).
// Im Beamer und auf dem Handy (C.scrollMode) bleibt das Bild stehen, nur die Rechnung wird gescrollt
// (S.prfView, S.prfMax, S.prfNew); im Beamer (C.beam) fehlt der Satz, dort erklärt die Lehrperson.
// Prf.gridPic macht aus Rechtecken, die in Zellen zerlegt sind, ein Bild oder eine bildliche Gleichung.
// Genutzt von 61b_dif_prod.js (Produktregel) und 132_beweise.js (Kachel «Beweise im Bild»).
// ═══════════════════════════════════════════════════════════════════

const Prf = (function () {
  const HC = { b: ST_B, g: ST_G, o: ST_O, r: ST_R, v: ST_V, t: ST_T, n: '#5b6478' };
  const sz = s => (typeof finRichSize === 'function' ? finRichSize(s, 10) : { w: String(s).replace(/\\[a-zA-Z]+|[{}^_]/g, '').length * 6, a: 8, d: 3, h: 11 });   // Masse bei Schriftgrösse 10
  const tr = t => (typeof statTr === 'function' ? statTr(t) : t);
  const sum = L => L.reduce((a, b) => a + b, 0);
  const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const ind = q => (q.ind !== undefined ? !!q.ind : /^\s*=/.test(q.s));
  const isSep = (P, i) => (Array.isArray(P.sep) ? P.sep.indexOf(i) >= 0 : i === P.sep);   // Trennlinie nach Zeile i
  // Text umbrechen (Breite max in Pixeln, Schrift size); übersetzt wird vorher
  // Breiten werden einmal bei Grösse 100 gemessen und gemerkt (sonst zehntausende Messungen pro Bild: Scrollen ruckelt); neue Schrift → neu messen
  const WC = new Map(); let wcSig = '';
  function wrap(t, size, max) {
    const meas = s => { try { if (typeof ctx !== 'undefined' && ctx && ctx.measureText) {
      const sig = ST_FONT + '|' + (typeof document !== 'undefined' && document.fonts ? document.fonts.status + document.fonts.size : ''); if (sig !== wcSig) { WC.clear(); wcSig = sig; }
      let w = WC.get(s); if (w === undefined) { ctx.save(); ctx.font = '100px ' + ST_FONT; w = ctx.measureText(s).width; ctx.restore(); WC.set(s, w); }
      return w * size / 100; } } catch (e) {} return s.length * size * 0.52; };
    const out = []; let cur = '';
    String(t).split(/\s+/).forEach(w => { const c = cur ? cur + ' ' + w : w; if (cur && meas(c) > max) { out.push(cur); cur = w; } else cur = c; });
    if (cur) out.push(cur); return out;
  }
  // geschweifte Klammer von (x1,y1) nach (x2,y2), Spitze in Richtung (nx,ny)
  function brace(S, x1, y1, x2, y2, nx, ny, a) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 4) return;
    a = Math.min(a, L / 4); const dx = (x2 - x1) / L, dy = (y2 - y1) / L, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, P = (x, y, u, v) => [x + nx * v + dx * u, y + ny * v + dy * u];
    const pts = [], arc = (cx, cy, u0, v0, u1, v1, k) => { for (let i = 0; i <= 6; i++) { const t = i / 6, u = u0 + (u1 - u0) * t, v = v0 + (v1 - v0) * (k ? Math.sin(t * Math.PI / 2) : 1 - Math.cos(t * Math.PI / 2)); pts.push(P(cx, cy, u, v)); } };
    arc(x1, y1, 0, 0, a * 0.5, a * 0.5, true); pts.push(P(mx, my, -a * 0.5, a * 0.5)); arc(mx, my, -a * 0.5, a * 0.5, 0, a, false);
    arc(mx, my, 0, a, a * 0.5, a * 0.5, true); pts.push(P(x2, y2, -a * 0.5, a * 0.5)); arc(x2, y2, -a * 0.5, a * 0.5, 0, 0, false);
    S.poly(pts, { col: 'T', lw: 1.2 });
  }
  const tag = (S, x, y, k, col, r) => { S.circ(x, y, r, { fill: '#ffffff', stroke: col, lw: 1.6 }); S.text(x, y + 0.5, String(k), { size: r * 1.15, col, al: 'c', bs: 'm', bold: true, notr: true, fix: true }); };
  const marksOf = P => { const o = []; P.steps.forEach(q => { const re = /\\mk\{([^{}]*)\}/g; let m; while ((m = re.exec(q.s))) if (o.indexOf(m[1]) < 0) o.push(m[1]); }); return o; };
  // Zustand prüfen: Schritt und angeklickter Teil der Formel
  function clean(P, s) {
    const d = { st: 0, hl: null };
    if (s && typeof s === 'object') { const st = Number(s.st); if (Number.isInteger(st) && st >= 0 && st < P.steps.length) d.st = st; if (typeof s.hl === 'string' && marksOf(P).indexOf(s.hl) >= 0) d.hl = s.hl; }
    return d;
  }
  function hit(S, x, y) { for (const q of (S && S.prfHit) || []) if (x >= q.b[0] && x <= q.b[2] && y >= q.b[1] && y <= q.b[3]) return q; return null; }

  // ── Szene ──
  function scene(S, W, H, C, P) {
    scene0(S, W, H, C, P);
    if (!S.prfView) return;
    // Beamer/Handy: nur die Rechnung (zwischen Bild und Satz) wird um C.scroll verschoben und auf ihren Bereich beschnitten
    const [vy0, vy1] = S.prfView, mx = Math.max(0, S.prfHv - vy1); S.prfMax = mx;
    let sc = Math.max(0, Math.min(mx, +C.scroll || 0));
    const row = S.prfHit.find(q => q.k === 'z' && q.st === (C.pp || {}).st);
    if (C.follow && row && (row.b[1] - sc < vy0 || row.b[3] - sc > vy1)) { sc = Math.max(0, Math.min(mx, row.b[1] - vy0 - (vy1 - vy0 - (row.b[3] - row.b[1])) / 2)); S.prfNew = sc; }   // gewählte Zeile ins Blickfeld
    const dy = -sc, A = S.p.slice(0, S.prfSplit), F = S.p.slice(S.prfSplit, S.prfText), T = S.p.slice(S.prfText);
    F.forEach(p => { ['y', 'y1', 'y2'].forEach(k => { if (typeof p[k] === 'number') p[k] += dy; }); if (p.pts) p.pts = p.pts.map(q => [q[0], q[1] + dy]); });
    (S.hl || []).forEach(h => { if (h.box && /^z\d+$|^res$/.test(h.id)) { h.box = [h.box[0], Math.max(vy0, h.box[1] + dy), h.box[2], Math.min(vy1, h.box[3] + dy)]; } });
    S.hl = (S.hl || []).filter(h => !h.box || h.box[3] > h.box[1]);
    S.prfHit = S.prfHit.map(q => (q.k === 'z' || q.k === 't' ? Object.assign({}, q, { b: [q.b[0], Math.max(vy0, q.b[1] + dy), q.b[2], Math.min(vy1, q.b[3] + dy)] }) : q)).filter(q => q.b[3] > q.b[1]);
    // Reihenfolge: Rechnung, darüber Abdeckungen (Hintergrund) über und unter ihrem Bereich, dann Bild und Satz
    S.p.length = 0; F.concat([{ t: 'rect', x: 0, y: 0, w: W, h: vy0, fill: 'W' }, { t: 'rect', x: 0, y: vy1, w: W, h: H - vy1, fill: 'W' }], A, T).forEach(p => S.p.push(p));
    if (mx > 0) { const vh = vy1 - vy0, bh = Math.max(24, vh * vh / (vh + mx)), by = vy0 + sc / mx * (vh - bh); S.rect(W - 7, vy0, 5, vh, { fill: 'G', a: 0.5 }); S.rect(W - 7, by, 5, bh, { fill: 'M', a: 0.8 }); }
    S.line(0, vy0, W, vy0, { col: 'G', lw: 1 }); S.line(0, vy1, W, vy1, { col: 'G', lw: 1 });
  }
  function scene0(S, W, H, C, P) {
    const ST = P.steps, N = ST.length, pp = C.pp || {}, st = Math.max(0, Math.min(N - 1, pp.st | 0)), cur = ST[st], fs = C.fs;
    const ids = pp.hl ? [pp.hl] : cur.ids, on = id => ids.indexOf(id) >= 0;
    const CC = Object.assign({}, C, { M: Math.min(W, H), flMax: fs * (C.beam ? 1.35 : 1.2) });
    // Rechnung: Masse der Zeilen bei Grösse 10, Schriftgrösse fz, die in ein Rechteck R passt
    const sp = q => ({ w: q.w, h: q.a + q.d, a: q.a, d: q.d });
    const rows = ST.map(q => sp(sz(q.s))), opW = Math.max(0, ...ST.map(q => (q.op ? sz('\\text{' + q.op + '}').w : 0)));
    const pre = P.pre ? sz(P.pre).w : 0, preOf = q => (q.pre ? sz(q.pre).w : pre), lineW = i => (ind(ST[i]) ? preOf(ST[i]) : 0) + rows[i].w, noOp = W < 640, gap = i => (isSep(P, i) ? 1.4 : 1.0);
    const maxW = Math.max(...ST.map((q, i) => lineW(i))) + (noOp ? 4 : opW * 0.8 + 24);   // schmal: ohne Randnotizen
    const resS = P.res || '', resM = resS ? sp(sz(resS)) : null;
    const tsz = k => Math.max(11, k * 0.85);
    // Satz zur Zeile: rechts neben der Rechnung, wenn dort genug Platz ist, sonst darunter
    const sideW = (k, R) => R.w - maxW * k / 10 - k * 1.5, side = (k, R) => sideW(k, R) >= Math.max(240, 15 * tsz(k));
    const txtLines = (size, R, q) => wrap(tr((q || cur).t), tsz(size), (side(size, R) ? sideW(size, R) : R.w) - size * 1.6);
    const tmax = (k, R) => Math.max(...ST.map(q => txtLines(k, R, q).length));             // längster Satz: Aufteilung bleibt beim Blättern gleich
    const textH = (k, R) => tmax(k, R) * tsz(k) * 1.3 + tsz(k) * 1.9;
    const formH = k => { const f = k / 10; let h = 0; rows.forEach((r, i) => { h += r.h * f + k * gap(i); }); return h + (resM ? resM.h * f + k * 1.6 : 0); };   // Höhe der Rechnung ohne Satz
    const need = (k, R) => { const h = formH(k); return side(k, R) ? Math.max(h, textH(k, R)) : h + k * 1.4 + textH(k, R); };
    const geoC = R => { let fz = Math.min(fs * 1.5, 10 * (R.w - fs) / maxW); for (let k = 0; k < 40 && need(fz, R) > R.h && fz > 8; k++) fz *= 0.95; return fz; };
    // Aufteilung: Bild oben, Rechnung darunter; gewählt wird die Höhe mit dem besten Verhältnis von Bild und Formeln
    const pad = Math.round(Math.min(W, H) * 0.025) + 6; let best = null;
    if (!(C.scrollMode && !C.exp)) [0.36, 0.42, 0.48, 0.54].forEach(q => {   // mit Scrollen (Beamer, Handy, lange Rechnung) wird die Aufteilung unten eigens bestimmt
      const RP = { x: pad, y: pad, w: W - 2 * pad, h: (H - 3 * pad) * q }, RC = { x: pad, y: RP.y + RP.h + pad, w: W - 2 * pad, h: (H - 3 * pad) * (1 - q) };
      const fz = geoC(RC), sc = Math.min(fz / (fs * 1.2), ...ST.map((s, i) => P.pic.fit(RP, i, CC).q));
      if (!best || sc > best.sc) best = { RP, RC, fz, sc };
    });
    // Beamer und Handy: Bild oben fest und gross, Satz unten fest, dazwischen die Rechnung gross – nur sie wird gescrollt
    let SX = null;
    if (C.scrollMode && !C.exp) {
      // Im Beamer erklärt die Lehrperson: kein Satz unten, die Rechnung bekommt den Platz
      const beam = !!C.beam, fz = Math.min(fs * (beam ? 1.5 : P.fzK || 1.5), 10 * (W - 3 * pad - fs) / maxW), ts = Math.max(12, fs * 0.8);
      const th = beam ? 0 : Math.max(...ST.map(q => wrap(tr(q.t), ts, W - 2 * pad - ts * 2).length)) * ts * 1.3 + ts * 1.9;
      const minV = Math.max(...rows.map(r => r.h)) * fz / 10 + fz * 1.6;     // mindestens eine Zeile der Rechnung sichtbar
      // Bildstreifen so hoch, wie das Bild dieses Schritts braucht (kein leerer Platz darüber und darunter)
      const hb = Math.max(H * 0.22, Math.min(P.pic.fit({ x: pad, y: pad, w: W - 2 * pad, h: 1e5 }, st, CC).h, P.picMax ? H * P.picMax : 1e5, H - th - minV - 3 * pad));
      const RP = { x: pad, y: pad * 0.5, w: W - 2 * pad, h: hb }, vy0 = RP.y + hb + pad * 0.6, vy1 = beam ? H - pad * 0.5 : H - th - pad * 2;
      const RC = { x: pad, y: vy0 + fz * 0.4, w: W - 2 * pad, h: formH(fz) };
      best = { RP, RC, fz };
      SX = { vy0, vy1, ts, th, beam }; S.prfView = [vy0, vy1]; S.prfHv = RC.y + RC.h + pad;
    }
    // LaTeX-Export: nur das Bild (die Rechnung liefert «LaTeX (Rechenweg)» als align*)
    const RP = C.exp ? { x: pad, y: pad, w: W - 2 * pad, h: H - 2 * pad } : best.RP, RC = best.RC;
    S.prfHit = [];
    P.pic.draw(S, RP, st, on, CC, (b, to, zs) => S.prfHit.push({ b, st: to, k: 'a', zs }));
    { const ar = q => (q.b[2] - q.b[0]) * (q.b[3] - q.b[1]); S.prfHit.sort((a, b) => ar(a) - ar(b)); }   // kleinste Fläche zuerst
    if (C.exp) return;
    // ── Rechnung ──
    const fz = best.fz, sd0 = !SX && side(fz, RC), RX = sd0 ? RC.x + maxW * fz / 10 + fz * 0.5 : RC.x + RC.w;   // rechter Rand der Rechnung
    const f = fz / 10, x0 = RC.x + fz * 0.5, xEq = x0 + pre * f, xr = RX - fz * 0.3;
    S.prfSplit = S.p.length;                                               // ab hier: Rechnung (scrollt)
    let y = SX ? RC.y + fz * 0.3 : RC.y + Math.max(0, (RC.h - need(fz, RC)) / 2) + fz * 0.3;
    const TH = [];
    ST.forEach((q, i) => {
      const r = rows[i], top = y, yb_ = y + r.a * f, bot = y + r.h * f, sel = i === st;
      const bx = [RC.x, top - fz * 0.3, RX, bot + fz * 0.3];
      if (sel) { S.rect(bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1], { fill: q.hue, a: 0.13 }); S.rect(bx[0], bx[1], fz * 0.25, bx[3] - bx[1], { fill: q.hue, a: 0.9 }); }
      // Teile der Formel (\mk{Fläche}{…}): Zeigen/Klicken hebt die Fläche hervor; der angeklickte Teil ist hinterlegt
      const xs = ind(q) ? (q.pre ? x0 + preOf(q) * f : xEq) : x0, M = typeof finRichMarks === 'function' && typeof ctx !== 'undefined' ? finRichMarks(q.s, fz) : null;
      if (M) M.marks.forEach(m => {
        const yb0 = bot - M.d + m.y, tb = [xs + m.x, yb0 - m.a, xs + m.x + m.w, yb0 + m.d];
        if (sel && pp.hl === m.id) S.rect(tb[0] - 2, tb[1] - 2, tb[2] - tb[0] + 4, tb[3] - tb[1] + 4, { fill: (P.hc && P.hc[m.id]) || q.hue, a: 0.22 });
        TH.push({ b: tb, st: i, k: 't', id: m.id });
      });
      S.rich(xs, bot, q.s, { size: fz, col: 'T', al: 'l', bs: 'b', bold: false, fix: true });
      if (q.box) S.rect(xs - fz * 0.28, top - fz * 0.2, r.w * f + fz * 0.56, bot - top + fz * 0.4, { stroke: 'T', lw: 1.2 });   // Zwischenergebnis eingerahmt
      if (q.op && !noOp) S.rich(xr, yb_ - fz * 0.3, '\\text{' + q.op + '}', { size: fz * 0.8, col: 'M', al: 'r', bs: 'm', fix: true });
      shlBox(S, 'z' + i, bx[0], bx[1], bx[2], bx[3]); S.prfHit.push({ b: bx, st: i, k: 'z' });
      y = bot + fz * gap(i);
      if (isSep(P, i)) S.line(RC.x + fz * 0.3, bot + fz * 0.7, RX - fz * 0.3, bot + fz * 0.7, { col: 'G', lw: 1 });
    });
    { const ar = q => (q.b[2] - q.b[0]) * (q.b[3] - q.b[1]); S.prfHit = TH.sort((a, b) => ar(a) - ar(b)).concat(S.prfHit); }   // Teile der Formel zuerst, kleinste zuerst
    // Ergebnis
    let rbB = y;
    if (resM) {
      y += fz * 0.4; const rb = [x0 - fz * 0.3, y - fz * 0.35, x0 + resM.w * f + fz * 0.4, y + resM.h * f + fz * 0.35];
      S.rect(rb[0], rb[1], rb[2] - rb[0], rb[3] - rb[1], { stroke: 'T', lw: 1.4 });
      S.rich(x0, y + resM.h * f, resS, { size: fz, col: 'T', al: 'l', bs: 'b', fix: true }); shlBox(S, 'res', rb[0], rb[1], rb[2], rb[3]);
      if (P.resName) S.rich(rb[2] + fz * 0.6, y + resM.a * f, '\\text{' + P.resName + '}', { size: fz * 0.85, col: 'M', al: 'l', bs: 'm', fix: true });
      y = rb[3] + fz * 1.1; rbB = rb[3];
    }
    // Satz zur gewählten Zeile, mit Verweis auf das Bild: rechts neben der Zeile oder unter der Rechnung
    S.prfText = S.p.length;                                              // ab hier: Satz (steht beim Scrollen fest unten)
    if (SX && SX.beam) { shlBox(S, 'calc', RC.x, SX.vy0, RC.x + RC.w, SX.vy1); return; }
    const ts = SX ? SX.ts : tsz(fz), sd = !SX && side(fz, RC), tl = SX ? wrap(tr(cur.t), ts, W - 2 * pad - ts * 2) : txtLines(fz, RC), th = tl.length * ts * 1.3 + ts * 1.9;
    const TX = sd ? RC.x + RC.w - sideW(fz, RC) : RC.x, TW = sd ? sideW(fz, RC) : RC.w;
    if (SX) y = H - SX.th - pad;
    if (sd) { const sel = S.prfHit.find(q => q.k === 'z' && q.st === st); y = Math.max(RC.y, Math.min(RC.y + RC.h - th, sel.b[1])); }
    S.rect(TX, y, TW, th, { fill: cur.hue, a: 0.08 }); S.rect(TX, y, fz * 0.25, th, { fill: cur.hue, a: 0.9 });
    S.text(TX + fz * 0.8, y + ts * 0.85, tr('Schritt ' + (st + 1) + ' von ' + N + ':') + ' ' + tr(cur.n), { size: ts, col: cur.hue, al: 'l', bs: 'm', bold: true, notr: true, fix: true });
    tl.forEach((s, k) => S.text(TX + fz * 0.8, y + ts * 2.1 + k * ts * 1.3, s, { size: ts, col: 'T', al: 'l', bs: 'm', notr: true, fix: true }));
    shlBox(S, 'calc', RC.x, SX ? SX.vy0 : RC.y, sd ? TX : RC.x + RC.w, SX ? SX.vy1 : sd ? rbB : y + th);
  }

  // ── LaTeX der Rechnung (align*, Farben mit xcolor, Kreisziffern) ──
  function calcTex(P) {
    const tx = s => s.replace(/\\mk\{[^{}]*\}/g, '').replace(/\\col\{([a-z])\}/g, (m, c) => '\\textcolor[HTML]{' + (HC[c] || '#000000').slice(1).toUpperCase() + '}')
      .replace(/[①②③④]/g, c => '\\text{\\textcircled{\\scriptsize ' + ('①②③④'.indexOf(c) + 1) + '}}').replace(/\\lim\\limits/g, '\\lim');
    const L = ['% ' + (P.title || 'Beweis') + ' aus J\\sqrt{10} — benötigt \\usepackage{amsmath,amssymb,xcolor}', '\\begin{align*}'], N = P.steps.length;
    P.steps.forEach((q, i) => { const t = tx(q.s), a = ind(q) || t.indexOf('=') < 0 ? '&' + t : t.replace('=', '&=');
      L.push(a + (q.op ? ' \\qquad\\text{' + tr(q.op).replace(/→/g, '$\\to$').replace(/′/g, "'").replace(/α/g, '$\\alpha$').replace(/β/g, '$\\beta$').replace(/−/g, '$-$').replace(/±/g, '$\\pm$').replace(/√/g, '$\\surd$') + '}' : '') + (i < N - 1 ? (isSep(P, i) ? '\\\\[2mm]' : '\\\\[1.5mm]') : '')); });
    if (P.res) { L[L.length - 1] += '\\\\[2mm]'; L.push('&\\boxed{' + tx(P.res) + '}' + (P.resName ? ' \\qquad\\text{' + tr(P.resName) + '}' : '')); }   // Ergebnis eingerahmt
    L.push('\\end{align*}');
    return L.join('\n');
  }

  // ── Bilder aus Rechtecken, die in Zellen zerlegt sind ──
  // G = { cols [Breiten], rows [Höhen, von unten nach oben],
  //       cells [{ c, r, cs, rs, col Farbkürzel, id | ids, lab Formel, tag Kreisziffer, go Schritt beim Klick, zs Zeilen beim Zeigen, dash, a, nofill, noline (ohne Rand) }],
  //       outl [{ pts, id | ids, col, go, zs }]   Umriss über mehrere Zellen, frei geformt (Punkte in Einheiten),
  //       grp [{ id, c0, r0, c1, r1, col }]   Umriss über mehrere Zellen (Verweisziel, hervorgehoben wenn gewählt),
  //       br [{ s: 'b'|'t'|'l'|'r', i0, i1, lab, id, col, go, zs }]   Klammer über die Spalten bzw. Zeilen i0 … i1; mit id ist die Seite eine farbige Strecke (Verweisziel),
  //       ghost (gestrichelter Umriss des ganzen Rechtecks), cap (Formel unter dem Bild), fk (Faktor für die Schrift in flachen Reihen) }
  const ES = 2.2;                                                        // Breite eines Zeichens (−, =, +) in Schriftgrössen
  function gm(G) {
    const B = G.br || [], by = s => B.filter(b => b.s === s), w = L => Math.max(0, ...L.map(b => sz(b.lab).w / 10)), hh = L => Math.max(2.4, ...L.map(b => (b.lab ? sz(b.lab).h / 10 : 0) + 1.5));   // hohe Beschriftungen (Brüche) brauchen mehr Rand
    return { l: by('l').length ? w(by('l')) + 1.4 : 0.6, r: by('r').length ? w(by('r')) + 1.4 : 0.6, t: by('t').length ? hh(by('t')) : 0.5, b: (by('b').length ? hh(by('b')) : 0.5) + (G.cap ? 2.1 : 0) };
  }
  function gridFit(R, L, C) {
    const G = L.filter(x => typeof x !== 'string'), nOp = L.length - G.length, ms = G.map(gm), Wu = sum(G.map(g => sum(g.cols))), Hu = Math.max(...G.map(g => sum(g.rows)));
    const mw = sum(ms.map(m => m.l + m.r)) + nOp * ES, mt = Math.max(...ms.map(m => m.t)), mb = Math.max(...ms.map(m => m.b)), one = G.length === 1;
    const fk = Math.max(1, ...G.map(g => g.fk || 1));   // fk: grössere Schrift für flache Reihen (G.fk)
    let u = 10, fl = 10;
    for (let k = 0; k < 5; k++) { u = Math.min((R.w - mw * fl) / Wu, (R.h - (mt + mb) * fl) / Hu); fl = Math.max(6, Math.min(C.flMax * (one ? 1 : 1.04), u * Hu * (one ? 0.085 : 0.09) * fk)); }
    u = Math.max(1, u);
    return { u, fl, ms, mt, mb, Wu, Hu, tot: Wu * u + mw * fl, q: u * Hu / ((one ? 0.42 : 0.3) * C.M), h: u * Hu + (mt + mb) * fl };
  }
  function gridDraw(S, G, m, x0, yB, u, fl, on, hitFn, mb) {
    const cx = [0], cy = [0]; G.cols.forEach(w => cx.push(cx[cx.length - 1] + w)); G.rows.forEach(h => cy.push(cy[cy.length - 1] + h));
    const X = v => x0 + v * u, Y = v => yB - v * u, Wu = cx[cx.length - 1], Hu = cy[cy.length - 1], hi = [];
    if (G.ghost) S.poly(box(X(0), Y(0), X(Wu), Y(Hu)), { col: 'M', lw: 1, dash: true, close: true, a: 0.6 });
    (G.cells || []).forEach(c => {
      const xa = X(cx[c.c]), xb = X(cx[c.c + (c.cs || 1)]), ya = Y(cy[c.r]), yb = Y(cy[c.r + (c.rs || 1)]), pts = box(xa, ya, xb, yb), I = c.ids || (c.id ? [c.id] : []), h = I.some(on), col = HC[c.col] || c.col || 'T';
      if (c.col && !c.nofill) S.poly(pts, { fill: col, col, a: h ? 0.5 : (c.a || 0.24), lw: 0.01, close: true });
      if (!c.noline) S.poly(pts, { col: 'T', lw: 1.5, close: true, dash: !!c.dash, a: c.dash ? 0.6 : 1 });
      I.forEach(id => shl(S, id, pts, true)); if (h && !c.noline) hi.push([pts, col]);
      const r = Math.min(fl * 0.78, Math.min(xb - xa, ya - yb) * 0.36);
      if (c.lab) { const w = sz(c.lab).w / 10, s = Math.min(fl * 1.05, (xb - xa - 6) / w); if (s >= fl * 0.55 && ya - yb > s * 1.3) S.rich((xa + xb) / 2, (ya + yb) / 2 + (c.tag ? r * 1.25 : 0), c.lab, { size: s, col: 'T', al: 'c', bs: 'm', fix: true }); }
      if (c.tag && r > 4) tag(S, (xa + xb) / 2, (ya + yb) / 2 - (c.lab && ya - yb > fl * 3.6 ? r * 1.25 : 0), c.tag, col, r);
      if (c.go !== undefined && hitFn) hitFn([xa, yb, xb, ya], c.go, c.zs);
    });
    (G.grp || []).forEach(g => { const pts = box(X(cx[g.c0]), Y(cy[g.r0]), X(cx[g.c1]), Y(cy[g.r1])); shl(S, g.id, pts, true); if (on(g.id)) hi.push([pts, HC[g.col] || g.col || 'T']); if (g.go !== undefined && hitFn) hitFn([pts[0][0], pts[2][1], pts[1][0], pts[0][1]], g.go, g.zs); });
    // Umrisse aus mehreren Zellen (z. B. Winkelfigur): outl [{ pts [[x, y] in Einheiten], id | ids, col, go, zs }]
    (G.outl || []).forEach(o => { const pts = o.pts.map(q => [X(q[0]), Y(q[1])]), I = o.ids || [o.id]; S.poly(pts, { col: 'T', lw: 1.5, close: true });
      I.forEach(id => shl(S, id, pts, true)); if (I.some(on)) hi.push([pts, HC[o.col] || o.col || 'T']);
      if (o.go !== undefined && hitFn) hitFn([Math.min(...pts.map(q => q[0])), Math.min(...pts.map(q => q[1])), Math.max(...pts.map(q => q[0])), Math.max(...pts.map(q => q[1]))], o.go, o.zs); });
    hi.forEach(([pts, col]) => S.poly(pts, { col, lw: 4, close: true }));
    const a = fl * 0.5, g = fl * 0.25, L = (x, y, s, al) => S.rich(x, y, s, { size: fl, col: 'T', al, bs: 'm', fix: true });
    // Klammer mit id: die Seite selbst ist eine farbige Strecke und ein Verweisziel (Längen als Summanden)
    const edge = (b, x1, y1, x2, y2) => { if (!b.id) return; const col = HC[b.col] || b.col || 'T', w = on(b.id) ? 7 : 4, bx = [Math.min(x1, x2) - 5, Math.min(y1, y2) - 5, Math.max(x1, x2) + 5, Math.max(y1, y2) + 5];
      S.line(x1, y1, x2, y2, { col, lw: w }); shlBox(S, b.id, bx[0], bx[1], bx[2], bx[3]); if (b.go !== undefined && hitFn) hitFn(bx, b.go, b.zs); };
    (G.br || []).forEach(b => {
      if (b.s === 'b' || b.s === 't') { const xa = X(cx[b.i0]), xb = X(cx[b.i1 + 1]), yy = b.s === 'b' ? Y(0) + g : Y(Hu) - g, d = b.s === 'b' ? 1 : -1; edge(b, xa, yy - d * g, xb, yy - d * g); brace(S, xa, yy, xb, yy, 0, d, a); L((xa + xb) / 2, yy + d * (a + Math.max(fl * 0.75, (b.lab ? sz(b.lab).h / 20 : 0) * fl + fl * 0.3)), b.lab, 'c'); }
      else { const ya = Y(cy[b.i0]), yb = Y(cy[b.i1 + 1]), xx = b.s === 'l' ? X(0) - g : X(Wu) + g, d = b.s === 'l' ? -1 : 1; edge(b, xx - d * g, ya, xx - d * g, yb); brace(S, xx, ya, xx, yb, d, 0, a); L(xx + d * (a + fl * 0.3), (ya + yb) / 2, b.lab, b.s === 'l' ? 'r' : 'l'); }
    });
    if (G.cap) { const w = sz(G.cap).w / 10 * fl * 1.1, wmax = Wu * u + (m.l + m.r + ES * 0.8) * fl; S.rich(X(Wu / 2), Y(0) + ((mb || m.b) - 1.0) * fl, G.cap, { size: Math.min(fl * 1.1, fl * 1.1 * wmax / w), col: 'T', al: 'c', bs: 'm', fix: true }); }
  }
  // def(st, schmal) → ein Rechteck G oder eine bildliche Gleichung [G, '-', G, '=', G]
  function gridPic(def) {
    const L = (st, R) => { const d = def(st, R.w < 560); return Array.isArray(d) ? d : [d]; };   // zweites Argument: schmales Bild (Handy)
    return {
      fit: (R, st, C) => gridFit(R, L(st, R), C),
      draw(S, R, st, on, C, hitFn) {
        const l = L(st, R), F = gridFit(R, l, C), u = F.u, fl = F.fl, yB = R.y + (R.h - F.Hu * u - (F.mt + F.mb) * fl) / 2 + F.mt * fl + F.Hu * u;
        let x = R.x + (R.w - F.tot) / 2, k = 0;
        l.forEach(G => {
          if (typeof G === 'string') { S.rich(x + ES * fl / 2, yB - F.Hu * u / 2, G, { size: fl * 1.7, col: 'T', al: 'c', bs: 'm', fix: true }); x += ES * fl; return; }
          const m = F.ms[k++]; gridDraw(S, G, m, x + m.l * fl, yB, u, fl, on, C.exp ? null : hitFn, F.mb); x += sum(G.cols) * u + (m.l + m.r) * fl;
        });
      }
    };
  }
  // Rechteck R mit Rändern (in Schriftgrössen) auf ein Feld von wu × hu Einheiten abbilden (für eigene Bilder: Kurven, Kreise …)
  function fitBox(R, wu, hu, m, C, k) {
    let u = 10, fl = 10;
    for (let i = 0; i < 5; i++) { u = Math.min((R.w - (m.l + m.r) * fl) / wu, (R.h - (m.t + m.b) * fl) / hu); fl = Math.max(6, Math.min(C.flMax, u * hu * 0.085)); }
    u = Math.max(1, u); const x0 = R.x + (R.w - wu * u - (m.l + m.r) * fl) / 2 + m.l * fl, yB = R.y + (R.h - hu * u - (m.t + m.b) * fl) / 2 + m.t * fl + hu * u;
    return { u, fl, x0, yB, X: v => x0 + v * u, Y: v => yB - v * u, q: u * hu / ((k || 0.42) * C.M), h: u * hu + (m.t + m.b) * fl };
  }
  return { HC, sz, tr, box, wrap, brace, tag, clean, marksOf, hit, scene, calcTex, gridPic, gridFit, fitBox, ES };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = { Prf };
