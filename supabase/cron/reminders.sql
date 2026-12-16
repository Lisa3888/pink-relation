-- Schedules the reminder Edge Function every 15 minutes (milestone N1).
-- Not a migration: run once in the Supabase SQL Editor after the migration
-- 20261216000011_reminders.sql and after deploying the function "send-reminders".
-- Replace both placeholders <...> before running. Never commit the real secret.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- 1. Shared secret (same value as the Edge Function secret REMINDER_CRON_SECRET).
--    Stored encrypted in Supabase Vault, read by cron and by the database functions.
select vault.create_secret('<REMINDER_CRON_SECRET>', 'reminder_cron_secret', 'Pink Relation: reminder cron');

-- 2. Every 15 minutes: call the Edge Function.
select cron.schedule(
  'send-reminders',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/send-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-reminder-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'reminder_cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);

-- Check:   select * from cron.job_run_details order by start_time desc limit 5;
--          select status_code, content from net._http_response order by created desc limit 5;
-- Stop:    select cron.unschedule('send-reminders');
