# Offene Fragen nachholen und früher weitermachen (K1)

Stand: 2026-12-21. Freigegeben von Lisa am 2026-12-21. Anlass: Ein Tester hat eine Frage nicht abgeschlossen und bekam am nächsten
Tag keine neue. Eine Frage gilt erst als beantwortet, wenn im zweiten Schritt "Abschließen" getippt wird. Bis dahin bleibt sie offen
und blockiert die nächste Frage.

## A. Offene Frage von einem früheren Tag
- Erkannt wird sie daran, dass eine Frage `open` ist und an einem früheren Kalendertag (Europe/Berlin) angezeigt wurde.
- Über der Frage steht eine ruhige Karte: "Diese Frage hast du am [Wochentag, Datum] begonnen. Du kannst sie jetzt abschließen oder zur
  nächsten Frage gehen." Die Frage selbst darunter ist der Weg zum Abschließen (der gespeicherte Text ist schon eingetragen).
- Zweiter Weg, leiser Knopf: "Zur nächsten Frage". Die offene Frage wird beiseitegelegt:
  - **mit gespeichertem Text** zählt sie als beantwortet (ohne Einschätzungsschritt),
  - **ohne Text** wird sie zurückgestellt (wie "Ich brauche mehr Zeit": kommt nach 3 Tagen wieder). Diese Zurückstellung zählt nicht für die
    sanfte Nachfrage nach mehrfachem Überspringen.
- Danach erscheint die nächste Frage, sofern sie nach dem Rhythmus fällig ist (siehe B).

## B. Nachträgliches Abschließen verliert keinen Tag
Wird eine Frage an einem späteren Tag abgeschlossen (über "Abschließen" oder "Zur nächsten Frage" mit Text), zählt sie für den Tag, an dem
sie angezeigt wurde. Technisch: `answered_at` wird auf den Zeitpunkt der Anzeige (`shown_at`) gesetzt. Damit stimmen Rhythmus, Verlauf und die
SQL-Funktionen der Erinnerungen ohne weitere Änderung. Ist die nächste Frage danach fällig, erscheint sie sofort.

## C. Heute schon weitermachen (einmal pro Tag)
- Auf "Für heute bist du fertig" steht unter der Illustration ein leiser Textlink: "Heute schon weitermachen".
- Er holt die nächste Frage sofort, aber nur einmal pro Kalendertag (Europe/Berlin). Danach verschwindet der Link bis zum nächsten Tag.
- Der Rhythmus rechnet danach ab dem Tag der letzten Antwort weiter. Gilt nur, wenn eine Frage wartet (nicht bei Wahl nach Frage 30,
  nicht am Ende einer Staffel).
- Speicherung: Datum der vorzeitigen Freigabe im Profil (zum Beispiel `early_next_on`).

## D. Automatisches Speichern (Entscheidung 2026-12-21)
- Gedanken und Ergebnis zur Frage des Tages werden etwa eine Sekunde nach dem letzten Tippen gespeichert, außerdem beim Verlassen der Seite oder App.
  Unter dem Feld steht dann "✓ Gespeichert.". Grund: Bisher wurde erst mit "Weiter" gespeichert; wer die App vorher schloss, verlor den Text.
- Wechselt man in der App die Seite und zurück, steht der zuletzt getippte Text da, auch wenn die Seite aus dem Zwischenspeicher kommt.
- Die Frage gilt dadurch nicht als beantwortet. Das passiert weiter erst mit "Abschließen" oder "Zur nächsten Frage" mit Text.

## Umsetzung (gebaut am 21.12.2026)
- Migration `20261221000014_catch_up.sql`: Spalte `early_next_on` in `profiles`.
- Beiseitegelegt ohne Text: `status` skipped, `skip_reason` "set_aside", `skip_count` bleibt gleich. Es zählt also nicht zu den höchstens zwei Wiederkehren, nicht
  für die sanfte Nachfrage und nicht für das Muster "Übersprungen". Im Verlauf steht "Zurückgestellt".
- "Zur nächsten Frage" speichert zuerst, was im Feld steht. Text im Ergebnisfeld zählt ebenso wie Text bei den Gedanken.
- Über der offenen Frage steht "Deine offene Frage" statt "Deine Frage für heute".
- Der Link erscheint auch in einer laufenden Staffel, solange noch Fragen übrig sind.

## Was gleich bleibt
Reihenfolge der Fragen, Runden, Staffeln, Erinnerungen (sie sagen weiter nur, dass eine Frage wartet).

## Abnahme
- Offene Frage von gestern: Karte erscheint, "Zur nächsten Frage" mit Text zählt als beantwortet, ohne Text kommt sie nach 3 Tagen wieder.
- Spät abgeschlossene Frage zählt für den Tag der Anzeige; die nächste Frage erscheint sofort, wenn sie fällig ist.
- "Heute schon weitermachen" liefert eine Frage, ein zweites Mal am selben Tag nicht.
- Anleitung ("Dein Tag mit der App") und docs/test.md sind angepasst.
