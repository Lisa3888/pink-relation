# Design-Grundlage PinkRelation

Gilt als Referenz für den visuellen Umbau (nach Meilenstein 1). Grundlage ist das
Design-System von PinkMind (Design-Grundlage vom 20.08.2026): gleiche Schriften,
Formen, Abstände und Bausteinlogik. **Nur das Farbkonzept ist neu: Salbei und Creme.**
Keine neuen Gestaltungsmittel erfinden. Bei Unklarheit nachfragen.

## 1. Farben

Tailwind-Erweiterung (`tailwind.config.js`, `theme.extend.colors`):

| Name | Hex | Rolle (entspricht bei PinkMind) |
|---|---|---|
| `salbei` | `#4F7F6B` | Primär: Hauptaktion/CTA, aktiver Navigationszustand (warme) |
| `tanne` | `#2F4A40` | Dunkel: Überschriften, Textlinks, sekundäre Aktionen (struktur) |
| `nebel` | `#A9C2B3` | Akzent: Reflexions-/Rückblick-Kontexte, Zusatzflächen (achtsamkeit) |
| `creme` | `#F3EFE3` | Fläche: Seitenhintergrund, warme Hinweiskästen (leichtigkeit) |
| `salbei-leise` | `#E3EDE7` | leise Aktion, z. B. Tipp-Pille (Salbei, sehr hell) |
| `rosa` | `#D9A0B0` | Rosé-Akzent (aus PinkMind: achtsamkeit). Verbindet Pink Relation mit PinkMind. Freigegeben 12.12.2026 |

Verwendung:
- Seitenhintergrund: `bg-creme`. Karten: `bg-white`, `rounded-2xl`, `shadow-sm border border-gray-100`.
- Hauptbutton: `bg-salbei text-white`. Leise Aktion (Tipp, Teilen): `bg-salbei-leise text-tanne`.
- Überschriften und Fragen: `text-tanne`. Fließtext: `text-gray-700`.
- Textlinks und sekundäre Aktionen: `text-tanne` (unterstrichen oder klar als Link erkennbar).
- Rückblick-Frage (Nr. 30) und Reflexions-Blöcke: `nebel` als Fläche (`bg-nebel/30`), Text `text-tanne`.

**Rosé (`rosa`, freigegeben 12.12.2026):** zweites Blatt im Logo, Linie am Antwortblock (`border-rosa`), dünne Akzentlinien und Zeichen,
in Präsentationen der Akzentstrich. Nur als Fläche, Linie oder Zeichen, **nie als Textfarbe und nie als Hintergrund eines Buttons mit Text**
(zu wenig Kontrast). Mehrere Rosé-Elemente auf einem Bildschirm sind erlaubt (z. B. Logo, Blatt in der Illustration und Antwortlinien zusammen;
Entscheidung 12.12.2026). Das kräftige Pink von PinkMind (`#E8527D`) ist kein Teil der
Marke Pink Relation. Es gibt keinen Dunkelmodus (Entscheidung 12.12.2026).
`nebel` bleibt für ruhige Flächen (Rückblick, Illustration), nicht mehr für das Logo und die Antwortlinie.

**Kontrastregeln (geprüft):**
- Weiße Schrift auf `salbei` hat ca. 4,6:1 und ist damit nur knapp ausreichend. Nur für Button-Text ab `text-sm` nutzen, nicht für Kleingedrucktes.
- `salbei` als Textfarbe nur auf Weiß, nicht auf `creme` (dort ca. 4:1). Kleine Schrift auf `creme` immer `text-tanne` oder `text-gray-700`.
- `nebel` und `rosa` nie als Textfarbe, nur als Fläche, Linie oder Zeichen.
- Meta- und Hilfetexte mindestens `text-gray-500` (nicht `gray-400`, zu schwach auf Creme und Weiß).

**Statusfarben bleiben getrennt von der Marke** (wie bei PinkMind): Fehler Rot, Erfolg Grün, Info `creme`.
Weil Salbei und Erfolgs-Grün nah beieinander liegen, trägt jede Statusmeldung zusätzlich ihr Zeichen
(`!`, `✓`, `i`). Echte Lösch-Aktionen sind Rot (`text-red-600`, `bg-red-50`), nie Salbei.

## 1a. Logo-Fassungen (freigegeben 12.12.2026)

Das Zeichen besteht aus zwei Blättern, die sich begegnen; die dunkle Überlappung steht für das Gespräch. Linkes Blatt `salbei`,
rechtes Blatt `rosa`, Überlappung `tanne`. Es gibt genau zwei erlaubte Fassungen (Dateien in `design/logo/`):

