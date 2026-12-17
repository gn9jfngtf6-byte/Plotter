// ═══════════════════════════════════════════════════════════════════
// 129e_dat.js — Datenanalyse (beschreibende Statistik), passend zum Dossier «Datenanalyse» (HMS, 3. Jahr)
//
// Ansichten wie die Kapitel des Dossiers: Häufigkeiten und Klassen, Diagramme, Lagemasse, Streumasse, Quartile und Boxplot,
// Bivariate Daten. Die Datenreihe gilt für alle Ansichten (spec.shared); sie wird als Liste eingetippt oder aus einer
// CSV- oder Excel-Datei (.xlsx) geladen. Abmachungen des Dossiers: Klassen sind rechts offene Intervalle [a, b);
// Varianz und Standardabweichung mit n (σ, nicht s); Quartile = Mediane der unteren und der oberen Hälfte
// (bei ungeradem n gehört der Median zu keiner Hälfte); kommt jeder Wert gleich oft vor, gibt es keinen Modus.
// Rechenkern Dat (ohne DOM, node-testbar), Bilder datScene*, Bedienung datData (Liste, Datei), Anmeldung kitDefine.
// ═══════════════════════════════════════════════════════════════════
const DAT_VIEWS = [['freq', 'Häufigkeiten und Klassen'], ['chart', 'Diagramme'], ['loc', 'Lagemasse'], ['spread', 'Streumasse'], ['box', 'Quartile und Boxplot'], ['biv', 'Bivariate Daten']];

const Dat = (function () {
  const NMAX = 2000, TMAX = 40000, CMAX = 12, BMAX = 6;                 // Werte, Zeichen der Liste, Kategorien im Diagramm, Zeilen/Spalten der Kontingenztafel
  // ── Zahlen schreiben: höchstens d Nachkommastellen, ohne Nullen am Schluss ──
  const fmt = (v, d) => { if (!isFinite(v)) return '–'; const t = (+v).toFixed(d === undefined ? 4 : d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); return t === '-0' ? '0' : t; };
  const exact = (v, d) => Math.abs(v - Math.round(v * Math.pow(10, d)) / Math.pow(10, d)) < 1e-9;
  const eq = (v, d) => (exact(v, d === undefined ? 4 : d) ? '=' + fmt(v, d === undefined ? 4 : d) : '\\approx ' + fmt(v, 2));   // «=» wenn exakt, sonst «≈» mit 2 Stellen
  const pct = v => fmt(v * 100, 2);
  const isNum = s => /^[+-]?(\d+([.,]\d+)?|[.,]\d+)$/.test(s);
  const toNum = s => parseFloat(s.replace(',', '.'));

  // ── Liste lesen ──
  // Trennzeichen: Semikolon, neue Zeile, Tabulator, «Komma mit Leerzeichen danach»; nur Zahlen: auch Leerzeichen oder Kommas ohne Leerzeichen.
  // Steht ein Semikolon in der Liste, trennt nur das Semikolon (z. B. «zu Fuss*3;»). Dezimalpunkt oder Dezimalkomma. «Wert*Anzahl» (auch Wert×Anzahl) steht für Wert, Anzahl-mal (Häufigkeitstabelle).
  function parse(text) {
    let s = String(text == null ? '' : text).slice(0, TMAX).replace(/×/g, '*').replace(/[−–]/g, '-').replace(/ /g, ' ');
    let pieces = s.split(/[;\n\r\t]+/).map(x => x.trim()).filter(Boolean);
    if (pieces.length === 1 && !/;/.test(s)) {
      const p = pieces[0];
      if (/,\s/.test(p)) pieces = p.split(/,\s+/);
      else if ((p.match(/,/g) || []).length >= 2 && !/\s/.test(p)) pieces = p.split(',');
      else if (/\s/.test(p)) pieces = p.split(/\s+/);
    } else pieces = [].concat.apply([], pieces.map(p => { const q = p.split(/\s+/); return q.length > 1 && q.every(x => isNum(x) || /^[^*]+\*\d+$/.test(x)) ? q : [p]; }));
    const toks = []; let trunc = false;
    pieces.map(x => x.trim()).filter(Boolean).forEach(t => {
      const m = /^(.+?)\s*\*\s*(\d+)$/.exec(t); let v = t, k = 1;
      if (m) { v = m[1].trim(); k = parseInt(m[2], 10); }
      for (let i = 0; i < k; i++) { if (toks.length >= NMAX) { trunc = true; break; } toks.push(v); }
    });
    const nNum = toks.filter(isNum).length;
    if (!toks.length) return { kind: 'empty', vals: [], bad: [], trunc };
    if (nNum === toks.length || nNum > toks.length - nNum) {
      const bad = toks.filter(t => !isNum(t));
      return { kind: 'num', vals: toks.filter(isNum).map(toNum), bad: [...new Set(bad)].slice(0, 5), trunc };
    }
    return { kind: 'cat', vals: toks.map(t => t.slice(0, 30)), bad: [], trunc };
  }
  // Werte wieder als Liste schreiben (nach dem Ziehen eines Punktes oder nach dem Laden einer Spalte)
  const join = vals => vals.map(v => (typeof v === 'number' ? fmt(v, 6) : String(v))).join('; ');

  // ── Kennzahlen einer Zahlenreihe ──
  function median(a) { const n = a.length; if (!n) return NaN; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }
  function stats(vals) {
    const s = vals.slice().sort((a, b) => a - b), n = s.length;
    if (!n) return null;
    const sum = s.reduce((a, b) => a + b, 0), mean = sum / n;
    const lowH = s.slice(0, Math.floor(n / 2)), upH = s.slice(Math.ceil(n / 2));
    const Q1 = n > 1 ? median(lowH) : s[0], Q3 = n > 1 ? median(upH) : s[0];
    const ssq = s.reduce((a, x) => a + (x - mean) * (x - mean), 0), vr = ssq / n;
    const fr = freq(s), hmax = Math.max.apply(null, fr.map(f => f.h));
    const modes = fr.length > 1 && fr.every(f => f.h === hmax) ? [] : fr.filter(f => f.h === hmax).map(f => f.v);
    return { n, sorted: s, sum, mean, med: median(s), min: s[0], max: s[n - 1], R: s[n - 1] - s[0], Q1, Q3, IQR: Q3 - Q1, ssq, vr, sd: Math.sqrt(vr), modes, hmax, lowH, upH, fr };
  }
  // Häufigkeiten der verschiedenen Zahlenwerte (aufsteigend)
  function freq(vals) { const m = new Map(); vals.forEach(v => m.set(v, (m.get(v) || 0) + 1)); return [...m.keys()].sort((a, b) => a - b).map(v => ({ v, h: m.get(v) })); }
  // Kategorien in der Reihenfolge des ersten Auftretens
  function cats(vals) { const m = new Map(); vals.forEach(v => m.set(v, (m.get(v) || 0) + 1)); return [...m.keys()].map(c => ({ c, h: m.get(c) })); }
  // Modus von Kategorien
  function catModes(cs) { const hmax = Math.max.apply(null, cs.map(c => c.h)); return cs.length > 1 && cs.every(c => c.h === hmax) ? [] : cs.filter(c => c.h === hmax).map(c => c.c); }
  // ── Klassen: rechts offene Intervalle [a + k·w, a + (k+1)·w), die alle Werte überdecken ──
  function classes(vals, a, w) {
    if (!vals.length || !(w > 0)) return [];
    const min = Math.min.apply(null, vals), max = Math.max.apply(null, vals), r = v => Math.round(v * 1e9) / 1e9;
    const k0 = Math.floor(r((min - a) / w)), k1 = Math.floor(r((max - a) / w));
    const out = []; for (let k = k0; k <= k1 && out.length < 60; k++) out.push({ lo: r(a + k * w), hi: r(a + (k + 1) * w), h: 0 });
    vals.forEach(v => { const k = Math.floor(r((v - a) / w)) - k0; if (out[k]) out[k].h++; });
    return out;
  }
  // Schöne Klassenbreite für etwa 4 bis 8 Klassen; Anfang a als Vielfaches von w
  function autoCls(vals) {
    if (!vals.length) return { a: 0, w: 1 };
    const min = Math.min.apply(null, vals), max = Math.max.apply(null, vals), k = Math.max(4, Math.min(8, Math.round(Math.sqrt(vals.length))));
    const raw = Math.max((max - min) / k, 1e-6), e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e;
    const w = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e;
    return { w: +fmt(w, 6), a: +fmt(Math.floor(min / w + 1e-9) * w, 6) };
  }
  // kleinste Schrittweite der Daten (für das Ziehen): 1, 0.5, 0.1 …
  function step(vals) { let d = 0; vals.forEach(v => { const s = fmt(v, 6), i = s.indexOf('.'); if (i >= 0) d = Math.max(d, s.length - i - 1); }); return Math.pow(10, -Math.min(d, 3)); }
  // ── Kontingenztafel ──
  function biv(B) {
    const rs = B.n.map(r => r.reduce((a, b) => a + b, 0)), cs = B.c.map((c, j) => B.n.reduce((a, r) => a + r[j], 0)), N = rs.reduce((a, b) => a + b, 0);
    return { rs, cs, N };
  }
  function bivOk(B) {
    if (!B || typeof B !== 'object' || !Array.isArray(B.r) || !Array.isArray(B.c) || !Array.isArray(B.n)) return null;
    const nr = Math.min(BMAX, B.r.length), nc = Math.min(BMAX, B.c.length); if (nr < 2 || nc < 2) return null;
    const lab = (x, d) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, 24) : d);
    const n = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) { const v = Number(B.n[i] && B.n[i][j]); row.push(isFinite(v) ? Math.max(0, Math.min(1e6, Math.round(v))) : 0); } n.push(row); }
    return { rn: lab(B.rn, 'Gruppe'), cn: lab(B.cn, 'Merkmal'), r: B.r.slice(0, nr).map((x, i) => lab(x, 'Zeile ' + (i + 1))), c: B.c.slice(0, nc).map((x, j) => lab(x, 'Spalte ' + (j + 1))), n };
  }
  // Kreuztabelle aus zwei Spalten (Kategorien): Zeilen = erste Spalte, Spalten = zweite Spalte
  function crosstab(a, b, rn, cn) {
    const R = [], C = [], n = [];
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const x = String(a[i]).trim(), y = String(b[i]).trim(); if (!x || !y) continue;
      let ri = R.indexOf(x), cj = C.indexOf(y);
      if (ri < 0) { if (R.length >= BMAX) continue; R.push(x); n.push(C.map(() => 0)); ri = R.length - 1; }
      if (cj < 0) { if (C.length >= BMAX) continue; C.push(y); n.forEach(row => row.push(0)); cj = C.length - 1; }
      n[ri][cj]++;
    }
    return R.length >= 2 && C.length >= 2 ? { rn: rn || 'Zeilen', cn: cn || 'Spalten', r: R, c: C, n } : null;
  }

  // ── Dateien: CSV und Excel (.xlsx) → Spalten {name, vals: [Text]} ──
  function csv(text) {
    const s = String(text || '').replace(/^﻿/, ''), first = s.split(/\r?\n/).find(l => l.trim()) || '';
    const cnt = ch => (first.match(new RegExp(ch === '\t' ? '\\t' : '\\' + ch, 'g')) || []).length;
    const d = [';', '\t', ','].reduce((a, ch) => (cnt(ch) > cnt(a) ? ch : a), ';');
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (q) { if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
      if (ch === '"') q = true; else if (ch === d) { row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += ch;
      if (rows.length > NMAX + 1) break;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return table(rows.filter(r => r.some(c => c.trim() !== '')));
  }
  // Tabelle (Zeilen von Zellen) → Spalten; die erste Zeile ist Kopfzeile, wenn sie Text über Zahlen enthält
  function table(rows) {
    const nc = Math.min(30, Math.max(0, ...rows.map(r => r.length))); if (!rows.length || !nc) return { cols: [] };
    const num = c => isNum(String(c).trim());
    const head = rows.length > 1 && rows[0].some((c, j) => String(c).trim() && !num(c) && rows.slice(1).some(r => num(r[j] || '')));
    const body = head ? rows.slice(1) : rows, cols = [];
    for (let j = 0; j < nc; j++) {
      const vals = body.map(r => String(r[j] === undefined ? '' : r[j]).trim()).filter(Boolean).slice(0, NMAX);
      if (vals.length) cols.push({ name: (head && String(rows[0][j] || '').trim()) || 'Spalte ' + (j + 1), vals });
    }
    return { cols };
  }
  // .xlsx: ZIP lesen (Verzeichnis am Ende), Einträge mit «deflate-raw» entpacken, erstes Blatt mit gemeinsamen Texten auswerten
  async function xlsx(buf) {
    const u = new Uint8Array(buf), dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
    let e = -1; for (let i = u.length - 22; i >= Math.max(0, u.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('keine Excel-Datei');
    const cnt = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const ent = {};
    for (let k = 0; k < cnt && p + 46 <= u.length; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      ent[new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl))] = { meth, csz, off }; p += 46 + nl + xl + cl;
    }
    const read = async name => {
      const x = ent[name]; if (!x) return null;
      const st = x.off + 30 + dv.getUint16(x.off + 26, true) + dv.getUint16(x.off + 28, true), raw = u.subarray(st, st + x.csz);
      if (x.meth === 0) return new TextDecoder().decode(raw);
      if (typeof DecompressionStream === 'undefined') throw new Error('Entpacken nicht möglich');
      const ds = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return await new Response(ds).text();
    };
    const unx = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (m, c) => String.fromCharCode(+c)).replace(/&amp;/g, '&');
    const ssx = await read('xl/sharedStrings.xml'), ss = [];
    if (ssx) (ssx.match(/<si>[\s\S]*?<\/si>/g) || []).forEach(si => ss.push(unx((si.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join(''))));
    const wb = await read('xl/workbook.xml'), rel = await read('xl/_rels/workbook.xml.rels');
    let sheet = 'xl/worksheets/sheet1.xml';
    if (wb && rel) { const rid = (/<sheet [^>]*r:id="([^"]+)"/.exec(wb) || [])[1], tg = rid && (new RegExp('Id="' + rid + '"[^>]*Target="([^"]+)"').exec(rel) || new RegExp('Target="([^"]+)"[^>]*Id="' + rid + '"').exec(rel) || [])[1]; if (tg) sheet = tg.startsWith('/') ? tg.slice(1) : 'xl/' + tg.replace(/^\.\//, ''); }
    const sx = await read(sheet) || await read('xl/worksheets/sheet1.xml'); if (!sx) throw new Error('kein Tabellenblatt');
    const rows = [];
    (sx.match(/<row[^>]*>[\s\S]*?<\/row>|<row[^>]*\/>/g) || []).slice(0, NMAX + 1).forEach(rx => {
      const row = [];
      (rx.match(/<c [^>]*?(\/>|>[\s\S]*?<\/c>)/g) || []).forEach(cx => {
        const ref = (/ r="([A-Z]+)\d+"/.exec(cx) || [])[1], t = (/ t="([^"]+)"/.exec(cx) || [])[1], v = (/<v>([\s\S]*?)<\/v>/.exec(cx) || [])[1];
        let col = row.length; if (ref) { col = 0; for (const ch of ref) col = col * 26 + ch.charCodeAt(0) - 64; col--; }
        let val = '';
        if (t === 's') val = ss[+v] || ''; else if (t === 'inlineStr') val = unx(((/<t[^>]*>([\s\S]*?)<\/t>/.exec(cx)) || [])[1] || ''); else if (v !== undefined) val = unx(v);
        if (t !== 's' && t !== 'inlineStr' && t !== 'str' && isNum(val)) val = fmt(parseFloat(val), 6);   // 0.30000000000000004 → 0.3
        while (row.length < col) row.push(''); row[col] = val;
      });
      rows.push(row);
    });
    return table(rows.filter(r => r.some(c => String(c).trim() !== '')));
  }
  return { NMAX, TMAX, CMAX, BMAX, fmt, eq, pct, exact, isNum, parse, join, median, stats, freq, cats, catModes, classes, autoCls, step, biv, bivOk, crosstab, csv, table, xlsx };
})();

