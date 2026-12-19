import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isReminderTime, isTimeZone, parseSubscription } from "./reminder";

export type ReminderInput = { subscription: unknown; time: unknown; timeZone: unknown };

/** Stores this device and switches reminders on for the user. */
export async function enableReminderFor(
  supabase: SupabaseClient,
  userId: string,
  input: ReminderInput,
): Promise<{ ok: boolean }> {
  const sub = parseSubscription(input.subscription);
  if (!sub || !isReminderTime(input.time) || !isTimeZone(input.timeZone)) {
    console.error("[reminder] invalid input", { subscription: !!sub, time: isReminderTime(input.time), timeZone: isTimeZone(input.timeZone) });
    return { ok: false };
  }
  const { error: subError } = await supabase.rpc("save_my_push_subscription", {
    p_endpoint: sub.endpoint,
    p_p256dh: sub.p256dh,
    p_auth: sub.auth,
  });
  if (subError) {
    console.error("[reminder] save_my_push_subscription failed", subError.code, subError.message);
    return { ok: false };
  }
  const { error } = await supabase
    .from("profiles")
    .update({
      reminder_enabled: true,
      reminder_time: input.time,
      reminder_timezone: input.timeZone,
      missed_reminders: 0,
    })
    .eq("user_id", userId);
  if (error) console.error("[reminder] profile update failed", error.code, error.message);
  return { ok: !error };
}

/** Opening /heute counts as reacting to a reminder (docs/erinnerungen.md). */
export async function resetMissedReminders(supabase: SupabaseClient, userId: string) {
  await supabase.from("profiles").update({ missed_reminders: 0 }).eq("user_id", userId).gt("missed_reminders", 0);
}
