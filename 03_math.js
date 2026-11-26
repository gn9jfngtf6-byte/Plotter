// ═══════════════════════════════════════════════════════════════════
// MODUL: math — Zahlenformat, Tastatur, safeEval, Ableitungen, Parameter
// Enthält:  niceNum(), safeEval(), derivative(), syncParams()
//           kbdInsert(), kbdFrac()
// Ändern:  Neue Funktion → in safeEval-Whitelist + RESERVED ergänzen
//           Neue Taste   → kbdInsert()-Aufruf im HTML + hier eintragen
// ═══════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════
// ZAHLENFORMATIERUNG (π-Notation, Nachkommastellen)
// ═══════════════════════════════════════════════════════════════════

// CSS für mathematische Brüche (horizontaler Bruchstrich) ins DOM injizieren
(function injectFracCSS() {
  const s = document.createElement('style');
  s.textContent = `
    .mfrac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 2px;line-height:1.2;}
    .mfrac .mfrac-num{border-bottom:1px solid currentColor;padding:0 3px 1px;text-align:center;min-width:8px;align-self:stretch;box-sizing:border-box;}
    .mfrac .mfrac-den{padding:1px 3px 0;text-align:center;min-width:8px;}
    .nthroot{display:inline-flex;align-items:flex-start;white-space:nowrap;margin:0 2px;}
    .nthroot .nthroot-idx{font-size:0.6em;position:relative;top:0.05em;margin-right:-0.35em;}
    .nthroot .nthroot-body{position:relative;display:inline-flex;align-items:stretch;padding-left:0.6em;margin-left:0.05em;}
    .nthroot .nthroot-body::before{content:"";position:absolute;left:0;top:0.05em;bottom:0.05em;width:0.55em;border-left:1.4px solid currentColor;border-bottom:1.4px solid currentColor;transform:skewX(-12deg);transform-origin:bottom left;}
    .nthroot .nthroot-content{display:inline-flex;align-items:flex-end;border-top:1.4px solid currentColor;padding:0.1em 3px 0;}
    #loesungsweg-box{white-space:normal!important;font-family:monospace;}
    #loesungsweg-box .lw-line{display:block;line-height:2.4;padding-left:0;}
    #loesungsweg-box .lw-indent{padding-left:1.5em;}
    #loesungsweg-box .lw-heading{font-weight:600;margin-top:4px;letter-spacing:.02em;}
    #quad-loesungsweg-box{white-space:normal!important;font-family:monospace;}
    #quad-loesungsweg-box .lw-line{display:block;line-height:2.4;padding-left:0;}
    #quad-loesungsweg-box .lw-indent{padding-left:1.5em;}
    #quad-loesungsweg-box .lw-heading{font-weight:600;margin-top:4px;letter-spacing:.02em;}
  `;
  document.head.appendChild(s);
})();

// Gibt zurück ob π-Modus aktiv ist (Zahlen wie 3.14159 werden als π angezeigt).
function usePiMode() { return document.getElementById('pi-mode').value === 'pi'; }

// Versucht eine Zahl v als rationalen Vielfachen von π darzustellen.
// Sucht p/q mit p ∈ [-24,24], q ∈ [1,12] sodass |v - p*π/q| < tol.
// Gibt {p, q} zurück oder null wenn keine passende Darstellung gefunden.
function asPiFraction(v) {
  const tol = 1e-5; if (Math.abs(v) < tol) return null;
  for (let q = 1; q <= 12; q++)
    for (let p = -24; p <= 24; p++) {
      if (p === 0) continue;
      if (Math.abs(v - p * PI / q) < tol) return { p, q };
    }
  return null;
}

// Formatiert {p, q} als π-Bruch-String, z.B. {p:3, q:2} → "3π/2"
function formatPi(p, q) {
  const sign = p < 0 ? '-' : '', ap = Math.abs(p), ns = ap === 1 ? 'π' : `${ap}π`;
  return q === 1 ? `${sign}${ns}` : `${sign}${ns}/${q}`;
}
// LaTeX-Variante von formatPi() — für die MathLive-gerenderten Canvas-Overlay-
// Beschriftungen (drawMathLabel() in 08_draw.js), damit π-Brüche dort exakt wie
// im Eingabefeld erscheinen (echter Bruchstrich statt "/"-Zeichen).
function formatPiLatex(p, q) {
  const sign = p < 0 ? '-' : '', ap = Math.abs(p), ns = ap === 1 ? '\\pi' : `${ap}\\pi`;
  return q === 1 ? `${sign}${ns}` : `${sign}\\frac{${ns}}{${q}}`;
}

// Formatiert eine Zahl schön für die Anzeige.
// forAxis=true: keine unnötigen Nullen (parseFloat entfernt sie)
// Erkennt π-Vielfache wenn π-Modus aktiv.
// Anpassen: niceNum mit eigenem Format (z.B. Brüche)
function useFracMode() {
  const el = document.getElementById('frac-mode');
  return el && el.value === 'fraction';
}
function gcd(a, b) {   // iterativ mit Schutz (früher rekursiv: bei riesigen Zahlen "Maximum call stack size exceeded")
  for (let i = 0; i < 200 && b >= 0.0001; i++) { const t = a % b; a = b; b = t; }
  return Math.round(a);
}

// Erkennt Werte der Form p·√n / q (Wurzelausdrücke) und gibt einen hübschen String zurück.
// Beispiele: √2/2, √3/2, √5/5, 2√3/3, √6/3, √10/5 …
// Algorithmus: prüft ob v² eine einfache rationale Zahl p/q ist,
// zieht Quadrate aus Zähler/Nenner heraus und bildet den Wurzelausdruck.
// latex=true: liefert LaTeX statt Unicode-String (\sqrt{}/\frac{} statt √ und /) —
// für drawMathLabel()-Overlays (08_draw.js), die über MathLive.convertLatexToMarkup()
// exakt wie das Eingabefeld gerendert werden. Bestehende Aufrufer (latex weggelassen)
// verhalten sich unverändert.
function asSurd(v, latex) {
  if (!isFinite(v) || Math.abs(v) < 1e-9) return null;
  // Schutz: bei grossen Werten (Zoom weit hinaus) wäre die Faktorzerlegung unten eine Schleife über
  // bis zu Milliarden Zahlen (= Einfrieren), und ein Wurzelausdruck ist dort ohnehin nicht sinnvoll.
  if (Math.abs(v) > 1000) return null;
  const neg = v < 0 ? '-' : '';
  const abs = Math.abs(v);
  const sq = abs * abs;
  const tol = 1e-9;

  for (let q = 1; q <= 120; q++) {
    const p = Math.round(sq * q);
    if (p <= 0) continue;
    if (Math.abs(p / q - sq) > tol) continue;
    // sq ≈ p/q — kürzen
    const g = gcd(p, q);
    const pp = p / g, qq = q / g;
    // Wenn √pp und √qq beide ganzzahlig → rationale Zahl → überspringen (von asSimpleFrac behandelt)
    const sqrtp = Math.sqrt(pp), sqrtq = Math.sqrt(qq);
    if (Math.abs(sqrtp - Math.round(sqrtp)) < 1e-9 && Math.abs(sqrtq - Math.round(sqrtq)) < 1e-9) continue;
    // Quadratische Faktoren aus pp und qq herausziehen: pp = a²·r, qq = b²·s
    let r = pp, a = 1;
    for (let d = 2; d * d <= r && d < 20000; d++) { while (r % (d*d) === 0) { r = r/(d*d); a *= d; } }
    let s = qq, b = 1;
    for (let d = 2; d * d <= s && d < 20000; d++) { while (s % (d*d) === 0) { s = s/(d*d); b *= d; } }
    // v = (a/b)·√(r/s) = a·√(r·s) / (b·s)
    const radicand = r * s;
    if (radicand === 1 || radicand > 250) continue; // rational oder zu komplex
    const gc2 = gcd(a, b * s);
    const nc = a / gc2, dc = (b * s) / gc2;
    if (latex) {
      const sqrtLatex = `\\sqrt{${radicand}}`;
      const top = nc === 1 ? sqrtLatex : `${nc}${sqrtLatex}`;
      return `${neg}${dc > 1 ? `\\frac{${top}}{${dc}}` : top}`;
    }
    // Ergebnis-String: nc·√radicand / dc
    const sqSym = `√${radicand}`;
    let result = nc === 1 ? sqSym : `${nc}${sqSym}`;
    if (dc > 1) result += `/${dc}`;
    return `${neg}${result}`;
  }
  return null;
}

