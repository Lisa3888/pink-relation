// Supabase Edge Function (Deno): sends due reminders via web push (milestone N1, docs/erinnerungen.md).
// Called by pg_cron every 15 minutes (supabase/cron/reminders.sql) with the header x-reminder-secret.
// No service_role key: the function uses the public anon key and may only call
// claim_due_reminders and record_reminder_results, which check the same secret in the database.
//
// Secrets (supabase secrets set ...): VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, REMINDER_CRON_SECRET.
// SUPABASE_URL and SUPABASE_ANON_KEY are provided by Supabase.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

// Never any content from the app in the message (docs/erinnerungen.md).
const PAYLOAD = JSON.stringify({
  title: "Pink Relation",
  body: "Deine Frage für heute wartet. Fünf Minuten genügen.",
  url: "/heute",
});

type Due = { subscription_id: string; endpoint: string; p256dh: string; auth: string };

function env(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

Deno.serve(async (req) => {
  const secret = env("REMINDER_CRON_SECRET");
  if (req.method !== "POST" || req.headers.get("x-reminder-secret") !== secret) {
    return new Response("Forbidden", { status: 403 });
  }

  webpush.setVapidDetails(env("VAPID_SUBJECT"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));
  const supabase = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.rpc("claim_due_reminders", { p_secret: secret });
  if (error) {
    console.error("claim_due_reminders failed", error.message);
    return new Response("Claim failed", { status: 500 });
  }
  const due = (data ?? []) as Due[];

  const delivered: string[] = [];
  const gone: string[] = [];
  let failed = 0;
  await Promise.all(
    due.map(async (d) => {
      try {
        await webpush.sendNotification({ endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } }, PAYLOAD, {
          TTL: 4 * 60 * 60, // a reminder older than four hours is no longer useful
          urgency: "normal",
        });
        delivered.push(d.subscription_id);
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) gone.push(d.subscription_id);
        else {
          failed++;
          // Log only the status, never the endpoint (personal data).
          console.error("push failed", status ?? (e as Error).message);
        }
      }
    }),
  );

  if (delivered.length || gone.length) {
    const { error: recordError } = await supabase.rpc("record_reminder_results", {
      p_secret: secret,
      p_delivered: delivered,
      p_gone: gone,
    });
    if (recordError) console.error("record_reminder_results failed", recordError.message);
  }

  return Response.json({ sent: delivered.length, gone: gone.length, failed });
});