// ═══════════════════════════════════════════════════════════════════
// Bilder
// ═══════════════════════════════════════════════════════════════════
const DAT_COL = [ST_B, ST_O, ST_G, ST_V, ST_R, '#8c6d1f', '#2aa8b8', '#7a7a7a', '#c2185b', '#5d8a00', '#3f51b5', '#a0522d'];
const DAT_CACHE = { k: null, v: null };
// aktuelle Datenreihe (geparst, mit Kennzahlen); zwischengespeichert, solange sich die Liste nicht ändert
function datCur(raw) {
  const k = String(raw == null ? '' : raw); if (DAT_CACHE.k === k) return DAT_CACHE.v;
  const r = Dat.parse(k); r.st = r.kind === 'num' ? Dat.stats(r.vals) : null; r.cs = r.kind === 'cat' ? Dat.cats(r.vals) : null;
  DAT_CACHE.k = k; DAT_CACHE.v = r; return r;
}
const datF = v => Dat.fmt(v, 4);
const datName = P => (P.name ? P.name : 'Wert') + (P.unit ? ' (' + P.unit + ')' : '');
// Zeilen der Häufigkeitstabelle: Klassen, verschiedene Werte oder Kategorien
function datRows(D, P, forceCls) {
  if (D.kind === 'cat') return D.cs.map(c => ({ lab: c.c, h: c.h, key: c.c }));
  if (D.kind !== 'num') return [];
  if (P.cls || forceCls) return Dat.classes(D.vals, P.a, P.w).map(c => ({ lab: '[' + datF(c.lo) + ', ' + datF(c.hi) + ')', h: c.h, lo: c.lo, hi: c.hi }));
  return D.st.fr.map(f => ({ lab: datF(f.v), h: f.h, v: f.v }));
}
function datEmpty(S, W, H, C, msg) { S.text(W / 2, H / 2, msg || 'Gib links eine Datenreihe ein oder wähle ein Beispiel.', { size: C.fs * 1.05, col: 'M', al: 'c', bs: 'm' }); }
// Zahlengerade von lo bis hi zwischen x0 und x1 auf Höhe y
function datAxis(S, x0, x1, y, lo, hi, C, o) {
  o = o || {}; const fs = C.fs, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0);
  S.line(x0, y, x1, y, { col: 'L', lw: 1.4 });
  const st = Stat.niceStep(hi - lo, Math.max(3, Math.min(10, Math.floor((x1 - x0) / (fs * 4.5))))), dd = Math.max(0, -Math.floor(Math.log10(st) + 1e-9));
  for (let t = Math.ceil(lo / st - 1e-9) * st; t <= hi + 1e-9; t += st) { const px = X(t); S.line(px, y - 4, px, y + 4, { col: 'L', lw: 1.2 }); if (!o.nolab) S.text(px, y + fs * 0.95, Dat.fmt(t, Math.min(dd + 1, 4)), { size: fs * 0.8, col: 'M', al: 'c', bs: 'm' }); }
  if (o.unit && !o.nolab) S.text(x1, y + fs * 2.1, o.unit, { size: fs * 0.8, col: 'M', al: 'r', bs: 'm' });
  return { X, lo, hi, y, x0, x1 };
}
function datRange(vals, more) {
  let lo = Math.min.apply(null, vals.concat(more || [])), hi = Math.max.apply(null, vals.concat(more || []));
  if (!(hi > lo)) { lo -= 1; hi += 1; }
  const p = (hi - lo) * 0.06; return [lo - p, hi + p];
}
// Punktdiagramm: gleiche Werte übereinander; liefert die Mitte jedes Punktes (nach der ursprünglichen Reihenfolge)
function datDots(S, ax, vals, C, o) {
  // gestapelt wird in Spalten der Breite 2r: nahe beieinander liegende Werte überdecken sich so nicht
  o = o || {}; const fs = C.fs, pos = [], h = o.h || fs * 8, ord = vals.map((v, i) => i).sort((p, q) => vals[p] - vals[q]);
  const lay = r => { const cnt = new Map(); let hm = 1; ord.forEach(i => { const b = Math.round((ax.X(vals[i]) - ax.x0) / (2 * r)), k = cnt.get(b) || 0; cnt.set(b, k + 1); hm = Math.max(hm, k + 1); pos[i] = [ax.X(vals[i]), ax.y - r * (2 * k + 1) - 2]; }); return hm; };
  let r = fs * (o.rmax || 0.42), hmax = lay(r);
  if (r * (2 * hmax + 1) > h) { r = Math.max(2, h / (2 * hmax + 1)); hmax = lay(r); }
  vals.forEach((v, i) => {
    const id = 'd' + i, hot = C.hover === id, p = pos[i];
    S.circ(p[0], p[1], r + (hot ? 2 : 0), { fill: o.col || ST_B, stroke: 'W', lw: 1, a: 0.9 });
    if (o.drag && !C.exp) S.hits.push({ id, x: p[0] - Math.max(r, 9), y: p[1] - Math.max(r, 9), w: 2 * Math.max(r, 9), h: 2 * Math.max(r, 9), move: px => o.drag(i, ax.lo + (kitClamp(px, ax.x0, ax.x1) - ax.x0) / (ax.x1 - ax.x0) * (ax.hi - ax.lo)) });
  });
  if (vals.length) shlBox(S, o.id || 'dots', ax.x0, ax.y - r * (2 * hmax + 1) - 4, ax.x1, ax.y + 3);
  return { pos, r, top: ax.y - r * (2 * hmax + 1) - 2 };
}
// Strichliste: Fünferbündel (vier Striche und ein Querstrich)
function datTally(S, x, y, h, n, C) {
  const fs = C.fs, g = fs * 0.42, hh = h * 0.27;
  for (let k = 0; k < n; k++) {
    const b = Math.floor(k / 5), j = k % 5, x0 = x + b * (g * 4 + fs * 0.55);
    if (j < 4) S.line(x0 + j * g, y - hh, x0 + j * g, y + hh, { col: 'T', lw: 1.3 });
    else S.line(x0 - g * 0.4, y + hh * 0.7, x0 + g * 3.4, y - hh * 0.7, { col: 'T', lw: 1.3 });
  }
}
const datTallyW = (n, C) => Math.ceil(n / 5) * (C.fs * 0.42 * 4 + C.fs * 0.6);
// Kasten mit Textzeilen oben rechts (Kennzahlen)
function datBox(S, x, y, lines, C, id, wEm) {
  const fs = C.fs, bw = fs * (wEm || 11), bh = fs * (1.55 * lines.length + 0.6);
  S.rect(x - bw, y, bw, bh, { fill: 'W', stroke: 'G', lw: 1, a: 0.92 }); if (id) shlBox(S, id, x - bw, y, x, y + bh);
  lines.forEach((l, i) => { const yy = y + fs * (1.1 + 1.55 * i); if (typeof l === 'string') S.rich(x - bw + fs * 0.6, yy, l, { size: fs * 0.95, col: 'T', al: 'l', bs: 'm' }); else S.text(x - bw + fs * 0.6, yy, l.t, { size: fs * 0.9, col: l.c || 'T', al: 'l', bs: 'm', bold: true, notr: !!l.notr }); });
  return bh;
}
const datDrag = P => (i, v) => { const D = Dat.parse(P.raw); if (D.kind !== 'num') return; const st = Dat.step(D.vals); D.vals[i] = Math.round(v / st) * st; P.raw = Dat.join(D.vals); };

// ── Häufigkeiten und Klassen ──
function datSceneFreq(S, W, H, C) {
  const P = C.P, fs = C.fs, D = datCur(P.raw); if (D.kind === 'empty') return datEmpty(S, W, H, C);
  const pad = fs * 0.8, num = D.kind === 'num'; let y = pad;
  S.text(pad, y + fs * 0.5, num ? datName(P) : (P.name || 'Kategorien'), { size: fs, col: 'T', al: 'l', bs: 'm', bold: true, notr: !!P.name });
  S.text(W - pad, y + fs * 0.5, 'n = ' + D.vals.length + (num ? ' Zahlen' : ' Werte'), { size: fs, col: 'T', al: 'r', bs: 'm', bold: true }); y += fs * 1.6;
  if (num) {                                                            // Punktdiagramm mit Klassengrenzen
    const cl = P.cls ? Dat.classes(D.vals, P.a, P.w) : [], more = cl.length ? [cl[0].lo, cl[cl.length - 1].hi] : [];
    const [lo, hi] = datRange(D.vals, more), hD = Math.min(H * 0.3, fs * 9), ax = datAxis(S, pad + fs, W - pad - fs, y + hD, lo, hi, C, { unit: P.unit });
    if (D.vals.length <= 400) datDots(S, ax, D.vals, C, { h: hD - fs * 0.4 }); else S.text(W / 2, y + hD / 2, 'Zu viele Werte für das Punktdiagramm (n > 400)', { size: fs * 0.85, col: 'M', al: 'c', bs: 'm' });
    cl.forEach((c, k) => { [c.lo].concat(k === cl.length - 1 ? [c.hi] : []).forEach(b => { const px = ax.X(b); S.line(px, y + fs * 0.2, px, ax.y + 6, { col: ST_O, lw: 1.6, dash: [5, 4] }); shl(S, 'cls', [[px, y + fs * 0.2], [px, ax.y + 6]]); }); });
    y = ax.y + fs * 2.6;
  }
  const rows = datRows(D, P), n = D.vals.length, many = rows.length > 16, show = many ? rows.slice(0, 15) : rows;
  const tmax = Math.max(...rows.map(r => r.h)), tally = tmax <= 40;
  const cols = [{ h: num ? (P.cls ? 'Klasse' : 'Wert') : 'Kategorie', w: num && P.cls ? 7 : 8, al: 'l' }].concat(tally ? [{ h: 'Strichliste', w: Math.max(7, datTallyW(Math.min(tmax, 40), { fs: 1 }) + 1.2), al: 'l' }] : [])
    .concat([{ h: 'abs. Häufigkeit', w: 7.4 }, { h: 'rel. Häufigkeit', w: 7.4 }]);
  const tr = show.map(r => [r.lab].concat(tally ? [''] : []).concat([String(r.h), Dat.pct(r.h / n) + ' %']));
  if (many) tr.push(['…'].concat(tally ? [''] : []).concat(['…', '…']));
  tr.push(['Total'].concat(tally ? [''] : []).concat([String(n), '100 %']));
  const avail = { w: W - 2 * pad, h: H - y - pad }, tfs = Math.max(7, stTableFs(C, avail, cols, tr.length)), tw = cols.reduce((a, c) => a + c.w, 0) * tfs;
  const tx = pad + Math.max(0, (W - 2 * pad - tw) / 2);
  stTable(S, tx, y, cols, tr, { fs: tfs, sum: true }, C);
  shlBox(S, 'tab', tx - 3, y - 3, tx + tw + 3, y + (tr.length + 1) * tfs * 1.75 + 3);
  shlBox(S, 'sum', tx - 3, y + tr.length * tfs * 1.75 - 2, tx + tw + 3, y + (tr.length + 1) * tfs * 1.75 + 3);
  if (tally) { const x0 = tx + cols[0].w * tfs + tfs * 0.5; show.forEach((r, i) => datTally(S, x0, y + tfs * 1.75 * (i + 1.5), tfs * 1.75, r.h, { fs: tfs })); shlBox(S, 'tally', x0 - tfs * 0.5, y - 2, x0 + (cols[1].w - 0.5) * tfs, y + (show.length + 1) * tfs * 1.75 + 2); }
  if (num && !P.cls && rows.length > 8) S.text(W / 2, Math.min(H - fs * 0.6, y + (tr.length + 1) * tfs * 1.75 + fs * 1.1), 'Viele verschiedene Werte: Mit «Klassen bilden» wird die Tabelle übersichtlicher.', { size: fs * 0.85, col: ST_O, al: 'c', bs: 'm' });
}

