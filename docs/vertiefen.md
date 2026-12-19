# Vertiefen nach den 30 Tagen (V1) und KI-Auswertung (V2)

Stand: 2026-12-19. Freigegeben von Lisa am 2026-12-19 (Konzept in der Unterhaltung besprochen und bestätigt).
Vertiefungsfragen: Selbstmodus freigegeben in supabase/seed/vertiefung.md; Partnermodus ebenfalls freigegeben (50 Fragen). Textbausteine der Auswertung freigegeben (siehe unten).
V1 ist ohne KI baubar und enthält eine regelbasierte Auswertung (Entscheidung 2026-12-19). V2 (KI) ist zurückgestellt bis nach den ersten
Testern und wird erst gebaut, wenn die rechtliche Klärung in docs/ki-auswertung-pruefung.md abgeschlossen ist (Grund: Aufwand und Kosten der Prüfung).

## V1: Vertiefen

**Ziel:** Wer die 30 Fragen beantwortet hat, kann weitermachen, gezielt oder breit, im Selbst- und im Partnermodus.

### Abschluss nach Frage 30
- Eine Abschlussseite zeigt den Rückblick: die drei Selbsteinschätzungen im Vergleich (nur Selbstmodus) und die eigenen Vorsätze.
- Darunter die Frage "Wie möchtest du weitergehen?" mit drei gleichwertigen Karten, ohne Voreinstellung:
  1. **Wo es noch hakt:** Die App schlägt 2 bis 3 Themen (Partnermodus: Kategorien) vor und nennt den Grund.
  2. **Alle Themen gleichmäßig:** Jedes Thema kommt je Staffel einmal dran.
  3. **Selbst wählen:** Die Nutzerin hakt Themen an, auch nach dem Vorschlag der App.
- Außerdem "Später entscheiden" ("Pause" ist entfallen, weil es dasselbe bewirkt; Entscheidung 2026-12-19). Der Verlauf bleibt immer lesbar.

### Staffel
- Eine Staffel hat 7 Fragen, in beiden Modi, im gewählten Rhythmus.
- Am Ende einer Staffel: kurzer Rückblick ("Was hat sich verändert?"), danach wieder die Wahl zwischen den drei Wegen.
- Nach jeder zweiten Staffel optional eine neue Selbsteinschätzung (Selbstmodus).

### Fragen
- Pro Thema (Selbstmodus) bzw. Kategorie (Partnermodus) ein Pool von 5 neuen Vertiefungsfragen mit Tipp, im Selbstmodus mit Impulsen.
- Die erste Frage jedes Pools greift den eigenen Vorsatz aus den Runden wieder auf: "Du wolltest ... Wie ist es gelaufen?"
- Ist ein Pool aufgebraucht, schlägt die App andere Themen vor. Sind alle Pools durch, sagt die App das ehrlich und bietet an, später zurückzuschauen.
- Die Fragentexte werden vor dem Einbau Lisa vorgelegt und freigegeben (Entwurf zuerst im Gespräch, dann in supabase/seed/questions.md).

### Regeln für "wo es hakt" (feste Regeln, keine KI)
- **Selbstmodus:** niedrigste Einschätzungen der vier Stufen je Thema (Deutlichkeit, Verständnis, Sicherheit, Zuversicht), Wunsch aus dem
  Runden-Check, niedrige Zuversicht in der Handeln-Stufe, häufig übersprungene Fragen. Der Grund steht dabei, zum Beispiel:
  "Du hast es verstanden, bist dir aber noch nicht sicher, was du willst."
- **Partnermodus:** Einschätzungen je Kategorie, Gespräch-Feedback ("Noch nicht", "Nein, wir sprechen nicht darüber") und übersprungene Fragen.
  Das ist nur die eigene Wahrnehmung, nie ein Urteil über den Partner oder die Partnerin.
- Alles bleibt privat. Keine Normwerte, keine Bewertung wie "zu niedrig".

