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
- Design: siehe docs/design.md. Anlehnung an PinkMind (Fraunces für Fragen und Titel,
  Inter für Bedienung, gleiche Radien und Abstände), Farbkonzept Salbei und Creme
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

## Arbeitsweise
- Ein Meilenstein nach dem anderen (siehe docs/plan.md). Nach jedem Meilenstein:
  Abnahmekriterien selbst prüfen, committen, pushen.
- Kleine Commits mit klaren Nachrichten. Keine Änderungen an Migrationen, die schon
  angewendet sind; neue Änderung = neue Migration.
- Bei Fehlern erst die Ursache nennen, dann beheben.
