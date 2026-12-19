# Prototyp: Rückmeldung, Impulse und Überspringen

**Grundsatz:** Die Frage ist das Wichtigste auf dem Bildschirm. Die Rückmeldung danach darf nie länger sein als die Frage
selbst: nach jeder Frage höchstens zehn Sekunden, alles Ausführlichere gibt es gesammelt nach einer Runde. Alles ist privat
und aus der eigenen Sicht formuliert. Die Rückmeldung dient der Selbstreflexion und später der Auswahl passender Fragen.

## Nach jeder Frage (beide Modi)

1.  **Eine Einschätzung, die zur Stufe der Frage passt.** Skala von 1 bis 5, ein Antippen. Freiwillig: Wer "Weiter" tippt,
    ohne zu wählen, wird nicht aufgehalten. Die Formulierung richtet sich nach der Stufe (Spalte "Stufe" in
    supabase/seed/questions.md):

      - Einstieg und Wahrnehmen: "Wie deutlich spüre ich das gerade?"
      - Verstehen: "Wie gut verstehe ich, was dahintersteckt?"
      - Entscheiden: "Wie sicher bin ich, was ich möchte?"
      - Handeln: "Wie zuversichtlich bin ich, es umzusetzen?"
      - Rückblick (Frage 30): "Wie sehr spüre ich, dass sich etwas verändert hat?"
      - Partnermodus (Fragen ohne Stufe): "Wie bereit fühle ich mich, darüber zu sprechen?"

    Das Ergebnis wird als Zahl pro Frage gespeichert (Spalte rating). Die Zahlen verschiedener Stufen werden nicht in einer
    Kurve zusammengelegt oder als Fortschritt gedeutet: Niedrige Werte in Stufe 1 sind normal, und in Stufe 2 dürfen sie sinken,
    weil ein Thema vielschichtiger wird. Verglichen wird nur dieselbe Stufe über die Themen hinweg.

2.  **Nur Partnermodus: Was ist mir klar geworden?** Ein Satz, freiwillig. Das Feld erscheint erst nach dem Antippen der Skala.
    Im Selbstmodus entfällt es, weil die Ergebnisfrage vorher schon dasselbe fragt (siehe unten).

Ohne Frage an die Nutzer*in merkt sich die App nebenbei, ob der Tipp und ob die Impulse geöffnet wurden (ja oder nein, keine Inhalte).

## Ergebnisfrage im Selbstmodus (vor der Einschätzung)

Statt der allgemeinen Frage "Was nimmst du für dich mit?" richtet sich die Ergebnisfrage nach der Stufe. Im leeren Feld steht
ein Satzanfang als Beispiel (nur Platzhalter, wird nicht gespeichert). Das Feld bleibt freiwillig.

| Stufe | Frage | Satzanfang |
|---|---|---|
| Einstieg | "Was wünsche ich mir für die nächsten Wochen?" | "Ich wünsche mir, dass …" |
| Wahrnehmen | "Was ist mir aufgefallen?" | "Mir ist aufgefallen, dass …" |
| Verstehen | "Was steckt für mich dahinter?" | "Ich glaube, dahinter steckt …" |
| Entscheiden | "Was möchte ich?" | "Ich möchte …" |
| Handeln | "Was ist mein nächster kleiner Schritt?" | "Als Nächstes werde ich …" |
| Rückblick | "Was hat sich für mich verändert?" | "Ich merke, dass …" |

Damit entfallen im Selbstmodus die Felder "Was ist mir klar geworden?" nach der Skala und "Was nehme ich mir vor?" bei Stufe
Handeln (Entscheidung vom 12.12.2026: gleiche Frage nicht zweimal stellen). Bereits gespeicherte Einträge (Spalten insight und
intention) bleiben erhalten und erscheinen weiter im Verlauf. Partnermodus unverändert:
"Was ist dir klar geworden, und was möchtest du ansprechen?"

## Vertiefungsfragen im Selbstmodus (freigegeben 2026-12-19, sichtbar ab V1b)

Vertiefungsfragen haben keine Stufe. Ergebnisfrage, Satzanfang und Einschätzung richten sich nach der Position 1 bis 5 im Pool,
gleich für alle sieben Themen. Beides bleibt freiwillig. Im Partnermodus gelten die bisherigen Partnertexte.

| Position | Ergebnisfrage | Satzanfang | Einschätzung 1 bis 5 |
|---|---|---|---|
| 1 Vorsatz aufgreifen | "Was nehme ich daraus mit?" | "Ich nehme mit, dass …" | "Wie sehr spüre ich, dass sich etwas verändert hat?" |
| 2 Hindernis oder Muster | "Was steckt für mich dahinter?" | "Ich glaube, dahinter steckt …" | "Wie gut verstehe ich, was dahintersteckt?" |
| 3 Im Alltag beobachten | "Was ist mir aufgefallen?" | "Mir ist aufgefallen, dass …" | "Wie deutlich sehe ich das in meinem Alltag?" |
| 4 Zusammenspiel mit anderen | "Was möchte ich ausprobieren?" | "Ich möchte ausprobieren, …" | "Wie leicht fällt mir das gerade?" |
| 5 Verankern | "Was nehme ich mir fest vor?" | "Ich nehme mir vor, …" | "Wie zuversichtlich bin ich, dass mir das im Alltag gelingt?" |

