# Test (Meilenstein 10)

## Automatisch geprüft
| Prüfung | Wie | Ergebnis |
|---|---|---|
| Kein Datenzugriff über Kontengrenzen | `npm run test:db`: alle Migrationen in Postgres (PGlite), zwei Konten A und B | bestanden |
| `questions` lesbar, nicht änderbar; Nutzertabellen ohne Login gesperrt | Live gegen Supabase mit öffentlichem Schlüssel | bestanden |
| Fragenauswahl, Rhythmus, Wiederkehr, sanfte Nachfrage, Feedback-Prüfung | `npm test` (14 Tests) | bestanden |
| Konto löschen entfernt alle eigenen Zeilen, fremde bleiben | `npm run test:db` | bestanden |
| Mobilansicht ohne Layoutfehler | Headless-Browser, 320 px und 390 px, alle Bildschirme | kein Überlauf |
| Kein service_role-Schlüssel, keine Secrets im Repo | Code-Durchsicht | bestanden |
| Hilfeseite von jeder Seite erreichbar | Fußzeile im Root-Layout, auch auf 404 | bestanden |

## Manuell mit zwei Testkonten (im Browser)
Konto A auf dem Laptop, Konto B auf dem Handy. Zwei verschiedene E-Mail-Adressen.

1. Startseite öffnen, „Anmelden oder Konto anlegen“, E-Mail eingeben, Link öffnen.
   Einmal Link auf dem anderen Gerät öffnen (nach Anpassung der E-Mail-Vorlage).
2. Onboarding: Einwilligung, A = „mir selbst“, B = „meinem Partner“, Rhythmus täglich.
3. Abmelden, wieder anmelden: Onboarding erscheint nicht erneut.
4. Heute: Hilfe-Button zeigt Tipp. Gedanken schreiben, Weiter, Ergebnis, Abschließen.
5. Feedback zur Frage ausfüllen; A zusätzlich Feedback zum Selbstgespräch.
6. Seite neu laden: „Für heute bist du fertig“, Ergebnis lässt sich nachtragen.
7. B: „Frage mit deinem Partner teilen“, Link in privatem Fenster öffnen: nur die Frage.
8. B: „Gespräch festhalten“ mit „Ja“ ausfüllen.
9. Überspringen (am nächsten Tag, wenn eine neue Frage da ist): „Frage überspringen“,
   Grund „zu schwer“. Eine andere Frage erscheint sofort, davor die ruhige Nachfrage
   mit Hinweis auf die Hilfeseite. Die übersprungene Frage kommt nach 7 Tagen wieder.
10. Verlauf: Fragen mit Notizen. A sieht nichts von B und umgekehrt.
11. Einstellungen: Rhythmus ändern. Zum Schluss mit einem Konto „Konto und alle Daten
    löschen“: Startseite mit Bestätigung; im Supabase Table Editor keine Zeilen mehr.

## Fehlerliste und offene Punkte
| Nr. | Punkt | Status |
|---|---|---|
| 1 | Supabase sendet mit dem eingebauten Mailversand nur wenige E-Mails pro Stunde. Für den Test mit Freunden eigenes SMTP einrichten (Authentication → Emails → SMTP). | offen (Lisa) |
| 2 | Magic Link auf anderem Gerät öffnen klappt erst nach Anpassung der E-Mail-Vorlage (siehe README). | offen (Lisa) |
| 3 | Migrationen 4 und 5 müssen in Supabase laufen, sonst hängt das Onboarding (fehlende Spalte `consented_at`) und Löschen schlägt fehl. | offen (Lisa) |
| 4 | Impressum und Datenschutz enthalten Platzhalter; rechtlich prüfen lassen, AV-Verträge mit Supabase und Vercel. | offen (Lisa) |
| 5 | Nummern auf der Hilfeseite vor dem Start einmal prüfen. | offen (Lisa) |
| 6 | Partnerfragen und Feedbacktexte sprechen vom Partner als „er/ihn“ (aus dem Fragenset). Für gleichgeschlechtliche Paare ggf. neutral formulieren. | Entscheidung offen |
| 7 | Silbentrennung in Überschriften und linksbündiger Text in zweizeiligen Buttons | behoben |
| 8 | Verlauf zeigte Notizen nicht, falls Supabase sie als Liste liefert | behoben |
| 9 | Abmelden nach Kontolöschung fragte den Server nach dem gelöschten Konto | behoben |
