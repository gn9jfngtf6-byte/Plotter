// kq_ta.js — Kurzquiz zum Dossier «Textaufgaben» (HMS und KG, 1. Jahr; wird von 117_kurzquiz.js bei Bedarf geladen)
// Aufbau wie kq_quad.js: 10 Fragen je Kapitel (fünf Stichworte × Fassung A, B). c: Kontrollrechnungen. Mit der Quelldatei abgeglichen (tr108).
(function () {
  const r = String.raw;
  (window.KQ_DATA = window.KQ_DATA || {}).ta = {
    ta: {
      goal: r`Du kannst einen Text in eine Gleichung übersetzen, sie lösen und die Antwort am Text prüfen.`,
      view: 'eq',
      ks: [r`Text in einen Term übersetzen`, r`Zahlenaufgabe lösen`, r`Altersaufgabe: Tabelle mit $x$`, r`Lösungen am Text prüfen`, r`Bewegungsaufgabe: Gleichung aufstellen`],
      us: [r`Zusammenfassung «Übersetzen» (Tabelle)`, r`Beispiel 4 der Zusammenfassung und die ersten Übungen (Zahlenaufgaben)`, r`Einstieg a) bis c) (Altersaufgabe mit Tabelle)`, r`Beispiel 3 der Zusammenfassung und die Checkliste vor der Abgabe`, r`Einstieg d) und Beispiel 2 der Zusammenfassung (Bewegung)`],
      qs: [
        { q: r`Wie schreibt man «um $7$ grösser als das Doppelte einer Zahl $x$» als Term?`,
          a: [r`$2x+7$`, r`$2(x+7)$`, r`$7x+2$`, r`$2x-7$`],
          f: [r`Das ist das Doppelte der um $7$ vergrösserten Zahl. Im Text wird zuerst verdoppelt und dann $7$ addiert: $2x+7$.`, r`Die Zahlen sind vertauscht: Verdoppelt wird $x$ (also $2x$), und $7$ kommt dazu.`, r`«Grösser als» heisst addieren. $2x-7$ wäre «um $7$ kleiner als das Doppelte».`],
          s: [r`Das Doppelte der Zahl: $2x$.`, r`Um $7$ grösser: $7$ addieren.`, r`$2x+7$. Probe mit $x=3$: Das Doppelte ist $6$, um $7$ grösser ist $13$.`],
          c: [2 * 3 + 7 === 13, 2 * (3 + 7) === 20] },
        { q: r`Wie schreibt man «das Dreifache der um $4$ verkleinerten Zahl $x$» als Term?`,
          a: [r`$3(x-4)$`, r`$3x-4$`, r`$4-3x$`, r`$\dfrac{x-4}{3}$`],
          f: [r`Das ist das um $4$ verkleinerte Dreifache. Im Text wird zuerst $4$ abgezogen und dann verdreifacht: Es braucht die Klammer.`, r`Die Reihenfolge der Subtraktion ist verkehrt, und die Klammer fehlt: Von $x$ wird $4$ abgezogen, dann wird das Ergebnis verdreifacht.`, r`Das wäre ein Drittel der verkleinerten Zahl. «Das Dreifache» heisst mal $3$.`],
          s: [r`Die um $4$ verkleinerte Zahl: $x-4$.`, r`Davon das Dreifache: mal $3$, mit Klammer.`, r`$3(x-4)$. Probe mit $x=10$: verkleinert $6$, das Dreifache ist $18$.`],
          c: [3 * (10 - 4) === 18, 3 * 10 - 4 === 26] },

        { q: r`Das Vierfache einer Zahl ist um $21$ kleiner als ihr Siebenfaches. Wie heisst die Zahl?`,
          a: [r`$7$`, r`$-7$`, r`$\frac{21}{11}$`, r`$3$`],
          f: [r`Vermutlich hast du $4x-21=7x$ aufgestellt. Kleiner ist aber das Vierfache: Man muss zum Vierfachen $21$ addieren, um das Siebenfache zu erhalten, $4x+21=7x$.`, r`Vermutlich hast du $4x+7x=21$ gerechnet. Verglichen werden die beiden Vielfachen: $4x=7x-21$.`, r`Vermutlich hast du $21:7$ gerechnet. Aus $4x=7x-21$ folgt $3x=21$, also $x=21:3$.`],
          s: [r`Sei $x$ die Zahl. Gleichung: $4x=7x-21$.`, r`$21=3x$, also $x=7$.`, r`Probe am Text: $4\cdot7=28$ und $7\cdot7=49$; $28$ ist um $21$ kleiner als $49$.`],
          c: [4 * 7 === 7 * 7 - 21, 4 * -7 - 21 === 7 * -7] },
        { q: r`Das Dreifache einer Zahl ist um $20$ grösser als die Zahl selbst. Wie heisst die Zahl?`,
          a: [r`$10$`, r`$-10$`, r`$5$`, r`$\frac{20}{3}$`],
          f: [r`Vermutlich hast du $3x+20=x$ aufgestellt. Grösser ist aber das Dreifache: Man muss zur Zahl $20$ addieren, um das Dreifache zu erhalten, $3x=x+20$.`, r`Vermutlich hast du $3x+x=20$ gerechnet. Verglichen werden die beiden Grössen: $3x=x+20$.`, r`Vermutlich hast du $3x=20$ aufgestellt und «die Zahl selbst» vergessen. Es heisst $3x=x+20$.`],
          s: [r`Sei $x$ die Zahl. Gleichung: $3x=x+20$.`, r`$2x=20$, also $x=10$.`, r`Probe am Text: $3\cdot10=30$; $30$ ist um $20$ grösser als $10$.`],
          c: [3 * 10 === 10 + 20, 3 * -10 + 20 === -10] },

        { q: r`Eine Mutter ist heute dreimal so alt wie ihr Sohn. Der Sohn ist heute $x$ Jahre alt. Wie alt ist die Mutter in $5$ Jahren?`,
          a: [r`$3x+5$`, r`$3(x+5)$`, r`$3x$`, r`$x+5$`],
          f: [r`Das wäre das Dreifache des Alters, das der Sohn in $5$ Jahren hat. Die Mutter wird aber auch nur $5$ Jahre älter: zu ihrem heutigen Alter $3x$ kommen $5$ dazu.`, r`Das ist das Alter der Mutter heute. In $5$ Jahren ist auch sie $5$ Jahre älter.`, r`Das ist das Alter des Sohnes in $5$ Jahren. Die Mutter ist heute $3x$ Jahre alt.`],
          s: [r`Tabelle, Spalte «heute»: Sohn $x$, Mutter $3x$.`, r`Spalte «in $5$ Jahren»: Beide werden $5$ Jahre älter, Sohn $x+5$, Mutter $3x+5$.`, r`Beispiel: Sohn $10$, Mutter $30$; in $5$ Jahren $15$ und $35$.`],
          c: [3 * 10 + 5 === 35, 3 * (10 + 5) === 45] },
        { q: r`Ein Vater ist heute viermal so alt wie seine Tochter. Die Tochter ist heute $x$ Jahre alt. Wie alt war der Vater vor $3$ Jahren?`,
          a: [r`$4x-3$`, r`$4(x-3)$`, r`$4x$`, r`$x-3$`],
          f: [r`Das wäre das Vierfache des Alters, das die Tochter vor $3$ Jahren hatte. Der Vater war aber auch nur $3$ Jahre jünger: von seinem heutigen Alter $4x$ werden $3$ abgezogen.`, r`Das ist das Alter des Vaters heute. Vor $3$ Jahren war auch er $3$ Jahre jünger.`, r`Das ist das Alter der Tochter vor $3$ Jahren. Der Vater ist heute $4x$ Jahre alt.`],
          s: [r`Tabelle, Spalte «heute»: Tochter $x$, Vater $4x$.`, r`Spalte «vor $3$ Jahren»: Beide waren $3$ Jahre jünger, Tochter $x-3$, Vater $4x-3$.`, r`Beispiel: Tochter $10$, Vater $40$; vor $3$ Jahren $7$ und $37$.`],
          c: [4 * 10 - 3 === 37, 4 * (10 - 3) === 28] },

        { q: r`Ein Rechteck ist $2$ cm länger als breit und hat die Fläche $35$ cm$^2$. Für die Breite $x$ hat die Gleichung $x(x+2)=35$ die Lösungen $x=5$ und $x=-7$. Wie breit ist das Rechteck?`,
          a: [r`$5$ cm`, r`$5$ cm oder $-7$ cm`, r`$7$ cm`, r`$-7$ cm`],
          f: [r`Beide Zahlen lösen die Gleichung, aber nicht beide passen zum Text: Eine Länge kann nicht negativ sein. $-7$ wird verworfen.`, r`$7$ cm ist die Länge ($5+2$), oder du hast bei $-7$ das Minus weggelassen. Gefragt ist die Breite $x$.`, r`Eine Breite von $-7$ cm gibt es nicht. Lösungen, die nicht zum Text passen, werden verworfen.`],
          s: [r`Lösungen der Gleichung: $x=5$ und $x=-7$.`, r`$x$ ist eine Länge: $-7$ ist nicht sinnvoll und wird verworfen.`, r`Breite $5$ cm, Länge $7$ cm. Probe am Text: $7-5=2$ und $5\cdot7=35$.`],
          c: [5 * (5 + 2) === 35, -7 * (-7 + 2) === 35] },
        { q: r`An einem Fest stösst jede Person mit jeder anderen einmal an; es klingt $45$-mal. Für die Anzahl Personen $n$ hat die Gleichung $\dfrac{n(n-1)}{2}=45$ die Lösungen $n=10$ und $n=-9$. Wie viele Personen sind es?`,
          a: [r`$10$ Personen`, r`$10$ oder $-9$ Personen`, r`$9$ Personen`, r`$-9$ Personen`],
          f: [r`Beide Zahlen lösen die Gleichung, aber nicht beide passen zum Text: Eine Anzahl Personen kann nicht negativ sein. $-9$ wird verworfen.`, r`Du hast bei $-9$ das Minus weggelassen. Probe: $9$ Personen stossen $\frac{9\cdot8}{2}=36$-mal an, nicht $45$-mal.`, r`Eine Anzahl von $-9$ Personen gibt es nicht. Lösungen, die nicht zum Text passen, werden verworfen.`],
          s: [r`Lösungen der Gleichung: $n=10$ und $n=-9$.`, r`$n$ ist eine Anzahl Personen: $-9$ ist nicht sinnvoll und wird verworfen.`, r`Es sind $10$ Personen. Probe am Text: $\frac{10\cdot9}{2}=45$.`],
          c: [10 * 9 / 2 === 45, -9 * -10 / 2 === 45, 9 * 8 / 2 === 36] },

        { q: r`Zwei Velos starten gleichzeitig an zwei Orten, die $70$ km auseinander liegen, und fahren mit $20$ km/h und $15$ km/h aufeinander zu. Welche Gleichung liefert die Zeit $t$ (in h) bis zum Treffen?`,
          a: [r`$20t+15t=70$`, r`$20+15=70t$`, r`$20t-15t=70$`, r`$20t\cdot15t=70$`],
          f: [r`Auf beiden Seiten müssen Wege stehen. $20+15$ ist eine Geschwindigkeit, $70t$ hat keine passende Bedeutung. Weg ist Geschwindigkeit mal Zeit.`, r`Das wäre richtig, wenn das schnellere Velo das langsamere einholen müsste. Hier fahren sie aufeinander zu: Die Wege ergänzen sich zu $70$ km.`, r`Die beiden Wege werden addiert, nicht multipliziert: Zusammen legen die Velos die $70$ km zurück.`],
          s: [r`Weg $=$ Geschwindigkeit $\cdot$ Zeit: Die Velos fahren $20t$ und $15t$ Kilometer.`, r`Beim Treffen haben sie zusammen $70$ km zurückgelegt: $20t+15t=70$.`, r`$35t=70$, $t=2$: Sie treffen sich nach $2$ Stunden.`],
          c: [20 * 2 + 15 * 2 === 70] },
        { q: r`Zwei Wanderer starten gleichzeitig an zwei Orten, die $27$ km auseinander liegen, und gehen mit $5$ km/h und $4$ km/h aufeinander zu. Welche Gleichung liefert die Zeit $t$ (in h) bis zum Treffen?`,
          a: [r`$5t+4t=27$`, r`$5+4=27t$`, r`$5t-4t=27$`, r`$5t\cdot4t=27$`],
          f: [r`Auf beiden Seiten müssen Wege stehen. $5+4$ ist eine Geschwindigkeit, $27t$ hat keine passende Bedeutung. Weg ist Geschwindigkeit mal Zeit.`, r`Das wäre richtig, wenn der schnellere Wanderer den langsameren einholen müsste. Hier gehen sie aufeinander zu: Die Wege ergänzen sich zu $27$ km.`, r`Die beiden Wege werden addiert, nicht multipliziert: Zusammen legen die Wanderer die $27$ km zurück.`],
          s: [r`Weg $=$ Geschwindigkeit $\cdot$ Zeit: Die Wanderer gehen $5t$ und $4t$ Kilometer.`, r`Beim Treffen haben sie zusammen $27$ km zurückgelegt: $5t+4t=27$.`, r`$9t=27$, $t=3$: Sie treffen sich nach $3$ Stunden.`],
          c: [5 * 3 + 4 * 3 === 27] }
      ]
    }
  };
})();
