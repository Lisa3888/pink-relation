-- Explicit privileges for the Data API roles.
-- New Supabase projects no longer grant table access to anon/authenticated by default.
-- RLS policies still decide which rows are visible; these grants only open the tables.

-- questions: read-only for everyone
grant select on public.questions to anon, authenticated;

-- user tables: only signed-in users, rows limited by RLS
grant select, insert, update, delete on
  public.profiles,
  public.relationships,
  public.user_questions,
  public.reflections,
  public.feedback
to authenticated;

-- RLS helper used by policies on reflections and feedback
grant execute on function public.owns_user_question(uuid) to authenticated;
revoke execute on function public.owns_user_question(uuid) from anon, public;