| Fassung | Hintergrund | Farben | Einsatz | Datei |
|---|---|---|---|---|
| Standard | `creme` | Blätter `salbei` und `rosa`, Überlappung `tanne` | Kopfzeile, Login, Dokumente, Folien auf Creme | `logo-mark.svg` |
| Kreis (auch App-Icon) | `nebel`, darin ein Kreis in `creme` | Blätter wie Standard, etwas größer (Maßstab 0,84, Kreisradius 210 von 512) | App-Icon, Favicon, Apple-Touch-Icon, Titelflächen, Social Media, Folien-Titel; auch in 32 px lesbar | `logo-circle.svg`, App-Icon-Dateien `app-icon*.png`, `app-icon.svg` (identisch) |

Das App-Icon ist die Fassung Kreis als vollflächiges Quadrat; die Rundung der Ecken übernimmt das Betriebssystem. Verboten: Logo auf Weiß, auf `tanne`, auf `rosa` als Fläche, einfarbige Fassungen, Strahlen oder andere Zusätze, geänderter
Abstand oder andere Maßstäbe der Blätter, gedrehte oder gestreckte Zeichen. `rosa` ist nie Hintergrund. Hinweis: Eine einfarbige
Fassung (Druck, Stempel) ist bewusst nicht vorgesehen; bei Bedarf neu entscheiden.

## 2. Typografie

Zwei Schriften wie bei PinkMind (Entscheidung 12.12.2026): **Cambria** (`font-display`, Serif, nur für Überschriften
und die Frage des Tages, nie Fließtext) und **Calibri** (`font-sans`, Fließtext und Bedienung).

- Schriftlisten: `font-display` = Cambria, Caladea, Georgia, serif; `font-sans` = Calibri, Carlito, system-ui, sans-serif.
- Caladea und Carlito sind maßgleicher Ersatz für Geräte ohne Cambria und Calibri (Handys, Linux), damit die Zeilen gleich
  umbrechen. Eingebunden per `next/font/google` (Regular 400 und Bold 700): Die Dateien liegen auf unserem Server, der
  Browser fragt nie bei Google an.
- Nur zwei Gewichte: normal (400) und fett (`font-bold`, 700). Cambria und Calibri haben kein 500 und kein 600, also kein
  `font-medium` und kein `font-semibold`.
- Calibri wirkt bei gleicher Größe kleiner als die frühere Inter. Kleinste Schrift ist `text-xs` (12 px), nie kleiner.

| Rolle | Klassen |
|---|---|
| Seitentitel (H1) | `text-2xl font-display font-bold text-tanne` |
| Frage des Tages | `text-xl font-display font-bold text-tanne leading-snug` |
| Abschnitts-Überschrift (H2) | `text-lg font-display font-bold text-tanne` |
| Zwischenüberschrift (H3) | `text-base font-display font-bold text-tanne` |
| Eyebrow/Kategorie | `text-xs font-bold tracking-wide text-salbei` (auf Weiß) |
| Fließtext | `text-sm text-gray-700 leading-relaxed` |
| Meta/Hilfetext | `text-xs text-gray-500` |

Die Kategorie einer Frage (z. B. "Wertschätzung") ist nach Konzept für Nutzerinnen **nicht sichtbar**. Ausnahme: Rückblick, Vorschlag und Themenwahl beim Vertiefen (Entscheidung 19.12.2026).
Die Eyebrow-Zeile zeigt stattdessen "Frage 3 von 30".

## 3. Abstände, Radien, Schatten

- Abstand zwischen Seitenabschnitten: `gap-6`. Karte: `p-5` (kompakt `p-4`). In der Karte `gap-3` bis `gap-4`.
- Seiten-Außenabstand zentral im Layout: `px-4 pt-6 pb-24`. Nicht pro Seite wiederholen.
- Radien: Karten `rounded-2xl`; Buttons, Pillen, einzeilige Felder `rounded-full`;
  Textareas `rounded-2xl`; verschachtelte Elemente `rounded-xl`. Keine anderen Radien.
- Schatten: Karten `shadow-sm border border-gray-100` (immer beides). Overlays `shadow-lg`. Keine Zwischenstufen.

## 4. Bausteine (einmal bauen, überall nutzen)

Unter `src/components/`. Eigenschaften statt `className`-Überschreibung für Größe und Ton.