function asSimpleFrac(v, latex) {
  if (Math.abs(v) < 1e-9 || !isFinite(v)) return null;
  const neg = v < 0 ? '-' : '';
  const abs = Math.abs(v);
  if (Math.abs(abs - Math.round(abs)) < 1e-9) return null; // ganze Zahl
  // Zwei Toleranzstufen: exakt zuerst, dann Fallback für gerundete Werte
  // Toleranz und maximaler Nenner hängen zusammen: je grösser die Toleranz, desto kleiner der erlaubte
  // Nenner — sonst "findet" man für jede beliebige (irrationale) Zahl irgendeinen Bruch mit grossem
  // Nenner (z.B. −57/73 statt −0.78), obwohl der Wert gar kein Bruch ist.
  for (const [tol, qmax] of [[1e-9, 100], [5e-6, 36], [5e-5, 12]]) {
    for (let q = 2; q <= qmax; q++) {
      const p = Math.round(abs * q);
      if (p > 0 && Math.abs(p / q - abs) < tol) {
        const g = gcd(p, q);
        const qr = q / g;
        // Rundungsrauschen (z.B. aus einer numerisch geschätzten Ableitung wie
        // getQuadCoeffs() in 04_analysis.js) kann eine eigentlich ganze Zahl
        // (z.B. 1.000001 statt exakt 1) knapp am strengen Ganzzahl-Test oben
        // vorbeischrammen lassen — dann aber erst über die 5e-5-Toleranz
        // gefunden werden. Ohne diese Prüfung würde sowas als "1/1" statt als
        // "1" ausgegeben (analog zum bereits behobenen numToFrac()-Fehler in
        // 05_points.js).
        if (qr === 1) return neg + String(p / g);
        return latex ? `${neg}\\frac{${p/g}}{${qr}}` : `${neg}${p/g}/${qr}`;
      }
    }
  }
  return null;
}
// ── Zoom-abhängige Zahlendarstellung ─────────────────────────────────
// Problem früher: mit fester Nachkommastellen-Einstellung (z.B. 1) zeigten ALLE Achsenzahlen
// und Punkt-Beschriftungen beim starken Hineinzoomen dieselbe Zahl ("0", "1", "−4" …), und beim
// starken Herauszoomen standen endlose Ziffernreihen (10000000) da.
// Lösung: Anzahl Nachkommastellen aus dem Gitterabstand ableiten und sehr grosse/kleine
// Zahlen in Zehnerpotenz-Schreibweise (2·10⁷) ausgeben.
function viewSpanNow() {
  try {
    const v = (typeof isoView !== 'undefined' && isoView) || view;
    const sp = Math.min(v.xmax - v.xmin, v.ymax - v.ymin);
    return (isFinite(sp) && sp > 0) ? sp : 20;
  } catch (e) { return 20; }
}
// Nachkommastellen, die nötig sind, damit benachbarte Gitterlinien/Punkte unterscheidbar bleiben
function decimalsForView(base) {
  const gs = gridStep(viewSpanNow());
  const need = Math.max(0, -Math.floor(Math.log10(gs) + 1e-9));
  return Math.min(15, Math.max(base, need > 0 ? need + 1 : 0));
}
function _supNum(n) {
  const m = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻' };
  return String(n).split('').map(c => m[c] || c).join('');
}
// Zehnerpotenz-Schreibweise für |v| ≥ 1e7 oder 0 < |v| < 1e-5, sonst null
function sciFormat(v, latex) {
  const a = Math.abs(v);
  // Kleine Werte nur dann als Zehnerpotenz, wenn sie im aktuellen Ausschnitt überhaupt sichtbar sind
  // (sonst Rundungsrauschen wie 1e-7 bei normalem Zoom → bleibt "0")
  if (!(a >= 1e7 || (a > 0 && a < 1e-5 && a >= viewSpanNow() * 1e-4))) return null;
  let e = Math.floor(Math.log10(a)), m = a / Math.pow(10, e);
  m = parseFloat(m.toPrecision(4));
  if (m >= 10) { m /= 10; e += 1; }
  const sign = v < 0 ? '-' : '';
  const mant = parseFloat(m.toPrecision(4)).toString();
  const lead = (mant === '1') ? '' : mant + (latex ? '\\cdot ' : '·');
  return latex ? `${sign}${lead}10^{${e}}` : `${sign}${lead}10${_supNum(e)}`;
}
// Dezimalzahl mit zoom-abhängiger Stellenzahl (Nullen am Ende entfallen)
function fmtDecView(v, base, latex) {
  const sc = sciFormat(v, latex); if (sc) return sc;
  return parseFloat(v.toFixed(decimalsForView(base))).toString();
}
function zeroEpsNow() { return Math.min(1e-9, viewSpanNow() * 1e-9); }

// latex=true: gibt LaTeX zurück (für drawMathLabel()-Overlays); sonst wie bisher
// den Unicode-Anzeigestring (Eingabefeld-Textinput, Solve-Panel, …).
function niceNum(v, forAxis, latex) {
  if (!isFinite(v)) return '–';
  if (Math.abs(v) < zeroEpsNow()) return '0'; // sehr kleine Zahlen = 0
  if (usePiMode()) { const pf = asPiFraction(v); if (pf) return latex ? formatPiLatex(pf.p, pf.q) : formatPi(pf.p, pf.q); }
  // Brüche/Wurzeln nur, solange die Toleranzen der Erkennung (bis 5e-5) deutlich feiner als der
  // sichtbare Ausschnitt sind — beim extremen Hineinzoomen würde sonst z.B. 1.00000012 zu "1".
  if (!forAxis && viewSpanNow() >= 1e-2) {
    const sr = asSurd(v, latex); if (sr) return sr;     // Wurzel-Formen: √2/2, √3/2 …
    const fr = asSimpleFrac(v, latex); if (fr) return fr; // rationale Brüche: 1/3, 2/5 …
  }
  return fmtDecView(v, precision, latex);
}

