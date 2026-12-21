# Bauplan in Meilensteinen

Claude Code baut einen Meilenstein nach dem anderen. Nach jedem Meilenstein prüft
Lisa die Abnahme im Browser, bevor der nächste beginnt. Jeder Meilenstein endet mit
einem Commit und einem Push, den Vercel automatisch veröffentlicht.

## Umfang des MVP
Enthalten:
- Anmeldung per Magic Link (kein Passwort)
- Modus-Auswahl: Beziehung zu mir selbst oder zu meinem Partner
- Eine Frage pro Tag aus 30 Fragen pro Modus (60 gesamt). Selbstmodus als Spirale: Einstieg, vier Runden mit sieben Themen
  in wachsender Tiefe, Gesamtrückblick (siehe supabase/seed/questions.md). Partnermodus: Kategorien in zufälliger Reihenfolge,
  letzte Frage ist ein Rückblick
- Hilfe-Buttons: fester Tipp zu jeder Frage; im Selbstmodus zusätzlich bis zu drei Impulse (Reflexionsfragen)
- Freitext für Selbstklärung und optionales Ergebnisfeld, standardmäßig privat
- Partnermodus: Frage teilen (nur die Frage, ohne App-Zugang für den Partner)
- Rückmeldung nach jeder Frage in höchstens zehn Sekunden (Einschätzung 1 bis 5 passend zur Stufe, optional ein Satz), Runden-Check nach jeder Runde,
  Feedback nach dem Gespräch (Partnermodus), drei Selbsteinschätzungen Start/Halbzeit/Ende (Selbstmodus), siehe docs/feedback.md
- Fragen überspringen mit Grund, übersprungene Fragen kommen später wieder
- Rhythmus: täglich, alle 2 Tage, 3-mal pro Woche, wöchentlich
- Hilfeseite bei ernsten Themen
- Impressum, Datenschutzerklärung, Datenlöschung auf Wunsch

Bewusst nicht enthalten (im MVP): KI-Berater (eine KI-Auswertung ist als V2 geplant, siehe docs/vertiefen.md), Bezahlfunktion, Premium, mehrere Beziehungen,
native App, weitere Modi. (Erinnerungen per Web-Push kommen mit Meilenstein N1, siehe docs/erinnerungen.md.)

## Datenmodell (alle mit Row Level Security, jede Nutzerin sieht nur ihre Zeilen)
| Tabelle | Zweck | Felder |
|---|---|---|
| profiles | Einstellungen | user_id, rhythm, created_at, reminder_enabled, reminder_time, reminder_timezone, last_reminder_at, missed_reminders (N1), early_next_on (K1) |
| relationships | gewählter Modus | id, user_id, mode (self/partner) |
| questions | feste Fragen, Tipps, Impulse | id, mode, category (bei Selbst: Thema), text, tip, position, round (0 bis 5), depth (Wahrnehmen/Verstehen/Entscheiden/Handeln/Einstieg/Rückblick), impulses (text[], bis zu 3), phase (basis/vertiefung), pool_position (1 bis 5, nur Vertiefung); position läuft bei Vertiefungsfragen ab 31 weiter (V1a) |
| user_questions | gezeigte Fragen | id, user_id, question_id, status (offen/beantwortet/übersprungen), skip_reason, shown_at, rating (1 bis 5, optional; Bedeutung je nach depth der Frage), tip_opened, impulses_opened, deepening_round_id (Staffel, leer bei den 30 Grundfragen; V1a) |
| reflections | Selbstklärung und Ergebnis | id, user_question_id, note, result, result_shared, insight (ein Satz, optional), intention (Vornahme bei Stufe Handeln, optional) |
| feedback | alle Feedbackarten | id, user_question_id, type (frage/gespraech/selbst/runde), answers (JSON), created_at |
| push_subscriptions | Geräte für Erinnerungen (N1) | id, user_id, endpoint (unique), p256dh, auth, device_label, created_at, last_success_at |
| deepening_rounds | Staffeln beim Vertiefen (V1a) | id, user_id, mode, number, path (hakt/alle/wahl), themes (text[]), question_ids (geplante Fragen in Reihenfolge, 1 bis 7), started_at, completed_at, reflection (Rückblick, optional), assessment_declined (V1b); unique (user_id, mode, number), höchstens eine laufende Staffel je Modus |
| assessments | Selbsteinschätzungen | id, user_id, kind (start/midpoint/end, dazu round_2, round_4 … nach jeder zweiten Staffel), answers (JSON, 7 Aussagen und 12 SCS-Aussagen), created_at, unique (user_id, kind) |