- `Button`: Varianten `primary` (salbei), `secondary` (tanne), `leise` (salbei-leise), `neutral` (grau),
  `text`, `destructive` (rot). Größen `sm`, `md` (Standard), `lg`. Mindest-Trefferfläche 44 px.
- `FormField` (`Label`, `TextInput`, `TextArea`, `Select`): einzeilig `rounded-full`, Textarea `rounded-2xl`,
  sichtbarer Fokusring in `salbei` für **alle** Felder. **Texteingaben für Freitext wachsen immer mit** (`AutoTextarea`,
  `rounded-2xl`), auch wenn nur ein Satz erwartet wird: mindestens 4 Zeilen (Ergebnis und Rückblick 3, kurze Sätze wie
  "Was ist mir klar geworden?" 2), höchstens etwa der halbe Bildschirm, danach scrollt das Feld innen. Ein Zeichenzähler
  ("noch 300 Zeichen", `text-xs text-gray-500`) erscheint erst ab 90 % des Limits. Einzeilig (`rounded-full`) bleiben nur
  E-Mail und feste Auswahlfelder (z. B. Uhrzeit); Häkchen und Auswahlknöpfe sind keine Textfelder (Entscheidung 19.12.2026).
- `Hinweis`: Varianten Fehler, Erfolg, Info mit Zeichen. Umgesetzt in `src/components/hinweis.tsx` (N1, 16.12.2026):
  `rounded-xl px-4 py-3 text-sm`, Zeichen fett vor dem Text; Info `bg-creme text-gray-700` mit `i`, Fehler `bg-red-50 text-red-700`
  mit `!` (`red-700` statt `red-600`, weil `red-600` auf `red-50` für `text-sm` zu wenig Kontrast hat).
- Schalter (N1, docs/erinnerungen.md): Pille über die ganze Breite, `rounded-full border px-5 py-3 text-base`, mindestens 44 px,
  `role="switch"`. Links die Beschriftung, rechts der Zustand als Wort: an `border-salbei bg-salbei-leise text-tanne` mit „✓ An“,
  aus `border-gray-200 bg-white` mit „Aus“. Bisher nur „Erinnerung auf diesem Gerät“ in den Einstellungen.
- Uhrzeitfeld (N1): `Select`, einzeilig `rounded-full`, Viertelstunden von 00:00 bis 23:45 („18:00 Uhr“), Beschriftung „Uhrzeit“.
- `EmptyState`: Block mit Hinweistext in `text-gray-500`, für ganze leere Bereiche.
- `Karte`: weiße Karte nach Abschnitt 3.
- Zurückhaltende Karte: für Inhalte, die bewusst im Hintergrund stehen (z. B. "Deine letzte Frage" unter
  "Für heute bist du fertig"): `bg-white border border-gray-100 rounded-2xl`, ohne Schatten, `px-5 py-5`.
  Titel `text-xs text-gray-500`, Frage `mt-1.5 text-lg font-display font-bold leading-snug text-tanne`. Darunter
  Antwortblöcke (nächster Punkt), `mt-5`, zwischen den Blöcken `mt-4`.
- Antwortblock (Variante C, freigegeben 12.12.2026): überall, wo eigene Antworten gezeigt werden (Karte "Deine letzte Frage",
  Verlauf, Gespräch festhalten). Beschriftung `text-xs font-bold text-tanne`; darunter die Antwort mit `mt-1.5`,
  `border-l-[3px] border-rosa pl-3`, `text-base leading-relaxed text-gray-900`. Die Linie ist rein dekorativ und trägt keine
  Information; kein Hintergrund, keine Kursivschrift. Leere Antworten: `text-gray-500` ("Nichts notiert."). Beim Bearbeiten behalten
  die Felder dieselbe Beschriftung `text-xs font-bold text-tanne` über dem Textfeld.
- Schriftregel für Karten mit Antworten: Cambria nur für die Frage, alles andere Calibri in 12 und 16 px
  (`text-xs`, `text-base`) und zwei Gewichten (normal, fett). "Bearbeiten" ist ein `text`-Button (`text-tanne`, unterstrichen, 44 px hoch,
  in diesen Karten `text-base`). Auch Formulare in solchen Karten ("Gespräch festhalten") halten die Regel ein: Auswahlbuttons mit
  `size="base"`, Hinweise und Fehlermeldungen `text-base`, verschachtelte Formular-Karte `rounded-xl`.
