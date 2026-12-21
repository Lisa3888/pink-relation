# Test (Meilenstein 10, Stand nach Meilenstein K2)

## Automatisch geprüft
| Prüfung | Wie | Ergebnis |
|---|---|---|
| Kein Datenzugriff über Kontengrenzen, auch für `theme_orders` und `assessments` | `npm run test:db`: alle Migrationen in Postgres (PGlite), zwei Konten A und B | bestanden (12.12.2026) |
| `questions` lesbar, nicht änderbar; Nutzertabellen ohne Login gesperrt | `npm run test:db` und live gegen Supabase mit öffentlichem Schlüssel | bestanden |
| Konto löschen entfernt alle eigenen Zeilen (inkl. Themen-Reihenfolge und Selbsteinschätzungen), fremde bleiben | `npm run test:db` | bestanden (12.12.2026) |
| Fragenauswahl, Spirale, Rhythmus, Wiederkehr, sanfte Nachfrage, Feedback-Prüfung, Einschätzung je Stufe, Selbsteinschätzung | `npm test` (27 Tests) | bestanden (12.12.2026) |
| Mobilansicht ohne Layoutfehler | Headless-Browser, 320 px und 390 px, alle Bildschirme (Meilenstein 10); `/anleitung`, `/login`, `/datenschutz` zusätzlich bei 360 px (Meilenstein A) | kein Überlauf |
| Erinnerungen (N1): Konto A sieht, ändert und löscht keine Subscription von B; ohne Login kein Zugriff; Versand nur mit Geheimnis; fällig nur im 15-Minuten-Fenster, mit wartender Frage, höchstens einmal pro Fälligkeit; nach drei ignorierten aus und Geräte gelöscht; Kontolöschung entfernt `push_subscriptions` | `npm run test:db` | bestanden (16.12.2026) |
| `web-push` läuft unter Deno (Laufzeit der Edge Function): Verschlüsselung, VAPID, Status 410 wird erkannt | Probelauf mit Deno 2.9 | bestanden (16.12.2026) |
| Einstellungen-Karte „Erinnerung“ und Onboarding-Schritt 4 bei 360 px | Headless-Browser | kein Überlauf (16.12.2026) |
| Skala bleibt stehen, bis man „Weiter“ tippt: zwischen „Abschließen“ und „Weiter“ lädt nichts die Seite neu, „Weiter“ aktualisiert `/heute` und `/verlauf` (mit und ohne Zahl) | Fehler in Next 16.5.1 im Headless-Browser nachgestellt (mit `revalidatePath` nach 0,5 s weg, ohne bleibt sie); Wächter-Test `tests/rating-flow.test.ts` | bestanden (17.12.2026) |
| Vertiefen (V1a), Datenbank: 35 + 50 Fragen stimmen Wort für Wort mit `supabase/seed/vertiefung.md` überein; `deepening_rounds` nur eigene Zeilen, Frage nicht an fremde Staffel hängbar, Kontolöschung entfernt sie; Erinnerung nach den 30 Tagen nur bei laufender Staffel | `npm run test:db` | bestanden (19.12.2026) |
| Vertiefen (V1a), Logik: Bedarf an den Schwellen (beide Modi), Vorschlag, Staffel je Weg, aufgebrauchte Pools, "alle Pools durch", Vorsatz (auch gekürzt) und Ersatzfrage, Texte je Position, Rhythmus unverändert | `npm test` (`tests/deepening.test.ts`, `tests/rating.test.ts`) | bestanden (19.12.2026) |
| Vertiefen (V1b), ganzer Ablauf mit dem Server-Code der App und aktivem Row Level Security: 30 Tage, Abschlussseite, jede Staffel, Überspringen und Wiederkehr, Rückblick, Selbsteinschätzung, alles aufgebraucht; beide Modi | `npm run test:db` (`deepening-flow.test.mjs`) | bestanden (19.12.2026) |
| Vertiefen (V1b), neue Bildschirme bei 360 px: kein Überlauf, Tippflächen mindestens 44 px, keine Konsolenfehler | Headless-Browser mit Beispieldaten | bestanden (19.12.2026) |
| Auswertung (V1c): jedes Muster an seiner Schwelle, höchstens drei, eines das gut läuft, schwieriges Gespräch hat Vorrang, neuere Einschätzungen ersetzen ältere; Zeitpunkt nach Frage 30 und nach der 4. Staffel | `npm test` (`tests/evaluation.test.ts`), `npm run test:db` | bestanden (19.12.2026) |
| Auswertung (V1c) bei 360 px: kein Überlauf, Tippflächen mindestens 44 px | Headless-Browser mit Beispieldaten | bestanden (19.12.2026) |
| Nachholen (K1): Frage vom Vortag mit und ohne Text beiseitelegen, spätes Abschließen zählt für den Tag der Anzeige, Wiederkehr nach 3 Tagen, "Heute schon weitermachen" einmal pro Tag | `npm run test:db`, `npm test` | bestanden (21.12.2026) |
| Automatisches Speichern und Karte bei 360 px | Headless-Browser mit nachgestelltem Speichern | bestanden (21.12.2026) |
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
5. Onboarding: Einwilligung, „Weiter“, Modus (A = mir selbst, B = Partner*in), Rhythmus täglich, „Weiter“,
   „Möchtest du eine Erinnerung?“ → „Jetzt nicht“ (Erinnerungen werden unten unter N1 getestet).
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
11a. **Skala bleibt stehen, bis man „Weiter“ tippt:** nach „Abschließen“ mindestens 10 Sekunden warten, die Skala
    verschwindet nicht von selbst; eine Zahl wählen, dann „Weiter“ → „Für heute bist du fertig.“, im Verlauf ist die
    Frage beantwortet. Gegenprobe: auf der Skala die App schließen und neu öffnen → „Für heute bist du fertig.“ mit der
    Antwort in „Deine letzte Frage“, die Skala kommt nicht zurück. In beiden Modi und bei der ersten und zweiten Frage
    prüfen; im Partnermodus auch, wenn über der Frage die Erinnerung zum letzten Gespräch steht (dort „Speichern“ während
    der Skala: Die Karte zeigt „✓ Gespeichert.“, die Skala bleibt).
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
27a. **Leiste antippen (Handy, installierte App):** Beim Drücken wird die Pille kurz kleiner, beim Loslassen springt sie sofort auf
    den neuen Eintrag, Kopf und Leiste bleiben stehen, der Inhalt folgt ohne lange Pause. Wischen über die Leiste oder Finger
    wegziehen lässt die Pille, wo sie war. Langes Drücken öffnet auf dem iPhone keine Link-Vorschau.
