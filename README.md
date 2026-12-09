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
