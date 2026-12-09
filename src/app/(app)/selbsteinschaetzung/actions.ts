"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { cleanAssessment, type AssessmentKind } from "@/lib/assessment";

const KINDS: AssessmentKind[] = ["start", "midpoint", "end"];

/** Separate, explicit consent for storing self-assessments (may be health data). */
export async function setAssessmentConsent(consent: boolean): Promise<{ ok: boolean }> {
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .update({ assessment_consent: consent, assessment_consent_at: new Date().toISOString() })
    .eq("user_id", userId);
  if (!error && !consent) {
    // Withdrawing consent removes all stored self-assessments.
    await supabase.from("assessments").delete().eq("user_id", userId);
  }
  revalidatePath("/heute");
  revalidatePath("/verlauf");
  revalidatePath("/einstellungen");
  return { ok: !error };
}

export async function saveAssessment(input: { kind: AssessmentKind; answers: unknown }): Promise<{ ok: boolean }> {
  if (!KINDS.includes(input.kind)) return { ok: false };
  const answers = cleanAssessment(input.answers);
  if (!answers) return { ok: false };
  const { supabase, userId } = await requireUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("assessment_consent")
    .eq("user_id", userId)
    .maybeSingle();
  if (profile?.assessment_consent !== true) return { ok: false };
  const { error } = await supabase
    .from("assessments")
    .upsert({ user_id: userId, kind: input.kind, answers }, { onConflict: "user_id,kind" });
  revalidatePath("/heute");
  revalidatePath("/verlauf");
  return { ok: !error };
}