// ── Diagramme ──
function datSceneChart(S, W, H, C) {
  const P = C.P, fs = C.fs, D = datCur(P.raw); if (D.kind === 'empty') return datEmpty(S, W, H, C);
  const n = D.vals.length, pad = fs * 0.8, type = D.kind === 'cat' && P.type === 'hist' ? 'bar' : P.type;
  const rows = type === 'hist' ? datRows(D, P, true) : datRows(D, P), rel = !!P.rel;
  S.text(W / 2, pad + fs * 0.4, type === 'bar' ? 'Balkendiagramm' : type === 'pie' ? 'Kuchendiagramm' : 'Histogramm', { size: fs, col: 'T', al: 'c', bs: 'm', bold: true });
  S.text(W - pad, pad + fs * 0.4, (P.name ? datName(P) + ', ' : '') + 'n = ' + n, { size: fs * 0.85, col: 'M', al: 'r', bs: 'm', notr: true });
  if (type === 'pie') {
    const show = rows.slice(0, Dat.CMAX), wide = W > H * 1.25, R = Math.max(fs * 3, Math.min(wide ? W * 0.24 : W * 0.32, (wide ? H : H * 0.55) * 0.4)), cx = wide ? pad + R + fs * 1.5 : W / 2, cy = pad + fs * 2 + R + fs * 0.6;
    let a0 = 90;
    show.forEach((r, i) => {
      const ang = r.h / n * 360, pts = [[cx, cy]], k = Math.max(2, Math.ceil(ang / 4));
      for (let j = 0; j <= k; j++) { const a = (a0 - ang * j / k) * Math.PI / 180; pts.push([cx + R * Math.cos(a), cy - R * Math.sin(a)]); }
      S.poly(pts, { fill: DAT_COL[i % DAT_COL.length], col: 'W', lw: 1.5, close: true, a: 0.85 });
      if (ang >= 14) { const am = (a0 - ang / 2) * Math.PI / 180; S.text(cx + R * 0.62 * Math.cos(am), cy - R * 0.62 * Math.sin(am), Dat.fmt(ang, 1) + '°', { size: fs * 0.82, col: '#ffffff', al: 'c', bs: 'm', bold: true }); }
      a0 -= ang;
    });
    shlC(S, 'pie', cx, cy, R + 4);
    const cols = [{ h: D.kind === 'cat' ? 'Kategorie' : (P.cls ? 'Klasse' : 'Wert'), w: 7.5, al: 'l' }, { h: 'abs.', w: 3.6 }, { h: 'rel.', w: 5.2 }, { h: 'Winkel', w: 5.4 }];
    const tr = show.map(r => [r.lab, String(r.h), Dat.pct(r.h / n) + ' %', Dat.fmt(r.h / n * 360, 2) + '°']); tr.push(['Total', String(n), '100 %', '360°']);
    const box = wide ? { x: cx + R + fs * 2, y: pad + fs * 2, w: W - (cx + R + fs * 2) - pad, h: H - pad * 2 - fs * 2 } : { x: pad, y: cy + R + fs * 1.2, w: W - 2 * pad, h: H - (cy + R + fs * 1.2) - pad };
    const tfs = Math.max(7, stTableFs(C, box, cols.concat([{ w: 1.6 }]), tr.length)), tw = cols.reduce((a, c) => a + c.w, 0) * tfs, tx = box.x + tfs * 1.6;
    stTable(S, tx, box.y, cols, tr, { fs: tfs, sum: true }, C);
    show.forEach((r, i) => S.rect(box.x, box.y + tfs * 1.75 * (i + 1) + tfs * 0.45, tfs * 0.85, tfs * 0.85, { fill: DAT_COL[i % DAT_COL.length], a: 0.85 }));
    shlBox(S, 'angles', tx - 3, box.y - 3, tx + tw + 3, box.y + (tr.length + 1) * tfs * 1.75 + 3);
    if (rows.length > show.length) S.text(box.x, Math.min(H - fs * 0.5, box.y + (tr.length + 1.6) * tfs * 1.75), 'Nur die ersten ' + Dat.CMAX + ' Teile', { size: fs * 0.8, col: 'M', al: 'l', bs: 'm' });
    if (D.kind === 'num') S.text(W / 2, H - fs * 0.7, 'Ein Kuchendiagramm zeigt Teile eines Ganzen. Für Zahlenwerte passt das Histogramm besser.', { size: fs * 0.85, col: ST_O, al: 'c', bs: 'm' });
    return;
  }
  // Balkendiagramm und Histogramm
  const L = pad + fs * 3.6, R = W - pad - fs * 0.6, T = pad + fs * 2.2, B = H - pad - fs * (P.y0 > 0 ? 3.6 : 2.4), show = type === 'bar' ? rows.slice(0, 40) : rows;
  const val = r => (rel ? r.h / n * 100 : r.h), vmax = Math.max(...show.map(val)), y0 = Math.max(0, Math.min(P.y0 || 0, vmax * 0.95));
  const stp = Stat.niceStep(vmax - y0 || 1, 5), top = Math.ceil(vmax / stp - 1e-9) * stp + (Math.abs(vmax / stp - Math.round(vmax / stp)) < 1e-9 ? stp : 0);
  const Y = v => B - (Math.max(v, y0) - y0) / (top - y0) * (B - T);
  for (let t = Math.ceil(y0 / stp - 1e-9) * stp; t <= top + 1e-9; t += stp) { S.line(L, Y(t), R, Y(t), { col: 'G', lw: 1 }); S.text(L - fs * 0.4, Y(t), Dat.fmt(t, 2) + (rel ? ' %' : ''), { size: fs * 0.8, col: 'M', al: 'r', bs: 'm' }); }
  S.line(L, T - fs * 0.4, L, B, { col: 'L', lw: 1.4 }); shl(S, 'axis', [[L, T - fs * 0.4], [L, B]]);
  S.text(L - fs * 0.2, T - fs * 1.2, rel ? 'relative Häufigkeit' : 'absolute Häufigkeit', { size: fs * 0.8, col: 'M', al: 'l', bs: 'm' });
  if (type === 'bar') {
    const slot = (R - L) / show.length, bw = slot * 0.62;
    show.forEach((r, i) => { const xc = L + slot * (i + 0.5); S.rect(xc - bw / 2, Y(val(r)), bw, B - Y(val(r)), { fill: D.kind === 'cat' ? DAT_COL[i % DAT_COL.length] : ST_B, a: 0.85 });
      if (slot > fs * 1.6 || i % Math.ceil(fs * 1.6 / slot) === 0) S.text(xc, B + fs * 0.9, r.lab, { size: fs * (slot > fs * 4 ? 0.85 : 0.72), col: 'M', al: 'c', bs: 'm' }); });
    shlBox(S, 'bars', L, T, R, B);
    if (rows.length > show.length) S.text(R, T - fs * 1.2, 'Nur die ersten 40 Werte', { size: fs * 0.8, col: 'M', al: 'r', bs: 'm' });
    if (D.kind === 'num' && rows.length > 10) S.text((L + R) / 2, T + fs * 0.6, 'Ein Balken pro Zahlenwert ist wenig übersichtlich: Ein Histogramm fasst die Werte in Klassen zusammen.', { size: fs * 0.82, col: ST_O, al: 'c', bs: 'm' });
  } else {
    const lo = rows[0].lo, hi = rows[rows.length - 1].hi, X = v => L + fs * 0.6 + (v - lo) / (hi - lo) * (R - L - fs * 1.2);
    rows.forEach(r => S.rect(X(r.lo), Y(val(r)), X(r.hi) - X(r.lo), B - Y(val(r)), { fill: ST_B, stroke: 'W', lw: 1.2, a: 0.8 }));
    const sk = Math.ceil(fs * 2.4 / ((R - L) / rows.length));
    rows.forEach((r, i) => { if (i % sk === 0) S.text(X(r.lo), B + fs * 0.9, datF(r.lo), { size: fs * 0.8, col: 'M', al: 'c', bs: 'm' }); });
    S.text(X(hi), B + fs * 0.9, datF(hi), { size: fs * 0.8, col: 'M', al: 'c', bs: 'm' }); if (P.unit) S.text(R, B + fs * 2.1, P.unit, { size: fs * 0.8, col: 'M', al: 'r', bs: 'm' });
    shlBox(S, 'bars', X(lo), T, X(hi), B);
  }
  S.line(L, B, R, B, { col: 'L', lw: 1.4 });
  if (y0 > 0) { S.text((L + R) / 2, H - pad - fs * 0.6, 'Achtung: Die y-Achse beginnt bei ' + Dat.fmt(y0, 2) + ' und nicht bei 0. Unterschiede wirken grösser, als sie sind.', { size: fs * 0.88, col: ST_R, al: 'c', bs: 'm', bold: true });
    shlBox(S, 'warn', L, H - pad - fs * 1.3, R, H - pad + fs * 0.1); S.line(L - 5, B - 4, L + 5, B - 8, { col: ST_R, lw: 1.5 }); S.line(L - 5, B - 9, L + 5, B - 13, { col: ST_R, lw: 1.5 }); }
}

// ── Lagemasse ──
function datSceneLoc(S, W, H, C) {
  const P = C.P, fs = C.fs, D = datCur(P.raw); if (D.kind === 'empty') return datEmpty(S, W, H, C);
  const pad = fs * 0.8;
  if (D.kind === 'cat') {                                                // Kategorien: nur der Modus
    const cs = D.cs.slice(0, 20), md = Dat.catModes(D.cs), hmax = Math.max(...cs.map(c => c.h)), L = pad + fs * 2.4, R = W - pad, T = pad + fs * 2.4, B = H - pad - fs * 2.2, slot = (R - L) / cs.length;
    S.text(W / 2, pad + fs * 0.5, md.length ? 'Für Kategorien gibt es nur den Modus (violett).' : 'Für Kategorien gibt es nur den Modus. Hier kommen alle Kategorien gleich oft vor: kein Modus.', { size: fs, col: ST_V, al: 'c', bs: 'm', bold: true });
    cs.forEach((c, i) => { const xc = L + slot * (i + 0.5), h = c.h / hmax * (B - T), isM = md.indexOf(c.c) >= 0; S.rect(xc - slot * 0.3, B - h, slot * 0.6, h, { fill: isM ? ST_V : ST_B, a: 0.8 }); S.text(xc, B + fs * 0.9, c.c, { size: fs * 0.8, col: 'M', al: 'c', bs: 'm' }); S.text(xc, B - h - fs * 0.5, String(c.h), { size: fs * 0.8, col: 'T', al: 'c', bs: 'm' }); if (isM) shlBox(S, 'mode', xc - slot * 0.34, B - h - fs, xc + slot * 0.34, B + 2); });
    S.line(L, B, R, B, { col: 'L', lw: 1.4 }); return;
  }
  const s = D.st, [lo, hi] = datRange(D.vals), box = [{ l: '\\col{o}{\\bar x' + Dat.eq(s.mean) + '}' }, { l: '\\col{g}{\\text{Median}=' + datF(s.med) + '}' }, { l: '\\col{v}{\\text{Modus:}\\ ' + (s.modes.length ? s.modes.slice(0, 3).map(datF).join(';\\ ') + (s.modes.length > 3 ? '\\ldots' : '') : '\\text{keiner}') + '}' }];
  const bh = datBox(S, W - pad, pad, box.map(b => b.l), C, 'box', 12);
  const hmx = Math.max(...s.fr.map(f => f.h)), dh = Math.min(H - pad - bh - fs * 6, fs * 1.3 * (2 * hmx + 1) + fs * 2), top0 = pad + bh + fs * 1.2;
  const ax = datAxis(S, pad + fs, W - pad - fs, Math.min(H - pad - fs * 3.4, top0 + Math.max(dh + fs * 2.5, (H - top0) * 0.6)), lo, hi, C, { unit: P.unit });
  const dd = datDots(S, ax, D.vals, C, { h: ax.y - top0 - fs * 2, rmax: 0.6, drag: D.vals.length <= 60 ? datDrag(P) : null }), top = Math.max(top0, dd.top - fs * 2.2);
  // Modus: Ring um die häufigsten Werte
  if (s.modes.length && s.modes.length <= 6) s.modes.forEach(v => { const ys = D.vals.map((w, i) => (w === v ? dd.pos[i][1] : null)).filter(y => y !== null), x = ax.X(v), y0 = Math.min(...ys) - dd.r - 3, y1 = Math.max(...ys) + dd.r + 3; S.rect(x - dd.r - 3, y0, 2 * dd.r + 6, y1 - y0, { stroke: ST_V, lw: 2, r: 4 }); shlBox(S, 'mode', x - dd.r - 4, y0 - 1, x + dd.r + 4, y1 + 1); });
  // Median: grüne Linie; Mittelwert: Dreieck unter der Achse (die Punkte sind dort im Gleichgewicht)
  const xm = ax.X(s.med); S.line(xm, top, xm, ax.y, { col: ST_G, lw: 2.2 }); S.text(xm, top - fs * 0.5, 'Median', { size: fs * 0.85, col: ST_G, al: 'c', bs: 'm', bold: true }); shl(S, 'med', [[xm, top], [xm, ax.y]]);
  const xa = ax.X(s.mean), ty = ax.y + fs * 1.6; S.line(xa, top + fs * 1.4, xa, ax.y, { col: ST_O, lw: 1.6, dash: [5, 4] });
  S.poly([[xa, ax.y + 3], [xa - fs * 0.7, ty], [xa + fs * 0.7, ty]], { fill: ST_O, col: ST_O, close: true, lw: 1 }); S.rich(xa, ty + fs * 1.0, '\\col{o}{\\bar x}', { size: fs, col: 'T', al: 'c', bs: 'm' });
  shlC(S, 'mean', xa, ax.y + fs * 0.8, fs * 1.4);
  if (!C.exp && D.vals.length <= 60) S.text(pad, top - fs * 0.5, 'Ziehe einen Punkt: Wie reagieren Mittelwert und Median?', { size: fs * 0.82, col: 'M', al: 'l', bs: 'm' });
}

