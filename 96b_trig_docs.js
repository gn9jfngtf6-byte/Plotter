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
  Trig.RT_GIVEN = [['ab', 'Katheten a und b'], ['ac', 'Kathete a und Hypotenuse c'], ['ca', 'Hypotenuse c und Winkel α'], ['aa', 'Kathete a und Winkel α'], ['ba', 'Kathete b und Winkel α']];
  Trig.rtDoc = (a, b, gv) => {
    const d = Dif.DOC(), V = Trig.rtVals(a, b);
    d.h('Rechtwinkliges Dreieck');
    d.p('Bezogen auf den Winkel $\\alpha$: $a$ ist die **Gegenkathete**, $b$ die **Ankathete**, $c$ die **Hypotenuse** (gegenüber dem rechten Winkel).');
    d.e('\\sin\\alpha=\\frac{a}{c},\\qquad \\cos\\alpha=\\frac{b}{c},\\qquad \\tan\\alpha=\\frac{a}{b}');
    const G = { ab: 'a=' + ln(a) + ',\\ b=' + ln(b), ac: 'a=' + ln(a) + ',\\ c=' + ln(V.c), ca: 'c=' + ln(V.c) + ',\\ \\alpha=' + dg(V.al), aa: 'a=' + ln(a) + ',\\ \\alpha=' + dg(V.al), ba: 'b=' + ln(b) + ',\\ \\alpha=' + dg(V.al) }[gv];
    d.p('**Gegeben:**'); d.e(G);
    d.p('**Rechnung:**');
    if (gv === 'ab') { d.e('c=\\sqrt{a^2+b^2}=\\sqrt{' + ln(a) + '^2+' + ln(b) + '^2}=' + ln(V.c)); d.e('\\tan\\alpha=\\frac{a}{b}=\\frac{' + ln(a) + '}{' + ln(b) + '}\\ \\Rightarrow\\ \\alpha=\\arctan\\frac{' + ln(a) + '}{' + ln(b) + '}=' + dg(V.al)); }
    else if (gv === 'ac') { d.e('b=\\sqrt{c^2-a^2}=\\sqrt{' + ln(V.c) + '^2-' + ln(a) + '^2}=' + ln(b)); d.e('\\sin\\alpha=\\frac{a}{c}=\\frac{' + ln(a) + '}{' + ln(V.c) + '}\\ \\Rightarrow\\ \\alpha=\\arcsin\\frac{' + ln(a) + '}{' + ln(V.c) + '}=' + dg(V.al)); }
    else if (gv === 'ca') { d.e('a=c\\cdot\\sin\\alpha=' + ln(V.c) + '\\cdot\\sin ' + dg(V.al) + '=' + ln(a)); d.e('b=c\\cdot\\cos\\alpha=' + ln(V.c) + '\\cdot\\cos ' + dg(V.al) + '=' + ln(b)); }
    else if (gv === 'aa') { d.e('c=\\frac{a}{\\sin\\alpha}=\\frac{' + ln(a) + '}{\\sin ' + dg(V.al) + '}=' + ln(V.c)); d.e('b=\\frac{a}{\\tan\\alpha}=\\frac{' + ln(a) + '}{\\tan ' + dg(V.al) + '}=' + ln(b)); }
    else { d.e('a=b\\cdot\\tan\\alpha=' + ln(b) + '\\cdot\\tan ' + dg(V.al) + '=' + ln(a)); d.e('c=\\frac{b}{\\cos\\alpha}=\\frac{' + ln(b) + '}{\\cos ' + dg(V.al) + '}=' + ln(V.c)); }
    d.e('\\beta=90^\\circ-\\alpha=' + dg(V.be));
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
  Trig.TRI_CASES = [['sss', 'SSS: drei Seiten'], ['sws', 'SWS: zwei Seiten und Zwischenwinkel'], ['wsw', 'WSW: eine Seite und zwei Winkel'], ['ssw', 'SSW: zwei Seiten und ein Gegenwinkel']];
  Trig.TRI_GIVEN = { sss: ['a', 'b', 'c'], sws: ['b', 'c', 'al'], wsw: ['c', 'al', 'be'], ssw: ['a', 'b', 'al'] };
  Trig.triDoc = (A, B, C, cs) => {
    const d = Dif.DOC(), V = Trig.triVals(A, B, C), a = V.a, b = V.b, c = V.c;
    d.h('Allgemeines Dreieck');
    d.p('**Sinussatz:** $\\frac{a}{\\sin\\alpha}=\\frac{b}{\\sin\\beta}=\\frac{c}{\\sin\\gamma}$. **Kosinussatz:** $a^2=b^2+c^2-2bc\\cos\\alpha$ (entsprechend für $b$ und $c$).');
    const G = { sss: 'a=' + ln(a) + ',\\ b=' + ln(b) + ',\\ c=' + ln(c), sws: 'b=' + ln(b) + ',\\ c=' + ln(c) + ',\\ \\alpha=' + dg(V.al), wsw: 'c=' + ln(c) + ',\\ \\alpha=' + dg(V.al) + ',\\ \\beta=' + dg(V.be), ssw: 'a=' + ln(a) + ',\\ b=' + ln(b) + ',\\ \\alpha=' + dg(V.al) }[cs];
    d.p('**Gegeben** (' + Trig.TRI_CASES.find(t => t[0] === cs)[1] + '):'); d.e(G);
    d.p('**Rechnung:**');
    if (cs === 'sss') {
      d.p('Mit dem Kosinussatz nach den Winkeln aufgelöst:');
      d.e('\\cos\\alpha=\\frac{b^2+c^2-a^2}{2bc}=\\frac{' + ln(b) + '^2+' + ln(c) + '^2-' + ln(a) + '^2}{2\\cdot ' + ln(b) + '\\cdot ' + ln(c) + '}'); d.e('\\alpha=' + dg(V.al));
      d.e('\\cos\\beta=\\frac{a^2+c^2-b^2}{2ac}\\ \\Rightarrow\\ \\beta=' + dg(V.be));
      d.e('\\gamma=180^\\circ-\\alpha-\\beta=' + dg(V.ga));
    } else if (cs === 'sws') {
      d.p('Kosinussatz für die dritte Seite:');
      d.e('a=\\sqrt{b^2+c^2-2bc\\cos\\alpha}=\\sqrt{' + ln(b) + '^2+' + ln(c) + '^2-2\\cdot ' + ln(b) + '\\cdot ' + ln(c) + '\\cdot\\cos ' + dg(V.al) + '}=' + ln(a));
      d.p('Dann ein weiterer Winkel mit dem Kosinussatz (eindeutig, auch bei stumpfen Winkeln):');
      d.e('\\cos\\beta=\\frac{a^2+c^2-b^2}{2ac}\\ \\Rightarrow\\ \\beta=' + dg(V.be));
      d.e('\\gamma=180^\\circ-\\alpha-\\beta=' + dg(V.ga));
    } else if (cs === 'wsw') {
      d.e('\\gamma=180^\\circ-\\alpha-\\beta=' + dg(V.ga));
      d.p('Sinussatz für die beiden anderen Seiten:');
      d.e('a=\\frac{c\\cdot\\sin\\alpha}{\\sin\\gamma}=\\frac{' + ln(c) + '\\cdot\\sin ' + dg(V.al) + '}{\\sin ' + dg(V.ga) + '}=' + ln(a));
      d.e('b=\\frac{c\\cdot\\sin\\beta}{\\sin\\gamma}=' + ln(b));
    } else {
      const sb = b * Math.sin(V.al * RD) / a;
      d.p('Sinussatz für den Winkel $\\beta$ (gegenüber von $b$):');
      d.e('\\sin\\beta=\\frac{b\\cdot\\sin\\alpha}{a}=\\frac{' + ln(b) + '\\cdot\\sin ' + dg(V.al) + '}{' + ln(a) + '}=' + ln(Math.round(sb * 1e4) / 1e4));
      if (sb > 1 + 1e-9) { d.note('$\\sin\\beta>1$: Es gibt kein solches Dreieck.'); return d; }
      const b1 = Math.asin(Math.min(1, sb)) / RD, b2 = 180 - b1, two = a < b - 1e-9 && V.al + b2 < 180 - 1e-6;
      d.e('\\beta_1=\\arcsin(' + ln(Math.round(sb * 1e4) / 1e4) + ')=' + dg(b1) + (two ? ',\\qquad \\beta_2=180^\\circ-\\beta_1=' + dg(b2) : ''));
      if (two) d.note('Weil $a<b$ ist, gibt es **zwei** Dreiecke (mehrdeutiger Fall). Im Bild ist das Dreieck mit $\\beta=' + dg(V.be) + '$ gezeichnet; ziehe B, um das andere zu sehen.');
      else d.p('Weil $a\\ge b$ ist, ist das Dreieck eindeutig.');
      d.e('\\gamma=180^\\circ-\\alpha-\\beta=' + dg(V.ga) + ',\\qquad c=\\frac{a\\cdot\\sin\\gamma}{\\sin\\alpha}=' + ln(c));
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
