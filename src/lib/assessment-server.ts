import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { pendingAssessment, type AssessmentAnswers, type AssessmentKind } from "./assessment";

export type StoredAssessment = { kind: AssessmentKind; answers: AssessmentAnswers; created_at: string };

export async function getAssessmentConsent(supabase: SupabaseClient, userId: string): Promise<boolean | null> {
  const { data } = await supabase.from("profiles").select("assessment_consent").eq("user_id", userId).maybeSingle();
  return (data?.assessment_consent as boolean | null | undefined) ?? null;
}

export async function getAssessments(supabase: SupabaseClient, userId: string): Promise<StoredAssessment[]> {
  const { data } = await supabase
    .from("assessments")
    .select("kind, answers, created_at")
    .eq("user_id", userId)
    .order("created_at");
  return (data ?? []) as StoredAssessment[];
}

/** Which self-assessment is due now (self mode), or null. */
export async function getPendingAssessment(supabase: SupabaseClient, userId: string) {
  const [consent, assessments, { data: selfQuestions }, { data: history }] = await Promise.all([
    getAssessmentConsent(supabase, userId),
    getAssessments(supabase, userId),
    supabase.from("questions").select("id").eq("mode", "self").eq("phase", "basis"),
    supabase.from("user_questions").select("question_id, status").eq("user_id", userId),
  ]);
  const selfIds = new Set((selfQuestions ?? []).map((q) => q.id));
  const done = (history ?? []).filter((h) => selfIds.has(h.question_id) && h.status !== "open").length;
  return pendingAssessment({ consent, existing: new Set(assessments.map((a) => a.kind)), done });
}
