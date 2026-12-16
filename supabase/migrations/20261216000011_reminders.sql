-- Reminders via web push (milestone N1, docs/erinnerungen.md).
-- Opt-in, off by default. One push subscription per device; the time applies to the user.
-- Sending: pg_cron calls the Edge Function "send-reminders" every 15 minutes (see
-- supabase/cron/reminders.sql). The function has no service_role key: it may only call the two
-- security definer functions below, and only with the shared secret stored in Supabase Vault.

-- ---------------------------------------------------------------------------
-- profiles: reminder settings
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column reminder_enabled boolean not null default false,
  add column reminder_time time not null default '18:00',
  -- IANA time zone of the device, e.g. Europe/Berlin
  add column reminder_timezone text,
  add column last_reminder_at timestamptz,
  -- reminders sent and not followed by opening the app; reset to 0 on opening /heute
  add column missed_reminders int not null default 0,
  add constraint profiles_reminder_time_quarter
    check (extract(minute from reminder_time)::int % 15 = 0 and extract(second from reminder_time) = 0),
  add constraint profiles_missed_reminders_range check (missed_reminders >= 0);

-- ---------------------------------------------------------------------------
-- push_subscriptions: one row per device that receives reminders
-- ---------------------------------------------------------------------------
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique check (endpoint like 'https://%'),
  p256dh text not null,
  auth text not null,
  device_label text,
  created_at timestamptz not null default now(),
  last_success_at timestamptz
);

create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;

