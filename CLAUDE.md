# Pink Relation (MVP)

## Zweck
Web-App, die Menschen in höchstens 5 Minuten am Tag auf ein Gespräch mit sich selbst
oder dem Partner vorbereitet. Das Gespräch findet außerhalb der App statt.
MVP: kostenlos, ohne KI, feste Fragen und Tipps.

## Stack
Next.js (App Router, TypeScript), Tailwind CSS, Supabase (Auth per Magic Link,
Postgres mit Row Level Security, EU-Region), Hosting auf Vercel.

## Regeln
- Sprache der Oberfläche: Deutsch, Anrede "du". Code und Kommentare auf Englisch.
- Mobile first. Eine Frage pro Bildschirm, viel Ruhe, kein Spielcharakter.
- Design: siehe docs/design.md und Abschnitt "Gestaltung" unten. Anlehnung an PinkMind (Cambria für Fragen und Titel,
  Calibri für Bedienung, gleiche Radien und Abstände), Farbkonzept Salbei und Creme
  (salbei, tanne, nebel, creme).
- Tonalität: warm, klar, nicht belehrend, keine Schuldzuweisung. Feedbackfragen
  immer aus der eigenen Sicht formulieren.
- Jede Tabelle mit Nutzerdaten hat Row Level Security. Nutzerinnen sehen nur eigene Zeilen.
- Niemals den service_role-Schlüssel im Code, im Repository oder im Browser verwenden.
- Secrets nur in .env.local und in den Vercel-Umgebungsvariablen. .env.local steht in .gitignore.
- Ergebnisse sind standardmäßig privat. Teilen nur auf ausdrücklichen Wunsch.
- Die App ist Coaching, keine Therapie. Bei ernsten Themen: Hilfeseite zeigen
  (Telefonseelsorge, Hilfetelefon bei Gewalt, Notruf, Beratungsstellen).
- Keine neuen Funktionen außerhalb des MVP-Umfangs bauen. Bei Unklarheit nachfragen.

## Grundsätze für die ganze Projektarbeit

### Dokumentation
- Dokumentation gehört zur Arbeit. Ein Schritt ist erst fertig, wenn die passenden
  Dateien in docs/ zum neuen Stand passen: plan.md, design.md, feedback.md,
  anleitung-app.md, test.md, die Fragensammlung in supabase/seed/ und die
  Datenschutzseite.
- Ändern sich Verhalten, Texte, Datenmodell oder Design, aktualisierst du die
  betroffene Doku im selben Schritt, nicht später.
- Am Ende jeder Änderung nennst du kurz, welche Dokumente du angepasst hast und
  welche bewusst nicht.
- Widerspricht die Doku dem Code, sagst du es und fragst, was gelten soll.
  Nichts stillschweigend angleichen.
- Entscheidungen mit Begründung kommen in docs/plan.md (Abschnitt "Entschieden").

### Konzeptarbeit braucht Freigabe
- Konzepte, Fragen, Texte und Entscheidungen werden zuerst im Gespräch vorgelegt.
  Erst nach ausdrücklicher Freigabe durch Lisa werden sie in docs/ abgelegt
  oder umgesetzt.
- Entwürfe sind als Entwurf gekennzeichnet. Freigegeben heißt: Lisa hat es
  ausdrücklich bestätigt. Schweigen oder Weiterfragen gilt nicht als Freigabe.
- Bereits abgelegte Konzepte änderst du nur nach Rücksprache.
- Das gilt auch für Konzepte, die du selbst vorschlägst. Kleine Code-Änderungen
  (Fehler, Abstände, Button-Texte) sind davon nicht betroffen.

### Gestaltung
- docs/design.md ist verbindlich. Farben, Schriften, Radien, Abstände und
  Komponenten kommen nur von dort. Keine eigenen Werte erfinden. Fehlt etwas,
  frag nach und ergänze erst nach Freigabe docs/design.md.
- Jede Oberfläche ist nutzerfreundlich (klar, wenige Schritte, verständliche
  Wörter), funktional (erfüllt ihren Zweck ohne Umwege), optisch ansprechend und
  modern (ruhig, aufgeräumt, großzügiger Weißraum, konsistent).
- Barrierearm: Kontrast mindestens wie in design.md, Tippflächen mindestens 44 px,
  keine Information nur über Farbe, sichtbarer Fokus, lesbar ab 360 px Breite.
- Neue Seiten und Komponenten werden vor dem Abschluss im Handy-Format
  geprüft. Gleiche Dinge sehen überall gleich aus und verhalten sich gleich.

## Arbeitsweise
- Ein Meilenstein nach dem anderen (siehe docs/plan.md). Nach jedem Meilenstein:
  Abnahmekriterien selbst prüfen, committen, pushen.
- Kleine Commits mit klaren Nachrichten. Keine Änderungen an Migrationen, die schon
  angewendet sind; neue Änderung = neue Migration.
- Bei Fehlern erst die Ursache nennen, dann beheben.