### Regelbasierte Auswertung (in V1, ohne KI)
- **Wann:** auf der Abschlussseite nach Frage 30 und danach nach jeder 4. Staffel (28 Fragen).
- **Inhalt:** (1) Rückblick mit den eigenen Zahlen: Veränderung der Einschätzungen je Thema seit dem Start bzw. seit der letzten Auswertung
  (Partnermodus: Einschätzungen je Kategorie und Gespräch-Feedback), dazu die eigenen Vorsätze. (2) Ein bis drei Muster nach festen Regeln
  (zum Beispiel "verstanden, aber noch unsicher"). (3) Ein "Zum Mitnehmen" je Muster aus festen, vorab geschriebenen Textbausteinen.
- **Textbausteine:** werden vor dem Einbau Lisa zur Freigabe vorgelegt. Ton: ruhig, ermutigend, ohne Diagnose, ohne Bewertung, im Partnermodus
  nur die eigene Wahrnehmung.
- **Datenschutz:** läuft vollständig in der App und in der eigenen Datenbank, es gehen keine Daten an Dritte. Kennzeichnung: "Auswertung der App
  nach festen Regeln, keine Beratung."
- Der Rückfall der V2 (feste Regeln) ist damit schon vorhanden.

#### Regeln und Textbausteine (freigegeben 2026-12-19)
Grundlage sind nur vorhandene Messwerte. Stufen werden nicht zu einer Kurve zusammengelegt (docs/feedback.md); Veränderung zeigt die Selbsteinschätzung.
"hoch" = Einschätzung 4 oder 5, "niedrig" = 2 oder weniger, "3 oder niedriger" für die Unsicherheitsmuster. Die Schwellen stehen an einer einzigen
Stelle im Code. Angezeigt werden höchstens 3 Muster, davon mindestens eines, das gut läuft (Gewachsen, Gefestigt, Gespräch gut erlebt, Bereitschaft gewachsen),
sofern es eines gibt. Die Beobachtungen sind in der Sprache der Empfindung formuliert, nicht als Fakten. Die Themen- bzw. Kategorienamen erscheinen
in der Auswertung und im Vorschlag (Entscheidung 2026-12-19). Wo Daten fehlen: "Zu **[Thema]** gibt es noch zu wenige Antworten für einen Blick zurück."

**Selbstmodus.** Einleitung: "Du hast [Zahl] Fragen beantwortet. Hier ist, wie du dich dabei erlebt hast."
Schluss: "Auswertung der App nach festen Regeln, keine Beratung. Wenn dich etwas belastet, findest du Hilfe auf der Hilfeseite."

| Muster | Regel (je Thema) | Beobachtung | Zum Mitnehmen |
|---|---|---|---|
| Verstanden, noch unsicher | Verstehen-Einschätzungen hoch, Entscheiden 3 oder niedriger | Bei **[Thema]** fühlst du dich dir schon recht nah. Was du möchtest, fühlt sich noch nicht ganz klar an. | Verstehen kommt oft vor Entscheiden. Eine kleine Entscheidung, die du jederzeit ändern darfst, macht es greifbar. |
| Klar, noch nicht im Tun | Entscheiden hoch, Handeln 3 oder niedriger | Bei **[Thema]** spürst du, was du möchtest. Der Schritt ins Tun fühlt sich noch unsicher an. | Mach den Schritt so klein, dass du ihn kaum verfehlen kannst. |
| Noch unscharf | Wahrnehmen 2 oder niedriger | Bei **[Thema]** fühlt sich vieles noch unscharf an. | Beobachten reicht. Du musst nichts verändern, um es besser zu sehen. |
| Übersprungen | mindestens 2 übersprungene Fragen im Thema | Bei **[Thema]** hat es sich gerade nicht richtig angefühlt, manche Fragen zu beantworten. | Das kann ein guter Schutz sein. Du entscheidest, ob und wann du dich dem Thema wieder näherst. |
| Gewachsen | Aussage zum Thema in der Selbsteinschätzung mindestens 1 Punkt höher als am Start | Bei **[Thema]** erlebst du dich heute anders als am Start. Es fühlt sich stimmiger an. | Veränderung entsteht oft in kleinen Schritten. Du hast sie gemacht. |
| Gefestigt | alle vier Stufen hoch | Bei **[Thema]** fühlst du dich auf jeder Stufe sicher. | Was dir hier gelingt, darfst du bewusst als Kraftquelle nutzen. |

**Partnermodus.** Einleitung: "Hier ist, wie du dich dabei erlebt hast. Das ist deine eigene Wahrnehmung, kein Urteil über deine*n Partner*in."
Schluss wie im Selbstmodus.

