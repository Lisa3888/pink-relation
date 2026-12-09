-- Lean feedback after each question and round check (milestone S2), see docs/feedback.md.

-- After each question: clarity 1-5 (optional); whether tip / impulses were opened (yes/no only).
alter table public.user_questions
  add column clarity smallint check (clarity between 1 and 5),
  add column tip_opened boolean not null default false,
  add column impulses_opened boolean not null default false;

-- One optional sentence ("Was ist mir klar geworden?") and, at depth "Handeln",
-- an optional intention ("Was nehme ich mir vor?").
alter table public.reflections
  add column insight text,
  add column intention text;

-- Round check after each completed round in self mode.
alter type public.feedback_type add value if not exists 'round';