// Gibt eine Zahl als HTML-Bruch zurück: <span class="mfrac">…</span> oder plain string.
// Wird für HTML-Ausgaben verwendet (Lösungsweg etc.)
function fracHTML(v) {
  if (!isFinite(v)) return '–';
  if (Math.abs(v) < 1e-9) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-6) return String(Math.round(v));
  const fr = asSimpleFrac(v);
  if (fr && fr.includes('/')) {
    const slash = fr.lastIndexOf('/');
    const num = fr.substring(0, slash), den = fr.substring(slash + 1);
    return `<span class="mfrac"><span class="mfrac-num">${num}</span><span class="mfrac-den">${den}</span></span>`;
  }
  return parseFloat(v.toFixed(Math.max(precision, 2))).toString();
}

// Gibt eine ⁿ√(…)-Wurzel als HTML zurück: <span class="nthroot">…</span> —
// siehe .nthroot* in injectFracCSS() oben. indexStr und contentHTML sind
// bereits fertig formatierte Strings (Zahl bzw. HTML-Schnipsel, z.B. auch mit
// mfrac drin) — genutzt für den Textaufgaben-Löser der Exponentialfunktionen
// (expSolveUpdate(), 11_fitting.js), damit b = (y/a)^(1/x) als echte x-te
// Wurzel statt als Bruch-im-Exponenten angezeigt wird.
//
// Bewusst KEIN separates "√"-Textzeichen mehr vor dem Radikanden (Bugreport:
// "steht wie separat und klein vor dem Bruch [...] horizontale Linie [...]
// ist aber mit dem Wurzelzeichen nicht verbunden") — ein Zeichen-Glyph hat
// eine feste Höhe und kann sich nicht an einen zweizeiligen Bruch als
// Radikand anpassen. Stattdessen: Häkchen und Balken sind EIN zusammen-
// hängendes CSS-Konstrukt auf .nthroot-body (::before mit border-left +
// border-bottom, per top/bottom ABSOLUT positioniert statt fester Höhe — das
// lässt das Häkchen automatisch mit der tatsächlichen Höhe des Radikanden
// mitwachsen, egal ob einzeilige Zahl oder zweizeiliger Bruch) und
// .nthroot-content (border-top als durchgehender, direkt anschliessender
// Balken). Per Screenshot-Test verifiziert (sowohl einzeilig als auch mit
// Bruch als Radikand).
function rootHTML(indexStr, contentHTML) {
  return `<span class="nthroot"><sup class="nthroot-idx">${indexStr}</sup><span class="nthroot-body"><span class="nthroot-content">${contentHTML}</span></span></span>`;
}

// Koordinaten-String, z.B. "(1/3 | 2)". latex=true → LaTeX für drawMathLabel()-Overlays.
function niceCoord(x, y, latex) {
  if (latex) return coordTex(niceNum(x, false, true), niceNum(y, false, true));
  return mnus(`(${niceNum(x)} | ${niceNum(y)})`);
}

// Einheitliches Minuszeichen für reine Text-Anzeigen (Canvas-Text, Tooltips, Listen):
// "-" (Bindestrich, kurz) → "−" (U+2212, echtes Minus) — nur dort, wo es ein Vorzeichen bzw.
// ein Rechenzeichen ist (vor Ziffer/Punkt/√/π, oder zwischen Leerzeichen), nie in Wörtern
// wie "x-Achse" oder Exponenten wie "1e-7". LaTeX/MathLive-Ausgaben brauchen das nicht
// (dort wird "-" ohnehin als echtes Minus gesetzt).
function mnus(s) {
  return String(s).replace(/(^|[^\w.])-(?=[\d.√π])/g, '$1\u2212').replace(/(\s)-(\s)/g, '$1\u2212$2');
}

// Canvas-Text (Achsenzahlen, Beschriftungen): überall dasselbe Minuszeichen. Alle fillText()-Aufrufe der
// App zeigen nur Anzeigetext (nie etwas, das zurückgelesen wird) — daher zentral statt an ~40 Stellen.
(function () {
  const P = (typeof CanvasRenderingContext2D !== 'undefined') && CanvasRenderingContext2D.prototype;
  if (!P || P.__minusPatched) return;
  // Beschriftungen dürfen nicht übereinanderliegen: solange draw() ein Bild offen hat (lblBegin/lblEnd in 41_stat_draw.js),
  // rückt ein Text, der auf einem früheren läge, an den nächsten freien Platz (Umriss und Füllung gemeinsam).
  const place = (c, text, x, y) => { try { return (typeof LBL !== 'undefined' && LBL.on && typeof text === 'string') ? lblText(c, text, x, y) : null; } catch (e) { return null; } };
  const orig = P.fillText, origS = P.strokeText;
  P.fillText = function (text, x, y, maxWidth) {
    if (typeof text === 'string' && text.indexOf('-') >= 0) text = mnus(text);
    const d = place(this, text, x, y); if (d === false) return; if (d) { x += d[0]; y += d[1]; }
    return maxWidth === undefined ? orig.call(this, text, x, y) : orig.call(this, text, x, y, maxWidth);
  };
  P.strokeText = function (text, x, y, maxWidth) {
    if (typeof text === 'string' && text.indexOf('-') >= 0) text = mnus(text);
    const d = place(this, text, x, y); if (d === false) return; if (d) { x += d[0]; y += d[1]; }
    return maxWidth === undefined ? origS.call(this, text, x, y) : origS.call(this, text, x, y, maxWidth);
  };
  P.__minusPatched = true;
})();

// Koordinatenpaar als LaTeX mit MITWACHSENDEN Klammern (\left( … \right)) — bei Brüchen/Wurzeln
// werden Klammern und Trennstrich so hoch wie der Inhalt, sonst normal gross.
function coordTex(xTex, yTex) {
  // \dfrac statt \frac: in der kleinen Beschriftungsschrift bleibt der Bruch so gut lesbar
  xTex = String(xTex).replace(/\\frac/g, '\\dfrac'); yTex = String(yTex).replace(/\\frac/g, '\\dfrac');
  const tall = /\\frac|\\sqrt|\\dfrac/.test(xTex + yTex);
  return tall ? `\\left(${xTex}\\,\\middle|\\,${yTex}\\right)` : `\\left(${xTex}\\mid ${yTex}\\right)`;
}
// Koordinate als fertiges, MathLive-gerendertes HTML (Fallback: Text mit echtem Minus)
function coordHtml(x, y, dec, fixedDec) {
  const tex = dec ? coordTex(niceNumDec(x, true, fixedDec), niceNumDec(y, true, fixedDec)) : niceCoord(x, y, true);
  if (typeof latexToMathLiveHtml === 'function') { const h = latexToMathLiveHtml(tex); if (h) return h; }
  return dec ? niceCoordDec(x, y, false, fixedDec) : niceCoord(x, y);
}

