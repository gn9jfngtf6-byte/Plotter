// ═══════════════════════════════════════════════════════════════════
// 53_fin_card.js — Finanzmathematik: Rechenweg-Karte (tr54)
// ═══════════════════════════════════════════════════════════════════
// finCardDoc() liefert zu jeder der acht Ansichten den Rechenweg als Dokument (Dif.DOC: Überschrift, Text, Formelzeile,
// Ergebnis). Die Kartenlogik (Platz neben dem Bild, Häkchen, Schliessen, LaTeX) steht in 44_stat_card.js (envCardMake).
// Zahlen: Beträge mit zwei Stellen, Zinsfaktoren pro Teilperiode mit acht Stellen, damit die angeschriebene Rechnung
// auf den Rappen stimmt. Wo eine Zeile mit gerundeten Zwischenwerten weiterrechnet, steht ≈.

const fncP = p => finRN(p, 4);                                         // Zinssatz «2.5»
const fncQ = (q, m) => (m === 1 ? finRN(q, 6) : finRN(q, 8));          // Zinsfaktor pro Periode
const fncEq = (v, d) => { const f = Math.pow(10, d); return (Math.abs(v - Math.round(v * f) / f) < 1e-9 ? '= ' : '\\approx ') + (d === 2 ? finRM(v) : finRN(v, d)); };
const fncNeg = s => (/^-/.test(s) ? '(' + s + ')' : s);

// Sparplan und Kredit: Anzahl Raten und Zinsfaktor pro Periode
function fncPeriods(d, P, pp) {
  d.h('Anzahl Raten und Zinsfaktor');
  if (pp.m === 1) {
    d.p('$' + P.years + '$ Jahre mit je einer Rate ergeben $n = ' + pp.n + '$ Raten. Bei $' + fncP(P.p) + '\\,\\%$ Zins ist der Zinsfaktor pro Jahr');
    d.e('q = 1 + \\dfrac{' + fncP(P.p) + '}{100} = ' + fncQ(pp.q, 1));
  } else {
    d.p('$' + P.years + '$ Jahre mit je $' + pp.m + '$ Raten ergeben $n = ' + P.years + ' \\cdot ' + pp.m + ' = ' + pp.n + '$ Raten. Pro Teilperiode gilt der konforme Zinsfaktor: $' + pp.m + '$-mal angewendet ergibt er genau den Jahresfaktor $' + Fin.rText(P.p) + '$.');
    d.e('q = ' + Fin.rText(P.p) + '^{1/' + pp.m + '} \\approx ' + fncQ(pp.q, pp.m));
  }
}