## Impulse (nur Selbstmodus)

Zu jeder Frage gibt es bis zu drei Impulse: zusätzliche Reflexionsfragen, die helfen, tiefer in die eigentliche Frage zu kommen.
Sie sind freiwillig und erscheinen hinter einer zweiten Pille neben dem Tipp ("Impulse"). Aufgeklappt stehen sie als kurze Liste
unter der Frage. Antworten gehören in dasselbe Notizfeld, es gibt kein eigenes Feld pro Impuls.

## Runden-Check (nach jeder abgeschlossenen Runde, Selbstmodus)

Nach Frage 8, 15, 22 und 29 erscheint einmal ein kurzer Check mit drei Fragen, unter einer Minute:

1.  **Wie hast du diese Runde erlebt?** Auswahl, mehrere möglich: Sie hat mich herausgefordert. Sie ist mir leichtgefallen.
    Sie hat mich berührt. Sie hat mich kaum beschäftigt.

2.  **Wie hilfreich waren Tipps und Impulse insgesamt?** Skala von 1 bis 5, oder: Ich habe sie nicht genutzt.

3.  **Welches Thema möchtest du als Nächstes vertiefen?** Auswahl aus den sieben Themen, oder: keines.

Das ersetzt die frühere Einzelfrage zur Frage, zum Tipp und zum Vertiefen nach jeder Frage.

## Feedback zum Gespräch (nur Partnermodus, wenn es ein Gespräch gab)

1.  **Habt ihr schon darüber gesprochen?** Drei Antworten, alle sofort sichtbar und mit einem Tipp erreichbar: "Ja, wir haben gesprochen", "Noch nicht" und "Nein, wir sprechen nicht darüber". Nicht erst hinter einem zweiten Knopf.

    **Bei "Noch nicht" und "Nein" folgt freiwillig die Frage nach dem Grund** (Mehrfachauswahl, kein Pflichtfeld, nur aus der eigenen Sicht): Es gab noch keine Gelegenheit. Ich weiß nicht, wie ich anfangen soll. Mein*e Partner*in ist noch nicht bereit. Das Thema ist mir gerade zu schwer. Etwas anderes. Nur bei "Ja" folgen die Fragen 2 bis 4. Bei "Das Thema ist mir gerade zu schwer." erscheint wie beim Überspringen ein ruhiger Hinweis auf die Hilfeseite (Regel aus CLAUDE.md: bei ernsten Themen Hilfeseite zeigen).

    **Erinnerung bei der nächsten Frage:** Ist zur letzten Partnerfrage kein Gespräch festgehalten oder steht dort "Noch nicht", zeigt die Heute-Seite über der neuen Frage eine ruhige Zeile: "Zur letzten Frage: Habt ihr inzwischen gesprochen?" mit denselben drei Antworten. Sie lässt sich wegtippen, blockiert die neue Frage nie und erscheint höchstens zweimal pro Frage. Nach "Ja" oder "Nein" erscheint sie nicht mehr.
    Umsetzung: "Zweimal" heißt an höchstens zwei Tagen (Neuladen am selben Tag zählt nicht doppelt). Nach "Noch nicht" erscheint sie am selben Tag nicht noch einmal. Gilt nur für die zuletzt beantwortete Partnerfrage. Die Tage, die gewählte Antwort und ihr Datum stehen in `feedback.answers` (Typ conversation), keine neue Spalte und keine Migration. Während der ruhigen Nachfrage nach mehrfachem Überspringen erscheint keine Erinnerung.

    **Anzeige:** Gespeicherte Antworten zum Gespräch stehen in der Karte "Deine letzte Frage" und im Verlauf als Antwortblöcke
    (docs/design.md), nur die ausgefüllten. Bei "Noch nicht" steht darunter weiter die Frage "Habt ihr inzwischen darüber gesprochen?".

2.  **Wie hast du das Gespräch erlebt?** Ich habe mich wertgeschätzt gefühlt. Wir konnten uns gut austauschen. Es sind Vorwürfe gefallen. Ich habe mich nicht verstanden gefühlt. Wir konnten mit der Frage beide wenig anfangen.

3.  **Wie hast du deine*n Partner*in bei dieser Frage erlebt?** Aus meiner Empfindung fiel es meiner*m Partner*in leichter, ähnlich schwer oder schwerer als mir, oder: Das kann ich nicht einschätzen.

4.  **Was nimmst du aus dem Gespräch mit?** Freitext, optional. Das ist das Ergebnis des Gesprächs und bleibt privat, außer die Person teilt es freiwillig.

## Messungen (Selbstmodus: Start, Halbzeit, Ende)