// Einheitliche Formatierung einer schrägen Asymptote "y = m·x + k" (inkl. Sonderfälle
// m=±1 → kein Koeffizient/Minuszeichen vor x, k=0 → kein Achsenabschnitt-Term).
// Genutzt von ALLEN Anzeigeorten (Canvas-Beschriftung in 08_draw.js, Sonderpunkte-Liste
// und Lösungsweg-Tooltip in 04_analysis.js/06_ui_functions.js, Asymptoten-Pills) —
// damit dieselbe Asymptote überall garantiert identisch aussieht, statt an jeder Stelle
// unabhängig (und potenziell leicht abweichend) neu zusammengebaut zu werden.
// Dezimaldarstellung (niceNumDec) statt Brüche/Wurzeln, da Steigung/Achsenabschnitt
// hier aus numerischer Schätzung stammen, nicht aus exakter symbolischer Rechnung.
// Analog: horizontale bzw. vertikale Asymptote — selber Grund für niceNumDec.
// latex=true (für drawMathLabel()-Overlays in 08_draw.js): LaTeX statt Unicode-Minus.
function fmtHorizontalAsymLabel(y, latex) { return `y = ${niceNumDec(y, latex)}`; }
function fmtVerticalAsymLabel(x, latex) { return `x = ${niceNumDec(x, latex)}`; }

function fmtObliqueAsymLabel(slope, intercept, latex) {
  const minus = latex ? '-' : '−'; // LaTeX rendert "-" im Mathe-Modus bereits als echtes Minuszeichen
  const sS = Math.abs(slope - 1) < 1e-5 ? '' : (Math.abs(slope + 1) < 1e-5 ? minus : niceNumDec(slope, latex) + (latex ? '\\cdot ' : '·'));
  const bS = Math.abs(intercept) < 1e-5 ? '' : (intercept > 0 ? ` + ${niceNumDec(intercept, latex)}` : ` ${minus} ${niceNumDec(Math.abs(intercept), latex)}`);
  return `y = ${sS}x${bS}`;
}

// Dezimal-Darstellung ohne Brüche/Wurzeln — für dynamische Werte (Schieber, Hover).
// Gerundet auf die eingestellte Präzision, keine springenden Brüche.
// latex=true → LaTeX (nur für π-Vielfache relevant; reine Dezimalzahlen sind in
// LaTeX und Unicode identisch geschrieben).
// fixedDec (optional): feste Nachkommastellenzahl statt der globalen
// "Nachkommastellen"-Einstellung (precision) — siehe niceCoordDec() unten.
function niceNumDec(v, latex, fixedDec) {
  if (!isFinite(v)) return '–';
  if (Math.abs(v) < zeroEpsNow()) return '0';
  // Pi-Modus: exakte π-Vielfache bleiben (z.B. π/2 im Trig-Kontext)
  if (usePiMode()) { const pf = asPiFraction(v); if (pf) return latex ? formatPiLatex(pf.p, pf.q) : formatPi(pf.p, pf.q); }
  return fmtDecView(v, (typeof fixedDec === 'number') ? fixedDec : precision, latex);
}

// Koordinaten-String, IMMER dezimal (kein Bruch-/Wurzel-Wechsel) — für Punkte,
// deren Wert sich laufend ändert (gezogene Punkte, Live-Hover-Tooltips, …).
// Nutzerwunsch: "Funktionswerte sollten Dezimalzahlen sein, gerundet auf 2
// Nachkommastellen ... diese Werte ändern sich, wenn ich Punkte bewege ...
// Falls etwas fix ist, sollte eine Wurzel/Bruch-Darstellung bevorzugt werden,
// wie bis jetzt" — d.h. NUR bewegliche/laufend wechselnde Koordinaten (z.B.
// draggable Punkte, Steigungsdreieck-Ecken, Live-Tooltips) wechseln hier auf
// feste 2-Dezimalstellen; echte FESTE/analytische Werte (Nullstellen,
// Extrema, Lösungsweg-Kästen, …) bleiben unverändert bei niceCoord()/niceNum()
// und damit bei Bruch-/Wurzel-Bevorzugung.
function niceCoordDec(x, y, latex, fixedDec) {
  if (latex) return coordTex(niceNumDec(x, true, fixedDec), niceNumDec(y, true, fixedDec));
  return mnus(`(${niceNumDec(x, false, fixedDec)} | ${niceNumDec(y, false, fixedDec)})`);
}

// ═══════════════════════════════════════════════════════════════════
// PERIODIZITÄTSERKENNUNG (für Spezielle-Punkte-Liste)
// ═══════════════════════════════════════════════════════════════════

// Prüft ob ein Array von x-Werten periodisch ist (gleiche Abstände).
// xs: Array von x-Koordinaten gleichartiger Punkte (z.B. alle Nullstellen).
// Gibt {base, period} zurück oder null.
function detectPeriod(xs) {
  if (xs.length < 2) return null;
  const s = [...xs].sort((a,b) => a-b), diffs = [];
  for (let i = 1; i < s.length; i++) diffs.push(s[i] - s[i-1]);
  const d0 = diffs[0];
  // Periode erkannt wenn alle Abstände gleich sind (±0.1%)
  if (diffs.every(d => Math.abs(d - d0) < 1e-3 * Math.max(1, Math.abs(d0)))) return { base: s[0], period: d0 };
  return null;
}


// ═══════════════════════════════════════════════════════════════════
// MATHEMATIK-TASTATUR
// ═══════════════════════════════════════════════════════════════════

// Merkt sich welches Eingabefeld zuletzt fokussiert war.
// el: das <input>-Element, fi: Index in functions[] (oder -1 für andere Felder)
let activeInput = null;
function setActiveInput(el, fi) { activeInput = { el, fi }; }

// Globales Tracking: jedes Textfeld/Zahlenfeld merkt sich als aktives Ziel
document.addEventListener('focusin', e => {
  const t = e.target;
  if (t.tagName === 'INPUT' && (t.type === 'text' || t.type === 'number')) {
    if (!activeInput || activeInput.el !== t) activeInput = { el: t, fi: -1 };
  }
  // math-field-Elemente (Funktions-/Folgen-Eingaben) werden über setActiveInput
  // gesetzt (siehe deren eigenen 'focusin'-Listener in 06_ui_functions.js / 13_sequences.js).
});

// Fügt Text ins aktive Eingabefeld an der Cursor-Position ein.
// Liest die aktuelle Selektion eines MathLive-Feldes als LaTeX (leer, wenn
// keine/eine eingeklappte Selektion vorliegt). Mehrfach abgesichert, da die
// genaue Selektions-API je nach MathLive-Version leicht variieren kann.
function mlSelectionLatex(mf) {
  try {
    if (typeof mf.selectionIsCollapsed === 'boolean' && mf.selectionIsCollapsed) return '';
    if (mf.selection) {
      const v = mf.getValue(mf.selection, 'latex');
      if (v) return v;
    }
  } catch (ex) { /* fällt durch auf leeren String */ }
  return '';
}

