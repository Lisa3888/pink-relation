-- Deepening, user interface (milestone V1b, docs/vertiefen.md).

-- The app now keeps deepening questions apart (column phase), so they may be read again.
-- Closed in 20261219000012_deepening.sql until this step.
drop policy "base questions are readable by everyone" on public.questions;
create policy "questions are readable by everyone"
  on public.questions for select
  to anon, authenticated
  using (true);

-- Look back at the end of a round ("Was hat sich verändert?", optional), and whether the
-- optional self-assessment after every second round was declined ("Jetzt nicht").
alter table public.deepening_rounds
  add column reflection text,
  add column assessment_declined boolean not null default false;

-- Optional self-assessments after every second round: kind "round_2", "round_4" and so on.
alter table public.assessments drop constraint assessments_kind_check;
alter table public.assessments add constraint assessments_kind_check
  check (kind in ('start', 'midpoint', 'end') or kind ~ '^round_[0-9]*[02468]$');