create policy "own push_subscriptions: select" on public.push_subscriptions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own push_subscriptions: insert" on public.push_subscriptions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own push_subscriptions: update" on public.push_subscriptions
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own push_subscriptions: delete" on public.push_subscriptions
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.push_subscriptions from anon;
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- ---------------------------------------------------------------------------
-- save_my_push_subscription: store this device for the signed-in user.
-- A device (endpoint) belongs to the account that last switched reminders on there. If another
-- account used the same browser before, its row for this endpoint is replaced. Only possible with
-- the exact endpoint, which only the device itself knows.
-- ---------------------------------------------------------------------------
create function public.save_my_push_subscription(p_endpoint text, p_p256dh text, p_auth text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;
  delete from public.push_subscriptions where endpoint = p_endpoint and user_id <> uid;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
  values (uid, p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth;
end;
$$;

revoke execute on function public.save_my_push_subscription(text, text, text) from public, anon;
grant execute on function public.save_my_push_subscription(text, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Is a question waiting for the user today? Mirrors decideToday() in src/lib/selection.ts:
-- an open question, or (a returning skipped question or a question not shown yet) and the
-- rhythm allows a new one. Calendar days and weeks in Europe/Berlin, like the app.
-- ---------------------------------------------------------------------------
create function public.question_waiting_today(p_user uuid, p_mode public.relationship_mode, p_rhythm public.rhythm)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  with h as (
    select uq.status, uq.shown_at, uq.answered_at, uq.skip_count, uq.return_after
    from public.user_questions uq
    join public.questions q on q.id = uq.question_id
    where uq.user_id = p_user and q.mode = p_mode
  ),
  answered as (
    select (coalesce(answered_at, shown_at) at time zone 'Europe/Berlin') as at
    from h where status = 'answered'
  ),
  facts as (
    select
      (now() at time zone 'Europe/Berlin')::date as today,
      exists (select 1 from h where status = 'open') as has_open,
      exists (
        select 1 from h
        where status = 'skipped' and skip_count <= 2 and return_after is not null and return_after <= now()
      ) as has_return,
      (select count(*) from public.questions q where q.mode = p_mode) > (select count(*) from h) as has_fresh,
      (select max(at)::date from answered) as last_day,
      (select count(*) from answered
        where date_trunc('week', at) = date_trunc('week', now() at time zone 'Europe/Berlin')) as this_week
  )
  select has_open or (
    (has_return or has_fresh) and (
      last_day is null or case p_rhythm
        when 'daily' then today - last_day >= 1
        when 'every_2_days' then today - last_day >= 2
        when 'three_per_week' then today - last_day >= 2 and this_week < 3
        when 'weekly' then today - last_day >= 7
      end
    )
  )
  from facts;
$$;

revoke execute on function public.question_waiting_today(uuid, public.relationship_mode, public.rhythm)
  from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Shared secret of cron and Edge Function, stored in Supabase Vault as "reminder_cron_secret".
-- ---------------------------------------------------------------------------
create function public.reminder_secret_ok(p_secret text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return coalesce(length(p_secret), 0) >= 32 and exists (
    select 1 from vault.decrypted_secrets
    where name = 'reminder_cron_secret' and decrypted_secret = p_secret
  );
end;
$$;

revoke execute on function public.reminder_secret_ok(text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- claim_due_reminders: called by the Edge Function every 15 minutes.
-- 1. Switches reminders off after three ignored ones (24 hours after the third) and forgets the devices.
-- 2. Picks users who are due, marks them as reminded and returns their devices.
-- Due: switched on, consent and mode present, at least one device, local time in the 15-minute
-- window of the chosen time, a question waiting today, and the last reminder at least one rhythm
-- step ago (at most one reminder per due question; never twice a day).
-- ---------------------------------------------------------------------------
create function public.claim_due_reminders(p_secret text)
returns table (subscription_id uuid, endpoint text, p256dh text, auth text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.reminder_secret_ok(p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  with off as (
    update public.profiles
    set reminder_enabled = false
    where reminder_enabled and missed_reminders >= 3 and last_reminder_at < now() - interval '24 hours'
    returning user_id
  )
  delete from public.push_subscriptions s using off where s.user_id = off.user_id;

  return query
  with candidates as (
    select p.user_id, p.reminder_timezone as tz
    from public.profiles p
    join public.relationships r on r.user_id = p.user_id
    join pg_catalog.pg_timezone_names z on z.name = p.reminder_timezone
    where p.reminder_enabled
      and p.consented_at is not null
      and p.missed_reminders < 3
      and exists (select 1 from public.push_subscriptions s where s.user_id = p.user_id)
      and ((now() at time zone p.reminder_timezone)::time - p.reminder_time) >= interval '0'
      and ((now() at time zone p.reminder_timezone)::time - p.reminder_time) < interval '15 minutes'
      and (
        p.last_reminder_at is null
        or (now() at time zone p.reminder_timezone)::date - (p.last_reminder_at at time zone p.reminder_timezone)::date
          >= case p.rhythm when 'daily' then 1 when 'every_2_days' then 2 when 'three_per_week' then 2 else 7 end
      )
      and public.question_waiting_today(p.user_id, r.mode, p.rhythm)
    for update of p skip locked
  ),
  claimed as (
    update public.profiles p
    set last_reminder_at = now(), missed_reminders = p.missed_reminders + 1
    from candidates c
    where p.user_id = c.user_id
    returning p.user_id
  )
  select s.id, s.endpoint, s.p256dh, s.auth
  from public.push_subscriptions s
  join claimed c on c.user_id = s.user_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- record_reminder_results: delivered devices get last_success_at, gone ones (404/410) are deleted.
-- ---------------------------------------------------------------------------
create function public.record_reminder_results(p_secret text, p_delivered uuid[], p_gone uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.reminder_secret_ok(p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.push_subscriptions set last_success_at = now() where id = any(p_delivered);
  delete from public.push_subscriptions where id = any(p_gone);
end;
$$;

-- The Edge Function calls these with the public anon key; the secret is the real check.
revoke execute on function public.claim_due_reminders(text) from public, authenticated;
revoke execute on function public.record_reminder_results(text, uuid[], uuid[]) from public, authenticated;
grant execute on function public.claim_due_reminders(text) to anon;
grant execute on function public.record_reminder_results(text, uuid[], uuid[]) to anon;
