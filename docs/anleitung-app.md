# Anleitung in der App: Texte und Umsetzung

Ziel: Neue Nutzer*innen verstehen in unter zwei Minuten, was die App tut, was die einzelnen Elemente bedeuten
und was mit ihren Daten passiert. Die Anleitung erklärt, sie wirbt nicht. Ton: warm, klar, nicht belehrend, "du".

**Wichtig vor der Umsetzung:** Jede Aussage in den Texten gegen das tatsächliche Verhalten der App prüfen und den Text
anpassen, wenn die App etwas anders macht. Besonders: Rhythmus-Optionen, Wiederkehr übersprungener Fragen,
Einstellungen (Löschen, Einwilligung zu den Selbsteinschätzungen), Teilen im Partnermodus, Runden-Check.

## 1. Wo die Anleitung erscheint

1. **Eigene öffentliche Seite `/anleitung`** ("So funktioniert's", Seitentitel "So funktioniert's · Pink Relation"),
   ohne Anmeldung lesbar, wie `/hilfe`. Enthält keine persönlichen Daten.
2. **Links dorthin:** in der Navigation der App (vierter Eintrag "Anleitung"), im Footer auf jeder Seite
   und auf der Login-Seite unter dem Anmelde-Formular ("Neugierig, wie es funktioniert? So funktioniert's").
3. **"Neu hier"-Karte auf `/heute`**, solange die Person noch keine Frage beantwortet oder übersprungen hat.
   Danach verschwindet sie von selbst (aus den vorhandenen Daten abgeleitet, kein neues Datenfeld, kein localStorage).
4. **Drei Mikrotexte** direkt an den Stellen, die am wenigsten selbsterklärend sind (siehe Abschnitt 4).

## 2. Seite `/anleitung`

Aufbau: Einleitung, dann Abschnitte als aufklappbare Blöcke (`<details>` mit Baustein-Styling, Zustand nur im Browser,
mindestens 44 px hohe Köpfe). Der erste Abschnitt ist offen, die übrigen zu. Wenn die Person angemeldet ist, steht der Abschnitt
zu ihrem Modus (Selbst oder Partner) ganz oben und ist offen; andernfalls beide in der Reihenfolge unten. Ganz unten
ein Link "Zur Hilfe in schweren Momenten" (`/hilfe`) und, je nach Anmeldung, "Zu meiner Frage" (`/heute`) oder "Anmelden".

### Einleitung

**So funktioniert's**

Pink Relation bereitet dich in höchstens fünf Minuten am Tag auf ein Gespräch vor, mit dir selbst oder mit deiner*m Partner*in.
Das Gespräch selbst findet außerhalb der App statt. Die App gibt dir die Frage, ein bisschen Hilfe beim Nachdenken und einen
Ort für deine Gedanken. Was du aufschreibst, ist privat. Andere Nutzer*innen sehen es nicht.

### Abschnitt 1: Dein Tag mit der App (offen)

1. **Die Frage lesen.** Pro Tag gibt es eine Frage, mehr nicht. Nimm dir einen Moment, bevor du antwortest.
2. **Hilfe holen, wenn du magst.** Tippe auf "Tipp" für einen Gedankenanstoß. Im Selbstmodus gibt es zusätzlich "Impulse": weitere
   Fragen, die tiefer in die eigentliche Frage hineinführen. Beides ist freiwillig und klappt nur auf, wenn du es antippst.
3. **Gedanken aufschreiben.** Stichworte genügen. Das Feld ist privat. Danach kannst du optional ein "Ergebnis" festhalten
   (im Selbstmodus mit einer Frage passend zum Thema und einem Satzanfang), es bleibt
   ebenfalls bei dir, außer du teilst es selbst.
4. **Kurz einschätzen.** Danach tippst du auf eine Zahl von 1 bis 5. Was die Zahl bedeutet, steht direkt darüber und hängt davon ab,
   wo du gerade stehst, zum Beispiel "Wie deutlich spüre ich das gerade?". Das dauert wenige Sekunden. Ein Satz dazu ist möglich,
   aber nicht nötig.