// LaTeX-Vorlagen für die Tastatur-Buttons im math-field. argLatex ist die
// LaTeX-Form einer evtl. vorhandenen Selektion — wird sie eingesetzt, "erbt"
// der Baustein die Selektion (z.B. Bruch/Wurzel/Funktion um Markiertes legen),
// sonst landet ein \placeholder{}, den MathLive automatisch anwählt.
function mlKbdTemplate(before, after, extraArg, argLatex) {
  const arg = argLatex || '\\placeholder{}';
  switch (before) {
    case 'x': return 'x';
    case 'pi': return '\\pi';
    case 'EC': return 'e';
    case '(': return '(';
    case ')': return ')';
    case '+': return '+';
    case '-': return '-';
    case '*': return '\\cdot ';
    case '/': return '/'; // MathLive wandelt "/" selbst in einen Bruch um
    case '^2': return '^{2}';
    case '^': return argLatex ? ('{' + argLatex + '}^{\\placeholder{}}') : '^{\\placeholder{}}';
    // Vergleichsoperatoren (Lineare Optimierung, siehe 17_linopt.js) — reine
    // Operator-Einfügung ohne Platzhalter/Selektion, analog zu '+'/'-'.
    case '<=': return '\\le ';
    case '>=': return '\\ge ';
    case 'exp(': return 'e^{' + arg + '}';
    case 'sin(': return '\\sin(' + arg + ')';
    case 'cos(': return '\\cos(' + arg + ')';
    case 'tan(': return '\\tan(' + arg + ')';
    case 'sqrt(': return '\\sqrt{' + arg + '}';
    case 'log(': return '\\ln(' + arg + ')';
    case 'log10(': return '\\log_{10}(' + arg + ')';
    case 'logn(': return '\\log_{' + extraArg + '}(' + arg + ')';
    case 'nthroot(': return '\\sqrt[' + extraArg + ']{' + arg + '}';
    case 'abs(': return '\\left|' + arg + '\\right|';
    default: return before;
  }
}

// Safari-Fix: Ein Klick auf einen Tastatur-Button (ausserhalb des math-field)
// ruft zwar el.focus() auf, aber Safari übernimmt den :focus-Zustand des
// <math-field>-Custom-Elements danach manchmal nicht rechtzeitig/zuverlässig
// (bekannte WebKit-Eigenart bei Shadow-DOM-Elementen mit delegatesFocus,
// v.a. nach programmatischem Fokus aus einem fremden Klick-Handler heraus).
// MathLive rendert die neu eingefügte (per Platzhalter ausgewählte) Stelle
// dann in ihrem "nicht fokussiert"-Stil statt im blauen Auswahl-Ton — sichtbar
// als dunkelgraue Fläche im Eingabefeld. Fix: Fokus nach dem Insert auf dem
// nächsten Frame nochmals explizit setzen, damit Safari :focus neu auswertet.
function mlEnsureFocusAfterInsert(el) {
  requestAnimationFrame(() => {
    try { if (document.activeElement !== el) el.focus(); } catch (ex) { /* ignorieren */ }
  });
}

