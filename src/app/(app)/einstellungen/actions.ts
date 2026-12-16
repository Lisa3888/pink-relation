"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isRhythm } from "@/lib/constants";
import { isReminderTime, isTimeZone } from "@/lib/reminder";
import { enableReminderFor, type ReminderInput } from "@/lib/reminder-server";

export async function updateRhythm(rhythm: string): Promise<{ ok: boolean }> {
  if (!isRhythm(rhythm)) return { ok: false };
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update({ rhythm }).eq("user_id", userId);
  revalidatePath("/heute");
  return { ok: !error };
}

/** Deletes the account and, via cascade, every row that belongs to it. */
export async function deleteAccount(): Promise<{ ok: boolean }> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { ok: false };
  // The user no longer exists on the server: only clear the local session cookies.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/?geloescht=1");
}

/** Switches reminders on for this device (milestone N1). */
export async function enableReminder(input: ReminderInput): Promise<{ ok: boolean }> {
  const { supabase, userId } = await requireUser();
  return enableReminderFor(supabase, userId, input);
}

/** Switches reminders off for this device; off for the user when no device is left. */
export async function disableReminder(endpoint: string | null): Promise<{ ok: boolean }> {
  const { supabase, userId } = await requireUser();
  if (endpoint) {
    const { error } = await supabase.from("push_subscriptions").delete().eq("user_id", userId).eq("endpoint", endpoint);
    if (error) return { ok: false };
  }
  const { count } = await supabase
    .from("push_subscriptions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if (count === 0) {
    const { error } = await supabase
      .from("profiles")
      .update({ reminder_enabled: false, missed_reminders: 0 })
      .eq("user_id", userId);
    if (error) return { ok: false };
  }
  return { ok: true };
}

export async function updateReminderTime(time: string, timeZone: string): Promise<{ ok: boolean }> {
  if (!isReminderTime(time) || !isTimeZone(timeZone)) return { ok: false };
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .update({ reminder_time: time, reminder_timezone: timeZone })
    .eq("user_id", userId);
  return { ok: !error };
}