5. **Fertig für heute.** Die nächste Frage kommt zu deinem Rhythmus.

### Abschnitt 2: Beziehung zu mir selbst

- **Ein Weg über 30 Fragen.** Er beginnt mit einer Einstiegsfrage und endet mit einem Rückblick. Dazwischen kommen sieben Themen
  vor: Wahrnehmen, Bedürfnisse, Grenzen, Selbstmitgefühl, Wertschätzung, Energie und Werte.
- **Jedes Thema kommt viermal wieder, jedes Mal etwas tiefer:** erst wahrnehmen (was ist da?), dann verstehen (was steckt dahinter?),
  dann entscheiden (was will ich?) und zuletzt handeln (was tue ich?). Die Reihenfolge der Themen innerhalb einer Runde ist zufällig.
- **Runden-Check.** Nach jeder Runde fragt dich die App einmal kurz, wie sich die Runde angefühlt hat und welches Thema du als
  Nächstes vertiefen möchtest. Das dauert weniger als eine Minute.
- **Selbsteinschätzung.** Zu Beginn, in der Mitte und am Ende des Weges kannst du dich kurz selbst einschätzen. Du siehst danach, was
  sich verändert hat. Das ist kein Test und keine Diagnose, und es gibt keine "richtigen" oder "falschen" Werte. Dafür fragt die App
  vorher separat um dein Einverständnis.

### Abschnitt 3: Beziehung zu meiner*m Partner*in

- **Erst für dich, dann gemeinsam.** Du beantwortest die Frage zuerst für dich allein. Danach entscheidest du selbst, ob und wie
  du sie mit deiner*m Partner*in besprichst.
- **Frage teilen.** Du kannst die Frage als Link oder Text weitergeben. Geteilt wird nur die Frage. Deine*r Partner*in braucht kein
  Konto und sieht nichts von deinen Antworten.
- **Nach dem Gespräch.** Wenn ihr gesprochen habt, kannst du in wenigen Antippern festhalten, wie es war, und optional, was du
  mitnimmst. Auch das sieht nur du.
- **Die Zahl nach jeder Frage** zeigt, wie bereit du dich fühlst, darüber zu sprechen. Sie ist eine Einschätzung für dich, kein Urteil
  über euch.

### Abschnitt 4: Überspringen und Rhythmus

- **Du kannst jede Frage überspringen**, besonders wenn ein Thema gerade zu schwer oder unpassend ist. Wähle einen Grund oder schreib
  einen eigenen. Eine übersprungene Frage kommt später noch bis zu zweimal wieder, danach ruht sie.
- **Wie oft eine Frage kommt**, bestimmst du: täglich, alle zwei Tage, dreimal pro Woche oder wöchentlich. Du kannst das jederzeit
  in den Einstellungen ändern.
- Wenn du mehrere Fragen hintereinander überspringst oder einen ernsten Grund angibst, fragt die App behutsam nach und zeigt
  Hilfsangebote.

### Abschnitt 5: Deine Daten

- Deine Antworten, Notizen und Einschätzungen sind für andere Nutzer*innen nicht sichtbar. Was genau mit deinen Daten geschieht und wer technisch Zugriff hat, steht in der Datenschutzerklärung.
- Beim Teilen einer Frage wird nur die Frage geteilt.
- Im Verlauf findest du deine bisherigen Fragen und Notizen.
- In den Einstellungen kannst du dein Konto mit allen Daten jederzeit löschen.
- Details stehen in der Datenschutzerklärung.

### Abschnitt 6: Gut zu wissen

- **Coaching, keine Therapie.** Pink Relation ersetzt keine Beratung und keine Behandlung. Wenn dich etwas stark belastet, findest du
  unter "Hilfe in schweren Momenten" Anlaufstellen.
- **Auf dem Handy griffbereit.** Öffne die App im Browser und wähle "Zum Home-Bildschirm" (iPhone: Teilen-Menü, Android: Browser-Menü).
  Dann liegt sie wie eine App auf dem Startbildschirm.
- **Der Anmelde-Link kommt nicht an?** Schau im Spam-Ordner nach und warte ein bis zwei Minuten. Du brauchst kein Passwort,
  nur den Link aus der E-Mail.

