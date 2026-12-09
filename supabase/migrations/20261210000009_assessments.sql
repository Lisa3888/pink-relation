-- Self-assessments in self mode (milestone S3): start, midpoint (after 15 questions), end (after 30).
-- Seven own statements plus the German SCS short form (total score only). See docs/feedback.md
-- and docs/scs-sf-de.md. Answers may count as health data: separate, explicit consent.

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('start', 'midpoint', 'end')),
  answers jsonb not null,
  created_at timestamptz not null default now(),
  unique (user_id, kind)
);

alter table public.assessments enable row level security;

create policy "own assessments: select" on public.assessments
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own assessments: insert" on public.assessments
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own assessments: update" on public.assessments
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own assessments: delete" on public.assessments
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.assessments to authenticated;

-- Separate consent for the assessments: null = not asked yet, true = given, false = declined.
alter table public.profiles
  add column assessment_consent boolean,
  add column assessment_consent_at timestamptz;
