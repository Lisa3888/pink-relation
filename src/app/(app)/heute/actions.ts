"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { cleanAnswers, returnDaysFor, SKIP_REASONS, type FeedbackType, type SkipReason } from "@/lib/feedback";
import { themesOfSelfRound } from "@/lib/round-check";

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

const FEEDBACK_TYPES: FeedbackType[] = ["conversation", "round"];

export async function saveFeedback(input: {
  userQuestionId: string;
  type: FeedbackType;
  answers: Record<string, unknown>;
}): Promise<Result> {
  if (!FEEDBACK_TYPES.includes(input.type)) return { ok: false };
  const { supabase } = await requireUser();
  const raw = input.answers ?? {};
  const themes =
    input.type === "round" && typeof raw.round === "number" ? await themesOfSelfRound(supabase, raw.round) : [];
  const answers = cleanAnswers(input.type, raw, { themes });
  if (!answers) return { ok: false };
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

// ---------------------------------------------------------------------------
// Lean feedback after each question (S2)
// ---------------------------------------------------------------------------

/** Rating 1-5 (optional, meaning depends on depth), one sentence (optional), intention at "Handeln" (optional). */
export async function saveRating(input: {
  userQuestionId: string;
  rating: number | null;
  insight?: string;
  intention?: string;
}): Promise<Result> {
  const rating =
    typeof input.rating === "number" && Number.isInteger(input.rating) && input.rating >= 1 && input.rating <= 5
      ? input.rating
      : null;
  const { supabase } = await requireUser();
  const { error: uqError } = await supabase
    .from("user_questions")
    .update({ rating })
    .eq("id", input.userQuestionId);
  if (uqError) return { ok: false };

  const insight = clean(input.insight).trim().slice(0, 300);
  const intention = clean(input.intention).trim().slice(0, 1000);
  if (insight || intention) {
    const row: Record<string, unknown> = { user_question_id: input.userQuestionId, updated_at: new Date().toISOString() };
    if (insight) row.insight = insight;
    if (intention) row.intention = intention;
    const { error } = await supabase.from("reflections").upsert(row, { onConflict: "user_question_id" });
    if (error) return { ok: false };
  }
  revalidatePath("/heute");
  return { ok: true };
}

/** Remembers that the tip or the impulses were opened (yes/no only, no content). */
export async function markOpened(input: { userQuestionId: string; kind: "tip" | "impulses" }): Promise<Result> {
  const column = input.kind === "tip" ? "tip_opened" : input.kind === "impulses" ? "impulses_opened" : null;
  if (!column) return { ok: false };
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("user_questions")
    .update({ [column]: true })
    .eq("id", input.userQuestionId);
  return { ok: !error };
}
