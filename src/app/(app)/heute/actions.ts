"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { cleanAnswers, returnDaysFor, SKIP_REASONS, type FeedbackType, type SkipReason } from "@/lib/feedback";

const MAX_TEXT = 5000;
const clean = (v: unknown) => (typeof v === "string" ? v.slice(0, MAX_TEXT) : "");

type Result = { ok: boolean };

/** Saves note and result. RLS makes sure the user_question belongs to the caller. */
export async function saveReflection(input: {
  userQuestionId: string;
  note?: string;
  result?: string;
}): Promise<Result> {
  const { supabase } = await requireUser();
  const row: Record<string, unknown> = {
    user_question_id: input.userQuestionId,
    updated_at: new Date().toISOString(),
  };
  if (input.note !== undefined) row.note = clean(input.note);
  if (input.result !== undefined) row.result = clean(input.result);
  const { error } = await supabase.from("reflections").upsert(row, { onConflict: "user_question_id" });
  return { ok: !error };
}

/** Saves the texts and marks today's question as answered. */
export async function completeQuestion(input: {
  userQuestionId: string;
  note: string;
  result: string;
}): Promise<Result> {
  const saved = await saveReflection(input);
  if (!saved.ok) return saved;
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("user_questions")
    .update({ status: "answered", answered_at: new Date().toISOString() })
    .eq("id", input.userQuestionId)
    .eq("status", "open");
  revalidatePath("/heute");
  return { ok: !error };
}

// ---------------------------------------------------------------------------
// Skipping and feedback
// ---------------------------------------------------------------------------


export async function skipQuestion(input: {
  userQuestionId: string;
  reason: SkipReason;
  ownReason?: string;
}): Promise<Result> {
  if (!SKIP_REASONS.some((r) => r.value === input.reason)) return { ok: false };
  const { supabase } = await requireUser();

  const { data: row } = await supabase
    .from("user_questions")
    .select("skip_count, status")
    .eq("id", input.userQuestionId)
    .maybeSingle();
  if (!row || row.status !== "open") return { ok: false };

  const own = clean(input.ownReason).trim().slice(0, 500);
  const now = new Date();
  const returnAfter = new Date(now.getTime() + returnDaysFor(input.reason) * 86_400_000);
  const { error } = await supabase
    .from("user_questions")
    .update({
      status: "skipped",
      skip_reason: input.reason === "other" && own ? `other: ${own}` : input.reason,
      skip_count: row.skip_count + 1,
      skipped_at: now.toISOString(),
      return_after: returnAfter.toISOString(),
    })
    .eq("id", input.userQuestionId)
    .eq("status", "open");
  revalidatePath("/heute");
  return { ok: !error };
}

const FEEDBACK_TYPES: FeedbackType[] = ["question", "conversation", "self"];

export async function saveFeedback(input: {
  userQuestionId: string;
  type: FeedbackType;
  answers: Record<string, unknown>;
}): Promise<Result> {
  if (!FEEDBACK_TYPES.includes(input.type)) return { ok: false };
  const answers = cleanAnswers(input.type, input.answers ?? {});
  if (!answers) return { ok: false };
  const { supabase } = await requireUser();
  const { error } = await supabase.from("feedback").upsert(
    {
      user_question_id: input.userQuestionId,
      type: input.type,
      answers,
      created_at: new Date().toISOString(),
    },
    { onConflict: "user_question_id,type" },
  );
  revalidatePath("/heute");
  return { ok: !error };
}
