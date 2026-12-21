-- Catch up on open questions and continue early (milestone K1, docs/nachholen.md).

-- Day (Europe/Berlin) on which "Heute schon weitermachen" was last used: once per day.
alter table public.profiles add column early_next_on date;

-- Questions put aside with "Zur nächsten Frage" use existing columns of user_questions:
-- status 'skipped', skip_reason 'set_aside', return_after; skip_count stays unchanged.
