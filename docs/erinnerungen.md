# Erinnerungen (Web-Push)

Freigegeben von Lisa am 16.12.2026 (Meilenstein N1). Ersetzt "Push-Benachrichtigungen" unter "bewusst nicht enthalten" in docs/plan.md.

## Ziel
Aktive Nutzer*innen erinnern sich selbst an die Frage des Tages, ohne Druck. Die Erinnerung ist freiwillig, kommt höchstens einmal pro Fälligkeit und enthält nie Inhalte aus der App.

## Kanal
Web-Push (Benachrichtigung auf dem Gerät). Kein E-Mail-Ersatz; wer Push nicht nutzen kann, bekommt keine Erinnerung. E-Mail kann später ergänzt werden.

- Die App wird installierbar (PWA): Manifest und Icons bestehen (F5), neu ist ein Service Worker, der Benachrichtigungen empfängt und beim Tippen die App auf `/heute` öffnet.
- **Android und Computer** (Chrome, Edge, Firefox): Push funktioniert im Browser nach Zustimmung.
- **iPhone und iPad** (ab iOS 16.4): Push funktioniert nur, wenn die App über Safari zum Home-Bildschirm hinzugefügt wurde.

## Verhalten
- **Opt-in, standardmäßig aus.** Die Browser-Abfrage "Mitteilungen erlauben?" erscheint erst, nachdem die Nutzerin selbst "Erinnerung einschalten" getippt hat, nie automatisch beim Start.
- **Wann:** nach dem gewählten Rhythmus (täglich, alle 2 Tage, 3-mal pro Woche, wöchentlich), nur wenn für heute eine Frage fällig und noch nicht beantwortet ist.
- **Uhrzeit frei wählbar**, in 15-Minuten-Schritten, Standard 18:00 Uhr, in der Zeitzone des Geräts (Zeitzone wird mitgespeichert).
- **Höchstens eine Nachricht pro Fälligkeit.** Keine Nachfass-Serie, keine Wiederholung am selben Tag.
- **Selbst abschalten:** Wurden drei Erinnerungen hintereinander ignoriert (Frage danach nicht innerhalb von 24 Stunden geöffnet), schaltet sich die Erinnerung aus. In den Einstellungen steht dann: "Die Erinnerung ist aus. Du kannst sie jederzeit wieder einschalten."
- **Kein Frageninhalt, keine Daten aus dem Partnergespräch** in der Nachricht.
- **Ausschalten** jederzeit in den Einstellungen. Das löscht die Push-Anmeldung des Geräts.

## Texte (Nachricht)
- Titel: Pink Relation
- Text: "Deine Frage für heute wartet. Fünf Minuten genügen."
- Tippen öffnet `/heute`.
- Kein Druck, keine Schuld ("Du hast nichts getan"), keine Emojis, kein Zähler.

## Oberfläche
Alles nach docs/design.md (Karte, Pillen, Hinweis, Mindesthöhe 44 px).

**Einstellungen, Karte "Erinnerung"**
- Schalter "Erinnerung auf diesem Gerät" (Pille mit Haken wenn an).
- Uhrzeitfeld (einzeilig, voll rund) "Uhrzeit", nur sichtbar, wenn die Erinnerung an ist.
- Hinweis (Info, mit Zeichen `i`): "Du bekommst höchstens eine Nachricht pro Frage. In der Nachricht steht kein Inhalt aus der App."
- **Browser hat Mitteilungen gesperrt:** Hinweis (Fehler, mit `!`): "Mitteilungen sind in deinem Browser gesperrt. Erlaube sie in den Einstellungen deines Browsers und schalte die Erinnerung dann wieder ein."
- **Gerät kann kein Push** (z. B. iPhone ohne Installation): Hinweis (Info) mit dem iPhone-Schritt, siehe unten.
- Mehrere Geräte: Die Erinnerung gilt je Gerät, die Uhrzeit gilt für die Nutzerin.