Drei kurze Selbsteinschätzungen, jeweils unter drei Minuten: vor der ersten Frage, nach Frage 15 und nach Frage 30. Sie zeigen
Veränderung, keine Diagnose.

**1. Sieben Aussagen** (eine je Thema), Skala 1 "stimmt gar nicht" bis 5 "stimmt völlig":

  - Wahrnehmen: Ich merke früh, wie es mir gerade geht.
  - Bedürfnisse: Ich weiß, was ich im Moment brauche.
  - Grenzen: Ich sage Nein, wenn ich Nein meine.
  - Selbstmitgefühl: Ich gehe freundlich mit mir um, wenn etwas schiefgeht.
  - Wertschätzung: Ich sehe, was ich gut mache.
  - Energie: Ich tue regelmäßig etwas, das mir Kraft gibt.
  - Werte: Mein Alltag passt zu dem, was mir wichtig ist.

Diese Aussagen sind eigene Formulierungen und nicht wissenschaftlich validiert. In der App heißen sie "Selbsteinschätzung",
nie "Test".

**2. Self-Compassion Scale, Kurzform (12 Aussagen), nur Gesamtwert.** Die Aussagen werden aus der offiziellen Vorlage der
Autorin übernommen, nicht aus dem Gedächtnis: https://self-compassion.org/wp-content/uploads/2021/03/SCS-SF-information.pdf
Quellenangabe in der App und in der Datenschutzerklärung: Neff, K. D. (2003); Raes et al. (2011). Die Autorin erlaubt die Nutzung
für jeden Zweck mit Quellenangabe. Vor dem Einbau prüfen: eine geprüfte deutsche Fassung verwenden und deren Nutzungsbedingungen klären.
Die Teilwerte (Subskalen) werden nicht ausgewertet, weil die Kurzform dafür weniger zuverlässig ist.

**Anzeige:** Nur Veränderung gegenüber der eigenen ersten Messung ("Das hat sich seit dem Start verändert"). Keine Normwerte, keine
Grenzwerte, keine Bewertung wie "zu niedrig". Hinweis auf dem Bildschirm: Selbsteinschätzung, kein Test, keine Diagnose.

**Datenschutz:** Die Antworten können als Gesundheitsdaten gelten. Eigene, ausdrückliche Einwilligung dafür, Eintrag in der
Datenschutzerklärung, Löschung mit dem Konto. Juristisch prüfen lassen.

## Was die Antworten zeigen

Pro Thema entstehen aus den vier Einschätzungen vier Punkte, einer je Stufe: Deutlichkeit, Verständnis, Sicherheit und
Zuversicht. Die Auswertung zeigt je Thema, wo es hakt (zum Beispiel: verstanden, aber noch nicht sicher, was ich will).
Themen mit dem Wunsch aus dem Runden-Check oder mit niedriger Zuversicht in der Handeln-Stufe gelten als Themen mit
Vertiefungsbedarf. Themen mit durchgehend hohen Werten bekommen weniger Aufmerksamkeit. Die drei
Messungen zeigen die Entwicklung über den gesamten Weg. Mit der KI-Ausbaustufe wählt die App die nächsten Fragen danach aus.
Im Partnermodus ist die Einschätzung, wie die*der Partner*in es erlebt hat, nur die Wahrnehmung der Person und kein Urteil
über die*den Partner*in.

## Frage überspringen mit Begründung

Jede Frage kann übersprungen werden, besonders wenn ein Thema schwer oder unangenehm ist.

  - **Grund wählen:** Das Thema ist mir gerade zu schwer. Ich brauche mehr Zeit. Es passt gerade nicht zu meiner Situation. Oder ein eigener Grund als Freitext.

  - **Auf später verschieben:** Die Frage geht nicht verloren. Je nach Grund erscheint sie nach einigen Tagen wieder oder in einer ruhigen Phase. Bei "passt nicht zu meiner Situation" erscheint sie seltener.

  - **Gründe fließen ins private Feedback ein:** So erkennt die App, welche Themen schwerfallen.

  - **Behutsam nachfragen:** Wer mehrere Fragen hintereinander überspringt oder einen ernsten Grund angibt, bekommt ruhig eine Nachfrage und einen Hinweis auf passende Hilfsangebote, statt dass die App einfach weitermacht. Dazu gelten die Regeln aus dem Abschnitt Umgang mit ernsten Themen im Konzeptdokument.

## Entschieden

  - Partnermodus: "Ja", "Noch nicht" und "Nein" sind sofort wählbar. Bei "Noch nicht" und "Nein" kann man freiwillig den Grund nennen. Bei der nächsten Frage erinnert die App höchstens zweimal, ohne die Frage zu blockieren. (12.12.2026)

  - Eine übersprungene Frage kommt höchstens zweimal wieder, danach ruht sie. (9.12.2026)

  - Die Rückmeldung nach jeder Frage ist ein Antippen (1 bis 5, Formulierung je nach Stufe) plus optional ein Satz. Die frühere Rückmeldung mit drei
    Fragen nach jeder Frage ist durch den Runden-Check ersetzt. (9.12.2026, später am Tag)