function kbdInsert(before, after, extraArg) {
  if (!activeInput) return;
  const el = activeInput.el, fi = activeInput.fi;
  el.focus();

  // MathLive-Eingabefeld (neues, robustes Eingabefeld)
  if (el.tagName === 'MATH-FIELD') {
    const argLatex = mlSelectionLatex(el);
    const latex = mlKbdTemplate(before, after, extraArg, argLatex);
    el.insert(latex, { insertionMode: 'replaceSelection', selectionMode: 'placeholder', focus: true });
    mlEnsureFocusAfterInsert(el);
    return;
  }

  // Standard-Input (type=text oder type=number)
  const isNumInput = el.type === 'number';
  const start = isNumInput ? 0 : (el.selectionStart ?? el.value.length);
  const end   = isNumInput ? el.value.length : (el.selectionEnd ?? el.value.length);
  const sel = el.value.slice(start, end);

  let insert, cursorPos;
  if (before === 'EC') {
    insert = fi >= 0 ? 'EC' : String(Math.E.toFixed(10));
    cursorPos = start + insert.length;
  } else if (before === 'pi') {
    insert = fi >= 0 ? 'pi' : String(Math.PI.toFixed(10));
    cursorPos = start + insert.length;
  } else if (extraArg !== undefined) {
    const inner = sel || 'x';
    insert = before + inner + ',' + extraArg + ')';
    cursorPos = start + before.length + inner.length;
  } else if (after !== undefined) {
    const inner = sel || 'x';
    insert = before + inner + after;
    cursorPos = start + before.length + inner.length;
  } else {
    insert = before; cursorPos = start + insert.length;
  }

  const newVal = el.value.slice(0, start) + insert + el.value.slice(end);
  el.value = newVal;
  el.setSelectionRange(cursorPos, cursorPos);
  if (fi >= 0 && functions[fi]) {
    functions[fi].expr = newVal;
    syncParams(); scheduleComputeSpecials();
     scheduleDraw();
  } else {
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

// Fügt einen Bruch als visuelles HTML-Element ein.
// Markierter Text wird zum Zähler; Cursor landet im Nenner.
function kbdFrac() {
  if (!activeInput) return;
  const el = activeInput.el, fi = activeInput.fi;
  el.focus();

  // MathLive-Eingabefeld (neues, robustes Eingabefeld)
  if (el.tagName === 'MATH-FIELD') {
    const argLatex = mlSelectionLatex(el);
    const latex = '\\frac{' + (argLatex || '\\placeholder{}') + '}{\\placeholder{}}';
    el.insert(latex, { insertionMode: 'replaceSelection', selectionMode: 'placeholder', focus: true });
    mlEnsureFocusAfterInsert(el);
    return;
  }

  const isNumInput = el.type === 'number';
  const start = isNumInput ? 0 : (el.selectionStart ?? el.value.length);
  const end   = isNumInput ? el.value.length : (el.selectionEnd ?? el.value.length);
  const sel   = el.value.slice(start, end);
  const num   = sel || '';
  const insert = `(${num})/()`;
  const cursorPos = start + num.length + 4;
  const newVal = el.value.slice(0, start) + insert + el.value.slice(end);
  el.value = newVal;
  el.setSelectionRange(cursorPos, cursorPos);
  if (fi >= 0 && functions[fi]) {
    functions[fi].expr = newVal;
    syncParams(); scheduleComputeSpecials();
     scheduleDraw();
  } else {
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

// ═══════════════════════════════════════════════════════════════════
// FUNKTIONSAUSWERTUNG (safeEval)
// ═══════════════════════════════════════════════════════════════════

// Schrittweite für numerische Ableitung (5-Punkt-Formel).
// Kleiner = genauer, aber irgendwann Fliesskomma-Rauschen. 1e-5 ist ein guter Kompromiss.
const H = 1e-5;

// Cache für kompilierte Funktionen: {expr|params} → Function-Objekt
// Verhindert dass new Function() bei jedem Pixel aufgerufen wird (wäre sehr langsam).
// Cache wird geleert wenn Ausdruck oder Parameter sich ändern (clearEvalCache()).
const evalCache = new Map();

// Kompiliert einen Ausdruck zu einer JavaScript-Funktion und cacht das Ergebnis.
// expr: z.B. "sin(x) + a*x"
// pNames: Array von Parameternamen, z.B. ['a']
// Gibt die kompilierte Function zurück oder null bei Syntaxfehler.
// Wandelt -(...)** um in (-(...))** für beliebige Klammertiefe.
// Nötig weil JS strict mode -(...)** als SyntaxError behandelt.
function fixNegParenPow(s) {
  const r = []; let i = 0;
  while (i < s.length) {
    if (s[i] === '-' && i + 1 < s.length && s[i+1] === '(') {
      const prev = i === 0 ? null : s[i-1];
      if (prev === null || '(+-*/, \t'.includes(prev)) {
        let depth = 0, j = i + 1;
        while (j < s.length) {
          if (s[j] === '(') depth++;
          else if (s[j] === ')') { depth--; if (depth === 0) break; }
          j++;
        }
        let k = j + 1;
        while (k < s.length && s[k] === ' ') k++;
        if (k + 1 < s.length && s[k] === '*' && s[k+1] === '*') {
          // WICHTIG: 0-(...)** statt (-(...))** — sonst würde bei geradem
          // Exponenten das Vorzeichen verschluckt: (-(a))**2 = a², aber
          // gemeint (und mathematisch korrekt) ist -(a**2) = -a² (siehe
          // Kommentar bei getEvalFn oben, Schritt 1/3 machen es genauso).
          r.push('0-'); r.push(s.slice(i+1, j+1)); i = j + 1; continue;
        }
      }
    }
    r.push(s[i]); i++;
  }
  return r.join('');
}

/// Fügt implizite Multiplikation ein:
//   2x → 2*x,  7(x-2) → 7*(x-2),  a(x-v)^2 → a*(x-v)^2
//   Funktionsnamen (sin, cos, …) werden NICHT mit * versehen.
function insertImplicitMult(expr) {
  // Bekannte Funktionsnamen — vor diesen darf kein * eingefügt werden
  const FNAMES = /^(sin|cos|tan|asin|acos|atan|sqrt|abs|log|exp|nthroot|logn|log10|logbase|pi|EC)$/;

  let r = expr;

  // 1) Ziffer direkt vor Buchstabe: 2x → 2*x, 2sin → 2*sin
  r = r.replace(/(\d)([a-zA-Z_])/g, '$1*$2');

  // 2) Ziffer direkt vor (: 2(x+1) → 2*(x+1)
  //    Ausnahme: die Ziffer gehört zu einem Bezeichner wie "log10" —
  //    sonst würde "log10(x)" zu "log10*(x)" verstümmelt (log10 als
  //    Parameter-Name interpretiert, Funktion*x statt Funktionsaufruf,
  //    Ergebnis dauerhaft NaN). Erkannt über: kein Buchstabe/_ direkt
  //    vor der Ziffernfolge.
  r = r.replace(/(?<![a-zA-Z_][0-9]*)(\d)\(/g, '$1*(');

  // 3) ) vor (: )(x-1) → )*(x-1)
  r = r.replace(/\)\(/g, ')*(');

  // 4) ) direkt vor Buchstabe oder Ziffer: )x → )*x,  )2 → )*2
  r = r.replace(/\)([a-zA-Z0-9_])/g, ')*$1');

  // 5) Bezeichner direkt vor (: a(x-v) → a*(x-v)
  //    Ausnahme: bekannte Funktionsnamen bleiben unverändert (sin(, cos(, …)
  r = r.replace(/([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g, (match, name) => {
    if (FNAMES.test(name)) return match;
    return name + '*(';
  });

  return r;
}

// Eingebaute Hilfsfunktionen auf Modulebene — werden NICHT bei jedem safeEval neu alloziert.
const _nthroot  = (v, n) => { if (n === 0) return NaN; const r = Math.pow(Math.abs(v), 1/n); return v < 0 ? (n%2===1 ? -r : NaN) : r; };
const _logn     = (v, base) => Math.log(v) / Math.log(base);
const _log10    = (v) => Math.log(v) / Math.LN10;
const _logbase  = (v, base) => Math.log(v) / Math.log(base);

// _asin/_acos/_atan (=Math.asin/acos/atan) direkt als eingebaute Funktionen an
// new Function()/fn(...) übergeben — kein Wrapper nötig, siehe getEvalFn/safeEval unten.

function getEvalFn(expr, pNames) {
  // Cache-Check VOR insertImplicitMult — Regex läuft nur beim ersten Aufruf pro Ausdruck.
  const key = expr + '|' + pNames.join(',');
  if (evalCache.has(key)) return evalCache.get(key);
  // Cache-Miss: Ausdruck verarbeiten und kompilieren
  let e = insertImplicitMult(expr);
  try {
    // ^ → ** (Potenz), EC → __EULER__ (intern)
    // JS strict mode verbietet unäres Minus direkt vor **: -x**2 → SyntaxError
    e = e.replace(/\^/g, '**').replace(/\bEC\b/g, '__EULER__');
    // Schritt 1: Einfache Variable: -x**n → 0-x**n
    // WICHTIG: 0- statt (-x)** — damit bleibt -(x^n) korrekt (JS: ** vor binärem -)
    // (-x)**2 = x², aber -(x**2) = -x² — mathematisch ist letzteres gemeint.
    e = e.replace(/(^|[\(\+\-\*\/,\s])-([a-zA-Z_][a-zA-Z0-9_]*)\s*\*\*/g, '$10-$2**');
    // Schritt 2: Geklammerte Ausdrücke: -(...)** → (0-(...))**
    e = fixNegParenPow(e);
    // Schritt 3: Zahl: -3**n → 0-3**n (gleiche Logik)
    e = e.replace(/(^|[\(\+\-\*\/,\s])-(\d+\.?\d*)\s*\*\*/g, '$10-$2**');
    // Kompiliert zu: function(x, sin, cos, ..., a, b) { return (sin(x) + a*x); }
    // So werden Math-Funktionen und Parameter als lokale Variablen übergeben.
    const fn = new Function(
      'x', 'sin','cos','tan','sqrt','abs','log','exp','pi','__EULER__',
      'nthroot','logn','log10','logbase','asin','acos','atan',
      ...pNames,
      `"use strict"; return (${e});`
    );
    evalCache.set(key, fn);
    return fn;
  } catch (ex) { return null; } // Syntaxfehler → null
}

// Wertet einen Funktionsausdruck für einen x-Wert aus.
// Gibt NaN zurück bei Syntaxfehler oder mathematisch undefiniertem Wert.
// xVal: der x-Wert (z.B. 1.5)
// Eingebaute Funktionen die man verwenden kann:
//   sin, cos, tan, asin, acos, atan, sqrt, abs, log (=ln), exp (=eˣ)
//   nthroot(x,n) = ⁿ√x, logn(x,b) = log_b(x), log10(x)
//   pi = π, EC = e (Eulersche Zahl)
// Um neue Funktionen hinzuzufügen:
//   1. Neuen Parameter-Namen in new Function() einfügen (nach 'logbase')
//   2. Entsprechende Math.*-Funktion in fn(...) Aufruf einfügen
//   3. Button in .kbd ergänzen
// Schnellpfad für Ausdrücke OHNE Parameter (der Normalfall): direkter Map-Zugriff über den
// Ausdruck selbst — spart pro Aufruf Object.keys(params), String-Verkettung (Cache-Schlüssel),
// join() und Spread. Das Auswerten läuft tausende Male pro Berechnung der Sonderstellen.
const _evalNoParam = new Map();
function safeEval(expr, xVal) {
  let hasP = false;
  for (const _k in params) { hasP = true; break; }
  if (!hasP) {
    let f = _evalNoParam.get(expr);
    if (f === undefined) {
      if (!expr || !expr.trim()) return NaN;
      f = getEvalFn(expr, []);
      _evalNoParam.set(expr, f);
    }
    if (!f) return NaN;
    try {
      return f(xVal, Math.sin, Math.cos, Math.tan, Math.sqrt, Math.abs, Math.log, Math.exp,
               PI, Math.E, _nthroot, _logn, _log10, _logbase, Math.asin, Math.acos, Math.atan);
    } catch (ex) { return NaN; }
  }
  if (!expr || !expr.trim()) return NaN;
  try {
    const pN = Object.keys(params);
    const fn = getEvalFn(expr, pN);
    if (!fn) return NaN;
    const pV = pN.map(p => params[p].val);
    return fn(xVal, Math.sin, Math.cos, Math.tan, Math.sqrt, Math.abs, Math.log, Math.exp,
              PI, Math.E, _nthroot, _logn, _log10, _logbase, Math.asin, Math.acos, Math.atan, ...pV);
  } catch (ex) { return NaN; }
}

// Leert den safeEval-Cache. Aufrufen wenn:
// - Funktionsausdruck geändert wurde
// - Parameter-Werte geändert wurden
// - Eine Funktion gelöscht wurde
function clearEvalCache() { evalCache.clear(); _evalNoParam.clear(); }

// Setzt Parameterwerte in einen Ausdruck ein und vereinfacht das Ergebnis.
// Beispiel: "a(x-v)^2 + h"  mit a=1, v=3, h=0  →  "(x-3)^2"
function exprWithValues(expr) {
  if (!expr || !expr.trim()) return expr;
  const pNames = Object.keys(params);
  if (!pNames.length) return expr; // keine Parameter → unverändert

  let e = expr;

  // Längste Namen zuerst (verhindert Teilersetzung: "ab" vor "a")
  pNames.slice().sort((a, b) => b.length - a.length).forEach(name => {
    const raw = params[name].val;
    const num = parseFloat(raw.toFixed(8));
    // Ganzzahl wenn möglich, sonst Dezimal (keine springenden Brüche bei Schiebern)
    const str = Math.abs(num - Math.round(num)) < 1e-7
      ? String(Math.round(num))
      : niceNumDec(num);
    e = e.replace(new RegExp('(?<![a-zA-Z0-9_])' + name + '(?![a-zA-Z0-9_])', 'g'), str);
  });

  // Implizite Multiplikation einfügen (damit 2(x-3) → 2*(x-3))
  e = insertImplicitMult(e);

  // Doppeltes Minus: x + --3 → x + 3, x - -3 → x + 3
  e = e.replace(/([+\-])\s*-\s*(-?\d)/g, (_, op, d) => (op === '+' ? '-' : '+') + d);
  e = e.replace(/--/g, '+');
  e = e.replace(/\+\+/g, '+');

  // Koeffizient 1 entfernen: 1*( → (,  1*x → x,  -1*( → -(,  -1*x → -x
  e = e.replace(/(?<![0-9.])-1\*\(/g, '-(');
  e = e.replace(/(?<![0-9.])1\*\(/g,  '(');
  e = e.replace(/(?<![0-9.])-1\*([a-zA-Z(])/g, '-$1');
  e = e.replace(/(?<![0-9.])1\*([a-zA-Z(])/g,  '$1');

  // Zahl*(  →  Zahl( : kein Mal-Punkt nötig bei Koeffizient vor Klammer
  e = e.replace(/(\d)\*\(/g, '$1(');

  // + 0 / - 0 entfernen (am Ende, vor ), innerhalb von Klammern, oder am Anfang)
  e = e.replace(/\s*[+\-]\s*0(\.0+)?\s*$/g, '');        // am Ende
  e = e.replace(/\s*[+\-]\s*0(\.0+)?\s*(\))/g, '$2');   // vor )
  e = e.replace(/^\s*0(\.0+)?\s*\+\s*/g, '');            // am Anfang

  // x ± 0 innerhalb Klammern: (x-0) → (x),  (x+0) → (x)
  e = e.replace(/\(\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*[+\-]\s*0(\.0+)?\s*\)/g, '($1)');

  // Überflüssige Klammern um einzelne Variable: (x) → x,  -(x)^n → -x^n
  e = e.replace(/\(([a-zA-Z_][a-zA-Z0-9_]*)\)/g, '$1');

  // Leerzeichen bereinigen
  e = e.replace(/\s+/g, ' ').trim();
  return e || '0';
}

// ═══════════════════════════════════════════════════════════════════
// NUMERISCHE ABLEITUNGEN (5-Punkt-Formeln)
// ═══════════════════════════════════════════════════════════════════

// Erste Ableitung f'(x) mit 5-Punkt-Formel (Fehler O(H^4))
// Genauer als einfacher Differenzenquotient (f(x+H)-f(x-H))/(2H)
function deriv1(expr, x) {
  return (-safeEval(expr, x+2*H) + 8*safeEval(expr, x+H) - 8*safeEval(expr, x-H) + safeEval(expr, x-2*H)) / (12*H);
}

// Zweite Ableitung f''(x) mit 5-Punkt-Formel (Fehler O(H^4))
// Verwendet für: Extrema erkennen (Vorzeichen von f'') und Wendepunkte (Vorzeichenwechsel von f'')
function deriv2(expr, x) {
  return (-safeEval(expr, x+2*H) + 16*safeEval(expr, x+H) - 30*safeEval(expr, x) + 16*safeEval(expr, x-H) - safeEval(expr, x-2*H)) / (12*H*H);
}

// Prüft ob eine Funktion überall f''≈0 hat (= lineare/affine Funktion).
// Testet an 12 verschiedenen x-Werten (inkl. weit ausserhalb üblicher Views).
// Threshold 1e-4 ist robust gegen numerisches Rauschen der 5-Punkt-Formel.
// Warum wichtig: Lineare Funktionen sollen keine Wendepunkte bekommen.
function isLinearFunc(expr) {
  // Relativer Schwellwert: skaliert mit |f(x)|, damit Bruch-Koeffizienten (1/3, 14/3)
  // die float64-Rundungsfehler der 5-Punkt-Formel nicht fälschlicherweise als nicht-linear werten.
  // Fehler der Formel ≈ 64·|f(x)|·ε_machine/H² → |d2|/(1+|f(x)|) bleibt bei echten Geraden klein.
  const pts = [-10, -2, -1, -0.3, 0, 0.3, 1, 2, 10, Math.PI];
  let count = 0;
  for (const x of pts) {
    const d2 = deriv2(expr, x);
    if (!isFinite(d2)) continue;
    const fv = safeEval(expr, x);
    const scale = 1 + (isFinite(fv) ? Math.abs(fv) : 0);
    if (Math.abs(d2) / scale > 1e-3) return false;
    count++;
  }
  return count > 0;
}

// ═══════════════════════════════════════════════════════════════════
// PARAMETER-ERKENNUNG UND -VERWALTUNG
// ═══════════════════════════════════════════════════════════════════

// Findet alle Bezeichner in einem Ausdruck die als Parameter gelten.
// Ausgeschlossen: reservierte Namen (sin, cos, pi, EC, ...) und Namen mit >2 Zeichen.
// Beispiel: "a*sin(x)+b*x" → ['a', 'b']
function extractParams(expr) {
  const clean = expr.replace(/\bEC\b/g, '__E__'); // EC vor Regex schützen
  const m = clean.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) || [];
  return [...new Set(m)].filter(n => !RESERVED.has(n) && n.length <= 2);
}

// Gibt alle Parameter aus allen Funktionen zurück (sortiert, dedupliziert).
function getAllParams() {
  const a = new Set();
  functions.forEach(fn => extractParams(fn.expr).forEach(p => a.add(p)));
  return [...a].sort();
}

// Parst einen Parameterausdruck der auch "pi", "e", "pi/2" etc. enthalten darf.
// Gibt eine Zahl zurück oder null bei ungültigem Input.
function parseParamExpr(str) {
  str = str.trim().replace(/π/g, 'pi');
  try {
    const v = new Function('pi','e', `"use strict"; return (${str});`)(PI, Math.E);
    if (isFinite(v)) return v;
  } catch (ex) {}
  const n = parseFloat(str);
  return isFinite(n) ? n : null;
}

// Synchronisiert die Parameter-Schieber mit dem aktuellen Zustand der Funktionen.
// Wird aufgerufen wenn:
// - Eine Funktion geändert wird (neuer Buchstabe = neuer Parameter)
// - Eine Funktion gelöscht wird
// Neue Parameter bekommen Standardwerte {val:1, min:-5, max:5, step:0.01}.
// Um Standardwerte zu ändern: die Zeile params[p]={val:1,...} anpassen.
function syncParams() {
  const needed = getAllParams();
  // Neue Parameter mit Standardwerten initialisieren
  needed.forEach(p => { if (!params[p]) params[p] = { val:1, min:-5, max:5, step:0.1 }; });
  // Nicht mehr benötigte Parameter entfernen
  Object.keys(params).forEach(p => { if (!needed.includes(p)) delete params[p]; });

  const sec = document.getElementById('param-section'), list = document.getElementById('param-list');
  if (!needed.length) { sec.style.display = 'none'; return; } // verstecken wenn keine Parameter
  sec.style.display = ''; list.innerHTML = '';

  needed.forEach(p => {
    const pr = params[p];
    const wrap = document.createElement('div'); wrap.className = 'param-wrap';

    // Zeile 1: Parametername | Min-Eingabe | Schieber | Max-Eingabe
    const row1 = document.createElement('div'); row1.className = 'param-row';
    const nm = document.createElement('span'); nm.className = 'param-name'; nm.textContent = p + ' =';
    const mi = document.createElement('input'); mi.type = 'number'; mi.inputMode = 'decimal'; mi.value = pr.min; mi.step = '1'; mi.style.width = '42px';
    mi.onchange = () => {
      let mv = parseParamExpr(mi.value) ?? pr.min;
      if (pr.positive && !(mv > 0)) mv = 0.1;          // nur-positive Parameter (z.B. a, b bei y = a·bˣ): Minimum bleibt > 0
      pr.min = mv; mi.value = mv; sl.min = pr.min;
      if (pr.val < pr.min) { pr.val = pr.min; sl.value = pr.val; clearEvalCache(); scheduleComputeSpecials(); scheduleDraw(); }
    };
    const sl = document.createElement('input'); sl.type = 'range'; sl.min = pr.min; sl.max = pr.max; sl.step = pr.step; sl.value = pr.val; sl.style.flex = '1';
    const ma = document.createElement('input'); ma.type = 'number'; ma.inputMode = 'decimal'; ma.value = pr.max; ma.step = '1'; ma.style.width = '42px';
    ma.onchange = () => { pr.max = parseParamExpr(ma.value) ?? pr.max; sl.max = pr.max; };
    row1.append(nm, mi, sl, ma);

    // Zeile 2: Direkt-Wert-Eingabe (akzeptiert "pi", "e", "pi/2") + Schrittweite
    const row2 = document.createElement('div'); row2.className = 'param-ctrl-row';
    const vInp = document.createElement('input'); vInp.type = 'text'; vInp.inputMode = 'decimal'; vInp.className = 'param-val-inp';
    vInp.value = pr.val.toFixed(Math.max(precision, 3)); vInp.placeholder = 'z.B. pi, 1.5';
    vInp.onchange = () => {
      let v = parseParamExpr(vInp.value);
      if (pr.positive && v !== null && !(v > 0)) v = null;   // nur positive Werte zulassen (alter Wert bleibt)
      if (v === null) vInp.value = pr.val.toFixed(Math.max(precision, 3));
      if (v !== null) {
        if (v > pr.max) { pr.max = Math.ceil(v); sl.max = pr.max; ma.value = pr.max; }
        if (v < pr.min) { pr.min = Math.floor(v); sl.min = pr.min; mi.value = pr.min; }
        pr.val = v; sl.value = pr.val; vInp.value = pr.val.toFixed(Math.max(precision, 3));
      }
      clearEvalCache(); scheduleComputeSpecials(); scheduleDraw();
    };
    sl.oninput = () => { pr.val = parseFloat(sl.value); vInp.value = pr.val.toFixed(Math.max(precision, 3)); clearEvalCache(); scheduleComputeSpecials(); scheduleDraw(); };

    // Schrittweiten-Auswahl Δ für den Schieber
    const stLbl = document.createElement('span'); stLbl.style.color = '#9ca3af'; stLbl.textContent = 'Δ:';
    const stSel = document.createElement('select'); stSel.style.cssText = 'font-size:10px;padding:1px 3px;border:1px solid #c8cdd6;border-radius:3px;';
    ['0.001','0.01','0.05','0.1','0.25','0.5','1'].forEach(v => {
      const o = document.createElement('option');
      o.value = v; o.textContent = v;
      if (parseFloat(v) === (pr.step || 0.01)) o.selected = true;
      stSel.appendChild(o);
    });
    stSel.onchange = () => { pr.step = parseFloat(stSel.value) || 0.01; sl.step = pr.step; };
    row2.append(vInp, stLbl, stSel);
    wrap.append(row1, row2); list.appendChild(wrap);
  });
}