const FIN_DOCS = {
  line(P) {
    const d = Dif.DOC(), q = Fin.factor(P.p), rt = Fin.rText(P.p), T = P.T;
    const pay = P.pay.map((z, i) => ({ t: z.t, a: z.a, i, x: !!(P.solve && P.xi === i) })).sort((a, b) => a.t - b.t || a.i - b.i);
    const known = pay.filter(z => !z.x), unk = pay.find(z => z.x), when = P.years ? 'im Jahr ' + (P.startYear + T) : 'zum Zeitpunkt ' + T;
    const term = z => (z.a < 0 ? '-' : '') + finAmtR(Math.abs(z.a)) + ' \\cdot ' + finPow(rt, T - z.t);
    const expr = list => list.map((z, j) => (j === 0 ? '' : (z.a < 0 ? ' ' : ' + ')) + term(z)).join('');
    d.h('Zinsfaktor');
    d.p('Bei $' + fncP(P.p) + '\\,\\%$ Zins wächst ein Betrag pro Jahr auf das $r$-fache:');
    d.e('r = 1 + \\dfrac{' + fncP(P.p) + '}{100} = ' + rt);
    d.h('Jede Zahlung einzeln umrechnen');
    const lt = pay.some(z => z.t < T), gt = pay.some(z => z.t > T);
    if (lt && !gt) d.p('Alle Zahlungen liegen vor dem gesuchten Zeitpunkt oder genau darauf. Jede wird bis dorthin aufgezinst: Liegt sie $k$ Jahre früher, wird sie mit $r^{k}$ multipliziert.');
    else if (gt && !lt) { d.p('Alle Zahlungen liegen nach dem gesuchten Zeitpunkt oder genau darauf. Jede wird auf ihn abgezinst: Liegt sie $k$ Jahre später, wird sie mit $r^{-k}$ multipliziert, also durch $r^{k}$ geteilt.'); if (T === 0) d.p('Der Wert am Anfang heisst Barwert.'); }
    else d.p('Gesucht ist der Wert ' + when + '. Eine Zahlung, die $k$ Jahre früher liegt, wird $k$-mal aufgezinst (mal $r^{k}$). Liegt sie später, ist $k$ negativ: Sie wird abgezinst.');
    known.forEach(z => { d.e(term(z) + ' ' + fncEq(z.a * Math.pow(q, T - z.t), 2)); d.b[d.b.length - 1].hid = 'fin' + z.i; });   // Zeile markiert, wenn auf die Zahlung gezeigt wird
    if (!known.length) d.p('Es gibt noch keine Zahlung. Klicke auf einen Zeitpunkt der Achse.');
    const rest = known.reduce((s, z) => s + z.a * Math.pow(q, T - z.t), 0);
    if (unk) {
      const k = T - unk.t, x = Fin.solveUnknown(pay.map(z => ({ t: z.t, a: z.x ? 0 : z.a })), pay.indexOf(unk), q, T, P.target), r4 = Math.round(rest * 1e4) / 1e4;
      d.h('Gleichung für die gesuchte Zahlung');
      d.p('Die Werte aller Zahlungen ' + when + ' sollen zusammen $' + finRM(P.target) + '$ CHF ergeben. Die bekannten Zahlungen haben zusammen den Wert $' + finRN(r4, 4) + '$ CHF.');
      d.e(finRN(r4, 4) + ' + x \\cdot ' + finPow(rt, k) + ' = ' + finRM(P.target));
      d.e('x = \\dfrac{' + finRM(P.target) + ' - ' + fncNeg(finRN(r4, 4)) + '}{' + finPow(rt, k) + '} ' + fncEq((P.target - r4) / Math.pow(q, k), 2));
      d.res('$x \\approx ' + finRM(x) + '$ CHF');
    } else if (known.length) {
      d.h('Werte addieren');
      d.e(expr(known) + ' ' + fncEq(rest, 2));
      d.res('Wert ' + when + ': $' + finRM(rest) + '$ CHF');
    }
    return d;
  },
  sum(P) {
    const d = Dif.DOC(), su = finSumSetup(P), L = su.lim, rt = Fin.rText(P.p), ab = L.kind === 'ab', n = su.n, R = su.R;
    const one = Fin.rateSeries(1, su.q, su.t1, su.t2, su.T).value, sg = ab ? '-' : '';
    const yr = t => P.startYear + t;
    d.h('Zahlungen als Summe');
    if (P.years) d.p('$' + n + '$ Raten, die erste im Jahr $' + yr(su.t1) + '$, die letzte im Jahr $' + yr(su.t2) + '$. ' + (ab ? 'Bewertet wird am Anfang (im Jahr $' + yr(0) + '$): Jede Rate wird abgezinst.' : 'Bewertet wird am Ende der Laufzeit (im Jahr $' + yr(su.T) + '$): Jede Rate wird aufgezinst.'));
    else d.p('$' + n + '$ Raten, die erste zum Zeitpunkt $' + su.t1 + '$, die letzte zum Zeitpunkt $' + su.t2 + '$. ' + (ab ? 'Bewertet wird heute (Zeitpunkt $0$): Jede Rate wird abgezinst.' : 'Bewertet wird am Ende der Laufzeit (Zeitpunkt $' + su.T + '$): Jede Rate wird aufgezinst.'));
    d.p(ab ? 'Der Exponent $k$ zählt, wie viele Jahre eine Rate abgezinst wird: die erste $' + L.lo + '$ Jahre, die letzte $' + L.hi + '$ Jahre.' : 'Der Exponent $k$ zählt, wie viele Jahre eine Rate verzinst wird: die letzte $' + L.lo + '$ Jahre, die erste $' + L.hi + '$ Jahre.');
    d.e('\\sum_{k=' + L.lo + '}^{' + L.hi + '} R \\cdot ' + rt + '^{' + sg + 'k}');
    // ausgeschrieben: eine Zeile je Rate (markiert, wenn auf ihren Pfeil gezeigt wird); bei vielen Raten nur Anfang und Ende
    const ks = []; for (let k = L.lo; k <= L.hi; k++) ks.push(k);
    const line = k => { const t = ab ? su.T + k : su.T - k;
      d.e((P.solve ? 'R' : finAmtR(R)) + ' \\cdot ' + rt + '^{' + sg + k + '}' + (P.solve ? '' : ' ' + fncEq(R * Math.pow(su.q, ab ? -k : k), 2))); d.b[d.b.length - 1].hid = 'fin' + (t - su.t1); };
    d.p(P.solve ? 'Ausgeschrieben, mit $k$ von $' + L.lo + '$ bis $' + L.hi + '$, hat die Summe diese Summanden:' : 'Ausgeschrieben, mit $k$ von $' + L.lo + '$ bis $' + L.hi + '$, hat jeder Summand diesen Wert:');
    if (ks.length <= 12) ks.forEach(line);
    else { ks.slice(0, 3).forEach(line); d.p('Dazwischen liegen $' + (ks.length - 4) + '$ weitere Summanden.'); line(ks[ks.length - 1]); }
    d.h('Summenformel der geometrischen Reihe');
    d.p('Jeder Summand entsteht aus dem vorherigen durch Multiplikation mit demselben Faktor. Die Summe aller $' + n + '$ Summanden für die Rate $R = 1$:');
    const lead = L.lo === 0 ? '' : rt + '^{' + sg + L.lo + '} \\cdot ';
    d.e(ab ? lead + '\\dfrac{1 - ' + rt + '^{-' + n + '}}{1 - ' + rt + '^{-1}} ' + fncEq(one, 6) : lead + '\\dfrac{' + rt + '^{' + n + '} - 1}{' + rt + ' - 1} ' + fncEq(one, 6));
    const one6 = Math.round(one * 1e6) / 1e6;
    if (P.solve) {
      d.h('Rate bestimmen');
      d.p('Die Summe soll $' + finRM(P.target) + '$ CHF ergeben. Die Rate ist der Zielbetrag geteilt durch diesen Faktor:');
      d.e('R = \\dfrac{' + finRM(P.target) + '}{' + finRN(one6, 6) + '} ' + fncEq(P.target / one6, 2));
      d.res('$R \\approx ' + finRM(R) + '$ CHF');
    } else {
      d.h('Wert der Raten');
      d.e(finAmtR(R) + ' \\cdot ' + finRN(one6, 6) + ' ' + fncEq(R * one6, 2));
      d.res((P.years ? (ab ? 'Barwert im Jahr ' + yr(0) + ': ' : 'Wert im Jahr ' + yr(su.T) + ': ') : (ab ? 'Barwert heute: ' : 'Wert am Ende: ')) + '$' + finRM(R * one6) + '$ CHF');
    }
    return d;
  },
  save(P) {
    const d = Dif.DOC(), pp = finPer(P), qs = fncQ(pp.q, pp.m), qv = parseFloat(qs), n = pp.n;
    fncPeriods(d, P, pp);
    d.h('Endwert der Raten');
    d.p(pp.due ? 'Die Raten bilden eine geometrische Reihe. Bei vorschüssiger Zahlung (am Anfang jeder Periode) wird jede Rate eine Periode länger verzinst, darum der zusätzliche Faktor $q$:' : 'Die Raten bilden eine geometrische Reihe. Bei nachschüssiger Zahlung (am Ende jeder Periode) wird die letzte Rate nicht mehr verzinst:');
    d.e('K_n = R \\cdot \\dfrac{q^{n} - 1}{q - 1}' + (pp.due ? ' \\cdot q' : ''));
    const f = Fin.savingsFV(1, qv, n, pp.due), f8 = Math.round(f * 1e8) / 1e8, fr = '\\dfrac{' + qs + '^{' + n + '} - 1}{' + qs + ' - 1}' + (pp.due ? ' \\cdot ' + qs : '');
    d.p(pp.due ? 'Der Bruch mit dem Faktor $q$ hat den Wert' : 'Der Bruch hat den Wert');
    d.e(fr + ' ' + fncEq(f, 8));
    if (P.solve) {
      d.p('Gesucht ist die Rate für das Sparziel $' + finRM(P.target) + '$ CHF:');
      d.e('R = \\dfrac{' + finRM(P.target) + '}{' + finRN(f8, 8) + '} ' + fncEq(P.target / f8, 2));
      d.res('$R \\approx ' + finRM(P.target / f8) + '$ CHF');
    } else {
      const R = P.R, FV = R * f8, fv2 = Math.round(FV * 100) / 100, paid = R * n;
      d.e('K_n = ' + finAmtR(R) + ' \\cdot ' + finRN(f8, 8) + ' ' + fncEq(FV, 2));
      d.h('Einzahlungen und Zinsen');
      d.e(n + ' \\cdot ' + finAmtR(R) + ' = ' + finAmtR(paid));
      d.p('Der Rest des Endwerts sind Zinsen:');
      d.e(finRM(fv2) + ' - ' + finAmtR(paid) + ' = ' + finRM(fv2 - paid));
      d.res('Endwert: $' + finRM(fv2) + '$ CHF');
    }
    return d;
  },
  loan(P) {
    const d = Dif.DOC(), pp = finPer(P), qs = fncQ(pp.q, pp.m), qv = parseFloat(qs), n = pp.n, K = P.K, af = Fin.annuityPV(1, qv, n, pp.due), a8 = Math.round(af * 1e8) / 1e8, R = K / a8, R2 = Math.round(R * 100) / 100, i = Math.round((qv - 1) * 1e8) / 1e8;
    fncPeriods(d, P, pp);
    d.h('Gleich grosse Raten');
    d.p(pp.due ? 'Alle Raten sind gleich gross. Ihr Barwert (alle Raten auf heute abgezinst) ist gleich dem Kredit. Bei vorschüssiger Zahlung kommt der Faktor $q$ dazu, weil jede Rate eine Periode früher bezahlt wird:' : 'Alle Raten sind gleich gross. Ihr Barwert (alle Raten auf heute abgezinst) ist gleich dem Kredit:');
    d.e('K = R \\cdot \\dfrac{1 - q^{-n}}{q - 1}' + (pp.due ? ' \\cdot q' : ''));
    d.p(pp.due ? 'Der Bruch mit dem Faktor $q$ hat den Wert' : 'Der Bruch hat den Wert');
    d.e('\\dfrac{1 - ' + qs + '^{-' + n + '}}{' + qs + ' - 1}' + (pp.due ? ' \\cdot ' + qs : '') + ' ' + fncEq(af, 8));
    d.p('Nach der Rate aufgelöst:');
    d.e('R = \\dfrac{' + finAmtR(K) + '}{' + finRN(a8, 8) + '} ' + fncEq(K / a8, 2));
    d.h('Erste Zeile des Tilgungsplans');
    if (!pp.due) {
      const z = Math.round(K * i * 100) / 100;
      d.p('Zins der ersten Periode auf den ganzen Kredit:');
      d.e(finAmtR(K) + ' \\cdot ' + finRN(i, 8) + ' ' + fncEq(K * i, 2));
      d.p('Der Rest der Rate tilgt den Kredit:');
      d.e(finRM(R2) + ' - ' + finRM(z) + ' = ' + finRM(R2 - z));
    } else {
      const rest = Math.round((K - R2) * 100) / 100;
      d.p('Die erste Rate wird sofort bezahlt. Verzinst wird in der ersten Periode nur der Rest:');
      d.e(finAmtR(K) + ' - ' + finRM(R2) + ' = ' + finRM(rest));
      d.e(finRM(rest) + ' \\cdot ' + finRN(i, 8) + ' ' + fncEq(rest * i, 2));
    }
    d.p('Von Periode zu Periode sinkt die Restschuld. Darum sinkt der Zinsanteil, und der Tilgungsanteil steigt.');
    const tot = Math.round(R * n * 100) / 100;
    d.h('Gesamtkosten');
    d.p('Alle $' + n + '$ Raten zusammen (mit der ungerundeten Rate gerechnet):');
    d.e(n + ' \\cdot R \\approx ' + finRM(tot));
    d.p('Davon sind Zinsen:');
    d.e(finRM(tot) + ' - ' + finAmtR(K) + ' = ' + finRM(tot - K));
    d.res('Rate: $R \\approx ' + finRM(R) + '$ CHF');
    return d;
  },
  value(P) {
    const d = Dif.DOC(), k = P.kind, n = P.n, rt = Fin.rText(P.p), q = Fin.factor(P.p), vc = finValueCalc(P);
    if (k === 'auf') {
      d.h('Aufzinsen');
      d.p('Der Anfangswert wird $' + n + '$ Jahre lang jedes Jahr mit dem Zinsfaktor $r = 1 + \\dfrac{' + fncP(P.p) + '}{100} = ' + rt + '$ multipliziert:');
      d.e('K_n = K_0 \\cdot r^{n}');
      d.e('K_n = ' + finAmtR(P.K) + ' \\cdot ' + rt + '^{' + n + '} ' + fncEq(vc.res, 2));
      const v2 = Math.round(vc.res * 100) / 100;
      d.h('Zinsen');
      d.e(finRM(v2) + ' - ' + finAmtR(P.K) + ' = ' + finRM(v2 - P.K));
      d.res('Endwert: $' + finRM(v2) + '$ CHF');
    } else if (k === 'ab') {
      d.h('Abzinsen');
      d.p('Gesucht ist der heutige Wert (Barwert) eines Betrags, der in $' + n + '$ Jahren fällig ist. Das Aufzinsen mit $r = ' + rt + '$ wird rückgängig gemacht:');
      d.e('K_0 = \\dfrac{K_n}{r^{n}}');
      d.e('K_0 = \\dfrac{' + finAmtR(P.K) + '}{' + rt + '^{' + n + '}} ' + fncEq(vc.res, 2));
      d.res('Barwert: $' + finRM(vc.res) + '$ CHF');
    } else if (k === 'rendite') {
      const r6 = Math.round(Math.pow(P.K2 / P.K, 1 / n) * 1e6) / 1e6;
      d.h('Rendite');
      d.p('Gesucht ist der Zinssatz, bei dem aus $' + finAmtR(P.K) + '$ CHF in $' + n + '$ Jahren $' + finAmtR(P.K2) + '$ CHF werden. Aus $K_n = K_0 \\cdot r^{n}$ folgt:');
      d.e('r = \\sqrt[n]{\\dfrac{K_n}{K_0}}');
      d.e('r = \\sqrt[' + n + ']{\\dfrac{' + finAmtR(P.K2) + '}{' + finAmtR(P.K) + '}} ' + fncEq(Math.pow(P.K2 / P.K, 1 / n), 6));
      d.p('Der Zinssatz in Prozent ist der Teil des Faktors über $1$, mal $100$:');
      d.e('p = (' + finRN(r6, 6) + ' - 1) \\cdot 100 ' + fncEq((r6 - 1) * 100, 4));
      d.res('Rendite: $p \\approx ' + finRN((r6 - 1) * 100, 4) + '\\,\\%$ pro Jahr');
    } else if (k === 'laufzeit') {
      d.h('Laufzeit');
      d.p('Gesucht ist die Zeit, in der aus $' + finAmtR(P.K) + '$ CHF beim Zinsfaktor $r = ' + rt + '$ der Betrag $' + finAmtR(P.K2) + '$ CHF wird. Aus $K_n = K_0 \\cdot r^{n}$ folgt mit dem Logarithmus:');
      d.e('n = \\dfrac{\\log(K_n / K_0)}{\\log(r)}');
      d.e('n = \\dfrac{\\log(' + finAmtR(P.K2) + ' / ' + finAmtR(P.K) + ')}{\\log(' + rt + ')} ' + fncEq(vc.res, 2));
      d.res('Laufzeit: $n \\approx ' + finRN(vc.res, 2) + '$ Jahre');
    } else {
      const f = Math.round((1 - P.p / 100) * 1e6) / 1e6;
      d.h('Abschreibung');
      d.p('Der Wert sinkt jedes Jahr um $' + fncP(P.p) + '\\,\\%$ des aktuellen Werts. Er wird also jedes Jahr mit $1 - \\dfrac{' + fncP(P.p) + '}{100} = ' + finRN(f, 6) + '$ multipliziert:');
      d.e('K_n = K_0 \\cdot \\left(1 - \\dfrac{p}{100}\\right)^{n}');
      d.e('K_n = ' + finAmtR(P.K) + ' \\cdot ' + finRN(f, 6) + '^{' + n + '} ' + fncEq(P.K * Math.pow(f, n), 2));
      d.res('Wert nach $' + n + '$ Jahren: $' + finRM(P.K * Math.pow(f, n)) + '$ CHF');
    }
    void q;
    return d;
  },
  march(P) {
    const d = Dif.DOC(), a1 = Fin.dayAdj(P.d1, P.m1, 2023), a2 = Fin.dayAdj(P.d2, P.m2, 2023), raw = (P.m2 - P.m1) * 30 + (a2 - a1), days = Fin.marchDays(P.d1, P.m1, P.d2, P.m2), z = Fin.marchZins(P.K, P.p, days), z2 = Math.round(z * 100) / 100;
    d.h('Zinstage zählen');
    d.p('Nach Schweizer Usanz hat jeder Monat $30$ und das Jahr $360$ Tage. Der Bringtag ($' + P.d1 + '.' + P.m1 + '.$) zählt nicht, der Holtag ($' + P.d2 + '.' + P.m2 + '.$) zählt.');
    if (a1 !== P.d1 || a2 !== P.d2) d.p('Der letzte Tag eines Monats zählt als $30.$ Tag.');
    d.e('d = (' + P.m2 + ' - ' + P.m1 + ') \\cdot 30 + (' + a2 + ' - ' + a1 + ') = ' + raw);
    if (raw < 0) { d.p('Der Holtag liegt im folgenden Jahr. Darum kommt ein ganzes Jahr dazu:'); d.e('d = ' + raw + ' + 360 = ' + days); }
    d.h('Marchzins');
    d.e('z = \\dfrac{d}{360} \\cdot \\dfrac{p \\cdot K}{100}');
    d.e('z = \\dfrac{' + days + '}{360} \\cdot \\dfrac{' + fncP(P.p) + ' \\cdot ' + finAmtR(P.K) + '}{100} ' + fncEq(z, 2));
    d.h('Kapital mit Zins');
    d.e(finAmtR(P.K) + ' + ' + finRM(z2) + ' = ' + finRM(P.K + z2));
    d.res('Marchzins: $' + finRM(z2) + '$ CHF für $' + days + '$ Zinstage');
    return d;
  },
  mline(P) {
    const d = Dif.DOC(), R = Fin.marchKonti(P.K0, P.pay, P.p, P.d2, P.m2), act = R.rows.filter(r => !r.late);
    d.h('Jedes Konto einzeln verzinsen');
    d.p('Der Saldo am Jahresanfang und jede Ein- oder Auszahlung liegen auf einem eigenen Konto. Jedes trägt Marchzins für seine Zinstage bis zum Stichtag ($' + P.d2 + '.' + P.m2 + '.$). Ein Monat hat $30$ Tage, das Jahr $360$.');
    d.e('z = \\dfrac{d}{360} \\cdot \\dfrac{p \\cdot K}{100}');
    act.forEach(r => {
      d.p(r.start ? 'Saldo am Jahresanfang, $' + r.days + '$ Zinstage:' : (r.a < 0 ? 'Auszahlung vom $' : 'Einzahlung vom $') + r.d + '.' + r.m + '.$, $' + r.days + '$ Zinstage:');
      d.e('\\dfrac{' + r.days + '}{360} \\cdot \\dfrac{' + fncP(P.p) + ' \\cdot ' + fncNeg(finAmtR(r.a)) + '}{100} ' + fncEq(Fin.marchZins(r.a, P.p, r.days), 2)); d.b[d.b.length - 1].hid = 'fin' + (r.start ? 99 : r.i);
    });
    if (R.rows.some(r => r.late)) d.p('Zahlungen nach dem Stichtag zählen nicht mit.');
    if (!act.length) { d.p('Es gibt noch kein Konto mit Zins bis zum Stichtag.'); return d; }
    const total = Math.round((R.cap + R.zins) * 100) / 100;
    d.h('Zinsen addieren');
    d.p('Eine Auszahlung zählt als Konto mit negativem Betrag. Ihr Zins wird abgezogen.');
    d.e(act.map((r, j) => (j === 0 ? (r.z < 0 ? '-' : '') : (r.z < 0 ? ' - ' : ' + ')) + finRM(Math.abs(r.z))).join('') + ' = ' + finRM(R.zins));
    d.h('Saldo am Stichtag');
    d.p('Alle Beträge zusammen ergeben das Kapital, dazu kommen die Zinsen:');
    d.e(act.map((r, j) => (j === 0 ? (r.a < 0 ? '-' : '') : (r.a < 0 ? ' - ' : ' + ')) + finAmtR(Math.abs(r.a))).join('') + ' = ' + finAmtR(R.cap));
    d.e(finAmtR(R.cap) + ' + ' + fncNeg(finRM(R.zins)) + ' = ' + finRM(total));
    d.res('Saldo mit Zins: $' + finRM(total) + '$ CHF');
    return d;
  },
  conform(P) {
    const d = Dif.DOC(), m = P.m, K = P.K;
    if (P.given === 'p') {
      const rt = Fin.rText(P.p), i = Fin.conformI(P.p, m), ip = Math.round(P.p / m * 1e6) / 1e6, fp = Math.round((1 + ip / 100) * 1e8) / 1e8;
      d.h('Konformer Zins');
      d.p('Der Zins wird $' + m + '$-mal pro Jahr gutgeschrieben. Der Zinsfaktor pro Teilperiode soll, $' + m + '$-mal angewendet, genau den Jahresfaktor $' + rt + '$ ergeben:');
      d.e('\\left(1 + \\dfrac{i}{100}\\right)^{' + m + '} = ' + rt);
      d.e('i = \\left(' + rt + '^{1/' + m + '} - 1\\right) \\cdot 100 ' + fncEq(i, 4));
      d.h('Vergleich: proportionaler Zins');
      d.p('Teilt man den Jahreszins einfach durch $' + m + '$, ist der Zins pro Teilperiode etwas zu hoch:');
      d.e('\\dfrac{' + fncP(P.p) + '}{' + m + '} ' + fncEq(P.p / m, 6));
      d.p('Über ein Jahr ergibt das wegen des Zinseszinses mehr als $' + fncP(P.p) + '\\,\\%$:');
      d.e('\\left(' + finRN(fp, 8) + '^{' + m + '} - 1\\right) \\cdot 100 ' + fncEq((Math.pow(fp, m) - 1) * 100, 4));
      d.h('Kapital nach einem Jahr');
      d.p('Mit dem konformen Zins wächst das Kapital in einem Jahr genau um $' + fncP(P.p) + '\\,\\%$:');
      d.e(finAmtR(K) + ' \\cdot ' + rt + ' ' + fncEq(K * Fin.factor(P.p), 2));
      d.res('Konformer Zins: $i \\approx ' + finRN(i, 4) + '\\,\\%$ pro Teilperiode');
    } else {
      const fi = Math.round((1 + P.i / 100) * 1e8) / 1e8, pe = (Math.pow(fi, m) - 1) * 100;
      d.h('Effektiver Jahreszins');
      d.p('Der Zins $i = ' + fncP(P.i) + '\\,\\%$ wird $' + m + '$-mal pro Jahr gutgeschrieben. Der Zinsfaktor pro Teilperiode ist $' + finRN(fi, 8) + '$. Über ein Jahr ergibt das:');
      d.e('p = \\left(' + finRN(fi, 8) + '^{' + m + '} - 1\\right) \\cdot 100 ' + fncEq(pe, 4));
      d.p('Das ist mehr als das Einfache:');
      d.e(m + ' \\cdot ' + fncP(P.i) + ' ' + fncEq(m * P.i, 4));
      d.p('Der Unterschied entsteht, weil die gutgeschriebenen Zinsen mitverzinst werden (Zinseszins).');
      d.h('Kapital nach einem Jahr');
      d.e(finAmtR(K) + ' \\cdot ' + finRN(fi, 8) + '^{' + m + '} ' + fncEq(K * Math.pow(fi, m), 2));
      d.res('Effektiver Jahreszins: $p \\approx ' + finRN(pe, 4) + '\\,\\%$');
    }
    return d;
  }
};
function finCardDoc() {
  const m = FIN.mode, f = FIN_DOCS[m]; if (!f || typeof Dif === 'undefined') return null;
  const nm = FIN_MODES.find(q => q[0] === m);
  return { t: 'Rechenweg', name: nm ? nm[1] : '', d: f(FIN.P[m]) };
}
const FIN_CARD = envCardMake({ active: () => finActive(), get: () => FIN.card, set: v => { FIN.card = !!v; },
  doc: () => finCardDoc(), key: () => FIN.mode + '|' + JSON.stringify(FIN.P[FIN.mode]), redraw: () => finRedraw(), commit: () => finCommit() });
// Das Panel wird schon beim Laden von 52_fin_ui.js gebaut; das Häkchen kommt hier dazu.
if (typeof FIN !== 'undefined' && FIN.ui && FIN.ui.cardBox && !FIN_CARD.cb) FIN_CARD.check(FIN.ui.cardBox);
