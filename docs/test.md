# Test (Meilenstein 10, Stand nach Meilenstein A)

## Automatisch geprüft
| Prüfung | Wie | Ergebnis |
|---|---|---|
| Kein Datenzugriff über Kontengrenzen, auch für `theme_orders` und `assessments` | `npm run test:db`: alle Migrationen in Postgres (PGlite), zwei Konten A und B | bestanden (12.12.2026) |
| `questions` lesbar, nicht änderbar; Nutzertabellen ohne Login gesperrt | `npm run test:db` und live gegen Supabase mit öffentlichem Schlüssel | bestanden |
| Konto löschen entfernt alle eigenen Zeilen (inkl. Themen-Reihenfolge und Selbsteinschätzungen), fremde bleiben | `npm run test:db` | bestanden (12.12.2026) |
| Fragenauswahl, Spirale, Rhythmus, Wiederkehr, sanfte Nachfrage, Feedback-Prüfung, Einschätzung je Stufe, Selbsteinschätzung | `npm test` (27 Tests) | bestanden (12.12.2026) |
| Mobilansicht ohne Layoutfehler | Headless-Browser, 320 px und 390 px, alle Bildschirme (Meilenstein 10); `/anleitung`, `/login`, `/datenschutz` zusätzlich bei 360 px (Meilenstein A) | kein Überlauf |
| Kein service_role-Schlüssel, keine Secrets im Repo | Code-Durchsicht | bestanden |
| Hilfeseite und Anleitung von jeder Seite erreichbar | Fußzeile im Root-Layout, auch auf 404 | bestanden |

## Manuell mit zwei Testkonten (im Browser)
Konto A auf dem Laptop (Selbstmodus), Konto B auf dem Handy (Partnermodus). Zwei verschiedene E-Mail-Adressen,
beide neu. Dauer: etwa 30 bis 40 Minuten.

**Tipp zum schnellen Durchspielen:** Überspringen verbraucht keinen Rhythmus-Takt. Nach dem Überspringen kommt
sofort die nächste Frage. So lassen sich Runden-Check und Halbzeit an einem Tag erreichen. Nach zwei übersprungenen
Fragen in Folge erscheint jedes Mal die ruhige Nachfrage, dort „Ich möchte weitermachen“ tippen.

### Ohne Anmeldung
1. Startseite und `/login` öffnen. Unter dem Formular steht „Neugierig, wie es funktioniert? So funktioniert's“.
2. `/anleitung` öffnen: lesbar ohne Login, „Dein Tag mit der App“ offen, die anderen Abschnitte zu und per
   Tippen und Tastatur aufklappbar. Unten „Anmelden“ und „Zur Hilfe in schweren Momenten“.
3. Fußzeile auf jeder Seite: Hilfe in schweren Momenten, Anleitung, Impressum, Datenschutz.

3a. Logo (F3, F5): Startseite, Login und Kopf der App zeigen das Zeichen mit rosé zweitem Blatt. Browser-Tab (Favicon)
    und Icon auf dem Home-Bildschirm (iPhone und Android, ggf. alte Verknüpfung löschen und neu anlegen) zeigen die
    Fassung Kreis: Creme-Kreis auf Nebel mit Salbei- und Rosé-Blatt, keine Salbei-Fläche mehr.
    Die Linie am Antwortblock ist rosé; kein Text und kein Button ist rosé.

### Anmeldung und Onboarding (A und B)
4. „Anmelden oder Konto anlegen“, E-Mail eingeben, Link öffnen. Einmal den Link auf dem anderen Gerät öffnen.
5. Onboarding: Einwilligung, „Weiter“, Modus (A = mir selbst, B = Partner*in), Rhythmus täglich, „Los geht’s“.
6. Abmelden, wieder anmelden: Das Onboarding erscheint nicht erneut.

### Konto A: Selbstmodus
7. Vor der ersten Frage: „Magst du festhalten, wo du gerade stehst?“ → „Ja, ich mache mit“, dann 19 Aussagen.
   Hinweis „Selbsteinschätzung, keine Diagnose.“ ist sichtbar.
8. Heute: Karte „Neu hier?“ über der Frage. × blendet sie aus; nach Neuladen ist sie wieder da.
9. Unter Tipp und Impulse steht „Tipp gibt einen Anstoß, Impulse stellen weitere Fragen. Beides ist freiwillig.“
   Nach dem ersten Antippen verschwindet die Zeile. Beide Pillen klappen an Ort und Stelle auf.