- Icons: Linien-Icons im Stil von Lucide (Strich 2, runde Enden), 16 px (`size-4`), Farbe `currentColor`
  (also `text-tanne` in leisen Pillen), immer vor dem Wort und `aria-hidden`; das Wort trägt die Bedeutung.
  Bisher: Glühbirne für "Tipp", Sprechblase mit Fragezeichen für "Impulse". Keine Icons ohne Beschriftung.
- Illustration (Variante "Keimling", freigegeben 12.12.2026): runder Kreis in `salbei-leise` (viewBox 240 x 170, Kreis Mitte 120/85,
  Radius 78), darin die zwei Blätter aus dem Logo (zweites Blatt `rosa`), etwa Mitte 120/88, Maßstab 0,27. Darunter eine weiche
  Erdlinie als Ellipse in `nebel` (Mitte 120/128, Radien 46 und 7). Links und rechts je zwei kleine aufsteigende Punkte in `nebel`
  (Radius 3 und 2). Keine Sonne, keine Hügel, keine weiteren Kreise. Nur dekorativ (`aria-hidden`), Breite `w-48`,
  zentriert über der Überschrift. Bisher nur auf "Für heute bist du fertig" und "Du hast alle Fragen beantwortet"
  (`src/components/rest-illustration.tsx`).

## 5. Bildschirme

