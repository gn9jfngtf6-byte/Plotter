// quiz_komb.js — Quizfragen zur Kombinatorik (wird von 116_quiz.js bei Bedarf geladen)
// Je Ansicht 30 Fragen: 12 × Stufe 1 (Grundwissen), 10 × Stufe 2 (Verständnis), 8 × Stufe 3 (Knacknuss).
// {l, q, a, e}: a[0] ist die richtige Antwort (Anzeige gemischt)   ·   {l, q, tf, e}: Aussage, tf = wahr/falsch. Zahlen nachgerechnet (tr120).
(function () {
  const r = String.raw;
  (window.QUIZ_DATA = window.QUIZ_DATA || {}).komb = {

    // ───────────────────────── Produktregel ─────────────────────────
    tree: [
      { l: 1, q: r`Du hast $3$ Hosen und $4$ T-Shirts. Wie viele Outfits aus einer Hose und einem T-Shirt gibt es?`, a: [r`$12$`, r`$7$`, r`$64$`, r`$81$`], e: r`Zu jeder Hose passt jedes T-Shirt: $3\cdot4=12$.` },
      { l: 1, q: r`Wie heisst die Regel «Die Anzahlen der einzelnen Stufen werden multipliziert»?`, a: [r`Produktregel`, r`Summenregel`, r`Kettenregel`, r`Pascal-Regel`], e: r`Bei mehreren Stufen nacheinander multipliziert man die Anzahlen.` },
      { l: 1, q: r`Bei der Produktregel werden die Anzahlen der Stufen addiert.`, tf: false, e: r`Sie werden multipliziert: Jeder Ast verzweigt sich auf der nächsten Stufe erneut.` },
      { l: 1, q: r`Eine Auswahl hat zwei Stufen mit je $5$ Möglichkeiten. Wie viele Möglichkeiten gibt es?`, a: [r`$25$`, r`$10$`, r`$5$`, r`$32$`], e: r`$5\cdot5=25$.` },
      { l: 1, q: r`Eine Münze wird dreimal geworfen. Wie viele Folgen (z.B. KZK) gibt es?`, a: [r`$8$`, r`$6$`, r`$9$`, r`$3$`], e: r`$2\cdot2\cdot2=8$.` },
      { l: 1, q: r`Ein Würfel wird zweimal geworfen; die Reihenfolge zählt. Wie viele Ergebnisse gibt es?`, a: [r`$36$`, r`$12$`, r`$21$`, r`$64$`], e: r`$6\cdot6=36$.` },
      { l: 1, q: r`Was entspricht im Baumdiagramm einer Möglichkeit?`, a: [r`ein Pfad von der Wurzel bis zum Ende`, r`ein einzelner Ast`, r`eine Stufe`, r`ein Knoten der ersten Stufe`], e: r`Jede vollständige Auswahl ist ein Pfad durch alle Stufen.` },
      { l: 1, q: r`Die Mensa hat $3$ Suppen, $4$ Hauptgerichte und $2$ Desserts. Wie viele Menüs aus je einem gibt es?`, a: [r`$24$`, r`$9$`, r`$12$`, r`$14$`], e: r`$3\cdot4\cdot2=24$.` },
      { l: 1, q: r`Ein Baum mit $3$ Stufen zu je $2$ Ästen hat $8$ Pfade.`, tf: true, e: r`$2\cdot2\cdot2=8$.` },
      { l: 1, q: r`Ein Code besteht aus $2$ Buchstaben ($26$ möglich, Wiederholung erlaubt). Wie viele Codes gibt es?`, a: [r`$676$`, r`$52$`, r`$650$`, r`$28$`], e: r`$26\cdot26=676$.` },
      { l: 1, q: r`Im Baum für $3$ Suppen und $4$ Hauptgerichte: Wie viele Äste gehen von jeder Suppe aus?`, a: [r`$4$`, r`$3$`, r`$7$`, r`$12$`], e: r`Zu jeder Suppe gibt es $4$ Hauptgerichte.` },
      { l: 1, q: r`Vertauscht man die Reihenfolge der Stufen, ändert sich die Anzahl Pfade nicht.`, tf: true, e: r`Beim Multiplizieren spielt die Reihenfolge der Faktoren keine Rolle.` },

      { l: 2, q: r`$3$ Suppen, $4$ Hauptgerichte, $2$ Desserts; auf die Suppe darf man verzichten. Wie viele Menüs gibt es?`, a: [r`$32$`, r`$24$`, r`$25$`, r`$27$`], e: r`«Keine Suppe» ist eine vierte Wahl: $4\cdot4\cdot2=32$.` },
      { l: 2, q: r`Wie oben, aber Suppe und Dessert sind freiwillig. Wie viele Menüs gibt es?`, a: [r`$48$`, r`$32$`, r`$26$`, r`$60$`], e: r`$(3+1)\cdot4\cdot(2+1)=48$.` },
      { l: 2, q: r`Wie viele vierstellige Zahlen gibt es (erste Ziffer nicht $0$)?`, a: [r`$9000$`, r`$10\,000$`, r`$5040$`, r`$9999$`], e: r`$9\cdot10\cdot10\cdot10=9000$.` },
      { l: 2, q: r`Wie viele dreistellige Zahlen mit drei verschiedenen Ziffern gibt es?`, a: [r`$648$`, r`$720$`, r`$504$`, r`$900$`], e: r`Erste Stelle $9$ (ohne $0$), zweite $9$, dritte $8$: $9\cdot9\cdot8=648$.` },
      { l: 2, q: r`Ein Kennzeichen hat $2$ Buchstaben ($26$) und $3$ Ziffern, Wiederholung erlaubt. Wie viele gibt es?`, a: [r`$676\,000$`, r`$1676$`, r`$468\,000$`, r`$82$`], e: r`$26^2\cdot10^3=676\,000$.` },
      { l: 2, q: r`Wie viele sechsstellige Codes aus den Ziffern $0$ bis $9$ gibt es, wenn jede Ziffer höchstens einmal vorkommt?`, a: [r`$151\,200$`, r`$1\,000\,000$`, r`$210$`, r`$60$`], e: r`$10\cdot9\cdot8\cdot7\cdot6\cdot5=151\,200$.` },
      { l: 2, q: r`Ein Velo gibt es in $5$ Farben, $3$ Grössen und $2$ Ausstattungen. Zwei der Farben gibt es nur in einer Grösse. Wie viele Varianten gibt es?`, a: [r`$22$`, r`$30$`, r`$26$`, r`$18$`], e: r`$3\cdot3\cdot2+2\cdot1\cdot2=18+4=22$.` },
      { l: 2, q: r`Ein Baum hat Stufen mit $2$, $3$ und $4$ Ästen. Wie viele Pfade hat er?`, a: [r`$24$`, r`$9$`, r`$14$`, r`$20$`], e: r`$2\cdot3\cdot4=24$.` },
      { l: 2, q: r`Die Mensa hat $3$ Suppen und $4$ Hauptgerichte. Man nimmt genau eines davon: eine Suppe oder ein Hauptgericht. Wie viele Möglichkeiten gibt es?`, a: [r`$7$`, r`$12$`, r`$1$`, r`$14$`], e: r`Hier wird nur eine Stufe gewählt, aus $3+4$ Gerichten: Summe, nicht Produkt.` },
      { l: 2, q: r`Hat eine Stufe nur $1$ Möglichkeit, ändert sich die Anzahl Pfade nicht.`, tf: true, e: r`Multiplizieren mit $1$ ändert nichts.` },

      { l: 3, q: r`Wie viele Teiler hat $360=2^3\cdot3^2\cdot5$?`, a: [r`$24$`, r`$30$`, r`$6$`, r`$12$`], e: r`Ein Teiler ist $2^a\cdot3^b\cdot5^c$ mit $a\in\{0,\ldots,3\}$, $b\in\{0,1,2\}$, $c\in\{0,1\}$: $4\cdot3\cdot2=24$.` },
      { l: 3, q: r`Wie viele vierstellige Zahlen enthalten genau eine Ziffer $0$?`, a: [r`$2187$`, r`$2916$`, r`$729$`, r`$3000$`], e: r`Die $0$ steht an einer von $3$ Stellen (nicht vorne), die übrigen drei Ziffern sind $1$ bis $9$: $3\cdot9^3=2187$.` },
      { l: 3, q: r`Wie viele vierstellige Codes aus $0$ bis $9$ enthalten mindestens eine $7$?`, a: [r`$3439$`, r`$4000$`, r`$6561$`, r`$1000$`], e: r`Alle Codes minus die ohne $7$: $10^4-9^4=10\,000-6561=3439$.` },
      { l: 3, q: r`Ein Würfel wird dreimal geworfen. Bei wie vielen Ergebnissen kommt genau eine $6$ vor?`, a: [r`$75$`, r`$25$`, r`$125$`, r`$91$`], e: r`Die $6$ steht bei einem von $3$ Würfen, die anderen zwei sind keine $6$: $3\cdot5\cdot5=75$.` },
      { l: 3, q: r`$22$ T-Shirts, $12$ Hosen und $8$ Pullover; der Pullover ist freiwillig. Wie viele Outfits gibt es?`, a: [r`$2376$`, r`$2112$`, r`$2120$`, r`$2400$`], e: r`$22\cdot12\cdot(8+1)=2376$.` },
      { l: 3, q: r`Ein Baum mit $4$ Stufen hat $120$ Pfade. Die ersten drei Stufen haben $2$, $3$ und $4$ Äste. Wie viele Äste hat die vierte?`, a: [r`$5$`, r`$6$`, r`$111$`, r`$4$`], e: r`$2\cdot3\cdot4=24$, und $120:24=5$.` },
      { l: 3, q: r`Ein Baum mit $3$ Stufen zu je $3$ Ästen hat $9$ Pfade.`, tf: false, e: r`$3\cdot3\cdot3=27$ Pfade; $9$ wären es bei zwei Stufen.` },
      { l: 3, q: r`$3$ Suppen, $4$ Hauptgerichte, $2$ Desserts. Man darf höchstens einen Gang weglassen. Wie viele Menüs gibt es?`, a: [r`$50$`, r`$60$`, r`$24$`, r`$48$`], e: r`Alle drei: $24$; ohne Suppe $8$, ohne Hauptgericht $6$, ohne Dessert $12$: $24+8+6+12=50$.` }
    ],

    // ───────────────────────── Anordnen ─────────────────────────
    perm: [
      { l: 1, q: r`Berechne $5!$.`, a: [r`$120$`, r`$15$`, r`$25$`, r`$60$`], e: r`$5\cdot4\cdot3\cdot2\cdot1=120$.` },
      { l: 1, q: r`Wie gross ist $0!$?`, a: [r`$1$`, r`$0$`, r`nicht definiert`, r`$-1$`], e: r`Man setzt $0!=1$; dann stimmen die Formeln auch für $k=0$.` },
      { l: 1, q: r`$n!$ ist das Produkt aller natürlichen Zahlen von $1$ bis $n$.`, tf: true, e: r`$n!=n\cdot(n-1)\cdot\ldots\cdot2\cdot1$.` },
      { l: 1, q: r`Auf wie viele Arten können sich $4$ Personen in eine Reihe stellen?`, a: [r`$24$`, r`$16$`, r`$10$`, r`$4$`], e: r`$4!=24$.` },
      { l: 1, q: r`Auf wie viele Arten können sich $7$ Personen auf $7$ Stühle setzen?`, a: [r`$5040$`, r`$49$`, r`$28$`, r`$823\,543$`], e: r`$7!=5040$.` },
      { l: 1, q: r`Wie viele «Wörter» lassen sich aus den Buchstaben von OTTO bilden?`, a: [r`$6$`, r`$24$`, r`$12$`, r`$4$`], e: r`$\frac{4!}{2!\cdot2!}=6$.` },
      { l: 1, q: r`Wie viele «Wörter» lassen sich aus den Buchstaben A, B, C bilden?`, a: [r`$6$`, r`$3$`, r`$9$`, r`$27$`], e: r`$3!=6$: ABC, ACB, BAC, BCA, CAB, CBA.` },
      { l: 1, q: r`Aus den Buchstaben von ANNA lassen sich $24$ verschiedene Wörter bilden.`, tf: false, e: r`Je zwei A und N sind gleich: $\frac{4!}{2!\cdot2!}=6$.` },
      { l: 1, q: r`Berechne $\frac{6!}{5!}$.`, a: [r`$6$`, r`$1$`, r`$1.2$`, r`$30$`], e: r`$6!=6\cdot5!$, also bleibt $6$.` },
      { l: 1, q: r`Wie viele «Wörter» lassen sich aus den Buchstaben von MATHE bilden?`, a: [r`$120$`, r`$25$`, r`$60$`, r`$5$`], e: r`Fünf verschiedene Buchstaben: $5!=120$.` },
      { l: 1, q: r`Warum teilt man bei ANANAS durch $3!$?`, a: [r`Vertauscht man die drei A, entsteht dasselbe Wort.`, r`Weil das Wort drei Silben hat.`, r`Weil man drei Buchstaben weglässt.`, r`Weil es drei verschiedene Buchstaben gibt.`], e: r`Jedes Wort ist in $6!$ genau $3!$-mal (wegen der A) und $2!$-mal (wegen der N) gezählt.` },
      { l: 1, q: r`Auf wie viele Arten können sich $8$ Läuferinnen auf $8$ Bahnen verteilen?`, a: [r`$40\,320$`, r`$64$`, r`$36$`, r`$5040$`], e: r`$8!=40\,320$.` },

      { l: 2, q: r`Wie viele «Wörter» lassen sich aus den Buchstaben von ANANAS bilden?`, a: [r`$60$`, r`$720$`, r`$120$`, r`$360$`], e: r`$\frac{6!}{3!\cdot2!}=\frac{720}{12}=60$.` },
      { l: 2, q: r`Wie viele «Wörter» lassen sich aus den Buchstaben von KAPPA bilden?`, a: [r`$30$`, r`$60$`, r`$120$`, r`$20$`], e: r`A und P je zweimal: $\frac{5!}{2!\cdot2!}=30$.` },
      { l: 2, q: r`Berechne $\frac{10!}{8!}$.`, a: [r`$90$`, r`$2$`, r`$80$`, r`$1.25$`], e: r`$10\cdot9=90$.` },
      { l: 2, q: r`Berechne $\frac{200!}{199!}$.`, a: [r`$200$`, r`$1$`, r`$199$`, r`$1.005$`], e: r`$200!=200\cdot199!$.` },
      { l: 2, q: r`Ein Kind hat $4$ rote und $2$ blaue Bauklötze. Wie viele verschiedene Türme aus allen sechs gibt es?`, a: [r`$15$`, r`$720$`, r`$30$`, r`$8$`], e: r`$\frac{6!}{4!\cdot2!}=15$.` },
      { l: 2, q: r`$7$ Personen stellen sich in eine Reihe; A steht ganz links, B ganz rechts. Wie viele Anordnungen gibt es?`, a: [r`$120$`, r`$5040$`, r`$240$`, r`$720$`], e: r`Nur die übrigen $5$ werden angeordnet: $5!=120$.` },
      { l: 2, q: r`Wie viele «Wörter» lassen sich aus den Buchstaben von DAADD bilden?`, a: [r`$10$`, r`$20$`, r`$120$`, r`$5$`], e: r`D dreimal, A zweimal: $\frac{5!}{3!\cdot2!}=10$.` },
      { l: 2, q: r`Es gilt $\frac{12!}{10!\cdot3!}=22$.`, tf: true, e: r`$\frac{12\cdot11}{6}=22$.` },
      { l: 2, q: r`Welcher Term gibt die Anzahl Wörter aus den Buchstaben AAABC an?`, a: [r`$\frac{5!}{3!}$`, r`$5!$`, r`$\frac{5!}{3}$`, r`$\frac{5!}{3!\cdot2!}$`], e: r`Nur das A kommt mehrfach vor (dreimal): $\frac{5!}{3!}=20$.` },
      { l: 2, q: r`$4$ Bücher kommen ins Regal; ein bestimmtes Buch muss ganz links stehen. Wie viele Anordnungen gibt es?`, a: [r`$6$`, r`$24$`, r`$4$`, r`$18$`], e: r`Die übrigen drei Bücher: $3!=6$.` },

      { l: 3, q: r`Wie viele «Wörter» lassen sich aus den Buchstaben von MISSISSIPPI bilden?`, a: [r`$34\,650$`, r`$69\,300$`, r`$39\,916\,800$`, r`$1\,663\,200$`], e: r`I und S je viermal, P zweimal: $\frac{11!}{4!\cdot4!\cdot2!}=34\,650$.` },
      { l: 3, q: r`Wie viele «Wörter» lassen sich aus den Buchstaben von STATISTIK bilden?`, a: [r`$15\,120$`, r`$30\,240$`, r`$60\,480$`, r`$362\,880$`], e: r`S zweimal, T dreimal, I zweimal: $\frac{9!}{2!\cdot3!\cdot2!}=15\,120$.` },
      { l: 3, q: r`Wie viele Wörter aus den Buchstaben von MISSISSIPPI beginnen mit M?`, a: [r`$3150$`, r`$34\,650$`, r`$6300$`, r`$1575$`], e: r`Nach dem M folgen $10$ Buchstaben (I und S je viermal, P zweimal): $\frac{10!}{4!\cdot4!\cdot2!}=3150$.` },
      { l: 3, q: r`$10$ verschiedene Bücher, davon $3$ rote, kommen ins Regal; die roten sollen nebeneinander stehen. Wie viele Anordnungen gibt es?`, a: [r`$241\,920$`, r`$40\,320$`, r`$3\,628\,800$`, r`$30\,240$`], e: r`Die roten als ein Block: $8!$ Anordnungen, im Block $3!$: $8!\cdot3!=241\,920$.` },
      { l: 3, q: r`$12$ Personen stellen sich in eine Reihe; A ganz links, B ganz rechts. Wie viele Anordnungen gibt es?`, a: [r`$3\,628\,800$`, r`$479\,001\,600$`, r`$7\,257\,600$`, r`$39\,916\,800$`], e: r`Die übrigen $10$: $10!=3\,628\,800$.` },
      { l: 3, q: r`Vereinfache $\frac{(n+1)!}{(n-1)!}$.`, a: [r`$n\,(n+1)$`, r`$2$`, r`$n+1$`, r`$\frac{n+1}{n-1}$`], e: r`$(n+1)!=(n+1)\cdot n\cdot(n-1)!$.` },
      { l: 3, q: r`$3$ rote, $2$ blaue und $4$ grüne Kugeln werden in eine Reihe gelegt. Wie viele verschiedene Reihen gibt es?`, a: [r`$1260$`, r`$2520$`, r`$362\,880$`, r`$24$`], e: r`$\frac{9!}{3!\cdot2!\cdot4!}=1260$.` },
      { l: 3, q: r`In wie vielen Anordnungen von A, B, C, D, E stehen A und B nebeneinander?`, a: [r`$48$`, r`$24$`, r`$120$`, r`$12$`], e: r`AB als ein Block: $4!$ Anordnungen, im Block AB oder BA: $4!\cdot2=48$.` }
    ],

    // ───────────────────────── Auswählen k aus n ─────────────────────────
    sel: [
      { l: 1, q: r`Ein Zahlenschloss hat $3$ Ringe mit den Ziffern $0$ bis $9$. Wie viele Codes gibt es?`, a: [r`$1000$`, r`$720$`, r`$30$`, r`$120$`], e: r`Mit Wiederholung, mit Reihenfolge: $10^3=1000$.` },
      { l: 1, q: r`Bei einem Rennen starten $10$ Pferde. Wie viele Möglichkeiten gibt es für die Plätze $1$, $2$, $3$?`, a: [r`$720$`, r`$1000$`, r`$120$`, r`$30$`], e: r`Ohne Wiederholung, mit Reihenfolge: $10\cdot9\cdot8=720$.` },
      { l: 1, q: r`Berechne $\binom52$.`, a: [r`$10$`, r`$20$`, r`$25$`, r`$2.5$`], e: r`$\frac{5\cdot4}{2\cdot1}=10$.` },
      { l: 1, q: r`Welches Modell passt zum Lotto ($6$ aus $42$ ankreuzen)?`, a: [r`ohne Reihenfolge, ohne Wiederholung`, r`mit Reihenfolge, ohne Wiederholung`, r`mit Reihenfolge, mit Wiederholung`, r`ohne Reihenfolge, mit Wiederholung`], e: r`Es zählt nur, welche Zahlen angekreuzt sind, und jede höchstens einmal: Binomialkoeffizient.` },
      { l: 1, q: r`Bei einer Variation spielt die Reihenfolge eine Rolle.`, tf: true, e: r`Variationen zählen geordnete Auswahlen; bei Kombinationen ist die Reihenfolge egal.` },
      { l: 1, q: r`Eine Münze wird sechsmal geworfen. Wie viele Folgen gibt es?`, a: [r`$64$`, r`$12$`, r`$36$`, r`$720$`], e: r`$2^6=64$.` },
      { l: 1, q: r`Berechne $\binom63$.`, a: [r`$20$`, r`$120$`, r`$18$`, r`$2$`], e: r`$\frac{6\cdot5\cdot4}{3\cdot2\cdot1}=20$.` },
      { l: 1, q: r`Berechne $\binom70$.`, a: [r`$1$`, r`$0$`, r`$7$`, r`nicht definiert`], e: r`Es gibt genau eine Art, nichts auszuwählen: $\frac{7!}{0!\cdot7!}=1$.` },
      { l: 1, q: r`Welche Formel gilt mit Reihenfolge und mit Wiederholung?`, a: [r`$n^k$`, r`$k^n$`, r`$\frac{n!}{(n-k)!}$`, r`$\binom nk$`], e: r`Für jeden der $k$ Züge gibt es wieder $n$ Möglichkeiten.` },
      { l: 1, q: r`Es gilt $\binom{10}{9}=\binom{10}{1}$.`, tf: true, e: r`$9$ auswählen heisst $1$ weglassen: beide sind $10$.` },
      { l: 1, q: r`$10$ Personen geben sich alle gegenseitig die Hand. Wie viele Handschläge gibt es?`, a: [r`$45$`, r`$90$`, r`$100$`, r`$20$`], e: r`$\binom{10}{2}=45$.` },
      { l: 1, q: r`Welche Formel gilt mit Reihenfolge und ohne Wiederholung?`, a: [r`$\frac{n!}{(n-k)!}$`, r`$n^k$`, r`$\binom nk$`, r`$\frac{n!}{k!}$`], e: r`$n\cdot(n-1)\cdot\ldots\cdot(n-k+1)=\frac{n!}{(n-k)!}$.` },

      { l: 2, q: r`Beim Schweizer Lotto kreuzt man $6$ von $42$ Zahlen an. Wie viele Tipps gibt es?`, a: [r`$5\,245\,786$`, r`$3\,776\,965\,920$`, r`$252$`, r`$5\,489\,031\,744$`], e: r`$\binom{42}{6}=5\,245\,786$.` },
      { l: 2, q: r`Aus $20$ Personen wird ein Team von $4$ gebildet. Wie viele Teams gibt es?`, a: [r`$4845$`, r`$116\,280$`, r`$160\,000$`, r`$80$`], e: r`$\binom{20}{4}=4845$.` },
      { l: 2, q: r`Beim Grand Prix starten $20$ Fahrer. Wie viele Möglichkeiten gibt es für das Podest?`, a: [r`$6840$`, r`$1140$`, r`$8000$`, r`$60$`], e: r`$20\cdot19\cdot18=6840$.` },
      { l: 2, q: r`$15$ Personen stossen alle miteinander an. Wie oft klingen die Gläser?`, a: [r`$105$`, r`$210$`, r`$225$`, r`$30$`], e: r`$\binom{15}{2}=105$.` },
      { l: 2, q: r`Warum gibt es aus $5$ Personen sechsmal weniger Dreiergruppen als Verteilungen von drei verschiedenen Ämtern?`, a: [r`Jede Gruppe lässt sich auf $3!=6$ Arten auf die Ämter verteilen.`, r`Weil es $6$ Ämter gibt.`, r`Weil $5+1=6$ ist.`, r`Weil man mit Zurücklegen zieht.`], e: r`Ämter: $5\cdot4\cdot3=60$; Gruppen: $\frac{60}{3!}=10$.` },
      { l: 2, q: r`In einer Reihe stehen $10$ Stühle. Wie viele Sitzordnungen gibt es für $6$ Personen?`, a: [r`$151\,200$`, r`$210$`, r`$1\,000\,000$`, r`$60$`], e: r`$10\cdot9\cdot8\cdot7\cdot6\cdot5=151\,200$.` },
      { l: 2, q: r`Ein Test hat $6$ Fragen mit je $3$ Antworten. Auf wie viele Arten kann man ihn ausfüllen?`, a: [r`$729$`, r`$216$`, r`$18$`, r`$120$`], e: r`$3^6=729$.` },
      { l: 2, q: r`Mit Zurücklegen kann man mehr Kugeln ziehen, als in der Urne liegen ($k>n$).`, tf: true, e: r`Jede Kugel kommt zurück; ohne Zurücklegen gilt dagegen $k\leq n$.` },
      { l: 2, q: r`Wie viele vierstellige PIN-Codes gibt es nur aus den Ziffern $1$, $3$, $5$, $7$, $9$?`, a: [r`$625$`, r`$1024$`, r`$120$`, r`$20$`], e: r`$5^4=625$.` },
      { l: 2, q: r`Man wählt $3$ von $8$ Beilagen. Wie viele Möglichkeiten gibt es?`, a: [r`$56$`, r`$336$`, r`$512$`, r`$24$`], e: r`$\binom83=56$.` },

      { l: 3, q: r`Auf wie viele Arten lassen sich $12$ Personen in zwei Sechserteams aufteilen?`, a: [r`$462$`, r`$924$`, r`$72$`, r`$665\,280$`], e: r`$\binom{12}{6}=924$ zählt jede Aufteilung doppelt (Team A und Team B vertauscht): $924:2=462$.` },
      { l: 3, q: r`Aus $52$ Karten erhält man $5$ (Reihenfolge egal). Wie viele Blätter gibt es?`, a: [r`$2\,598\,960$`, r`$311\,875\,200$`, r`$380\,204\,032$`, r`$260$`], e: r`$\binom{52}{5}=2\,598\,960$.` },
      { l: 3, q: r`Wie viele Lotto-Tipps ($6$ aus $42$) haben genau $5$ Richtige?`, a: [r`$216$`, r`$6$`, r`$36$`, r`$252$`], e: r`$5$ der $6$ richtigen und $1$ der $36$ falschen Zahlen: $\binom65\cdot\binom{36}{1}=216$.` },
      { l: 3, q: r`Aus einer Urne mit $5$ Kugeln werden $3$ mit Zurücklegen gezogen; die Reihenfolge zählt nicht. Wie viele Möglichkeiten gibt es?`, a: [r`$35$`, r`$10$`, r`$125$`, r`$60$`], e: r`Kombination mit Wiederholung: $\binom{5+3-1}{3}=\binom73=35$.` },
      { l: 3, q: r`Es ist $\binom73=35$. Wie viele geordnete Auswahlen von $3$ aus $7$ ohne Wiederholung gibt es?`, a: [r`$210$`, r`$35$`, r`$105$`, r`$343$`], e: r`Jede Auswahl lässt sich auf $3!=6$ Arten ordnen: $6\cdot35=210$.` },
      { l: 3, q: r`Aus $6$ Frauen und $5$ Männern wird ein Komitee aus $2$ Frauen und $2$ Männern gebildet. Wie viele gibt es?`, a: [r`$150$`, r`$330$`, r`$25$`, r`$600$`], e: r`$\binom62\cdot\binom52=15\cdot10=150$.` },
      { l: 3, q: r`Es gilt $\binom nk=\binom n{n-k}$.`, tf: true, e: r`$k$ auswählen ist dasselbe wie $n-k$ weglassen.` },
      { l: 3, q: r`$4$ verschiedene Autos parken auf $10$ Parkplätzen. Wie viele Möglichkeiten gibt es?`, a: [r`$5040$`, r`$10\,000$`, r`$210$`, r`$40$`], e: r`Ohne Wiederholung, mit Reihenfolge: $10\cdot9\cdot8\cdot7=5040$.` }
    ],

    // ───────────────────────── Wege im Gitter ─────────────────────────
    grid: [
      { l: 1, q: r`Ein kürzester Weg führt $4$ Blöcke nach Osten und $3$ nach Norden. Aus wie vielen Schritten besteht er?`, a: [r`$7$`, r`$12$`, r`$4$`, r`$35$`], e: r`$4+3=7$ Schritte.` },
      { l: 1, q: r`Wie viele kürzeste Wege gibt es bei $1$ Schritt nach Osten und $1$ nach Norden?`, a: [r`$2$`, r`$1$`, r`$4$`, r`$3$`], e: r`ON oder NO.` },
      { l: 1, q: r`Wie viele kürzeste Wege gibt es bei $5$ Schritten nach Osten und $0$ nach Norden?`, a: [r`$1$`, r`$5$`, r`$0$`, r`$120$`], e: r`Man geht nur geradeaus: OOOOO.` },
      { l: 1, q: r`Jeder kürzeste Weg mit $4$ Schritten nach Osten und $3$ nach Norden enthält genau $3$ Schritte nach Norden.`, tf: true, e: r`Mehr Schritte nach Norden würden einen Umweg bedeuten.` },
      { l: 1, q: r`Wie viele kürzeste Wege gibt es bei $2$ Schritten nach Osten und $2$ nach Norden?`, a: [r`$6$`, r`$4$`, r`$8$`, r`$24$`], e: r`$\frac{4!}{2!\cdot2!}=6$.` },
      { l: 1, q: r`Wie viele kürzeste Wege gibt es bei $4$ Schritten nach Osten und $3$ nach Norden?`, a: [r`$35$`, r`$12$`, r`$5040$`, r`$7$`], e: r`$\binom73=35$.` },
      { l: 1, q: r`Welches Wort gehört zu einem kürzesten Weg mit $2$ Schritten nach Osten und $1$ nach Norden?`, a: [r`OON`, r`ONNO`, r`OOO`, r`NNO`], e: r`Zwei O und ein N.` },
      { l: 1, q: r`Welche Zahl steht an der Kreuzung $1$ Block östlich und $1$ Block nördlich von A?`, a: [r`$2$`, r`$1$`, r`$3$`, r`$4$`], e: r`Man kommt von links oder von unten: $1+1=2$.` },
      { l: 1, q: r`Wie entsteht die Zahl an einer Kreuzung?`, a: [r`Summe der Zahlen links davon und darunter`, r`Produkt der Zahlen links davon und darunter`, r`Zahl links davon plus $1$`, r`Anzahl Schritte bis dorthin`], e: r`Jeder Weg kommt von links oder von unten.` },
      { l: 1, q: r`Von A nach B gibt es gleich viele kürzeste Wege wie von B nach A.`, tf: true, e: r`Jeder Weg lässt sich rückwärts gehen.` },
      { l: 1, q: r`Welcher Ausdruck gibt die Anzahl Wege mit $5$ Schritten nach Osten und $2$ nach Norden an?`, a: [r`$\binom72$`, r`$\binom52$`, r`$\frac{7!}{5!}$`, r`$5\cdot2$`], e: r`Aus $7$ Schritten werden die $2$ nach Norden ausgewählt.` },
      { l: 1, q: r`Wie viele kürzeste Wege gibt es bei $3$ Schritten nach Osten und $1$ nach Norden?`, a: [r`$4$`, r`$3$`, r`$6$`, r`$24$`], e: r`Der Schritt nach Norden ist der 1., 2., 3. oder 4.` },

      { l: 2, q: r`Wie viele kürzeste Wege gibt es bei $5$ Schritten nach Osten und $2$ nach Norden?`, a: [r`$21$`, r`$10$`, r`$42$`, r`$5040$`], e: r`$\binom72=21$.` },
      { l: 2, q: r`Wie viele kürzeste Wege gibt es im Quadrat mit $3$ Schritten nach Osten und $3$ nach Norden?`, a: [r`$20$`, r`$9$`, r`$36$`, r`$720$`], e: r`$\binom63=20$.` },
      { l: 2, q: r`Es gilt $\binom73=\binom74$.`, tf: true, e: r`$3$ Schritte nach Norden auswählen heisst, die $4$ nach Osten festlegen.` },
      { l: 2, q: r`Welche Zahl steht an der Kreuzung $3$ Blöcke östlich und $2$ nördlich von A?`, a: [r`$10$`, r`$6$`, r`$5$`, r`$20$`], e: r`$\binom52=10$.` },
      { l: 2, q: r`Links einer Kreuzung steht $20$, darunter $15$. Welche Zahl steht an der Kreuzung?`, a: [r`$35$`, r`$300$`, r`$5$`, r`$21$`], e: r`$20+15=35$.` },
      { l: 2, q: r`Wie viele verschiedene Wörter aus $4$-mal O und $2$-mal N gibt es?`, a: [r`$15$`, r`$8$`, r`$30$`, r`$720$`], e: r`$\frac{6!}{4!\cdot2!}=15$.` },
      { l: 2, q: r`Ein Weg führt von A über C nach B. Von A nach C gibt es $3$ Wege, von C nach B $6$. Wie viele Wege von A nach B gehen durch C?`, a: [r`$18$`, r`$9$`, r`$36$`, r`$3$`], e: r`Produktregel: $3\cdot6=18$.` },
      { l: 2, q: r`Bei $8$ Schritten nach Osten und $8$ nach Norden gibt es $12\,870$ kürzeste Wege.`, tf: true, e: r`$\binom{16}{8}=12\,870$.` },
      { l: 2, q: r`Wie viele kürzeste Wege führen zur Kreuzung $4$ Blöcke östlich und $0$ nördlich von A?`, a: [r`$1$`, r`$4$`, r`$0$`, r`$5$`], e: r`Am unteren Rand steht überall $1$.` },
      { l: 2, q: r`Welche Zahlen stehen an den Kreuzungen, die $4$ Schritte von A entfernt sind?`, a: [r`$1,\ 4,\ 6,\ 4,\ 1$`, r`$1,\ 3,\ 3,\ 1$`, r`$1,\ 2,\ 3,\ 2,\ 1$`, r`$4,\ 4,\ 4,\ 4,\ 4$`], e: r`Das ist die Zeile $4$ des Pascal-Dreiecks: $\binom40,\ldots,\binom44$.` },

      { l: 3, q: r`Wie viele kürzeste Wege mit $4$ Schritten nach Osten und $3$ nach Norden gehen nicht durch die Kreuzung $2$ östlich, $1$ nördlich von A?`, a: [r`$17$`, r`$18$`, r`$35$`, r`$32$`], e: r`Durch die Kreuzung: $\binom31\cdot\binom42=3\cdot6=18$; nicht durch: $35-18=17$.` },
      { l: 3, q: r`Wie gross ist die Summe der Zahlen an allen Kreuzungen, die $5$ Schritte von A entfernt sind?`, a: [r`$32$`, r`$25$`, r`$30$`, r`$120$`], e: r`Jede Folge aus $5$ Schritten (O oder N) ist ein Weg: $2^5=32$.` },
      { l: 3, q: r`Im Raum: $2$ Schritte nach Osten, $2$ nach Norden, $2$ nach oben. Wie viele kürzeste Wege gibt es?`, a: [r`$90$`, r`$20$`, r`$720$`, r`$8$`], e: r`$\frac{6!}{2!\cdot2!\cdot2!}=90$.` },
      { l: 3, q: r`Bei wie vielen Schritten nach Osten und gleich vielen nach Norden gibt es genau $70$ Wege?`, a: [r`$4$`, r`$5$`, r`$7$`, r`$35$`], e: r`$\binom84=70$.` },
      { l: 3, q: r`Ein Weg mit $4$ Schritten nach Osten und $3$ nach Norden soll mit einem Schritt nach Norden beginnen. Wie viele solche Wege gibt es?`, a: [r`$15$`, r`$20$`, r`$35$`, r`$6$`], e: r`Danach bleiben $4$-mal O und $2$-mal N: $\binom62=15$.` },
      { l: 3, q: r`Wie viele Wege mit $4$ Schritten nach Osten und $3$ nach Norden enden mit zwei Schritten nach Osten?`, a: [r`$10$`, r`$15$`, r`$20$`, r`$5$`], e: r`Davor stehen $2$-mal O und $3$-mal N: $\binom52=10$.` },
      { l: 3, q: r`Warum gibt es gleich viele Folgen von $7$ Münzwürfen mit genau $3$-mal Kopf wie Wege mit $4$ Schritten nach Osten und $3$ nach Norden?`, a: [r`Beides sind Wörter aus $7$ Zeichen, davon $3$ gleiche und $4$ gleiche.`, r`Weil eine Münze zwei Seiten hat.`, r`Weil $7$ eine Primzahl ist.`, r`Das ist Zufall; die Anzahlen sind verschieden.`], e: r`Beide Anzahlen sind $\binom73=35$.` },
      { l: 3, q: r`Wie viele Wege aus genau $6$ Schritten gibt es, wenn jeder Schritt nach Osten oder nach Norden gehen darf?`, a: [r`$64$`, r`$20$`, r`$36$`, r`$720$`], e: r`$2^6=64$; das ist auch die Summe der Zeile $6$ im Pascal-Dreieck.` }
    ]
  };
})();