28. Zum Schluss mit einem Konto „Konto und alle Daten löschen“ → „Ja, endgültig löschen“: Startseite mit Bestätigung;
    im Supabase Table Editor keine Zeilen mehr für dieses Konto.

### Erinnerungen (Meilenstein N1)
Voraussetzung: Migration `20261216000011_reminders.sql` angewendet, Edge Function `send-reminders` veröffentlicht,
Cron eingerichtet (supabase/README.md), `NEXT_PUBLIC_VAPID_PUBLIC_KEY` in Vercel. Die Erinnerung kommt nur, wenn
für heute eine Frage wartet (nicht beantwortet). Uhrzeit für den Test auf die nächste Viertelstunde stellen.

29. **Android, Chrome:** Neues Konto, Onboarding bis Schritt 4, „Ja, erinnere mich“, Uhrzeit wählen, „Weiter“. Erst jetzt
    fragt Chrome nach Mitteilungen → „Zulassen“. Danach „Heute“ nicht öffnen, App schließen. Zur gewählten Zeit (bis zu
    15 Minuten später) kommt genau eine Nachricht „Pink Relation – Deine Frage für heute wartet. Fünf Minuten genügen.“,
    ohne Frageninhalt. Antippen öffnet `/heute`. Eine Viertelstunde später kommt keine zweite.
30. **Android, gesperrt:** In Chrome Mitteilungen für die Seite blockieren, Einstellungen öffnen, Schalter antippen:
    roter Hinweis „Mitteilungen sind in deinem Browser gesperrt …“.
31. **iPhone, Safari ohne Installation:** Einstellungen zeigen statt des Schalters den Hinweis mit drei Schritten. Im
    Onboarding führt „Ja, erinnere mich“ → Uhrzeit → „Weiter“ zum Schritt „App zum Home-Bildschirm hinzufügen“,
    „Weiter“ beendet das Onboarding ohne Abfrage.
32. **iPhone, installiert** (iOS 16.4 oder neuer): Über Safari „Zum Home-Bildschirm“, App vom Home-Bildschirm öffnen
    (ggf. dort neu anmelden), Einstellungen → Schalter → „Erlauben“. Die Nachricht kommt zur gewählten Zeit, Antippen
    öffnet `/heute`.