// ── Streumasse ──
function datSceneSpread(S, W, H, C) {
  const P = C.P, fs = C.fs, D = datCur(P.raw); if (D.kind !== 'num') return datEmpty(S, W, H, C, D.kind === 'cat' ? 'Streumasse gibt es nur für Zahlenwerte.' : null);
  const pad = fs * 0.8, D2 = P.cmp ? datCur2(P.raw2) : null, s = D.st, s2 = D2 && D2.kind === 'num' ? D2.st : null;
  const [lo, hi] = datRange(D.vals.concat(s2 ? D2.vals : []), P.band ? [s.mean - s.sd, s.mean + s.sd].concat(s2 ? [s2.mean - s2.sd, s2.mean + s2.sd] : []) : []);
  const lines = (s2 ? [{ t: P.name || 'Reihe A', c: ST_B, notr: !!P.name }] : []).concat(['\\col{b}{R=' + datF(s.R) + ',\\ \\sigma' + Dat.eq(s.sd) + '}']);
  if (s2) lines.push({ t: P.name2 || 'Reihe B', c: ST_V, notr: !!P.name2 }, '\\col{v}{R=' + datF(s2.R) + ',\\ \\sigma' + Dat.eq(s2.sd) + '}');
  const bh = datBox(S, W - pad, pad, lines, C, 'box', 11), x0 = pad + fs, x1 = W - pad - fs;
  const sqH = P.sq && !s2 && D.vals.length <= 30 ? Math.min(H * 0.32, fs * 9) : 0, rowH = (H - pad - bh - fs * 1.5 - sqH - (sqH ? fs * 2.2 : 0)) / (s2 ? 2 : 1);
  const row = (DD, ss, k, col, name) => {
    const yTop = pad + bh + fs * 1.2 + rowH * k, ax = datAxis(S, x0, x1, yTop + rowH - fs * 2.6, lo, hi, C, { unit: k === (s2 ? 1 : 0) ? P.unit : '' });
    if (P.band) { const a = ax.X(ss.mean - ss.sd), b = ax.X(ss.mean + ss.sd); S.rect(a, yTop + fs * 0.6, b - a, ax.y - yTop - fs * 0.6, { fill: ST_V, a: 0.1 }); S.rich((a + b) / 2, yTop + fs * 0.2, '\\col{v}{\\bar x\\pm\\sigma}', { size: fs * 0.85, col: 'T', al: 'c', bs: 'm' }); shlBox(S, 'band', a, yTop, b, ax.y); }
    // wenige Werte mit Abweichungen: jeder Wert auf einer eigenen Zeile (sortiert), Pfeil vom Mittelwert zum Wert; sonst Punktdiagramm
    const xa = ax.X(ss.mean), lad = P.dev && DD.vals.length <= 30;
    if (lad) {
      const nn = ss.n, rh = Math.min(fs * 1.15, (ax.y - yTop - fs * 1.6) / nn), r = Math.max(2, Math.min(fs * 0.38, rh * 0.42));
      ss.sorted.forEach((v, i) => { const y = ax.y - fs * 0.5 - rh * (i + 0.5), x = ax.X(v);
        if (Math.abs(x - xa) > r) { S.line(xa, y, x - Math.sign(x - xa) * r, y, { col: v > ss.mean ? ST_G : ST_R, lw: 2, a: 0.85 }); shl(S, 'dev', [[xa, y], [x, y]]); }
        S.circ(x, y, r, { fill: col, stroke: 'W', lw: 1 }); });
      shlBox(S, 'dots', ax.x0, ax.y - fs * 0.5 - rh * nn, ax.x1, ax.y);
    } else datDots(S, ax, DD.vals, C, { h: ax.y - yTop - fs * 1.4, col: col, id: 'dots' });
    S.line(xa, yTop + fs * 0.8, xa, ax.y + 4, { col: ST_O, lw: 2, dash: [5, 4] }); S.rich(xa, ax.y + fs * 1.9, '\\col{o}{\\bar x' + Dat.eq(ss.mean) + '}', { size: fs * 0.85, col: 'T', al: 'c', bs: 'm' }); shl(S, 'mean', [[xa, yTop + fs * 0.8], [xa, ax.y]]);
    const a = ax.X(ss.min), b = ax.X(ss.max), yb = ax.y + fs * 2.9; S.line(a, yb, b, yb, { col: ST_B, lw: 1.6 }); S.line(a, yb - 4, a, yb + 4, { col: ST_B, lw: 1.6 }); S.line(b, yb - 4, b, yb + 4, { col: ST_B, lw: 1.6 });
    S.text(a - fs * 0.4, yb, 'R', { size: fs * 0.85, col: ST_B, al: 'r', bs: 'm', bold: true }); shlBox(S, 'R', a - fs, yb - 6, b + 2, yb + 6);
    if (name) S.text(x0, yTop + fs * 0.2, name, { size: fs * 0.9, col: col, al: 'l', bs: 'm', bold: true });
    return ax;
  };
  const ax = row(D, s, 0, ST_B, s2 ? (P.name || 'Reihe A') : ''); if (s2) row(D2, s2, 1, ST_V, P.name2 || 'Reihe B');
  if (sqH) {                                                              // Abweichungsquadrate nebeneinander; violett das «mittlere» Quadrat mit der Seite σ
    const sc = (ax.x1 - ax.x0) / (ax.hi - ax.lo), sides = s.sorted.map(v => Math.abs(v - s.mean));
    const tot = sides.reduce((a, b) => a + b, 0) + s.sd + fs * 0.25 * (sides.length + 2);
    const k = Math.min(sc, (W - 2 * pad - fs * 0.25 * (sides.length + 2) - fs * 7.5) / Math.max(1e-9, sides.reduce((a, b) => a + b, 0) + s.sd), (sqH - fs * 1.6) / Math.max(1e-9, Math.max(...sides, s.sd)));
    const yb = H - pad - fs * 0.4; let x = pad;
    S.text(pad, yb - sqH - fs * 0.2, 'Abweichungsquadrate (x − x̄)² und ihr Mittelwert σ²:', { size: fs * 0.85, col: 'M', al: 'l', bs: 'm' });
    sides.forEach(d => { const a = d * k; if (a > 0.5) { S.rect(x, yb - a, a, a, { fill: ST_G, stroke: ST_G, lw: 1, a: 0.25 }); shlBox(S, 'sq', x, yb - a, x + a, yb); } x += a + fs * 0.25; });
    x += fs * 0.6; const a = s.sd * k; S.rect(x, yb - a, a, a, { fill: ST_V, stroke: ST_V, lw: 1.5, a: 0.3 }); shlBox(S, 'sig', x - 2, yb - a - 2, x + a + 2, yb + 2);
    S.rich(x + a + fs * 0.5, yb - a / 2, '\\col{v}{\\sigma^2' + Dat.eq(s.vr) + '}', { size: fs * 0.9, col: 'T', al: 'l', bs: 'm' });
  }
}
function datCur2(raw) { const r = Dat.parse(raw); r.st = r.kind === 'num' ? Dat.stats(r.vals) : null; return r; }

// ── Quartile und Boxplot ──
function datBoxplot(S, ax, s, y, h, C, col, ids) {
  const fs = C.fs, X = ax.X, a = X(s.Q1), b = X(s.Q3), m = X(s.med);
  S.line(X(s.min), y, a, y, { col, lw: 1.8 }); S.line(b, y, X(s.max), y, { col, lw: 1.8 });
  [s.min, s.max].forEach(v => S.line(X(v), y - h * 0.3, X(v), y + h * 0.3, { col, lw: 1.8 }));
  S.rect(a, y - h / 2, b - a, h, { fill: col, stroke: col, lw: 1.8, a: 0.16 }); S.line(m, y - h / 2, m, y + h / 2, { col: ST_G, lw: 3 });
  if (ids) { shlBox(S, 'box', a - 2, y - h / 2 - 2, b + 2, y + h / 2 + 2); shl(S, 'whisk', [[X(s.min), y], [a, y]]); shl(S, 'whisk', [[b, y], [X(s.max), y]]); shl(S, 'med', [[m, y - h / 2], [m, y + h / 2]]); }
  const lab = [[s.min, 'Min'], [s.Q1, 'Q₁'], [s.med, 'Me'], [s.Q3, 'Q₃'], [s.max, 'Max']]; let last = -1e9;
  lab.forEach(([v, t], i) => { const px = X(v), up = i % 2 === 1; if (Math.abs(px - last) < fs * 2.2 && !up) return; S.text(px, y + (up ? -h / 2 - fs * 0.6 : h / 2 + fs * 0.75), t + ' ' + datF(v), { size: fs * 0.78, col: i === 2 ? ST_G : 'M', al: 'c', bs: 'm', bold: i === 2 }); if (!up) last = px; });
}
function datSceneBox(S, W, H, C) {
  const P = C.P, fs = C.fs, D = datCur(P.raw); if (D.kind !== 'num') return datEmpty(S, W, H, C, D.kind === 'cat' ? 'Quartile gibt es nur für Zahlenwerte.' : null);
  const pad = fs * 0.8, s = D.st, D2 = P.cmp ? datCur2(P.raw2) : null, s2 = D2 && D2.kind === 'num' ? D2.st : null, n = s.n; let y = pad;
  if (P.list && n <= 30) {                                               // sortierte Liste mit Hälften
    const cw = Math.min(fs * 2.9, (W - 2 * pad) / n), ch = fs * 1.8, x0 = (W - cw * n) / 2, fz = Math.min(fs * 0.85, cw * 0.36);
    S.text(W / 2, y + fs * 0.5, 'Sortierte Liste (n = ' + n + ')', { size: fs * 0.95, col: 'T', al: 'c', bs: 'm', bold: true }); y += fs * 1.3;
    const mid = n % 2 ? [(n - 1) / 2] : [n / 2 - 1, n / 2];
    s.sorted.forEach((v, i) => { const isM = mid.indexOf(i) >= 0; S.rect(x0 + i * cw, y, cw, ch, { fill: isM ? ST_G : 'W', stroke: 'L', lw: 1, a: isM ? 0.25 : 1 }); S.text(x0 + (i + 0.5) * cw, y + ch / 2, datF(v), { size: fz, col: 'T', al: 'c', bs: 'm' }); });
    shlBox(S, 'list', x0 - 2, y - 2, x0 + n * cw + 2, y + ch + 2); if (mid.length) shlBox(S, 'med', x0 + mid[0] * cw, y, x0 + (mid[mid.length - 1] + 1) * cw, y + ch);
    const h = Math.floor(n / 2), br = (i0, i1, col, id, txt) => { if (i1 < i0) return; const a = x0 + i0 * cw + 2, b = x0 + (i1 + 1) * cw - 2, yy = y + ch + fs * 0.5; S.line(a, yy, b, yy, { col, lw: 2 }); S.line(a, yy - 5, a, yy, { col, lw: 2 }); S.line(b, yy - 5, b, yy, { col, lw: 2 }); S.rich((a + b) / 2, yy + fs * 0.9, txt, { size: fs * 0.88, col: 'T', al: 'c', bs: 'm' }); shlBox(S, id, a - 2, y - 2, b + 2, yy + fs * 1.6); };
    if (n > 1) { br(0, h - 1, ST_B, 'low', '\\col{b}{Q_1=' + datF(s.Q1) + '}'); br(n - h, n - 1, ST_O, 'up', '\\col{o}{Q_3=' + datF(s.Q3) + '}'); }
    y += ch + fs * 2.6;
  } else if (P.list) { S.text(W / 2, y + fs * 0.5, 'Sortierte Liste: ' + n + ' Werte (für die Anzeige zu viele)', { size: fs * 0.85, col: 'M', al: 'c', bs: 'm' }); y += fs * 1.5; }
  const [lo, hi] = datRange(D.vals.concat(s2 ? D2.vals : [])), bh = Math.min(fs * 3, (H - y - pad) / (s2 ? 5 : 3.4));
  const ax = datAxis(S, pad + fs, W - pad - fs, H - pad - fs * 1.8, lo, hi, C, { unit: P.unit });
  const bh2 = Math.min(bh, fs * 2.6), yb1 = s2 ? ax.y - fs * 2.6 - bh2 * 4.2 : ax.y - fs * 2.4 - bh2 * 1.2;
  if (s2) S.text(pad, yb1 - bh2 / 2 - fs * 1.2, P.name || 'Reihe A', { size: fs * 0.9, col: ST_B, al: 'l', bs: 'm', bold: true });
  datBoxplot(S, ax, s, yb1, bh2, C, ST_B, true);
  if (s2) { const yb2 = ax.y - fs * 2.4 - bh2 * 1.2; S.text(pad, yb2 - bh2 / 2 - fs * 1.2, P.name2 || 'Reihe B', { size: fs * 0.9, col: ST_V, al: 'l', bs: 'm', bold: true }); datBoxplot(S, ax, s2, yb2, bh2, C, ST_V, false); }
  S.rich(W - pad, y + fs * 0.6, '\\text{Quartilsdifferenz } Q_3-Q_1=' + datF(s.IQR), { size: fs * 0.88, col: 'T', al: 'r', bs: 'm' });
}

