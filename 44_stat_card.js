// ═══════════════════════════════════════════════════════════════════
// 44_stat_card.js — Rechenweg-Karte für «Wahrscheinlichkeit & Statistik» und «Finanzmathematik» (tr54)
// ═══════════════════════════════════════════════════════════════════
// Beide Themen zeichnen ihre Bilder als Szene (41_stat_draw.js, 51_fin_draw.js). Die Karte rechts (#dif-card, wie in
// allen anderen Themen) zeigt dazu die Rechnung Schritt für Schritt. Dieser Teil enthält
//   envCardMake(o)   die gemeinsame Kartenlogik (Platz neben dem Bild, Häkchen, Schliessen, LaTeX),
//   statCardDoc()    die Rechenwege der zwölf Statistik-Ansichten (Theorie zur Simulation).
// Die Rechenwege der Finanzmathematik stehen in 53_fin_card.js.
// Die Rechnungen sind so angeschrieben, dass die Kontrolle (39c_check.js) sie nachrechnen kann: gerundete Werte mit ≈,
// und ein Ergebnis wird immer aus den angezeigten (gerundeten) Zahlen der Zeile gebildet.

// o: { active(), get() → true | false | null, set(v), doc() → { t, d } | null, key() → Zeichenkette, redraw(), commit(), keep }
// Die Bilder dieser Themen bestehen aus mehreren Teilen (Diagramme, Tabellen) und brauchen Breite: o.keep (820) ist die Breite,
// ab der das Bild sein breites Layout zeigt. Die Karte nimmt sich darum nur den Platz, der darüber hinaus frei ist.
// Zustand null heisst «automatisch»: Die Karte erscheint von selbst, wenn Bild (breit) und Karte nebeneinander Platz haben;
// auf schmalen Fenstern und Handys bleibt das Bild gross, und das Häkchen blendet die Karte ein. true / false: vom Nutzer gewählt.
function envCardMake(o) {
  const C = { key: '', lastW: 0 }, $ = id => document.getElementById(id), KEEP = o.keep || 820, MINW = 280;
  C.auto = () => (C.lastW || (typeof window !== 'undefined' ? window.innerWidth - 270 : 0)) >= KEEP + MINW;
  C.on = () => { const v = o.get(); return v === true || (v !== false && C.auto()); };
  C.shown = () => o.active() && C.on();
  C.dock = w => { if (!C.shown() || !stCardSide(w)) return 0; const base = stCardW(w, 0.34), room = w - KEEP; return room >= MINW ? Math.min(base, room) : base; };   // Karte rechts neben dem Bild
  C.dockH = (w, h) => (C.shown() && !stCardSide(w) ? Math.round(h * 0.5) : 0);      // schmales Fenster: Karte als Blatt unter dem Bild
  C.docSafe = () => { try { return o.doc(); } catch (e) { return null; } };
  C.render = (w, h) => {
    const card = $('dif-card'), body = $('dif-card-body'); if (!card || !body || !o.active()) return;
    C.lastW = w; C.syncCheck();
    const show = C.shown();
    card.style.display = show ? 'flex' : 'none';
    if (!show) { C.key = ''; return; }
    const dock = C.dock(w), dh = C.dockH(w, h);
    card.classList.remove('dif-card-float'); card.classList.toggle('dif-card-sheet', !!dh);
    card.style.width = dock ? dock + 'px' : ''; card.style.height = dh ? dh + 'px' : '';
    const key = o.key(); if (key === C.key) return;
    C.key = key;
    const r = C.docSafe(), ti = $('dif-card-title'); if (ti) ti.textContent = r && r.t ? r.t : 'Rechenweg';
    body.innerHTML = r && r.d && typeof ST !== 'undefined' ? ST.renderDoc(r.d) : '<div class="sv"><div class="sv-p">Für diese Ansicht gibt es keinen Rechenweg.</div></div>';
    body.scrollTop = 0;
  };
  C.latex = () => { const r = C.docSafe(); if (!r || !r.d || typeof Dif === 'undefined') return '% Für diese Ansicht gibt es keinen Rechenweg.'; return '% ' + r.t + (r.name ? ': ' + r.name : '') + ' aus J\\sqrt{10} — benötigt \\usepackage{amsmath,amssymb}\n' + Dif.docTex(r.d); };
  // Abschnitt «Rechenweg» mit dem Häkchen (steht in jedem Thema an derselben Stelle: vor «Export»)
  C.check = parent => {
    const g = document.createElement('div'); g.className = 'subpanel-label'; g.textContent = 'Rechenweg'; g.style.marginTop = '10px';
    const row = document.createElement('div'); row.className = 'settings-row';
    const lb = document.createElement('label'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!C.on();
    lb.append(cb, document.createTextNode(' Rechenweg als Karte anzeigen'));
    cb.addEventListener('change', () => { o.set(cb.checked); C.key = ''; o.redraw(); o.commit(); });
    row.appendChild(lb); parent.append(g, row); C.cb = cb; return cb;
  };
  C.syncCheck = () => { if (C.cb && C.cb.checked !== !!C.on()) C.cb.checked = !!C.on(); };
  if (typeof document !== 'undefined') {
    const cl = $('dif-card-close');
    if (cl) cl.addEventListener('click', () => { if (!o.active() || !C.on()) return; o.set(false); C.syncCheck(); C.key = ''; o.redraw(); o.commit(); });
    document.addEventListener('langchange', () => { [60, 400, 1200].forEach(ms => setTimeout(() => { C.key = ''; if (o.active()) o.redraw(); }, ms)); });
  }
  return C;
}

// ── Statistik: Rechenwege ──────────────────────────────────────────
const stcF = (v, d) => String(Stat.fmt(v, d === undefined ? 4 : d)).replace('−', '-');
const stcR = (v, d) => { const f = Math.pow(10, d === undefined ? 4 : d); return Math.round(v * f) / f; };
const stcGcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; };
const stcFrac = (a, b) => { const g = stcGcd(a, b); return b / g === 1 ? String(a / g) : '\\dfrac{' + a / g + '}{' + b / g + '}'; };
// «= Wert», wenn die Zahl mit d Stellen genau ist, sonst «≈ Wert»
const stcEq = (v, d) => (Math.abs(v - stcR(v, d)) < 1e-10 ? '= ' : '\\approx ') + stcF(v, d);
const stcPct = (p, d) => stcF(p * 100, d === undefined ? 1 : d) + '\\,\\%';

