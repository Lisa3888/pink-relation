# Pink Relation

Web-App für kurze tägliche Gesprächsvorbereitung (mit sich selbst oder dem Partner).
MVP: Next.js (App Router, TypeScript), Tailwind CSS, Supabase, Vercel.
Siehe CLAUDE.md und docs/plan.md.

## Lokal starten
1. `cp .env.example .env.local` und Supabase-Werte eintragen
2. `npm install`
3. `npm run dev` und http://localhost:3000 öffnen

## Befehle
- `npm run dev` – Entwicklungsserver
- `npm run build` – Produktions-Build
- `npm run lint` – Lint

## Ordner
- `src/app` – Seiten
- `src/components`, `src/lib` – Bausteine und Logik
- `supabase/migrations`, `supabase/seed` – Datenbank

## Supabase-Einstellungen für die Anmeldung
- **Authentication → URL Configuration:** Site URL = Vercel-Adresse; Redirect URLs:
  `http://localhost:3000/**` und `https://<vercel-domain>/**`
- **Mailversand und Vorlagen:** siehe `docs/supabase-mail.md` (Gmail-SMTP wie bei PinkMind).
- **Authentication → Emails → Magic Link:** Link in der Vorlage auf
  `{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email` setzen. So funktioniert der
  Link auch, wenn er auf einem anderen Gerät geöffnet wird als angefordert.
