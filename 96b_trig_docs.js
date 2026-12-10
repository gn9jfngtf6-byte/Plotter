// ═════════════════════════════════════════════════════════════════
// MODUL 96b: Rechenwege der trigonometrischen Funktionen (zu 96_trig.js, ohne DOM)
//
// Schritte {k, s, sc} wie bei 93b_exp_docs.js: k 'h' Überschrift, 'p' Text (**fett**, $Formel$), 'e' Formelzeile,
// 'res' Ergebnis, 'note' Hinweis; sc = Farbbuchstabe, wenn die Zeile auch im Bild erscheint.
//   Trig.st.circ(deg)        Einheitskreis: Punkt P(cos φ | sin φ), Bogenmass, Werte (exakt an besonderen Winkeln), Quadrant, sin² + cos² = 1
//   Trig.st.gen(F)           allgemeine Sinusfunktion a·sin(b(x − c)) + d: Amplitude, Periode, Verschiebungen, Hoch-/Tiefpunkte, Nullstellen
//   Trig.st.tan(deg)         Tangens: Definition sin/cos, Steigung, Polstellen, Periode π, Beziehungen und Symmetrien
//   Trig.discDoc(set, fn, k)  Sinus/Kosinus Schritt für Schritt entdecken (tr62): Winkel für Winkel ein Punkt, zum Schluss die Kurve
// Trig.doc(r) → SV.Doc, Trig.sceneLines(r) → Zeilen im Bild
// ═════════════════════════════════════════════════════════════════
(function () {
  const E = Dif.E, { DOC, fmtT } = Dif;
  const q1 = E.q1;
  const T = q => E.qTex(q);
  const nv = (v, d) => fmtT(v, d === undefined ? 4 : d), ap = (v, d) => '\\approx' + nv(v, d);
  const isZ = E.qIsZero;
  const mkSt = () => { const st = []; const f = k => (s, sc) => { st.push({ k, s, sc }); }; return { st, h: f('h'), p: f('p'), e: f('e'), res: f('res'), note: f('note') }; };
  const QUAD = ['auf einer Achse', 'im 1. Quadranten (beide positiv)', 'im 2. Quadranten (Sinus positiv, Kosinus negativ)', 'im 3. Quadranten (beide negativ)', 'im 4. Quadranten (Sinus negativ, Kosinus positiv)'];
  const eqOr = v => (v.exact ? '=' : '\\approx');

  // ───────── Einheitskreis: Sinus und Kosinus ─────────
  function circ(deg) {
    const B = mkSt(), v = Trig.vals(deg), d = Trig.norm(deg), dT = Trig.degTex(deg), rT = Trig.radTex(deg);
    B.p('**Einheitskreis:** Kreis mit Radius $1$ um den Ursprung. Der Winkel $\\varphi$ wird von der positiven $x$-Achse aus **gegen den Uhrzeigersinn** gemessen. Der Strahl trifft den Kreis im Punkt $P$.');
    B.e('P(\\cos\\varphi\\,|\\,\\sin\\varphi)', 'b');
    B.p('**Definition:** Der Kosinus ist die $x$-Koordinate von $P$ (waagrechter Abstand), der Sinus die $y$-Koordinate (Höhe). Weil der Radius $1$ ist, stimmt das mit Ankathete/Hypotenuse und Gegenkathete/Hypotenuse im rechtwinkligen Dreieck überein.');
    B.p('**Bogenmass:** Statt in Grad misst man den Winkel durch die **Länge des Bogens** auf dem Einheitskreis. Der ganze Kreis hat den Umfang $2\\pi$, also entspricht $360^\\circ$ dem Bogen $2\\pi$ und $180^\\circ$ dem Bogen $\\pi$.');
    B.e('x=\\varphi\\cdot\\frac{\\pi}{180^\\circ}\\colon\\quad ' + dT + '=' + rT + (Trig.piFrac(deg) ? ap(Trig.deg2rad(deg), 3) : ''), 'v');
    B.p('**Werte bei** $\\varphi=' + dT + '$' + (v.exact ? ' (besonderer Winkel, exakte Werte aus dem halben Quadrat bzw. dem halben gleichseitigen Dreieck):' : ' (kein besonderer Winkel: Taschenrechner):'));
    B.e('\\sin ' + dT + eqOr(v) + v.sinT + ',\\qquad \\cos ' + dT + eqOr(v) + v.cosT, 'r');
    if (d % 90 === 0) B.p('**Lage:** $P$ liegt auf einer Koordinatenachse; eine der beiden Koordinaten ist $0$, die andere $\\pm1$.');
    else B.p('**Vorzeichen:** $P$ liegt ' + QUAD[v.quad] + '.');
    B.p('**Pythagoras im Einheitskreis:** Die Koordinaten von $P$ sind die Katheten eines rechtwinkligen Dreiecks mit Hypotenuse $1$:');
    B.e('\\sin^2\\varphi+\\cos^2\\varphi=1\\colon\\quad ' + (v.exact ? '\\left(' + v.sinT + '\\right)^2+\\left(' + v.cosT + '\\right)^2=1' : nv(v.sin * v.sin, 4) + '+' + nv(v.cos * v.cos, 4) + '\\approx1'), 'g');
    B.p('**Periodizität und Symmetrie:** Eine volle Umdrehung ändert nichts; Spiegeln an der $y$-Achse lässt den Sinus gleich, Spiegeln an der $x$-Achse den Kosinus.');
    B.e('\\sin(\\varphi+360^\\circ)=\\sin\\varphi,\\qquad \\sin(180^\\circ-\\varphi)=\\sin\\varphi,\\qquad \\cos(-\\varphi)=\\cos\\varphi');
    B.note('Dreht sich $P$ gleichmässig, so beschreibt seine Höhe die Sinuskurve und sein waagrechter Abstand die Kosinuskurve – das Bild rechts.');
    B.res('Sinus = Höhe, Kosinus = waagrechter Abstand des Punktes $P$ auf dem Einheitskreis; $\\sin ' + dT + eqOr(v) + v.sinT + '$, $\\cos ' + dT + eqOr(v) + v.cosT + '$');
    return { title: 'Einheitskreis: Sinus und Kosinus', st: B.st };
  }

  // ───────── allgemeine Sinusfunktion ─────────
  function gen(F) {
    const B = mkSt(), P = Trig.props(F), base = '\\' + F.kind + '(x)', bt = Trig.bTex(F), a = F.aq, sa = E.qAbs(a);
    if (F.deg) { B.note('Für $a=0$ ist $f$ konstant: $f(x)=' + T(F.dq) + '$.'); return { title: 'Allgemeine Sinusfunktion', st: B.st }; }
    const one = E.qEq(sa, q1), bOne = !F.bpi && E.qEq(F.bq, q1), cz = Trig.cSgn(F) === 0, cAbs = F.cpi ? Trig.piTex(E.qAbs(F.cpi)) : T(E.qAbs(F.cq));
    B.e(Trig.fTex(F, 'f(x)'), 'b');
    B.p('**Grundfunktion:** $g(x)=' + base + '$ mit Amplitude $1$, Periode $2\\pi$ und Mittellinie $y=0$. Daraus entsteht $f$ in vier Schritten.');
    B.p('**Schritt 1 – Amplitude** $|a|=' + T(sa) + '$: ' + (one ? 'Keine Streckung in $y$-Richtung.' : (E.qCmp(sa, q1) > 0 ? 'Strecken' : 'Stauchen') + ' in $y$-Richtung mit dem Faktor $' + T(sa) + '$.') + (E.qSgn(a) < 0 ? ' Wegen $a<0$ zusätzlich **Spiegeln an der x-Achse**.' : ''));
    B.e('y=' + Trig.aPre(a) + base, 'r');
    B.p('**Schritt 2 – Periode:** Der Faktor $b=' + bt + '$ im Argument ' + (bOne ? 'ist $1$: Die Periode bleibt $2\\pi$.' : (F.b > 1 ? 'staucht' : 'streckt') + ' den Graphen in $x$-Richtung mit dem Faktor $\\frac{1}{b}$. Eine volle Schwingung dauert jetzt'));
    B.e('T=\\frac{2\\pi}{b}=\\frac{2\\pi}{' + bt + '}=' + P.TTex + ap(P.T, 3), 'v');
    B.p('**Schritt 3 – Verschiebung in x-Richtung** (Phase): ' + (cz ? 'Keine Verschiebung ($c=0$).' : 'Der Graph wird um $' + cAbs + '$ nach ' + (Trig.cSgn(F) > 0 ? 'rechts' : 'links') + ' geschoben; dazu wird $x$ durch $(x' + (Trig.cSgn(F) > 0 ? '-' : '+') + cAbs + ')$ ersetzt.'));
    B.e('y=' + Trig.fTex(Trig.mk(F.a, F.b, F.c, 0, F.kind), ''), 'b');
    B.p('**Schritt 4 – Verschiebung in y-Richtung:** ' + (isZ(F.dq) ? 'Keine Verschiebung ($d=0$).' : 'Um $' + T(E.qAbs(F.dq)) + '$ nach ' + (E.qSgn(F.dq) > 0 ? 'oben' : 'unten') + ': Die Mittellinie wird $y=' + T(F.dq) + '$.'));
    B.e(Trig.fTex(F, 'y'), 'g');
    B.p('**Wertebereich:** Die Funktion schwingt um die Mittellinie $y=' + T(F.dq) + '$ mit der Amplitude $' + T(sa) + '$: Der grösste Wert ist $' + T(E.qAdd(F.dq, sa)) + '$, der kleinste $' + T(E.qSub(F.dq, sa)) + '$.');
    B.e('W=[' + T(E.qSub(F.dq, sa)) + ';\\,' + T(E.qAdd(F.dq, sa)) + '],\\qquad D=\\mathbb{R}', 'o');
    const k = '\\quad(k\\in\\mathbb{Z})';
    B.p('**Besondere Stellen:** Der erste Hochpunkt liegt bei $x=' + Trig.xTex(P.maxAt(0)) + '$, dann alle $T$. Nullstellen (Schnitt mit der Mittellinie) liegen alle $\\frac{T}{2}$ auseinander.');
    B.e('\\text{Hochpunkte: } x=' + Trig.xTex(P.maxAt(0)) + '+k\\cdot' + P.TTex + k);
    B.e('\\text{Mittellinie geschnitten: } x=' + Trig.xTex(P.zeroAt(0)) + '+k\\cdot' + P.T2Tex + k);
    B.res('Amplitude $' + T(sa) + '$, Periode $T=' + P.TTex + '$, Verschiebung ' + (cz ? 'keine' : '$' + Trig.cTex(F) + '$') + ' in $x$, Mittellinie $y=' + T(F.dq) + '$');
    return { title: 'Allgemeine Sinusfunktion: Amplitude, Periode, Verschiebung', st: B.st };
  }

  // ───────── Tangens und Beziehungen ─────────
  function tan(deg) {
    const B = mkSt(), v = Trig.vals(deg), dT = Trig.degTex(deg), rT = Trig.radTex(deg);
    B.p('**Definition:** Der Tangens ist das Verhältnis von Sinus zu Kosinus, im rechtwinkligen Dreieck also Gegenkathete durch Ankathete. Im Einheitskreis ist $\\tan\\varphi$ die **Steigung** des Strahls durch $P$: Er schneidet die senkrechte Tangente bei $x=1$ in der Höhe $\\tan\\varphi$.');
    B.e('\\tan\\varphi=\\frac{\\sin\\varphi}{\\cos\\varphi}', 'b');
    B.p('**Werte bei** $\\varphi=' + dT + '=' + rT + '$:');
    if (v.pole) {
      B.e('\\cos ' + dT + '=0\\ \\Rightarrow\\ \\tan ' + dT + '\\ \\text{nicht definiert}', 'r');
      B.p('**Polstelle:** Der Strahl verläuft senkrecht und trifft die Tangente bei $x=1$ nie. Nähert sich $\\varphi$ dem Winkel $' + dT + '$, wird $|\\tan\\varphi|$ beliebig gross: Die Gerade $x=' + rT + '$ ist eine **senkrechte Asymptote**.');
    } else {
      const par = t => (/^-/.test(t) ? '\\left(' + t + '\\right)' : t);
      B.e('\\tan ' + dT + '=\\frac{\\sin ' + dT + '}{\\cos ' + dT + '}=' + par(v.sinT) + ':' + par(v.cosT) + eqOr(v) + v.tanT, 'r');
      B.p('**Vorzeichen:** ' + (v.quad === 0 ? 'Auf der $x$-Achse ist der Sinus $0$, also $\\tan\\varphi=0$.' : v.quad === 1 || v.quad === 3 ? 'Sinus und Kosinus haben dasselbe Vorzeichen: $\\tan\\varphi>0$ (' + (v.quad === 1 ? '1.' : '3.') + ' Quadrant).' : 'Sinus und Kosinus haben verschiedene Vorzeichen: $\\tan\\varphi<0$ (' + (v.quad === 2 ? '2.' : '4.') + ' Quadrant).'));
    }
    B.p('**Definitionsbereich:** Der Tangens ist nicht definiert, wo der Kosinus $0$ ist, also bei $90^\\circ$, $270^\\circ$, … Dort hat der Graph Polstellen.');
    B.e('D=\\mathbb{R}\\setminus\\left\\{\\frac{\\pi}{2}+k\\cdot\\pi\\ \\mid\\ k\\in\\mathbb{Z}\\right\\}', 'v');
    B.e('W=\\mathbb{R}', 'v');
    B.p('**Periode:** Nach einer halben Drehung zeigt der Strahl in die Gegenrichtung; Sinus und Kosinus wechseln beide das Vorzeichen, ihr Quotient bleibt gleich. Der Tangens hat darum schon die Periode $\\pi$ (Sinus und Kosinus: $2\\pi$).');
    B.e('\\tan(\\varphi+180^\\circ)=\\frac{-\\sin\\varphi}{-\\cos\\varphi}=\\tan\\varphi', 'g');
    B.p('**Beziehungen zwischen den Funktionen:**');
    B.e('\\sin^2\\varphi+\\cos^2\\varphi=1\\qquad\\text{(Pythagoras im Einheitskreis)}', 'o');
    B.e('\\sin(-\\varphi)=-\\sin\\varphi,\\quad \\cos(-\\varphi)=\\cos\\varphi,\\quad \\tan(-\\varphi)=-\\tan\\varphi');
    B.e('\\cos\\varphi=\\sin(\\varphi+90^\\circ),\\qquad \\sin\\varphi=\\cos(90^\\circ-\\varphi)');
    B.p('**Probe mit den Werten:** $' + (v.exact ? '\\left(' + v.sinT + '\\right)^2+\\left(' + v.cosT + '\\right)^2=1' : nv(v.sin * v.sin, 4) + '+' + nv(v.cos * v.cos, 4) + '\\approx1') + '$' + (v.pole ? '' : ', $\\tan(' + dT + ')' + eqOr(v) + v.tanT + '$') + '.');
    B.res(v.pole ? 'Bei $\\varphi=' + dT + '$ hat der Tangens eine Polstelle; Periode $\\pi$' : 'Der Tangens ist die Steigung des Strahls: $\\tan ' + dT + eqOr(v) + v.tanT + '$; Periode $\\pi$, Polstellen bei $\\frac{\\pi}{2}+k\\pi$');
    return { title: 'Tangens und Beziehungen', st: B.st };
  }

  // ───────── Ausgabe ─────────
  function doc(r) { return Dif.stDoc(r); }
  function sceneLines(r) { return Dif.stLines(r); }
  Trig.st = { circ, gen, tan };
  // ── Trigonometrie im Dreieck ──
  const RD = Math.PI / 180, dg = v => Dif.fmtT(Math.round(v * 100) / 100, 6) + '^\\circ', ln = v => Dif.fmtT(Math.round(v * 100) / 100, 6);
  // Rechtwinkliges Dreieck: rechter Winkel bei C, Katheten a (gegenüber α) und b, Hypotenuse c; gv: gegebene Grössen
  Trig.rtVals = (a, b) => { const c = Math.hypot(a, b), al = Math.atan2(a, b) / RD; return { a, b, c, al, be: 90 - al, A: a * b / 2 }; };
  // alle neun Möglichkeiten: zwei Seiten (3) oder eine Seite und ein spitzer Winkel (6). RT_GIV: welche Stücke gegeben sind (für das Bild)
  Trig.RT_GIVEN = [['ab', 'Katheten a und b'], ['ac', 'Kathete a und Hypotenuse c'], ['bc', 'Kathete b und Hypotenuse c'], ['aa', 'Kathete a und Winkel α'], ['abe', 'Kathete a und Winkel β'],
    ['ba', 'Kathete b und Winkel α'], ['bbe', 'Kathete b und Winkel β'], ['ca', 'Hypotenuse c und Winkel α'], ['cbe', 'Hypotenuse c und Winkel β']];
  Trig.RT_GIV = { ab: ['a', 'b'], ac: ['a', 'c'], bc: ['b', 'c'], aa: ['a', 'al'], abe: ['a', 'be'], ba: ['b', 'al'], bbe: ['b', 'be'], ca: ['c', 'al'], cbe: ['c', 'be'] };
  Trig.rtDoc = (a, b, gv) => {
    const d = Dif.DOC(), V = Trig.rtVals(a, b);
    d.h('Rechtwinkliges Dreieck');
    d.p('Bezogen auf den Winkel $\\alpha$: $a$ ist die **Gegenkathete**, $b$ die **Ankathete**, $c$ die **Hypotenuse** (gegenüber dem rechten Winkel).');
    d.e('\\sin\\alpha=\\frac{a}{c},\\qquad \\cos\\alpha=\\frac{b}{c},\\qquad \\tan\\alpha=\\frac{a}{b}');
    if (!Trig.RT_GIV[gv]) gv = 'ab';
    // Ist c gegeben und nicht auf zwei Stellen genau, steht c mit vier Stellen da: Sonst stimmt die gezeigte Rechnung bei flachen Dreiecken nicht (c² − a²).
    const lc = Math.abs(V.c - Math.round(V.c * 100) / 100) < 0.002 ? ln(V.c) : Dif.fmtT(Math.round(V.c * 1e4) / 1e4, 6);
    const byBe = Trig.RT_GIV[gv].indexOf('be') >= 0, T = { a: 'a=' + ln(a), b: 'b=' + ln(b), c: 'c=' + lc, al: '\\alpha=' + dg(V.al), be: '\\beta=' + dg(V.be) };
    if (byBe) { d.p('Bezogen auf den Winkel $\\beta$ sind die Katheten vertauscht: $b$ ist die **Gegenkathete**, $a$ die **Ankathete**.'); d.e('\\sin\\beta=\\frac{b}{c},\\qquad \\cos\\beta=\\frac{a}{c},\\qquad \\tan\\beta=\\frac{b}{a}'); }
    const G = Trig.RT_GIV[gv].map(k => T[k]).join(',\\ ');
    d.p('**Gegeben:**'); d.e(G);
    d.p('**Rechnung:**');
    if (gv === 'ab') { d.e('c=\\sqrt{a^2+b^2}=\\sqrt{' + ln(a) + '^2+' + ln(b) + '^2}=' + ln(V.c)); d.e('\\tan\\alpha=\\frac{a}{b}=\\frac{' + ln(a) + '}{' + ln(b) + '}\\ \\Rightarrow\\ \\alpha=\\arctan\\frac{' + ln(a) + '}{' + ln(b) + '}=' + dg(V.al)); }
    else if (gv === 'ac') { d.e('b=\\sqrt{c^2-a^2}=\\sqrt{' + lc + '^2-' + ln(a) + '^2}=' + ln(b)); d.e('\\sin\\alpha=\\frac{a}{c}=\\frac{' + ln(a) + '}{' + lc + '}\\ \\Rightarrow\\ \\alpha=\\arcsin\\frac{' + ln(a) + '}{' + lc + '}=' + dg(V.al)); }
    else if (gv === 'ca') { d.e('a=c\\cdot\\sin\\alpha=' + lc + '\\cdot\\sin ' + dg(V.al) + '=' + ln(a)); d.e('b=c\\cdot\\cos\\alpha=' + lc + '\\cdot\\cos ' + dg(V.al) + '=' + ln(b)); }
    else if (gv === 'aa') { d.e('c=\\frac{a}{\\sin\\alpha}=\\frac{' + ln(a) + '}{\\sin ' + dg(V.al) + '}=' + ln(V.c)); d.e('b=\\frac{a}{\\tan\\alpha}=\\frac{' + ln(a) + '}{\\tan ' + dg(V.al) + '}=' + ln(b)); }
    else if (gv === 'bc') { d.e('a=\\sqrt{c^2-b^2}=\\sqrt{' + lc + '^2-' + ln(b) + '^2}=' + ln(a)); d.e('\\cos\\alpha=\\frac{b}{c}=\\frac{' + ln(b) + '}{' + lc + '}\\ \\Rightarrow\\ \\alpha=\\arccos\\frac{' + ln(b) + '}{' + lc + '}=' + dg(V.al)); }
    else if (gv === 'abe') { d.e('b=a\\cdot\\tan\\beta=' + ln(a) + '\\cdot\\tan ' + dg(V.be) + '=' + ln(b)); d.e('c=\\frac{a}{\\cos\\beta}=\\frac{' + ln(a) + '}{\\cos ' + dg(V.be) + '}=' + ln(V.c)); }
    else if (gv === 'bbe') { d.e('a=\\frac{b}{\\tan\\beta}=\\frac{' + ln(b) + '}{\\tan ' + dg(V.be) + '}=' + ln(a)); d.e('c=\\frac{b}{\\sin\\beta}=\\frac{' + ln(b) + '}{\\sin ' + dg(V.be) + '}=' + ln(V.c)); }
    else if (gv === 'cbe') { d.e('a=c\\cdot\\cos\\beta=' + lc + '\\cdot\\cos ' + dg(V.be) + '=' + ln(a)); d.e('b=c\\cdot\\sin\\beta=' + lc + '\\cdot\\sin ' + dg(V.be) + '=' + ln(b)); }
    else { d.e('a=b\\cdot\\tan\\alpha=' + ln(b) + '\\cdot\\tan ' + dg(V.al) + '=' + ln(a)); d.e('c=\\frac{b}{\\cos\\alpha}=\\frac{' + ln(b) + '}{\\cos ' + dg(V.al) + '}=' + ln(V.c)); }
    d.e(byBe ? '\\alpha=90^\\circ-\\beta=' + dg(V.al) : '\\beta=90^\\circ-\\alpha=' + dg(V.be));
    d.e('\\text{Fläche: }A=\\frac{a\\cdot b}{2}=' + ln(V.A));
    d.res('$a=' + ln(a) + '$, $b=' + ln(b) + '$, $c=' + ln(V.c) + '$, $\\alpha=' + dg(V.al) + '$, $\\beta=' + dg(V.be) + '$');
    return d;
  };
  // Allgemeines Dreieck aus den Ecken; Fall: sss, sws (b, c, α), wsw (c, α, β), ssw (a, b, α)
  Trig.triVals = (A, B, C) => {
    const L = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]), a = L(B, C), b = L(C, A), c = L(A, B);
    const ang = (x, y, z) => Math.acos(Math.max(-1, Math.min(1, (y * y + z * z - x * x) / (2 * y * z)))) / RD;
    const al = ang(a, b, c), be = ang(b, a, c), ga = 180 - al - be;
    return { a, b, c, al, be, ga, F: 0.5 * b * c * Math.sin(al * RD) };
  };
  // Gegeben im allgemeinen Dreieck (tr111): alle 19 Möglichkeiten, die ein Dreieck festlegen, nach Fällen geordnet.
  // Kürzel: Fall (sss, sws, wsw, sww, ssw) und die gegebenen Stücke; die Kürzel sss, sws, wsw, ssw von früher bleiben gültig.
  // Rollen: sws: zwei Seiten und der Zwischenwinkel; wsw: Seite und die beiden anliegenden Winkel; sww: Seite, ihr Gegenwinkel und ein anliegender Winkel;
  //         ssw: zwei Seiten und der Gegenwinkel einer der beiden Seiten.
  const TN = { a: 'a', b: 'b', c: 'c', al: '\\alpha', be: '\\beta', ga: '\\gamma' }, OPP = { a: 'al', b: 'be', c: 'ga', al: 'a', be: 'b', ga: 'c' }, UN = { a: 'a', b: 'b', c: 'c', al: 'α', be: 'β', ga: 'γ' };
  const ABK = { sss: 'SSS', sws: 'SWS', wsw: 'WSW', sww: 'SWW', ssw: 'SSW' };
  Trig.TRI_DESC = { sss: 'SSS: drei Seiten', sws: 'SWS: zwei Seiten und Zwischenwinkel', wsw: 'WSW: eine Seite und die beiden anliegenden Winkel', sww: 'SWW: eine Seite, ihr Gegenwinkel und ein weiterer Winkel', ssw: 'SSW: zwei Seiten und ein Gegenwinkel' };
  const TL = [['sss', 'sss', ['a', 'b', 'c']],
    ['sws', 'sws', ['b', 'c', 'al']], ['sws_b', 'sws', ['a', 'c', 'be']], ['sws_c', 'sws', ['a', 'b', 'ga']],
    ['wsw', 'wsw', ['c', 'al', 'be']], ['wsw_a', 'wsw', ['a', 'be', 'ga']], ['wsw_b', 'wsw', ['b', 'al', 'ga']],
    ['sww_a_be', 'sww', ['a', 'al', 'be']], ['sww_a_ga', 'sww', ['a', 'al', 'ga']], ['sww_b_al', 'sww', ['b', 'al', 'be']], ['sww_b_ga', 'sww', ['b', 'be', 'ga']], ['sww_c_al', 'sww', ['c', 'al', 'ga']], ['sww_c_be', 'sww', ['c', 'be', 'ga']],
    ['ssw', 'ssw', ['a', 'b', 'al']], ['ssw_ab_be', 'ssw', ['a', 'b', 'be']], ['ssw_ac_al', 'ssw', ['a', 'c', 'al']], ['ssw_ac_ga', 'ssw', ['a', 'c', 'ga']], ['ssw_bc_be', 'ssw', ['b', 'c', 'be']], ['ssw_bc_ga', 'ssw', ['b', 'c', 'ga']]];
  Trig.TRI_CASE = {}; TL.forEach(([k, t, g]) => { Trig.TRI_CASE[k] = { t, g }; });
  Trig.TRI_CASES = TL.map(([k, t, g]) => [k, ABK[t] + ': ' + g.slice(0, 2).map(x => UN[x]).join(', ') + ' und ' + UN[g[2]]]);
  Trig.TRI_GIVEN = {}; TL.forEach(([k, , g]) => { Trig.TRI_GIVEN[k] = g; });
  const isS = k => k.length === 1;
  // Rollen eines Falls: x, y, z Seiten, X, Y, Z die Gegenwinkel (x gegenüber X usw.)
  Trig.triRoles = cs => {
    const Q = Trig.TRI_CASE[cs] || Trig.TRI_CASE.sss, g = Q.g, S = g.filter(isS), W = g.filter(k => !isS(k)); let x, y, z;
    if (Q.t === 'sss') [x, y, z] = ['a', 'b', 'c'];
    else if (Q.t === 'sws') { [x, y] = S; z = OPP[W[0]]; }
    else if (Q.t === 'wsw') { z = S[0]; [x, y] = W.map(w => OPP[w]); }
    else if (Q.t === 'sww') { x = S[0]; y = OPP[W.find(w => w !== OPP[x])]; z = ['a', 'b', 'c'].find(k => k !== x && k !== y); }
    else { x = OPP[W[0]]; y = S.find(k => k !== x); z = ['a', 'b', 'c'].find(k => k !== x && k !== y); }
    return { t: Q.t, g, x, y, z, X: OPP[x], Y: OPP[y], Z: OPP[z] };
  };
  // SSW mehrdeutig (zwei Dreiecke): die kürzere gegebene Seite liegt dem gegebenen Winkel gegenüber; Rückgabe [x, y] oder null
  Trig.triAmb = (cs, V) => { const R = Trig.triRoles(cs); if (R.t !== 'ssw') return null; const sb = V[R.y] * Math.sin(V[R.X] * RD) / V[R.x]; return V[R.x] < V[R.y] - 1e-9 && sb < 1 ? [R.x, R.y] : null; };
  Trig.triDoc = (A, B, C, cs) => {
    const d = Dif.DOC(), V = Trig.triVals(A, B, C), a = V.a, b = V.b, c = V.c;
    if (!Trig.TRI_CASE[cs]) cs = 'sss';
    const R = Trig.triRoles(cs), { x, y, z, X, Y, Z } = R, n = k => TN[k], val = k => (isS(k) ? ln(V[k]) : dg(V[k])), srt = (p, q) => [p, q].sort();
    d.h('Allgemeines Dreieck');
    // Winkel gegenüber der Seite s aus dem Kosinussatz, mit Zahlen; der Kosinus mit vier Stellen, damit arccos den gezeigten Winkel ergibt
    const f4 = v => Dif.fmtT(Math.round(v * 1e4) / 1e4, 6);
    const cosW = (s, p, q) => { const W = OPP[s], cv = (V[p] * V[p] + V[q] * V[q] - V[s] * V[s]) / (2 * V[p] * V[q]);
      d.e('\\cos' + n(W) + '=\\frac{' + n(p) + '^2+' + n(q) + '^2-' + n(s) + '^2}{2' + n(p) + n(q) + '}=\\frac{' + ln(V[p]) + '^2+' + ln(V[q]) + '^2-' + ln(V[s]) + '^2}{2\\cdot ' + ln(V[p]) + '\\cdot ' + ln(V[q]) + '}=' + f4(cv) + '\\ \\Rightarrow\\ ' + n(W) + '=\\arccos(' + f4(cv) + ')=' + dg(V[W])); };
    d.p('**Sinussatz:** $\\frac{a}{\\sin\\alpha}=\\frac{b}{\\sin\\beta}=\\frac{c}{\\sin\\gamma}$. **Kosinussatz:** $a^2=b^2+c^2-2bc\\cos\\alpha$ (entsprechend für $b$ und $c$).');
    d.p('**Gegeben** (' + Trig.TRI_DESC[R.t] + '):'); d.e(R.g.map(k => n(k) + '=' + val(k)).join(',\\ '));
    d.p('**Rechnung:**');
    if (R.t === 'sss') {
      d.p('Mit dem Kosinussatz nach den Winkeln aufgelöst:');
      cosW('a', 'b', 'c'); cosW('b', 'a', 'c');
      d.e('\\gamma=180^\\circ-\\alpha-\\beta=' + dg(V.ga));
    } else if (R.t === 'sws') {
      d.p('Kosinussatz für die dritte Seite:');
      d.e(n(z) + '=\\sqrt{' + n(x) + '^2+' + n(y) + '^2-2' + n(x) + n(y) + '\\cos' + n(Z) + '}=\\sqrt{' + ln(V[x]) + '^2+' + ln(V[y]) + '^2-2\\cdot ' + ln(V[x]) + '\\cdot ' + ln(V[y]) + '\\cdot\\cos ' + dg(V[Z]) + '}=' + ln(V[z]));
      d.p('Dann ein weiterer Winkel mit dem Kosinussatz (eindeutig, auch bei stumpfen Winkeln):');
      const [p, q] = srt(y, z);
      cosW(x, p, q);
      d.e(n(Y) + '=180^\\circ-' + n(Z) + '-' + n(X) + '=' + dg(V[Y]));
    } else if (R.t === 'wsw' || R.t === 'sww') {
      const s0 = R.t === 'wsw' ? z : x, S0 = OPP[s0], third = R.t === 'wsw' ? Z : Z, gW = R.g.filter(k => !isS(k)), rest = ['a', 'b', 'c'].filter(k => k !== s0);
      d.e(n(third) + '=180^\\circ-' + n(gW[0]) + '-' + n(gW[1]) + '=' + dg(V[third]));
      d.p('Sinussatz für die beiden anderen Seiten:');
      rest.forEach(k => d.e(n(k) + '=\\frac{' + n(s0) + '\\cdot\\sin' + n(OPP[k]) + '}{\\sin' + n(S0) + '}=\\frac{' + ln(V[s0]) + '\\cdot\\sin ' + dg(V[OPP[k]]) + '}{\\sin ' + dg(V[S0]) + '}=' + ln(V[k])));
    } else {
      const sb = V[y] * Math.sin(V[X] * RD) / V[x], s4 = Dif.fmtT(Math.round(sb * 1e4) / 1e4, 6);   // vier Stellen: mit zwei Stellen ergäbe arcsin sichtbar einen anderen Winkel
      d.p('Sinussatz für den Winkel $' + n(Y) + '$ (gegenüber von $' + n(y) + '$):');
      d.e('\\sin' + n(Y) + '=\\frac{' + n(y) + '\\cdot\\sin' + n(X) + '}{' + n(x) + '}=\\frac{' + ln(V[y]) + '\\cdot\\sin ' + dg(V[X]) + '}{' + ln(V[x]) + '}=' + s4);
      if (sb > 1 + 1e-9) { d.note('$\\sin' + n(Y) + '>1$: Es gibt kein solches Dreieck.'); return d; }
      const b1 = Math.asin(Math.min(1, sb)) / RD, b2 = 180 - b1, two = V[x] < V[y] - 1e-9 && V[X] + b2 < 180 - 1e-6;
      d.e(n(Y) + '_1=\\arcsin(' + s4 + ')=' + dg(b1) + (two ? ',\\qquad ' + n(Y) + '_2=180^\\circ-' + n(Y) + '_1=' + dg(b2) : ''));
      if (two) d.note('Weil $' + n(x) + '<' + n(y) + '$ ist, gibt es **zwei** Dreiecke (mehrdeutiger Fall). Im Bild ist das Dreieck mit $' + n(Y) + '=' + dg(V[Y]) + '$ gezeichnet; ziehe die Ecke $' + y.toUpperCase() + '$, um das andere zu sehen.');
      else d.p('Weil $' + n(x) + '\\ge ' + n(y) + '$ ist, ist das Dreieck eindeutig.');
      d.e(n(Z) + '=180^\\circ-' + n(X) + '-' + n(Y) + '=' + dg(V[Z]) + ',\\qquad ' + n(z) + '=\\frac{' + n(x) + '\\cdot\\sin' + n(Z) + '}{\\sin' + n(X) + '}=' + ln(V[z]));
    }
    d.e('\\text{Fläche: }A=\\frac12\\,b\\,c\\,\\sin\\alpha=' + ln(V.F));
    d.res('$a=' + ln(a) + '$, $b=' + ln(b) + '$, $c=' + ln(c) + '$, $\\alpha=' + dg(V.al) + '$, $\\beta=' + dg(V.be) + '$, $\\gamma=' + dg(V.ga) + '$');
    return d;
  };
  // ───────── Sinus (Kosinus) Schritt für Schritt entdecken (tr62) ─────────
  // Winkelschritt → Winkel 0° … 360°. Schritt k = 0 … n−1: Winkel A[k] ist aufgedeckt (alle früheren hinterlassen einen Punkt),
  // Schritt n: die Kurve durch alle Punkte. Farben: Sinus rot (r), Kosinus blau (b) wie in den übrigen Ansichten.
  const range = st => { const o = []; for (let a = 0; a <= 360; a += st) o.push(a); return o; };
  Trig.DISC_SETS = [['90', '90°'], ['30', '30°'], ['sp', 'besondere Winkel (30° und 45°)'], ['15', '15°']];
  Trig.discAngles = set => (set === '90' ? range(90) : set === '15' ? range(15) : set === 'sp' ? [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360] : range(30));
  Trig.discSetup = (set, k) => { const A = Trig.discAngles(set), kMax = A.length, kk = Math.max(0, Math.min(kMax, Math.round(Number(k)) || 0)); return { A, kMax, k: kk, curve: kk >= kMax, cur: kk < kMax ? A[kk] : null }; };
  const HUE = { sin: '#d9486b', cos: '#378add' };
  // Wert mit Gleichheitszeichen: exakt «=» oder gerundet «≈»
  const vq = (fn, a) => { const v = Trig.vals(a); return (v.exact ? '=' : '\\approx') + (fn === 'cos' ? v.cosT : v.sinT); };
  // Begründung und Formelzeile zum Winkel a: aus dem Dreieck im 1. Quadranten durch Spiegeln
  function discStep(fn, a) {
    const dT = Trig.degTex(a), f = '\\' + fn + ' ', sinF = fn === 'sin';
    if (a === 0) return sinF ? ['$P$ liegt auf der $x$-Achse: Die Höhe ist $0$.', f + dT + '=0'] : ['$P$ liegt ganz rechts auf der $x$-Achse: Der waagrechte Abstand $1$ ist der grösste Wert.', f + dT + '=1'];
    if (a === 360) return ['Eine ganze Umdrehung: $P$ ist wieder am Anfang. Ab jetzt wiederholt sich alles.', f + dT + '=' + f + '0^\\circ=' + (sinF ? '0' : '1')];
    if (a === 90) return sinF ? ['$P$ liegt ganz oben: Die Höhe $1$ ist der grösste Wert.', f + dT + '=1'] : ['$P$ liegt auf der $y$-Achse: Der waagrechte Abstand ist $0$.', f + dT + '=0'];
    if (a === 180) return sinF ? ['$P$ liegt wieder auf der $x$-Achse: Die Höhe ist $0$.', f + dT + '=0'] : ['$P$ liegt ganz links: $-1$ ist der kleinste Wert.', f + dT + '=-1'];
    if (a === 270) return sinF ? ['$P$ liegt ganz unten: $-1$ ist der kleinste Wert.', f + dT + '=-1'] : ['$P$ liegt wieder auf der $y$-Achse: Der waagrechte Abstand ist $0$.', f + dT + '=0'];
    if (a < 90) return [sinF ? 'Im rechtwinkligen Dreieck mit Hypotenuse $1$ ist die Gegenkathete die Höhe von $P$.' : 'Im rechtwinkligen Dreieck mit Hypotenuse $1$ ist die Ankathete der waagrechte Abstand von $P$.', f + dT + vq(fn, a)];
    // Spiegeln: 2. Quadrant an der y-Achse, 3. am Ursprung, 4. an der x-Achse
    const q = a < 180 ? 2 : a < 270 ? 3 : 4, r = q === 2 ? 180 - a : q === 3 ? a - 180 : 360 - a, rT = Trig.degTex(r);
    const neg = sinF ? q !== 2 : q !== 4, same = f + dT + '=' + (neg ? '-' : '') + f + rT + vq(fn, a);
    const txt = {
      2: sinF ? 'Das Dreieck ist das Spiegelbild des Dreiecks bei $' + rT + '$ an der $y$-Achse: gleiche Höhe.' : 'Das Dreieck ist das Spiegelbild des Dreiecks bei $' + rT + '$ an der $y$-Achse: gleich weit links wie dort rechts.',
      3: sinF ? 'Das Dreieck ist das Spiegelbild des Dreiecks bei $' + rT + '$ am Ursprung: gleich weit unten wie dort oben.' : 'Das Dreieck ist das Spiegelbild des Dreiecks bei $' + rT + '$ am Ursprung: gleich weit links wie dort rechts.',
      4: sinF ? 'Das Dreieck ist das Spiegelbild des Dreiecks bei $' + rT + '$ an der $x$-Achse: gleich weit unten wie dort oben.' : 'Das Dreieck ist das Spiegelbild des Dreiecks bei $' + rT + '$ an der $x$-Achse: gleicher waagrechter Abstand.' }[q];
    return [txt, same];
  }
  Trig.discDoc = (set, fn, k, unit) => {
    fn = fn === 'cos' ? 'cos' : 'sin';
    const U = Trig.discSetup(set, k), d = Dif.DOC(), sinF = fn === 'sin', f = '\\' + fn, rad = unit === 'rad';
    d.h(sinF ? 'Sinuskurve Schritt für Schritt' : 'Kosinuskurve Schritt für Schritt');
    d.p(sinF ? 'Der Punkt $P$ auf dem Einheitskreis hat die Höhe $\\sin\\varphi$. Das rechtwinklige Dreieck unter $P$ wird in den Graphen geschoben, über den Winkel $\\varphi$ auf der $x$-Achse. Seine Spitze hinterlässt dort einen Punkt.'
      : 'Der Punkt $P$ auf dem Einheitskreis hat den waagrechten Abstand $\\cos\\varphi$. Das rechtwinklige Dreieck wird um $90^\\circ$ gedreht in den Graphen gelegt, über den Winkel $\\varphi$: Der waagrechte Abstand steht dort senkrecht und hinterlässt einen Punkt.');
    const shown = U.A.slice(0, U.curve ? U.kMax : U.k + 1);
    if (shown.length > 1) {
      d.p('Bisher aufgedeckt:');
      d.b.push({ k: 'tab', head: ['$\\varphi$'].concat(rad ? ['Bogen'] : [], ['$' + f + '\\varphi$']), rows: shown.map(a => ['$' + Trig.degTex(a) + '$'].concat(rad ? ['$' + Trig.radTex(a) + '$'] : [], ['$' + (Trig.vals(a).exact ? '' : '\\approx ') + (sinF ? Trig.vals(a).sinT : Trig.vals(a).cosT) + '$'])), hl: U.curve ? -1 : shown.length - 1 });
    }
    const g = Dif.DOC(); let ask = '';
    if (!U.curve) {
      const [t, e] = discStep(fn, U.cur), nx = U.A[U.k + 1];
      g.p('**Winkel** $\\varphi=' + Trig.degTex(U.cur) + '$' + (rad ? ' $=' + Trig.radTex(U.cur) + '$' : '')); g.p(t); g.e(e);   // Winkel und Begründung getrennt: weniger Übersetzungsschlüssel
      ask = nx === undefined ? '' : U.k + 1 < U.kMax ? (sinF ? 'Überlege zuerst: Wie hoch liegt $P$ beim Winkel $' + Trig.degTex(nx) + '$? Decke es dann auf.' : 'Überlege zuerst: Wie weit rechts oder links liegt $P$ beim Winkel $' + Trig.degTex(nx) + '$? Decke es dann auf.') : '';
      if (U.k === U.kMax - 1) ask = 'Überlege zuerst: Welche Kurve geht durch alle Punkte? Decke sie dann auf.';
    } else {
      g.p(sinF ? 'Alle Punkte liegen auf einer glatten Kurve, der **Sinuskurve** $y=\\sin x$. Sie steigt von $0$ auf $1$ (bei $90^\\circ$), fällt auf $-1$ (bei $270^\\circ$) und kehrt bei $360^\\circ$ zu $0$ zurück.'
        : 'Alle Punkte liegen auf einer glatten Kurve, der **Kosinuskurve** $y=\\cos x$. Sie beginnt bei $1$, fällt auf $-1$ (bei $180^\\circ$) und steigt bei $360^\\circ$ wieder auf $1$.');
      g.p('Nach einer ganzen Umdrehung wiederholt sich alles: Die **Periode** ist $360^\\circ$ bzw. $2\\pi$.');
      g.e(f + '(\\varphi+360^\\circ)=' + f + '\\varphi');
      if (set === '90') g.p('Mit einem kleineren Winkelschritt (30° oder 15°) entstehen mehr Punkte, und die Form der Kurve wird genauer sichtbar.');
    }
    d.b.push({ k: 'sub', b: g.b, hue: HUE[fn], cur: true });
    if (ask) d.note(ask);
    return d;
  };
  Trig.DISC_HUE = HUE;
  Trig.doc = doc; Trig.sceneLines = sceneLines;
  Trig.circDoc = d => doc(circ(d)); Trig.genDoc = F => doc(gen(F)); Trig.tanDoc = d => doc(tan(d));
})();
