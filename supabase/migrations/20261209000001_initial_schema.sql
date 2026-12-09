-- Initial schema for Pink Relation (MVP).
-- Every table with user data has Row Level Security: users only see their own rows.
-- questions is readable by everyone but has no write policies (changes only via migrations).

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.relationship_mode as enum ('self', 'partner');
create type public.rhythm as enum ('daily', 'every_2_days', 'three_per_week', 'weekly');
create type public.question_status as enum ('open', 'answered', 'skipped');
create type public.feedback_type as enum ('question', 'conversation', 'self');

-- ---------------------------------------------------------------------------
-- profiles: user settings
-- ---------------------------------------------------------------------------
create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  rhythm public.rhythm not null default 'daily',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- relationships: chosen mode (one per user in the MVP)
-- ---------------------------------------------------------------------------
create table public.relationships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  mode public.relationship_mode not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- questions: fixed questions and tips
-- ---------------------------------------------------------------------------
create table public.questions (
  id bigint generated always as identity primary key,
  mode public.relationship_mode not null,
  category text not null,
  text text not null,
  tip text not null,
  position int not null,
  unique (mode, position)
);

-- ---------------------------------------------------------------------------
-- user_questions: questions shown to a user
-- ---------------------------------------------------------------------------
create table public.user_questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id bigint not null references public.questions (id),
  status public.question_status not null default 'open',
  skip_reason text,
  skip_count int not null default 0,
  shown_at timestamptz not null default now(),
  answered_at timestamptz,
  skipped_at timestamptz,
  -- when a skipped question may be shown again
  return_after timestamptz,
  unique (user_id, question_id)
);

create index user_questions_user_idx on public.user_questions (user_id, shown_at desc);

-- ---------------------------------------------------------------------------
-- reflections: private notes and optional result for a shown question
-- ---------------------------------------------------------------------------
create table public.reflections (
  id uuid primary key default gen_random_uuid(),
  user_question_id uuid not null unique references public.user_questions (id) on delete cascade,
  note text,
  result text,
  result_shared boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- feedback: all feedback kinds (question, conversation, self dialogue)
-- ---------------------------------------------------------------------------
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_question_id uuid not null references public.user_questions (id) on delete cascade,
  type public.feedback_type not null,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_question_id, type)
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.relationships enable row level security;
alter table public.questions enable row level security;
alter table public.user_questions enable row level security;
alter table public.reflections enable row level security;
alter table public.feedback enable row level security;

-- questions: readable by everyone (also needed for the share page without account)
create policy "questions are readable by everyone"
  on public.questions for select
  to anon, authenticated
  using (true);

-- profiles
create policy "own profile: select" on public.profiles
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own profile: insert" on public.profiles
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own profile: update" on public.profiles
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own profile: delete" on public.profiles
  for delete to authenticated using (user_id = (select auth.uid()));

-- relationships
create policy "own relationship: select" on public.relationships
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own relationship: insert" on public.relationships
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own relationship: update" on public.relationships
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own relationship: delete" on public.relationships
  for delete to authenticated using (user_id = (select auth.uid()));

-- user_questions
create policy "own user_questions: select" on public.user_questions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own user_questions: insert" on public.user_questions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own user_questions: update" on public.user_questions
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own user_questions: delete" on public.user_questions
  for delete to authenticated using (user_id = (select auth.uid()));

-- Helper: does the given user_question belong to the current user?
-- security invoker: runs with the caller's rights, so RLS on user_questions applies.
create function public.owns_user_question(uq_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.user_questions uq
    where uq.id = uq_id and uq.user_id = (select auth.uid())
  );
$$;

-- reflections
create policy "own reflections: select" on public.reflections
  for select to authenticated using (public.owns_user_question(user_question_id));
create policy "own reflections: insert" on public.reflections
  for insert to authenticated with check (public.owns_user_question(user_question_id));
create policy "own reflections: update" on public.reflections
  for update to authenticated
  using (public.owns_user_question(user_question_id))
  with check (public.owns_user_question(user_question_id));
create policy "own reflections: delete" on public.reflections
  for delete to authenticated using (public.owns_user_question(user_question_id));

-- feedback
create policy "own feedback: select" on public.feedback
  for select to authenticated using (public.owns_user_question(user_question_id));
create policy "own feedback: insert" on public.feedback
  for insert to authenticated with check (public.owns_user_question(user_question_id));
create policy "own feedback: update" on public.feedback
  for update to authenticated
  using (public.owns_user_question(user_question_id))
  with check (public.owns_user_question(user_question_id));
create policy "own feedback: delete" on public.feedback
  for delete to authenticated using (public.owns_user_question(user_question_id));

-- Anonymous visitors get no access to user tables at all.
revoke all on public.profiles, public.relationships, public.user_questions,
  public.reflections, public.feedback from anon;
