// ═══════════════════════════════════════════════════════════════════
// GEOMETRIE: Musterlösung zur geladenen Vorlage
// ═══════════════════════════════════════════════════════════════════
// Zu jeder Vorlage (GEO_PRESETS in 26_geo.js) gibt es eine Karte mit drei Teilen: Konstruktion (mit welchen Werkzeugen),
// Begründung (der Satz dahinter) und Rechnung mit den aktuellen Koordinaten. Die Rechnung liest die Punkte der Vorlage
// über ihre Rollen (geoTplGet().r) und rechnet mit, wenn man einen Punkt zieht.
// Anzeige der Karte: 27_geo_ui.js (geoCardSync). Texte ändern: K (Konstruktion) und B (Begründung) unten.
// Zahlen stehen immer in $…$, damit die Übersetzungsschlüssel unabhängig von den Werten bleiben.

const GeoTpl = (function () {
  const N = (v, d) => geoNum(v, d === undefined ? 2 : d).replace(/−/g, '-');
  const exact = (v, d) => Math.abs(v - +(+v).toFixed(d === undefined ? 2 : d)) < 1e-9;
  const E = (v, d) => (exact(v, d) ? '=' : '\\approx ') + N(v, d);          // «=5» oder «≈5.66»
  const PR = v => (N(v)[0] === '-' ? '(' + N(v) + ')' : N(v));               // negative Zahl in Klammern
  const PT = (nm, p) => nm + '({' + N(p.x) + '}\\,|\\,{' + N(p.y) + '})';      // Klammern {…}: sonst setzt TeX das Minus nach dem Strich mit Abstand
  const COL = (x, y) => '\\begin{pmatrix}' + N(x) + '\\\\' + N(y) + '\\end{pmatrix}';
  const DEG = v => N(v) + '^\\circ';
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
  const dot = (a, b) => a.x * b.x + a.y * b.y;
  const len = a => Math.hypot(a.x, a.y);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const acosd = c => Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
  const VEC = nm => '\\overrightarrow{' + nm + '}';
  // Länge einer Strecke aus den Koordinaten: «a=|BC|=√((−4)²+8²)≈8.94»
  const LEN = (nm, P, Q) => { const v = sub(Q, P); return nm + '=\\sqrt{' + PR(v.x) + '^2+' + PR(v.y) + '^2}' + E(len(v)); };
  // Geradengleichung a·x + b·y = c ohne Nullglieder; null, wenn a = b = 0
  const LINEQ = (a, b, c) => {
    const t = (k, s, first) => { if (Math.abs(k) < 1e-9) return ''; const m = Math.abs(Math.abs(k) - 1) < 1e-9 ? '' : N(Math.abs(k)); return (k < 0 ? '-' : first ? '' : '+') + m + s; };
    const l = t(a, 'x', true), r = t(b, 'y', !l);
    return l || r ? l + r + '=' + N(c) : null;
  };
  const solve2 = (a1, b1, c1, a2, b2, c2) => { const D = a1 * b2 - a2 * b1; return Math.abs(D) < 1e-9 * Math.max(1, Math.abs(a1 * b2) + Math.abs(a2 * b1)) ? null : { x: (c1 * b2 - c2 * b1) / D, y: (a1 * c2 - a2 * c1) / D }; };
  const area2 = (A, B, C) => (B.x - A.x) * (C.y - A.y) - (C.x - A.x) * (B.y - A.y);    // doppelter orientierter Flächeninhalt

  // ── gemeinsame Sätze ──
  const T = {
    hk: 'Konstruktion', hb: 'Begründung', hr: 'Rechnung mit den aktuellen Koordinaten',
    len: 'Seitenlängen aus den Koordinaten (Satz des Pythagoras):',
    area: 'Flächeninhalt aus den Koordinaten:',
    solve: 'Beide Gleichungen zusammen lösen:',
    probe: 'Probe:',
    comp: 'Komponenten eines Vektors: Spitze minus Anfangspunkt.',
    rest: 'Ebenso für die anderen Ecken:',
    none: 'In dieser Lage ist die Figur nicht definiert. Ziehe einen Punkt, bis sie wieder erscheint.'
  };
  // ── Konstruktion: mit welchen Werkzeugen die Figur entsteht ──
  const K = {
    tri: 'Werkzeug **Vieleck**: die Ecken $A$, $B$, $C$ anklicken und zum Schliessen nochmals $A$. Werkzeug **Winkel** (Gruppe «Messen»): je drei Punkte anklicken, der Scheitel ist der mittlere.',
    circum: 'Werkzeug **Mittelsenkrechte** (Gruppe «Konstruieren»): für zwei Seiten je die beiden Endpunkte anklicken. Der **Schnittpunkt** der beiden Geraden ist der Umkreismittelpunkt $U$. Werkzeug **Kreis**: zuerst $U$, dann eine Ecke.',
    alt: 'Werkzeug **Lot** (Gruppe «Konstruieren»): eine Ecke und die gegenüberliegende Seite anklicken, für alle drei Ecken. Der **Schnittpunkt** zweier Höhen ist der Höhenschnittpunkt $H$.',
    median: 'Werkzeug **Mittelpunkt** (Gruppe «Konstruieren»): die Endpunkte einer Seite anklicken. Mit **Strecke** den Mittelpunkt mit der gegenüberliegenden Ecke verbinden. Die drei Seitenhalbierenden schneiden sich im Schwerpunkt $S$.',
    incirc: 'Werkzeug **Winkelhalbierende** (Gruppe «Konstruieren»): drei Punkte anklicken, der Scheitel ist der mittlere. Zwei Winkelhalbierende schneiden sich im Inkreismittelpunkt $I$. Das **Lot** von $I$ auf eine Seite trifft sie im Berührpunkt; der Kreis um $I$ durch diesen Punkt ist der Inkreis.',
    euler: 'In der Gruppe «Dreieck» gibt es je ein Werkzeug für **Umkreismittelpunkt** $U$, **Schwerpunkt** $S$ und **Höhenschnittpunkt** $H$: jeweils die drei Ecken anklicken. Werkzeug **Gerade**: $U$ und $H$ anklicken.',
    thales: 'Werkzeug **Kreis (Durchmesser)**: $A$ und $B$ anklicken. Werkzeug **Punkt**: auf den Kreis klicken, der Punkt $C$ bleibt dann an den Kreis gebunden. $C$ mit $A$ und $B$ verbinden und mit **Winkel** den Winkel bei $C$ messen.',
    periph: 'Werkzeug **Kreis**: Mittelpunkt $M$, dann ein Punkt für den Radius. Werkzeug **Punkt**: dreimal auf den Kreis klicken für $A$, $B$ und $P$. Mit **Strecke** die Schenkel zeichnen und mit **Winkel** den Zentriwinkel $\\omega$ bei $M$ und den Peripheriewinkel $\\varphi$ bei $P$ messen.',
    tangent: 'Werkzeug **Tangente** (Gruppe «Konstruieren»): den Punkt $P$ und den Kreis anklicken; es entstehen beide Tangenten. Mit Zirkel und Lineal: den Thaleskreis über der Strecke $MP$ zeichnen. Er schneidet den Kreis in den Berührpunkten $T_1$ und $T_2$.',
    ellipse: 'Werkzeug **Ellipse (Brennpunkte)**: die Brennpunkte $F_1$ und $F_2$ anklicken, dann einen Punkt $S$, durch den die Ellipse gehen soll. Im Garten: eine Schnur der Länge $2a$ an zwei Pflöcken befestigen und mit einem Stab gespannt herumführen.',
    pyth: 'Ein Dreieck mit rechtem Winkel bei $C$ zeichnen. Für das Quadrat über einer Seite: Werkzeug **Drehung** (Gruppe «Abbildungen»), einen Endpunkt um den anderen um $90^\\circ$ drehen und das für den zweiten Endpunkt wiederholen; dann die vier Ecken mit **Vieleck** verbinden.',
    vadd: 'Werkzeug **Vektor** (Gruppe «Vektoren»): Anfangspunkt $O$, dann die Spitze; so entstehen $\\vec u$ und $\\vec v$. Werkzeug **u + v**: beide Vektoren anklicken. Auf Papier: $\\vec v$ parallel verschieben und an die Spitze von $\\vec u$ anhängen.',
    vdot: 'Zwei Vektoren $\\vec u$ und $\\vec v$ mit gemeinsamem Anfangspunkt zeichnen (Werkzeug **Vektor**). Werkzeug **Skalarprodukt** (Gruppe «Messen») und Werkzeug **Projektion** (Gruppe «Vektoren»): jeweils zuerst $\\vec u$, dann $\\vec v$ anklicken.',
    mirror: 'Werkzeug **Achsenspiegelung** (Gruppe «Abbildungen»): das Dreieck und danach die Gerade $g$ anklicken. Mit Zirkel und Geodreieck: von jeder Ecke das Lot auf $g$ fällen und auf der anderen Seite gleich weit abtragen.',
    rotate: 'Werkzeug **Drehung** (Gruppe «Abbildungen»): das Dreieck und danach das Zentrum $Z$ anklicken; den Winkel stellt man in der Objektliste ein. Mit Zirkel und Geodreieck: Kreis um $Z$ durch die Ecke zeichnen und den Winkel bei $Z$ im Gegenuhrzeigersinn abtragen.',
    dilate: 'Werkzeug **Streckung** (Gruppe «Abbildungen»): das Dreieck und danach das Zentrum $Z$ anklicken; den Faktor $k$ stellt man in der Objektliste ein. Mit dem Lineal: den Strahl von $Z$ durch die Ecke zeichnen und den Abstand mit $k$ multiplizieren.'
  };
  // ── Begründung: der Satz hinter der Figur ──
  const B = {
    tri: 'Die Innenwinkel eines Dreiecks ergeben zusammen $180^\\circ$. Zeichnet man durch $C$ die Parallele zur Seite $c$, so liegen dort neben $\\gamma$ die Wechselwinkel zu $\\alpha$ und $\\beta$; zusammen bilden die drei einen gestreckten Winkel.',
    circum: 'Jeder Punkt der Mittelsenkrechten von $AB$ ist von $A$ und $B$ gleich weit entfernt. $U$ liegt auf zwei Mittelsenkrechten und hat deshalb zu allen drei Ecken denselben Abstand $r$. Darum geht auch die dritte Mittelsenkrechte durch $U$.',
    alt: 'Zeichnet man durch jede Ecke die Parallele zur Gegenseite, entsteht ein grösseres Dreieck. Die Höhen von $ABC$ sind dessen Mittelsenkrechten und schneiden sich deshalb in einem Punkt. Ist das Dreieck stumpfwinklig, liegt $H$ ausserhalb.',
    median: 'Der Schwerpunkt teilt jede Seitenhalbierende im Verhältnis $2:1$, von der Ecke aus gemessen. Seine Koordinaten sind die Mittelwerte der Koordinaten der drei Ecken. Ein Dreieck aus Karton bleibt im Gleichgewicht, wenn man es in $S$ unterstützt.',
    incirc: 'Jeder Punkt einer Winkelhalbierenden ist von beiden Schenkeln gleich weit entfernt. $I$ hat deshalb zu allen drei Seiten denselben Abstand $\\rho$, und der Kreis um $I$ mit Radius $\\rho$ berührt jede Seite von innen.',
    euler: 'In jedem Dreieck liegen $U$, $S$ und $H$ auf einer Geraden, der Eulerschen Geraden. $S$ teilt die Strecke $UH$ im Verhältnis $1:2$; als Vektorgleichung: $\\overrightarrow{UH}=3\\cdot\\overrightarrow{US}$. Im gleichseitigen Dreieck fallen die drei Punkte zusammen.',
    thales: 'Der Mittelpunkt $M$ von $AB$ ist von $A$, $B$ und $C$ gleich weit entfernt. Die Dreiecke $AMC$ und $MBC$ sind deshalb gleichschenklig, mit Basiswinkeln $\\alpha$ und $\\beta$. Die Winkelsumme im Dreieck $ABC$ ist $2\\alpha+2\\beta=180^\\circ$, also ist $\\gamma=\\alpha+\\beta=90^\\circ$.',
    periph: 'Der Zentriwinkel ist doppelt so gross wie ein Peripheriewinkel über demselben Bogen: $\\omega=2\\varphi$. Deshalb sind alle Peripheriewinkel über dem Bogen $AB$ gleich gross: $\\varphi$ ändert sich nicht, wenn man $P$ auf dem Kreis verschiebt. Für $\\omega=180^\\circ$ ergibt sich der Satz des Thales.',
    tangent: 'Eine Tangente steht senkrecht auf dem Radius zum Berührpunkt. Das Dreieck $MT_1P$ hat deshalb bei $T_1$ einen rechten Winkel, und $T_1$ liegt auf dem Thaleskreis über $MP$. Die beiden Tangentenabschnitte $PT_1$ und $PT_2$ sind gleich lang.',
    ellipse: 'Für jeden Punkt $Q$ der Ellipse ist die Summe der Abstände zu den Brennpunkten gleich gross: $r_1+r_2=2a$. Die Tangente in $Q$ bildet mit beiden Brennstrahlen denselben Winkel; ein Lichtstrahl aus $F_1$ wird deshalb nach $F_2$ gespiegelt.',
    pyth: 'Im rechtwinkligen Dreieck sind die Quadrate über den Katheten zusammen gleich gross wie das Quadrat über der Hypotenuse: $a^2+b^2=c^2$. Zieht man $A$ oder $B$ so, dass bei $C$ kein rechter Winkel mehr liegt, gilt die Gleichung nicht mehr.',
    vadd: 'Vektoren werden komponentenweise addiert. Im Bild ist $\\vec u+\\vec v$ die Diagonale des Parallelogramms, das die beiden Vektoren aufspannen. Die Reihenfolge spielt keine Rolle: $\\vec u+\\vec v=\\vec v+\\vec u$.',
    vdot: 'Es gilt $\\vec u\\cdot\\vec v=|\\vec u|\\cdot|\\vec v|\\cdot\\cos\\varphi$. Das Skalarprodukt ist positiv bei spitzem Winkel, null bei rechtem und negativ bei stumpfem Winkel. Die Projektion $\\vec u_{\\parallel}$ ist der Anteil von $\\vec u$ in Richtung von $\\vec v$.',
    mirror: 'Die Spiegelachse $g$ ist die Mittelsenkrechte der Strecke von jedem Punkt zu seinem Bildpunkt. Längen und Winkel bleiben erhalten, der Umlaufsinn kehrt sich um. Punkte auf $g$ bleiben an ihrem Ort.',
    rotate: 'Jeder Punkt wandert auf einem Kreis um $Z$ und behält seinen Abstand zum Zentrum. Längen, Winkel und Umlaufsinn bleiben erhalten. Positive Winkel drehen im Gegenuhrzeigersinn.',
    dilate: 'Bild und Original sind ähnlich: Die Winkel bleiben gleich, alle Längen werden mit $|k|$ multipliziert, der Flächeninhalt mit $k^2$. Entsprechende Seiten sind parallel. Bei negativem $k$ liegt das Bild auf der anderen Seite von $Z$.'
  };

  // ── Bausteine der Rechnung ──
  const sides = (d, A, Bp, C) => {         // die drei Seitenlängen; gibt {a, b, c} zurück
    d.p(T.len);
    d.e(LEN('a=|BC|', Bp, C)); d.e(LEN('b=|CA|', C, A)); d.e(LEN('c=|AB|', A, Bp));
    return { a: dist(Bp, C), b: dist(C, A), c: dist(A, Bp) };
  };
  const areaLine = (d, A, Bp, C) => {      // Flächeninhalt über die Determinante
    const u = sub(Bp, A), v = sub(C, A), F = Math.abs(area2(A, Bp, C)) / 2;
    d.p(T.area);
    d.e('F=\\tfrac{1}{2}\\,|(x_B-x_A)(y_C-y_A)-(x_C-x_A)(y_B-y_A)|=\\tfrac{1}{2}\\,|' + PR(u.x) + '\\cdot ' + PR(v.y) + '-' + PR(v.x) + '\\cdot ' + PR(u.y) + '|' + E(F));
    return F;
  };
  const tri3 = V => { const A = V('A'), Bp = V('B'), C = V('C'); return A && Bp && C && Math.abs(area2(A, Bp, C)) > 1e-9 * Math.max(1, dist(A, Bp) * dist(A, C)) ? [A, Bp, C] : null; };
  // Bild eines Dreiecks unter einer Abbildung f: Punkt → Punkt (Ecke A ausführlich, B und C als Ergebnis)
  const images = (d, f, Bp, C) => { d.p(T.rest); d.e(PT("B'", f(Bp)) + ',\\quad ' + PT("C'", f(C))); };

  // ── Rechnung je Vorlage: R[id](d, V, O) schreibt in das Dokument d; false = Figur nicht definiert ──
  const R = {
    tri(d, V) {
      const t = tri3(V); if (!t) return false; const [A, Bp, C] = t, s = sides(d, A, Bp, C), a2 = s.a * s.a, b2 = s.b * s.b, c2 = s.c * s.c;
      const al = acosd((b2 + c2 - a2) / (2 * s.b * s.c)), be = acosd((a2 + c2 - b2) / (2 * s.a * s.c)), ga = 180 - al - be;
      d.p('Winkel mit dem Kosinussatz:');
      d.e('\\cos\\alpha=\\frac{b^2+c^2-a^2}{2bc}=\\frac{' + N(b2) + '+' + N(c2) + '-' + N(a2) + '}{2\\cdot ' + N(s.b) + '\\cdot ' + N(s.c) + '}\\quad\\Rightarrow\\quad\\alpha' + E(al) + '^\\circ');
      d.e('\\cos\\beta=\\frac{a^2+c^2-b^2}{2ac}=\\frac{' + N(a2) + '+' + N(c2) + '-' + N(b2) + '}{2\\cdot ' + N(s.a) + '\\cdot ' + N(s.c) + '}\\quad\\Rightarrow\\quad\\beta' + E(be) + '^\\circ');
      d.e('\\gamma=180^\\circ-\\alpha-\\beta' + E(ga) + '^\\circ');
      d.res('$\\alpha+\\beta+\\gamma=180^\\circ$');
    },
    circum(d, V) {
      const t = tri3(V); if (!t) return false; const [A, Bp, C] = t, q = p => p.x * p.x + p.y * p.y;
      const m1 = [Bp.x - A.x, Bp.y - A.y, (q(Bp) - q(A)) / 2], m2 = [C.x - Bp.x, C.y - Bp.y, (q(C) - q(Bp)) / 2], U = solve2(m1[0], m1[1], m1[2], m2[0], m2[1], m2[2]); if (!U) return false;
      d.p('Ein Punkt $(x\\,|\\,y)$ liegt auf der Mittelsenkrechten von $AB$, wenn er von $A$ und $B$ gleich weit entfernt ist. Quadriert und vereinfacht wird daraus eine Geradengleichung:');
      d.e('m_c\\colon\\ (x_B-x_A)\\,x+(y_B-y_A)\\,y=\\tfrac{1}{2}\\,(x_B^2+y_B^2-x_A^2-y_A^2)');
      d.e('m_c\\colon\\ ' + LINEQ(m1[0], m1[1], m1[2]) + '\\qquad m_a\\colon\\ ' + LINEQ(m2[0], m2[1], m2[2]));
      d.p(T.solve);
      d.e(PT('U', U));
      d.p('Der Radius ist der Abstand von $U$ zu einer Ecke:');
      d.e(LEN('r=|UA|', U, A));
      d.p(T.probe);
      d.e('|UB|' + E(dist(U, Bp)) + ',\\quad |UC|' + E(dist(U, C)));
      d.res('$' + PT('U', U) + ',\\quad r' + E(dist(U, A)) + '$');
    },
    alt(d, V) {
      const t = tri3(V); if (!t) return false; const [A, Bp, C] = t;
      const h1 = [C.x - Bp.x, C.y - Bp.y, (C.x - Bp.x) * A.x + (C.y - Bp.y) * A.y], h2 = [A.x - C.x, A.y - C.y, (A.x - C.x) * Bp.x + (A.y - C.y) * Bp.y], H = solve2(h1[0], h1[1], h1[2], h2[0], h2[1], h2[2]); if (!H) return false;
      d.p('Die Höhe $h_a$ geht durch $A$ und steht senkrecht auf $BC$. Für jeden ihrer Punkte $X$ gilt deshalb $\\overrightarrow{BC}\\cdot\\overrightarrow{AX}=0$; ebenso für $h_b$ mit $\\overrightarrow{CA}\\cdot\\overrightarrow{BX}=0$:');
      d.e('h_a\\colon\\ ' + LINEQ(h1[0], h1[1], h1[2]) + '\\qquad h_b\\colon\\ ' + LINEQ(h2[0], h2[1], h2[2]));
      d.p(T.solve);
      d.e(PT('H', H));
      const F = areaLine(d, A, Bp, C), c = dist(A, Bp);
      d.p('Länge der Höhe auf die Seite $c$:');
      d.e('h_c=\\frac{2F}{c}=\\frac{2\\cdot ' + N(F) + '}{' + N(c) + '}' + E(2 * F / c));
      d.res('$' + PT('H', H) + ',\\quad h_c' + E(2 * F / c) + '$');
    },
    median(d, V) {
      const t = tri3(V); if (!t) return false; const [A, Bp, C] = t, M = { x: (Bp.x + C.x) / 2, y: (Bp.y + C.y) / 2 }, S = { x: (A.x + Bp.x + C.x) / 3, y: (A.y + Bp.y + C.y) / 3 };
      d.p('Mittelpunkt $M_a$ der Seite $a$: Mittelwert der Koordinaten von $B$ und $C$.');
      d.e('x_M=\\frac{' + N(Bp.x) + '+' + PR(C.x) + '}{2}' + E(M.x) + ',\\quad y_M=\\frac{' + N(Bp.y) + '+' + PR(C.y) + '}{2}' + E(M.y));
      d.p('Schwerpunkt: Mittelwert der Koordinaten aller drei Ecken.');
      d.e('x_S=\\frac{' + N(A.x) + '+' + PR(Bp.x) + '+' + PR(C.x) + '}{3}' + E(S.x) + ',\\quad y_S=\\frac{' + N(A.y) + '+' + PR(Bp.y) + '+' + PR(C.y) + '}{3}' + E(S.y));
      d.p('Teilverhältnis auf der Seitenhalbierenden von $A$ nach $M_a$:');
      d.e('|AS|' + E(dist(A, S)) + ',\\quad |SM_a|' + E(dist(S, M)) + ',\\quad |AS|:|SM_a|=2:1');
      d.res('$' + PT('S', S) + '$');
    },
    incirc(d, V) {
      const t = tri3(V); if (!t) return false; const [A, Bp, C] = t, s = sides(d, A, Bp, C), u = s.a + s.b + s.c, I = { x: (s.a * A.x + s.b * Bp.x + s.c * C.x) / u, y: (s.a * A.y + s.b * Bp.y + s.c * C.y) / u };
      d.p('Der Inkreismittelpunkt ist das mit den Seitenlängen gewichtete Mittel der Ecken:');
      d.e('x_I=\\frac{a\\,x_A+b\\,x_B+c\\,x_C}{a+b+c}' + E(I.x) + ',\\quad y_I=\\frac{a\\,y_A+b\\,y_B+c\\,y_C}{a+b+c}' + E(I.y));
      const F = areaLine(d, A, Bp, C);
      d.p('Die drei Teildreiecke mit der Spitze $I$ haben alle die Höhe $\\rho$. Zusammen ergeben sie $F=\\tfrac{1}{2}\\,\\rho\\,(a+b+c)$, also:');
      d.e('\\rho=\\frac{2F}{a+b+c}=\\frac{2\\cdot ' + N(F) + '}{' + N(u) + '}' + E(2 * F / u));
      d.res('$' + PT('I', I) + ',\\quad\\rho' + E(2 * F / u) + '$');
    },
    euler(d, V) {
      const t = tri3(V), U = V('U'), S = V('S'), H = V('H'); if (!t || !U || !S || !H) return false;
      const us = sub(S, U), uh = sub(H, U);
      d.p('Die drei Punkte (Rechenweg in den Vorlagen zu Umkreis, Seitenhalbierenden und Höhen):');
      d.e(PT('U', U) + ',\\quad ' + PT('S', S) + ',\\quad ' + PT('H', H));
      d.p('Vektoren von $U$ aus:');
      d.e(VEC('US') + '=' + COL(us.x, us.y) + ',\\quad ' + VEC('UH') + '=' + COL(uh.x, uh.y));
      d.e('3\\cdot' + VEC('US') + '=' + COL(3 * us.x, 3 * us.y) + '=' + VEC('UH'));
      d.e('|US|' + E(len(us)) + ',\\quad |SH|' + E(dist(S, H)) + '=2\\cdot|US|');
      d.res('$U$, $S$ und $H$ liegen auf einer Geraden.');
    },
    thales(d, V) {
      const A = V('A'), Bp = V('B'), C = V('C'); if (!A || !Bp || !C || dist(A, Bp) < 1e-9) return false;
      const ca = sub(A, C), cb = sub(Bp, C);
      d.p('Zwei Vektoren stehen senkrecht aufeinander, wenn ihr Skalarprodukt null ist:');
      d.e(VEC('CA') + '=' + COL(ca.x, ca.y) + ',\\quad ' + VEC('CB') + '=' + COL(cb.x, cb.y));
      d.e(VEC('CA') + '\\cdot' + VEC('CB') + '=' + PR(ca.x) + '\\cdot ' + PR(cb.x) + '+' + PR(ca.y) + '\\cdot ' + PR(cb.y) + (exact(ca.x) && exact(ca.y) && exact(cb.x) && exact(cb.y) ? '=0' : '\\approx 0'));
      d.res('$\\gamma=90^\\circ$');
    },
    periph(d, V) {
      const M = V('M'), A = V('A'), Bp = V('B'), P = V('P'); if (!M || !A || !Bp || !P) return false;
      const ma = sub(A, M), mb = sub(Bp, M), pa = sub(A, P), pb = sub(Bp, P); if (len(ma) < 1e-9 || len(pa) < 1e-9 || len(pb) < 1e-9) return false;
      const om = acosd(dot(ma, mb) / (len(ma) * len(mb))), ph = acosd(dot(pa, pb) / (len(pa) * len(pb)));
      const side = area2(A, Bp, P) * area2(A, Bp, M);          // > 0: P und M liegen auf derselben Seite der Sehne AB
      d.p('Winkel zwischen zwei Vektoren mit dem Skalarprodukt:');
      d.e('\\cos\\omega=\\frac{' + VEC('MA') + '\\cdot' + VEC('MB') + '}{|' + VEC('MA') + '|\\cdot|' + VEC('MB') + '|}=\\frac{' + N(dot(ma, mb)) + '}{' + N(len(ma)) + '\\cdot ' + N(len(mb)) + '}\\quad\\Rightarrow\\quad\\omega' + E(om) + '^\\circ');
      d.e('\\cos\\varphi=\\frac{' + VEC('PA') + '\\cdot' + VEC('PB') + '}{|' + VEC('PA') + '|\\cdot|' + VEC('PB') + '|}=\\frac{' + N(dot(pa, pb)) + '}{' + N(len(pa)) + '\\cdot ' + N(len(pb)) + '}\\quad\\Rightarrow\\quad\\varphi' + E(ph) + '^\\circ');
      if (side >= -1e-9 || Math.abs(om - 180) < 1e-6) d.res('$\\omega=2\\varphi$');
      else { d.p('$P$ liegt jetzt auf dem Bogen $AB$ selbst. Der Peripheriewinkel gehört dann zum anderen Bogen:'); d.res('$\\varphi=180^\\circ-\\tfrac{1}{2}\\,\\omega$'); }
    },
    tangent(d, V) {
      const M = V('M'), k = V('k'), P = V('P'); if (!M || !k || !P) return false;
      const dd = dist(M, P), r = k.r;
      d.p('Abstand des Punktes $P$ vom Mittelpunkt und Radius des Kreises:');
      d.e(LEN('d=|MP|', M, P) + ',\\quad r' + E(r));
      if (dd <= r * (1 + 1e-9)) { d.p('$P$ liegt nicht ausserhalb des Kreises. Von dort gibt es keine zwei Tangenten.'); return true; }
      const t = Math.sqrt(dd * dd - r * r), de = 2 * Math.asin(r / dd) * 180 / Math.PI;
      d.p('Tangentenabschnitt mit dem Satz des Pythagoras im Dreieck $MT_1P$:');
      d.e('t=\\sqrt{d^2-r^2}=\\sqrt{' + N(dd * dd) + '-' + N(r * r) + '}' + E(t));
      d.p('Winkel $\\delta$ zwischen den beiden Tangenten:');
      d.e('\\sin\\frac{\\delta}{2}=\\frac{r}{d}=\\frac{' + N(r) + '}{' + N(dd) + '}\\quad\\Rightarrow\\quad\\delta' + E(de) + '^\\circ');
      d.res('$|PT_1|=|PT_2|' + E(t) + ',\\quad\\delta' + E(de) + '^\\circ$');
    },
    ellipse(d, V) {
      const F1 = V('F1'), F2 = V('F2'), S = V('S'), el = V('k'), Q = V('Q'); if (!F1 || !F2 || !S || !el) return false;
      const s1 = dist(S, F1), s2 = dist(S, F2), a = (s1 + s2) / 2, e = dist(F1, F2) / 2, b = Math.sqrt(Math.max(0, a * a - e * e));
      d.p('Grosse Halbachse $a$ aus dem Punkt $S$:');
      d.e('2a=|SF_1|+|SF_2|' + E(s1) + '+' + N(s2) + E(2 * a) + '\\quad\\Rightarrow\\quad a' + E(a));
      d.p('Lineare Exzentrizität $e$ (halber Abstand der Brennpunkte) und kleine Halbachse $b$:');
      d.e('e=\\tfrac{1}{2}\\,|F_1F_2|' + E(e) + ',\\quad b=\\sqrt{a^2-e^2}=\\sqrt{' + N(a * a) + '-' + N(e * e) + '}' + E(b));
      if (Q) { d.p(T.probe); d.e('r_1+r_2=|QF_1|+|QF_2|' + E(dist(Q, F1)) + '+' + N(dist(Q, F2)) + E(dist(Q, F1) + dist(Q, F2)) + '=2a'); }
      d.res('$a' + E(a) + ',\\quad b' + E(b) + ',\\quad e' + E(e) + '$');
    },
    pyth(d, V) {
      const A = V('A'), Bp = V('B'), C = V('C'); if (!A || !Bp || !C || dist(Bp, C) < 1e-9 || dist(C, A) < 1e-9) return false;
      const s = sides(d, A, Bp, C), a2 = s.a * s.a, b2 = s.b * s.b, c2 = s.c * s.c, ga = acosd(dot(sub(A, C), sub(Bp, C)) / (s.a * s.b));
      d.p('Flächeninhalte der Quadrate:');
      d.e('a^2+b^2' + E(a2) + '+' + N(b2) + E(a2 + b2) + ',\\qquad c^2' + E(c2));
      if (Math.abs(a2 + b2 - c2) < 1e-7 * Math.max(1, c2)) d.res('$a^2+b^2=c^2$');
      else d.res('Bei $C$ liegt kein rechter Winkel ($\\gamma' + E(ga) + '^\\circ$), deshalb ist $a^2+b^2\\ne c^2$. Allgemein gilt der Kosinussatz $c^2=a^2+b^2-2ab\\cos\\gamma$.');
    },
    vadd(d, V) {
      const O = V('O'), A = V('A'), Bp = V('B'); if (!O || !A || !Bp) return false; const u = sub(A, O), v = sub(Bp, O), w = { x: u.x + v.x, y: u.y + v.y };
      d.p(T.comp);
      d.e('\\vec u=' + VEC('OA') + '=' + COL(u.x, u.y) + ',\\quad\\vec v=' + VEC('OB') + '=' + COL(v.x, v.y));
      d.e('\\vec u+\\vec v=' + COL(u.x, u.y) + '+' + COL(v.x, v.y) + '=' + COL(w.x, w.y));
      d.p('Längen:');
      d.e('|\\vec u|' + E(len(u)) + ',\\quad|\\vec v|' + E(len(v)) + ',\\quad|\\vec u+\\vec v|=\\sqrt{' + PR(w.x) + '^2+' + PR(w.y) + '^2}' + E(len(w)));
      d.res('$\\vec u+\\vec v=' + COL(w.x, w.y) + '$');
    },
    vdot(d, V) {
      const O = V('O'), A = V('A'), Bp = V('B'); if (!O || !A || !Bp) return false; const u = sub(A, O), v = sub(Bp, O), uv = dot(u, v), lu = len(u), lv = len(v);
      if (lu < 1e-9 || lv < 1e-9) return false;
      const ph = acosd(uv / (lu * lv)), f = uv / dot(v, v);
      d.p(T.comp);
      d.e('\\vec u=' + VEC('OA') + '=' + COL(u.x, u.y) + ',\\quad\\vec v=' + VEC('OB') + '=' + COL(v.x, v.y));
      d.e('\\vec u\\cdot\\vec v=u_1v_1+u_2v_2=' + PR(u.x) + '\\cdot ' + PR(v.x) + '+' + PR(u.y) + '\\cdot ' + PR(v.y) + E(uv));
      d.p('Winkel zwischen den Vektoren:');
      d.e('\\cos\\varphi=\\frac{\\vec u\\cdot\\vec v}{|\\vec u|\\cdot|\\vec v|}=\\frac{' + N(uv) + '}{' + N(lu) + '\\cdot ' + N(lv) + '}\\quad\\Rightarrow\\quad\\varphi' + E(ph) + '^\\circ');
      d.p('Projektion von $\\vec u$ auf $\\vec v$:');
      d.e('\\vec u_{\\parallel}=\\frac{\\vec u\\cdot\\vec v}{\\vec v\\cdot\\vec v}\\cdot\\vec v=\\frac{' + N(uv) + '}{' + N(dot(v, v)) + '}\\cdot' + COL(v.x, v.y) + '=' + COL(f * v.x, f * v.y));
      d.res('$\\vec u\\cdot\\vec v' + E(uv) + ',\\quad\\varphi' + E(ph) + '^\\circ$');
    },
    mirror(d, V) {
      const A = V('A'), Bp = V('B'), C = V('C'), G1 = V('G1'), G2p = V('G2'); if (!A || !Bp || !C || !G1 || !G2p) return false;
      const w = sub(G2p, G1), ww = dot(w, w); if (ww < 1e-12) return false;
      const foot = p => { const t = dot(sub(p, G1), w) / ww; return { t, F: { x: G1.x + t * w.x, y: G1.y + t * w.y } }; }, f = p => { const F = foot(p).F; return { x: 2 * F.x - p.x, y: 2 * F.y - p.y }; };
      const fa = foot(A), ga = sub(A, G1), A1 = f(A);
      d.p('Bildpunkt von $A$: zuerst den Lotfusspunkt $F$ auf $g$ bestimmen, dann von $A$ aus doppelt so weit gehen.');
      d.e('\\vec w=' + VEC('G_1G_2') + '=' + COL(w.x, w.y) + ',\\quad t=\\frac{' + VEC('G_1A') + '\\cdot\\vec w}{\\vec w\\cdot\\vec w}=\\frac{' + N(dot(ga, w)) + '}{' + N(ww) + '}' + E(fa.t));
      d.e('F=G_1+t\\cdot\\vec w=' + PT('', fa.F) + ',\\quad ' + "A'=2F-A=" + PT('', A1));
      images(d, f, Bp, C);
      d.res('$' + PT("A'", A1) + ',\\quad ' + PT("B'", f(Bp)) + ',\\quad ' + PT("C'", f(C)) + '$');
    },
    rotate(d, V, O) {
      const A = V('A'), Bp = V('B'), C = V('C'), Z = V('Z'), o = O('img'); if (!A || !Bp || !C || !Z || !o || !isFinite(o.n)) return false;
      const ph = o.n, c = Math.cos(ph * Math.PI / 180), s = Math.sin(ph * Math.PI / 180), f = p => ({ x: Z.x + (p.x - Z.x) * c - (p.y - Z.y) * s, y: Z.y + (p.x - Z.x) * s + (p.y - Z.y) * c });
      const za = sub(A, Z), A1 = f(A), r = sub(A1, Z);
      d.p('Bildpunkt von $A$: den Vektor $\\overrightarrow{ZA}$ um $\\varphi=' + DEG(ph) + '$ drehen.');
      d.e(VEC('ZA') + '=' + COL(za.x, za.y) + '=\\begin{pmatrix}x\\\\y\\end{pmatrix}');
      d.e("x'=x\\cos\\varphi-y\\sin\\varphi" + E(r.x) + ",\\quad y'=x\\sin\\varphi+y\\cos\\varphi" + E(r.y));
      d.e("A'=Z+\\begin{pmatrix}x'\\\\y'\\end{pmatrix}=" + PT('', A1));
      images(d, f, Bp, C);
      d.p(T.probe);
      d.e("|ZA|" + E(len(za)) + ",\\quad |ZA'|" + E(len(r)));
      d.res('$' + PT("A'", A1) + ',\\quad ' + PT("B'", f(Bp)) + ',\\quad ' + PT("C'", f(C)) + '$');
    },
    dilate(d, V, O) {
      const A = V('A'), Bp = V('B'), C = V('C'), Z = V('Z'), o = O('img'); if (!A || !Bp || !C || !Z || !o || !isFinite(o.n)) return false;
      const k = o.n, f = p => ({ x: Z.x + k * (p.x - Z.x), y: Z.y + k * (p.y - Z.y) }), za = sub(A, Z), A1 = f(A), F = Math.abs(area2(A, Bp, C)) / 2, c = dist(A, Bp);
      d.p('Bildpunkt von $A$ mit dem Faktor $k=' + N(k) + '$:');
      d.e("A'=Z+k\\cdot" + VEC('ZA') + '=' + COL(Z.x, Z.y) + '+' + PR(k) + '\\cdot' + COL(za.x, za.y) + '=' + PT('', A1));
      images(d, f, Bp, C);
      d.p('Länge der Seite $c$ und Flächeninhalt $F$ des Dreiecks, vorher und nachher:');
      d.e("c'=|k|\\cdot c=" + N(Math.abs(k)) + '\\cdot ' + N(c) + E(Math.abs(k) * c) + ",\\quad F'=k^2\\cdot F=" + N(k * k) + '\\cdot ' + N(F) + E(k * k * F));
      d.res('$' + PT("A'", A1) + ',\\quad ' + PT("B'", f(Bp)) + ',\\quad ' + PT("C'", f(C)) + '$');
    }
  };

  // Dokument zur geladenen Vorlage (oder null, wenn keine Vorlage gilt)
  function doc() {
    const tp = typeof geoTplGet === 'function' ? geoTplGet() : null; if (!tp || !geoTplActive() || !R[tp.id]) return null;
    const P = GEO_PRESETS.find(p => p.id === tp.id), V = k => geoVal(tp.r[k]), O = k => geoGet(tp.r[k]);
    const d = Dif.DOC();
    d.h(P.label);
    d.h(T.hk); d.p(K[tp.id]);
    d.h(T.hb); d.p(B[tp.id]);
    d.h(T.hr);
    const n = d.b.length; let ok = true;
    try { ok = R[tp.id](d, V, O) !== false; } catch (e) { ok = false; }
    if (!ok) { d.b.length = n; d.p(T.none); }
    return d;
  }
  // Schlüssel für das Neuzeichnen der Karte: Vorlage und alle Werte, mit denen gerechnet wird
  function key() {
    const tp = typeof geoTplGet === 'function' ? geoTplGet() : null; if (!tp) return '';
    return tp.id + '|' + Object.keys(tp.r).map(k => { const v = geoVal(tp.r[k]), o = geoGet(tp.r[k]); return v ? [v.x, v.y, v.r, o && o.n].map(x => (typeof x === 'number' ? +x.toFixed(4) : '')).join(',') : '-'; }).join(';');
  }
  const tex = () => { const d = doc(); return d ? '% Musterlösung aus J\\sqrt{10} — benötigt \\usepackage{amsmath,amssymb}\n' + Dif.docTex(d) : ''; };
  return { doc, key, tex, K, B, T, R };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = { GeoTpl };
