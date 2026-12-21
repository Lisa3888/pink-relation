"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { cleanAnswers, returnDaysFor, SKIP_REASONS, type FeedbackType, type SkipReason } from "@/lib/feedback";
import { themesOfSelfRound } from "@/lib/round-check";
import { answeredAtFor, dayKey, daysBetween, SET_ASIDE } from "@/lib/selection";
import { getSetup } from "@/lib/setup";
import { getToday, usedEarlyToday } from "@/lib/today";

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

/**
 * Saves the texts and marks the question as answered, for the day it was shown (docs/nachholen.md).
 * No revalidatePath here: in this Next version any revalidation re-renders the current page at once,
 * /heute would switch to "Für heute bist du fertig" and drop the rating step. The page is refreshed
 * by finishRating() when the user taps "Weiter". If the app is closed on the rating step, the answer
 * is already stored and /heute shows "fertig" on the next visit (dynamic page, no client cache).
 */
export async function completeQuestion(input: {
  userQuestionId: string;
  note: string;
  result: string;
}): Promise<Result> {
  const saved = await saveReflection(input);
  if (!saved.ok) return saved;
  const { supabase } = await requireUser();
  const { data: row } = await supabase
    .from("user_questions")
    .select("shown_at")
    .eq("id", input.userQuestionId)
    .maybeSingle();
  if (!row) return { ok: false };
  const { error } = await supabase
    .from("user_questions")
    .update({ status: "answered", answered_at: answeredAtFor(new Date(row.shown_at), new Date()).toISOString() })
    .eq("id", input.userQuestionId)
    .eq("status", "open");
  return { ok: !error };
}

// ---------------------------------------------------------------------------
// Open question from an earlier day, continue early (milestone K1, docs/nachholen.md)
// ---------------------------------------------------------------------------

/**
 * "Zur nächsten Frage": with any text the open question counts as answered for the day it was shown,
 * without text it returns after 3 days (not a skip). Only for questions from an earlier day.
 */
export async function setAside(input: { userQuestionId: string; note: string; result: string }): Promise<Result> {
  const { supabase } = await requireUser();
  const now = new Date();
  const { data: row } = await supabase
    .from("user_questions")
    .select("shown_at, status")
    .eq("id", input.userQuestionId)
    .maybeSingle();
  if (!row || row.status !== "open" || daysBetween(new Date(row.shown_at), now) < 1) return { ok: false };

  if (clean(input.note).trim() || clean(input.result).trim()) {
    const done = await completeQuestion(input);
    if (!done.ok) return done;
  } else {
    const { error } = await supabase
      .from("user_questions")
      .update({
        status: "skipped",
        skip_reason: SET_ASIDE,
        skipped_at: now.toISOString(),
        return_after: new Date(now.getTime() + returnDaysFor("more_time") * 86_400_000).toISOString(),
      })
      .eq("id", input.userQuestionId)
      .eq("status", "open");
    if (error) return { ok: false };
  }
  revalidatePath("/heute");
  revalidatePath("/verlauf");
  return { ok: true };
}

/** "Heute schon weitermachen": opens the next question now, once per calendar day. */
export async function continueToday(): Promise<Result> {
  const { supabase, userId } = await requireUser();
  const setup = await getSetup(supabase, userId);
  if (!setup) return { ok: false };
  if (!(await usedEarlyToday(supabase, userId))) {
    const { error } = await supabase
      .from("profiles")
      .update({ early_next_on: dayKey(new Date()) })
      .eq("user_id", userId);
    if (error) return { ok: false };
    await getToday(supabase, userId, setup.mode, setup.rhythm, { early: true });
  }
  revalidatePath("/heute");
  return { ok: true };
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

/**
 * No revalidatePath: it would re-render the current page, and the reminder card about the last
 * conversation sits above a question that may be on its rating step. Callers refresh when it is safe.
 */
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
  const cleaned = cleanAnswers(input.type, raw, { themes });
  if (!cleaned) return { ok: false };
  let answers = cleaned;
  if (input.type === "conversation" && cleaned.discussed) {
    // Keep the reminder days and note the day of the answer (reminder logic, docs/feedback.md).
    const { data: prev } = await supabase
      .from("feedback")
      .select("answers")
      .eq("user_question_id", input.userQuestionId)
      .eq("type", "conversation")
      .maybeSingle();
    const reminded = (prev?.answers as { reminded?: unknown } | undefined)?.reminded;
    answers = { ...cleaned, on: dayKey(new Date()), ...(Array.isArray(reminded) ? { reminded } : {}) };
  }
  const { error } = await supabase.from("feedback").upsert(
    {
      user_question_id: input.userQuestionId,
      type: input.type,
      answers,
      created_at: new Date().toISOString(),
    },
    { onConflict: "user_question_id,type" },
  );
  return { ok: !error };
}

// ---------------------------------------------------------------------------
// Lean feedback after each question (S2)
// ---------------------------------------------------------------------------

/**
 * Ends the rating step ("Weiter", with or without a number): saves rating 1-5 (optional, meaning
 * depends on depth) and, in partner mode, one sentence (optional), then refreshes /heute and /verlauf.
 */
export async function finishRating(input: {
  userQuestionId: string;
  rating: number | null;
  insight?: string;
}): Promise<Result> {
  const rating =
    typeof input.rating === "number" && Number.isInteger(input.rating) && input.rating >= 1 && input.rating <= 5
      ? input.rating
      : null;
  const { supabase } = await requireUser();
  if (rating !== null) {
    const { error: uqError } = await supabase
      .from("user_questions")
      .update({ rating })
      .eq("id", input.userQuestionId);
    if (uqError) return { ok: false };
  }

  const insight = clean(input.insight).trim().slice(0, 300);
  if (insight) {
    const row = { user_question_id: input.userQuestionId, insight, updated_at: new Date().toISOString() };
    const { error } = await supabase.from("reflections").upsert(row, { onConflict: "user_question_id" });
    if (error) return { ok: false };
  }
  // Only now: shows "Für heute bist du fertig" and keeps the history current.
  revalidatePath("/heute");
  revalidatePath("/verlauf");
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