## 3. "Neu hier"-Karte auf `/heute`

Weiße Karte oberhalb der Frage, `rounded-2xl`, ruhig, mit einem Link und einem Schließen-Knopf, der sie bis zur nächsten Sitzung
ausblendet (nur im Arbeitsspeicher, nicht gespeichert):

> **Neu hier?**
> Pro Tag eine Frage, ein Tipp für den Fall, dass du ihn brauchst, ein Platz für deine Gedanken. Deine Gedanken sind privat.
> Dein Tag mit Pink Relation dauert höchstens fünf Minuten. [So funktioniert's]

Die Karte erscheint nur, solange die Person noch keine Frage beantwortet oder übersprungen hat.

## 4. Mikrotexte

- **Unter den Pillen Tipp und Impulse** (einmalig, in kleiner Schrift `text-xs text-gray-500`, solange noch keine Pille geöffnet wurde):
  "Tipp gibt einen Anstoß, Impulse stellen weitere Fragen. Beides ist freiwillig."
  Im Partnermodus ohne Impulse: "Der Tipp gibt dir einen Anstoß. Er ist freiwillig."
- **Über der Einschätzung 1 bis 5** (kleine Zeile): "Eine Zahl reicht. Es gibt keine richtige Antwort."
- **Im Runden-Check** (oberste Zeile): "Kurzer Blick zurück, höchstens eine Minute. Nur du siehst es."

## 5. Umsetzung (Hinweise für Claude Code)

- `/anleitung` liegt außerhalb der Gruppe `(app)`, wie `/hilfe`, und ist ohne Anmeldung erreichbar. Ob die Person angemeldet ist und welchen
  Modus sie hat, wird nur ausgelesen, um die Reihenfolge der Abschnitte zu bestimmen. Es werden keine persönlichen Daten angezeigt.
- Navigation und Footer um "Anleitung" ergänzen. Kontrast, 44-px-Trefferflächen, Lesbarkeit ab 360 px und sichtbarer Fokus wie in
  docs/design.md.
- `<details>` und `<summary>` sind erlaubt, wenn sie per Tastatur bedienbar sind und der Kopf mindestens 44 px hoch ist.
- Die Texte bleiben so nah wie möglich an diesem Dokument. Abweichungen, weil die App etwas anders tut, kurz in der Antwort nennen.
- Keine neuen Datenfelder, keine neue Migration.

## 6. Datenschutzseite `/datenschutz` mit anpassen

Gehört zu Meilenstein A, damit Anleitung und Datenschutzerklärung dasselbe sagen. Die Seite bleibt ein Entwurf und braucht vor dem öffentlichen Start eine rechtliche Prüfung.

1. **"Wer deine Daten sieht"**: Zusatz einfügen: "Deine Antworten sind für andere Nutzerinnen und Nutzer nicht sichtbar. Wir lesen sie im normalen Betrieb nicht. Technisch haben die Betreiberin und unser Datenbank-Dienstleister (Supabase) Zugriff auf die gespeicherten Daten, etwa für Wartung oder Fehlersuche. Wir greifen nur darauf zu, wenn es dafür nötig ist." Im Abschnitt "Selbsteinschätzung" das "Nur du siehst sie" entsprechend ersetzen durch "Andere Nutzer*innen sehen sie nicht".
2. **Supabase**: "Server in der EU (Irland)" eintragen. Firmensitz und Auftragsverarbeitungsvertrag bleiben als Aufgabe für die Betreiberin offen (Todo-Markierung stehen lassen).
3. **Datenliste aktualisieren**: Statt "Wie klar dir ein Thema nach einer Frage war (1 bis 5)" schreiben: "Deine kurze Einschätzung nach jeder Frage (1 bis 5) und deine Antworten im Runden-Check". Tipp- und Impuls-Öffnungen bleiben genannt.
4. **Zeitpunkte der Selbsteinschätzung** an das tatsächliche Verhalten der App angleichen (aktuell steht "nach 15 und nach 30 Fragen") und in Anleitung und Datenschutzseite gleich benennen.