**Heute (Frage des Tages):** eine Frage pro Bildschirm, viel Ruhe, kein Spielcharakter.
Reihenfolge in einer weißen Karte: Eyebrow "Frage 3 von 30", Frage in Cambria, darunter eine Reihe mit
Tipp-Pille und Impulse-Pille (beide `leise`; klappen den Tipp bzw. die bis zu drei Impulse als kurze Liste darunter auf) und Hauptbutton "Antwort notieren".
Darunter das optionale Ergebnisfeld und "Überspringen" als `text`-Button.
Der Tipp klappt an Ort und Stelle auf, kein neuer Bildschirm.
Nach der Antwort erscheint die Rückmeldung bewusst kleiner als die Frage: eine Reihe aus fünf Feldern (1 bis 5, je mindestens 44 px breit)
unter einer Überschrift, die zur Stufe der Frage passt (Formulierungen in docs/feedback.md, zum Beispiel "Wie deutlich spüre ich
das gerade?"), im Partnermodus danach optional ein mitwachsendes Feld "Was ist mir klar geworden?" (2 Zeilen, höchstens 300 Zeichen). Im Selbstmodus steht die
stufenabhängige Ergebnisfrage vor der Einschätzung (docs/feedback.md).
Keine weiteren Pflichtfelder auf diesem Bildschirm.

**Heute, wenn die Frage erledigt ist:** oben zentriert die Illustration, darunter "Für heute bist du fertig." als H1 und
"Deine nächste Frage kommt …". Darunter mit Abstand (`mt-12`) die zurückhaltende Karte "Deine letzte Frage": Gedanken
(höchstens vier Zeilen) und Ergebnis als Text, kein leeres Eingabefeld; "Bearbeiten" als `text`-Button öffnet beide Felder.
Im Partnermodus folgen in derselben Karte die Frage "Habt ihr schon darüber gesprochen?" mit drei sofort sichtbaren Antworten
(Ja, Noch nicht, Nein; Auswahlbuttons wie in den Formularen) und "Teilen". Die Erinnerung bei der nächsten Frage ist eine
zurückhaltende Karte über der Frage, mit denselben drei Antworten und einem Schließen-Knopf (mindestens 44 px).

**Heute, offene Frage und früher weitermachen (K1, docs/nachholen.md):** Der Hinweis auf eine Frage von einem früheren Tag ist eine zurückhaltende
Karte über der Frage, "Zur nächsten Frage" darin und "Heute schon weitermachen" unter "Deine nächste Frage kommt …" sind `text`-Buttons.
Automatisch gespeicherter Text: "✓ Gespeichert." in der kleinen Zeile unter dem Feld (`text-xs text-gray-500`).

**Heute, nach den 30 Fragen (V1b):** Wege und Themen sind Auswahlbuttons wie in den Formularen (`size="base"`, gewählt mit Rahmen, Fläche und
Haken), darunter ein Hauptbutton. Vorgeschlagene Themen, die Auswertung ("Zum Mitnehmen" als kleine Beschriftung, ohne rosé Linie, weil es keine eigene Antwort ist) und der Rückblick stehen in zurückhaltenden Karten, eigene Vorsätze als Antwortblöcke.
Aufgebrauchte Themen haben keinen weißen Hintergrund und sagen es als Text. Keine neuen Farben oder Bausteine.

**Untere Navigation:** vier beschriftete Einträge ohne Mittelknopf, gleich breit: Heute, Verlauf, Einstellungen, Anleitung
(die Hilfe steht stattdessen im Footer jeder Seite). Fest am unteren Rand, `text-[13px]`, Einträge mindestens 56 px hoch (`min-h-14`),
Abstand für die Leiste unten auf der Seite (`pb-24`), Platz für den Home-Balken am iPhone (`safe-area-inset-bottom`).
"Abmelden" steht oben im Kopf neben der Wortmarke. Angemeldete sehen die Leiste auch auf `/anleitung`.
Die Leiste liegt außerhalb des Kopfes: Sie wird nach dem Seiteninhalt direkt im Layout eingesetzt (`src/app/(app)/layout.tsx`, dazu
`/anleitung`), auf einer eigenen Ebene (`transform-gpu will-change-transform`). Die Seite federt beim Überscrollen nicht nach
(`overscroll-behavior-y: none`), damit die Leiste auf dem iPhone stehen bleibt (K2).
Antippen: Beim Drücken schrumpft die Pille kurz (`scale-95`) und inaktive Einträge bekommen einen hellen Hintergrund (`white/15`).
Beim Loslassen wird der Eintrag sofort aktiv (optimistisch, ohne auf das Laden der Seite zu warten); nicht schon beim Berühren,
damit nach einem Wischen oder abgebrochenen Tippen keine Pille am falschen Eintrag hängen bleibt. Unterstrich nur bei
Geräten mit Maus (`hover:hover`), damit er auf dem Handy nicht hängen bleibt. `touch-manipulation`, kein graues Antipp-Overlay
und keine Link-Vorschau bei langem Drücken auf iOS (`-webkit-touch-callout: none`). Seiten werden vorab geladen (`prefetch`).
Ladezustand der angemeldeten Seiten (`src/app/(app)/loading.tsx`): Kopf und Leiste bleiben stehen, der Inhaltsbereich bleibt
ruhig leer, bis die Seite da ist; kein Spinner, kein Skelett, für Screenreader "Seite lädt …" (Entscheidung 19.12.2026).
Leiste in `bg-tanne` (ohne Rand). Inaktive Einträge in `text-creme` (Kontrast ca. 8,4:1). Aktiver Eintrag als helle Pille
`bg-salbei-leise rounded-full px-3 py-2` mit `text-tanne font-bold` (ca. 8,1:1) und `aria-current="page"`; erkennbar an Form
und Helligkeit, nicht nur an der Farbe. Fokusring auf der Leiste in `creme`, weil `salbei` auf `tanne` zu schwach ist.
Nicht Salbei mit weißer Schrift (nur 4,6:1, für `text-xs` nicht erlaubt) und nicht `salbei-leise` als Leiste (hebt sich von `creme`
kaum ab). Entscheidungen 12.12.2026.
Die Hilfe-Seite ist über den Footer von jeder Seite erreichbar.

**Login:** Logo-Wortmarke "Pink Relation" in Cambria, ein Feld für die E-Mail, ein Hauptbutton
"Link senden". Danach eine ruhige Bestätigung ("Wir haben dir einen Link geschickt").

**Feedback und Überspringen:** Auswahl als Pillen (`rounded-full`), mehrfach wählbar wo vorgesehen;
Skala 1 bis 5 als fünf gleich große, mindestens 44 px breite Felder. Formulierungen immer aus der eigenen Sicht.

## 6. Touch und Barrierefreiheit

- Antippflächen mindestens 44 x 44 px. Stehen zwei kleine Buttons nebeneinander, beide mindestens 44 px breit.
- Kein `hover:` als einziger Zustandsanzeiger. Was etwas kennzeichnet (ausgewählt, aktiv, destruktiv),
  steht im Ruhezustand.
- Farbe nie als einziges Merkmal: Auswahl zusätzlich über Haken, Rahmen oder Text.
- Sichtbarer Fokusring auf allen bedienbaren Elementen.
- Mobile first. Lesbar ab 360 px Breite, keine seitlich scrollende Seite.

## 7. Umsetzung

Der Umbau ist ein eigener Meilenstein "D" nach Meilenstein 3 (Anmeldung), damit die Bausteine
nicht doppelt gebaut werden: erst Tailwind-Farben und Schriften (Abschnitt 1 und 2), dann die Bausteine
(Abschnitt 4), danach Seite für Seite (Abschnitt 5). Nach jedem Schritt in Vercel auf dem Handy prüfen.