const STAT_DOCS = {
  dice(P) {
    const d = Dif.DOC(), s = P.sides, f = Stat.faceProbs(P), w = Math.min(P.watch || s, s), pw = f[w - 1], coin = s === 2;
    d.h('Wahrscheinlichkeit eines Ergebnisses');
    if (!P.biased) {
      d.p(coin ? 'Die Münze hat zwei gleich wahrscheinliche Seiten. Jede Seite hat darum die Wahrscheinlichkeit «1 durch 2».' : 'Der Würfel hat $' + s + '$ gleich wahrscheinliche Seiten. Jede Seite hat darum die Wahrscheinlichkeit «1 durch Anzahl Seiten».');
      d.p('Wahrscheinlichkeit für das beobachtete Ergebnis:');
      d.e('P = \\dfrac{1}{' + s + '} ' + stcEq(1 / s, 3));
    } else {
      const pb = f[s - 1], po = f[0];
      d.p('Der Würfel ist gezinkt: Die höchste Seite hat die Wahrscheinlichkeit $' + stcF(pb, 2) + '$. Die übrigen $' + (s - 1) + '$ Seiten teilen sich den Rest gleichmässig:');
      d.e('\\dfrac{1 - ' + stcF(pb, 2) + '}{' + (s - 1) + '} ' + stcEq((1 - stcR(pb, 2)) / (s - 1), 4));
      d.p('Wahrscheinlichkeit für das beobachtete Ergebnis:');
      d.e('P ' + stcEq(w === s ? pb : po, 4));
    }
    d.h('Relative Häufigkeit');
    d.p('Fällt ein Ergebnis in $n$ Würfen $H$-mal, so ist seine relative Häufigkeit $h = \\dfrac{H}{n}$. Sie schwankt am Anfang stark und nähert sich mit wachsendem $n$ der Wahrscheinlichkeit (Gesetz der grossen Zahlen).');
    d.h('Erwartete Anzahl');
    const pr = P.biased ? stcR(pw, 4) : 1 / s, ex = 600 * pr;
    d.p('In $600$ Würfen erwartet man das beobachtete Ergebnis etwa so oft:');
    d.e('600 \\cdot ' + (P.biased ? stcF(pw, 4) : '\\dfrac{1}{' + s + '}') + ' ' + stcEq(ex, 1));
    d.res('$P ' + (P.biased ? stcEq(pw, 4) : '= \\frac{1}{' + s + '} ' + stcEq(1 / s, 3)) + '$');
    return d;
  },
  dice2(P) {
    const d = Dif.DOC(), s = P.sides, w = Math.max(2, Math.min(2 * s, P.watch || s + 1)), pairs = [];
    for (let i = 1; i <= s; i++) { const j = w - i; if (j >= 1 && j <= s) pairs.push([i, j]); }
    const pr = Stat.diceProbs(P)[w - 2], pt = q => '(' + q[0] + ',\\,' + q[1] + ')';
    const shown = pairs.length <= 12 ? pairs.map(pt) : pairs.slice(0, 5).map(pt).concat(['\\dots', pt(pairs[pairs.length - 1])]), rows = [];
    for (let i = 0; i < shown.length; i += 4) rows.push(shown.slice(i, i + 4).join(',\\ ') + (i + 4 < shown.length ? ',' : ''));        // höchstens vier Paare pro Zeile (schmale Karte)
    d.h('Günstige und mögliche Ergebnisse');
    d.p('Zwei Würfel mit je $' + s + '$ Seiten ergeben $' + s + ' \\cdot ' + s + ' = ' + s * s + '$ Paare. Für die Augensumme $' + w + '$ sind diese $' + pairs.length + '$ Paare günstig:');
    rows.forEach(r => d.e(r));
    if (!P.biased) {
      d.p('Alle Paare sind gleich wahrscheinlich. Darum gilt «günstige durch mögliche Ergebnisse»:');
      const g = stcGcd(pairs.length, s * s);
      d.e('P = \\dfrac{' + pairs.length + '}{' + s * s + '}' + (g > 1 ? ' = ' + stcFrac(pairs.length, s * s) : '') + ' ' + stcEq(pairs.length / (s * s), 3));
      d.p('Die mittlere Summe $' + (s + 1) + '$ hat am meisten günstige Paare und ist darum am häufigsten. Zu den Rändern hin nimmt die Anzahl gleichmässig ab (Dreiecksverteilung).');
      d.res('$P = ' + stcFrac(pairs.length, s * s) + ' ' + stcEq(pairs.length / (s * s), 3) + '$');
    } else {
      const f = Stat.faceProbs(P), pb = stcR(f[s - 1], 2), po = stcR((1 - pb) / (s - 1), 4);
      const A = pairs.filter(q => q[0] !== s && q[1] !== s).length, C2 = pairs.filter(q => q[0] === s && q[1] === s).length, B = pairs.length - A - C2;
      d.p('Die Würfel sind gezinkt: Die höchste Seite hat die Wahrscheinlichkeit $' + stcF(pb, 2) + '$, jede andere $' + stcF(po, 4) + '$. Die Paare sind darum nicht gleich wahrscheinlich. Für jedes Paar werden die beiden Wahrscheinlichkeiten multipliziert, dann wird addiert.');
      const parts = [], val = A * po * po + B * pb * po + C2 * pb * pb;
      if (A) parts.push(A + ' \\cdot ' + stcF(po, 4) + '^{2}'); if (B) parts.push(B + ' \\cdot ' + stcF(pb, 2) + ' \\cdot ' + stcF(po, 4)); if (C2) parts.push(stcF(pb, 2) + '^{2}');
      d.e('P = ' + parts.join(' + ') + ' ' + stcEq(val, 4));
      d.res('$P ' + stcEq(pr, 4) + '$');
    }
    return d;
  },
  galton(P) {
    const d = Dif.DOC(), n = P.rows, p = stcR(P.p, 2), q = stcR(1 - p, 2), k = Math.max(0, Math.min(n, Math.round(n * p))), c = Math.round(Stat.binom(n, k));
    d.h('Weg einer Kugel');
    d.p('Die Kugel trifft $' + n + '$ Stifte. Bei jedem geht sie mit der Wahrscheinlichkeit $p = ' + stcF(p, 2) + '$ nach rechts, sonst nach links. Im Fach $k$ landet sie, wenn sie genau $k$-mal nach rechts geht.');
    d.h('Binomialverteilung');
    d.p('Es gibt $\\binom{n}{k}$ verschiedene Wege mit $k$ Schritten nach rechts. Jeder dieser Wege hat die Wahrscheinlichkeit $p^{k} \\cdot (1-p)^{n-k}$.');
    d.e('P(X = k) = \\binom{n}{k} \\cdot p^{k} \\cdot (1-p)^{n-k}');
    d.p('Beispiel für das Fach $k = ' + k + '$:');
    d.e('P(X = ' + k + ') = ' + c + ' \\cdot ' + stcF(p, 2) + '^{' + k + '} \\cdot ' + stcF(q, 2) + '^{' + (n - k) + '} ' + stcEq(c * Math.pow(p, k) * Math.pow(q, n - k), 4));
    d.h('Mittelwert und Streuung');
    d.e('\\mu = n \\cdot p = ' + n + ' \\cdot ' + stcF(p, 2) + ' ' + stcEq(n * p, 2));
    d.e('\\sigma = \\sqrt{n \\cdot p \\cdot (1-p)}');
    d.e('\\sigma = \\sqrt{' + n + ' \\cdot ' + stcF(p, 2) + ' \\cdot ' + stcF(q, 2) + '} ' + stcEq(Math.sqrt(n * p * q), 3));
    d.p('Für viele Stiftreihen gleicht die Verteilung immer besser der Glockenkurve (Normalverteilung) mit diesem Mittelwert und dieser Streuung.');
    d.res('$\\mu ' + stcEq(n * p, 2) + '$, $\\sigma ' + stcEq(Math.sqrt(n * p * q), 3) + '$');
    return d;
  },
  pi(P, D) {
    const d = Dif.DOC(), n = D && D.n || 0, k = D && D.inside || 0;
    d.h('Flächen vergleichen');
    d.p('Die Punkte fallen gleichmässig in das Quadrat mit der Seitenlänge $1$ (Fläche $1$). Der Viertelkreis mit Radius $1$ hat die Fläche $\\dfrac{\\pi}{4}$. Der Anteil der Punkte im Viertelkreis entspricht darum ungefähr dem Verhältnis der Flächen:');
    d.e('\\dfrac{k}{n} \\approx \\dfrac{\\pi}{4} \\quad\\Rightarrow\\quad \\pi \\approx 4 \\cdot \\dfrac{k}{n}');
    d.h('Aktueller Stand');
    if (n > 0) {
      d.p('Von $' + n + '$ Punkten liegen $' + k + '$ im Viertelkreis:');
      d.e('4 \\cdot \\dfrac{' + k + '}{' + n + '} ' + stcEq(4 * k / n, 4));
    } else d.p('Starte die Simulation mit «+1», «+10» oder «Dauerlauf». Dann steht hier die Rechnung mit den gezählten Punkten.');
    d.h('Genauigkeit');
    d.p('Die Näherung schwankt zufällig. Die typische Abweichung beträgt etwa $\\dfrac{1.64}{\\sqrt{n}}$: Für eine weitere genaue Dezimalstelle braucht es hundertmal so viele Punkte.');
    if (n > 0) d.e('\\dfrac{1.64}{\\sqrt{' + n + '}} ' + stcEq(1.64 / Math.sqrt(n), 4));
    if (n > 0) d.res('Schätzwert für $\\pi$ aus $' + n + '$ Punkten: $' + stcF(4 * k / n, 4) + '$'); else d.res('$\\pi \\approx 4 \\cdot \\dfrac{k}{n}$');
    return d;
  },
  buffon(P, D) {
    const d = Dif.DOC(), l = stcR(P.l, 1), n = D && D.n || 0, k = D && D.cross || 0;
    d.h('Trefferwahrscheinlichkeit');
    d.p('Eine Nadel der Länge $l = ' + stcF(l, 1) + '$ fällt auf Linien im Abstand $d = 1$. Sie trifft eine Linie mit der Wahrscheinlichkeit');
    d.e('P = \\dfrac{2 \\cdot l}{\\pi \\cdot d} = \\dfrac{2 \\cdot ' + stcF(l, 1) + '}{\\pi \\cdot 1} ' + stcEq(2 * l / Math.PI, 4));
    d.h('Daraus π schätzen');
    d.p('Der Trefferanteil $\\dfrac{k}{n}$ nähert sich dieser Wahrscheinlichkeit. Nach $\\pi$ aufgelöst:');
    d.e('\\pi \\approx \\dfrac{2 \\cdot l \\cdot n}{d \\cdot k}');
    d.h('Aktueller Stand');
    if (n > 0 && k > 0) {
      d.p('Von $' + n + '$ Nadeln treffen $' + k + '$ eine Linie:');
      d.e('\\dfrac{2 \\cdot ' + stcF(l, 1) + ' \\cdot ' + n + '}{1 \\cdot ' + k + '} ' + stcEq(2 * l * n / k, 4));
      d.res('Schätzwert für $\\pi$ aus $' + n + '$ Nadeln: $' + stcF(2 * l * n / k, 4) + '$');
    } else {
      d.p(n > 0 ? 'Noch hat keine Nadel eine Linie getroffen. Wirf weitere Nadeln.' : 'Starte die Simulation mit «+1», «+10» oder «Dauerlauf». Dann steht hier die Rechnung mit den gezählten Nadeln.');
      d.res('$\\pi \\approx \\dfrac{2 \\cdot l \\cdot n}{d \\cdot k}$');
    }
    return d;
  },
  monty() {
    const d = Dif.DOC();
    d.h('Drei gleich wahrscheinliche Fälle');
    d.p('Das Auto steht mit der Wahrscheinlichkeit $\\dfrac{1}{3}$ hinter jeder Tür. Die erste Wahl trifft es also in einem von drei Fällen.');
    d.h('Bleiben');
    d.p('Wer bleibt, gewinnt genau dann, wenn die erste Wahl richtig war:');
    d.e('P = \\dfrac{1}{3} \\approx 0.333');
    d.h('Wechseln');
    d.p('War die erste Wahl falsch (zwei von drei Fällen), muss der Moderator die andere Ziegen-Tür öffnen. Hinter der verbleibenden Tür steht dann sicher das Auto:');
    d.e('P = \\dfrac{2}{3} \\approx 0.667');
    d.p('Der Moderator verrät mit seiner Tür etwas: Er öffnet nie die Tür mit dem Auto. Darum sind die beiden verbleibenden Türen nicht gleich wahrscheinlich.');
    d.res('Wechseln verdoppelt die Gewinnchance: $\\frac{2}{3}$ statt $\\frac{1}{3}$.');
    return d;
  },
  birthday(P) {
    const d = Dif.DOC(), k = Math.max(2, P.k | 0), N = P.days || 365, pm = Stat.birthdayProb(k, N), q = stcR(1 - pm, 4), fr = i => '\\dfrac{' + (N - i) + '}{' + N + '}';
    const prod = k <= 4 ? Array.from({ length: k }, (_, i) => fr(i)).join(' \\cdot ') : fr(0) + ' \\cdot ' + fr(1) + ' \\cdot ' + fr(2) + ' \\cdots ' + fr(k - 1);
    d.h('Gegenereignis');
    d.p('Leichter zu berechnen ist das Gegenteil: Alle $' + k + '$ Personen haben an verschiedenen Tagen Geburtstag. Die erste Person hat freie Wahl, für die zweite bleiben $' + (N - 1) + '$ von $' + N + '$ Tagen, für jede weitere ein Tag weniger.');
    d.e('q = ' + prod + ' \\approx ' + stcF(q, 4));
    d.h('Mindestens zwei am selben Tag');
    d.e('P = 1 - q \\approx 1 - ' + stcF(q, 4) + ' = ' + stcF(1 - q, 4));
    d.p('Es zählen nicht die Personen, sondern die Paare: Bei $' + k + '$ Personen gibt es $\\dfrac{' + k + ' \\cdot ' + (k - 1) + '}{2} = ' + k * (k - 1) / 2 + '$ Paare, die am selben Tag Geburtstag haben könnten.');
    d.res('$P \\approx ' + stcPct(1 - q, 1) + '$');
    return d;
  },
  walk(P) {
    const d = Dif.DOC(), p = stcR(P.p, 2), q = stcR(1 - p, 2), m = stcR(2 * p - 1, 2), t = 100;
    d.h('Ein Schritt');
    d.p('Jeder Schritt führt mit der Wahrscheinlichkeit $p = ' + stcF(p, 2) + '$ um $1$ nach rechts, sonst um $1$ nach links. Im Mittel bewegt sich ein Läufer pro Schritt um');
    d.e('2 \\cdot p - 1 = 2 \\cdot ' + stcF(p, 2) + ' - 1 = ' + stcF(m, 2));
    d.h('Nach t Schritten');
    d.p('Die Schritte sind unabhängig voneinander. Darum wachsen der mittlere Ort und die Varianz gleichmässig mit der Schrittzahl $t$:');
    d.e('\\mu = t \\cdot (2 \\cdot p - 1)');
    d.e('\\sigma = 2 \\cdot \\sqrt{t \\cdot p \\cdot (1-p)}');
    d.h('Beispiel: nach 100 Schritten');
    d.e('\\mu = ' + t + ' \\cdot ' + (m < 0 ? '(' + stcF(m, 2) + ')' : stcF(m, 2)) + ' ' + stcEq(t * m, 2));
    d.e('\\sigma = 2 \\cdot \\sqrt{' + t + ' \\cdot ' + stcF(p, 2) + ' \\cdot ' + stcF(q, 2) + '} ' + stcEq(2 * Math.sqrt(t * p * q), 3));
    d.p('Die Streuung wächst nur mit der Wurzel der Schrittzahl: Für die doppelte Streuung braucht es viermal so viele Schritte.');
    d.res('Nach $100$ Schritten: $\\mu ' + stcEq(t * m, 2) + '$, $\\sigma ' + stcEq(2 * Math.sqrt(t * p * q), 3) + '$');
    return d;
  },
  clt(P) {
    const d = Dif.DOC(), di = Stat.CLT_DISTS[P.dist] || Stat.CLT_DISTS.dice, n = Math.max(1, P.n | 0), mu = stcR(di.mu, 4), sd = stcR(di.sd, 4);
    d.h('Ausgangsverteilung');
    if (P.dist === 'dice') { d.p('Ein Würfel zeigt jede Augenzahl gleich häufig. Sein Mittelwert:'); d.e('\\mu = \\dfrac{1 + 2 + 3 + 4 + 5 + 6}{6} = 3.5'); d.p('Seine Standardabweichung ist $\\sigma \\approx ' + stcF(sd, 4) + '$.'); }
    else d.p('Die gewählte Ausgangsverteilung hat den Mittelwert $\\mu = ' + stcF(mu, 4) + '$ und die Standardabweichung $\\sigma \\approx ' + stcF(sd, 4) + '$.');
    d.h('Mittelwerte von Stichproben');
    d.p('Aus $' + n + '$ unabhängigen Werten wird der Mittelwert $\\bar{x}$ gebildet. Die Mittelwerte streuen um denselben Wert $\\mu$, aber weniger stark als die einzelnen Werte:');
    d.e('\\sigma_{\\bar{x}} = \\dfrac{\\sigma}{\\sqrt{n}} \\approx \\dfrac{' + stcF(sd, 4) + '}{\\sqrt{' + n + '}} ' + stcEq(sd / Math.sqrt(n), 3));
    d.h('Zentraler Grenzwertsatz');
    d.p('Egal wie die Ausgangsverteilung aussieht: Für wachsendes $n$ gleicht die Verteilung der Mittelwerte immer besser einer Normalverteilung mit dem Mittelwert $\\mu$ und der Standardabweichung $\\dfrac{\\sigma}{\\sqrt{n}}$.');
    d.p('Für die halbe Streuung braucht es eine viermal so grosse Stichprobe.');
    d.res('$\\mu = ' + stcF(mu, 4) + '$, $\\sigma_{\\bar{x}} \\approx ' + stcF(sd / Math.sqrt(n), 3) + '$');
    return d;
  },
  ci(P) {
    const d = Dif.DOC(), n = P.n, z = stcR(Stat.zFor(P.level), 3), lev = stcF(P.level * 100, 0), isMu = P.kind === 'mu';
    d.h('Vertrauensintervall');
    if (!isMu) {
      d.p('Aus einer Stichprobe mit $' + n + '$ Werten wird der Anteil $\\hat{p}$ bestimmt. Das Intervall reicht von $\\hat{p}$ aus auf beide Seiten gleich weit:');
      d.e('\\hat{p} \\pm z \\cdot \\sqrt{\\dfrac{\\hat{p} \\cdot (1-\\hat{p})}{n}}');
    } else {
      d.p('Aus einer Stichprobe mit $' + n + '$ Werten wird der Mittelwert $\\bar{x}$ bestimmt. Das Intervall reicht von $\\bar{x}$ aus auf beide Seiten gleich weit:');
      d.e('\\bar{x} \\pm z \\cdot \\dfrac{\\sigma}{\\sqrt{n}}');
    }
    d.p('Zum Vertrauensniveau $' + lev + '\\,\\%$ gehört $z \\approx ' + stcF(z, 3) + '$.');
    d.h('Halbe Breite des Intervalls');
    let half;
    if (!isMu) {
      const p = stcR(P.p, 2), q = stcR(1 - p, 2); half = z * Math.sqrt(p * q / n);
      d.p('Für eine Stichprobe, deren Anteil $\\hat{p}$ nahe beim wahren Anteil $p = ' + stcF(p, 2) + '$ liegt:');
      d.e(stcF(z, 3) + ' \\cdot \\sqrt{\\dfrac{' + stcF(p, 2) + ' \\cdot ' + stcF(q, 2) + '}{' + n + '}} ' + stcEq(half, 3));
    } else {
      half = z * P.sigma / Math.sqrt(n);
      d.p('Mit der bekannten Standardabweichung $\\sigma = ' + stcF(P.sigma, 2) + '$:');
      d.e(stcF(z, 3) + ' \\cdot \\dfrac{' + stcF(P.sigma, 2) + '}{\\sqrt{' + n + '}} ' + stcEq(half, 3));
    }
    d.h('Bedeutung');
    d.p('Jede Stichprobe liefert ein anderes Intervall. Auf lange Sicht überdecken etwa $' + lev + '\\,\\%$ der Intervalle den wahren Wert; die übrigen verfehlen ihn.');
    d.p('Eine viermal so grosse Stichprobe ergibt ein halb so breites Intervall.');
    d.res('Halbe Breite des Intervalls: $' + stcF(half, 3) + '$');
    return d;
  },
  bayes(P) {
    const d = Dif.DOC(), N = P.N, pv = P.prev, se = P.sens, fa = stcR(1 - P.spec, 4), sick = stcR(N * pv, 4), well = stcR(N - sick, 4), tp = stcR(sick * se, 4), fp = stcR(well * fa, 4);
    d.h('Erwartete Zahlen');
    d.p('Von $' + N + '$ Personen sind bei einer Häufigkeit von $' + stcPct(pv, 1) + '$ im Mittel so viele krank:');
    d.e(N + ' \\cdot ' + stcF(pv, 4) + ' = ' + stcF(sick, 4));
    d.p('Kranke mit positivem Test (Sensitivität $' + stcPct(se, 0) + '$):');
    d.e(stcF(sick, 4) + ' \\cdot ' + stcF(se, 2) + ' = ' + stcF(tp, 4));
    d.p('Gesunde mit positivem Test (falscher Alarm bei $' + stcPct(fa, 1) + '$ der $' + stcF(well, 4) + '$ Gesunden):');
    d.e(stcF(well, 4) + ' \\cdot ' + stcF(fa, 4) + ' = ' + stcF(fp, 4));
    d.h('Anteil der Kranken unter den positiv Getesteten');
    d.e('P = \\dfrac{' + stcF(tp, 4) + '}{' + stcF(tp, 4) + ' + ' + stcF(fp, 4) + '} ' + stcEq(tp / (tp + fp), 3));
    d.h('Satz von Bayes');
    d.p('Dieselbe Rechnung mit Wahrscheinlichkeiten statt Personen:');
    d.e('P = \\dfrac{' + stcF(pv, 4) + ' \\cdot ' + stcF(se, 2) + '}{' + stcF(pv, 4) + ' \\cdot ' + stcF(se, 2) + ' + ' + stcF(1 - pv, 4) + ' \\cdot ' + stcF(fa, 4) + '} ' + stcEq(pv * se / (pv * se + (1 - pv) * fa), 3));
    d.p('Weil die Krankheit selten ist, gibt es viel mehr Gesunde als Kranke. Schon ein kleiner Anteil falscher Alarme ergibt darum viele positive Tests bei Gesunden.');
    d.p('Im Bild stehen ganze Personen (gerundet oder zufällig gezogen). Der Anteil dort kann deshalb leicht abweichen.');
    d.res('Nach einem positiven Test ist man mit etwa $' + stcPct(Stat.bayesPosterior(P), 1) + '$ wirklich krank.');
    return d;
  },
  urn(P) {
    const d = Dif.DOC(), n = P.n | 0, k = P.k | 0, kind = Stat.urnKind(P);
    const one = kd => { const inf = URN_INFO[kd], f = urnFormula(kd, n, k); d.h(inf.name); d.p(inf.expl); d.e(f.gen + f.ins); return f; };
    if (P.view === 'cmp') { URN_KINDS.forEach(kd => { if (kd === 'vow' || kd === 'kow') { if (k <= n) one(kd); } else one(kd); }); return d; }
    const f = one(kind), cnt = f.res;
    d.h('Wahrscheinlichkeit');
    if (kind !== 'kmw') {
      d.p('Alle $' + urnPInt(cnt) + '$ Möglichkeiten sind gleich wahrscheinlich. Ein bestimmtes Ergebnis hat darum die Wahrscheinlichkeit');
      d.e('P = \\dfrac{1}{' + urnRInt(cnt) + '} \\approx ' + urnPct(1 / cnt) + '\\,\\%');
    } else d.p('Diese $' + urnPInt(cnt) + '$ Möglichkeiten sind nicht gleich wahrscheinlich. Gleich wahrscheinlich sind die $' + n + '^{' + k + '} = ' + urnPInt(Math.pow(n, k)) + '$ Folgen mit Reihenfolge; eine Auswahl ist umso wahrscheinlicher, je mehr Folgen zu ihr gehören.');
    d.res('$' + urnRInt(cnt) + '$ Möglichkeiten');
    return d;
  }
};
const STAT_DATA_DOCS = { pi: 1, buffon: 1 };          // Rechenweg hängt vom Stand der Simulation ab
function statCardDoc() {
  const m = STAT.mode, f = STAT_DOCS[m]; if (!f || typeof Dif === 'undefined') return null;
  const nm = STAT_MODES.find(q => q[0] === m);
  return { t: 'Rechenweg', name: nm ? nm[1] : '', d: f(STAT.P[m], STAT.D[m]) };
}
function statCardKey() {
  const m = STAT.mode, D = STAT.D[m] || {};
  const base = m + '|' + JSON.stringify(STAT.P[m]); if (!STAT_DATA_DOCS[m]) return base;
  // Während die Simulation läuft, wird die Karte höchstens alle 0.4 s neu gesetzt
  const now = Date.now(), cur = '|' + (D.n || 0) + '|' + (D.inside || 0) + '|' + (D.cross || 0), K = statCardKey;
  if (!(STAT.running || STAT.fx.length) || K.base !== base || now - (K.t || 0) > 400) { K.t = now; K.s = cur; K.base = base; }
  return base + K.s;
}
const STAT_CARD = envCardMake({ active: () => statActive(), get: () => STAT.show.card, set: v => { STAT.show.card = !!v; },
  doc: () => statCardDoc(), key: () => statCardKey(), redraw: () => statRedraw(), commit: () => statCommit() });

// Das Panel wird schon beim Laden von 42_stat_ui.js gebaut; das Häkchen kommt hier dazu.
if (typeof STAT !== 'undefined' && STAT.ui && STAT.ui.cardBox && !STAT_CARD.cb) STAT_CARD.check(STAT.ui.cardBox);