32a. **Erinnerung einschalten auf dem iPhone zeigt bei einem Fehler den passenden Code:** Klappt das Einschalten nicht,
    steht unter der Karte ein Satz mit Code: E1 „Die Erinnerung ist noch nicht eingerichtet.“ (öffentlicher Schlüssel fehlt
    im Build, `NEXT_PUBLIC_VAPID_PUBLIC_KEY` in Vercel prüfen und neu veröffentlichen), E2 „Dein Gerät konnte nicht angemeldet
    werden.“ (Browser lehnt die Anmeldung ab, z. B. falscher Schlüssel), E3 „Das Speichern hat nicht geklappt.“ (Datenbank).
    Abgelehnte Mitteilungen zeigen weiter den roten Hinweis „gesperrt“. Die Meldung nennt nie Schlüssel oder Inhalte.
33. **Ausschalten:** Schalter auf „Aus“; im Supabase Table Editor ist die Zeile in `push_subscriptions` weg, es kommt
    keine Nachricht mehr.
34. **Drei ignorierte:** Im SQL Editor für das Testkonto `missed_reminders = 3` und `last_reminder_at = now() - interval '25 hours'`
    setzen, nächste Viertelstunde abwarten: `reminder_enabled` ist false, Einstellungen zeigen „Die Erinnerung ist aus.
    Du kannst sie jederzeit wieder einschalten.“
35. **Zwei Konten:** Konto A sieht in den Einstellungen nur das eigene Gerät; mit Konto B auf demselben Browser
    eingeschaltet, gehört das Gerät danach B (A bekommt dort keine Nachricht mehr).

### Vertiefen, Teil 1 (Meilenstein V1a, ohne Oberfläche)
36. Migration `20261219000012_deepening.sql` im SQL Editor ausführen, **vor** dem Veröffentlichen des Codes. Danach zählen:
    `select mode, phase, count(*) from questions group by 1, 2 order by 1, 2;` → je Modus 30 basis, dazu 35 (self) und 50 (partner) vertiefung.
37. In der App ändert sich nichts: „Heute“ zeigt dieselbe Frage wie vorher, „Verlauf“ ist unverändert, in beiden Modi. Nach dem
    Veröffentlichen noch einmal prüfen. Wer alle 30 Fragen beantwortet hat, sieht weiter „Du hast alle Fragen beantwortet.“

### Vertiefen, Teil 2 (Meilenstein V1b)
Erst Migration `20261219000013_deepening_flow.sql` ausführen, dann veröffentlichen. Zum schnellen Testen mit einem Testkonto alle Fragen
überspringen (verbraucht keinen Takt).

38. Nach der 30. Frage: „Du bist durch alle 30 Fragen gegangen.“, darunter die drei Karten, keine ist vorausgewählt. „Später entscheiden“ und neu laden:
    Die Auswahl ist wieder da.
39. „Wo es noch hakt“ → „Weiter“: zwei bis drei Themen mit Grund. „Themen ändern“ übernimmt sie in die Auswahl.
40. „Selbst wählen“ mit nur einem Thema: Hinweis „Für eine Staffel fehlen noch Fragen …“, „Staffel starten“ geht erst mit einem zweiten.
41. Staffel starten: Wurde heute schon geantwortet, kommt die erste Frage am nächsten Tag, sonst sofort. Im Selbstmodus zeigt Frage 1 eines Themas den eigenen Vorsatz.
42. Nach 7 Fragen: „Deine Staffel ist geschafft.“ Text eingeben, „Weiter“ → wieder die drei Karten; der Text steht im Verlauf unter „Deine Staffeln“.
43. Nach Staffel 2 (Selbstmodus, mit Einwilligung): Angebot zur Selbsteinschätzung. „Jetzt nicht“ → es kommt nicht wieder.
44. Partnermodus: dieselben Schritte ohne Vorsätze und Zahlen; unter der Auswahl lässt sich das letzte Gespräch festhalten.

### Auswertung (Meilenstein V1c, keine Migration)
45. Abschlussseite: unter dem Dank steht „Dein Blick zurück“ mit höchstens drei Karten, jedes Thema einmal. Passt die Beobachtung zu dem, was du
    angetippt hast? „Deine Zahlen ansehen“ klappt auf (Selbstmodus, mit Selbsteinschätzung).