| Muster | Regel (je Kategorie) | Beobachtung | Zum Mitnehmen |
|---|---|---|---|
| Noch nicht gesprochen | mindestens eine Frage mit "Noch nicht" oder "Nein" | Zu **[Kategorie]** hat sich ein Gespräch bisher noch nicht richtig angefühlt. | Du musst nicht sofort sprechen. Überlege, welcher Satz aus deinen Antworten ein guter Anfang wäre, und wann es für dich passt. |
| Gespräch gut erlebt | "wertgeschätzt gefühlt" oder "gut austauschen" gewählt | Das Gespräch zu **[Kategorie]** hat sich für dich gut angefühlt. | Merk dir, was geholfen hat, und nutze es für andere Themen. |
| Gespräch schwierig | "Vorwürfe" oder "nicht verstanden" gewählt | Das Gespräch zu **[Kategorie]** hat sich für dich schwierig angefühlt. | Ein schweres Gespräch ist nicht gescheitert. Was würdest du beim nächsten Mal brauchen? Wenn Gespräche dich regelmäßig verletzen, findest du Anlaufstellen auf der Hilfeseite. |
| Bereitschaft noch gering | Einschätzung "Wie bereit fühle ich mich?" 2 oder niedriger | Bei **[Kategorie]** fühlst du dich noch nicht bereit zu sprechen. | Das ist in Ordnung. Du entscheidest, wann es so weit ist. |
| Bereitschaft gewachsen | Einschätzung mindestens 1 Punkt höher als zu Beginn der Kategorie | Bei **[Kategorie]** fühlst du dich bereiter als zuvor. | Kleine Schritte zählen. Du kannst dir jetzt aussuchen, wie du anfangen möchtest. |
| Übersprungen | mindestens 2 übersprungene Fragen in der Kategorie | Bei **[Kategorie]** hat es sich gerade nicht richtig angefühlt, manche Fragen zu beantworten. | Das kann ein guter Schutz sein. Du entscheidest, ob und wann du dich wieder näherst. |

**Verknüpfung mit "Wo es hakt".** Vertiefungsbedarf: Verstanden noch unsicher, Klar noch nicht im Tun, Noch unscharf, Übersprungen, Bereitschaft noch gering.
Nicht: Gewachsen, Gefestigt, Gespräch gut erlebt, Bereitschaft gewachsen. Begründung im Vorschlag: "Wir schlagen **[Thema]** vor."
plus die Beobachtung des Musters (Entscheidung 2026-12-19). Die Nutzerin kann den Vorschlag ändern.

### Datenmodell und Logik (V1a, gebaut am 19.12.2026)
Migration `20261219000012_deepening.sql`, Logik in `src/lib/deepening.ts` (Schwellen nur dort, Konstante `THRESHOLDS`). Oberfläche siehe V1b unten.

- **`questions`:** `phase` (basis/vertiefung) und `pool_position` (1 bis 5 im Pool); Thema bzw. Kategorie steht in `category`, `depth` und `round` bleiben leer.
- **`deepening_rounds`:** eine Zeile je Staffel: Modus, Nummer, Weg (hakt/alle/wahl), Themen, geplante Fragen, Start, Abschluss. Nur eigene Zeilen;
  höchstens eine laufende Staffel je Modus. `user_questions.deepening_round_id` verweist auf die Staffel.
- **Vertiefungsbedarf:** Gründe sind die fünf Muster aus "Verknüpfung mit Wo es hakt", dazu nach "Regeln für wo es hakt" der Wunsch aus einem Runden-Check,
  niedrige Zuversicht bei Handeln (2 oder weniger) und im Partnermodus "Noch nicht" oder "Nein" zum Gespräch. "Gespräch schwierig" zählt nicht als Bedarf.
  Reihenfolge: mehr Gründe zuerst, dann die niedrigste Einschätzung. Im Partnermodus zählt die neueste Einschätzung der Kategorie.
- **Vorschlag bei "hakt":** 2 bis 3 Themen. Treffen die Regeln auf weniger als zwei zu, folgt das Thema mit der niedrigsten Einschätzung (ohne Grund).
- **Staffel:** Die Themen wechseln sich ab, je Thema in der Reihenfolge 1 bis 5. Bei "alle" kommt im Selbstmodus jedes der 7 Themen einmal dran,
  im Partnermodus 7 der 10 Kategorien, die übrigen in der nächsten Staffel.
