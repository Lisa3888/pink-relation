import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { needsConversationReminder } from "./feedback";
import { dayKey } from "./selection";

export type ConversationReminder = { userQuestionId: string; questionText: string };

type Row = {
  id: string;
  question_id: number;
  answered_at: string | null;
  questions: { text: string; mode: string } | { text: string; mode: string }[] | null;
};

const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

/**
 * Partner mode: reminder about the last answered question while a new one is shown
 * (docs/feedback.md). Records today as a reminder day in feedback.answers.reminded,
 * so it appears on at most two days per question. No extra table or column needed.
 */
export async function getConversationReminder(
  supabase: SupabaseClient,
  userId: string,
  currentQuestionId: number,
): Promise<ConversationReminder | null> {
  const { data } = await supabase
    .from("user_questions")
    .select("id, question_id, answered_at, questions(text, mode)")
    .eq("user_id", userId)
    .eq("status", "answered")
    .neq("question_id", currentQuestionId)
    .order("answered_at", { ascending: false })
    .limit(1);
  const last = (data as Row[] | null)?.[0];
  const question = last ? one(last.questions) : null;
  if (!last || question?.mode !== "partner") return null;

  const { data: fb } = await supabase
    .from("feedback")
    .select("answers")
    .eq("user_question_id", last.id)
    .eq("type", "conversation")
    .maybeSingle();
  const answers = (fb?.answers ?? {}) as Record<string, unknown>;
  const today = dayKey(new Date());
  if (!needsConversationReminder(answers, today)) return null;

  const days = Array.isArray(answers.reminded) ? (answers.reminded as string[]) : [];
  if (!days.includes(today)) {
    const { error } = await supabase
      .from("feedback")
      .upsert(
        { user_question_id: last.id, type: "conversation", answers: { ...answers, reminded: [...days, today] } },
        { onConflict: "user_question_id,type" },
      );
    // Without a stored day the limit could not be kept: better no reminder than an endless one.
    if (error) return null;
  }
  return { userQuestionId: last.id, questionText: question.text };
}
