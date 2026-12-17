// ═══════════════════════════════════════════════════════════════════
// 38_alg_learn.js — Algebra: Beispiele und Merkblatt (ohne DOM, node-testbar)
//
// AlgLearn.EXAMPLES[mode]  Beispiele der Auswahlliste «Beispiel wählen …» (Name, Aufgabe, Erklärtext zum Bild, Optionen)
// AlgLearn.LAWS[mode]      Merkblatt der Gesetze (Klick lädt ein Beispiel)
// AlgLearn.INTRO[mode]     die Idee des Bildes in einem Satz
// Das frühere «Üben» (Zufallsaufgaben mit Prüfung) ist seit tr51 entfernt: Geübt wird im Quiz, das den Lösungsweg zeigt.
// Die Oberfläche steht in 34_alg_ui.js (Beispiele) und 39_alg_learn_ui.js (Gesetze).
// ═══════════════════════════════════════════════════════════════════
const AlgLearn = (function () {
  const M = (typeof AlgMore !== 'undefined') ? AlgMore : require('./35_alg_more.js');
  if (typeof require !== 'undefined' && typeof AlgMore === 'undefined') { try { require('./36_alg_root.js'); require('./37_alg_eq.js'); require('./37b_alg_sys.js'); } catch (e) { /* im Browser schon geladen */ } }

  // ── Idee des Bildes ────────────────────────────────────────────────
  const INTRO = {
    expand: 'Ein Produkt ist eine Fläche: Jede Klammer ist eine Seite des Rechtecks, die Teilrechtecke sind die Teilprodukte.',
    factor: 'Faktorisieren heisst: aus der Fläche wieder ein Rechteck legen. Die Seitenlängen sind die Faktoren.',
    complete: 'Fehlt dem Quadrat nur noch ein kleines Eckquadrat, dann ergänzt man genau dieses – und hat ein vollständiges Quadrat.',
    binom: 'Die Zeilen des Pascal\'schen Dreiecks sind die Koeffizienten von (a + b)ⁿ, die Schichten der Pascal-Pyramide die von (a + b + c)ⁿ.',
    pow: 'Jede Hochzahl ist eine Reihe von Bausteinen: Multiplizieren legt Reihen aneinander, Dividieren kürzt Bausteine weg. Eine Hochzahl m/n besteht aus m Bruchbausteinen der Breite 1/n.',
    log: 'Der Logarithmus fragt nach der Hochzahl: «2 hoch wie viel ergibt 8?» Er ist die Umkehrung des Potenzierens. Unten steht der Rechenweg Schritt für Schritt.',
    frac: 'Gleiche Faktoren in Zähler und Nenner kürzt man. Die Definitionsmenge sagt, wo der Nenner null würde. Unten steht der Rechenweg Schritt für Schritt.',
    eq: 'Eine Gleichung ist eine Waage: Was man auf einer Seite tut, tut man auch auf der anderen. Die Lösungen einer quadratischen Gleichung sind die Nullstellen einer Parabel.',
    sys: 'Jede Gleichung mit zwei Unbekannten ist eine Gerade. Die Lösung des Systems ist der Schnittpunkt der beiden Geraden. Bei drei Gleichungen ist jede Gleichung eine Ebene im Raum: Man führt das System auf zwei Gleichungen zurück (Additions- oder Einsetzungsverfahren) oder eliminiert nach Gauss.'
  };

  // ── Beispielgalerie [Titel, Term, Erklärung, Optionen] ─────────────
  const EXAMPLES = {
    expand: [
      ['Erste binomische Formel', '(a+b)^2', 'Das Quadrat mit der Seite a + b besteht aus dem Quadrat a², dem Quadrat b² und zwei Rechtecken ab.'],
      ['Zweite binomische Formel', '(a-b)^2', 'Vom Quadrat a² werden zwei Streifen ab abgezogen. Das Eckquadrat b² wurde dabei zweimal weggenommen und kommt einmal zurück.'],
      ['Dritte binomische Formel', '(a+b)(a-b)', 'Ein Streifen wird umgelegt: Übrig bleibt a² − b², ein Rechteck mit den Seiten a + b und a − b.'],
      ['Mit Zahlen und zwei Variablen', '(3x-4y)^2', 'Die Formel bleibt dieselbe: a = 3x und b = 4y. Darum 9x² − 24xy + 16y².'],
      ['Zwei Klammern mit Kacheln', '(x+2)(x+3)', 'Jede Kachel ist eine Fläche: ein x², fünf x und sechs 1.', { tiles: true }],
      ['Mit negativen Gliedern', '(2x+1)(x-3)', 'Negative Teilflächen werden abgezogen. Rot sind die negativen Kacheln.', { tiles: true }],
      ['Der Würfel', '(a+b)^3', 'Der Würfel mit der Kante a + b besteht aus a³, b³, drei Quadern a²b und drei Quadern ab².']
    ],
    factor: [
      ['Gemeinsamer Faktor', '6x^2+9x', 'Beide Glieder enthalten 3x. Man klammert es aus: 3x(2x + 3).'],
      ['Plättchen legen (Vieta)', 'x^2+5x+6', 'Ein x², fünf x und sechs 1 werden zu einem Rechteck gelegt. Gesucht: zwei Zahlen mit Produkt 6 und Summe 5.', { tiles: true }],
      ['Mit Minuszeichen', 'x^2-x-6', 'Produkt −6 und Summe −1: die Zahlen sind −3 und 2.', { tiles: true }],
      ['Differenz von Quadraten', 'x^2-9', 'Aus x² − 9 wird (x + 3)(x − 3): Der Streifen wird umgelegt.', { tiles: true }],
      ['Binomische Formel erkennen', '4x^2-12xy+9y^2', 'Quadrat, doppeltes Produkt, Quadrat: es ist (2x − 3y)².'],
      ['Erst ausklammern', '2x^2-8', 'Zuerst den gemeinsamen Faktor 2, dann die dritte binomische Formel: 2(x + 2)(x − 2).']
    ],
    complete: [
      ['Einfaches Beispiel', 'x^2+6x+5', 'Das Quadrat x² mit zwei Rechtecken 3x lässt eine Ecke 3² = 9 offen. Man ergänzt sie und zieht sie wieder ab.'],
      ['Mit negativem Glied', 'x^2-4x+1', 'Die Hälfte von −4 ist −2; das Quadrat ergänzen: (x − 2)² − 3.'],
      ['Mit Faktor vor x²', '2x^2-8x+3', 'Zuerst die 2 ausklammern, dann ergänzen: 2(x − 2)² − 5. Der Scheitelpunkt ist S(2 | −5).']
    ],
    // nur (a + b)ⁿ: Der Name ist die Formel selbst (wird nicht übersetzt); andere Zeilen wählt man durch Klick ins Dreieck
    binom: [2, 3, 4, 5, 6, 7, 8].map(n => ['(a + b)' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[n], '(a+b)^' + n, 'Die Vorzahlen stehen in der Zeile n = ' + n + ' des Pascal\'schen Dreiecks. Von Glied zu Glied nimmt die Hochzahl von a um 1 ab, die von b um 1 zu.'])
      .concat([2, 3, 4].map(n => ['(a + b + c)' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[n], '(a+b+c)^' + n, 'Die Vorzahlen stehen in der Schicht n = ' + n + ' der Pascal-Pyramide. Zeile r der Schicht ist Zeile r des Pascal\'schen Dreiecks mal (' + n + ' über r); das steht rechts neben dem Dreieck.'])),   // Pascal-Pyramide (tr114)
    pow: [
      ['Produktregel', 'x^3*x^4', 'Gleiche Basis: Die Reihen werden aneinandergelegt, die Hochzahlen addieren sich.'],
      ['Quotientenregel', 'x^5/x^2', 'Gleiche Bausteine oben und unten werden gekürzt: Die Hochzahlen werden subtrahiert.'],
      ['Potenz einer Potenz', '(x^2)^3', 'Drei Reihen mit je zwei Bausteinen: Die Hochzahlen werden multipliziert.'],
      ['Potenz eines Produkts', '(a*b)^3', 'Dreimal das Paar a·b: Man erhält a³ und b³, die Hochzahl gilt für jeden Faktor.'],
      ['Potenz eines Quotienten', '(a/b)^3', 'Dreimal der Bruch a/b: oben a³, unten b³.'],
      ['Negative Hochzahl', 'a^-3', 'Eine negative Hochzahl bedeutet den Kehrwert: Die Bausteine wandern in den Nenner.'],
      ['Mit Zahlen', '2^3*2^4', 'Dieselbe Regel gilt für Zahlen: 2³ · 2⁴ = 2⁷ = 128.'],
      ['Verschiedene Basen', '4^2*2^3', 'Erst auf gleiche Basis bringen: 4 = 2², dann ist es 2⁴ · 2³ = 2⁷.'],
      ['Alles zusammen', '(a^2*b)^3/(a*b^2)', 'Zuerst Klammern auflösen, dann gleiche Basen zusammenfassen: a⁶b³ / (ab²) = a⁵b.'],
      ['Wurzel vereinfachen', 'sqrt(12)', '12 = 2² · 3: Aus dem Quadrat 2² kann man 2 vor die Wurzel ziehen. Es bleibt 2√3.'],
      ['Wurzel als Potenz', 'x^(3/2)', 'Die Hochzahl 3/2 sind drei halbe Bausteine: ein ganzer Baustein x und ein halber, also x·√x.'],
      ['Wurzeln multiplizieren', 'sqrt(x)*sqrt(x)', 'Zwei halbe Bausteine ergeben einen ganzen: √x · √x = x.'],
      ['Dritte Wurzel', 'root(3,54)', '54 = 2 · 3³: Aus der dritten Potenz 3³ wird 3, es bleibt 3·∛2.'],
      ['Nenner rational machen', '1/sqrt(2)', 'Man erweitert mit √2: 1/√2 = √2/2. Der Nenner enthält keine Wurzel mehr.'],
      ['Rationale Hochzahl', '8^(2/3)', '8 = 2³, also ist 8^(2/3) = 2² = 4. Die Hochzahl 2/3 bedeutet «dritte Wurzel, dann quadrieren».'],
      ['Wurzeln addieren', 'sqrt(12)+sqrt(27)', 'Erst vereinfachen: 2√3 + 3√3. Gleichartige Wurzeln zählt man zusammen: 5√3.'],
      ['Wurzeln subtrahieren', 'sqrt(18)-sqrt(2)', '√18 = 3√2; dann 3√2 − √2 = 2√2.'],
      ['Gemischte Hochzahlen', 'root(3,x^2)*root(3,x)', 'Zwei Drittel und ein Drittel ergeben einen ganzen Baustein: ∛(x²) · ∛x = x.'],
      ['Schema: negative Hochzahlen', '2^-3', 'Jeder Schritt nach links teilt durch die Basis: So ergibt sich, was die Hochzahl 0 und negative Hochzahlen bedeuten.', { pv: 'neg' }],
      ['Schema: gebrochene Hochzahlen', '2^(1/2)', 'Vom Bekannten zum Neuen: Zwei halbe Schritte ergeben einen ganzen. Daraus entsteht eine Gleichung für den Faktor eines halben Schritts.', { pv: 'rat' }]
    ],
    log: [
      ['Logarithmus ablesen', 'log_2(8)', '«2 hoch wie viel ergibt 8?» Es ist 2³ = 8, also ist log₂ 8 = 3.'],
      ['Zehnerlogarithmus', 'log(1000)', '10³ = 1000, also ist log₁₀ 1000 = 3.'],
      ['Natürlicher Logarithmus', 'ln(e^3)', 'ln ist der Logarithmus zur Basis e. Weil e³ gerade «e hoch 3» ist, gilt ln e³ = 3. Ausserdem ist ln e = 1 und ln 1 = 0.'],
      ['ln und e zusammenfassen', 'ln(e^2)+ln(e^3)', 'Die Hochzahlen von e addieren sich: ln e² + ln e³ = ln e⁵ = 5.'],
      ['Zwischen zwei ganzen Zahlen', 'log_2(5)', '5 liegt zwischen 2² = 4 und 2³ = 8: Der Logarithmus liegt zwischen 2 und 3 (≈ 2,32).'],
      ['Argument zerlegen', 'log_2(x^3*y/z)', 'Produkt wird Summe, Quotient wird Differenz, Hochzahl wird Faktor: 3·log₂x + log₂y − log₂z.'],
      ['Zusammenfassen', '3*log_2(x)-log_2(y)+2', 'Umgekehrt: Faktoren in die Hochzahl, Summe zu Produkt, Differenz zu Quotient.'],
      ['Exponentialgleichung', '2^x=20', 'Man wendet den Logarithmus an: x = log₂ 20 ≈ 4,32.'],
      ['Logarithmusgleichung', 'log_2(x+1)=3', 'Logarithmus als Hochzahl: x + 1 = 2³ = 8, also x = 7.'],
      ['Schema: Logarithmus entdecken', 'log_2(8)', 'Vom Bekannten zum Neuen: Der Logarithmus liest das Potenzschema von oben nach unten. Daraus ergeben sich die Rechenregeln.', { pv: 'log' }],
      ['Schema: Produktregel, 2 · 16', 'log_2(2*16)', 'Produktregel im Potenzschema: Oben wird multipliziert. Überlege, was unten mit den Hochzahlen geschieht, und decke dann auf.', { pv: 'log', pl: 'prod', pb: 2, pi: 1, pj: 4 }],
      ['Schema: Produktregel, 10 · 1000', 'log(10*1000)', 'Produktregel im Potenzschema: Oben wird multipliziert. Überlege, was unten mit den Hochzahlen geschieht, und decke dann auf.', { pv: 'log', pl: 'prod', pb: 10, pi: 1, pj: 3 }],
      ['Schema: Quotientenregel, 32 : 8', 'log_2(32/8)', 'Quotientenregel im Potenzschema: Oben wird dividiert. Überlege, was unten mit den Hochzahlen geschieht, und decke dann auf.', { pv: 'log', pl: 'quot', pb: 2, pi: 5, pj: 3 }],
      ['Schema: Quotientenregel, 243 : 9', 'log_3(243/9)', 'Quotientenregel im Potenzschema: Oben wird dividiert. Überlege, was unten mit den Hochzahlen geschieht, und decke dann auf.', { pv: 'log', pl: 'quot', pb: 3, pi: 5, pj: 2 }],
      ['Schema: Potenzregel, 8 hoch 2', 'log_2(8^2)', 'Potenzregel im Potenzschema: Oben wird potenziert. Überlege, was unten mit den Hochzahlen geschieht, und decke dann auf.', { pv: 'log', pl: 'pow', pb: 2, pi: 3, pj: 2 }],
      ['Schema: Potenzregel, 100 hoch 3', 'log(100^3)', 'Potenzregel im Potenzschema: Oben wird potenziert. Überlege, was unten mit den Hochzahlen geschieht, und decke dann auf.', { pv: 'log', pl: 'pow', pb: 10, pi: 2, pj: 3 }]
    ],
    frac: [
      ['Zahlenbruch kürzen', '12/18', '12 = 2·2·3 und 18 = 2·3·3: Die gemeinsamen Faktoren 2 und 3 werden gekürzt, es bleibt 2/3.'],
      ['Binomische Formel kürzen', '(x^2-4)/(x+2)', 'Zähler in Faktoren: (x + 2)(x − 2). Der Faktor x + 2 kürzt sich. Achtung: x ≠ −2.'],
      ['Ausklammern und kürzen', '(x^2-1)/(x^2-x)', 'Zähler (x + 1)(x − 1), Nenner x(x − 1): Es bleibt (x + 1)/x.'],
      ['Brüche multiplizieren', '(x+1)/(x-2)*(x-2)/(x+3)', 'Zähler mal Zähler, Nenner mal Nenner – dann kürzen: (x + 1)/(x + 3).'],
      ['Zahlenbrüche addieren', '1/2+1/3', 'Hauptnenner 6: 3/6 + 2/6 = 5/6.'],
      ['Bruchterme addieren', '1/x+1/(x+1)', 'Hauptnenner x(x + 1); die Zähler werden entsprechend erweitert.'],
      ['Bruchterme subtrahieren', '1/(x-1)-2/(x^2-1)', 'Hauptnenner (x + 1)(x − 1); nach dem Zusammenfassen kürzt sich ein Faktor.'],
      ['Mit zwei Variablen', '(a^2-b^2)/(a+b)', 'Dritte binomische Formel im Zähler: Es bleibt a − b.']
    ],
    eq: [
      ['Waage: x auf beiden Seiten', '3x+2=x+8', 'Auf beiden Seiten dasselbe wegnehmen: erst ein x, dann zwei Einer, dann halbieren. Es bleibt x = 3.'],
      ['Mit Klammer', '2(x-1)=3x+4', 'Zuerst die Klammer auflösen, dann wie eine Waage umformen: x = −6.'],
      ['Mit Brüchen', '(x+1)/2=x/3-1', 'Brüche und Klammern werden zusammengefasst; die Lösung ist x = −9. Die Probe bestätigt es.'],
      ['Quadratische Gleichung', 'x^2-5x+6=0', 'Die Lösungen sind die Nullstellen der Parabel: x = 2 und x = 3.'],
      ['Mit Wurzel in der Lösung', 'x^2+2x-1=0', 'Die Diskriminante ist 8: Die Lösungen sind −1 ± √2.'],
      ['Dritter Grad', 'x^3-6x^2+11x-6=0', 'Eine Lösung erraten, dann Polynomdivision: x = 1, 2, 3.'],
      ['Bruchgleichung', '1/x+1/(x+1)=1', 'Zuerst die Definitionsmenge (x ≠ 0, −1), dann alles auf einen Bruch und den Zähler null setzen.'],
      ['Scheinlösung beim Kürzen', '(x^2-1)/(x-1)=2', 'Es sieht aus wie x = 1 – doch 1 liegt nicht in der Definitionsmenge: keine Lösung.'],
      ['Wurzelgleichung', 'sqrt(x+2)=x', 'Quadrieren ist keine Äquivalenzumformung: Die Probe entlarvt x = −1 als Scheinlösung (im Graphen der offene Punkt).'],
      ['Exponentialgleichung', '2^x=20', 'Im Graphen schneidet die Kurve y = 2ˣ die Gerade y = 20 bei x ≈ 4,32. Rechnerisch ist das x = log₂ 20.']
    ],
    sys: [
      ['Additionsverfahren', '2x+3y=7;x-y=1', 'Man multipliziert so, dass eine Unbekannte in beiden Gleichungen entgegengesetzte Koeffizienten hat. Beim Addieren fällt sie weg. Die Geraden schneiden sich in (2 | 1).'],
      ['Gleiche Koeffizienten', '3x+2y=12;3x-2y=0', 'Hier sind die y-Koeffizienten schon Gegenzahlen: Addieren genügt. Schnittpunkt (2 | 3).'],
      ['Einsetzungsverfahren', 'x+2y=5;3x-y=1', 'Die erste Gleichung nach x auflösen, in die zweite einsetzen, die Gleichung mit einer Unbekannten lösen. Schnittpunkt (1 | 2).', { method: 'sub' }],
      ['Gleichsetzungsverfahren', 'y=2x-1;y=-x+5', 'Beide Gleichungen sind schon nach y aufgelöst: Man setzt die rechten Seiten gleich. Schnittpunkt (2 | 3).', { method: 'eq' }],
      ['Mit Brüchen', 'x/2+y/3=1;x-y=2', 'Zuerst die Brüche beseitigen (mit dem Hauptnenner multiplizieren), dann wie gewohnt. Schnittpunkt (2 | 0).'],
      ['Keine Lösung (parallel)', 'x+y=2;2x+2y=5', 'Die Geraden haben dieselbe Steigung, aber verschiedene Achsenabschnitte: Sie sind parallel und schneiden sich nie.'],
      ['Unendlich viele Lösungen', 'x+y=2;2x+2y=4', 'Die zweite Gleichung ist das Doppelte der ersten: Beide beschreiben dieselbe Gerade.'],
      ['Drei Gleichungen (Additionsverfahren)', 'x+y+z=6;2x-y+z=3;x+2y-z=2', 'Zwei Gleichungspaare so addieren, dass dieselbe Unbekannte wegfällt. Es bleibt ein System mit zwei Gleichungen. Schnittpunkt der drei Ebenen: (1 | 2 | 3).'],
      ['Drei Gleichungen (Einsetzungsverfahren)', 'x+y+z=6;2x-y+z=3;x+2y-z=2', 'Eine Gleichung nach x auflösen und in die beiden anderen einsetzen. Es bleibt ein System mit zwei Gleichungen, das man wie gewohnt löst.', { method: 'sub' }],
      ['Drei Gleichungen (Gauss)', 'x+y+z=6;2x-y+z=3;x+2y-z=2', 'Erst x aus den unteren Gleichungen eliminieren, dann y aus der letzten. Von unten nach oben auflösen: z = 3, y = 2, x = 1.', { method: 'gauss' }],
      ['Drei Gleichungen, mehr Rechenarbeit', '2x+y-z=1;x-2y+3z=6;3x+y+z=8', 'Das Gauss-Verfahren funktioniert immer gleich: eliminieren, bis eine Dreiecksform entsteht.', { method: 'gauss' }],
      ['Schnittgerade (unendlich viele Lösungen)', 'x+y+z=3;x-y=1;2x+z=4', 'Die dritte Gleichung folgt aus den ersten beiden: Die drei Ebenen haben eine ganze Gerade gemeinsam.'],
      ['Keine Lösung (Prisma)', 'x+y+z=1;x-y=0;2x+z=2', 'Je zwei Ebenen schneiden sich in einer Geraden, aber die drei Geraden sind parallel: Es gibt keinen gemeinsamen Punkt.']
    ]
  };

  // ── Merkblatt [Name, LaTeX, Beispiel (Term) oder null] ─────────────
  const LAWS = {
    sys: [
      ['Additionsverfahren', 'k\\cdot(\\mathrm{I})+m\\cdot(\\mathrm{II})', '2x+3y=7;x-y=1'],
      ['Einsetzungsverfahren', 'x=p+qy,\\quad a(p+qy)+by=c', 'x+2y=5;3x-y=1'],
      ['Gleichsetzungsverfahren', 'y=f(x),\\; y=g(x)\\;\\Rightarrow\\; f(x)=g(x)', 'y=2x-1;y=-x+5'],
      ['Drei Gleichungen auf zwei zurückführen', '(\\mathrm{I}),(\\mathrm{II}),(\\mathrm{III})\\;\\Rightarrow\\;(\\mathrm{IV}),(\\mathrm{V})', 'x+y+z=6;2x-y+z=3;x+2y-z=2'],
      ['Lösungsmenge bei drei Gleichungen', '\\mathbb{L}=\\{P\\},\\;g,\\;E,\\;\\{\\,\\}', 'x+y+z=3;x-y=1;2x+z=4'],
      ['Gauss-Verfahren', 'x+y+z=6,\\; y-2z=-4,\\; -z=-3', 'x+y+z=6;2x-y+z=3;x+2y-z=2'],
      ['Parallele Geraden', '0=c\\;(c\\neq 0)\\;\\Rightarrow\\;\\mathbb{L}=\\{\\,\\}', 'x+y=2;2x+2y=5'],
      ['Gleiche Geraden', '0=0\\;\\Rightarrow\\; t\\in\\mathbb{R}', 'x+y=2;2x+2y=4']
    ],
    expand: [
      ['Distributivgesetz', 'a(b+c)=ab+ac', '2(x+3)'],
      ['Erste binomische Formel', '(a+b)^{2}=a^{2}+2ab+b^{2}', '(a+b)^2'],
      ['Zweite binomische Formel', '(a-b)^{2}=a^{2}-2ab+b^{2}', '(a-b)^2'],
      ['Dritte binomische Formel', '(a+b)(a-b)=a^{2}-b^{2}', '(a+b)(a-b)'],
      ['Zwei Klammern', '(a+b)(c+d)=ac+ad+bc+bd', '(x+2)(x+3)']
    ],
    factor: [
      ['Ausklammern', 'ab+ac=a(b+c)', '6x^2+9x'],
      ['Satz von Vieta', 'x^{2}+px+q=(x+u)(x+v),\\quad u+v=p,\\; u\\cdot v=q', 'x^2+5x+6'],
      ['Differenz von Quadraten', 'a^{2}-b^{2}=(a+b)(a-b)', 'x^2-9'],
      ['Binomische Formeln rückwärts', 'a^{2}\\pm 2ab+b^{2}=(a\\pm b)^{2}', 'x^2+6x+9']
    ],
    complete: [
      ['Quadratische Ergänzung', 'x^{2}+px=\\left(x+\\frac{p}{2}\\right)^{2}-\\left(\\frac{p}{2}\\right)^{2}', 'x^2+6x+5'],
      ['Scheitelform', 'a(x-u)^{2}+v\\;\\Rightarrow\\; S(u\\,|\\,v)', '2x^2-8x+3']
    ],
    binom: [
      ['Binomischer Lehrsatz', '(a+b)^{n}=\\sum_{k=0}^{n}\\binom{n}{k}a^{n-k}b^{k}', '(a+b)^5'],
      ['Pascal\'sches Dreieck', '\\binom{n}{k}=\\binom{n-1}{k-1}+\\binom{n-1}{k}', '(a+b)^6'],
      ['Pascal-Pyramide', '(a+b+c)^{n}=\\sum_{i+j+k=n}\\binom{n}{i,j,k}a^{i}b^{j}c^{k}', '(a+b+c)^3']
    ],
    pow: [
      ['Produktregel', 'a^{m}\\cdot a^{n}=a^{m+n}', 'x^3*x^4'],
      ['Quotientenregel', '\\frac{a^{m}}{a^{n}}=a^{m-n}', 'x^5/x^2'],
      ['Potenz einer Potenz', '\\left(a^{m}\\right)^{n}=a^{m\\cdot n}', '(x^2)^3'],
      ['Potenz eines Produkts', '(a\\cdot b)^{n}=a^{n}\\cdot b^{n}', '(a*b)^3'],
      ['Potenz eines Quotienten', '\\left(\\frac{a}{b}\\right)^{n}=\\frac{a^{n}}{b^{n}}', '(a/b)^3'],
      ['Negative Hochzahl', 'a^{-n}=\\frac{1}{a^{n}}', 'a^-3'],
      ['Hochzahl null', 'a^{0}=1\\quad(a\\neq 0)', 'x^3/x^3'],
      ['Wurzel als Potenz', '\\sqrt[n]{a}=a^{\\frac{1}{n}}', 'sqrt(x)*sqrt(x)'],
      ['Rationale Hochzahl', 'a^{\\frac{m}{n}}=\\sqrt[n]{a^{m}}', '8^(2/3)'],
      ['Produkt von Wurzeln', '\\sqrt{a}\\cdot\\sqrt{b}=\\sqrt{a\\cdot b}', 'sqrt(2)*sqrt(8)'],
      ['Quotient von Wurzeln', '\\frac{\\sqrt{a}}{\\sqrt{b}}=\\sqrt{\\frac{a}{b}}', 'sqrt(x^3)/sqrt(x)'],
      ['Wurzel vereinfachen', '\\sqrt{k^{2}\\cdot a}=k\\sqrt{a}', 'sqrt(12)'],
      ['Nenner rational machen', '\\frac{1}{\\sqrt{a}}=\\frac{\\sqrt{a}}{a}', '1/sqrt(2)'],
      ['Gleichartige Wurzeln addieren', 'p\\sqrt{a}+r\\sqrt{a}=(p+r)\\sqrt{a}', 'sqrt(12)+sqrt(27)']
    ],
    log: [
      ['Definition', '\\log_{b}a=x\\;\\Leftrightarrow\\; b^{x}=a', 'log_2(8)'],
      ['Produktregel', '\\log_{b}(u\\cdot v)=\\log_{b}u+\\log_{b}v', 'log_2(x*y)'],
      ['Quotientenregel', '\\log_{b}\\frac{u}{v}=\\log_{b}u-\\log_{b}v', 'log_2(x/y)'],
      ['Potenzregel', '\\log_{b}(u^{n})=n\\cdot\\log_{b}u', 'log_2(x^3)'],
      ['Basiswechsel', '\\log_{b}a=\\frac{\\log a}{\\log b}', 'log_2(5)'],
      ['Besondere Werte', '\\log_{b}1=0,\\quad \\log_{b}b=1,\\quad b^{\\log_{b}a}=a', 'log_2(1)']
    ],
    frac: [
      ['Kürzen', '\\frac{a\\cdot c}{b\\cdot c}=\\frac{a}{b}', '(x^2-4)/(x+2)'],
      ['Erweitern', '\\frac{a}{b}=\\frac{a\\cdot c}{b\\cdot c}', '1/x+1/(x+1)'],
      ['Addieren', '\\frac{a}{b}+\\frac{c}{d}=\\frac{ad+bc}{bd}', '1/x+1/(x+1)'],
      ['Multiplizieren', '\\frac{a}{b}\\cdot\\frac{c}{d}=\\frac{ac}{bd}', '(x+1)/(x-2)*(x-2)/(x+3)'],
      ['Dividieren', '\\frac{a}{b}:\\frac{c}{d}=\\frac{a}{b}\\cdot\\frac{d}{c}', '(x/(x+1))/((x^2)/(x^2-1))'],
      ['Definitionsmenge', 'B\\neq 0\\;\\Rightarrow\\;\\frac{A}{B}', '(x^2-1)/(x^2-x)']
    ],
    eq: [
      ['Äquivalenzumformung', 'T_{1}=T_{2}\\;\\Leftrightarrow\\; T_{1}+c=T_{2}+c', '3x+2=x+8'],
      ['Lösungsformel', 'ax^{2}+bx+c=0\\;\\Rightarrow\\; x_{1,2}=\\frac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}', 'x^2-5x+6=0'],
      ['Satz vom Nullprodukt', 'a\\cdot b=0\\;\\Rightarrow\\; a=0\\;\\lor\\; b=0', 'x^2+x=0'],
      ['Bruchgleichung', '\\frac{N(x)}{D(x)}=0\\;\\Leftrightarrow\\; N(x)=0\\;\\land\\; D(x)\\neq 0', '1/x+1/(x+1)=1'],
      ['Quadrieren (Probe nötig!)', 'A=B\\;\\Rightarrow\\; A^{2}=B^{2}', 'sqrt(x+2)=x']
    ]
  };

  return { INTRO, EXAMPLES, LAWS };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = AlgLearn;