- **Zu wenige Fragen:** Ein Thema allein hat nur 5 Fragen und füllt keine Staffel; dann schlägt die Logik weitere Themen vor, ebenso bei aufgebrauchten Pools.
  Nur die allerletzte Staffel darf kürzer sein (Partnermodus: 50 Fragen, also am Ende 1). Danach lautet das Ergebnis "alle Pools durch".
- **Übersprungene Fragen** kommen wie bisher von selbst höchstens zweimal wieder und werden nicht erneut eingeplant.
- **Vorsatz in Frage 1:** aus `reflections.intention` der Handeln-Frage desselben Themas; ist das Feld leer, die Antwort auf "Was ist mein nächster
  kleiner Schritt?" (`result`, Entscheidung 2026-12-19). Fehlt beides, erscheint die allgemeine Frage (Text in `src/lib/deepening.ts`).
  Ein langer Vorsatz wird nach höchstens 150 Zeichen am Wortende mit "…" gekürzt; der volle Text steht im Verlauf.
- **Ergebnisfrage und Einschätzung** nach einer Vertiefungsfrage: fünf Textpaare nach Position (docs/feedback.md, `src/lib/rating.ts`).

### Oberfläche (V1b, gebaut am 19.12.2026, Texte freigegeben)
Migration `20261219000013_deepening_flow.sql`. Alles erscheint auf `/heute` (`src/app/(app)/heute/`: `look-back`, `choose-path`, `round-end`).

1. **Abschlussseite**, sobald alle 30 Fragen mindestens einmal beantwortet oder übersprungen sind: "Du bist durch alle 30 Fragen gegangen."
   Danach die Auswertung (V1c), im Selbstmodus außerdem "Das hattest du dir vorgenommen" (je Thema) und die Selbsteinschätzungen.
2. **"Wie möchtest du weitergehen?"** mit drei gleichwertigen Karten ohne Voreinstellung und "Später entscheiden". Das speichert nichts: Die Auswahl
   ist beim nächsten Öffnen wieder da. Darunter bleibt die Karte "Deine letzte Frage" (im Partnermodus mit der Frage zum Gespräch).
3. **Vorschlag bei "hakt":** je Thema "Wir schlagen **[Thema]** vor." und eine Beobachtung. Treffen mehrere Gründe zu, erscheint nur einer. Texte zusätzlich zu den Mustern oben:
   - Wunsch im Runden-Check: "Du wolltest **[Thema]** gern vertiefen."
   - Wenig Zuversicht bei Handeln: "Bei **[Thema]** fühlt sich der nächste Schritt noch unsicher an."
   - Kein Muster: "Bei **[Thema]** ist gerade nichts Besonderes aufgefallen. Es kann trotzdem guttun, genauer hinzuschauen."
4. **Staffel starten:** Der Server stellt die Fragen zusammen. Die erste kommt im Rhythmus, also frühestens am Tag nach der letzten Antwort.
5. **Ende:** "Deine Staffel ist geschafft." mit "Was hat sich verändert?" (freiwillig, steht danach im Verlauf unter "Deine Staffeln"), dann wieder die Wahl.
6. **Selbsteinschätzung** nach jeder zweiten Staffel, nur im Selbstmodus und nur mit vorhandener Einwilligung: "Ja, gern" oder "Jetzt nicht" (wird gemerkt).
   Darunter: "Das ist freiwillig und dauert etwa drei Minuten. Deine Einwilligung kannst du jederzeit in den Einstellungen widerrufen."
7. **Alles durch:** "Du hast alle Vertiefungsfragen gesehen. Neue gibt es im Moment nicht. …"

### Auswertung (V1c, gebaut am 19.12.2026, Texte freigegeben)
Logik in `src/lib/evaluation.ts`, Texte in `src/lib/deepening-texts.ts`, Anzeige in `src/components/evaluation.tsx`. Keine Migration: Es wird bei jedem
Öffnen neu berechnet und nichts gespeichert.

