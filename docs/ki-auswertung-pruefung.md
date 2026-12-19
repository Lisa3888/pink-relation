# KI-Auswertung (V2): Anbieter und rechtliche Prüfung

Stand: 2026-12-19. Vorabrecherche, keine Rechtsberatung. Alle Angaben zu Anbietern vor der Entscheidung bei den Anbietern selbst
prüfen (Angebote ändern sich). Das Konzept steht in docs/vertiefen.md.

## Was an die KI gehen würde
Berechnete Werte (Einschätzungen, Veränderungen, Bedarf je Thema) und, nur wenn die Nutzerin sie freigibt, einzelne eigene Texte
(Antworten, Vorsätze). Ohne Name, E-Mail oder andere Kennungen. Die Texte betreffen Beziehung und Selbstbild und können Gesundheitsdaten
im Sinne von Art. 9 DSGVO sein.

## Anbieter im Überblick
| Anbieter | Verarbeitung | Vertrag | Stärken | Zu klären |
|---|---|---|---|---|
| Anthropic (Claude API) | Angaben widersprüchlich: eigene Seite nennt regionale Verarbeitung in der EU/EWR, Drittseiten nennen US-Infrastruktur und EU über Amazon Bedrock (Frankfurt) | Data Processing Addendum mit Standardvertragsklauseln | Eingaben über die API standardmäßig nicht fürs Training; Zero Data Retention für berechtigte Kunden (über den Vertrieb) | EU-Verarbeitung direkt klären, US-Konzern (CLOUD Act) |
| Mistral AI (Frankreich) | EU-Endpunkt `api.eu.mistral.ai`, Rechenzentren in EU/EFTA; US-Endpunkt nur auf Wunsch | DPA online | Europäischer Anbieter, kein Drittlandtransfer bei EU-Endpunkt | Aufbewahrungsdauer und Trainingsnutzung der API-Daten, Unterauftragsverarbeiter, Qualität auf Deutsch testen |
| OpenAI direkt | EU-Datenresidenz über `eu.api.openai.com` für berechtigte Projekte | DPA | Modellqualität | US-Konzern; Umfang der EU-Residenz prüfen |
| Microsoft Azure OpenAI | Region und Deployment-Typ wählbar | Microsoft-DPA | Deutsche/EU-Regionen | Deployment-Typ "Global" kann außerhalb der EU verarbeiten; Datenzone oder Region wählen; US-Konzern |
| IONOS AI Model Hub, Hetzner Inference API | nur Rechenzentren in Deutschland bzw. EU | AVV | Kein Drittlandtransfer, keine Inhalte protokolliert (IONOS-Angabe) | Offene Modelle: Qualität bei sensiblen deutschen Texten testen, Preise |

Empfehlung für die Vorauswahl: Mistral (EU-Endpunkt) und ein Anbieter mit Rechenzentren in Deutschland als europäische Wege,
Anthropic als Qualitätsvergleich, sofern die EU-Verarbeitung vertraglich geklärt wird. Vor der Wahl mit Beispieldaten (erfundene Antworten)
die Qualität der deutschen Rückmeldung und das Einhalten der Leitplanken testen.

## Was rechtlich geprüft werden muss
1. **Rechtsgrundlage:** ausdrückliche, getrennte und widerrufbare Einwilligung (Art. 6 Abs. 1 a, Art. 9 Abs. 2 a DSGVO), eigener Text,
   nicht gekoppelt an die Nutzung der übrigen App. Was passiert bei Widerruf (Auswertungen löschen)?
2. **Auftragsverarbeitung (Art. 28):** Vertrag mit dem Anbieter, Unterauftragsverarbeiter, Weisungsbindung, Löschung, Audit.
3. **Drittlandübermittlung (Kapitel V):** Bei US-Anbietern Datenschutzrahmen oder Standardvertragsklauseln und Transfer-Folgenabschätzung.
   EU-Region allein ersetzt das nicht, auch dort kann der CLOUD Act greifen.
4. **Datenschutz-Folgenabschätzung (Art. 35):** sensible Daten, neue Technologie, Auswertung persönlicher Muster; ob sie nötig ist, prüfen lassen.
5. **KI-Verordnung:** Kennzeichnungs- und Transparenzpflichten, Einordnung des Zwecks (keine Hochrisiko-Anwendung, keine Emotionserkennung,
   kein Gesundheitszweck). Zweckbestimmung klar festhalten: Selbstreflexion, keine Beratung.
6. **Abgrenzung Heilkunde und Medizinprodukt:** Keine Diagnosen, keine Therapieaussagen, keine Heilversprechen in Texten und Werbung.
   Die Texte der KI-Rückmeldungen und der Leitplanken dazu prüfen lassen.
7. **Notlagen:** Wie die App bei Hinweisen auf Gewalt oder Selbstverletzung reagiert (Hilfeseite), und was nicht zugesagt wird (keine Überwachung).
8. **Transparenz:** Datenschutzerklärung (Art. 13), Anleitung, Einwilligungstext, Verzeichnis der Verarbeitungstätigkeiten, Löschkonzept,
   Auskunft und Löschung der Auswertungen mit dem Konto.
9. **Anbieterbedingungen:** Aufbewahrungsdauer der Anfragen, Missbrauchsüberwachung, Nutzung für Training (soll ausgeschlossen sein),
   Zugriff durch Mitarbeiter des Anbieters.
10. **Alter und Haftung:** Altersgrenze (nur Erwachsene), Haftungsausschluss und Hinweis "Rückmeldung einer KI, keine Beratung".
11. **Betreiberstatus:** gewerblich oder privat? Das betrifft Impressum, Verträge und die Vercel-Tarifbedingungen (Hobby nur nicht-kommerziell).

## Vorgehen
1. Fachanwält*in für IT- und Datenschutzrecht beauftragen, gemeinsam mit den übrigen Rechtstexten (siehe plan.md, "Offen vor der öffentlichen Nutzung").
2. Zwei bis drei Anbieter mit erfundenen Beispieldaten testen (Qualität, Leitplanken, Kosten).
3. Anbieter wählen, Vertrag abschließen, Einwilligungs- und Datenschutztexte schreiben, dann V2 bauen.
