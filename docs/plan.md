# Bauplan in Meilensteinen

Claude Code baut einen Meilenstein nach dem anderen. Nach jedem Meilenstein prüft
Lisa die Abnahme im Browser, bevor der nächste beginnt. Jeder Meilenstein endet mit
einem Commit und einem Push, den Vercel automatisch veröffentlicht.

## Umfang des MVP
Enthalten:
- Anmeldung per Magic Link (kein Passwort)
- Modus-Auswahl: Beziehung zu mir selbst oder zu meinem Partner
- Eine Frage pro Tag aus 30 Fragen pro Modus (60 gesamt), Kategorien in zufälliger
  Reihenfolge, letzte Frage ist ein Rückblick
- Hilfe-Button mit festem Tipp zu jeder Frage
- Freitext für Selbstklärung und optionales Ergebnisfeld, standardmäßig privat
- Partnermodus: Frage teilen (nur die Frage, ohne App-Zugang für den Partner)
- Feedback nach der Frage, nach dem Gespräch (Partnermodus), nach dem Selbstgespräch (Selbstmodus)
- Fragen überspringen mit Grund, übersprungene Fragen kommen später wieder
- Rhythmus: täglich, alle 2 Tage, 3-mal pro Woche, wöchentlich
- Hilfeseite bei ernsten Themen
- Impressum, Datenschutzerklärung, Datenlöschung auf Wunsch

Bewusst nicht enthalten: KI-Berater, Bezahlfunktion, Premium, mehrere Beziehungen,
Push-Benachrichtigungen, native App, weitere Modi.

## Datenmodell (alle mit Row Level Security, jede Nutzerin sieht nur ihre Zeilen)
| Tabelle | Zweck | Felder |
|---|---|---|
| profiles | Einstellungen | user_id, rhythm, created_at |
| relationships | gewählter Modus | id, user_id, mode (self/partner) |
| questions | feste Fragen und Tipps | id, mode, category, text, tip, position |
| user_questions | gezeigte Fragen | id, user_id, question_id, status (offen/beantwortet/übersprungen), skip_reason, shown_at |
| reflections | Selbstklärung und Ergebnis | id, user_question_id, note, result, result_shared |
| feedback | alle Feedbackarten | id, user_question_id, type (frage/gespraech/selbst), answers (JSON), created_at |

`questions` ist für alle lesbar, aber nur per Migration änderbar. Alle anderen
Tabellen sind nur für die eigene user_id les- und schreibbar.

Fragenauswahl: Pro Modus werden die Kategorien zufällig gemischt, übersprungene Fragen
kommen nach einigen Tagen wieder, die Rückblick-Frage steht am Ende der 30. Der Rhythmus
bestimmt, wann die nächste Frage erscheint.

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

Faustregel: Dauert ein Meilenstein länger als einen Tag, in zwei Teile teilen. Vor jedem
Meilenstein kurz sagen, was passiert; danach die Abnahmekriterien selbst prüfen.

## Offen vor der öffentlichen Nutzung
- Namen "Pink Relation" im Markenregister prüfen (DPMA, EUIPO), bevor die App öffentlich genutzt wird.
- Impressum und Datenschutzerklärung vervollständigen und prüfen lassen, Nummern auf der Hilfeseite prüfen.
- Mailversand mit eigener Domain statt Gmail (siehe docs/supabase-mail.md).

## Ordnerstruktur (Ziel)
```
src/app/(auth)/login, onboarding, heute, verlauf, hilfe, einstellungen, impressum, datenschutz
src/components, src/lib (Supabase-Client, Fragenauswahl, Feedback-Logik)
supabase/migrations, supabase/seed
```