10. Gedanken schreiben, „Weiter“. Ergebnis (freiwillig) mit Frage passend zur Stufe, Frage 1: „Was wünsche ich mir
    für die nächsten Wochen?“, im leeren Feld grau „Ich wünsche mir, dass …“. „Abschließen“.
11. Einschätzung: Zeile „Eine Zahl reicht. Es gibt keine richtige Antwort.“, darüber die Frage passend zur Stufe
    (Frage 1: „Wie deutlich spüre ich das gerade?“). Kein weiteres Textfeld. „Weiter“ geht auch ohne Zahl.
12. Neu laden: Illustration „Keimling“ (Blätter auf Erdlinie, je zwei Punkte, keine Sonne, keine Hügel) und „Für heute bist du fertig.“ stehen oben. Darunter die weiße Karte „Deine letzte Frage“
    mit deinen Gedanken und deinem Ergebnis als Antwortblöcke: kleine Beschriftung in Tanne, Antwort mit Linie am Rand
    (kein leeres Eingabefeld). Nur die Frage in Cambria, sonst Calibri in zwei Schriftgrößen. „Bearbeiten“ öffnet beide Felder,
    „Speichern“ zeigt „✓ Gespeichert.“. Die Karte „Neu hier?“ erscheint nicht mehr.
13. `/anleitung` angemeldet: „Beziehung zu mir selbst“ steht oben und ist offen, unten „Zu meiner Frage“.
14. Am nächsten Tag (oder per Überspringen, siehe Tipp) die sieben Fragen der Runde 1 durchgehen. Danach erscheint
    der Runden-Check: oberste Zeile „Kurzer Blick zurück, höchstens eine Minute. Andere Nutzer*innen sehen es nicht.“
    Speichern oder „Jetzt nicht“; er kommt pro Runde nur einmal.
15. Überspringen mit Grund „Das Thema ist mir gerade zu schwer.“: Hinweis auf die Hilfeseite im Überspringen-Bildschirm,
    vor der nächsten Frage die ruhige Nachfrage „Wie geht es dir gerade?“. Die Frage kommt nach 7 Tagen wieder,
    insgesamt höchstens zweimal.
16. Nach 15 beantworteten oder übersprungenen Fragen: erst Runden-Check 2, dann Selbsteinschätzung „Halbzeit“.
17. Bei einer Frage der Stufe Handeln (Runde 4): Ergebnisfrage „Was ist mein nächster kleiner Schritt?“, kein
    zusätzliches Feld nach der Einschätzung.
18. Verlauf: Fragen mit Notizen, aufgeklappt genauso wie die Karte „Deine letzte Frage“ (Antwortblöcke; im Partnermodus
    auch die Antworten zum Gespräch), Selbsteinschätzung mit Veränderung gegenüber dem Start (ohne Bewertung),
    Einschätzungen pro Thema.
19. Einstellungen → Selbsteinschätzung → „Einwilligung widerrufen“: Die Selbsteinschätzungen verschwinden aus dem Verlauf.

### Konto B: Partnermodus
20. Heute: Karte „Neu hier?“. Unter dem Tipp steht „Der Tipp gibt dir einen Anstoß. Er ist freiwillig.“ (keine Impulse).
21. Ergebnisfrage „Was ist dir klar geworden, und was möchtest du ansprechen?“ (ohne Satzanfang). Einschätzung nach
    der Frage: „Wie bereit fühle ich mich, darüber zu sprechen?“, nach Wahl einer Zahl „Was ist mir klar geworden?“.
22. „Frage mit deiner*m Partner*in teilen“, Link in einem privaten Fenster öffnen: nur die Frage, kein Tipp, keine Notizen.
23. Nach dem Abschließen auf Heute: „Habt ihr schon darüber gesprochen?“ mit drei sofort sichtbaren Antworten.
    „Ja, wir haben gesprochen“ öffnet die Fragen zum Gespräch. „Noch nicht“ und „Nein, wir sprechen nicht darüber“
    öffnen die freiwilligen Gründe; bei „Das Thema ist mir gerade zu schwer.“ erscheint der Hinweis auf die Hilfeseite.
    „Noch nicht“ speichern: „✓ Gespeichert.“