46. Partnermodus, nach einem Gespräch mit „Es sind Vorwürfe gefallen.“: Die Kategorie erscheint als schwierig, nie zugleich als gut.
47. Nach Staffel 1 bis 3 erscheint keine Auswertung, nach Staffel 4 steht sie über den drei Wegen und verschwindet mit dem Start der nächsten Staffel.
48. Anleitung zeigt den Abschnitt „Nach den 30 Fragen“, die Datenschutzseite den Abschnitt „Auswertung“.

### Nachholen und früher weitermachen (Meilenstein K1)
Erst Migration `20261221000014_catch_up.sql` ausführen, dann veröffentlichen.

49. Gedanken eintippen, nicht „Weiter“ tippen, etwa zwei Sekunden warten: „✓ Gespeichert.“ App schließen und neu öffnen: Der Text ist da.
    Auch prüfen: tippen und sofort zur Startseite des Handys wechseln.
50. Am nächsten Tag: Über der Frage steht „Diese Frage hast du am … begonnen. …“. „Zur nächsten Frage“ → die nächste Frage erscheint, die alte steht
    im Verlauf als beantwortet, mit dem Datum von gestern.
51. Dasselbe ohne Text: Im Verlauf steht „Zurückgestellt“, die Frage kommt nach 3 Tagen wieder. Keine Nachfrage „Wie geht es dir gerade?“.
52. Frage von gestern normal abschließen: Nach der Einschätzung erscheint sofort die Frage für heute (Rhythmus täglich).
53. „Für heute bist du fertig.“ → „Heute schon weitermachen“: Die nächste Frage kommt. Danach ist der Link bis morgen weg.

### Untere Leiste auf dem iPhone (Meilenstein K2)
Jeden Punkt zweimal prüfen: in Safari und in der installierten App.

54. Lange Seite öffnen (Anleitung mit aufgeklappten Abschnitten, Verlauf) und langsam und schnell scrollen: Die Leiste bleibt am unteren Rand stehen.
55. Ganz nach unten und ganz nach oben scrollen und weiterziehen: Die Leiste wandert nicht mit. Unten sind Footer und letzter Inhalt ganz zu sehen.
56. „Heute“: ins Textfeld tippen (Tastatur auf), etwas scrollen, Tastatur schließen: Die Leiste steht wieder am unteren Rand.
57. Zwischen allen vier Einträgen wechseln, auch von einer gescrollten Seite aus: Die Leiste bleibt stehen, die Pille springt auf den neuen Eintrag.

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
| 14 | Erinnerungen (N1) auf echten Geräten prüfen (Android, iPhone installiert), Punkte 29 bis 35. | offen (Lisa) |
| 15 | iPhone: Die installierte App hat eigene Cookies. Ist man dort nicht angemeldet, öffnet der Anmeldelink Safari statt der App. Beim Test prüfen, ob die Anmeldung aus Safari übernommen wird. | offen, beim Test prüfen |
| 16 | Skala nach der Antwort verschwand nach wenigen Sekunden: `completeQuestion` rief `revalidatePath("/heute")` auf, die Seite zeigte sofort „fertig“. Jetzt lädt erst „Weiter“ neu. Gleiches Risiko bei der Gesprächs-Erinnerung über der Frage, auch behoben. | behoben (17.12.2026) |
| 17 | iPhone: Erinnerung ließ sich nicht einschalten, nur „Das hat nicht geklappt“. Ursache: `NEXT_PUBLIC_VAPID_PUBLIC_KEY` ist in Vercel angelegt, aber leer (geprüft 19.12.2026). Fehler zeigen jetzt je Ursache einen Code (E1 bis E3). Wert in Vercel eintragen und neu veröffentlichen. | Code behoben, Wert in Vercel offen (Lisa) |
| 18 | „Was ist mir klar geworden?“ (Partnermodus) war einzeilig und wuchs nicht mit. Jetzt mitwachsend wie alle Freitextfelder. | behoben (19.12.2026) |
| 19 | Vertiefen: Frage 1 je Thema sollte den Vorsatz aus `reflections.intention` zeigen, diese Spalte füllt die App seit dem 12.12.2026 nicht mehr. Jetzt gilt ersatzweise der nächste Schritt (`result`). | behoben (19.12.2026) |
| 20 | Nicht abgeschlossene Frage blockierte die nächste (Rückmeldung eines Testers); nicht gespeicherter Text ging verloren. | behoben mit K1 (21.12.2026) |
| 21 | iPhone: Untere Leiste bewegt sich beim Scrollen mit. Maßnahmen mit K2 umgesetzt (21.12.2026), Wirkung nur am Gerät prüfbar (Punkte 54 bis 57). | offen, am iPhone prüfen (Lisa) |
