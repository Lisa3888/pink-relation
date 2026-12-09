"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isMode, isRhythm } from "@/lib/constants";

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

  const { supabase, userId } = await requireUser();
  const [rel, profile] = await Promise.all([
    supabase.from("relationships").upsert({ user_id: userId, mode }, { onConflict: "user_id" }),
    supabase.from("profiles").upsert(
      { user_id: userId, rhythm, consented_at: new Date().toISOString(), consent_version: CONSENT_VERSION },
      { onConflict: "user_id" },
    ),
  ]);
  if (rel.error || profile.error) {
    return { error: "Das hat leider nicht geklappt. Bitte versuch es noch einmal." };
  }
  redirect("/heute");
}
