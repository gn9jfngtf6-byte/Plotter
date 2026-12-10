// kq_quad.js — Kurzquiz zum Dossier «Quadratische Funktionen» (wird von 117_kurzquiz.js bei Bedarf geladen)
// Je Kapitel des Dossiers 10 Fragen: fünf Fragetypen (Begriff, Verfahren, Darstellungswechsel, typischer Irrtum, Anwenden), je zwei
// gleichwertige Fassungen A und B. Ein Durchgang zeigt eine Fassung (5 Fragen), der nächste Versuch die andere.
// Reihenfolge in qs: Begriff A, Begriff B, Verfahren A, Verfahren B, Darstellung A, B, Irrtum A, B, Anwenden A, B.
// Eine Frage: { q, a, f, s, pic, ord }
//   q    Frage (Formeln in $…$)
//   a    Antworten; die ERSTE ist die richtige (angezeigt wird gemischt; mit ord: true nach dem Text geordnet)
//   f    zu jeder falschen Antwort (a[1], a[2], …) die Rückmeldung: welcher Denkfehler vermutlich dahintersteckt
//   s    Musterlösung, Schritt für Schritt
//   pic  Bild: { x: [x0, x1], y: [y0, y1], c: [{ p: Koeffizienten (höchste Potenz zuerst), n: Beschriftung }], pts: [[x, y, Name]] }
// Je Kapitel: goal (Lernziel), view (passende Ansicht in J√10), ks (was der Fragetyp hier prüft), us (Übungen im Dossier dazu).
// Alle Zahlen sind mit tr/kq106_check.py nachgerechnet.
(function () {
  const r = String.raw;
  (window.KQ_DATA = window.KQ_DATA || {}).quad = {

    // ───────────────────────── Kapitel «Die Normalparabel» ─────────────────────────
    np: {
      goal: r`Du kennst die Normalparabel und den Einfluss des Faktors $a$ in $f(x)=ax^2$.`,
      view: 'par',
      ks: [r`Eigenschaften der Normalparabel`, r`Faktor $a$ aus einem Punkt bestimmen`, r`Graph und Faktor $a$ zuordnen`, r`Negative Zahlen quadrieren`, r`Quadratisches Wachstum deuten`],
      us: [r`Einstieg a) und die Übung «Liegt der Punkt auf der Normalparabel?»`, r`Übung «Bestimmen Sie $a$ so, dass die Parabel durch den Punkt geht»`, r`Einstieg b) und die Übung «Zeichnen Sie $f_1$ bis $f_4$»`, r`Übung «Finden Sie den Fehler» und die Übung «Ergänzen Sie die fehlende Koordinate»`, r`Übung mit Stern (Seitenlänge verdoppeln und verdreifachen)`],
      qs: [
        { q: r`Welche Aussage über die Normalparabel $y=x^2$ stimmt?`,
          a: [r`Sie ist symmetrisch zur $y$-Achse, ihr Scheitelpunkt ist $S(0\,|\,0)$.`, r`Sie ist symmetrisch zur $x$-Achse, ihr Scheitelpunkt ist $S(0\,|\,0)$.`, r`Zwischen zwei benachbarten Gitterpunkten verläuft sie gerade.`, r`Sie geht durch die Punkte $(2\,|\,4)$ und $(-2\,|\,-4)$.`],
          f: [r`Bei einer Symmetrie zur $x$-Achse läge zu jedem Punkt ein zweiter unterhalb der $x$-Achse. Die Normalparabel hat aber keine negativen $y$-Werte. Gespiegelt wird an der $y$-Achse, weil $(-2)^2=2^2$ ist.`, r`Die Parabel ist überall gekrümmt. Beispiel: Die Mitte der Strecke von $(1\,|\,1)$ nach $(3\,|\,9)$ ist $(2\,|\,5)$, die Parabel geht aber durch $(2\,|\,4)$.`, r`Vermutlich hast du $(-2)^2=-4$ gerechnet. Minus mal Minus gibt Plus: $(-2)^2=4$. Unter der $x$-Achse liegt kein Punkt der Normalparabel.`],
          s: [r`Wertetabelle: Zu $x=-2,\,-1,\,0,\,1,\,2$ gehört $y=4,\,1,\,0,\,1,\,4$.`, r`Zu $x$ und $-x$ gehört derselbe $y$-Wert: Die Parabel ist symmetrisch zur $y$-Achse.`, r`Der kleinste Wert ist $0$ bei $x=0$: Scheitelpunkt $S(0\,|\,0)$.`] },
        { q: r`Was gilt für jeden Punkt $(x\,|\,y)$ der Normalparabel $y=x^2$?`,
          a: [r`Auch der Punkt $(-x\,|\,y)$ liegt auf der Parabel.`, r`Auch der Punkt $(2x\,|\,2y)$ liegt auf der Parabel.`, r`Auch der Punkt $(x\,|\,-y)$ liegt auf der Parabel.`, r`Der Punkt liegt höher als der Punkt $(1\,|\,1)$.`],
          f: [r`Das würde für eine Gerade durch den Ursprung gelten. Bei der Parabel gilt $(2x)^2=4x^2$: Verdoppelt man $x$, so wird $y$ viermal so gross.`, r`Das wäre eine Symmetrie zur $x$-Achse. Die Normalparabel hat aber keine negativen $y$-Werte, weil ein Quadrat nie negativ ist.`, r`Der tiefste Punkt ist der Scheitelpunkt $S(0\,|\,0)$. Zwischen $x=-1$ und $x=1$ liegen die Punkte tiefer als $(1\,|\,1)$, zum Beispiel $(0.5\,|\,0.25)$.`],
          s: [r`Es ist $(-x)^2=x^2$. Zu $x$ und $-x$ gehört also derselbe $y$-Wert.`, r`Darum liegt mit $(x\,|\,y)$ auch $(-x\,|\,y)$ auf der Parabel: Sie ist symmetrisch zur $y$-Achse.`, r`Beispiel: $(3\,|\,9)$ und $(-3\,|\,9)$.`] },

        { q: r`Die Parabel $y=ax^2$ geht durch den Punkt $P(2\,|\,12)$. Wie gross ist $a$?`,
          a: [r`$a=3$`, r`$a=6$`, r`$a=48$`, r`$a=\frac13$`],
          f: [r`Vermutlich hast du $12:2$ gerechnet. Eingesetzt wird aber $x^2=2^2=4$, also $12=a\cdot4$.`, r`Vermutlich hast du $12\cdot4$ gerechnet. Aus $12=a\cdot4$ folgt $a=12:4$.`, r`Vermutlich hast du $4:12$ gerechnet. Aus $12=a\cdot4$ folgt $a=12:4=3$.`],
          s: [r`Punkt einsetzen: $12=a\cdot2^2$.`, r`$12=4a$, also $a=3$.`, r`Kontrolle: $3\cdot2^2=12$.`] },
        { q: r`Die Parabel $y=ax^2$ geht durch den Punkt $P(-3\,|\,18)$. Wie gross ist $a$?`,
          a: [r`$a=2$`, r`$a=-6$`, r`$a=-2$`, r`$a=162$`],
          f: [r`Vermutlich hast du $18:(-3)$ gerechnet. Eingesetzt wird aber $x^2=(-3)^2=9$, also $18=a\cdot9$.`, r`Vermutlich hast du $(-3)^2=-9$ gerechnet. Minus mal Minus gibt Plus: $(-3)^2=9$.`, r`Vermutlich hast du $18\cdot9$ gerechnet. Aus $18=a\cdot9$ folgt $a=18:9$.`],
          s: [r`Punkt einsetzen: $18=a\cdot(-3)^2$.`, r`$18=9a$, also $a=2$.`, r`Kontrolle: $2\cdot(-3)^2=2\cdot9=18$.`] },

        { q: r`Welche Kurve ist der Graph von $f(x)=\frac12x^2$?`, ord: true,
          pic: { x: [-4, 4], y: [-5, 5], c: [{ p: [2, 0, 0], n: '1' }, { p: [0.5, 0, 0], n: '2' }, { p: [-0.5, 0, 0], n: '3' }, { p: [-2, 0, 0], n: '4' }] },
          a: [r`Kurve 2`, r`Kurve 1`, r`Kurve 3`, r`Kurve 4`],
          f: [r`Kurve 1 geht durch $(1\,|\,2)$, sie gehört zu $2x^2$ und ist schmaler als die Normalparabel. Ein Faktor zwischen $0$ und $1$ macht die Parabel breiter.`, r`Kurve 3 ist nach unten offen, ihr Faktor ist negativ. Die Breite stimmt, die Öffnung nicht: $a=\frac12$ ist positiv.`, r`Kurve 4 ist nach unten offen und schmal, sie gehört zu $-2x^2$. Bei $a=\frac12$ ist die Parabel nach oben offen und breit.`],
          s: [r`$a=\frac12$ ist positiv: Die Parabel ist nach oben offen. Es bleiben die Kurven 1 und 2.`, r`$|a|<1$: Die Parabel ist breiter als die Normalparabel.`, r`Kontrolle mit einem Punkt: $f(2)=\frac12\cdot4=2$. Durch $(2\,|\,2)$ geht Kurve 2.`] },
        { q: r`Welche Kurve ist der Graph von $f(x)=-2x^2$?`, ord: true,
          pic: { x: [-4, 4], y: [-5, 5], c: [{ p: [-0.5, 0, 0], n: '1' }, { p: [2, 0, 0], n: '2' }, { p: [-2, 0, 0], n: '3' }, { p: [0.5, 0, 0], n: '4' }] },
          a: [r`Kurve 3`, r`Kurve 1`, r`Kurve 2`, r`Kurve 4`],
          f: [r`Kurve 1 ist nach unten offen, aber breiter als die Normalparabel: Sie gehört zu $-\frac12x^2$. Bei $|a|=2$ ist die Parabel schmaler.`, r`Kurve 2 ist schmal, aber nach oben offen: Sie gehört zu $2x^2$. Das Minus spiegelt die Parabel an der $x$-Achse.`, r`Kurve 4 ist nach oben offen und breit, sie gehört zu $\frac12x^2$. Bei $a=-2$ ist die Parabel nach unten offen und schmal.`],
          s: [r`$a=-2$ ist negativ: Die Parabel ist nach unten offen. Es bleiben die Kurven 1 und 3.`, r`$|a|>1$: Die Parabel ist schmaler als die Normalparabel.`, r`Kontrolle mit einem Punkt: $f(1)=-2\cdot1=-2$. Durch $(1\,|\,-2)$ geht Kurve 3.`] },

        { q: r`Jemand rechnet für $f(x)=x^2$: «$f(-3)=-3^2=-9$». Was ist dazu zu sagen?`,
          a: [r`Falsch: Die ganze Zahl $-3$ wird quadriert, $f(-3)=(-3)^2=9$.`, r`Richtig: Das Minus bleibt beim Quadrieren erhalten.`, r`Falsch: Quadrieren verdoppelt die Zahl, $f(-3)=-6$.`, r`Falsch: Für negative $x$ ist $f(x)=x^2$ nicht definiert.`],
          f: [r`$-3^2$ bedeutet $-(3^2)=-9$. Eingesetzt wird aber die Zahl $-3$ als Ganzes, darum braucht es die Klammer: $(-3)\cdot(-3)=9$.`, r`Quadrieren heisst, die Zahl mit sich selbst zu multiplizieren, nicht mit $2$: $(-3)^2=(-3)\cdot(-3)=9$.`, r`Jede Zahl lässt sich quadrieren, auch eine negative. Der Graph hat darum auch links der $y$-Achse Punkte, zum Beispiel $(-3\,|\,9)$.`],
          s: [r`Für $x$ wird $-3$ eingesetzt, mit Klammer: $f(-3)=(-3)^2$.`, r`$(-3)\cdot(-3)=9$.`, r`Kontrolle am Graphen: Die Normalparabel hat keine negativen $y$-Werte.`] },
        { q: r`Jemand ergänzt den Punkt $(-4\,|\,\ldots)$ auf der Normalparabel $y=x^2$ zu $(-4\,|\,-16)$. Was ist dazu zu sagen?`,
          a: [r`Falsch: $(-4)^2=16$, der Punkt ist $(-4\,|\,16)$.`, r`Richtig: Links der $y$-Achse sind die $y$-Werte negativ.`, r`Falsch: Quadrieren verdoppelt die Zahl, der Punkt ist $(-4\,|\,-8)$.`, r`Falsch: Zu $x=-4$ gibt es keinen Punkt auf der Normalparabel.`],
          f: [r`Links der $y$-Achse ist $x$ negativ, nicht $y$. Beim Quadrieren gibt Minus mal Minus Plus: $(-4)\cdot(-4)=16$.`, r`Quadrieren heisst, die Zahl mit sich selbst zu multiplizieren, nicht mit $2$: $(-4)^2=(-4)\cdot(-4)=16$.`, r`Jede Zahl lässt sich quadrieren, auch eine negative. Zu $x=-4$ gehört der Punkt $(-4\,|\,16)$, gleich hoch wie $(4\,|\,16)$.`],
          s: [r`Für $x$ wird $-4$ eingesetzt, mit Klammer: $y=(-4)^2$.`, r`$(-4)\cdot(-4)=16$, der Punkt ist $(-4\,|\,16)$.`, r`Kontrolle mit der Symmetrie: $(4\,|\,16)$ liegt auf der Parabel, also auch $(-4\,|\,16)$.`] },

        { q: r`Ein quadratisches Blech hat die Seitenlänge $x$ und die Fläche $A(x)=x^2$. Die Seitenlänge wird verdreifacht. Wie ändert sich die Fläche?`,
          a: [r`Sie wird $9$-mal so gross.`, r`Sie wird $3$-mal so gross.`, r`Sie wird $6$-mal so gross.`, r`Sie wird um $9$ grösser.`],
          f: [r`Das wäre bei einem linearen Zusammenhang so. Hier wird der Faktor $3$ mitquadriert: $(3x)^2=9x^2$.`, r`Vermutlich hast du $3\cdot2$ gerechnet. Der Faktor $3$ wird quadriert, nicht verdoppelt: $(3x)^2=3^2\cdot x^2$.`, r`Die Fläche wächst um einen Faktor, nicht um einen festen Betrag. Beispiel: Aus $x=2$ wird $6$, die Fläche wächst von $4$ auf $36$.`],
          s: [r`Neue Seitenlänge $3x$, neue Fläche $A(3x)=(3x)^2$.`, r`$(3x)^2=9x^2=9\cdot A(x)$.`, r`Beispiel: $x=2$ gibt die Fläche $4$, $x=6$ gibt $36=9\cdot4$.`] },
        { q: r`Ein Stein fällt in $t$ Sekunden etwa $s(t)=5t^2$ Meter tief. Wie ändert sich die Fallstrecke, wenn die Zeit verdoppelt wird?`,
          a: [r`Sie wird $4$-mal so gross.`, r`Sie wird $2$-mal so gross.`, r`Sie wird $10$-mal so gross.`, r`Sie wird um $4$ Meter grösser.`],
          f: [r`Das wäre bei einem linearen Zusammenhang so. Hier wird der Faktor $2$ mitquadriert: $5\cdot(2t)^2=4\cdot5t^2$.`, r`Vermutlich hast du $5\cdot2$ gerechnet. Der Faktor $5$ steht vorher und nachher in der Formel, er ändert das Verhältnis nicht.`, r`Die Strecke wächst um einen Faktor, nicht um einen festen Betrag. Beispiel: $s(1)=5$ und $s(2)=20$.`],
          s: [r`Neue Zeit $2t$, neue Strecke $s(2t)=5\cdot(2t)^2$.`, r`$5\cdot4t^2=4\cdot5t^2=4\cdot s(t)$.`, r`Beispiel: $s(1)=5$ und $s(2)=20=4\cdot5$.`] }
      ]
    },

    // ───────────────────────── Kapitel «Verschieben: die Scheitelpunktsform» ─────────────────────────
    sp: {
      goal: r`Du kannst verschobene Parabeln in der Scheitelpunktsform angeben und von Hand zeichnen.`,
      view: 'par',
      ks: [r`Scheitelpunkt aus der Scheitelpunktsform ablesen`, r`Scheitelpunktsform zu einem Scheitelpunkt angeben`, r`Gleichung zu einem Graphen finden`, r`Von Hand zeichnen: Schritte mit $a$`, r`Faktor $a$ aus Scheitelpunkt und Punkt bestimmen`],
      us: [r`Einstieg b) und die Übung «Geben Sie den Scheitelpunkt an»`, r`Übung «Die Parabel wird so verschoben, dass ihr Scheitelpunkt bei $S$ liegt»`, r`Übung, in der die Gleichungen zu gezeichneten Parabeln abgelesen werden`, r`Merke «Parabel von Hand zeichnen» und die Übung zum Zeichnen`, r`Übung «Bestimmen Sie die Gleichung der Parabel mit dem Scheitelpunkt $S$, die durch $P$ geht»`],
      qs: [
        { q: r`Wo liegt der Scheitelpunkt von $f(x)=(x-3)^2+2$?`,
          a: [r`$S(3\,|\,2)$`, r`$S(-3\,|\,2)$`, r`$S(2\,|\,3)$`, r`$S(3\,|\,-2)$`],
          f: [r`Du hast das Vorzeichen aus der Klammer übernommen. Frage dich: Für welches $x$ ist die Klammer null? Für $x=3$. Dort ist $f$ am kleinsten.`, r`Die Koordinaten sind vertauscht. Die Zahl in der Klammer gehört zur $x$-Richtung, die Zahl dahinter zur $y$-Richtung.`, r`Nur in der Klammer kehrt sich das Vorzeichen um. Die Zahl hinter der Klammer wird direkt abgelesen: $+2$ heisst $2$ nach oben.`],
          s: [r`Scheitelpunktsform $f(x)=a(x-v)^2+h$ mit $S(v\,|\,h)$.`, r`Die Klammer $(x-3)$ ist null für $x=3$, also $v=3$.`, r`Hinter der Klammer steht $h=2$. Also $S(3\,|\,2)$, Kontrolle: $f(3)=0+2=2$.`] },
        { q: r`Wo liegt der Scheitelpunkt von $f(x)=-2(x+1)^2+4$?`,
          a: [r`$S(-1\,|\,4)$`, r`$S(1\,|\,4)$`, r`$S(-1\,|\,-4)$`, r`$S(-2\,|\,4)$`],
          f: [r`Du hast das Vorzeichen aus der Klammer übernommen. Frage dich: Für welches $x$ ist die Klammer null? Für $x=-1$, denn $(x+1)=(x-(-1))$.`, r`Das Minus vor der $2$ gehört zum Faktor $a$: Es sagt, dass die Parabel nach unten offen ist. Die Höhe $h=4$ wird direkt abgelesen.`, r`Die $-2$ vor der Klammer ist der Faktor $a$ (Öffnung und Breite), nicht die Verschiebung. Die Verschiebung steht in der Klammer.`],
          s: [r`Scheitelpunktsform $f(x)=a(x-v)^2+h$ mit $S(v\,|\,h)$.`, r`Die Klammer $(x+1)$ ist null für $x=-1$, also $v=-1$.`, r`Hinter der Klammer steht $h=4$. Also $S(-1\,|\,4)$, Kontrolle: $f(-1)=0+4=4$.`] },

        { q: r`Die Normalparabel wird so verschoben, dass ihr Scheitelpunkt bei $S(-3\,|\,2)$ liegt. Wie lautet die Gleichung?`,
          a: [r`$y=(x+3)^2+2$`, r`$y=(x-3)^2+2$`, r`$y=(x+2)^2-3$`, r`$y=x^2-3x+2$`],
          f: [r`In der Klammer steht $x-v$. Mit $v=-3$ wird daraus $x-(-3)=x+3$. Deine Parabel hat den Scheitelpunkt $S(3\,|\,2)$.`, r`Die Koordinaten sind vertauscht und die Vorzeichen stimmen nicht: Deine Parabel hat den Scheitelpunkt $S(-2\,|\,-3)$.`, r`Die Koordinaten des Scheitelpunkts sind nicht die Zahlen $b$ und $c$ der Standardform. Sie werden in die Scheitelpunktsform $y=(x-v)^2+h$ eingesetzt.`],
          s: [r`Scheitelpunktsform: $y=a(x-v)^2+h$, hier $a=1$ (Normalparabel), $v=-3$, $h=2$.`, r`Einsetzen: $y=(x-(-3))^2+2=(x+3)^2+2$.`, r`Kontrolle: Für $x=-3$ ist die Klammer null und $y=2$.`] },
        { q: r`Die Parabel $y=2x^2$ wird so verschoben, dass ihr Scheitelpunkt bei $S(3\,|\,-1)$ liegt. Wie lautet die Gleichung?`,
          a: [r`$y=2(x-3)^2-1$`, r`$y=2(x+3)^2-1$`, r`$y=(x-3)^2-1$`, r`$y=2x^2+3x-1$`],
          f: [r`In der Klammer steht $x-v$. Mit $v=3$ ist das $x-3$. Deine Parabel hat den Scheitelpunkt $S(-3\,|\,-1)$.`, r`Der Scheitelpunkt stimmt, aber der Faktor $a=2$ fehlt. Verschieben ändert die Form nicht: Die Parabel bleibt so schmal wie $2x^2$.`, r`Die Koordinaten des Scheitelpunkts sind nicht die Zahlen $b$ und $c$ der Standardform. Sie werden in die Scheitelpunktsform $y=a(x-v)^2+h$ eingesetzt.`],
          s: [r`Scheitelpunktsform: $y=a(x-v)^2+h$, hier $a=2$, $v=3$, $h=-1$.`, r`Einsetzen: $y=2(x-3)^2-1$.`, r`Kontrolle: Für $x=3$ ist die Klammer null und $y=-1$.`] },

        { q: r`Welche Gleichung gehört zum Graphen?`,
          pic: { x: [-2, 6], y: [-4, 5], c: [{ p: [1, -4, 1] }], pts: [[2, -3, 'S']] },
          a: [r`$y=(x-2)^2-3$`, r`$y=(x+2)^2-3$`, r`$y=(x-2)^2+3$`, r`$y=-(x-2)^2-3$`],
          f: [r`Der Scheitelpunkt liegt bei $x=2$, rechts der $y$-Achse. Dazu gehört die Klammer $(x-2)$. Mit $(x+2)$ läge er bei $x=-2$.`, r`Der Scheitelpunkt liegt $3$ unter der $x$-Achse, also $h=-3$. Mit $+3$ läge er oberhalb.`, r`Das Minus vor der Klammer würde die Parabel nach unten öffnen. Im Bild ist sie nach oben offen, also $a>0$.`],
          s: [r`Scheitelpunkt ablesen: $S(2\,|\,-3)$, also $v=2$ und $h=-3$.`, r`Vom Scheitelpunkt $1$ zur Seite und $1$ nach oben: Die Form ist die der Normalparabel, $a=1$.`, r`$y=(x-2)^2-3$. Kontrolle: $x=0$ gibt $4-3=1$, das passt zum Bild.`] },
        { q: r`Welche Gleichung gehört zum Graphen?`,
          pic: { x: [-5, 3], y: [-3, 5], c: [{ p: [-1, -2, 3] }], pts: [[-1, 4, 'S']] },
          a: [r`$y=-(x+1)^2+4$`, r`$y=-(x-1)^2+4$`, r`$y=-(x+1)^2-4$`, r`$y=(x+1)^2+4$`],
          f: [r`Der Scheitelpunkt liegt bei $x=-1$, links der $y$-Achse. Dazu gehört die Klammer $(x+1)$. Mit $(x-1)$ läge er bei $x=1$.`, r`Der Scheitelpunkt liegt $4$ über der $x$-Achse, also $h=+4$. Das Minus vor der Klammer gehört zur Öffnung, nicht zur Höhe.`, r`Ohne Minus vor der Klammer wäre die Parabel nach oben offen. Im Bild ist sie nach unten offen, also $a<0$.`],
          s: [r`Scheitelpunkt ablesen: $S(-1\,|\,4)$, also $v=-1$ und $h=4$.`, r`Vom Scheitelpunkt $1$ zur Seite und $1$ nach unten: nach unten offen, $a=-1$.`, r`$y=-(x+1)^2+4$. Kontrolle: $x=0$ gibt $-1+4=3$, das passt zum Bild.`] },

        { q: r`Jemand zeichnet $f(x)=2(x-1)^2-3$ so: Scheitelpunkt $S(1\,|\,-3)$, von dort $1$ zur Seite und $1$ nach oben, $2$ zur Seite und $4$ nach oben. Was ist falsch?`,
          a: [r`Die Schritte nach oben: Mit $a=2$ sind es $2$ und $8$.`, r`Der Scheitelpunkt: Richtig ist $S(-1\,|\,-3)$.`, r`Die Schritte nach oben: Es sind immer doppelt so viele wie zur Seite, also $2$ und $4$.`, r`Nichts, so entsteht der richtige Graph.`],
          f: [r`Der Scheitelpunkt stimmt: Die Klammer $(x-1)$ ist null für $x=1$. Der Fehler liegt bei den Schritten, dort fehlt der Faktor $a=2$.`, r`Die Schritte der Normalparabel sind $1$, $4$, $9$ (die Quadrate). Sie werden mit $a$ multipliziert: $2\cdot1=2$ und $2\cdot4=8$.`, r`Die Schritte $1$ und $4$ gehören zur Normalparabel. Hier ist $a=2$, die Parabel ist schmaler. Kontrolle: $f(2)=2\cdot1-3=-1$, also $2$ über dem Scheitelpunkt.`],
          s: [r`Scheitelpunkt $S(1\,|\,-3)$ eintragen.`, r`Von $S$ aus: $1$ zur Seite und $a\cdot1=2$ nach oben, $2$ zur Seite und $a\cdot4=8$ nach oben.`, r`Kontrolle: $f(3)=2\cdot2^2-3=5$, das ist $8$ über dem Scheitelpunkt.`] },
        { q: r`Jemand zeichnet $f(x)=-\frac12(x+2)^2+1$ so: Scheitelpunkt $S(-2\,|\,1)$, von dort $2$ zur Seite und $4$ nach unten. Was ist falsch?`,
          a: [r`Der Schritt nach unten: Mit $a=-\frac12$ sind es $2$.`, r`Der Scheitelpunkt: Richtig ist $S(2\,|\,1)$.`, r`Die Richtung: Es geht $4$ nach oben statt nach unten.`, r`Nichts, so entsteht der richtige Graph.`],
          f: [r`Der Scheitelpunkt stimmt: Die Klammer $(x+2)$ ist null für $x=-2$. Der Fehler liegt beim Schritt, dort fehlt der Faktor $\frac12$.`, r`$a$ ist negativ, die Parabel ist nach unten offen: Die Richtung stimmt. Aber die Länge des Schritts ist $\frac12\cdot4=2$, nicht $4$.`, r`$4$ nach unten gehört zu $-(x+2)^2+1$. Hier ist $|a|=\frac12$, die Parabel ist breiter. Kontrolle: $f(0)=-\frac12\cdot4+1=-1$, also $2$ unter dem Scheitelpunkt.`],
          s: [r`Scheitelpunkt $S(-2\,|\,1)$ eintragen.`, r`Von $S$ aus $2$ zur Seite: Schritt der Normalparabel $4$, mal $a=-\frac12$ gibt $-2$, also $2$ nach unten.`, r`Kontrolle: $f(0)=-\frac12\cdot2^2+1=-1$, das ist $2$ unter dem Scheitelpunkt.`] },

        { q: r`Ein Wasserstrahl hat seinen höchsten Punkt bei $S(2\,|\,3)$ und geht durch $P(4\,|\,1)$. Seine Bahn ist $y=a(x-2)^2+3$. Wie gross ist $a$?`,
          a: [r`$a=-\frac12$`, r`$a=\frac12$`, r`$a=-1$`, r`$a=-\frac1{18}$`],
          f: [r`Vermutlich ein Vorzeichenfehler: $1-3=-2$, nicht $2$. Kontrolle am Sachverhalt: Ein höchster Punkt heisst nach unten offen, also $a<0$.`, r`Vermutlich hast du die Klammer nicht quadriert: $(4-2)^2=4$, nicht $2$. Dann ist $-2=4a$.`, r`Vermutlich hast du $(4+2)^2=36$ gerechnet. In der Klammer steht $x-2$, also $(4-2)^2=4$.`],
          s: [r`$P$ einsetzen: $1=a\cdot(4-2)^2+3$.`, r`$1=4a+3$, also $4a=-2$ und $a=-\frac12$.`, r`Kontrolle: $-\frac12\cdot4+3=1$.`] },
        { q: r`Ein Kabel hat seinen tiefsten Punkt bei $S(3\,|\,2)$ und geht durch $P(1\,|\,4)$. Seine Form ist $y=a(x-3)^2+2$. Wie gross ist $a$?`,
          a: [r`$a=\frac12$`, r`$a=\frac32$`, r`$a=-1$`, r`$a=\frac18$`],
          f: [r`Vermutlich hast du $4+2=6$ gerechnet. Die $2$ wird auf die andere Seite gebracht, also abgezogen: $4-2=2$.`, r`Vermutlich hast du die Klammer nicht quadriert: $(1-3)^2=4$, nicht $-2$. Kontrolle am Sachverhalt: Ein tiefster Punkt heisst nach oben offen, also $a>0$.`, r`Vermutlich hast du $(1+3)^2=16$ gerechnet. In der Klammer steht $x-3$, also $(1-3)^2=4$.`],
          s: [r`$P$ einsetzen: $4=a\cdot(1-3)^2+2$.`, r`$4=4a+2$, also $4a=2$ und $a=\frac12$.`, r`Kontrolle: $\frac12\cdot4+2=4$.`] }
      ]
    },

    // ───────────────────────── Kapitel «Standardform und Scheitelpunktsform» ─────────────────────────
    ss: {
      goal: r`Du kannst zwischen Standardform und Scheitelpunktsform umrechnen (quadratisches Ergänzen).`,
      view: 'vtx',
      ks: [r`Was die beiden Formen direkt zeigen`, r`Quadratisch ergänzen`, r`Standardform zu einem Graphen finden`, r`Ergänzte Zahl wieder abziehen`, r`Scheitelpunkt mit $v=-\frac{b}{2a}$ und $h=f(v)$`],
      us: [r`Einstieg a)`, r`Einstieg b) und die Übung «Bestimmen Sie die Scheitelpunktsform durch quadratisches Ergänzen»`, r`Übung «Schreiben Sie in der Standardform»`, r`Übung «Finden Sie den Fehler» und Einstieg c)`, r`Übung «Bestimmen Sie den Scheitelpunkt und die Scheitelpunktsform»`],
      qs: [
        { q: r`Was liest du an der Standardform $f(x)=2x^2-12x+19$ direkt ab?`,
          a: [r`Den $y$-Achsenabschnitt: $f(0)=19$.`, r`Den Scheitelpunkt: $S(-12\,|\,19)$.`, r`Die Öffnung: nach unten, wegen $-12x$.`, r`Die Nullstellen: $-12$ und $19$.`],
          f: [r`Den Scheitelpunkt zeigt die Scheitelpunktsform. Hier ist das $f(x)=2(x-3)^2+1$ mit $S(3\,|\,1)$. Die Zahlen $b$ und $c$ sind nicht seine Koordinaten.`, r`Über die Öffnung entscheidet der Faktor $a$ vor $x^2$. Hier ist $a=2>0$: nach oben offen.`, r`Nullstellen zeigt die Nullstellenform $a(x-x_1)(x-x_2)$. In der Standardform sieht man $c=f(0)$, den $y$-Achsenabschnitt.`],
          s: [r`Für $x=0$ fallen die Glieder mit $x$ weg: $f(0)=c$.`, r`Hier: $f(0)=19$. Der Graph schneidet die $y$-Achse bei $19$.`, r`Ausserdem zeigt $a=2$: nach oben offen, schmaler als die Normalparabel.`] },
        { q: r`Was liest du an der Scheitelpunktsform $f(x)=2(x-3)^2+1$ direkt ab?`,
          a: [r`Den Scheitelpunkt: $S(3\,|\,1)$.`, r`Den $y$-Achsenabschnitt: $f(0)=1$.`, r`Die Nullstellen: $3$ und $1$.`, r`Den Scheitelpunkt: $S(-3\,|\,1)$.`],
          f: [r`Die $1$ ist die Höhe des Scheitelpunkts. Der $y$-Achsenabschnitt ist $f(0)=2\cdot(-3)^2+1=19$; ihn zeigt die Standardform.`, r`Nullstellen zeigt die Nullstellenform. Diese Parabel hat gar keine: Ihr tiefster Punkt liegt auf der Höhe $1$, über der $x$-Achse.`, r`Du hast das Vorzeichen aus der Klammer übernommen. Die Klammer $(x-3)$ ist null für $x=3$.`],
          s: [r`Scheitelpunktsform $f(x)=a(x-v)^2+h$ mit $S(v\,|\,h)$.`, r`Hier $v=3$ und $h=1$: $S(3\,|\,1)$.`, r`Ausserdem zeigt $a=2$: nach oben offen, schmaler als die Normalparabel.`] },

        { q: r`Schreibe $f(x)=x^2-6x+11$ in der Scheitelpunktsform.`,
          a: [r`$f(x)=(x-3)^2+2$`, r`$f(x)=(x-3)^2+11$`, r`$f(x)=(x-6)^2-25$`, r`$f(x)=(x+3)^2+2$`],
          f: [r`Du hast $9$ ergänzt, aber nicht wieder abgezogen. $(x-3)^2$ enthält $+9$, das im Term nicht steht: $11-9=2$.`, r`In die Klammer kommt die Hälfte der Zahl vor $x$: $6:2=3$. Kontrolle: $(x-6)^2$ gibt $-12x$, nicht $-6x$.`, r`Das Vorzeichen in der Klammer ist dasselbe wie vor $6x$: $(x-3)^2=x^2-6x+9$. Mit $(x+3)^2$ entsteht $+6x$.`],
          s: [r`Hälfte der Zahl vor $x$: $3$. Ergänzen und wieder abziehen: $x^2-6x+9-9+11$.`, r`Binomische Formel: $(x-3)^2-9+11$.`, r`$f(x)=(x-3)^2+2$, Scheitelpunkt $S(3\,|\,2)$.`] },
        { q: r`Schreibe $f(x)=x^2+8x+10$ in der Scheitelpunktsform.`,
          a: [r`$f(x)=(x+4)^2-6$`, r`$f(x)=(x+4)^2+10$`, r`$f(x)=(x+8)^2-54$`, r`$f(x)=(x-4)^2-6$`],
          f: [r`Du hast $16$ ergänzt, aber nicht wieder abgezogen. $(x+4)^2$ enthält $+16$, das im Term nicht steht: $10-16=-6$.`, r`In die Klammer kommt die Hälfte der Zahl vor $x$: $8:2=4$. Kontrolle: $(x+8)^2$ gibt $+16x$, nicht $+8x$.`, r`Das Vorzeichen in der Klammer ist dasselbe wie vor $8x$: $(x+4)^2=x^2+8x+16$. Mit $(x-4)^2$ entsteht $-8x$.`],
          s: [r`Hälfte der Zahl vor $x$: $4$. Ergänzen und wieder abziehen: $x^2+8x+16-16+10$.`, r`Binomische Formel: $(x+4)^2-16+10$.`, r`$f(x)=(x+4)^2-6$, Scheitelpunkt $S(-4\,|\,-6)$.`] },

        { q: r`Welche Gleichung in der Standardform gehört zum Graphen? Tipp: Lies zuerst den Scheitelpunkt ab.`,
          pic: { x: [-3, 5], y: [-5, 4], c: [{ p: [1, -2, -3] }] },
          a: [r`$y=x^2-2x-3$`, r`$y=x^2+2x-3$`, r`$y=x^2-2x-4$`, r`$y=x^2-3$`],
          f: [r`Diese Gleichung gehört zu $(x+1)^2-4$ mit dem Scheitelpunkt bei $x=-1$. Im Bild liegt er bei $x=1$, also Klammer $(x-1)$.`, r`Die Höhe $-4$ des Scheitelpunkts ist nicht $c$. $c$ ist der $y$-Achsenabschnitt, und der Graph schneidet die $y$-Achse bei $-3$.`, r`Beim Ausmultiplizieren fehlt das mittlere Glied: $(x-1)^2=x^2-2x+1$, nicht $x^2+1$. Die Parabel $x^2-3$ hätte ihren Scheitelpunkt auf der $y$-Achse.`],
          s: [r`Scheitelpunkt ablesen: $S(1\,|\,-4)$, Form der Normalparabel: $y=(x-1)^2-4$.`, r`Ausmultiplizieren: $x^2-2x+1-4=x^2-2x-3$.`, r`Kontrolle: $c=-3$ ist der $y$-Achsenabschnitt im Bild.`] },
        { q: r`Welche Gleichung in der Standardform gehört zum Graphen? Tipp: Lies zuerst den Scheitelpunkt ab.`,
          pic: { x: [-5, 2], y: [-1, 7], c: [{ p: [1, 4, 5] }] },
          a: [r`$y=x^2+4x+5$`, r`$y=x^2-4x+5$`, r`$y=x^2+4x+1$`, r`$y=x^2+5$`],
          f: [r`Diese Gleichung gehört zu $(x-2)^2+1$ mit dem Scheitelpunkt bei $x=2$. Im Bild liegt er bei $x=-2$, also Klammer $(x+2)$.`, r`Die Höhe $1$ des Scheitelpunkts ist nicht $c$. $c$ ist der $y$-Achsenabschnitt, und der Graph schneidet die $y$-Achse bei $5$.`, r`Beim Ausmultiplizieren fehlt das mittlere Glied: $(x+2)^2=x^2+4x+4$, nicht $x^2+4$. Die Parabel $x^2+5$ hätte ihren Scheitelpunkt auf der $y$-Achse.`],
          s: [r`Scheitelpunkt ablesen: $S(-2\,|\,1)$, Form der Normalparabel: $y=(x+2)^2+1$.`, r`Ausmultiplizieren: $x^2+4x+4+1=x^2+4x+5$.`, r`Kontrolle: $c=5$ ist der $y$-Achsenabschnitt im Bild.`] },

        { q: r`Jemand formt um: «$x^2-6x+4=(x-3)^2+4$». Was ist dazu zu sagen?`,
          a: [r`Falsch: Die ergänzte $9$ fehlt, richtig ist $(x-3)^2-5$.`, r`Falsch: In die Klammer gehört $6$, richtig ist $(x-6)^2+4$.`, r`Falsch: Das Vorzeichen stimmt nicht, richtig ist $(x+3)^2+4$.`, r`Richtig: Ausmultipliziert entsteht wieder $x^2-6x+4$.`],
          f: [r`In die Klammer kommt die Hälfte der Zahl vor $x$, also $3$. Das stimmt in der Umformung. Der Fehler: $(x-3)^2$ bringt $+9$ mit, das wieder abgezogen werden muss.`, r`Das Vorzeichen in der Klammer stimmt: $(x-3)^2$ gibt $-6x$. Der Fehler: $(x-3)^2$ bringt $+9$ mit, das wieder abgezogen werden muss.`, r`Mach die Probe: $(x-3)^2+4=x^2-6x+9+4=x^2-6x+13$. Das sind $9$ zu viel.`],
          s: [r`Ergänzen und wieder abziehen: $x^2-6x+9-9+4$.`, r`$(x-3)^2-9+4=(x-3)^2-5$.`, r`Probe durch Ausmultiplizieren: $x^2-6x+9-5=x^2-6x+4$.`] },
        { q: r`Jemand formt um: «$x^2+10x+7=(x+5)^2+7$». Was ist dazu zu sagen?`,
          a: [r`Falsch: Die ergänzte $25$ fehlt, richtig ist $(x+5)^2-18$.`, r`Falsch: In die Klammer gehört $10$, richtig ist $(x+10)^2+7$.`, r`Falsch: Das Vorzeichen stimmt nicht, richtig ist $(x-5)^2+7$.`, r`Richtig: Ausmultipliziert entsteht wieder $x^2+10x+7$.`],
          f: [r`In die Klammer kommt die Hälfte der Zahl vor $x$, also $5$. Das stimmt in der Umformung. Der Fehler: $(x+5)^2$ bringt $+25$ mit, das wieder abgezogen werden muss.`, r`Das Vorzeichen in der Klammer stimmt: $(x+5)^2$ gibt $+10x$. Der Fehler: $(x+5)^2$ bringt $+25$ mit, das wieder abgezogen werden muss.`, r`Mach die Probe: $(x+5)^2+7=x^2+10x+25+7=x^2+10x+32$. Das sind $25$ zu viel.`],
          s: [r`Ergänzen und wieder abziehen: $x^2+10x+25-25+7$.`, r`$(x+5)^2-25+7=(x+5)^2-18$.`, r`Probe durch Ausmultiplizieren: $x^2+10x+25-18=x^2+10x+7$.`] },

        { q: r`Ein Ball fliegt auf der Bahn $f(x)=-x^2+4x+1$. Wo liegt der höchste Punkt der Bahn?`,
          a: [r`$S(2\,|\,5)$`, r`$S(-2\,|\,-11)$`, r`$S(0\,|\,1)$`, r`$S(4\,|\,1)$`],
          f: [r`Vermutlich hast du $v=\frac{b}{2a}$ gerechnet. Es heisst $v=-\frac{b}{2a}=-\frac{4}{-2}=2$. Eine Höhe von $-11$ passt auch nicht zu einem höchsten Punkt.`, r`Das ist der Abwurfpunkt $f(0)=c$. Der Ball steigt danach noch: $f(1)=4$ ist schon höher.`, r`Vermutlich hast du nicht durch $2a$ geteilt, sondern nur durch $a$. Bei $x=4$ ist der Ball wieder so hoch wie beim Abwurf; der höchste Punkt liegt in der Mitte dazwischen.`],
          s: [r`$a=-1$, $b=4$: $v=-\frac{b}{2a}=-\frac{4}{2\cdot(-1)}=2$.`, r`$h=f(2)=-4+8+1=5$.`, r`Höchster Punkt $S(2\,|\,5)$.`] },
        { q: r`Eine Mulde hat das Profil $f(x)=x^2-8x+19$. Wo liegt der tiefste Punkt der Mulde?`,
          a: [r`$S(4\,|\,3)$`, r`$S(-4\,|\,67)$`, r`$S(0\,|\,19)$`, r`$S(8\,|\,19)$`],
          f: [r`Vermutlich hast du $v=\frac{b}{2a}$ gerechnet. Es heisst $v=-\frac{b}{2a}=-\frac{-8}{2}=4$. Eine Höhe von $67$ passt auch nicht zu einem tiefsten Punkt.`, r`Das ist der Punkt auf der $y$-Achse, $f(0)=c$. Die Mulde fällt danach noch ab: $f(1)=12$ ist schon tiefer.`, r`Vermutlich hast du nicht durch $2a$ geteilt, sondern nur durch $a$. Bei $x=8$ ist die Mulde wieder so hoch wie bei $x=0$; der tiefste Punkt liegt in der Mitte dazwischen.`],
          s: [r`$a=1$, $b=-8$: $v=-\frac{b}{2a}=-\frac{-8}{2\cdot1}=4$.`, r`$h=f(4)=16-32+19=3$.`, r`Tiefster Punkt $S(4\,|\,3)$.`] }
      ]
    },

    // ───────────────────────── Kapitel «Nullstellen und Nullstellenform» ─────────────────────────
    ns: {
      goal: r`Du kannst Nullstellen berechnen, die Nullstellenform angeben und eine Parabel aus Nullstellen und einem Punkt bestimmen.`,
      view: 'zer',
      ks: [r`Diskriminante am Graphen deuten`, r`Nullstellen berechnen`, r`Nullstellenform zu einem Graphen finden`, r`Nullstellen ablesen, Scheitelpunkt in der Mitte`, r`Parabel aus Nullstellen und Scheitelhöhe bestimmen`],
      us: [r`Einstieg b) und die Übung «Wie viele Nullstellen? (Diskriminante)»`, r`Einstieg a) und die Übung «Bestimmen Sie die Nullstellen und die Nullstellenform»`, r`Übung «Skizzieren Sie mit Scheitelpunkt, Nullstellen und $y$-Achsenabschnitt»`, r`Übung «Finden Sie den Fehler»`, r`Übung «Bestimmen Sie die Gleichung der Parabel mit den Nullstellen $x_1$, $x_2$, die durch $P$ geht» und die Übung mit Stern`],
      qs: [
        { q: r`Die Diskriminante von $f(x)=ax^2+bx+c$ ist negativ. Was bedeutet das für den Graphen?`,
          a: [r`Die Parabel trifft die $x$-Achse nicht.`, r`Die Parabel ist nach unten offen.`, r`Beide Nullstellen sind negativ.`, r`Nichts: Das kann nur ein Rechenfehler sein.`],
          f: [r`Über die Öffnung entscheidet das Vorzeichen von $a$, nicht das von $D$. Beispiel: $x^2+1$ ist nach oben offen und hat $D=-4$.`, r`Das Vorzeichen von $D$ sagt nichts über das Vorzeichen der Nullstellen, sondern über ihre Anzahl. Bei $D<0$ gibt es keine.`, r`$D$ darf negativ sein. Dann steht in der Lösungsformel die Wurzel aus einer negativen Zahl: Die Gleichung $f(x)=0$ hat keine Lösung.`],
          s: [r`Lösungsformel: $x=\frac{-b\pm\sqrt{D}}{2a}$ mit $D=b^2-4ac$.`, r`Bei $D<0$ gibt es keine Wurzel, also keine Lösung von $f(x)=0$.`, r`Am Graphen: Die Parabel liegt ganz über oder ganz unter der $x$-Achse.`] },
        { q: r`Die Diskriminante von $f(x)=ax^2+bx+c$ ist null. Was bedeutet das für den Graphen?`,
          a: [r`Der Scheitelpunkt liegt auf der $x$-Achse.`, r`Die Parabel geht durch den Ursprung.`, r`Die Parabel trifft die $x$-Achse nicht.`, r`Der Scheitelpunkt liegt auf der $y$-Achse.`],
          f: [r`$D=0$ sagt, wie viele Nullstellen es gibt, nicht wo sie liegen. Beispiel: $(x-3)^2$ hat $D=0$ und die Nullstelle $3$.`, r`Keine Nullstelle gibt es bei $D<0$. Bei $D=0$ ist $\sqrt{D}=0$, und die Lösungsformel liefert genau eine Lösung.`, r`Der Scheitelpunkt liegt auf der $y$-Achse, wenn $b=0$ ist. $D=0$ heisst: genau eine Nullstelle, die Parabel berührt die $x$-Achse.`],
          s: [r`Lösungsformel: $x=\frac{-b\pm\sqrt{D}}{2a}$ mit $D=b^2-4ac$.`, r`Bei $D=0$ fällt $\pm\sqrt{D}$ weg: genau eine Lösung $x=-\frac{b}{2a}$.`, r`Das ist die $x$-Koordinate des Scheitelpunkts: Die Parabel berührt dort die $x$-Achse.`] },

        { q: r`Bestimme die Nullstellen von $f(x)=x^2-2x-8$.`,
          a: [r`$-2$ und $4$`, r`$2$ und $-4$`, r`$2$ und $4$`, r`$1$ und $-9$`],
          f: [r`Die Vorzeichen sind vertauscht. Zerlegt ist $f(x)=(x+2)(x-4)$; eine Nullstelle macht ihren Faktor null: $x+2=0$ gibt $x=-2$.`, r`$2\cdot4=+8$, das Produkt muss aber $-8$ sein. Also haben die Nullstellen verschiedene Vorzeichen: $(-2)\cdot4=-8$ und $-2+4=2$.`, r`Das sind die Koordinaten des Scheitelpunkts $S(1\,|\,-9)$. Nullstellen sind die $x$-Werte mit $f(x)=0$.`],
          s: [r`$x^2-2x-8=0$. Gesucht sind zwei Zahlen mit Produkt $-8$ und Summe $-2$: $2$ und $-4$.`, r`$(x+2)(x-4)=0$, also $x_1=-2$ und $x_2=4$.`, r`Kontrolle: $f(4)=16-8-8=0$ und $f(-2)=4+4-8=0$.`] },
        { q: r`Bestimme die Nullstellen von $f(x)=x^2+2x-15$.`,
          a: [r`$-5$ und $3$`, r`$5$ und $-3$`, r`$3$ und $5$`, r`$-1$ und $-16$`],
          f: [r`Die Vorzeichen sind vertauscht. Zerlegt ist $f(x)=(x+5)(x-3)$; eine Nullstelle macht ihren Faktor null: $x+5=0$ gibt $x=-5$.`, r`$3\cdot5=+15$, das Produkt muss aber $-15$ sein. Also haben die Nullstellen verschiedene Vorzeichen: $(-5)\cdot3=-15$ und $-5+3=-2$.`, r`Das sind die Koordinaten des Scheitelpunkts $S(-1\,|\,-16)$. Nullstellen sind die $x$-Werte mit $f(x)=0$.`],
          s: [r`$x^2+2x-15=0$. Gesucht sind zwei Zahlen mit Produkt $-15$ und Summe $2$: $5$ und $-3$.`, r`$(x+5)(x-3)=0$, also $x_1=-5$ und $x_2=3$.`, r`Kontrolle: $f(3)=9+6-15=0$ und $f(-5)=25-10-15=0$.`] },

        { q: r`Welche Nullstellenform gehört zum Graphen?`,
          pic: { x: [-3, 5], y: [-3, 4], c: [{ p: [0.5, -1, -1.5] }] },
          a: [r`$y=\frac12(x+1)(x-3)$`, r`$y=\frac12(x-1)(x+3)$`, r`$y=(x+1)(x-3)$`, r`$y=-2(x+1)(x-3)$`],
          f: [r`Die Vorzeichen sind vertauscht: Diese Parabel hat die Nullstellen $1$ und $-3$. Im Bild sind es $-1$ und $3$; zur Nullstelle $-1$ gehört der Faktor $(x+1)$.`, r`Die Nullstellen stimmen, aber $a$ nicht. Kontrolle im Scheitelpunkt: $(1+1)(1-3)=-4$, im Bild liegt er auf der Höhe $-2$.`, r`Die Höhe $-2$ des Scheitelpunkts ist nicht $a$. Mit $a<0$ wäre die Parabel ausserdem nach unten offen.`],
          s: [r`Nullstellen ablesen: $-1$ und $3$, also $y=a(x+1)(x-3)$.`, r`Einen weiteren Punkt einsetzen, zum Beispiel den Scheitelpunkt $S(1\,|\,-2)$: $-2=a\cdot2\cdot(-2)=-4a$.`, r`$a=\frac12$, also $y=\frac12(x+1)(x-3)$.`] },
        { q: r`Welche Nullstellenform gehört zum Graphen?`,
          pic: { x: [-5, 3], y: [-3, 5], c: [{ p: [-1, -2, 3] }] },
          a: [r`$y=-(x+3)(x-1)$`, r`$y=-(x-3)(x+1)$`, r`$y=(x+3)(x-1)$`, r`$y=4(x+3)(x-1)$`],
          f: [r`Die Vorzeichen sind vertauscht: Diese Parabel hat die Nullstellen $3$ und $-1$. Im Bild sind es $-3$ und $1$; zur Nullstelle $-3$ gehört der Faktor $(x+3)$.`, r`Die Nullstellen stimmen, aber $a$ nicht. Kontrolle im Scheitelpunkt: $(-1+3)(-1-1)=-4$, im Bild liegt er auf der Höhe $+4$.`, r`Die Höhe $4$ des Scheitelpunkts ist nicht $a$. Mit $a>0$ wäre die Parabel ausserdem nach oben offen.`],
          s: [r`Nullstellen ablesen: $-3$ und $1$, also $y=a(x+3)(x-1)$.`, r`Einen weiteren Punkt einsetzen, zum Beispiel den Scheitelpunkt $S(-1\,|\,4)$: $4=a\cdot2\cdot(-2)=-4a$.`, r`$a=-1$, also $y=-(x+3)(x-1)$.`] },

        { q: r`Jemand sagt: «$f(x)=2(x-1)(x+3)$ hat die Nullstellen $1$ und $3$, der Scheitelpunkt liegt bei $x=2$.» Was stimmt?`,
          a: [r`Nullstellen $1$ und $-3$, Scheitelpunkt bei $x=-1$.`, r`Nullstellen $-1$ und $3$, Scheitelpunkt bei $x=1$.`, r`Nullstellen $1$ und $-3$, Scheitelpunkt bei $x=2$.`, r`Die Aussage stimmt so.`],
          f: [r`Bei beiden Faktoren ist das Vorzeichen umgekehrt worden. $(x-1)$ ist null für $x=1$, das stimmt in der Aussage; nur $(x+3)$ ist null für $x=-3$.`, r`Die Nullstellen stimmen jetzt. Der Scheitelpunkt liegt aber in ihrer Mitte: $\frac{1+(-3)}{2}=-1$.`, r`Eine Nullstelle macht ihren Faktor null. $x=3$ gibt $(3+3)=6$, nicht null. Richtig ist $x=-3$.`],
          s: [r`Faktoren null setzen: $x-1=0$ gibt $x_1=1$, $x+3=0$ gibt $x_2=-3$.`, r`Der Scheitelpunkt liegt in der Mitte: $v=\frac{1+(-3)}{2}=-1$.`, r`Kontrolle: $f(-1)=2\cdot(-2)\cdot2=-8$, also $S(-1\,|\,-8)$.`] },
        { q: r`Jemand sagt: «$f(x)=-(x+2)(x-6)$ hat die Nullstellen $2$ und $6$, der Scheitelpunkt liegt bei $x=4$.» Was stimmt?`,
          a: [r`Nullstellen $-2$ und $6$, Scheitelpunkt bei $x=2$.`, r`Nullstellen $2$ und $-6$, Scheitelpunkt bei $x=-2$.`, r`Nullstellen $-2$ und $6$, Scheitelpunkt bei $x=4$.`, r`Die Aussage stimmt so.`],
          f: [r`Bei beiden Faktoren ist das Vorzeichen umgekehrt worden. $(x-6)$ ist null für $x=6$, das stimmt in der Aussage; nur $(x+2)$ ist null für $x=-2$.`, r`Die Nullstellen stimmen jetzt. Der Scheitelpunkt liegt aber in ihrer Mitte: $\frac{-2+6}{2}=2$.`, r`Eine Nullstelle macht ihren Faktor null. $x=2$ gibt $(2+2)=4$, nicht null. Richtig ist $x=-2$.`],
          s: [r`Faktoren null setzen: $x+2=0$ gibt $x_1=-2$, $x-6=0$ gibt $x_2=6$.`, r`Der Scheitelpunkt liegt in der Mitte: $v=\frac{-2+6}{2}=2$.`, r`Kontrolle: $f(2)=-(4)\cdot(-4)=16$, also $S(2\,|\,16)$.`] },

        { q: r`Eine Parabel hat die Nullstellen $-2$ und $6$. Ihr Scheitelpunkt liegt auf der Höhe $8$. Wie gross ist $a$ in $f(x)=a(x+2)(x-6)$?`,
          a: [r`$a=-\frac12$`, r`$a=\frac12$`, r`$a=-\frac23$`, r`$a=8$`],
          f: [r`Vermutlich ein Vorzeichenfehler: $(2-6)=-4$. Überlege auch: Der Scheitelpunkt liegt über der $x$-Achse zwischen den Nullstellen, also ist die Parabel nach unten offen.`, r`Vermutlich hast du die Höhe $8$ bei $x=0$ eingesetzt. Der Scheitelpunkt liegt aber in der Mitte der Nullstellen, bei $x=2$.`, r`Die Höhe des Scheitelpunkts ist nicht $a$. Sie wird als $y$-Wert bei $x=2$ eingesetzt.`],
          s: [r`Der Scheitelpunkt liegt in der Mitte der Nullstellen: $v=\frac{-2+6}{2}=2$, also $S(2\,|\,8)$.`, r`Einsetzen: $8=a\cdot(2+2)\cdot(2-6)=-16a$.`, r`$a=-\frac12$, also $f(x)=-\frac12(x+2)(x-6)$.`] },
        { q: r`Eine Parabel hat die Nullstellen $1$ und $5$. Ihr Scheitelpunkt liegt auf der Höhe $-8$. Wie gross ist $a$ in $f(x)=a(x-1)(x-5)$?`,
          a: [r`$a=2$`, r`$a=-2$`, r`$a=-\frac85$`, r`$a=-8$`],
          f: [r`Vermutlich ein Vorzeichenfehler: $(3-5)=-2$. Überlege auch: Der Scheitelpunkt liegt unter der $x$-Achse zwischen den Nullstellen, also ist die Parabel nach oben offen.`, r`Vermutlich hast du die Höhe $-8$ bei $x=0$ eingesetzt. Der Scheitelpunkt liegt aber in der Mitte der Nullstellen, bei $x=3$.`, r`Die Höhe des Scheitelpunkts ist nicht $a$. Sie wird als $y$-Wert bei $x=3$ eingesetzt.`],
          s: [r`Der Scheitelpunkt liegt in der Mitte der Nullstellen: $v=\frac{1+5}{2}=3$, also $S(3\,|\,-8)$.`, r`Einsetzen: $-8=a\cdot(3-1)\cdot(3-5)=-4a$.`, r`$a=2$, also $f(x)=2(x-1)(x-5)$.`] }
      ]
    },

    // ───────────────────────── Kapitel «Schnittpunkte von Parabel und Gerade» ─────────────────────────
    sg: {
      goal: r`Du kannst Schnittpunkte von Parabeln und Geraden berechnen und ihre Anzahl mit der Diskriminante bestimmen.`,
      view: 'cmb',
      ks: [r`Diskriminante von $f(x)=g(x)$ deuten`, r`Schnittpunkte berechnen`, r`Lösungen von $f(x)=g(x)$ am Graphen ablesen`, r`Beide Lösungen und die $y$-Koordinaten angeben`, r`Anzahl gemeinsamer Punkte bestimmen`],
      us: [r`Einstieg b) und der Merkkasten dazu`, r`Einstieg a) und die Übung «Berechnen Sie die Schnittpunkte»`, r`Einstieg a): Rechnung an der Zeichnung kontrollieren`, r`Übung «Finden Sie den Fehler»`, r`Übung zur Anzahl gemeinsamer Punkte (mit der Diskriminante entscheiden)`],
      qs: [
        { q: r`Für eine Parabel $f$ und eine Gerade $g$ hat die Gleichung $f(x)=g(x)$ die Diskriminante $D<0$. Was bedeutet das?`,
          a: [r`Parabel und Gerade haben keinen gemeinsamen Punkt.`, r`Die Schnittpunkte liegen unter der $x$-Achse.`, r`Die Parabel hat keine Nullstelle.`, r`Die Gerade berührt die Parabel in einem Punkt.`],
          f: [r`Das Vorzeichen von $D$ sagt nichts über die Lage der Punkte, sondern über ihre Anzahl. Bei $D<0$ hat $f(x)=g(x)$ keine Lösung.`, r`Das wäre die Diskriminante von $f(x)=0$. Hier gehört $D$ zur Gleichung $f(x)=g(x)$: Es geht um gemeinsame Punkte mit der Geraden.`, r`Berühren heisst genau eine Lösung, das ist der Fall $D=0$. Bei $D<0$ gibt es keine Lösung.`],
          s: [r`Gemeinsame Punkte: $f(x)=g(x)$, auf $\ldots=0$ bringen, Lösungsformel.`, r`Bei $D<0$ hat diese Gleichung keine Lösung.`, r`Also gibt es kein $x$, bei dem Parabel und Gerade gleich hoch sind: kein gemeinsamer Punkt.`] },
        { q: r`Für eine Parabel $f$ und eine Gerade $g$ hat die Gleichung $f(x)=g(x)$ die Diskriminante $D=0$. Was bedeutet das?`,
          a: [r`Die Gerade berührt die Parabel in einem Punkt.`, r`Der gemeinsame Punkt liegt auf der $x$-Achse.`, r`Die Gerade geht durch den Scheitelpunkt.`, r`Parabel und Gerade haben keinen gemeinsamen Punkt.`],
          f: [r`Das wäre die Diskriminante von $f(x)=0$. Hier gehört $D$ zur Gleichung $f(x)=g(x)$: Es gibt genau einen gemeinsamen Punkt, er kann irgendwo liegen.`, r`$D=0$ sagt nur: genau ein gemeinsamer Punkt. Eine Gerade durch den Scheitelpunkt schneidet die Parabel meist noch ein zweites Mal.`, r`Kein gemeinsamer Punkt ist der Fall $D<0$. Bei $D=0$ liefert die Lösungsformel genau eine Lösung.`],
          s: [r`Gemeinsame Punkte: $f(x)=g(x)$, auf $\ldots=0$ bringen, Lösungsformel.`, r`Bei $D=0$ hat diese Gleichung genau eine Lösung.`, r`Die Gerade hat mit der Parabel genau einen Punkt gemeinsam: Sie berührt die Parabel (Tangente).`] },

        { q: r`Berechne die Schnittpunkte von $f(x)=x^2-3$ und $g(x)=2x$.`,
          a: [r`$(-1\,|\,-2)$ und $(3\,|\,6)$`, r`$(-1\,|\,0)$ und $(3\,|\,0)$`, r`$(1\,|\,2)$ und $(-3\,|\,-6)$`, r`$x=-1$ und $x=3$`],
          f: [r`Die $x$-Werte stimmen. $y=0$ gilt aber nur auf der $x$-Achse. Die $y$-Koordinate bekommst du durch Einsetzen: $g(3)=6$ und $g(-1)=-2$.`, r`Die Vorzeichen der Lösungen sind vertauscht. Aus $(x-3)(x+1)=0$ folgt $x=3$ und $x=-1$. Kontrolle: $f(1)=-2$, aber $g(1)=2$.`, r`Das sind erst die $x$-Koordinaten. Ein Schnittpunkt ist ein Punkt, er braucht auch $y$: einsetzen in $g$.`],
          s: [r`Gleichsetzen: $x^2-3=2x$, auf null bringen: $x^2-2x-3=0$.`, r`$(x-3)(x+1)=0$, also $x_1=3$ und $x_2=-1$.`, r`$y$ durch Einsetzen: $g(3)=6$, $g(-1)=-2$. Schnittpunkte $(3\,|\,6)$ und $(-1\,|\,-2)$.`] },
        { q: r`Berechne die Schnittpunkte von $f(x)=x^2+1$ und $g(x)=-2x+4$.`,
          a: [r`$(-3\,|\,10)$ und $(1\,|\,2)$`, r`$(-3\,|\,0)$ und $(1\,|\,0)$`, r`$(3\,|\,-2)$ und $(-1\,|\,6)$`, r`$x=-3$ und $x=1$`],
          f: [r`Die $x$-Werte stimmen. $y=0$ gilt aber nur auf der $x$-Achse. Die $y$-Koordinate bekommst du durch Einsetzen: $g(1)=2$ und $g(-3)=10$.`, r`Die Vorzeichen der Lösungen sind vertauscht. Aus $(x+3)(x-1)=0$ folgt $x=-3$ und $x=1$. Kontrolle: $f(3)=10$, aber $g(3)=-2$.`, r`Das sind erst die $x$-Koordinaten. Ein Schnittpunkt ist ein Punkt, er braucht auch $y$: einsetzen in $g$.`],
          s: [r`Gleichsetzen: $x^2+1=-2x+4$, auf null bringen: $x^2+2x-3=0$.`, r`$(x+3)(x-1)=0$, also $x_1=-3$ und $x_2=1$.`, r`$y$ durch Einsetzen: $g(-3)=10$, $g(1)=2$. Schnittpunkte $(-3\,|\,10)$ und $(1\,|\,2)$.`] },

        { q: r`Das Bild zeigt die Parabel $f$ und die Gerade $g$. Welche Lösungen hat die Gleichung $f(x)=g(x)$?`,
          pic: { x: [-4, 4], y: [-4, 5], c: [{ p: [1, 0, -3], n: 'f' }, { p: [1, -1], n: 'g' }] },
          a: [r`$x=-1$ und $x=2$`, r`$x=-2$ und $x=1$`, r`$x\approx-1.7$ und $x\approx1.7$`, r`$x=1$`],
          f: [r`Das sind die $y$-Koordinaten der Schnittpunkte $(-1\,|\,-2)$ und $(2\,|\,1)$. Die Lösungen der Gleichung sind die $x$-Koordinaten.`, r`Das sind die Nullstellen der Parabel, dort gilt $f(x)=0$. Gefragt ist, wo $f$ und $g$ gleich hoch sind: bei den Schnittpunkten.`, r`Das ist die Nullstelle der Geraden, dort gilt $g(x)=0$. Gefragt ist, wo $f$ und $g$ gleich hoch sind: bei den Schnittpunkten.`],
          s: [r`$f(x)=g(x)$ gilt dort, wo die beiden Graphen einen Punkt gemeinsam haben.`, r`Schnittpunkte ablesen: $(-1\,|\,-2)$ und $(2\,|\,1)$.`, r`Die Lösungen sind die $x$-Koordinaten: $x=-1$ und $x=2$.`] },
        { q: r`Das Bild zeigt die Parabel $f$ und die Gerade $g$. Welche Lösungen hat die Gleichung $f(x)=g(x)$?`,
          pic: { x: [-4, 4], y: [-2, 6], c: [{ p: [-1, 0, 5], n: 'f' }, { p: [1, 3], n: 'g' }] },
          a: [r`$x=-2$ und $x=1$`, r`$x=1$ und $x=4$`, r`$x\approx-2.2$ und $x\approx2.2$`, r`$x=-3$`],
          f: [r`Das sind die $y$-Koordinaten der Schnittpunkte $(-2\,|\,1)$ und $(1\,|\,4)$. Die Lösungen der Gleichung sind die $x$-Koordinaten.`, r`Das sind die Nullstellen der Parabel, dort gilt $f(x)=0$. Gefragt ist, wo $f$ und $g$ gleich hoch sind: bei den Schnittpunkten.`, r`Das ist die Nullstelle der Geraden, dort gilt $g(x)=0$. Gefragt ist, wo $f$ und $g$ gleich hoch sind: bei den Schnittpunkten.`],
          s: [r`$f(x)=g(x)$ gilt dort, wo die beiden Graphen einen Punkt gemeinsam haben.`, r`Schnittpunkte ablesen: $(-2\,|\,1)$ und $(1\,|\,4)$.`, r`Die Lösungen sind die $x$-Koordinaten: $x=-2$ und $x=1$.`] },

        { q: r`Jemand berechnet die Schnittpunkte von $f(x)=x^2$ und $g(x)=2x+3$ so: «$x^2=2x+3$, also $x=3$ und $S(3\,|\,0)$.» Was ist dazu zu sagen?`,
          a: [r`Die Lösung $x=-1$ fehlt, und $y$ ist falsch: $(-1\,|\,1)$ und $(3\,|\,9)$.`, r`Nur $y$ ist falsch: Es gibt genau einen Schnittpunkt $(3\,|\,9)$.`, r`Nur die Lösung $x=-1$ fehlt: $(-1\,|\,0)$ und $(3\,|\,0)$.`, r`Nichts: $x=3$ erfüllt die Gleichung, die Rechnung stimmt.`],
          f: [r`$y$ hast du richtig korrigiert. Eine quadratische Gleichung kann aber zwei Lösungen haben: $x^2-2x-3=(x-3)(x+1)=0$ gibt auch $x=-1$.`, r`Die zweite Lösung hast du gefunden. $y=0$ gilt aber nur auf der $x$-Achse; die $y$-Koordinate bekommst du durch Einsetzen: $f(3)=9$, $f(-1)=1$.`, r`$x=3$ erfüllt die Gleichung, aber das ist nicht alles: Es fehlt die zweite Lösung $x=-1$, und bei $x=3$ ist $y=f(3)=9$, nicht $0$.`],
          s: [r`Auf null bringen: $x^2-2x-3=0$.`, r`$(x-3)(x+1)=0$, also $x_1=3$ und $x_2=-1$.`, r`$y$ durch Einsetzen: $f(3)=9$, $f(-1)=1$. Schnittpunkte $(3\,|\,9)$ und $(-1\,|\,1)$.`] },
        { q: r`Jemand berechnet die Schnittpunkte von $f(x)=x^2+1$ und $g(x)=3x-1$ so: «$x^2+1=3x-1$, also $x=2$ und $S(2\,|\,0)$.» Was ist dazu zu sagen?`,
          a: [r`Die Lösung $x=1$ fehlt, und $y$ ist falsch: $(1\,|\,2)$ und $(2\,|\,5)$.`, r`Nur $y$ ist falsch: Es gibt genau einen Schnittpunkt $(2\,|\,5)$.`, r`Nur die Lösung $x=1$ fehlt: $(1\,|\,0)$ und $(2\,|\,0)$.`, r`Nichts: $x=2$ erfüllt die Gleichung, die Rechnung stimmt.`],
          f: [r`$y$ hast du richtig korrigiert. Eine quadratische Gleichung kann aber zwei Lösungen haben: $x^2-3x+2=(x-1)(x-2)=0$ gibt auch $x=1$.`, r`Die zweite Lösung hast du gefunden. $y=0$ gilt aber nur auf der $x$-Achse; die $y$-Koordinate bekommst du durch Einsetzen: $f(2)=5$, $f(1)=2$.`, r`$x=2$ erfüllt die Gleichung, aber das ist nicht alles: Es fehlt die zweite Lösung $x=1$, und bei $x=2$ ist $y=f(2)=5$, nicht $0$.`],
          s: [r`Auf null bringen: $x^2-3x+2=0$.`, r`$(x-1)(x-2)=0$, also $x_1=1$ und $x_2=2$.`, r`$y$ durch Einsetzen: $f(1)=2$, $f(2)=5$. Schnittpunkte $(1\,|\,2)$ und $(2\,|\,5)$.`] },

        { q: r`Wie viele gemeinsame Punkte haben die Parabel $f(x)=x^2+1$ und die Gerade $g(x)=2x$?`,
          a: [r`Genau einen: Die Gerade berührt die Parabel.`, r`Keinen.`, r`Zwei.`],
          f: [r`Vermutlich hast du die Diskriminante von $f$ allein berechnet: $0^2-4\cdot1\cdot1=-4$. Das zeigt nur, dass $f$ keine Nullstelle hat. Für die gemeinsamen Punkte zählt die Gleichung $f(x)=g(x)$.`, r`Vermutlich ein Vorzeichenfehler beim Umstellen: Aus $x^2+1=2x$ wird $x^2-2x+1=0$ mit $c=+1$. Dann ist $D=4-4=0$, nicht $4+4$.`],
          s: [r`Gleichsetzen und auf null bringen: $x^2+1=2x$ wird zu $x^2-2x+1=0$.`, r`$D=(-2)^2-4\cdot1\cdot1=0$: genau eine Lösung, $x=1$.`, r`Ein gemeinsamer Punkt $(1\,|\,2)$: Die Gerade ist Tangente.`] },
        { q: r`Wie viele gemeinsame Punkte haben die Parabel $f(x)=x^2+4$ und die Gerade $g(x)=4x$?`,
          a: [r`Genau einen: Die Gerade berührt die Parabel.`, r`Keinen.`, r`Zwei.`],
          f: [r`Vermutlich hast du die Diskriminante von $f$ allein berechnet: $0^2-4\cdot1\cdot4=-16$. Das zeigt nur, dass $f$ keine Nullstelle hat. Für die gemeinsamen Punkte zählt die Gleichung $f(x)=g(x)$.`, r`Vermutlich ein Vorzeichenfehler beim Umstellen: Aus $x^2+4=4x$ wird $x^2-4x+4=0$ mit $c=+4$. Dann ist $D=16-16=0$, nicht $16+16$.`],
          s: [r`Gleichsetzen und auf null bringen: $x^2+4=4x$ wird zu $x^2-4x+4=0$.`, r`$D=(-4)^2-4\cdot1\cdot4=0$: genau eine Lösung, $x=2$.`, r`Ein gemeinsamer Punkt $(2\,|\,8)$: Die Gerade ist Tangente.`] }
      ]
    },

    // ───────────────────────── Kapitel «Sachaufgaben: Brücken, Wurfparabeln, Gewinn» ─────────────────────────
    sa: {
      goal: r`Du kannst Sachsituationen (Brücken, Wurfparabeln, Gewinn) mit quadratischen Funktionen beschreiben und Fragen dazu beantworten.`,
      view: 'par',
      ks: [r`Frage in Mathematik übersetzen`, r`Grösste Höhe berechnen`, r`Koordinatensystem legen und Punkte angeben`, r`Spannweite und Fusspunkte`, r`Höhe an einer Stelle berechnen`],
      us: [r`Einstieg b) und der Merkkasten danach`, r`Übung mit Pablos Sprung vom Sprungbrett`, r`Einstieg a) und c)`, r`Übung «Finden Sie den Fehler»`, r`Einstieg b) und die Übung zur Eisenbahnbrücke`],
      qs: [
        { q: r`Ein Ball fliegt auf der Bahn $f(x)=-0.2x^2+1.6x+1.8$ ($x$: Entfernung vom Abwurf, $f(x)$: Höhe, in m). Wie findest du die Abwurfhöhe?`,
          a: [r`$f(0)$ berechnen.`, r`$f(x)=0$ lösen.`, r`Den Scheitelpunkt bestimmen.`, r`Den Faktor $a=-0.2$ ablesen.`],
          f: [r`$f(x)=0$ heisst Höhe null: Das liefert die Stelle, an der der Ball am Boden ankommt (Wurfweite). Beim Abwurf ist die Entfernung null, also $x=0$.`, r`Der Scheitelpunkt ist der höchste Punkt der Bahn, nicht ihr Anfang. Beim Abwurf ist die Entfernung null, also $x=0$.`, r`$a$ sagt, wie die Parabel geöffnet ist und wie breit sie ist. Eine Höhe ist ein Funktionswert: beim Abwurf $f(0)$.`],
          s: [r`Beim Abwurf ist die Entfernung $x=0$.`, r`Die Höhe dort ist $f(0)=1.8$.`, r`Der Ball wird in $1.8$ m Höhe abgeworfen. In der Standardform ist das die Zahl $c$.`] },
        { q: r`Ein Ball fliegt auf der Bahn $f(x)=-0.2x^2+1.6x+1.8$ ($x$: Entfernung vom Abwurf, $f(x)$: Höhe, in m). Wie findest du die Wurfweite?`,
          a: [r`$f(x)=0$ lösen, die positive Lösung nehmen.`, r`$f(0)$ berechnen.`, r`Die $x$-Koordinate des Scheitelpunkts bestimmen.`, r`$f(x)=0$ lösen, die beiden Lösungen addieren.`],
          f: [r`$f(0)$ ist die Höhe beim Abwurf. Die Wurfweite ist die Entfernung, bei der die Höhe null ist: $f(x)=0$.`, r`Beim Scheitelpunkt ist der Ball am höchsten und fliegt noch weiter. Am Boden ist er erst dort, wo $f(x)=0$ ist.`, r`Die negative Lösung liegt hinter dem Abwurfpunkt und gehört nicht zum Flug. Die Wurfweite ist die positive Lösung allein.`],
          s: [r`Der Ball landet dort, wo die Höhe null ist: $f(x)=0$.`, r`Die Gleichung hat zwei Lösungen, $x=-1$ und $x=9$.`, r`Nur die positive Lösung gehört zum Flug: Wurfweite $9$ m.`] },

        { q: r`Ein Ball fliegt auf der Bahn $f(x)=-x^2+4x+5$ (in m). Wie hoch ist er am höchsten Punkt?`,
          a: [r`$9$ m`, r`$5$ m`, r`$2$ m`, r`$17$ m`],
          f: [r`Das ist die Abwurfhöhe $f(0)$. Danach steigt der Ball noch: $f(1)=8$.`, r`$2$ ist die $x$-Koordinate des Scheitelpunkts, also die Entfernung. Die Höhe ist der Funktionswert $f(2)$.`, r`Vermutlich ein Vorzeichenfehler: $-x^2$ ist bei $x=2$ gleich $-4$, nicht $+4$. Also $-4+8+5$.`],
          s: [r`Höchster Punkt ist der Scheitelpunkt: $v=-\frac{b}{2a}=-\frac{4}{2\cdot(-1)}=2$.`, r`$h=f(2)=-4+8+5=9$.`, r`Der Ball ist am höchsten Punkt $9$ m hoch.`] },
        { q: r`Ein Ball fliegt auf der Bahn $f(x)=-x^2+6x+2$ (in m). Wie hoch ist er am höchsten Punkt?`,
          a: [r`$11$ m`, r`$2$ m`, r`$3$ m`, r`$29$ m`],
          f: [r`Das ist die Abwurfhöhe $f(0)$. Danach steigt der Ball noch: $f(1)=7$.`, r`$3$ ist die $x$-Koordinate des Scheitelpunkts, also die Entfernung. Die Höhe ist der Funktionswert $f(3)$.`, r`Vermutlich ein Vorzeichenfehler: $-x^2$ ist bei $x=3$ gleich $-9$, nicht $+9$. Also $-9+18+2$.`],
          s: [r`Höchster Punkt ist der Scheitelpunkt: $v=-\frac{b}{2a}=-\frac{6}{2\cdot(-1)}=3$.`, r`$h=f(3)=-9+18+2=11$.`, r`Der Ball ist am höchsten Punkt $11$ m hoch.`] },

        { q: r`Ein Brückenbogen ist $60$ m breit und in der Mitte $9$ m hoch. Der Ursprung liegt in der Mitte am Boden. Welche Punkte des Bogens kennst du?`,
          a: [r`$S(0\,|\,9)$, Fusspunkte $(-30\,|\,0)$ und $(30\,|\,0)$`, r`$S(0\,|\,9)$, Fusspunkte $(0\,|\,0)$ und $(60\,|\,0)$`, r`$S(30\,|\,9)$, Fusspunkte $(-30\,|\,0)$ und $(30\,|\,0)$`, r`$S(9\,|\,0)$, Fusspunkte $(0\,|\,-30)$ und $(0\,|\,30)$`],
          f: [r`Der Ursprung liegt in der Mitte. Die $60$ m verteilen sich je zur Hälfte nach links und rechts: Fusspunkte bei $x=-30$ und $x=30$. Bei $x=0$ steht der Scheitelpunkt.`, r`Die Fusspunkte stimmen. Der Scheitelpunkt liegt in ihrer Mitte, also bei $x=0$, nicht über einem Fusspunkt.`, r`Die Koordinaten sind vertauscht: Die erste Zahl ist die waagrechte Entfernung, die zweite die Höhe.`],
          s: [r`Ursprung in der Mitte am Boden: Der höchste Punkt liegt $9$ m darüber, $S(0\,|\,9)$.`, r`Halbe Breite $30$ m nach links und rechts: Fusspunkte $(-30\,|\,0)$ und $(30\,|\,0)$.`, r`Damit passt die Scheitelpunktsform $f(x)=ax^2+9$.`] },
        { q: r`Ein Tunnel ist am Boden $12$ m breit und in der Mitte $6$ m hoch. Der Ursprung liegt im linken Fusspunkt. Welche Punkte des Bogens kennst du?`,
          a: [r`Fusspunkte $(0\,|\,0)$ und $(12\,|\,0)$, Scheitelpunkt $S(6\,|\,6)$`, r`Fusspunkte $(-6\,|\,0)$ und $(6\,|\,0)$, Scheitelpunkt $S(0\,|\,6)$`, r`Fusspunkte $(0\,|\,0)$ und $(12\,|\,0)$, Scheitelpunkt $S(12\,|\,6)$`, r`Fusspunkte $(0\,|\,0)$ und $(0\,|\,12)$, Scheitelpunkt $S(6\,|\,6)$`],
          f: [r`Das wäre richtig mit dem Ursprung in der Mitte. Hier liegt er im linken Fusspunkt: Dieser ist $(0\,|\,0)$, der rechte liegt $12$ m weiter bei $x=12$.`, r`Die Fusspunkte stimmen. Der Scheitelpunkt liegt in ihrer Mitte, also bei $x=6$, nicht über dem rechten Fusspunkt.`, r`Beim zweiten Fusspunkt sind die Koordinaten vertauscht: Er liegt $12$ m rechts auf dem Boden, also $(12\,|\,0)$.`],
          s: [r`Ursprung im linken Fusspunkt: $(0\,|\,0)$. Der rechte liegt $12$ m weiter: $(12\,|\,0)$.`, r`Der Scheitelpunkt liegt in der Mitte, $6$ m über dem Boden: $S(6\,|\,6)$.`, r`Damit passt die Nullstellenform $f(x)=a\cdot x\cdot(x-12)$.`] },

        { q: r`Jemand sagt: «Der Bogen $f(x)=-\frac1{25}x^2+4$ ist $20$ m breit, also steht er bei $x=0$ und $x=20$ auf dem Boden.» Was stimmt?`,
          a: [r`Falsch: Er steht bei $x=-10$ und $x=10$ auf dem Boden.`, r`Falsch: Er steht bei $x=-20$ und $x=20$ auf dem Boden.`, r`Falsch: Er steht nur bei $x=10$ auf dem Boden.`, r`Richtig: Von $x=0$ bis $x=20$ sind es $20$ m.`],
          f: [r`Dann wäre der Bogen $40$ m breit. Kontrolle: $f(20)=-16+4=-12$, das ist nicht der Boden. Die $20$ m verteilen sich auf beide Seiten des Ursprungs.`, r`$x^2=100$ hat zwei Lösungen, $10$ und $-10$. Ein Bogen hat zwei Fusspunkte.`, r`Kontrolle: $f(0)=4$. Bei $x=0$ ist der Bogen $4$ m hoch, dort ist sein Scheitelpunkt und nicht ein Fusspunkt.`],
          s: [r`Am Boden ist die Höhe null: $-\frac1{25}x^2+4=0$.`, r`$x^2=100$, also $x=-10$ oder $x=10$.`, r`Die Fusspunkte liegen symmetrisch zum Scheitelpunkt bei $x=0$; der Abstand ist $20$ m.`] },
        { q: r`Jemand sagt: «Der Bogen $f(x)=-\frac19x^2+4$ ist $12$ m breit, also steht er bei $x=0$ und $x=12$ auf dem Boden.» Was stimmt?`,
          a: [r`Falsch: Er steht bei $x=-6$ und $x=6$ auf dem Boden.`, r`Falsch: Er steht bei $x=-12$ und $x=12$ auf dem Boden.`, r`Falsch: Er steht nur bei $x=6$ auf dem Boden.`, r`Richtig: Von $x=0$ bis $x=12$ sind es $12$ m.`],
          f: [r`Dann wäre der Bogen $24$ m breit. Kontrolle: $f(12)=-16+4=-12$, das ist nicht der Boden. Die $12$ m verteilen sich auf beide Seiten des Ursprungs.`, r`$x^2=36$ hat zwei Lösungen, $6$ und $-6$. Ein Bogen hat zwei Fusspunkte.`, r`Kontrolle: $f(0)=4$. Bei $x=0$ ist der Bogen $4$ m hoch, dort ist sein Scheitelpunkt und nicht ein Fusspunkt.`],
          s: [r`Am Boden ist die Höhe null: $-\frac19x^2+4=0$.`, r`$x^2=36$, also $x=-6$ oder $x=6$.`, r`Die Fusspunkte liegen symmetrisch zum Scheitelpunkt bei $x=0$; der Abstand ist $12$ m.`] },

        { q: r`Ein Bogen hat die Form $f(x)=-\frac1{20}x^2+5$ (in m, Ursprung in der Mitte am Boden). Wie hoch ist er $4$ m vom linken Fusspunkt entfernt?`,
          a: [r`$3.2$ m`, r`$4.2$ m`, r`$1.8$ m`, r`$6.8$ m`],
          f: [r`Du hast $x=4$ eingesetzt. Der Ursprung liegt aber in der Mitte: Der linke Fusspunkt ist bei $x=-10$, $4$ m davon entfernt ist $x=-6$.`, r`Vermutlich hast du nur $\frac1{20}\cdot36$ gerechnet. Das ist der Abstand zum Scheitel nach unten; die Höhe ist $5-1.8$.`, r`Vermutlich ein Vorzeichenfehler: Es heisst $-1.8+5$. Kontrolle am Sachverhalt: Höher als der Scheitelpunkt ($5$ m) kann der Bogen nicht sein.`],
          s: [r`Fusspunkte: $-\frac1{20}x^2+5=0$ gibt $x^2=100$, also $x=\pm10$.`, r`$4$ m vom linken Fusspunkt: $x=-10+4=-6$.`, r`$f(-6)=-\frac{36}{20}+5=-1.8+5=3.2$. Der Bogen ist dort $3.2$ m hoch.`] },
        { q: r`Ein Bogen hat die Form $f(x)=-\frac18x^2+8$ (in m, Ursprung in der Mitte am Boden). Wie hoch ist er $2$ m vom rechten Fusspunkt entfernt?`,
          a: [r`$3.5$ m`, r`$7.5$ m`, r`$4.5$ m`, r`$12.5$ m`],
          f: [r`Du hast $x=2$ eingesetzt. Der Ursprung liegt aber in der Mitte: Der rechte Fusspunkt ist bei $x=8$, $2$ m davon entfernt ist $x=6$.`, r`Vermutlich hast du nur $\frac18\cdot36$ gerechnet. Das ist der Abstand zum Scheitel nach unten; die Höhe ist $8-4.5$.`, r`Vermutlich ein Vorzeichenfehler: Es heisst $-4.5+8$. Kontrolle am Sachverhalt: Höher als der Scheitelpunkt ($8$ m) kann der Bogen nicht sein.`],
          s: [r`Fusspunkte: $-\frac18x^2+8=0$ gibt $x^2=64$, also $x=\pm8$.`, r`$2$ m vom rechten Fusspunkt: $x=8-2=6$.`, r`$f(6)=-\frac{36}{8}+8=-4.5+8=3.5$. Der Bogen ist dort $3.5$ m hoch.`] }
      ]
    },

    // ───────────────────────── Kapitel «Parabel durch drei Punkte» (nur KG, tr121) ─────────────────────────
    pd: {
      goal: r`Du bestimmst die Gleichung einer Parabel durch drei Punkte, auch in Anwendungen.`,
      view: 'cmb',
      ks: [r`Drei Punkte für drei Unbekannte`, r`Punkt einsetzen ergibt eine Gleichung`, r`Gleichungssystem lösen`, r`Anwendung mit Messwerten`, r`Koordinatensystem geschickt legen`],
      us: [r`Einstieg «Parabel trifft Gerade» c) und Merke «Parabel durch drei Punkte»`, r`Merke «Parabel durch drei Punkte»`, r`Übung «Bestimmen Sie die Gleichung der Parabel durch die drei Punkte»`, r`Übungen «Anwendungen und Extremwertprobleme» (Ball, Thermometer)`, r`Übungen «Anwendungen und Extremwertprobleme» (Brücke, Hochspannungsleitung)`],
      qs: [
        { q: r`Warum braucht man drei Punkte, um eine Parabel $y=ax^2+bx+c$ festzulegen?`,
          a: [r`Es gibt drei Unbekannte $a$, $b$, $c$; jeder Punkt liefert eine Gleichung.`, r`Weil eine Parabel drei Nullstellen hat.`, r`Weil der Scheitelpunkt zweimal zählt.`, r`Zwei Punkte würden genügen; der dritte dient nur zur Kontrolle.`],
          f: [r`Eine Parabel hat höchstens zwei Nullstellen. Es geht um die drei unbekannten Zahlen $a$, $b$ und $c$.`, r`Der Scheitelpunkt spielt hier keine besondere Rolle; jeder Punkt liefert genau eine Gleichung.`, r`Durch zwei Punkte gehen unendlich viele Parabeln; erst der dritte legt sie fest.`],
          s: [r`Unbekannt sind $a$, $b$, $c$.`, r`Jeder Punkt eingesetzt ergibt eine Gleichung.`, r`Drei Gleichungen für drei Unbekannte.`],
          c: [true] },
        { q: r`Eine Parabel $y=ax^2+bx+c$ geht durch $(0\,|\,2)$. Was folgt daraus?`,
          a: [r`$c=2$`, r`$a=2$`, r`$b=2$`, r`$a+b+c=2$`],
          f: [r`Für $x=0$ fallen $ax^2$ und $bx$ weg; übrig bleibt $c=2$, über $a$ sagt der Punkt nichts.`, r`Für $x=0$ fällt auch $bx$ weg; nur $c$ bleibt stehen, also $c=2$.`, r`$a+b+c=2$ ergibt sich beim Einsetzen von $x=1$, nicht von $x=0$.`],
          s: [r`$x=0$, $y=2$ einsetzen.`, r`$a\cdot0+b\cdot0+c=2$.`, r`$c=2$.`],
          c: [true] },

        { q: r`Die Parabel $y=ax^2+bx+c$ geht durch $B(1\,|\,1)$. Welche Gleichung liefert dieser Punkt?`,
          a: [r`$a+b+c=1$`, r`$a+b=1$`, r`$a\cdot1^2+b=1$`, r`$1=c$`],
          f: [r`$c$ fällt nicht weg; nur bei $x=0$ verschwinden $a$ und $b$.`, r`Auch $c$ gehört dazu; es fällt nur bei keinem $x$ weg: $a\cdot1^2+b\cdot1+c=1$.`, r`$c=1$ gälte für einen Punkt mit $x=0$. Bei $x=1$ bleiben $a$, $b$ und $c$ stehen.`],
          s: [r`$x=1$, $y=1$ einsetzen.`, r`$a\cdot1^2+b\cdot1+c=1$.`, r`$a+b+c=1$.`],
          c: [true] },
        { q: r`Die Parabel $y=ax^2+bx+c$ geht durch $C(2\,|\,2)$. Welche Gleichung liefert dieser Punkt?`,
          a: [r`$4a+2b+c=2$`, r`$2a+2b+c=2$`, r`$4a+2b=2$`, r`$2a+b+c=2$`],
          f: [r`$x^2=4$, nicht $2$: Vor $a$ steht $2^2=4$, vor $b$ steht $2$.`, r`Auch $c$ gehört dazu; es fällt nur bei $x=0$ nicht weg: $a\cdot4+b\cdot2+c=2$.`, r`Hier fehlen die Quadrate und der Faktor $2$ bei $b$: $a\cdot2^2+b\cdot2+c$.`],
          s: [r`$x=2$, $y=2$ einsetzen.`, r`$a\cdot2^2+b\cdot2+c=2$.`, r`$4a+2b+c=2$.`],
          c: [true] },

        { q: r`Welche Parabel geht durch $(0\,|\,2)$, $(1\,|\,1)$ und $(2\,|\,2)$?`,
          a: [r`$y=x^2-2x+2$`, r`$y=x^2+2x+2$`, r`$y=2x^2-3x+2$`, r`$y=-x^2+2$`],
          f: [r`Probe mit $(1\,|\,1)$: $1+2+2=5\neq1$. Das Vorzeichen von $b$ stimmt nicht.`, r`Probe mit $(2\,|\,2)$: $8-6+2=4\neq2$; dieser Punkt liegt nicht darauf.`, r`Probe mit $(1\,|\,1)$: $-1+2=1$ stimmt, aber mit $(2\,|\,2)$: $-4+2=-2\neq2$.`],
          s: [r`$c=2$; $a+b=-1$; $4a+2b=0$.`, r`Aus $b=-2a$: $a-2a=-1$, also $a=1$, $b=-2$.`, r`$y=x^2-2x+2$.`],
          c: [[[0, 2], [1, 1], [2, 2]].every(([x, y]) => x * x - 2 * x + 2 === y), 4 + 4 + 2 !== 2, 8 - 6 + 2 !== 2] },
        { q: r`Welche Parabel geht durch $(0\,|\,1)$, $(1\,|\,4)$ und $(-1\,|\,0)$?`,
          a: [r`$y=x^2+2x+1$`, r`$y=x^2+3x+1$`, r`$y=2x^2+x+1$`, r`$y=-x^2+4x+1$`],
          f: [r`Probe mit $(-1\,|\,0)$: $1-3+1=-1\neq0$; dieser Punkt liegt nicht darauf.`, r`Probe mit $(-1\,|\,0)$: $2-1+1=2\neq0$; dieser Punkt liegt nicht darauf.`, r`Probe mit $(-1\,|\,0)$: $-1-4+1=-4\neq0$; dieser Punkt liegt nicht darauf.`],
          s: [r`$c=1$; $a+b=3$; $a-b=-1$.`, r`Addieren: $2a=2$, $a=1$, $b=2$.`, r`$y=x^2+2x+1$.`],
          c: [[[0, 1], [1, 4], [-1, 0]].every(([x, y]) => x * x + 2 * x + 1 === y), 1 - 3 + 1 !== 0, 2 - 1 + 1 !== 0, -1 - 4 + 1 !== 0] },

        { q: r`Ein Ball wird aus $1.8$ m Höhe abgeworfen; in $3$ m Entfernung ist er $3.9$ m hoch, in $10$ m Entfernung $1.8$ m. Welche Gleichung hat die Flugbahn?`,
          a: [r`$y=-0.1x^2+x+1.8$`, r`$y=-0.1x^2+x+3.9$`, r`$y=0.1x^2-x+1.8$`, r`$y=-0.1x^2+0.7x+1.8$`],
          f: [r`$c$ ist die Höhe beim Abwurf ($x=0$): $1.8$, nicht $3.9$; $3.9$ gilt bei $x=3$.`, r`Diese Parabel ist nach oben offen; eine Flugbahn ist nach unten offen. Probe: $y(3)=0.9-3+1.8<0$.`, r`Probe mit $(10\,|\,1.8)$: $-10+7+1.8=-1.2\neq1.8$; dieser Punkt liegt nicht darauf.`],
          s: [r`$c=1.8$; $9a+3b=2.1$; $100a+10b=0$.`, r`Aus $b=-10a$: $9a-30a=2.1$, also $a=-0.1$, $b=1$.`, r`$y=-0.1x^2+x+1.8$.`],
          c: [Math.abs(-0.9 + 3 + 1.8 - 3.9) < 1e-9, Math.abs(-10 + 10 + 1.8 - 1.8) < 1e-9, Math.abs(-10 + 7 + 1.8 + 1.2) < 1e-9] },
        { q: r`Ein Thermometer zeigt um 10 Uhr $18$ °C, um 13 Uhr $25$ °C und um 19 Uhr $21$ °C ($t$: Stunden nach 10 Uhr). Welche Funktion passt?`,
          a: [r`$T(t)=-\frac13t^2+\frac{10}{3}t+18$`, r`$T(t)=-\frac13t^2+3t+18$`, r`$T(t)=\frac13t^2+\frac{10}{3}t+18$`, r`$T(t)=-\frac13t^2+\frac{10}{3}t+25$`],
          f: [r`Probe mit $t=3$: $-3+9+18=24\neq25$; um 13 Uhr stimmt die Temperatur nicht.`, r`Probe mit $t=3$: $3+10+18=31\neq25$. Die Temperatur steigt und fällt wieder: $a<0$.`, r`$T(0)$ ist die Temperatur um 10 Uhr: $18$, nicht $25$; also ist $c=18$.`],
          s: [r`$c=18$; $9a+3b=7$; $81a+9b=3$.`, r`$a=-\frac13$, $b=\frac{10}{3}$.`, r`$T(t)=-\frac13t^2+\frac{10}{3}t+18$.`],
          c: [(() => { const T = t => -t * t / 3 + 10 * t / 3 + 18; return Math.abs(T(0) - 18) + Math.abs(T(3) - 25) + Math.abs(T(9) - 21) < 1e-9; })()] },

        { q: r`Ein Brückenbogen hat $64$ m Spannweite und $16$ m Höhe. Der Scheitel liegt im Ursprung. Welche Gleichung hat der Bogen?`,
          a: [r`$y=-\frac{1}{64}x^2$`, r`$y=-\frac12x^2$`, r`$y=\frac{1}{64}x^2$`, r`$y=-\frac{1}{4}x^2$`],
          f: [r`Du hast $16:32$ gerechnet. Der Fusspunkt $(32\,|\,-16)$ ergibt $a\cdot32^2=-16$.`, r`Vom Scheitel aus geht der Bogen nach unten zu den Fusspunkten: $a<0$.`, r`Du hast $16:64$ gerechnet. Eingesetzt wird die halbe Spannweite im Quadrat: $32^2=1024$.`],
          s: [r`Fusspunkt $(32\,|\,-16)$ in $y=ax^2$.`, r`$a\cdot1024=-16$.`, r`$a=-\frac{1}{64}$.`],
          c: [-(32 * 32) / 64 === -16] },
        { q: r`Zwei Masten stehen $100$ m auseinander; das Kabel hängt in $20$ m Höhe und in der Mitte $5$ m durch. Der tiefste Punkt liegt auf der $y$-Achse. Welche Gleichung passt?`,
          a: [r`$y=0.002x^2+15$`, r`$y=0.1x^2+15$`, r`$y=-0.002x^2+20$`, r`$y=0.002x^2+20$`],
          f: [r`Du hast $5:50$ gerechnet. Eingesetzt wird $x=50$ im Quadrat: $a\cdot2500=5$.`, r`Das Kabel hängt durch: Die Parabel ist nach oben offen, der tiefste Punkt liegt bei $20-5=15$.`, r`Der tiefste Punkt liegt $5$ m unter den Aufhängepunkten, also bei $15$ m, nicht bei $20$ m.`],
          s: [r`Scheitel $(0\,|\,15)$: $y=ax^2+15$.`, r`Mast $(50\,|\,20)$: $2500a=5$, $a=0.002$.`, r`$y=0.002x^2+15$.`],
          c: [Math.abs(0.002 * 2500 + 15 - 20) < 1e-9] }
      ]
    },

    // ───────────────────────── Kapitel «Extremwertprobleme» (nur KG, tr121) ─────────────────────────
    ex: {
      goal: r`Du beschreibst Sachsituationen mit quadratischen Funktionen und löst Extremwertprobleme mit dem Scheitelpunkt.`,
      view: 'opt',
      ks: [r`Grösste Fläche mit einem Zaun`, r`Zwei Zahlen: grösstes oder kleinstes Produkt`, r`Höchster Punkt einer Flugbahn`, r`Einnahmen bei Preiserhöhung`, r`Scheitelpunkt, nicht Nullstelle`],
      us: [r`Einstieg «Der grösste Garten» und Merke «Extremwertprobleme»`, r`Übung «Zwei Zahlen haben die Summe 20»`, r`Übung zu Pablos Sprung`, r`Übung zum Kino`, r`Übung «Finden Sie den Fehler»`],
      qs: [
        { q: r`Mit $200$ m Zaun soll ein möglichst grosses Rechteck eingezäunt werden. Wie gross wird die Fläche höchstens?`,
          a: [r`$2500$ m² (Quadrat $50$ m $\times$ $50$ m)`, r`$10\,000$ m² ($100$ m $\times$ $100$ m)`, r`$2400$ m² ($60$ m $\times$ $40$ m)`, r`$5000$ m² ($100$ m $\times$ $50$ m)`],
          f: [r`$100\times100$ braucht $400$ m Zaun. Länge und Breite zusammen sind nur $100$ m.`, r`$60\times40$ ist erlaubt, aber nicht am grössten: $A(x)=x(100-x)$ ist bei $x=50$ maximal.`, r`$100\times50$ braucht $2\cdot100+2\cdot50=300$ m Zaun, mehr als vorhanden.`],
          s: [r`$2x+2z=200$, also $z=100-x$; $A(x)=x(100-x)$.`, r`Nullstellen $0$ und $100$, Scheitel bei $x=50$.`, r`$A(50)=2500$ m².`],
          c: [50 * 50 === 2500, 60 * 40 < 2500] },
        { q: r`Ein Garten an einer Hausmauer wird mit $60$ m Zaun auf drei Seiten begrenzt. Wie lang sind die Seiten bei grösster Fläche ($x$: Seite senkrecht zur Mauer)?`,
          a: [r`$x=15$ m, Fläche $450$ m²`, r`$x=30$ m, Fläche $0$ m²`, r`$x=20$ m, Fläche $400$ m²`, r`$x=15$ m, Fläche $675$ m²`],
          f: [r`Bei $x=30$ ist $60-2x=0$: Das ist eine Nullstelle, nicht das Maximum.`, r`$x=20$ ergibt $20\cdot20=400$, weniger als $450$. Der Scheitel liegt in der Mitte der Nullstellen $0$ und $30$.`, r`Die parallele Seite ist $60-2\cdot15=30$ m, nicht $45$ m: Fläche $15\cdot30=450$ m².`],
          s: [r`$A(x)=x(60-2x)$.`, r`Nullstellen $0$ und $30$; Scheitel bei $x=15$.`, r`$A(15)=15\cdot30=450$ m².`],
          c: [15 * (60 - 30) === 450, 20 * 20 === 400] },

        { q: r`Zwei Zahlen haben die Summe $20$. Für welche Zahlen ist das Produkt am grössten?`,
          a: [r`$10$ und $10$, Produkt $100$`, r`$0$ und $20$, Produkt $0$`, r`$19$ und $1$, Produkt $19$`, r`$15$ und $5$, Produkt $75$`],
          f: [r`$0\cdot20=0$ ist das kleinste Produkt mit nicht negativen Zahlen, nicht das grösste.`, r`$19\cdot1=19$ ist weit weg vom Maximum $P(x)=x(20-x)$ bei $x=10$.`, r`$15\cdot5=75$ ist weniger als $10\cdot10=100$; das Maximum liegt bei gleichen Zahlen.`],
          s: [r`$P(x)=x(20-x)=-x^2+20x$.`, r`Scheitel bei $x=10$.`, r`$10\cdot10=100$.`],
          c: [10 * 10 === 100] },
        { q: r`Zwei Zahlen haben die Differenz $8$. Für welche Zahlen ist das Produkt am kleinsten?`,
          a: [r`$4$ und $-4$, Produkt $-16$`, r`$8$ und $0$, Produkt $0$`, r`$12$ und $4$, Produkt $48$`, r`$-4$ und $-12$, Produkt $48$`],
          f: [r`$0$ ist nicht das kleinste: Mit einer negativen Zahl wird das Produkt negativ.`, r`$48$ ist positiv; mit $4$ und $-4$ ist das Produkt $-16$, also kleiner.`, r`Auch dieses Produkt ist positiv. $P(x)=x(x-8)$ hat das Minimum bei $x=4$.`],
          s: [r`$P(x)=x(x-8)=x^2-8x$.`, r`Scheitel bei $x=4$; die andere Zahl ist $4-8=-4$.`, r`$P(4)=-16$.`],
          c: [4 * (4 - 8) === -16] },

        { q: r`Pablos Flugbahn ist $y=-\frac12x^2+x+1$ (in m). Wie hoch über dem Wasser ist der höchste Punkt?`,
          a: [r`$1.5$ m (bei $x=1$)`, r`$1$ m (bei $x=0$)`, r`$2$ m (bei $x=2$)`, r`$1.375$ m (bei $x=0.5$)`],
          f: [r`$1$ m ist die Höhe des Sprungbretts ($x=0$). Danach steigt Pablo noch.`, r`$y(2)=-2+2+1=1$; bei $x=2$ ist er wieder auf Brettniveau, der höchste Punkt liegt davor.`, r`$y(0.5)=1.375$ liegt noch vor dem Scheitel bei $x=-\frac{1}{2\cdot(-\frac12)}=1$.`],
          s: [r`$v=-\frac{b}{2a}=-\frac{1}{-1}=1$.`, r`$y(1)=-\frac12+1+1=1.5$.`, r`Höchster Punkt $1.5$ m.`],
          c: [-0.5 + 1 + 1 === 1.5, -0.125 + 0.5 + 1 === 1.375] },
        { q: r`Ein Feuerwerkskörper hat die Höhe $h(t)=-5t^2+30t+1.5$ (in m, $t$ in s). Wann und wie hoch steigt er am höchsten?`,
          a: [r`nach $3$ s, $46.5$ m`, r`nach $3$ s, $45$ m`, r`nach $6$ s, $46.5$ m`, r`nach $0$ s, $1.5$ m`],
          f: [r`Du hast die Abschusshöhe $1.5$ m vergessen: $h(3)=-45+90+1.5$.`, r`Nach $6$ s ist er wieder auf $1.5$ m; der Scheitel liegt in der Mitte bei $3$ s.`, r`$1.5$ m ist die Höhe beim Abschuss, nicht die grösste Höhe; danach steigt er noch.`],
          s: [r`$v=-\frac{30}{2\cdot(-5)}=3$.`, r`$h(3)=-45+90+1.5=46.5$.`, r`Nach $3$ s, $46.5$ m hoch.`],
          c: [-45 + 90 + 1.5 === 46.5, -180 + 180 + 1.5 === 1.5] },

        { q: r`Ein Kino verkauft bei $15$ Fr. $200$ Billette; pro Franken mehr kommen $10$ Personen weniger. Bei welchem Preis sind die Einnahmen am grössten?`,
          a: [r`$17.50$ Fr. (Einnahmen $3062.50$ Fr.)`, r`$15$ Fr. (Einnahmen $3000$ Fr.)`, r`$20$ Fr. (Einnahmen $3000$ Fr.)`, r`$35$ Fr. (Einnahmen $0$ Fr.)`],
          f: [r`$15$ Fr. ist der alte Preis; eine kleine Erhöhung bringt mehr ein.`, r`Bei $20$ Fr. kommen $150$ Personen: $3000$ Fr., weniger als bei $17.50$ Fr.`, r`Bei $35$ Fr. kommt niemand mehr: Das ist eine Nullstelle, nicht das Maximum.`],
          s: [r`$E(n)=(15+n)(200-10n)=-10n^2+50n+3000$.`, r`Scheitel bei $n=2.5$.`, r`Preis $17.50$ Fr., $E=17.5\cdot175=3062.50$ Fr.`],
          c: [17.5 * 175 === 3062.5, 20 * 150 === 3000] },
        { q: r`Ein Museum hat bei $12$ CHF $10\,000$ Besucher; jeder Franken mehr kostet $600$ Besucher. Bei welchem Preis sind die Einnahmen am grössten?`,
          a: [r`bei etwa $14.33$ CHF`, r`bei $12$ CHF`, r`bei etwa $16.67$ CHF`, r`bei etwa $28.67$ CHF`],
          f: [r`$12$ CHF ist der alte Preis; eine Erhöhung um gut $2$ Franken bringt mehr ein.`, r`Bei $16.67$ CHF wäre die Erhöhung $4.67$ Franken; der Scheitel von $E(n)$ liegt bei $n=2.\overline3$.`, r`Bei $28.67$ CHF kommt niemand mehr: Das ist eine Nullstelle.`],
          s: [r`$E(n)=(12+n)(10\,000-600n)=-600n^2+2800n+120\,000$.`, r`$n=\frac{2800}{1200}\approx2.33$.`, r`Preis etwa $14.33$ CHF.`],
          c: [Math.abs(2800 / 1200 - 2.333) < 0.001, Math.abs(10000 / 600 + 12 - 28.67) < 0.01] },

        { q: r`Jemand schreibt: «$A(x)=x(60-2x)$ ist bei $x=30$ maximal, denn dort ist $60-2x=0$.» Was ist dazu zu sagen?`,
          a: [r`Falsch: Bei $x=30$ ist $A=0$ (Nullstelle). Das Maximum liegt in der Mitte bei $x=15$.`, r`Richtig: Bei $x=30$ ist die Klammer null.`, r`Falsch: Das Maximum liegt bei $x=60$.`, r`Falsch: Das Maximum liegt bei $x=0$.`],
          f: [r`Wo ein Faktor null ist, ist die Fläche null. Gesucht ist der Scheitel zwischen den Nullstellen $0$ und $30$.`, r`Bei $x=60$ ist $A=60\cdot(-60)<0$; eine negative Fläche ist sinnlos.`, r`$x=0$ ist die andere Nullstelle; dort ist $A=0$, also sicher nicht maximal.`],
          s: [r`Nullstellen: $x=0$ und $x=30$.`, r`Scheitel in der Mitte: $x=15$.`, r`$A(15)=15\cdot30=450$.`],
          c: [30 * (60 - 60) === 0] },
        { q: r`Jemand schreibt: «$f(x)=-2x^2+12x-10$ hat das Maximum $-10$, denn $c=-10$.» Was ist dazu zu sagen?`,
          a: [r`Falsch: $c$ ist nur $f(0)$. Das Maximum ist $f(3)=8$.`, r`Richtig: $c$ ist der grösste Wert.`, r`Falsch: Das Maximum ist $12$.`, r`Falsch: Die Funktion hat ein Minimum, kein Maximum.`],
          f: [r`$c$ gibt den Schnittpunkt mit der $y$-Achse an, nicht den Scheitelpunkt.`, r`$12$ ist der Koeffizient $b$. Der Scheitel liegt bei $v=-\frac{12}{2\cdot(-2)}=3$.`, r`$a=-2<0$: Die Parabel ist nach unten offen und hat ein Maximum.`],
          s: [r`$v=-\frac{12}{2\cdot(-2)}=3$.`, r`$f(3)=-18+36-10=8$.`, r`Maximum $8$ bei $x=3$.`],
          c: [-2 * 9 + 36 - 10 === 8] }
      ]
    }

  };
})();