// ── Bivariate Daten: Kontingenztafel und gruppiertes Balkendiagramm ──
function datSceneBiv(S, W, H, C) {
  const P = C.P, fs = C.fs, B = Dat.bivOk(P.biv); if (!B) return datEmpty(S, W, H, C, 'Die Kontingenztafel braucht mindestens 2 Zeilen und 2 Spalten.');
  const m = Dat.biv(B), pad = fs * 0.8, nr = B.r.length, nc = B.c.length, si = Math.min(P.si, nr - 1), sj = Math.min(P.sj, nc - 1), wide = W > H * 1.2;
  const tb = wide ? { x: pad, y: pad + fs * 1.4, w: W * 0.5 - pad, h: H * 0.55 } : { x: pad, y: pad + fs * 1.4, w: W - 2 * pad, h: H * 0.38 };
  const cols = [{ h: B.rn + ' \\ ' + B.cn, w: Math.max(8, Math.min(14, Math.max((B.rn.length + B.cn.length) * 0.55 + 2.4, Math.max(...B.r.map(r => r.length)) * 0.6 + 1.4))), al: 'l' }].concat(B.c.map(c => ({ h: c, w: Math.max(5, Math.min(9, c.length * 0.62 + 1.4)) }))).concat([{ h: 'Total', w: 4.6 }]);
  const rows = B.r.map((r, i) => [r].concat(B.n[i].map(String)).concat([String(m.rs[i])])); rows.push(['Total'].concat(m.cs.map(String)).concat([String(m.N)]));
  const tfs = Math.max(7, stTableFs(C, tb, cols, rows.length)), rh = tfs * 1.75, cx = [tb.x]; cols.forEach(c => cx.push(cx[cx.length - 1] + c.w * tfs));
  S.text(tb.x, pad + fs * 0.4, 'Kontingenztafel (n = ' + m.N + ')', { size: fs, col: 'T', al: 'l', bs: 'm', bold: true });
  // Bezug hervorheben: Zeile, Spalte oder ganze Tafel
  const cell = (i, j) => [cx[j + 1], tb.y + rh * (i + 1), cx[j + 2], tb.y + rh * (i + 2)];
  let ref;
  if (P.ref === 'row') ref = [cx[1], tb.y + rh * (si + 1), cx[nc + 2], tb.y + rh * (si + 2)];
  else if (P.ref === 'col') ref = [cx[sj + 1], tb.y + rh, cx[sj + 2], tb.y + rh * (nr + 2)];
  else ref = [cx[1], tb.y + rh, cx[nc + 2], tb.y + rh * (nr + 2)];
  S.rect(ref[0], ref[1], ref[2] - ref[0], ref[3] - ref[1], { fill: ST_O, a: 0.13 }); shlBox(S, 'ref', ref[0] - 2, ref[1] - 2, ref[2] + 2, ref[3] + 2);
  stTable(S, tb.x, tb.y, cols, rows, { fs: tfs, sum: true }, C); shlBox(S, 'tab', tb.x - 3, tb.y - 3, cx[nc + 2] + 3, tb.y + rh * (nr + 2) + 3);
  S.line(cx[nc + 1], tb.y, cx[nc + 1], tb.y + rh * (nr + 2), { col: 'L', lw: 1.2 });
  const c0 = cell(si, sj); S.rect(c0[0] + 1, c0[1] + 1, c0[2] - c0[0] - 2, c0[3] - c0[1] - 2, { stroke: ST_V, lw: 2.4 }); shlBox(S, 'cell', c0[0] - 2, c0[1] - 2, c0[2] + 2, c0[3] + 2);
  const refT = P.ref === 'row' ? m.rs[si] : P.ref === 'col' ? m.cs[sj] : m.N, refN = P.ref === 'row' ? B.r[si] : P.ref === 'col' ? B.c[sj] : 'alle';
  const ft = tb.y + rh * (nr + 2) + fs * 1.6;
  S.text(tb.x, ft - fs * 0.5, P.ref === 'row' ? 'Anteil innerhalb der Zeile:' : P.ref === 'col' ? 'Anteil innerhalb der Spalte:' : 'Anteil an allen:', { size: fs * 0.92, col: 'T', al: 'l', bs: 'm' });
  S.text(tb.x, ft + fs * 0.5, P.ref === 'row' ? '«' + B.c[sj] + '» / «' + B.r[si] + '»' : P.ref === 'col' ? '«' + B.r[si] + '» / «' + B.c[sj] + '»' : '«' + B.r[si] + '», «' + B.c[sj] + '»', { size: fs * 0.88, col: 'M', al: 'l', bs: 'm', notr: true });
  S.rich(tb.x, ft + fs * 2.3, '\\frac{' + B.n[si][sj] + '}{' + refT + '}' + (refT ? Dat.eq(B.n[si][sj] / refT * 100, 2) + '\\,\\%' : ''), { size: fs * 1.25, col: ST_V, al: 'l', bs: 'm', bold: true });
  shlBox(S, 'frac', tb.x - 2, ft - fs * 0.8, tb.x + fs * 14, ft + fs * 3.2);
  if (!C.exp) for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { const c = cell(i, j); S.hits.push({ id: 'c' + i + '_' + j, x: c[0], y: c[1], w: c[2] - c[0], h: c[3] - c[1], on: () => { P.si = i; P.sj = j; } }); }
  if (!C.exp && refN) S.text(tb.x, Math.min(H - fs * 0.5, ft + fs * 4.2), 'Klicke auf ein Feld der Tafel.', { size: fs * 0.8, col: 'M', al: 'l', bs: 'm' });
  // gruppiertes Balkendiagramm: Anteile innerhalb jeder Gruppe
  const byRow = P.grp !== 'col', G = byRow ? B.r : B.c, K = byRow ? B.c : B.r, share = (g, k) => (byRow ? (m.rs[g] ? B.n[g][k] / m.rs[g] : 0) : (m.cs[g] ? B.n[k][g] / m.cs[g] : 0));
  const ch = wide ? { x: W * 0.52 + pad, y: pad, w: W * 0.48 - 2 * pad, h: H - 2 * pad } : { x: pad, y: H * 0.38 + fs * 7, w: W - 2 * pad, h: H - (H * 0.38 + fs * 7) - pad };
  if (ch.h < fs * 6) return;
  const L = ch.x + fs * 3.2, R = ch.x + ch.w, T = ch.y + fs * 2.8, Bt = ch.y + ch.h - fs * 2.2, Y = v => Bt - v * (Bt - T);
  S.text(ch.x + ch.w / 2, ch.y + fs * 0.5, 'Anteile innerhalb jeder Gruppe', { size: fs * 0.92, col: 'T', al: 'c', bs: 'm', bold: true });
  [0, 0.25, 0.5, 0.75, 1].forEach(v => { S.line(L, Y(v), R, Y(v), { col: 'G', lw: 1 }); S.text(L - fs * 0.3, Y(v), Math.round(v * 100) + ' %', { size: fs * 0.78, col: 'M', al: 'r', bs: 'm' }); });
  const gw = (R - L) / G.length, bw = gw * 0.8 / K.length;
  G.forEach((g, gi) => { K.forEach((k, ki) => { const v = share(gi, ki), x = L + gw * gi + gw * 0.1 + bw * ki; S.rect(x, Y(v), bw * 0.92, Bt - Y(v), { fill: DAT_COL[ki % DAT_COL.length], a: 0.85 }); if (bw > fs * 2.2) S.text(x + bw * 0.46, Y(v) - fs * 0.45, Dat.fmt(v * 100, 1) + ' %', { size: fs * 0.7, col: 'M', al: 'c', bs: 'm' }); });
    S.text(L + gw * (gi + 0.5), Bt + fs * 0.9, g, { size: fs * 0.82, col: 'T', al: 'c', bs: 'm' }); });
  S.line(L, Bt, R, Bt, { col: 'L', lw: 1.4 }); shlBox(S, 'bars', L, T - fs * 0.4, R, Bt + 2);
  let lx = L; K.forEach((k, ki) => { S.rect(lx, ch.y + fs * 1.3, fs * 0.8, fs * 0.8, { fill: DAT_COL[ki % DAT_COL.length], a: 0.85 }); S.text(lx + fs * 1.1, ch.y + fs * 1.7, k, { size: fs * 0.8, col: 'M', al: 'l', bs: 'm' }); lx += fs * 2 + k.length * fs * 0.5; });
}

// Texte im Bild, die aus den Daten stammen (Namen, Kategorien, Klassen), werden nicht übersetzt
function datNotr(fn) {
  return (S, W, H, C) => {
    const k = S.p.length; fn(S, W, H, C);
    const P = C.P, D = datCur(P.raw), B = Dat.bivOk(P.biv), set = new Set([P.name, P.name2, datName(P)].filter(Boolean));
    if (D.kind !== 'empty') { datRows(D, P).forEach(r => set.add(r.lab)); if (D.kind === 'num') datRows(D, P, true).forEach(r => set.add(r.lab)); }
    if (B) B.r.concat(B.c, [B.rn, B.cn, B.rn + ' \\ ' + B.cn]).forEach(x => set.add(x));
    for (let i = k; i < S.p.length; i++) { const p = S.p[i]; if (p.t === 'text' && !p.rich && set.has(p.s)) p.notr = true; }
  };
}