- **Platz:** nach Frage 30: Dank, "Dein Blick zurück", Vorsätze, "Deine Zahlen ansehen" (zugeklappt), drei Wege. Nach jeder 4. Staffel über den drei Wegen,
  bis die nächste Staffel startet. Die Veränderung in Zahlen steht dann im Verlauf, nicht in der Auswertung.
- **Auswahl:** höchstens drei Muster, jedes Thema höchstens einmal, möglichst verschiedene Muster, mindestens eines, das gut läuft, sofern es eines gibt.
  "Gespräch schwierig" hat Vorrang, weil der Text auf die Hilfeseite verweist; eine solche Kategorie erscheint nie zugleich als gut.
- **Neuere Einschätzungen** (Selbstmodus): Vertiefungsfragen an Position 2, 3 und 5 ersetzen Verständnis, Deutlichkeit und Zuversicht. Gilt auch für "Wo es noch hakt".
- **Gewachsen:** vergleicht die neueste Selbsteinschätzung mit dem Start. Ohne Selbsteinschätzung zu Beginn erscheint das Muster nicht.
- **Kein Muster:** "Es hat sich gerade kein deutliches Muster gezeigt. Auch das ist in Ordnung."
- **Gar keine Einschätzungen:** "Für einen Blick zurück gibt es noch zu wenige Einschätzungen. Deine Antworten findest du im Verlauf." Fehlen sie nur bei
  einzelnen Themen, stehen diese in einem Satz: "Zu **[Thema]** gibt es noch zu wenige Antworten für einen Blick zurück."

### Erinnerungen
Nur solange eine Frage wartet, also während einer Staffel oder wenn eine übersprungene Frage wiederkommt (docs/erinnerungen.md).

### Abnahme V1
- Nach Frage 30 erscheint die Abschlussseite mit den drei Wegen, in beiden Modi.
- Jeder Weg liefert eine Staffel mit 7 Fragen; der Vorschlag nennt den Grund.
- Der Verlauf zeigt auch die Vertiefungsfragen.
- Die regelbasierte Auswertung erscheint nach Frage 30 und nach jeder 4. Staffel mit Rückblick, Mustern und Textbausteinen.
- Anleitung und Datenschutzseite sind angepasst.
- Neue Migration (nie eine bestehende ändern), neue Fragen nur per Migration/Seed.

## V2: KI-Auswertung (zurückgestellt)

Status: erst nach den ersten Testern entscheiden, ob sie gebraucht wird. Mögliche Zwischenstufe: KI nur mit berechneten Werten, ohne Freitexte.

- **Wann:** nach Frage 30 und danach nach jeder 4. Staffel (28 Fragen). Nur auf Knopfdruck der Nutzerin und nach eigener Einwilligung.
- **Inhalt:** Rückblick (was hat sich seit dem Start verändert), 1 bis 3 Muster, Vorschlag für die nächste Staffel (passend zu den
  drei Wegen; die Nutzerin entscheidet), ein "Zum Mitnehmen".
- **Arbeitsteilung:** Die App rechnet die Zahlen selbst aus. Die KI formuliert nur auf dieser Grundlage und aus den ausgewählten
  eigenen Texten. Die festen Regeln von V1 bleiben als Rückfall, wenn die KI ausfällt oder abgelehnt wird.
- **Leitplanken:** keine Diagnosen, keine Therapie, keine Trennungs- oder Bleibe-Empfehlung; im Partnermodus nur die eigene
  Wahrnehmung, nie ein Urteil über die andere Person; bei Hinweisen auf eine Notlage (Gewalt, Selbstverletzung) keine Auswertung,
  sondern die Hilfeseite; Kennzeichnung "Rückmeldung einer KI, keine Beratung".
- **Datenschutz:** eigene, ausdrückliche Einwilligung; vorherige Ansicht, was gesendet wird, mit Möglichkeit, Freitexte auszuschließen;
  keine Kennungen (kein Name, keine E-Mail); Auswertungen einzeln löschbar und mit dem Konto gelöscht; Auftragsverarbeitungsvertrag;
  Schlüssel nur auf dem Server (Vercel), nie im Browser, nie im Repo.
- **Kosten:** Monatslimit beim Anbieter setzen und Zahl der Auswertungen pro Person begrenzen.
- **Voraussetzung:** rechtliche Prüfung und Anbieterwahl (docs/ki-auswertung-pruefung.md).
