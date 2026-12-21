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
- `20261216000011_reminders.sql` – Erinnerungen (N1): Tabelle `push_subscriptions`, Erinnerungsfelder in `profiles`, Funktionen für den Versand
- `20261219000012_deepening.sql` – Vertiefen (V1a): 85 Vertiefungsfragen (aus `seed/vertiefung.md`), Tabelle `deepening_rounds`, Verweis in `user_questions`; Vertiefungsfragen bis zur nächsten Migration nicht lesbar
- `20261219000013_deepening_flow.sql` – Vertiefen (V1b): Vertiefungsfragen lesbar, Rückblick je Staffel, Selbsteinschätzung nach jeder zweiten Staffel
- `20261221000014_catch_up.sql` – Nachholen (K1): Tag der vorzeitigen Freigabe (`early_next_on`) im Profil

## Erinnerungen (Meilenstein N1)
Versand: `pg_cron` ruft alle 15 Minuten die Edge Function `functions/send-reminders` auf. Die Funktion nutzt
**keinen** service_role-Schlüssel, sondern den öffentlichen anon-Schlüssel. Sie darf nur
`claim_due_reminders` und `record_reminder_results` aufrufen; beide prüfen ein gemeinsames Geheimnis, das verschlüsselt
im Supabase Vault liegt (`reminder_cron_secret`) und als Function-Secret `REMINDER_CRON_SECRET`. Welche Nutzer*innen
fällig sind, entscheidet die Datenbank (`question_waiting_today` bildet `decideToday` aus `src/lib/selection.ts` nach;
bei Änderungen an der Rhythmus-Logik beide anpassen). Die Function bekommt nur Endpunkte und Schlüssel, keine Inhalte.

Einrichtung (einmal):
1. Migration `20261216000011_reminders.sql` im SQL Editor ausführen.
2. Function-Secrets setzen und Function ohne JWT-Prüfung veröffentlichen (sie prüft selbst das Geheimnis):
   `supabase secrets set VAPID_PUBLIC_KEY=… VAPID_PRIVATE_KEY=… VAPID_SUBJECT=mailto:… REMINDER_CRON_SECRET=…`
   und `supabase functions deploy send-reminders --no-verify-jwt`.
3. `cron/reminders.sql` mit eingesetztem Geheimnis und Projekt-Ref im SQL Editor ausführen (nicht committen).
4. In Vercel `NEXT_PUBLIC_VAPID_PUBLIC_KEY` setzen (derselbe öffentliche Schlüssel) und neu veröffentlichen.

Prüfen: `select * from cron.job_run_details order by start_time desc limit 5;`

## Test
`npm run test:db` spielt alle Migrationen in eine Postgres-Instanz im Speicher (PGlite)
ein und prüft, dass zwei Testkonten gegenseitig keine Daten sehen und `questions`
lesbar, aber nicht änderbar ist. Für Erinnerungen prüft er außerdem `push_subscriptions` über Kontengrenzen
und die Fälligkeit (Zeitfenster, wartende Frage, einmal pro Fälligkeit, Abschalten nach drei ignorierten).
Danach geht `deepening-flow.test.mjs` mit dem Server-Code der App 30 Tage und alle Staffeln in beiden Modi durch.
