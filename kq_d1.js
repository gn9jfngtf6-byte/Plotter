// kq_d1.js — Kurzquiz zum Dossier «Differentialrechnung 1: Ableitung» (nur KG, 3. Jahr; wird von 117_kurzquiz.js bei Bedarf geladen)
// Aufbau wie kq_quad.js: 10 Fragen je Kapitel (fünf Stichworte × Fassung A, B). c: Kontrollrechnungen. Mit der Quelldatei abgeglichen (tr125).
(function () {
  const r = String.raw, near = (x, y, t = 1e-4) => Math.abs(x - y) < t;
  const D = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);
  (window.KQ_DATA = window.KQ_DATA || {}).d1 = {

    // ───────────────────────── Kapitel «Momentane Änderungsrate – die Ableitung an einer Stelle» ─────────────────────────
    ma: {
      goal: r`Du berechnest mittlere Änderungsraten und Differenzenquotienten und bestimmst die Ableitung an einer Stelle mit der $h$-Methode.`,
      view: 'tan',
      ks: [r`Mittlere Änderungsrate mit Einheit`, r`Differenzenquotient: Steigung der Sekante`, r`Ableitung mit der $h$-Methode`, r`Ableitung im Sachzusammenhang`, r`Durchschnitt und Moment; wo keine Ableitung existiert`],
      us: [r`Zusammenfassung «Mittlere Änderungsrate» (Tabelle «Mittlere Änderungsraten im Alltag»)`, r`Theorie «Differenzenquotient und Ableitung» (Definition Differenzenquotient)`, r`Rezept «Die $h$-Methode in 4 Schritten»`, r`Tabelle «Die Ableitung im Sachzusammenhang»`, r`Einstieg «Die Abschnittskontrolle» und Abschnitt «Wann existiert die Ableitung nicht?»`],
      qs: [
        { q: r`Bei einer Wanderung ist man nach $2$ km auf $600$ m ü. M., nach $7$ km auf $1100$ m ü. M. Wie gross ist die mittlere Änderungsrate der Höhe?`,
          a: [r`$100\,\frac{\text{m}}{\text{km}}$`, r`$500$ m`, r`$\approx157\,\frac{\text{m}}{\text{km}}$`, r`$220\,\frac{\text{m}}{\text{km}}$`],
          f: [r`$500$ m ist nur die Höhendifferenz; die Änderungsrate teilt sie durch die Wegdifferenz von $5$ km.`, r`$\frac{1100}{7}$ verwendet nur den Endpunkt; die Änderungsrate braucht die Differenzen $\Delta y$ und $\Delta x$.`, r`$\frac{1100}{5}$ teilt die Endhöhe statt der Höhendifferenz $1100-600=500$ durch $5$ km.`],
          s: [r`$\frac{\Delta y}{\Delta x}=\frac{1100\text{ m}-600\text{ m}}{7\text{ km}-2\text{ km}}$.`, r`$=\frac{500\text{ m}}{5\text{ km}}$.`, r`$=100\,\frac{\text{m}}{\text{km}}$.`],
          c: [(1100 - 600) / (7 - 2) === 100] },
        { q: r`Ein Handy-Akku zeigt um 7:00 Uhr $100\,\%$, um 19:00 Uhr noch $40\,\%$. Wie gross ist die mittlere Änderungsrate?`,
          a: [r`$-5\,\frac{\%}{\text{h}}$`, r`$5\,\frac{\%}{\text{h}}$`, r`$-60\,\%$`, r`$\approx3.33\,\frac{\%}{\text{h}}$`],
          f: [r`Der Akku nimmt ab; die Änderungsrate «Ende minus Anfang» ist deshalb negativ.`, r`$-60\,\%$ ist nur die Änderung; die Änderungsrate teilt sie durch die Zeitdifferenz von $12$ h.`, r`$\frac{40}{12}$ verwendet nur den Endwert; die Änderungsrate braucht die Differenz $40-100$.`],
          s: [r`$\frac{40\,\%-100\,\%}{19\text{ h}-7\text{ h}}$.`, r`$=\frac{-60\,\%}{12\text{ h}}$.`, r`$=-5\,\frac{\%}{\text{h}}$.`],
          c: [(40 - 100) / 12 === -5] },

        { q: r`Wie gross ist der Differenzenquotient von $f(x)=x^2$ an der Stelle $x_0=1$ mit $h=0.5$?`,
          a: [r`$2.5$`, r`$1.25$`, r`$2$`, r`$3$`],
          f: [r`$1.25=f(1.5)-f(1)$ ist nur die Differenz $\Delta y$; sie muss noch durch $h=0.5$ geteilt werden.`, r`$2=f'(1)$ ist die Tangentensteigung; mit $h=0.5$ erhält man die Steigung einer Sekante.`, r`$3=2\cdot1.5$ ist die Tangentensteigung bei $x=1.5$, nicht die Sekantensteigung zwischen $1$ und $1.5$.`],
          s: [r`$f(1.5)=2.25$, $f(1)=1$.`, r`$\frac{2.25-1}{0.5}$.`, r`$=2.5$.`],
          c: [(1.5 ** 2 - 1) / 0.5 === 2.5] },
        { q: r`Wie gross ist der Differenzenquotient von $f(x)=x^2$ an der Stelle $x_0=1$ mit $h=2$?`,
          a: [r`$4$`, r`$8$`, r`$2$`, r`$4.5$`],
          f: [r`$8=f(3)-f(1)$ ist nur die Differenz $\Delta y$; sie muss noch durch $h=2$ geteilt werden.`, r`$2=f'(1)$ ist die Tangentensteigung; mit $h=2$ erhält man die Steigung einer Sekante.`, r`$\frac{9}{2}$ teilt $f(3)$ statt der Differenz $f(3)-f(1)=8$ durch $h$.`],
          s: [r`$f(3)=9$, $f(1)=1$.`, r`$\frac{9-1}{2}$.`, r`$=4$.`],
          c: [(9 - 1) / 2 === 4] },

        { q: r`Mit der $h$-Methode erhält man für $f(x)=x^2-2x$ an der Stelle $3$ den Differenzenquotienten $\frac{4h+h^2}{h}$. Wie gross ist $f'(3)$?`,
          a: [r`$4$`, r`$4+h$`, r`$3$`, r`$6$`],
          f: [r`$4+h$ ist der gekürzte Differenzenquotient; der letzte Schritt ist der Grenzwert $h\to0$.`, r`$3=f(3)$ ist der Funktionswert; gesucht ist die Steigung des Graphen an dieser Stelle.`, r`$6=2\cdot3$ ist nur die Ableitung von $x^2$; der Summand $-2x$ ändert die Steigung um $-2$.`],
          s: [r`$\frac{h(4+h)}{h}=4+h$.`, r`$h\to0$.`, r`$f'(3)=4$.`],
          c: [near(D(x => x * x - 2 * x, 3), 4)] },
        { q: r`Mit der $h$-Methode erhält man für $f(x)=x^2$ an der Stelle $1$ den Differenzenquotienten $2+h$. Wie gross ist $f'(1)$?`,
          a: [r`$2$`, r`$2+h$`, r`$1$`, r`$0$`],
          f: [r`$2+h$ hängt noch von $h$ ab; der letzte Schritt ist der Grenzwert $h\to0$.`, r`$1=f(1)$ ist der Funktionswert; gesucht ist die Steigung des Graphen an dieser Stelle.`, r`Nur $h$ geht gegen $0$, nicht der ganze Term; $2+h$ strebt gegen $2$.`],
          s: [r`$\frac{(1+h)^2-1}{h}=\frac{2h+h^2}{h}=2+h$.`, r`$h\to0$.`, r`$f'(1)=2$.`],
          c: [near(D(x => x * x, 1), 2)] },

        { q: r`$K(x)$ sind die Gesamtkosten (in CHF) für $x$ Stück. Es ist $K'(100)=14$. Was bedeutet das?`,
          a: [r`Das 101. Stück kostet ungefähr $14$ CHF zusätzlich.`, r`$100$ Stück kosten $14$ CHF.`, r`Ein Stück kostet im Durchschnitt $14$ CHF.`, r`Die Kosten sinken um $14$ CHF.`],
          f: [r`$K(100)$ wären die Kosten für $100$ Stück; $K'(100)$ ist eine Änderungsrate in CHF pro Stück.`, r`Der Durchschnitt wäre $\frac{K(100)}{100}$; die Ableitung beschreibt die Kosten des nächsten Stücks.`, r`$K'(100)=14$ ist positiv; die Kosten steigen mit jedem weiteren Stück.`],
          s: [r`$K'(x)$: Grenzkosten in CHF/Stück.`, r`Bei $100$ Stück steigen die Kosten um etwa $14$ CHF pro Stück.`, r`Das nächste Stück kostet etwa $14$ CHF.`],
          c: [true] },
        { q: r`$s(t)$ ist der zurückgelegte Weg (in km) nach $t$ Stunden. Es ist $s'(2)=80$. Was bedeutet das?`,
          a: [r`Nach $2$ h fährt man in diesem Moment $80\,\frac{\text{km}}{\text{h}}$.`, r`Nach $2$ h hat man $80$ km zurückgelegt.`, r`In den ersten $2$ h fährt man im Durchschnitt $80\,\frac{\text{km}}{\text{h}}$.`, r`Für $2$ km braucht man $80$ h.`],
          f: [r`Der Weg nach $2$ h wäre $s(2)$; $s'(2)$ ist eine Geschwindigkeit in km/h.`, r`Die Durchschnittsgeschwindigkeit wäre $\frac{s(2)-s(0)}{2}$; die Ableitung ist die Momentangeschwindigkeit.`, r`$t$ ist die Zeit in Stunden und $s$ der Weg in km; $s'(2)$ ist die Geschwindigkeit nach $2$ Stunden.`],
          s: [r`$s'(t)$: Momentangeschwindigkeit in km/h.`, r`$t=2$: nach zwei Stunden.`, r`In diesem Moment $80\,\frac{\text{km}}{\text{h}}$.`],
          c: [true] },

        { q: r`Welche Ableitung hat $f(x)=|x|$ an der Stelle $0$?`,
          a: [r`keine: von rechts ist die Sekantensteigung $1$, von links $-1$`, r`$f'(0)=0$`, r`$f'(0)=1$`, r`$f'(0)=-1$`],
          f: [r`Der Graph hat bei $0$ einen Knick, keine waagrechte Tangente; die Sekanten haben die Steigung $1$ oder $-1$.`, r`$1$ erhält man nur von rechts ($h>0$); von links ergibt sich $-1$, also kein eindeutiger Grenzwert.`, r`$-1$ erhält man nur von links ($h<0$); von rechts ergibt sich $1$, also kein eindeutiger Grenzwert.`],
          s: [r`$h>0$: $\frac{|h|}{h}=1$.`, r`$h<0$: $\frac{|h|}{h}=-1$.`, r`Kein Grenzwert: $f$ ist bei $0$ nicht ableitbar (Knick).`],
          c: [Math.abs(1e-6) / 1e-6 === 1 && Math.abs(-1e-6) / -1e-6 === -1] },
        { q: r`Bei einer Abschnittskontrolle (Höchstgeschwindigkeit $80\,\frac{\text{km}}{\text{h}}$) misst man für ein Auto die Durchschnittsgeschwindigkeit $80\,\frac{\text{km}}{\text{h}}$. Jemand sagt: «Also ist das Auto nie zu schnell gefahren.» Was ist dazu zu sagen?`,
          a: [r`Falsch: Der Durchschnitt sagt nichts über die Geschwindigkeit in jedem Moment.`, r`Richtig.`, r`Falsch: Das Auto ist sicher zu schnell gefahren.`, r`Falsch: Das Auto ist überall genau $80\,\frac{\text{km}}{\text{h}}$ gefahren.`],
          f: [r`Das Auto kann zeitweise schneller und zeitweise langsamer gefahren sein und trotzdem den Durchschnitt $80$ haben.`, r`Es kann auch überall genau $80$ gefahren sein; aus dem Durchschnitt folgt keine Übertretung.`, r`Auch das folgt nicht: Der Durchschnitt $80$ ist mit vielen verschiedenen Geschwindigkeitsverläufen vereinbar.`],
          s: [r`Durchschnittliche Geschwindigkeit: mittlere Änderungsrate.`, r`Geschwindigkeit in einem Moment: Ableitung.`, r`Aus dem Durchschnitt folgt nichts über einzelne Momente.`],
          c: [true] }
      ]
    },

    // ───────────────────────── Kapitel «Die Ableitungsfunktion – graphisches Ableiten» ─────────────────────────
    ga: {
      goal: r`Du skizzierst zu einem Graphen den Graphen der Ableitung, liest Extrema am Vorzeichenwechsel ab und kennst die Ableitungen einfacher Potenzen.`,
      view: 'gr',
      ks: [r`$f$ steigt oder fällt: Vorzeichen von $f'$`, r`Hoch- und Tiefpunkt: Vorzeichenwechsel von $f'$`, r`Terrassenpunkt und Gerade`, r`Ableitung von $x^2$ und $x^3$`, r`Typische Fehler beim graphischen Ableiten`],
      us: [r`Tabelle «Graphisches Ableiten», Zeilen 1 und 2`, r`Tabelle «Graphisches Ableiten», Zeilen 3 und 4`, r`Tabelle «Graphisches Ableiten», Zeilen 3 und 6`, r`Theorie «Herleitung der Ableitung einiger Grundfunktionen»`, r`Einstieg «Graphen-Memory» und Übungen «Graphisches Ableiten»`],
      qs: [
        { q: r`Der Graph von $f$ steigt im Intervall $]-\infty, -1[$. Wo liegt dort der Graph von $f'$?`,
          a: [r`oberhalb der $x$-Achse`, r`unterhalb der $x$-Achse`, r`auf der $x$-Achse`, r`Das lässt sich nicht sagen.`],
          f: [r`Unterhalb der $x$-Achse liegt $f'$ dort, wo $f$ fällt; steigend heisst $f'>0$.`, r`Auf der $x$-Achse ($f'=0$) hätte $f$ waagrechte Tangenten; hier steigt $f$ aber.`, r`Steigt $f$, sind alle Tangentensteigungen positiv; das Vorzeichen von $f'$ steht also fest.`],
          s: [r`$f'(x)$ ist die Steigung von $f$ bei $x$.`, r`$f$ steigt: Steigung positiv.`, r`$f'>0$: oberhalb der $x$-Achse.`],
          c: [true] },
        { q: r`Der Graph von $f$ fällt im Intervall $]-1, 1[$. Wo liegt dort der Graph von $f'$?`,
          a: [r`unterhalb der $x$-Achse`, r`oberhalb der $x$-Achse`, r`auf der $x$-Achse`, r`Das lässt sich nicht sagen.`],
          f: [r`Oberhalb der $x$-Achse liegt $f'$ dort, wo $f$ steigt; fallend heisst $f'<0$.`, r`Auf der $x$-Achse ($f'=0$) hätte $f$ waagrechte Tangenten; hier fällt $f$ aber.`, r`Fällt $f$, sind alle Tangentensteigungen negativ; das Vorzeichen von $f'$ steht also fest.`],
          s: [r`$f'(x)$ ist die Steigung von $f$ bei $x$.`, r`$f$ fällt: Steigung negativ.`, r`$f'<0$: unterhalb der $x$-Achse.`],
          c: [D(x => x ** 3 - 3 * x, 0.5) < 0] },

        { q: r`Der Graph von $f$ hat bei $x=2$ einen Hochpunkt. Was gilt für $f'$ bei $x=2$?`,
          a: [r`Nullstelle mit Vorzeichenwechsel von $+$ nach $-$`, r`Nullstelle mit Vorzeichenwechsel von $-$ nach $+$`, r`ein Hochpunkt`, r`Nullstelle ohne Vorzeichenwechsel`],
          f: [r`Von $-$ nach $+$ heisst: erst fallen, dann steigen; das ist ein Tiefpunkt.`, r`$f'$ hat an dieser Stelle den Wert $0$; ein Hochpunkt von $f$ wird zu einer Nullstelle von $f'$.`, r`Ohne Vorzeichenwechsel steigt oder fällt $f$ auf beiden Seiten; das wäre ein Terrassenpunkt.`],
          s: [r`Links vom Hochpunkt steigt $f$: $f'>0$.`, r`Am Hochpunkt: $f'(2)=0$.`, r`Rechts fällt $f$: $f'<0$.`],
          c: [true] },
        { q: r`$f'$ hat bei $x=-1$ eine Nullstelle mit Vorzeichenwechsel von $-$ nach $+$. Was hat $f$ bei $x=-1$?`,
          a: [r`einen Tiefpunkt`, r`einen Hochpunkt`, r`einen Terrassenpunkt`, r`eine Nullstelle`],
          f: [r`Von $-$ nach $+$ heisst: erst fallen, dann steigen; das ergibt einen Tiefpunkt, keinen Hochpunkt.`, r`Bei einem Terrassenpunkt wechselt $f'$ das Vorzeichen nicht.`, r`$f'(-1)=0$ sagt nur etwas über die Steigung; der Funktionswert $f(-1)$ kann beliebig sein.`],
          s: [r`Links: $f'<0$, $f$ fällt.`, r`Rechts: $f'>0$, $f$ steigt.`, r`Tiefpunkt bei $x=-1$.`],
          c: [true] },

        { q: r`Es ist $f(x)=x^3$ und $f'(x)=3x^2$. $f'$ hat bei $0$ eine Nullstelle ohne Vorzeichenwechsel. Was hat $f$ bei $0$?`,
          a: [r`einen Terrassenpunkt`, r`einen Hochpunkt`, r`einen Tiefpunkt`, r`einen Knick`],
          f: [r`Für einen Hochpunkt müsste $f'$ von $+$ nach $-$ wechseln; $3x^2$ ist aber auf beiden Seiten positiv.`, r`Für einen Tiefpunkt müsste $f'$ von $-$ nach $+$ wechseln; $3x^2$ ist aber auf beiden Seiten positiv.`, r`$f(x)=x^3$ ist bei $0$ ableitbar ($f'(0)=0$); ein Knick hätte keine Ableitung.`],
          s: [r`$f'(0)=0$: waagrechte Tangente.`, r`$f'>0$ links und rechts: $f$ steigt weiter.`, r`Terrassenpunkt.`],
          c: [D(x => x ** 3, -0.1) > 0 && D(x => x ** 3, 0.1) > 0] },
        { q: r`Der Graph von $f$ ist eine Gerade mit Steigung $2$. Wie sieht der Graph von $f'$ aus?`,
          a: [r`eine waagrechte Gerade auf der Höhe $2$`, r`eine Gerade mit Steigung $2$`, r`die $x$-Achse`, r`eine Parabel`],
          f: [r`Eine Gerade hat überall dieselbe Steigung; $f'$ ist deshalb konstant und steigt nicht.`, r`Die $x$-Achse ($f'=0$) gehört zu einer waagrechten Geraden; hier ist die Steigung $2$.`, r`Eine Parabel als Ableitung gehört zu einer Funktion dritten Grades, nicht zu einer Geraden.`],
          s: [r`Steigung überall $2$.`, r`$f'(x)=2$ für alle $x$.`, r`Waagrechte Gerade $y=2$.`],
          c: [near(D(x => 2 * x - 5, 7), 2)] },

        { q: r`Welche Ableitung hat $f(x)=x^2$?`,
          a: [r`$f'(x)=2x$`, r`$f'(x)=x$`, r`$f'(x)=2$`, r`$f'(x)=2x^2$`],
          f: [r`Mit $f'(x)=x$ wäre $f'(1)=1$; die $h$-Methode ergibt aber $f'(1)=2$.`, r`$2$ ist die Ableitung von $2x$; die Steigung von $x^2$ hängt von $x$ ab.`, r`Der Exponent wird um $1$ kleiner: aus $x^2$ wird $x^1$, also $2x$.`],
          s: [r`$\frac{(x+h)^2-x^2}{h}=\frac{2xh+h^2}{h}=2x+h$.`, r`$h\to0$.`, r`$f'(x)=2x$.`],
          c: [near(D(x => x * x, 3), 6)] },
        { q: r`Welche Ableitung hat $f(x)=x^3$?`,
          a: [r`$f'(x)=3x^2$`, r`$f'(x)=3x$`, r`$f'(x)=x^2$`, r`$f'(x)=3x^3$`],
          f: [r`Der Exponent wird um $1$ kleiner, nicht um $2$: aus $x^3$ wird $x^2$.`, r`Der alte Exponent $3$ kommt als Faktor nach vorne; $x^2$ allein ist zu klein.`, r`Der Exponent muss um $1$ kleiner werden; $3x^3$ behält ihn unverändert.`],
          s: [r`$\frac{(x+h)^3-x^3}{h}=3x^2+3xh+h^2$.`, r`$h\to0$.`, r`$f'(x)=3x^2$.`],
          c: [near(D(x => x ** 3, 2), 12)] },

        { q: r`Jemand schreibt: «$f$ hat bei $x=1$ eine Nullstelle, also ist $f'(1)=0$.» Was ist dazu zu sagen?`,
          a: [r`Falsch: Eine Nullstelle von $f$ sagt nichts über die Steigung.`, r`Richtig.`, r`Falsch: Es ist $f'(1)=1$.`, r`Falsch: $f'(1)$ existiert nicht.`],
          f: [r`$f'(1)=0$ hiesse waagrechte Tangente; ein Graph kann die $x$-Achse auch steil schneiden.`, r`Über den Wert von $f'(1)$ sagt eine Nullstelle von $f$ nichts aus.`, r`Eine Nullstelle macht $f$ nicht unableitbar; dazu braucht es einen Knick oder Sprung.`],
          s: [r`Beispiel: $f(x)=x-1$.`, r`$f(1)=0$, aber $f'(1)=1$.`, r`Die Aussage ist falsch.`],
          c: [near(D(x => x - 1, 1), 1)] },
        { q: r`Jemand schreibt: «Wo der Graph von $f$ hoch liegt, ist auch $f'$ gross.» Was ist dazu zu sagen?`,
          a: [r`Falsch: $f'$ misst die Steigung, nicht die Höhe.`, r`Richtig.`, r`Falsch: Wo $f$ hoch liegt, ist $f'$ immer klein.`, r`Falsch: $f'$ ist immer kleiner als $f$.`],
          f: [r`Am Hochpunkt liegt $f$ am höchsten, aber gerade dort ist $f'=0$.`, r`Auch das stimmt nicht: Ein hoch liegender Graph kann sehr steil sein; die Höhe sagt nichts über $f'$.`, r`$f$ und $f'$ lassen sich so nicht vergleichen; $f'$ kann grösser oder kleiner sein.`],
          s: [r`$f'$: Steigung des Graphen.`, r`Am Hochpunkt: $f$ gross, $f'=0$.`, r`Die Aussage ist falsch.`],
          c: [true] }
      ]
    }
  };
})();