23a. Am nächsten Tag (neue Frage): über der Frage die Erinnerung „Zur letzten Frage: Habt ihr inzwischen gesprochen?“
    mit der letzten Frage und denselben drei Antworten. × schließt sie, die neue Frage ist jederzeit bedienbar.
    Neu laden am selben Tag: Sie erscheint wieder, zählt aber nicht doppelt. An höchstens zwei Tagen pro Frage;
    nach „Ja“ oder „Nein“ nie wieder; nach „Noch nicht“ am selben Tag nicht noch einmal.
23b. Textfelder: Notiz und Ergebnis wachsen beim Tippen bis etwa zum halben Bildschirm und scrollen dann innen.
    Kurz vor dem Limit erscheint „noch … Zeichen“ (Notiz 5.000, Satz nach der Zahl 300).
24. `/anleitung`: „Beziehung zu meiner*m Partner*in“ steht oben und ist offen.

### Beide Konten
25. Verlauf: A sieht nichts von B und umgekehrt.
26. Einstellungen: Rhythmus ändern, neu laden, bleibt erhalten.
27. Untere Navigationsleiste mit vier gleich breiten Einträgen (Heute, Verlauf, Einstellungen, Anleitung), fest am
    unteren Rand, in Tanne mit heller Schrift, verdeckt beim Scrollen bis ganz nach unten weder Inhalt noch Footer.
    Der aktuelle Eintrag steht in einer hellen Pille, auch auf „Anleitung“ (dort mit Leiste, wenn angemeldet). Auf dem iPhone liegt die Leiste über
    dem Home-Balken. „Abmelden“ steht oben.
28. Zum Schluss mit einem Konto „Konto und alle Daten löschen“ → „Ja, endgültig löschen“: Startseite mit Bestätigung;
    im Supabase Table Editor keine Zeilen mehr für dieses Konto.

## Fehlerliste und offene Punkte
| Nr. | Punkt | Status |
|---|---|---|
| 1 | Supabase sendet mit dem eingebauten Mailversand nur wenige E-Mails pro Stunde. Für den Test mit Freunden eigenes SMTP einrichten: Gmail mit App-Passwort, siehe `docs/supabase-mail.md`. | erledigt (12.12.2026) |
| 2 | Magic Link auf anderem Gerät öffnen klappt erst nach Anpassung der E-Mail-Vorlage (siehe README). | erledigt, Link funktioniert geräteübergreifend (12.12.2026) |
| 3 | Alle Migrationen bis einschließlich `20261210000010_rating.sql` müssen in Supabase angewendet sein, sonst fehlen Spalten (Onboarding, Spirale, Einschätzung, Selbsteinschätzung). | erledigt, per SQL-Abfrage geprüft (12.12.2026) |
| 4 | Impressum und Datenschutz enthalten Platzhalter; rechtlich prüfen lassen, AV-Verträge mit Supabase und Vercel. | offen (Lisa) |
| 5 | Nummern auf der Hilfeseite vor dem Start einmal prüfen. | offen (Lisa) |
| 6 | Partnerfragen und Texte sprachen vom Partner als „er/ihn“. Jetzt durchgehend „Partner*in“ ohne Pronomen (Migration 20261210000006). | behoben |
| 7 | Silbentrennung in Überschriften und linksbündiger Text in zweizeiligen Buttons | behoben |
| 8 | Verlauf zeigte Notizen nicht, falls Supabase sie als Liste liefert | behoben |
| 9 | Abmelden nach Kontolöschung fragte den Server nach dem gelöschten Konto | behoben |
| 10 | Supabase-Region „EU (Irland)“ steht in der Datenschutzerklärung; im Supabase-Dashboard bestätigen. | erledigt, Region bestätigt (12.12.2026) |
| 11 | Texte sagten „Nur du siehst …“, obwohl Betreiberin und Supabase technisch Zugriff haben. Jetzt überall „Andere Nutzer*innen sehen … nicht“. | behoben |
| 12 | Gespräch festhalten (Partnermodus) geht nur für die letzte Frage, solange keine neue fällig ist. Ältere Gespräche lassen sich nicht nachtragen. | bekannt, im MVP so gelassen |
| 13 | Die Antwort „Welches Thema möchtest du als Nächstes vertiefen?“ im Runden-Check wird gespeichert, ändert aber die Reihenfolge nicht. | bekannt, im MVP so gelassen |
