// kq_glp.js — Kurzquiz zum Dossier «Gleichungen mit Parametern» (nur KG, 1. Jahr; wird von 117_kurzquiz.js bei Bedarf geladen)
// Aufbau wie kq_quad.js: 10 Fragen (fünf Stichworte × Fassung A, B). c: Kontrollrechnungen. Mit der Quelldatei abgeglichen (tr109).
(function () {
  const r = String.raw, eq = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  const A = [1, 2, 7, -3, 0.5];
  (window.KQ_DATA = window.KQ_DATA || {}).glp = {
    gp: {
      goal: r`Du kannst Gleichungen mit Parametern nach der Unbekannten auflösen und Formeln umstellen.`,
      view: 'eq',
      ks: [r`Unbekannte und Parameter unterscheiden`, r`Die Unbekannte ausklammern`, r`Formel nach einer Grösse umstellen`, r`Nicht durch null dividieren`, r`Ausklammern, faktorisieren, kürzen`],
      us: [r`Einstieg «Immer dasselbe Ergebnis?» und Merke «Gleichungen mit Parametern»`, r`Zusammenfassung «Unbekannte ausklammern» und die Übung «Lösen Sie die Gleichungen nach $x$ auf»`, r`Zusammenfassung «Formeln umstellen» und die Übung «Formeln umstellen»`, r`Zusammenfassung «Division durch null»`, r`Zusammenfassung «Ausklammern, faktorisieren, kürzen» und die Übungen dazu`],
      qs: [
        { q: r`Die Gleichung $ax+2=10$ wird nach $x$ aufgelöst. Welche Rolle hat $a$?`,
          a: [r`$a$ ist ein Parameter: eine feste, aber beliebige Zahl, mit der man wie mit einer Zahl rechnet.`, r`$a$ ist eine zweite Unbekannte, die man ebenfalls ausrechnen muss.`, r`$a$ ist eine Einheit wie cm oder kg.`, r`$a$ steht immer für die Zahl $1$.`],
          f: [r`Gesucht ist nur $x$. Der Parameter $a$ bleibt im Ergebnis stehen: Es entsteht eine Formel, die für jedes $a$ die Lösung liefert.`, r`$a$ ist ein Platzhalter für eine Zahl, keine Masseinheit. Für jede Zahl, die man einsetzt, entsteht eine andere Gleichung.`, r`$a$ kann für jede Zahl stehen. Für $a=1$ ist $x=8$, für $a=2$ ist $x=4$: Deshalb rechnet man allgemein mit $a$.`],
          s: [r`Die Unbekannte ist $x$: Nach ihr wird aufgelöst.`, r`Der Parameter $a$ wird wie eine Zahl behandelt: $ax=8$, also $x=\frac8a$ (für $a\neq0$).`, r`Das Ergebnis gilt für jedes $a$, z. B. $a=2$: $x=4$.`],
          c: [A.every(a => eq(a * (8 / a) + 2, 10)), 8 / 2 === 4] },
        { q: r`Die Gleichung $ax-3=9$ hat die Lösung $x=\dfrac{12}{a}$. Was bedeutet dieses Ergebnis?`,
          a: [r`Für jedes $a\neq0$ liefert die Formel die Lösung, z. B. $x=4$ für $a=3$.`, r`Die Gleichung ist noch nicht gelöst, weil im Ergebnis ein Buchstabe vorkommt.`, r`Es muss $a=12$ sein.`, r`$x$ und $a$ sind gleich gross.`],
          f: [r`Nach $x$ ist aufgelöst: $x$ steht allein. Der Parameter $a$ darf im Ergebnis vorkommen; er steht für eine beliebige Zahl.`, r`$a$ ist frei wählbar. Für $a=12$ ergibt sich $x=1$, für $a=3$ ergibt sich $x=4$: Die Formel gilt für jedes $a\neq0$.`, r`Das gilt nur in besonderen Fällen. Im Allgemeinen hängt $x$ von $a$ ab: Für $a=3$ ist $x=4$.`],
          s: [r`$ax-3=9$, also $ax=12$ und $x=\frac{12}{a}$ (für $a\neq0$).`, r`Das Ergebnis ist eine Formel: Für jedes $a$ liefert sie die Lösung.`, r`Kontrolle mit $a=3$: $x=4$, und $3\cdot4-3=9$ stimmt.`],
          c: [A.every(a => eq(a * (12 / a) - 3, 9)), 3 * 4 - 3 === 9] },

        { q: r`Löse nach $x$ auf: $ax+3x=12$.`,
          a: [r`$x=\dfrac{12}{a+3}$`, r`$x=\dfrac{12}{3a}$`, r`$x=\dfrac{12}{a}-3$`, r`$x=12-a-3$`],
          f: [r`$ax+3x$ ist nicht $3ax$: Die Koeffizienten $a$ und $3$ werden addiert, nicht multipliziert. Ausklammern: $x(a+3)$.`, r`Du hast nur $ax$ durch $a$ geteilt. $x$ kommt in zwei Gliedern vor: zuerst $x$ ausklammern, dann durch $(a+3)$ teilen.`, r`$a$ und $3$ sind Faktoren von $x$, keine Summanden. Sie lassen sich nicht subtrahieren: $x$ ausklammern und dividieren.`],
          s: [r`$x$ kommt in zwei Gliedern vor: $x$ ausklammern.`, r`$x(a+3)=12$, dann durch $(a+3)$ dividieren.`, r`$x=\frac{12}{a+3}$ (für $a\neq-3$).`],
          c: [A.filter(a => a !== -3).every(a => eq(a * (12 / (a + 3)) + 3 * (12 / (a + 3)), 12))] },
        { q: r`Löse nach $x$ auf: $ax+5x=20$.`,
          a: [r`$x=\dfrac{20}{a+5}$`, r`$x=\dfrac{20}{5a}$`, r`$x=\dfrac{20}{a}-5$`, r`$x=20-a-5$`],
          f: [r`$ax+5x$ ist nicht $5ax$: Die Koeffizienten $a$ und $5$ werden addiert, nicht multipliziert. Ausklammern: $x(a+5)$.`, r`Du hast nur $ax$ durch $a$ geteilt. $x$ kommt in zwei Gliedern vor: zuerst $x$ ausklammern, dann durch $(a+5)$ teilen.`, r`$a$ und $5$ sind Faktoren von $x$, keine Summanden. Sie lassen sich nicht subtrahieren: $x$ ausklammern und dividieren.`],
          s: [r`$x$ kommt in zwei Gliedern vor: $x$ ausklammern.`, r`$x(a+5)=20$, dann durch $(a+5)$ dividieren.`, r`$x=\frac{20}{a+5}$ (für $a\neq-5$).`],
          c: [A.every(a => eq(a * (20 / (a + 5)) + 5 * (20 / (a + 5)), 20))] },

        { q: r`Löse die Formel $A=\dfrac{g\cdot h}{2}$ nach $h$ auf.`,
          a: [r`$h=\dfrac{2A}{g}$`, r`$h=\dfrac{A}{2g}$`, r`$h=\dfrac{A\cdot g}{2}$`, r`$h=2A-g$`],
          f: [r`Die $2$ steht im Nenner; sie wird durch Multiplizieren mit $2$ beseitigt, nicht durch Dividieren: $2A=g\cdot h$.`, r`$g$ ist ein Faktor von $h$ und wird durch Dividieren beseitigt, nicht durch Multiplizieren: $h=\frac{2A}{g}$.`, r`$g$ ist mit $h$ multipliziert, nicht addiert. Ein Faktor wird durch Dividieren beseitigt, nicht durch Subtrahieren.`],
          s: [r`Mit $2$ multiplizieren: $2A=g\cdot h$.`, r`Durch $g$ dividieren.`, r`$h=\frac{2A}{g}$. Kontrolle mit $g=4$, $h=3$: $A=6$ und $\frac{12}{4}=3$.`],
          c: [4 * 3 / 2 === 6, 2 * 6 / 4 === 3] },
        { q: r`Löse die Formel $U=2a+2b$ nach $b$ auf.`,
          a: [r`$b=\dfrac{U-2a}{2}$`, r`$b=\dfrac{U}{2}-2a$`, r`$b=U-2a$`, r`$b=\dfrac{U}{2a}$`],
          f: [r`Beim Dividieren durch $2$ wird die ganze Seite geteilt, auch $2a$: $\frac{U-2a}{2}=\frac U2-a$.`, r`Das ist $2b$, nicht $b$. Es fehlt der letzte Schritt: durch $2$ dividieren.`, r`$2a$ ist ein Summand, kein Faktor. Ein Summand wird durch Subtrahieren beseitigt, nicht durch Dividieren.`],
          s: [r`$2a$ subtrahieren: $U-2a=2b$.`, r`Durch $2$ dividieren (die ganze Seite).`, r`$b=\frac{U-2a}{2}$. Kontrolle mit $a=5$, $b=3$: $U=16$ und $\frac{16-10}{2}=3$.`],
          c: [2 * 5 + 2 * 3 === 16, (16 - 10) / 2 === 3, 16 / 2 - 10 !== 3] },

        { q: r`Aus $x(a-4)=8$ folgt $x=\dfrac{8}{a-4}$. Für welchen Wert von $a$ gilt das nicht?`,
          a: [r`Für $a=4$: Dann lautet die Gleichung $0=8$ und hat keine Lösung.`, r`Für $a=0$: Durch null darf man nicht dividieren.`, r`Für $a=-4$: Dann ist der Nenner null.`, r`Für $a=8$: Dann ist $x=2$.`],
          f: [r`Dividiert wird durch $a-4$, nicht durch $a$. Für $a=0$ ist $a-4=-4$, und es ergibt sich $x=-2$.`, r`Für $a=-4$ ist der Nenner $-4-4=-8$, nicht null. Null wird der Nenner, wenn $a-4=0$ ist.`, r`Für $a=8$ ist der Nenner $4$ und $x=2$: Das ist eine gültige Lösung, kein Ausnahmefall.`],
          s: [r`Dividiert wurde durch $a-4$. Das ist nur erlaubt, wenn $a-4\neq0$ ist.`, r`$a-4=0$ für $a=4$.`, r`Für $a=4$ lautet die Gleichung $x\cdot0=8$, also $0=8$: keine Lösung.`],
          c: [4 - 4 === 0, 8 / (0 - 4) === -2, 8 / (8 - 4) === 2, -4 - 4 === -8] },
        { q: r`Aus $x(a+2)=10$ folgt $x=\dfrac{10}{a+2}$. Für welchen Wert von $a$ gilt das nicht?`,
          a: [r`Für $a=-2$: Dann lautet die Gleichung $0=10$ und hat keine Lösung.`, r`Für $a=0$: Durch null darf man nicht dividieren.`, r`Für $a=2$: Dann ist der Nenner null.`, r`Für $a=8$: Dann ist $x=1$.`],
          f: [r`Dividiert wird durch $a+2$, nicht durch $a$. Für $a=0$ ist $a+2=2$, und es ergibt sich $x=5$.`, r`Für $a=2$ ist der Nenner $2+2=4$, nicht null. Null wird der Nenner, wenn $a+2=0$ ist.`, r`Für $a=8$ ist der Nenner $10$ und $x=1$: Das ist eine gültige Lösung, kein Ausnahmefall.`],
          s: [r`Dividiert wurde durch $a+2$. Das ist nur erlaubt, wenn $a+2\neq0$ ist.`, r`$a+2=0$ für $a=-2$.`, r`Für $a=-2$ lautet die Gleichung $x\cdot0=10$, also $0=10$: keine Lösung.`],
          c: [-2 + 2 === 0, 10 / (0 + 2) === 5, 10 / (8 + 2) === 1, 2 + 2 === 4] },

        { q: r`Löse nach $x$ auf und vereinfache: $ax-5x=a^2-25$ (für $a\neq5$).`,
          a: [r`$x=a+5$`, r`$x=a-5$`, r`$x=\dfrac{a^2-25}{-5a}$`, r`$x=a^2-25-a+5$`],
          f: [r`Gekürzt wird der Faktor $a-5$; übrig bleibt der andere Faktor von $a^2-25=(a+5)(a-5)$, also $a+5$.`, r`$ax-5x$ ist nicht $-5ax$: Die Glieder werden nicht multipliziert. $x$ ausklammern: $x(a-5)$.`, r`Der Faktor $(a-5)$ wird durch Dividieren beseitigt, nicht durch Subtrahieren: $x=\frac{a^2-25}{a-5}$.`],
          s: [r`Links $x$ ausklammern, rechts faktorisieren: $x(a-5)=(a+5)(a-5)$.`, r`Durch $(a-5)$ dividieren (erlaubt, weil $a\neq5$).`, r`$x=a+5$.`],
          c: [[1, 2, 7, -3].every(a => eq(a * (a + 5) - 5 * (a + 5), a * a - 25))] },
        { q: r`Löse nach $x$ auf und vereinfache: $ax+4x=a^2-16$ (für $a\neq-4$).`,
          a: [r`$x=a-4$`, r`$x=a+4$`, r`$x=\dfrac{a^2-16}{4a}$`, r`$x=a^2-16-a-4$`],
          f: [r`Gekürzt wird der Faktor $a+4$; übrig bleibt der andere Faktor von $a^2-16=(a+4)(a-4)$, also $a-4$.`, r`$ax+4x$ ist nicht $4ax$: Die Glieder werden nicht multipliziert. $x$ ausklammern: $x(a+4)$.`, r`Der Faktor $(a+4)$ wird durch Dividieren beseitigt, nicht durch Subtrahieren: $x=\frac{a^2-16}{a+4}$.`],
          s: [r`Links $x$ ausklammern, rechts faktorisieren: $x(a+4)=(a+4)(a-4)$.`, r`Durch $(a+4)$ dividieren (erlaubt, weil $a\neq-4$).`, r`$x=a-4$.`],
          c: [[1, 2, 7, -3].every(a => eq(a * (a - 4) + 4 * (a - 4), a * a - 16))] }
      ]
    }
  };
})();