**Onboarding (Vorschlag, nach Modus und Rhythmus)**
- Neuer Schritt "Möchtest du eine Erinnerung?", zwei Pillen: "Ja, erinnere mich" und "Jetzt nicht". "Jetzt nicht" ist gleichwertig gestaltet, nie versteckt. Bei "Ja" wird erst die Uhrzeit gewählt, dann erscheint die Browser-Abfrage.
- **Auf dem iPhone, wenn die App nicht installiert ist:** statt der Abfrage ein kurzer Schritt "App zum Home-Bildschirm hinzufügen" in drei Zeilen (Teilen-Symbol in Safari antippen, "Zum Home-Bildschirm", App von dort öffnen), danach läuft die Einrichtung in der installierten App weiter. Der Schritt ist überspringbar.

## Datenmodell (neue Migration, nie eine bestehende ändern)
- Neue Tabelle `push_subscriptions`: id, user_id, endpoint (unique), p256dh, auth, device_label (optional), created_at, last_success_at. Row Level Security: nur eigene Zeilen.
- Neue Spalten in `profiles`: reminder_enabled (bool, default false), reminder_time (time, default 18:00), reminder_timezone (text), last_reminder_at (timestamptz), missed_reminders (int, default 0).
- Ein ungültiger oder abgelaufener Endpunkt (Antwort 404 oder 410) wird beim Versand gelöscht.

## Versand
- Web-Push-Standard mit VAPID-Schlüsseln. Schlüssel nur als Umgebungsvariablen (Vercel, Supabase), nie im Repo. `.env.example` bekommt nur die Namen.
- Planer: **Supabase Cron (pg_cron) ruft alle 15 Minuten eine Edge Function** auf, die fällige Erinnerungen bestimmt und versendet. Grund: Der kostenlose Vercel-Tarif erlaubt Cron-Jobs nur einmal täglich, die frei wählbare Uhrzeit braucht kürzere Takte.
- Fällig ist, wer `reminder_enabled` hat, eine Subscription besitzt, für den Rhythmus heute eine offene Frage hat, zur gewählten Uhrzeit (in seiner Zeitzone, im 15-Minuten-Fenster) und heute noch keine Erinnerung bekam.
- `missed_reminders` zählt hoch, wenn nach einer Erinnerung die Frage nicht innerhalb von 24 Stunden geöffnet wurde, und wird beim Öffnen der Frage auf 0 gesetzt. Bei 3 wird `reminder_enabled` auf false gesetzt.

## Datenschutz
- Der Push-Endpunkt ist personenbezogen. Datenschutzerklärung ergänzen: Zweck (Erinnerung), Rechtsgrundlage Einwilligung, Speicherung (Endpunkt und Schlüssel bis zum Ausschalten oder Löschen), Empfänger (der Push-Dienst des Browsers, z. B. von Google oder Apple, sieht Endpunkt und Zeitpunkt, nicht den Inhalt), Widerruf jederzeit in den Einstellungen.
- "Konto und Daten löschen" löscht auch alle `push_subscriptions` der Nutzerin.
- docs/anleitung-app.md: Absatz "Erinnerung" (wie man sie einschaltet, iPhone-Hinweis, was sie enthält und was nicht).

## Abnahme (Meilenstein N1)
- Mit zwei Testkonten: Konto A sieht und löscht keine Subscription von Konto B.
- Android-Chrome: Erinnerung einschalten, Uhrzeit auf die nächste Viertelstunde stellen, die Nachricht kommt einmal, Tippen öffnet `/heute`.
- iPhone: ohne Installation erscheint der Hinweis, mit installierter App kommt die Nachricht.
- Ausschalten in den Einstellungen beendet die Nachrichten sofort.
- Drei ignorierte Erinnerungen schalten sie aus, die Einstellungen zeigen den Hinweis.
- Nachricht enthält keinen Frageninhalt.
- `npm run build` und `npm run lint` laufen durch.
