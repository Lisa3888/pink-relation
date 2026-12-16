"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isMode, isRhythm } from "@/lib/constants";
import { isReminderTime, isTimeZone } from "@/lib/reminder";
import { enableReminderFor } from "@/lib/reminder-server";

const CONSENT_VERSION = "2026-12";

export type OnboardingState = { error?: string };

export async function saveOnboarding(
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  if (formData.get("consent") !== "yes") {
    return { error: "Bitte bestätige zuerst die Einwilligung." };
  }
  const mode = formData.get("mode");
  const rhythm = formData.get("rhythm");
  if (!isMode(mode) || !isRhythm(rhythm)) {
    return { error: "Bitte wähle einen Modus und einen Rhythmus." };
  }

  // Reminder step (milestone N1): the chosen time is kept even without a subscription,
  // e.g. on an iPhone that first needs the app on the Home Screen.
  const time = formData.get("reminder_time");
  const timeZone = formData.get("reminder_timezone");
  const reminder = isReminderTime(time) && isTimeZone(timeZone) ? { reminder_time: time, reminder_timezone: timeZone } : {};

  const { supabase, userId } = await requireUser();
  const [rel, profile] = await Promise.all([
    supabase.from("relationships").upsert({ user_id: userId, mode }, { onConflict: "user_id" }),
    supabase.from("profiles").upsert(
      { user_id: userId, rhythm, consented_at: new Date().toISOString(), consent_version: CONSENT_VERSION, ...reminder },
      { onConflict: "user_id" },
    ),
  ]);
  if (rel.error || profile.error) {
    return { error: "Das hat leider nicht geklappt. Bitte versuch es noch einmal." };
  }
  const subscription = formData.get("subscription");
  if (typeof subscription === "string" && subscription) {
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(subscription);
    } catch {
      parsed = null;
    }
    // If this fails, onboarding still counts; the reminder can be switched on in the settings.
    await enableReminderFor(supabase, userId, { subscription: parsed, time, timeZone });
  }
  redirect("/heute");
}