`questions` ist für alle lesbar, aber nur per Migration änderbar. Alle anderen
Tabellen sind nur für die eigene user_id les- und schreibbar.

Fragenauswahl Selbstmodus (Spirale): Frage 1 zuerst, Frage 30 zuletzt, dazwischen die Runden 1 bis 4 in dieser Reihenfolge.
In jeder Runde wird die Reihenfolge der sieben Themen pro Nutzer*in einmal zufällig bestimmt und gespeichert. Die nächste
Stufe eines Themas erscheint erst nach der vorherigen. Übersprungene Fragen kommen höchstens zweimal wieder.
Fragenauswahl Partnermodus: Kategorien zufällig gemischt, Rückblick am Ende. Der Rhythmus bestimmt, wann die nächste Frage erscheint.

## Meilensteine
| Nr. | Meilenstein | Abnahme |
|---|---|---|
| 1 | Projektgerüst: Next.js, Tailwind, Farben und Schrift (siehe docs/design.md), .env.example, README, .gitignore | Startseite lädt lokal und auf Vercel |
| 2 | Datenbank: Migrationen für alle Tabellen, Row Level Security, Seed der 60 Fragen mit Tipps | Zwei Testkonten sehen gegenseitig keine Daten, questions ist lesbar |
| 3 | Anmeldung: Magic Link, Abmelden, geschützte Seiten | Login per E-Mail klappt auf Handy und Laptop |
| D | Design-Umbau nach docs/design.md: Farben (salbei, tanne, nebel, creme, salbei-leise) und Schriften (Fraunces, Inter) in Tailwind, dann die Bausteine (Button, FormField, Hinweis, EmptyState, Karte, untere Navigation), dann Seite für Seite | Vercel-Vorschau nach Farben und Schriften abgenommen; alle Seiten nutzen die Bausteine; Kontrastregeln eingehalten; Trefferflächen mindestens 44 px; lesbar ab 360 px ohne seitliches Scrollen |
| 4 | Onboarding: Modus wählen, Rhythmus einstellen | Auswahl bleibt nach erneutem Login erhalten |
| 5 | Tagesablauf: Frage des Tages, Hilfe-Button mit Tipp, Selbstklärung, Ergebnisfeld | Eine Frage pro Rhythmus-Takt, Notizen werden gespeichert |
| 6 | Teilen im Partnermodus: Frage als Link oder Text teilen | Empfänger sieht nur die Frage, ohne Konto |
| 7 | Feedback und Überspringen: drei Feedbackarten, Skip mit Grund, Wiederkehr | Übersprungene Frage erscheint später wieder |
| 8 | Verlauf und Einstellungen: bisherige Fragen, Rhythmus ändern, Konto und Daten löschen | Datenlöschung entfernt alle eigenen Zeilen |
| 9 | Schutz und Recht: Hilfeseite, sanfte Hinweise nach mehrfachem Überspringen, Impressum, Datenschutz, Einwilligung | Hilfeseite von jeder Seite erreichbar |
| 10 | Test: Ablauf mit zwei Testkonten, Fehlerliste, kurze Anleitung für Freunde | Kein Datenzugriff über Kontengrenzen, Mobilansicht ohne Layoutfehler |
| S1 | Spirale im Selbstmodus: neue Migration (nie eine bestehende ändern) mit den Spalten round, depth, impulses in questions und den neuen 30 Selbstfragen aus supabase/seed/questions.md (Update nach Position, keine neuen IDs); neue Fragenauswahl mit Runden und gespeicherter Themen-Reihenfolge | Eine neue Testnutzerin sieht Frage 1, dann die sieben Themen der Runde 1 auf Stufe Wahrnehmen, dann Runde 2; Frage 30 kommt zuletzt; Partnermodus unverändert |
| S2 | Impulse und schlanke Rückmeldung: Impulse-Pille neben dem Tipp, Einschätzung 1 bis 5 mit stufenabhängiger Formulierung (siehe docs/feedback.md) und optionalem Satz, Feld "Was nehme ich mir vor?" bei Stufe Handeln, Runden-Check nach Frage 8, 15, 22, 29, bisherige Feedback-Fragen nach der Frage entfernt | Rückmeldung nach einer Frage dauert höchstens zehn Sekunden; Impulse sind zugeklappt, bis man sie öffnet; Runden-Check erscheint einmal pro Runde |
| S3 | Selbsteinschätzungen: sieben Aussagen und SCS-Kurzform zu Start, Halbzeit und Ende, Verlaufsseite mit Veränderung gegenüber dem Start und je Thema mit den vier Einschätzungen (Deutlichkeit, Verständnis, Sicherheit, Zuversicht), eigene Einwilligung | Keine Normwerte und keine Bewertung auf dem Bildschirm; Löschung des Kontos entfernt auch die Messungen; Hinweis "Selbsteinschätzung, keine Diagnose" sichtbar |
| A | Anleitung in der App nach docs/anleitung-app.md: öffentliche Seite /anleitung, Links in Navigation, Footer und Login-Seite, Karte "Neu hier" auf Heute bis zur ersten beantworteten oder übersprungenen Frage, drei Mikrotexte; Datenschutzseite angleichen (Abschnitt 6 der Anleitungsdatei); alle Texte gegen das tatsächliche Verhalten der App prüfen | /anleitung ist ohne Anmeldung lesbar und ab 360 px ohne seitliches Scrollen; die Karte verschwindet nach der ersten Frage; keine Aussage widerspricht dem Verhalten der App; keine neue Migration |
| F1 | Textfelder und Partnergespräch nach docs/feedback.md und docs/design.md: Textfelder wachsen mit und zeigen ab 90 % einen Zeichenzähler; Partnerfrage "Habt ihr schon darüber gesprochen?" mit Ja, Noch nicht, Nein sofort sichtbar; freiwilliger Grund bei Noch nicht und Nein; Erinnerung bei der nächsten Frage (höchstens zweimal, blockiert nichts); Anleitung und Datenschutzseite angleichen | Feld wächst bis etwa halber Bildschirm und scrollt dann; Nein ist ohne Umweg wählbar; Erinnerung erscheint nach Noch nicht höchstens zweimal und nie nach Ja oder Nein; wenn für den Zähler der Erinnerung eine Migration nötig wäre, vorher fragen |
| F2 | Antwortblock Variante C nach docs/design.md: Karte "Deine letzte Frage", Verlauf und "Gespräch festhalten" zeigen Antworten mit Beschriftung `text-xs font-medium text-tanne` und Antwort mit Linie `nebel` am Rand; nur noch Fraunces für die Frage, sonst Inter in zwei Größen; derselbe Aufbau beim Bearbeiten | Beschriftung und Antwort sind auf dem Handy (360 px) sofort unterscheidbar; keine weiteren Schriften oder Größen in diesen Karten; Verlauf sieht genauso aus wie die Karte |
| F3 | Rosé einführen nach docs/design.md: Farbe `rosa` (#D9A0B0) in Tailwind und globals.css; Antwortblock-Linie von `nebel` auf `rosa`; neues Logo aus design/logo/ übernehmen (public/logo-mark.svg, App-Icon, Favicon, Apple-Touch-Icon, Manifest-Icons in public/icons, Wortmarke und Illustration mit dem zweiten Blatt in `rosa`); sonst keine Farbänderungen | Logo, Icons und Favicon zeigen das rosé Blatt; Antwortlinie ist rosé; kein Text und kein Button nutzt `rosa`; Kontrast der übrigen Elemente unverändert |
| F4 | Illustration "Keimling" nach docs/design.md (Abschnitt Illustration): `src/components/rest-illustration.tsx` ersetzen; Sonne und Hügel entfernen; Erdlinie und vier kleine Punkte in `nebel`; Blätter wie im Logo | Auf "Für heute bist du fertig" und "Du hast alle Fragen beantwortet" erscheint nur der Kreis mit Blättern, Erdlinie und Punkten; kein weißer Kreis, keine Hügel |
| F5 | Neues App-Icon (Fassung Kreis) in die App übernehmen: design/logo/app-icon*.png, apple-touch-icon.png, favicon-32.png und favicon.ico nach public/ und in die Manifest-Icons (public/icons) kopieren; Seite im Browser-Tab, Home-Bildschirm und Manifest prüfen | Favicon, Apple-Touch-Icon und App-Icon zeigen den Kreis mit Salbei- und Rosé-Blatt auf Nebel; keine alten Icons mehr im Quelltext |
| F6 | Schriften wie PinkMind nach docs/design.md: Fraunces und Inter entfernen; `font-display` = Cambria, Caladea, Georgia, serif; `font-sans` = Calibri, Carlito, system-ui, sans-serif; Caladea und Carlito (400, 700) per next/font/google selbst ausliefern; nur Gewichte 400 und 700 (`font-medium`/`font-semibold` werden `font-bold`); Größen unverändert, nichts unter 12 px | Build und Lint laufen; keine Anfrage an Google im Browser; Heute, Verlauf, Gespräch festhalten, Einstellungen und Anleitung bei 360 px ohne abgeschnittene Texte |
| N1 | Erinnerungen per Web-Push nach docs/erinnerungen.md: PWA mit Service Worker, Opt-in in den Einstellungen und im Onboarding (mit iPhone-Hinweis), frei wählbare Uhrzeit, neue Migration (`push_subscriptions`, Felder in `profiles`), Versand über Supabase Cron und Edge Function, Datenschutz und Anleitung ergänzen | Erinnerung kommt auf Android und installierter iPhone-App einmal zur gewählten Uhrzeit, enthält keinen Frageninhalt, schaltet sich nach drei ignorierten aus |

| V1a ✓ | (gebaut am 19.12.2026, Migration `20261219000012_deepening.sql`) Vertiefen, Teil 1 nach docs/vertiefen.md: neue Migration mit den 35 Selbst- und 50 Partner-Vertiefungsfragen aus supabase/seed/vertiefung.md (Texte exakt übernehmen), Staffel-Tabelle mit Row Level Security, Logik in src/lib (Vertiefungsbedarf, Staffel zusammenstellen, Pool aufgebraucht); noch keine Oberfläche | Migration läuft, Logik getestet, Fragen stimmen mit der Seed-Datei überein, Doku aktualisiert |
| V1b ✓ | (gebaut am 19.12.2026, Migration `20261219000013_deepening_flow.sql`) Vertiefen, Teil 2: Abschlussseite nach Frage 30 mit drei gleichwertigen Wegen (wo es hakt, alle gleichmäßig, selbst wählen), Staffel-Ablauf mit 7 Fragen, Rückblick am Ende einer Staffel, optionale Selbsteinschätzung nach jeder zweiten Staffel; beide Modi; neue Migration, die die Vertiefungsfragen lesbar macht (siehe Entschieden, 2026-12-19) | Nach Frage 30 erscheint die Abschlussseite, jeder Weg liefert eine Staffel, Verlauf zeigt die Vertiefungsfragen |
| V1c ✓ | (gebaut am 19.12.2026, keine Migration) Vertiefen, Teil 3: regelbasierte Auswertung mit Mustern und Textbausteinen (docs/vertiefen.md) nach Frage 30 und nach jeder 4. Staffel, Anleitung und Datenschutzseite anpassen | Auswertung zeigt höchstens 3 Muster (mindestens eines, das gut läuft), Texte wie freigegeben, Anleitung und Datenschutz angepasst |
| V2 | (zurückgestellt bis nach den ersten Testern) KI-Auswertung nach docs/vertiefen.md (erst nach rechtlicher Klärung, docs/ki-auswertung-pruefung.md): eigene Einwilligung, Auswertung auf Knopfdruck nach Frage 30 und nach jeder 4. Staffel, feste Regeln als Rückfall | Auswertung nur nach Einwilligung, ohne Kennungen, löschbar; Leitplanken getestet; Rückfall funktioniert |
| K1 ✓ | (gebaut am 21.12.2026, Migration `20261221000014_catch_up.sql`) Offene Fragen nachholen und früher weitermachen nach docs/nachholen.md: Karte bei offener Frage von einem früheren Tag mit "Zur nächsten Frage", nachträgliches Abschließen zählt für den Tag der Anzeige (`answered_at` = `shown_at`), Link "Heute schon weitermachen" einmal pro Tag (neue Migration, nie eine bestehende ändern) | Offene Frage von gestern blockiert nichts mehr, Rhythmus stimmt, Link nur einmal pro Tag, Anleitung und docs/test.md angepasst |

Faustregel: Dauert ein Meilenstein länger als einen Tag, in zwei Teile teilen. Vor jedem
Meilenstein kurz sagen, was passiert; danach die Abnahmekriterien selbst prüfen.

## Entschieden

Entscheidungen mit Begründung, neueste zuerst. Das Datum steht vorn. Details zum Feedback stehen in docs/feedback.md.

- 2026-12-16: Erinnerungen per Web-Push von Anfang an (nicht E-Mail), Opt-in standardmäßig aus, Uhrzeit frei wählbar, Vorschlag im Onboarding mit iPhone-Schritt "Zum Home-Bildschirm hinzufügen". Höchstens eine Nachricht pro Fälligkeit, nie mit Frageninhalt, selbst abgeschaltet nach drei ignorierten. Grund: Aktive Nutzer*innen sollen sich ohne Druck erinnern können; Push ist kostenlos. Planer: Supabase Cron, weil der kostenlose Vercel-Tarif nur tägliche Cron-Jobs erlaubt (Meilenstein N1, docs/erinnerungen.md).
- 2026-12-12: Schriften wie PinkMind: Cambria und Calibri (12.12.2026). Cambria für Titel und die Frage des Tages, Calibri für alles andere; Caladea und Carlito als maßgleicher Web-Ersatz, selbst ausgeliefert (keine Anfrage an Google). Nur Gewichte 400 und 700; alle Cambria-Titel und die Frage des Tages sind fett (700), wie in docs/design.md. Ersetzt Fraunces und Inter (Meilenstein F6).
- 2026-12-12: Das App-Icon ist die Fassung Kreis (Cremekreis auf Nebel, Salbei- und Rosé-Blatt). Damit gibt es nur zwei Logo-Fassungen: Standard und Kreis (Meilenstein F5).
- 2026-12-12: Drei erlaubte Logo-Fassungen: Standard auf Creme, App-Icon auf Salbei, Kreis (Creme-Kreis auf Nebel). Keine Fassung auf Weiß, Tanne oder Rosé und keine einfarbige Fassung. Grund: ruhige, wiedererkennbare Marke, Rosé bleibt Akzent. Details in docs/design.md Abschnitt 1a.
- 2026-12-12: Rosé darf auf einem Bildschirm mehrfach vorkommen (Logo, Blatt in der Illustration, Antwortlinien). Grund: Der Akzent wirkt so stimmig; die frühere Regel "höchstens ein Rosé-Element" entfällt. Unverändert: nie als Text, nie als Hintergrund eines Buttons mit Text.
- 2026-12-12: Neue Ruheillustration "Keimling" (Blätter auf Erdlinie, kleine Punkte) statt Sonne und Hügel. Grund: Die Sonne wurde nicht als Sonne erkannt und wirkte wie ein Fleck (Meilenstein F4).
- 2026-12-12: Marke bekommt einen Rosé-Akzent (`rosa` #D9A0B0, aus PinkMind). Er ersetzt Nebel im Logo und in der Antwortlinie. Nur Fläche, Linie, Zeichen, nie Text. Kräftiges Pink (#E8527D) und Dunkelmodus entfallen. Schriften bleiben Fraunces und Inter wie bei PinkMind. Schreibweise der Marke: "Pink Relation" (Meilenstein F3).
- 2026-12-12: Antworten werden überall als Antwortblock Variante C gezeigt (Beschriftung klein und tanne, Antwort mit Linie am Rand). Grund: Rückmeldung, dass Überschrift und Antwort schwer zu unterscheiden waren und zu viele Schriften wirkten (Meilenstein F2).
- 2026-12-12: Textfelder wachsen mit (Limit bleibt 5.000 Zeichen, Zähler erst ab 90 %). Partnergespräch: Nein ist sofort wählbar, der Grund wird freiwillig erfragt, bei der nächsten Frage gibt es eine Erinnerung (Meilenstein F1). Offen: Wie die App beratender wirkt (Rückmeldung eines Nutzers), noch nicht entschieden.
- 2026-12-12: Untere Navigationsleiste in Tanne statt Weiß, inaktive Einträge in Creme, aktiver Eintrag als helle Pille in Salbei-leise. Grund: Weiß wirkte zu hell und wenig stimmig; Tanne setzt sich klar ab und hält hohen Kontrast (8:1). Ersetzt die Unterstreichung als Markierung des aktiven Eintrags.
- 2026-12-12: Untere Navigationsleiste wie in docs/design.md, mit Heute, Verlauf, Einstellungen, Anleitung; die Hilfe bleibt im Footer, "Abmelden" oben. Grund: Auf dem Handy in Daumennähe, gleich breite Tippflächen, und Doku und App stimmen wieder überein (vorher Navigation oben im Kopf).
- 2026-12-12: Die Navigation markiert den aktuellen Menüpunkt: Tanne, fett, Unterstreichung in Salbei (docs/design.md). Grund: Man soll sehen, wo man ist, und zwar nicht nur an der Farbe; Salbei als Schrift ist auf Creme zu schwach. Angemeldete sehen die Navigation auch auf /anleitung.
- 2026-12-12: "Für heute bist du fertig" steht mit einer Illustration im Vordergrund; die letzte Antwort erscheint darunter zurückhaltend als Text mit "Bearbeiten" statt als leeres Eingabefeld. Grund: Das leere Feld wirkte, als sei die Frage noch offen.
- 2026-12-12: Ergebnisfrage im Selbstmodus je Stufe mit Satzanfang als Platzhalter; dafür entfallen dort "Was ist mir klar geworden?" nach der Einschätzung und "Was nehme ich mir vor?" bei Stufe Handeln (docs/feedback.md). Grund: Wer wenig Übung in Selbstreflexion hat, ist mit "Was nimmst du für dich mit?" überfordert, und dieselbe Frage zweimal zu stellen verwirrt. Gespeicherte Einträge bleiben erhalten.
- 2026-12-12: Arbeitsregeln in CLAUDE.md festgehalten (Dokumentation im selben Schritt, Freigabe vor dem Ablegen von Konzepten, Gestaltung nach docs/design.md). Grund: Doku und App sollen sich nicht auseinanderentwickeln.
- 2026-12-12: Die Anleitung in der App (Meilenstein A) und die Datenschutzseite sagen dasselbe. Die Texte versprechen "privat", nicht "nur du", weil die Betreiberin und Supabase technisch Zugriff haben.
- 2026-12: Farbkonzept "Salbei und Creme". Grund: ruhig, gut lesbar, klar abgesetzt von PinkMind.
- 2026-12-21: Gedanken und Ergebnis werden beim Schreiben automatisch gespeichert. Beiseitelegen ohne Text zählt nicht als Überspringen. Grund: Wer die App vor "Weiter" schloss, verlor den Text; und eine Frage soll nicht ruhen, die niemand bewusst übersprungen hat (docs/nachholen.md).
- 2026-12-21: Offene Fragen lassen sich nachholen (Karte "Diese Frage hast du am ... begonnen", "Zur nächsten Frage"), nachträgliches Abschließen zählt für den Tag der Anzeige, "Heute schon weitermachen" einmal pro Tag. Grund: Ein Tester bekam am Tag nach einer nicht abgeschlossenen Frage keine neue (docs/nachholen.md).
- 2026-12-19: Nach den 30 Tagen geht die App weiter: Vertiefen (V1) mit drei gleichwertigen Wegen, Staffeln mit 7 Fragen in beiden Modi, 5 Vertiefungsfragen je Thema/Kategorie; dazu eine regelbasierte Auswertung ohne KI nach Frage 30 und nach jeder 4. Staffel. Die KI-Auswertung (V2) ist zurückgestellt bis nach den ersten Testern und rechtlicher Klärung, weil Prüfung und Kosten aufwändig sind. Grund: Die App soll nicht nach 30 Tagen enden, und die Auswertung zeigt Entwicklung und gibt Orientierung (docs/vertiefen.md).
- 2026-12-19: Auswertung (V1c) steht auf der Abschlussseite gleich nach dem Dank, nach jeder 4. Staffel über den drei Wegen, bis die nächste Staffel startet. Die Zahlen der Selbsteinschätzung sind auf der Abschlussseite zugeklappt. Grund: Die Seite bleibt ruhig, das Wichtigste steht oben.
- 2026-12-19: Im Selbstmodus ersetzen neuere Einschätzungen aus Vertiefungsfragen die älteren: Position 2 das Verständnis, Position 3 die Deutlichkeit, Position 5 die Zuversicht. Sicherheit bleibt, weil keine Vertiefungsfrage danach fragt. Grund: Sonst zeigten Auswertung und "Wo es noch hakt" immer den Stand der 30 Tage.
- 2026-12-19: Abschlussseite und Staffeln (V1b): Texte wie in docs/vertiefen.md. "Pause" entfällt, weil "Später entscheiden" dasselbe bewirkt (keine neue Frage, keine Erinnerung). Der Zusatz "weil es sich noch unklar anfühlt" im Vorschlag entfällt, weil er nicht zu jedem Grund passt. Übersprungene Fragen kommen auch zwischen und während der Staffeln von selbst wieder.
- 2026-12-19: Ergebnisfrage und Einschätzung nach Vertiefungsfragen (Selbstmodus) richten sich nach der Position im Pool, fünf Textpaare für alle Themen (docs/feedback.md). Grund: Vertiefungsfragen haben keine Stufe, der Aufbau der Pools ist aber überall gleich.
- 2026-12-19: Frage 1 jedes Vertiefungspools (Selbstmodus) zeigt den gespeicherten Vorsatz (`intention`), sonst die Antwort auf "Was ist mein nächster kleiner Schritt?" (`result`) desselben Themas. Grund: Das Feld für den Vorsatz ist am 12.12.2026 entfallen, der nächste Schritt ist inhaltlich dasselbe.
- 2026-12-19 (technisch, V1a): Die Vertiefungsfragen liegen in der Datenbank, sind über die API aber erst ab V1b lesbar (Policy auf `questions`: nur phase basis). Grund: Die veröffentlichte App lädt alle Fragen eines Modus und würde die neuen sonst sofort in die 30 Tage mischen. Reihenfolge beim Veröffentlichen: erst die Migration, dann der Push, weil der neue Code die Spalte `phase` braucht. Mit V1b (Migration 13) wieder für alle lesbar.
- 2026-12-19 (technisch, V1a): Die geplanten Fragen einer Staffel werden beim Start gespeichert (`question_ids`), damit sich die Staffel unterwegs nicht ändert. Erinnerungen kommen nach den 30 Tagen nur, solange eine Staffel läuft und noch Fragen hat.
- 2026-12-19: Vercel-Funktionen laufen in Dublin (`dub1`, vercel.json), neben der Supabase-Datenbank (eu-west-1, Irland). Grund: Vorher liefen sie in der Vercel-Standardregion in den USA; jede Seite brauchte mehrere Wege über den Atlantik, der Wechsel in der unteren Leiste dauerte spürbar. Dazu ein ruhiger Ladezustand (docs/design.md), damit Kopf und Leiste beim Wechsel sofort stehen.

## Offen vor der öffentlichen Nutzung
- Namen "Pink Relation" im Markenregister prüfen (DPMA, EUIPO), bevor die App öffentlich genutzt wird.
- Impressum und Datenschutzerklärung vervollständigen und prüfen lassen, Nummern auf der Hilfeseite prüfen.
- Mailversand mit eigener Domain statt Gmail (siehe docs/supabase-mail.md).
- Nutzungsbedingungen der deutschen SCS-Fassung klären (siehe docs/scs-sf-de.md).
- Nur falls V2 (KI-Auswertung) kommt: rechtliche Klärung und Anbieterwahl nach docs/ki-auswertung-pruefung.md.

## Ordnerstruktur (Ziel)
```
src/app/(auth)/login, onboarding, heute, verlauf, hilfe, einstellungen, impressum, datenschutz
src/components, src/lib (Supabase-Client, Fragenauswahl, Feedback-Logik)
supabase/migrations, supabase/seed
```