// ═══════════════════════════════════════════════════════════════════
// Rechenwege
// ═══════════════════════════════════════════════════════════════════
const datMk = () => { const st = []; const f = k => (s, sc) => { st.push({ k, s, sc }); }; return { st, p: f('p'), e: f('e'), res: f('res'), note: f('note') }; };
const datT = s => String(s).replace(/[\\{}$%#&_^~]/g, c => ({ '\\': '/', '{': '(', '}': ')', '$': 'S', '%': ' %', '#': 'Nr.', '&': '+', '_': ' ', '^': ' ', '~': ' ' }[c]));   // Kategorie als \text{…}
const datL = (vals, max) => vals.slice(0, max).map(datF).join(',\\ ') + (vals.length > max ? ',\\ \\ldots' : '');
const datN = s => '$\\text{' + datT(s) + '}$';   // Name aus den Daten im Fliesstext: bleibt unübersetzt
const datLs = (vals, max) => vals.slice(0, max).map(v => '$' + datF(v) + '$').join(', ') + (vals.length > max ? ', …' : '');   // einzeln gesetzt, damit die Zeile umbricht
function datDoc(v, P) {
  if (v === 'biv') return datDocBiv(P);
  const D = datCur(P.raw), B = datMk();
  if (D.kind === 'empty') { B.p('Noch keine Daten. Gib links eine Liste ein, lade eine Datei oder wähle ein Beispiel.'); return { title: 'Datenanalyse', st: B.st }; }
  const n = D.vals.length;
  if (v === 'freq' || v === 'chart') {
    const rows = v === 'chart' && P.type === 'hist' && D.kind === 'num' ? datRows(D, P, true) : datRows(D, P), show = rows.slice(0, 12);
    B.p('**Stichprobenumfang:** $n=' + n + '$' + (D.kind === 'num' ? ' Zahlenwerte' : ' Werte in ' + rows.length + ' Kategorien') + '.');
    if (D.kind === 'num' && (P.cls || (v === 'chart' && P.type === 'hist'))) B.p('**Klassen:** Breite $' + datF(P.w) + '$, rechts offene Intervalle ab $' + datF(P.a) + '$. Ein Wert auf einer Grenze gehört zur Klasse rechts davon.');
    if (v === 'chart' && P.type === 'pie') {
      B.p('**Winkel** eines Sektors: relative Häufigkeit mal $360^\\circ$.');
      show.forEach(r => B.e('\\text{' + datT(r.lab) + '}:\\ \\ \\frac{' + r.h + '}{' + n + '}\\cdot 360^\\circ' + Dat.eq(r.h / n * 360, 2) + '^\\circ'));
      if (D.kind === 'num') B.note('Ein Kuchendiagramm passt zu Kategorien, die zusammen ein Ganzes bilden. Zahlenwerte stellt man mit einem Histogramm dar.');
    } else {
      B.p('**Relative Häufigkeit** = absolute Häufigkeit geteilt durch $n$:');
      show.forEach(r => B.e('\\text{' + datT(r.lab) + '}:\\ \\ \\frac{' + r.h + '}{' + n + '}' + Dat.eq(r.h / n * 100, 2) + '\\,\\%'));
    }
    if (rows.length > show.length) B.note('Es gibt ' + rows.length + ' Zeilen; hier stehen die ersten 12.');
    B.note('Die absoluten Häufigkeiten ergeben zusammen $n=' + n + '$, die relativen zusammen $100\\,\\%$.');
    if (v === 'chart' && P.type !== 'pie' && P.y0 > 0) B.note('Die y-Achse beginnt nicht bei $0$: Die Balken sind nicht mehr proportional zu den Häufigkeiten.');
    B.res(v === 'chart' ? (P.type === 'pie' ? 'Die Winkel ergeben zusammen $360^\\circ$' : P.type === 'hist' ? 'Histogramm: Balken ohne Lücke, Breite = Klassenbreite' : 'Balkendiagramm: ein Balken pro ' + (D.kind === 'cat' ? 'Kategorie' : 'Wert')) : 'Häufigkeitstabelle mit $n=' + n + '$');
    return { title: v === 'chart' ? 'Diagramm' : 'Häufigkeiten', st: B.st };
  }
  if (D.kind === 'cat') {
    const md = Dat.catModes(D.cs);
    B.p('Die Werte sind Kategorien. Mittelwert, Median, Streuung und Quartile gibt es dafür nicht, nur den **Modus** (häufigste Kategorie).');
    D.cs.slice(0, 12).forEach(c => B.e('\\text{' + datT(c.c) + '}:\\ ' + c.h));
    B.res(md.length ? 'Modus: ' + md.map(datN).join(', ') : 'Kein Modus: alle Kategorien gleich häufig');
    return { title: 'Lagemasse', st: B.st };
  }
  const s = D.st;
  if (v === 'loc') {
    B.p('**Mittelwert** (Summe geteilt durch $n$):');
    const few = s.fr.length <= 6 && s.fr.length < n;
    if (n <= 10) B.e('\\bar x=\\frac{' + D.vals.map(datF).join('+').replace(/\+-/g, '-') + '}{' + n + '}=\\frac{' + datF(s.sum) + '}{' + n + '}' + Dat.eq(s.mean));
    else if (few) B.e('\\bar x=\\frac{' + s.fr.map(f => f.h + '\\cdot ' + (f.v < 0 ? '(' + datF(f.v) + ')' : datF(f.v))).join('+') + '}{' + n + '}=\\frac{' + datF(s.sum) + '}{' + n + '}' + Dat.eq(s.mean));
    else B.e('\\bar x=\\frac{' + datF(s.sum) + '}{' + n + '}' + Dat.eq(s.mean));
    B.p('**Median:** Daten sortieren' + (n <= 30 ? ': ' + datLs(s.sorted, 30) : '') + '.');
    if (n % 2) B.p('$n=' + n + '$ ist ungerade: Der Median ist der ' + ((n + 1) / 2) + '. Wert, also $' + datF(s.med) + '$.');
    else { B.p('$n=' + n + '$ ist gerade: Der Median ist der Mittelwert des ' + (n / 2) + '. und des ' + (n / 2 + 1) + '. Werts.'); B.e('\\frac{' + datF(s.sorted[n / 2 - 1]) + '+' + (s.sorted[n / 2] < 0 ? '(' + datF(s.sorted[n / 2]) + ')' : datF(s.sorted[n / 2])) + '}{2}=' + datF(s.med)); }
    B.p('**Modus:** ' + (s.modes.length ? (s.modes.length === 1 ? 'Der Wert $' + datF(s.modes[0]) + '$ kommt am häufigsten vor (' + s.hmax + '-mal).' : 'Die Werte $' + s.modes.slice(0, 6).map(datF).join(';\\ ') + '$ kommen gleich oft am häufigsten vor (je ' + s.hmax + '-mal).') : 'Jeder Wert kommt gleich oft vor: Es gibt keinen Modus.'));
    if (s.sd > 0 && Math.abs(s.mean - s.med) > 0.5 * s.sd) B.note('Mittelwert und Median liegen weit auseinander: Einzelne extreme Werte (Ausreisser) ziehen den Mittelwert mit, den Median kaum.');
    B.res('$\\bar x' + Dat.eq(s.mean) + '$, Median $' + datF(s.med) + '$, Modus ' + (s.modes.length ? '$' + s.modes.slice(0, 3).map(datF).join(';\\ ') + '$' : 'keiner'));
    return { title: 'Lagemasse', st: B.st };
  }
  if (v === 'spread') {
    const ser = (DD, ss, nm) => {
      if (nm) B.p('**Reihe:** ' + datN(nm));
      B.p('**Spannweite:** grösster minus kleinster Wert.');
      B.e('R=' + datF(ss.max) + '-' + (ss.min < 0 ? '(' + datF(ss.min) + ')' : datF(ss.min)) + '=' + datF(ss.R));
      B.p('**Mittelwert:** $\\bar x' + Dat.eq(ss.mean) + '$. **Abweichungsquadrate** $(x_i-\\bar x)^2$ addieren:');
      const mm = Dat.exact(ss.mean, 4) ? datF(ss.mean) : null;
      if (mm !== null && DD.vals.length <= 8) B.e('\\frac{' + DD.vals.map(x => '(' + datF(x) + '-' + (ss.mean < 0 ? '(' + mm + ')' : mm) + ')^2').join('+') + '}{' + ss.n + '}=\\frac{' + datF(ss.ssq) + '}{' + ss.n + '}' + Dat.eq(ss.vr));
      B.e('\\sigma^2=\\frac{' + (Dat.exact(ss.ssq, 4) ? datF(ss.ssq) : Dat.fmt(ss.ssq, 4)) + '}{' + ss.n + '}' + Dat.eq(ss.vr));
      B.e('\\sigma=\\sqrt{' + (Dat.exact(ss.vr, 4) ? datF(ss.vr) : Dat.fmt(ss.vr, 4)) + '}' + Dat.eq(ss.sd));
    };
    const D2 = P.cmp ? datCur2(P.raw2) : null, s2 = D2 && D2.kind === 'num' ? D2.st : null;
    ser(D, s, s2 ? (P.name || 'A') : ''); if (s2) ser(D2, s2, P.name2 || 'B');
    B.note('Varianz und Standardabweichung mit $n$ im Nenner ($\\sigma$, auf dem Taschenrechner $\\sigma_x$, nicht $s_x$). $\\sigma$ hat dieselbe Einheit wie die Daten.');
    B.res(s2 ? (Math.abs(s.sd - s2.sd) < 1e-12 ? 'Beide Reihen streuen gleich stark' : 'Kleineres $\\sigma$, also konstanter: ' + datN(s.sd < s2.sd ? (P.name || 'A') : (P.name2 || 'B'))) : '$R=' + datF(s.R) + '$, $\\sigma' + Dat.eq(s.sd) + '$');
    return { title: 'Streumasse', st: B.st };
  }
  // Quartile
  const box = (ss, nm) => {
    if (nm) B.p('**Reihe:** ' + datN(nm));
    const nn = ss.n;
    B.p('Sortiert' + (nn <= 30 ? ': ' + datLs(ss.sorted, 30) : ' (' + nn + ' Werte)') + '. Median $' + datF(ss.med) + '$' + (nn % 2 ? ' (der ' + ((nn + 1) / 2) + '. Wert, gehört zu keiner Hälfte).' : '.'));
    if (nn > 1) {
      B.p('Untere Hälfte' + (ss.lowH.length <= 15 ? ': ' + datLs(ss.lowH, 15) : ' (' + ss.lowH.length + ' Werte)') + ' → $Q_1=' + datF(ss.Q1) + '$');
      B.p('Obere Hälfte' + (ss.upH.length <= 15 ? ': ' + datLs(ss.upH, 15) : ' (' + ss.upH.length + ' Werte)') + ' → $Q_3=' + datF(ss.Q3) + '$');
    }
    B.e('Q_3-Q_1=' + datF(ss.Q3) + '-' + (ss.Q1 < 0 ? '(' + datF(ss.Q1) + ')' : datF(ss.Q1)) + '=' + datF(ss.IQR));
    B.p('**Fünf-Zahlen-Zusammenfassung:** $' + [ss.min, ss.Q1, ss.med, ss.Q3, ss.max].map(datF).join('\\mid ') + '$');
  };
  const D2 = P.cmp ? datCur2(P.raw2) : null, s2 = D2 && D2.kind === 'num' ? D2.st : null;
  box(s, s2 ? (P.name || 'A') : ''); if (s2) box(s2, P.name2 || 'B');
  B.note('In jedem der vier Abschnitte des Boxplots liegt etwa ein Viertel der Daten. Die Quartilsdifferenz ist unempfindlich auf Ausreisser.');
  B.res('Quartilsdifferenz $' + datF(s.IQR) + '$' + (s2 ? ' und $' + datF(s2.IQR) + '$' : ''));
  return { title: 'Quartile und Boxplot', st: B.st };
}
function datDocBiv(P) {
  const B0 = Dat.bivOk(P.biv), B = datMk(); if (!B0) { B.p('Die Tafel braucht mindestens 2 Zeilen und 2 Spalten.'); return { title: 'Kontingenztafel', st: B.st }; }
  const m = Dat.biv(B0), i = Math.min(P.si, B0.r.length - 1), j = Math.min(P.sj, B0.c.length - 1), h = B0.n[i][j], R = datN(B0.r[i]), Cn = datN(B0.c[j]);
  B.p('**Randhäufigkeiten:** Zeilensumme ' + R + ': $' + B0.n[i].join('+') + '=' + m.rs[i] + '$; Spaltensumme ' + Cn + ': $' + B0.n.map(r => r[j]).join('+') + '=' + m.cs[j] + '$; Total $n=' + m.N + '$.');
  B.p('Gewählt ist das Feld ' + R + ' und ' + Cn + ' mit $' + h + '$ Personen. **Von welcher Gruppe?**');
  if (m.rs[i]) { B.p('Anteil von ' + Cn + ' unter ' + R + ' (Bezug: Zeile):'); B.e('\\frac{' + h + '}{' + m.rs[i] + '}' + Dat.eq(h / m.rs[i] * 100, 2) + '\\,\\%', P.ref === 'row' ? 'o' : undefined); }
  if (m.cs[j]) { B.p('Anteil von ' + R + ' unter ' + Cn + ' (Bezug: Spalte):'); B.e('\\frac{' + h + '}{' + m.cs[j] + '}' + Dat.eq(h / m.cs[j] * 100, 2) + '\\,\\%', P.ref === 'col' ? 'o' : undefined); }
  if (m.N) { B.p('Anteil an allen (Bezug: Total):'); B.e('\\frac{' + h + '}{' + m.N + '}' + Dat.eq(h / m.N * 100, 2) + '\\,\\%', P.ref === 'all' ? 'o' : undefined); }
  B.p('**Gruppen fair vergleichen:** Anteil von ' + Cn + ' in jeder Zeile:');
  B0.r.forEach((r, k) => { if (m.rs[k]) B.e('\\text{' + datT(r) + '}:\\ \\frac{' + B0.n[k][j] + '}{' + m.rs[k] + '}' + Dat.eq(B0.n[k][j] / m.rs[k] * 100, 2) + '\\,\\%'); });
  B.note('Anzahlen allein sind kein fairer Vergleich, wenn die Gruppen verschieden gross sind. Man vergleicht Anteile innerhalb der Gruppen.');
  const ref = P.ref === 'row' ? m.rs[i] : P.ref === 'col' ? m.cs[j] : m.N;
  B.res('Anteil mit dem gewählten Bezug: $\\frac{' + h + '}{' + ref + '}' + (ref ? Dat.eq(h / ref * 100, 2) + '\\,\\%' : '') + '$');
  return { title: 'Kontingenztafel', st: B.st };
}

// ═══════════════════════════════════════════════════════════════════
// Bedienung: Liste eintippen, Datei laden (CSV, Excel), Kontingenztafel bearbeiten
// ═══════════════════════════════════════════════════════════════════
const DATI = { imp: null, msg: '', open: true };
// neue Datenreihe übernehmen: Liste normalisieren, Klassen passend wählen
function datSetRaw(P, txt, name, norm) {   // norm: aus einer Datei – als Liste «a; b; c» speichern
  const D = Dat.parse(txt), j = Dat.join(D.vals); P.raw = D.kind === 'empty' ? '' : norm || String(txt).length > Dat.TMAX ? (j.length <= Dat.TMAX ? j : Dat.join(D.vals.slice(0, 1000))) : String(txt);
  if (name !== undefined) P.name = String(name).slice(0, 30);
  if (D.kind === 'num') { const c = Dat.autoCls(D.vals); P.w = c.w; P.a = c.a; }
}
function datStatus(raw) {
  const D = Dat.parse(raw);
  if (D.kind === 'empty') return 'Noch keine Daten.';
  let t = D.kind === 'num' ? 'n = ' + D.vals.length + ' Zahlen' : D.vals.length + ' Werte in ' + Dat.cats(D.vals).length + ' Kategorien';
  if (D.trunc) t += ' · nur die ersten ' + Dat.NMAX + ' Werte';
  return t;
}
// Eingabe als Tabelle: Wert oder Kategorie und Anzahl; die Tabelle schreibt die Liste «Wert*Anzahl; …»
const DAT_TROWS = 60;
function datInp(P) { if (P.inp === 'tab' || P.inp === 'list') return P.inp; const D = Dat.parse(P.raw); return D.kind === 'num' && !/\*/.test(P.raw) && datTabRows(P.raw).length > 12 ? 'list' : 'tab'; }
function datTabRows(raw) { const D = Dat.parse(raw); return D.kind === 'num' ? Dat.freq(D.vals).map(f => [Dat.fmt(f.v, 6), f.h]) : D.kind === 'cat' ? Dat.cats(D.vals).map(c => [c.c, c.h]) : []; }
function datTabRaw(rows) {
  const r = rows.map(([v, k]) => [String(v).replace(/[;*×\t\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 30), Math.round(Number(String(k).replace(',', '.')))]).filter(([v, k]) => v && isFinite(k) && k > 0);
  return r.map(([v, k]) => v + '*' + Math.min(k, Dat.NMAX)).join('; ') + (r.length === 1 ? ';' : '');
}
function datTab(sec, el, api, raw, key, setRaw) {
  const rows = datTabRows(raw); if (!rows.length) rows.push(['', 1]);
  const g = el('div'); g.id = 'dat-tab-' + key; g.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) 5.5em 1.9em;gap:3px;margin-top:6px;align-items:center;';
  const hd = t => { const x = el('span', null, t); x.style.cssText = 'font-size:12px;opacity:.75;'; return x; };
  g.append(hd('Wert oder Kategorie'), hd('Anzahl'), el('span'));
  const read = () => { const ins = g.querySelectorAll('input'), out = []; for (let i = 0; i + 1 < ins.length; i += 2) out.push([ins[i].value, ins[i + 1].value]); return out; };
  const commit = () => setRaw(datTabRaw(read()));
  const add = (v, k) => {
    const a = el('input'); a.type = 'text'; a.value = v; a.placeholder = 'z. B. Velo oder 4.5'; a.setAttribute('translate', 'no'); a.style.cssText = 'width:100%;min-width:0;box-sizing:border-box;';
    const b = el('input'); b.type = 'text'; b.inputMode = 'numeric'; b.value = String(k); b.style.cssText = 'width:100%;min-width:0;box-sizing:border-box;';
    const x = api.btn('×', () => { a.value = ''; commit(); }, 'Zeile entfernen'); x.style.cssText = 'padding:2px 0;min-width:0;';
    [a, b].forEach(i => { i.addEventListener('change', commit); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }); });
    g.append(a, b, x); return a;
  };
  rows.forEach(([v, k]) => add(v, k));
  sec.appendChild(g);
  const tot = el('div', 'act-hint', datStatus(raw)); tot.style.margin = '3px 2px'; sec.appendChild(tot);
  const r = el('div', 'settings-row'); r.style.cssText = 'gap:6px;align-items:center;margin-top:5px;flex-wrap:wrap;';
  r.append(api.btn('+ Zeile', () => { add('', 1).focus(); }, 'Neue Zeile'), api.btn('Leeren', () => setRaw(''), 'Tabelle leeren'));
  sec.appendChild(r);
}
function datData(v, P, box, api) {
  const el = api.el, sec = el('details', 'geo-box td-sec'); sec.open = DATI.open; sec.addEventListener('toggle', () => { DATI.open = sec.open; });
  sec.appendChild(el('summary', null, v === 'biv' ? 'Kontingenztafel' : 'Datenreihe'));
  const txtIn = (val, ph, w, fn) => { const i = el('input'); i.type = 'text'; i.value = val || ''; i.placeholder = ph; i.style.cssText = 'width:' + w + ';min-width:0;'; i.setAttribute('translate', 'no'); i.addEventListener('change', () => fn(i.value)); return i; };
  const row = (...xs) => { const r = el('div', 'settings-row'); r.style.cssText = 'gap:6px;align-items:center;margin-top:5px;flex-wrap:wrap;'; xs.forEach(x => r.appendChild(x)); return r; };
  if (v === 'biv') datBivEdit(sec, api, P, el, txtIn, row);
  else {
    const mode = datInp(P), msel = el('select'); msel.id = 'dat-inp'; msel.style.cssText = 'flex:1;min-width:0;';
    [['tab', 'Tabelle (Wert und Anzahl)'], ['list', 'Liste']].forEach(([k, t]) => { const o = el('option', null, t); o.value = k; msel.appendChild(o); }); msel.value = mode;
    msel.addEventListener('change', () => { P.inp = msel.value; api.changed(true); });
    sec.appendChild(row(el('span', null, 'Eingabe als'), msel));
    const list = (key, nk, lab) => {
      const r = row(el('span', null, lab)); r.appendChild(txtIn(P[nk], 'Merkmal', '9em', t => { P[nk] = t.trim().slice(0, 30); api.changed(false); }));
      if (key === 'raw') r.appendChild(txtIn(P.unit, 'Einheit', '5em', t => { P.unit = t.trim().slice(0, 16); api.changed(false); }));
      sec.appendChild(r);
      const setRaw = txt => { if (txt === P[key]) return; if (key === 'raw') datSetRaw(P, txt); else P[key] = String(txt).slice(0, Dat.TMAX); api.changed(true); };
      if (mode === 'tab' && datTabRows(P[key]).length <= DAT_TROWS) { datTab(sec, el, api, P[key], key, setRaw); return; }
      if (mode === 'tab') { const w = el('div', 'act-hint', 'Zu viele verschiedene Werte für die Tabelle: Die Daten stehen darum als Liste.'); w.style.margin = '4px 2px'; sec.appendChild(w); }
      const ta = el('textarea'); ta.rows = 4; ta.value = P[key] || ''; ta.setAttribute('translate', 'no'); ta.spellcheck = false; ta.style.cssText = 'width:100%;box-sizing:border-box;margin-top:5px;font:13px/1.35 ui-monospace,Menlo,monospace;resize:vertical;';
      ta.placeholder = '8, 12, 25, 35 … oder Velo*6; Bus*12 …'; ta.id = 'dat-' + key;
      const st = el('div', 'act-hint', datStatus(P[key])); st.style.margin = '3px 2px';
      const bd = Dat.parse(P[key]).bad; if (bd.length) { const w = el('div', 'act-hint', 'Nicht erkannt und weggelassen:'); w.style.cssText = 'margin:1px 2px;color:#c0392b;'; const sp = el('span', null, ' ' + bd.join(', ')); sp.setAttribute('translate', 'no'); w.appendChild(sp); sec.__bad = w; }
      const apply = () => setRaw(ta.value);
      ta.addEventListener('change', apply); ta.addEventListener('input', () => { st.textContent = datStatus(ta.value); });
      sec.append(ta, st); if (sec.__bad) { sec.appendChild(sec.__bad); sec.__bad = null; } sec.append(row(api.btn('Übernehmen', apply, 'Liste übernehmen'), api.btn('Leeren', () => { ta.value = ''; ta.focus(); }, 'Liste leeren')));
    };
    list('raw', 'name', v === 'spread' || v === 'box' ? (P.cmp ? 'Reihe A:' : 'Merkmal:') : 'Merkmal:');
    if ((v === 'spread' || v === 'box') && P.cmp) list('raw2', 'name2', 'Reihe B:');
    const h = el('div', 'act-hint', mode === 'tab' ? 'Pro Zeile ein Wert oder eine Kategorie und daneben, wie oft er vorkommt. Mit × oder der Anzahl 0 fällt eine Zeile weg.' : 'Werte mit Komma und Leerzeichen, Semikolon oder neuer Zeile trennen. Wert*Anzahl steht für eine Häufigkeit, z. B. 4*3 oder Velo*6.'); h.style.margin = '4px 2px'; sec.appendChild(h);
  }
  // Datei laden
  const fi = el('input'); fi.type = 'file'; fi.accept = '.csv,.txt,.tsv,.xlsx'; fi.style.display = 'none';
  fi.addEventListener('change', async () => {
    const f = fi.files && fi.files[0]; if (!f) return;
    try { const t = /\.xlsx$/i.test(f.name) ? await Dat.xlsx(await f.arrayBuffer()) : Dat.csv(await f.text()); DATI.imp = { file: f.name, cols: t.cols }; DATI.msg = t.cols.length ? '' : 'In der Datei wurden keine Werte gefunden.'; }
    catch (e) { DATI.imp = null; DATI.msg = 'Die Datei konnte nicht gelesen werden. Speichere sie als CSV oder .xlsx.'; }
    if (DATI.imp && DATI.imp.cols.length === 1 && v !== 'biv') { const c = DATI.imp.cols[0]; datSetRaw(P, c.vals.join('\n'), c.name, true); }
    api.changed(true);
  });
  sec.append(fi, row(api.btn('Datei laden (CSV oder Excel)', () => fi.click(), 'CSV-Datei oder Excel-Datei (.xlsx) öffnen')));
  if (DATI.msg) { const m = el('div', 'act-hint', DATI.msg); m.style.color = '#c0392b'; sec.appendChild(m); }
  const I = DATI.imp;
  if (I && I.cols.length > 1) {
    const mkSel = (lab, cur) => { const s = el('select'); s.style.cssText = 'flex:1;min-width:0;'; I.cols.forEach((c, k) => { const o = el('option', null, c.name + ' (' + c.vals.length + ')'); o.value = String(k); o.setAttribute('translate', 'no'); s.appendChild(o); }); s.value = String(cur); return row(el('span', null, lab), s); };
    sec.appendChild(el('div', 'act-hint', 'Spalten in der Datei: ' + I.cols.length));
    if (v === 'biv') {
      const a = mkSel('Zeilen:', 0), b = mkSel('Spalten:', 1); sec.append(a, b);
      sec.appendChild(row(api.btn('Kontingenztafel bilden', () => { const ca = I.cols[+a.lastChild.value], cb = I.cols[+b.lastChild.value], T = Dat.crosstab(ca.vals, cb.vals, ca.name, cb.name); if (T) { P.biv = T; P.si = 0; P.sj = 0; DATI.msg = ''; } else DATI.msg = 'Beide Spalten brauchen mindestens 2 verschiedene Kategorien.'; api.changed(true); })));
    } else {
      const a = mkSel('Spalte:', 0); sec.appendChild(a);
      sec.appendChild(row(api.btn('Spalte als ' + (P.cmp && (v === 'spread' || v === 'box') ? 'Reihe A' : 'Datenreihe') + ' übernehmen', () => { const c = I.cols[+a.lastChild.value]; datSetRaw(P, c.vals.join('\n'), c.name, true); api.changed(true); })));
      if (P.cmp && (v === 'spread' || v === 'box')) sec.appendChild(row(api.btn('Spalte als Reihe B übernehmen', () => { const c = I.cols[+a.lastChild.value], D = Dat.parse(c.vals.join('\n')); P.raw2 = Dat.join(D.vals); P.name2 = c.name.slice(0, 30); api.changed(true); })));
    }
  }
  box.appendChild(sec);
}
// Kontingenztafel: Namen und Anzahlen eintippen, Zeilen und Spalten hinzufügen oder entfernen
function datBivEdit(sec, api, P, el, txtIn, row) {
  const B = Dat.bivOk(P.biv) || Dat.bivOk(DAT_BIV.helm); P.biv = B;
  sec.appendChild(row(el('span', null, 'Zeilen:'), txtIn(B.rn, 'Merkmal', '8em', t => { B.rn = t.trim().slice(0, 24) || B.rn; api.changed(false); }), el('span', null, 'Spalten:'), txtIn(B.cn, 'Merkmal', '8em', t => { B.cn = t.trim().slice(0, 24) || B.cn; api.changed(false); })));
  const g = el('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(' + (B.c.length + 1) + ',minmax(0,1fr));gap:3px;margin-top:6px;';
  g.appendChild(el('span'));
  B.c.forEach((c, j) => g.appendChild(txtIn(c, 'Spalte', '100%', t => { B.c[j] = t.trim().slice(0, 24) || c; api.changed(false); })));
  B.r.forEach((r, i) => {
    g.appendChild(txtIn(r, 'Zeile', '100%', t => { B.r[i] = t.trim().slice(0, 24) || r; api.changed(false); }));
    B.c.forEach((c, j) => { const inp = el('input'); inp.type = 'number'; inp.min = '0'; inp.step = '1'; inp.value = String(B.n[i][j]); inp.style.cssText = 'width:100%;min-width:0;';
      inp.addEventListener('change', () => { const x = Math.round(Number(inp.value)); B.n[i][j] = isFinite(x) ? Math.max(0, Math.min(1e6, x)) : B.n[i][j]; inp.value = String(B.n[i][j]); api.changed(false); }); g.appendChild(inp); });
  });
  sec.appendChild(g);
  const nr = B.r.length, nc = B.c.length;
  sec.appendChild(row(api.btn('+ Zeile', () => { if (nr < Dat.BMAX) { B.r.push('Zeile ' + (nr + 1)); B.n.push(B.c.map(() => 0)); api.changed(true); } }), api.btn('− Zeile', () => { if (nr > 2) { B.r.pop(); B.n.pop(); api.changed(true); } }),
    api.btn('+ Spalte', () => { if (nc < Dat.BMAX) { B.c.push('Spalte ' + (nc + 1)); B.n.forEach(x => x.push(0)); api.changed(true); } }), api.btn('− Spalte', () => { if (nc > 2) { B.c.pop(); B.n.forEach(x => x.pop()); api.changed(true); } })));
}

// ═══════════════════════════════════════════════════════════════════
// Anmeldung im Baukasten
// ═══════════════════════════════════════════════════════════════════
const DAT_DS = {
  weg: { name: 'Schulweg', unit: 'min', raw: '8, 12, 25, 35, 18, 42, 22, 15, 30, 55, 10, 28, 20, 38, 14, 25, 48, 33, 17, 26, 40, 12, 22, 30', cls: true, w: 15, a: 0 },
  wait: { name: 'Wartezeit', unit: 'min', raw: '3, 7, 12, 5, 9, 15, 2, 8, 11, 6, 14, 4, 10, 13, 7, 9, 5, 12, 6, 8', cls: true, w: 5, a: 0 },
  vm24: { name: 'Verkehrsmittel', unit: '', raw: 'zu Fuss*3; Velo*6; Bus/Bahn*12; Auto*3' },
  vm50: { name: 'Verkehrsmittel', unit: '', raw: 'zu Fuss*12; Velo*15; Bus/Bahn*18; Auto*5' },
  sport: { name: 'Lieblingssportart', unit: '', raw: 'Fussball*14; Volleyball*8; Schwimmen*6; Tennis*5; Sonstiges*7' },
  farbe: { name: 'Lieblingsfarbe', unit: '', raw: 'Rot*7; Blau*9; Grün*5; Gelb*4' },
  noten: { name: 'Note', unit: '', raw: '4*2; 4.5*4; 5*5; 5.5*2; 6*2', cls: false, w: 0.5, a: 4 },
  lohn: { name: 'Monatslohn', unit: '1000 CHF', raw: '5, 5.5, 5.5, 5.5, 6, 6.5, 7, 7.5, 32.5', cls: false, w: 5, a: 5 },
  lohn2: { name: 'Monatslohn', unit: '1000 CHF', raw: '5, 5.5, 5.5, 5.5, 6, 6.5, 7, 7.5, 50', cls: false, w: 5, a: 5 },
  bus: { name: 'Verspätung', unit: 'min', raw: '0, 6, 1, 8, 0, 5, 0, 4', cls: false, w: 2, a: 0 },
  temp: { name: 'Mittagstemperatur', unit: '°C', raw: '14, 15, 15, 16, 17, 17, 18, 19, 20, 21, 22', cls: false, w: 2, a: 14 },
  handy: { name: 'Bildschirmzeit', unit: 'min', raw: '95, 120, 150, 80, 210, 135, 160, 110, 175, 140, 90, 240, 125, 155, 145', cls: true, w: 60, a: 60 },
  basket: { name: 'Mia', unit: 'Körbe', raw: '20, 14, 21, 20, 26, 19, 20, 20', name2: 'Noa', raw2: '15, 20, 26, 20, 14, 25, 20, 20', cmp: true, cls: false, w: 2, a: 14 },
  klassen: { name: 'Klasse A', unit: 'Punkte', raw: '45, 52, 48, 60, 55, 50, 58, 47', name2: 'Klasse B', raw2: '30, 42, 38, 50, 45, 55, 40, 48, 35', cmp: true, cls: false, w: 5, a: 45 }
};
const DAT_BIV = {
  helm: { rn: 'Altersgruppe', cn: 'Helm', r: ['Jugendliche', 'Erwachsene'], c: ['mit Helm', 'ohne Helm'], n: [[40, 60], [90, 60]] },
  rauch: { rn: 'Geschlecht', cn: 'Rauchen', r: ['männlich', 'weiblich'], c: ['Raucher', 'Nichtraucher'], n: [[8, 17], [6, 19]] },
  fach: { rn: 'Klasse', cn: 'Lieblingsfach', r: ['3Ha', '3Hb', '3Hc'], c: ['Mathe', 'Sprachen', 'Wirtschaft'], n: [[8, 10, 6], [5, 9, 12], [9, 6, 15]] },
  sport: { rn: 'Geschlecht', cn: 'Sport', r: ['Frauen', 'Männer'], c: ['treiben Sport', 'kein Sport'], n: [[48, 72], [36, 144]] }
};
(function () {
  const ds = (k, more) => Object.assign({ raw2: '', name2: '', cmp: false }, kitCopy(DAT_DS[k]), more || {});
  const base = Object.assign({ raw: DAT_DS.weg.raw, name: 'Schulweg', unit: 'min', raw2: '', name2: '', inp: '', cls: true, w: 15, a: 0, biv: kitCopy(DAT_BIV.helm) });
  const spec = {
    id: 'dat', icon: 'x̄', title: 'Datenanalyse', group: 'sto', before: 'komb',
    desc: 'Datenreihe eingeben oder aus CSV/Excel laden, Häufigkeiten und Klassen, Balken-, Kuchendiagramm und Histogramm, Mittelwert, Median, Modus, Spannweite, Varianz und Standardabweichung, Quartile und Boxplot, Kontingenztafel',
    about: 'Beschreibende Statistik wie im Dossier «Datenanalyse»: eigene Daten eintippen oder aus einer CSV- oder Excel-Datei laden, Häufigkeiten, Diagramme, Lage- und Streumasse, Boxplots und Kontingenztafeln.',
    tip: 'Gib links die Daten als Tabelle oder als Liste ein oder lade eine CSV- oder Excel-Datei. Die Datenreihe gilt für alle Ansichten.',
    help: ['Unter «Eingabe als» wählst du Tabelle oder Liste. In der Tabelle steht pro Zeile ein Wert oder eine Kategorie und daneben die Anzahl; «+ Zeile» fügt eine Zeile an, × oder die Anzahl 0 entfernt sie. Für Zahlenreihen mit vielen verschiedenen Werten ist die Liste bequemer.',
      'In der Liste trennst du die Werte mit Komma und Leerzeichen, mit Semikolon oder je mit einer neuen Zeile; Dezimalpunkt und Dezimalkomma sind erlaubt. «Wert*Anzahl» steht für eine Häufigkeit: 4*3 heisst dreimal die 4, Velo*6 sechsmal Velo. Zahlen und Kategorien erkennt das Thema selbst.',
      'Mit «Datei laden» öffnest du eine CSV-Datei (Trennzeichen Semikolon, Komma oder Tabulator) oder eine Excel-Datei (.xlsx, erstes Tabellenblatt). Hat die Datei mehrere Spalten, wählst du eine aus; steht in der ersten Zeile Text über Zahlen, gilt sie als Überschrift. Höchstens 2000 Werte.',
      'Die Datenreihe gilt für alle Ansichten. Bei den Streumassen und beim Boxplot kannst du eine zweite Reihe zum Vergleich eingeben. Die Kontingenztafel hat eigene Daten: Namen und Anzahlen tippst du direkt ein oder bildest sie aus zwei Spalten einer Datei.',
      'Abmachungen wie im Dossier: Klassen sind rechts offene Intervalle [a, b), Varianz und Standardabweichung haben n im Nenner (σ), Quartile sind die Mediane der unteren und der oberen Hälfte.'],
    kw: { freq: 'Häufigkeit absolute relative Häufigkeitstabelle Klasse Klassenbreite Klasseneinteilung Strichliste Stichprobe Stichprobenumfang Urliste Daten eingeben CSV Excel',
      chart: 'Diagramm Balkendiagramm Säulendiagramm Kuchendiagramm Kreisdiagramm Histogramm Winkel Sektor irreführende Grafik Achse',
      loc: 'Lagemass Mittelwert Durchschnitt arithmetisches Mittel Median Zentralwert Modus Ausreisser',
      spread: 'Streumass Spannweite Varianz Standardabweichung Abweichung Streuung sigma konstanter',
      box: 'Quartil Quartile Quartilsdifferenz Boxplot Fünf-Zahlen-Zusammenfassung Minimum Maximum Median Vergleich',
      biv: 'bivariat Kontingenztafel Kreuztabelle Vierfeldertafel Randhäufigkeit Anteil gruppiertes Balkendiagramm Bezug' },
    views: DAT_VIEWS,
    quiz: ['freq', 'chart', 'loc', 'spread', 'box', 'biv'],
    shared: ['raw', 'name', 'unit', 'raw2', 'name2', 'inp', 'cls', 'w', 'a', 'biv', 'cmp'],
    descs: {
      freq: ['Gib links eine Datenreihe ein, lade eine Datei oder wähle ein Beispiel: Die {{Punkte im Punktdiagramm|dots}} zeigen jeden Wert. Sind Klassen gebildet, fassen die {{Klassengrenzen|cls}} die Werte in rechts offene Intervalle zusammen. Die {{Häufigkeitstabelle|tab}} zählt mit {{Strichen|tally}} und gibt absolute und relative Häufigkeiten an; die {{letzte Zeile|sum}} ergibt n und 100 %.',
        'Absolute Häufigkeit: wie oft ein Wert vorkommt. Relative Häufigkeit: absolute Häufigkeit geteilt durch n; alle zusammen ergeben 100 %. Bei vielen verschiedenen Zahlenwerten bildet man Klassen: lückenlos aneinander anschliessende, rechts offene Intervalle [a, b) mit gleicher Breite.'],
      chart: ['Wähle links die Darstellung: Balkendiagramm, Kuchendiagramm oder Histogramm. Im Histogramm stehen die {{Rechtecke|bars}} ohne Lücke nebeneinander, ihre Breite ist die Klassenbreite; im Kuchendiagramm gehört zu jedem Teil der Winkel relative Häufigkeit · 360°. Beginnt die {{senkrechte Achse|axis}} nicht bei 0, wirken Unterschiede grösser, als sie sind: So täuschen Grafiken.',
        'Balkendiagramm: für Kategorien, ein Balken pro Kategorie mit Abstand dazwischen; die y-Achse beginnt bei 0. Kuchendiagramm: Aufteilung eines Ganzen, Winkel = relative Häufigkeit · 360°. Histogramm: für Zahlenwerte in Klassen; die Balken stehen ohne Lücke nebeneinander, ihre Breite ist die Klassenbreite.'],
      loc: ['Ziehe einen {{Datenpunkt|dots}} nach links oder rechts: Der {{Mittelwert x̄|mean}} ist der Punkt, in dem das Punktdiagramm im Gleichgewicht ist, und reagiert stark auf Ausreisser. Der {{Median (Zentralwert)|med}} teilt die sortierten Daten in zwei Hälften, der {{häufigste Wert|mode}} heisst Modus. Die {{Kennzahlen|box}} stehen oben rechts.',
        'Mittelwert x̄ = Summe aller Werte geteilt durch n. Median: Daten sortieren; bei ungeradem n der Wert in der Mitte, bei geradem n der Mittelwert der beiden mittleren Werte. Modus: der häufigste Wert (es kann mehrere oder keinen geben). Bei Ausreissern beschreibt der Median die Mitte besser; für Kategorien gibt es nur den Modus.'],
      spread: ['Die {{Spannweite R|R}} reicht vom kleinsten zum grössten Wert. Die {{Abweichungen|dev}} vom {{Mittelwert x̄|mean}} heben sich in der Summe auf; darum quadriert man sie. Der Mittelwert der {{Abweichungsquadrate|sq}} ist die Varianz σ², das {{violette Quadrat|sig}} hat die Seite σ. Im {{Band x̄ ± σ|band}} liegen die typischen Werte.',
        'Spannweite R = Maximum − Minimum. Varianz σ² = Mittelwert der Abweichungsquadrate (x − x̄)², Standardabweichung σ = √σ². σ hat dieselbe Einheit wie die Daten und gibt an, wie weit die Werte typischerweise vom Mittelwert abweichen. Ein kleineres σ heisst: Die Werte liegen enger beisammen.'],
      box: ['Der {{Median (Zentralwert)|med}} teilt die {{sortierte Liste|list}} in eine {{untere Hälfte|low}} und eine {{obere Hälfte|up}}; ihre Mediane sind die Quartile Q₁ und Q₃. Der Boxplot zeigt die {{Fünf-Zahlen-Zusammenfassung|box}}, die {{Antennen|whisk}} reichen bis zum Minimum und zum Maximum. Mit einer zweiten Reihe vergleichst du zwei Boxplots.',
        'Quartile: Daten sortieren und den Median bestimmen. Q₁ ist der Median der unteren Hälfte, Q₃ der Median der oberen Hälfte; bei ungeradem n gehört der Median zu keiner Hälfte. Die Quartilsdifferenz Q₃ − Q₁ ist die Breite der mittleren Hälfte der Daten. Fünf-Zahlen-Zusammenfassung: Minimum, Q₁, Median, Q₃, Maximum.'],
      biv: ['Klicke ein {{Feld|cell}} der {{Tafel|tab}} an und wähle links den Bezug: Der {{Anteil|frac}} hängt davon ab, von welcher Gruppe er berechnet wird, der Zeile, der Spalte oder aller ({{orange Bereich|ref}}). Das {{gruppierte Balkendiagramm|bars}} vergleicht Anteile innerhalb der Gruppen und ist darum auch bei verschieden grossen Gruppen fair.',
        'Bivariate Daten beschreiben zwei Merkmale derselben Personen. Die Kontingenztafel enthält die Anzahlen und die Randhäufigkeiten (Zeilen- und Spaltensummen). Beim Berechnen eines Anteils fragt man immer: Von welcher Gruppe? Verschieden grosse Gruppen vergleicht man mit Anteilen, nicht mit Anzahlen.']
    },
    def: {
      freq: Object.assign({}, base),
      chart: Object.assign({ type: 'hist', rel: false, y0: 0 }, base),
      loc: Object.assign({}, base),
      spread: Object.assign({ dev: true, sq: true, band: true, cmp: false }, base),
      box: Object.assign({ list: true, cmp: false }, base),
      biv: Object.assign({ ref: 'row', grp: 'row', si: 0, sj: 0 }, base)
    },
    controls(v, P) {
      const D = Dat.parse(P.raw), num = D.kind === 'num', cls = [{ k: 'w', t: 'num', l: 'Klassenbreite', min: 1e-6, max: 1e6, step: 'any' }, { k: 'a', t: 'num', l: 'Beginn der ersten Klasse', min: -1e6, max: 1e6, step: 'any' }];
      if (v === 'freq') return num ? [{ k: 'cls', t: 'check', l: 'Klassen bilden' }].concat(P.cls ? cls : []) : [];
      if (v === 'chart') return [{ k: 'type', t: 'select', l: 'Darstellung', o: [['bar', 'Balkendiagramm'], ['pie', 'Kuchendiagramm']].concat(num ? [['hist', 'Histogramm']] : []) }, { k: 'rel', t: 'check', l: 'Relative Häufigkeiten (in %)', show: P.type !== 'pie' },
        { k: 'y0', t: 'num', l: 'y-Achse beginnt bei', min: 0, max: 1e6, step: 'any', show: P.type !== 'pie' }].concat(num && (P.type === 'hist' || (P.type === 'pie' && P.cls)) ? cls : []).concat(num && P.type === 'pie' ? [{ k: 'cls', t: 'check', l: 'Klassen bilden' }] : []);
      if (v === 'spread') return [{ k: 'dev', t: 'check', l: 'Abweichungen vom Mittelwert zeigen' }, { k: 'sq', t: 'check', l: 'Abweichungsquadrate zeigen' }, { k: 'band', t: 'check', l: 'Band x̄ ± σ zeigen' }, { k: 'cmp', t: 'check', l: 'Zweite Datenreihe zum Vergleich' }];
      if (v === 'box') return [{ k: 'list', t: 'check', l: 'Sortierte Liste zeigen' }, { k: 'cmp', t: 'check', l: 'Zweite Datenreihe zum Vergleich' }];
      if (v === 'biv') return [{ k: 'ref', t: 'select', l: 'Bezug des Anteils', o: [['row', 'innerhalb der Zeile'], ['col', 'innerhalb der Spalte'], ['all', 'an allen']] }, { k: 'grp', t: 'select', l: 'Gruppen im Diagramm', o: [['row', 'Zeilen'], ['col', 'Spalten']] }];
      return [];
    },
    presets: {
      freq: [['Schulweg von 24 Lernenden (Klassen)', ds('weg')], ['Wartezeiten am Bahnschalter (Klassen)', ds('wait')], ['Noten von 15 Lernenden', ds('noten')], ['Verkehrsmittel von 24 Lernenden', ds('vm24')], ['Lieblingsfarbe von 25 Kindern', ds('farbe')], ['Bildschirmzeit am Handy (Klassen)', ds('handy')]],
      chart: [['Verkehrsmittel: Balkendiagramm', ds('vm24', { type: 'bar' })], ['Verkehrsmittel: Kuchendiagramm', ds('vm24', { type: 'pie' })], ['Lieblingssportart: Kuchendiagramm', ds('sport', { type: 'pie' })], ['Schulweg: Histogramm', ds('weg', { type: 'hist' })],
        ['Wartezeiten: Histogramm in %', ds('wait', { type: 'hist', rel: true })], ['Irreführend: y-Achse beginnt bei 3', ds('farbe', { type: 'bar', y0: 3 })], ['Schulweg: ein Balken pro Wert', ds('weg', { type: 'bar' })]],
      loc: [['Löhne in der Firma (mit Chefin)', ds('lohn')], ['Die Chefin verdient 50 000 CHF', ds('lohn2')], ['Noten von 15 Lernenden', ds('noten')], ['Bildschirmzeit am Handy', ds('handy')], ['Verspätungen einer Buslinie', ds('bus')], ['Lieblingsfarbe (nur der Modus)', ds('farbe')]],
      spread: [['Verspätungen einer Buslinie', ds('bus', { cmp: false })], ['Wer wirft konstanter? Mia und Noa', ds('basket')], ['Bildschirmzeit am Handy', ds('handy', { cmp: false })], ['Mittagstemperaturen', ds('temp', { cmp: false })]],
      box: [['Mittagstemperaturen an 11 Tagen', ds('temp', { cmp: false })], ['Zwei Klassen, ein Test', ds('klassen')], ['Schulweg von 24 Lernenden', ds('weg', { cmp: false })], ['Bildschirmzeit am Handy', ds('handy', { cmp: false })]],
      biv: [['Wer trägt einen Velohelm?', { biv: kitCopy(DAT_BIV.helm), si: 0, sj: 0 }], ['Rauchen und Geschlecht', { biv: kitCopy(DAT_BIV.rauch), si: 0, sj: 0 }], ['Lieblingsfach in drei Klassen', { biv: kitCopy(DAT_BIV.fach), si: 2, sj: 2 }], ['Wer treibt Sport?', { biv: kitCopy(DAT_BIV.sport), si: 0, sj: 0 }]]
    },
    sanitize(v, P, src) {
      const str = (x, n, d) => (typeof x === 'string' ? x.slice(0, n) : d);
      P.raw = str(src.raw, Dat.TMAX, P.raw); P.raw2 = str(src.raw2, Dat.TMAX, P.raw2); P.name = str(src.name, 30, P.name); P.name2 = str(src.name2, 30, P.name2); P.unit = str(src.unit, 16, P.unit);
      const b = Dat.bivOk(src.biv); if (b) P.biv = b;
      P.inp = src.inp === 'tab' || src.inp === 'list' ? src.inp : '';
      if (v === 'biv') { P.si = Math.max(0, Math.round(Number(src.si)) || 0); P.sj = Math.max(0, Math.round(Number(src.sj)) || 0); }
    },
    fix(v, P) {
      if (typeof P.raw !== 'string') P.raw = ''; if (typeof P.raw2 !== 'string') P.raw2 = '';
      const D = Dat.parse(P.raw);
      if (!(P.w > 0) || !isFinite(P.w) || !isFinite(P.a)) { const c = Dat.autoCls(D.kind === 'num' ? D.vals : []); P.w = c.w; P.a = c.a; }
      if (D.kind === 'num' && D.vals.length) { const mn = Math.min(...D.vals), mx = Math.max(...D.vals); if ((mx - Math.min(mn, P.a)) / P.w > 40 || P.a > mn) { const c = Dat.autoCls(D.vals); if ((mx - Math.min(mn, P.a)) / P.w > 40) P.w = c.w; if (P.a > mn) P.a = Math.floor(mn / P.w + 1e-9) * P.w; } }
      if (v === 'chart') { if (['bar', 'pie', 'hist'].indexOf(P.type) < 0) P.type = 'bar'; if (D.kind !== 'num' && P.type === 'hist') P.type = 'bar'; P.y0 = Math.max(0, Number(P.y0) || 0); }
      P.biv = Dat.bivOk(P.biv) || kitCopy(DAT_BIV.helm);
      if (v === 'biv') { P.si = kitClamp(Math.round(P.si) || 0, 0, P.biv.r.length - 1); P.sj = kitClamp(Math.round(P.sj) || 0, 0, P.biv.c.length - 1); if (['row', 'col', 'all'].indexOf(P.ref) < 0) P.ref = 'row'; if (P.grp !== 'col') P.grp = 'row'; }
    },
    extra(v, P, box, api) { datData(v, P, box, api); },
    scene: { freq: datNotr(datSceneFreq), chart: datNotr(datSceneChart), loc: datNotr(datSceneLoc), spread: datNotr(datSceneSpread), box: datNotr(datSceneBox), biv: datNotr(datSceneBiv) },
    doc: (v, P) => datDoc(v, P)
  };
  kitDefine(spec);
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { Dat };
