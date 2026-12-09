# Datenbank

## Migrationen
`migrations/` enthält alle Änderungen in Reihenfolge. Bereits angewendete Migrationen
werden nie geändert; jede Änderung kommt als neue Datei dazu.

Anwenden (ohne Supabase-CLI): im Supabase-Dashboard unter **SQL Editor** jede neue
Datei in Reihenfolge einfügen und ausführen.

- `20261209000001_initial_schema.sql` – Tabellen, Typen, Row Level Security
- `20261209000002_seed_questions.sql` – 60 Fragen mit Tipps (aus `seed/questions.md`)
- `20261209000003_explicit_grants.sql` – Zugriffsrechte für `anon` und `authenticated`
- `20261209000004_delete_my_account.sql` – Konto samt aller Daten selbst löschen
- `20261209000005_profile_consent.sql` – Zeitpunkt der Einwilligung im Profil
- `20261210000006_neutral_partner_wording.sql` – Partnerfragen mit „Partner*in“, ohne er/ihn
- `20261210000007_self_spiral.sql` – Selbstmodus als Spirale: Runden, Stufen, Impulse, neue 30 Selbstfragen; Tabelle `theme_orders`
- `20261210000008_lean_feedback.sql` – Klarheit, Tipp/Impulse geöffnet, Einsicht, Vornahme; Feedbackart `round`
- `20261210000009_assessments.sql` – Selbsteinschätzungen (Start, Halbzeit, Ende) und eigene Einwilligung
- `20261210000010_rating.sql` – Spalte `clarity` heißt jetzt `rating` (Einschätzung je nach Stufe)

## Test
`npm run test:db` spielt alle Migrationen in eine Postgres-Instanz im Speicher (PGlite)
ein und prüft, dass zwei Testkonten gegenseitig keine Daten sehen und `questions`
lesbar, aber nicht änderbar ist.
