import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Mode, Rhythm } from "./constants";
import { decideToday, orderQuestions, type HistoryItem } from "./selection";

export type Question = { id: number; category: string; text: string; tip: string; position: number };

export type TodayView =
  | {
      kind: "question";
      userQuestionId: string;
      question: Question;
      note: string;
      result: string;
    }
  | { kind: "wait"; nextDue: Date; last: { userQuestionId: string; question: Question; result: string } | null }
  | { kind: "done" };

const HISTORY_COLUMNS = "id, question_id, status, shown_at, answered_at, skip_count, return_after";

/** Works out today's question for the user and records it as shown. */
export async function getToday(
  supabase: SupabaseClient,
  userId: string,
  mode: Mode,
  rhythm: Rhythm,
): Promise<TodayView> {
  const [{ data: questions, error: qErr }, { data: history, error: hErr }] = await Promise.all([
    supabase.from("questions").select("id, category, text, tip, position").eq("mode", mode),
    supabase.from("user_questions").select(HISTORY_COLUMNS).eq("user_id", userId),
  ]);
  if (qErr || hErr || !questions) throw new Error("Could not load questions or history");

  const byId = new Map((questions as Question[]).map((q) => [q.id, q]));
  // Only history for this mode's questions counts.
  const rows = (history ?? []).filter((h) => byId.has(h.question_id)) as (HistoryItem & { id: string })[];
  const decision = decideToday({
    ordered: orderQuestions(questions as Question[], userId),
    history: rows,
    rhythm,
    now: new Date(),
  });

  if (decision.kind === "done") return { kind: "done" };

  if (decision.kind === "wait") {
    const lastRow = rows.find((r) => r.question_id === decision.lastQuestionId);
    let last = null;
    if (lastRow) {
      const { data: refl } = await supabase
        .from("reflections")
        .select("result")
        .eq("user_question_id", lastRow.id)
        .maybeSingle();
      last = { userQuestionId: lastRow.id, question: byId.get(lastRow.question_id)!, result: refl?.result ?? "" };
    }
    return { kind: "wait", nextDue: decision.nextDue, last };
  }

  const userQuestionId = await markShown(supabase, userId, decision.kind, decision.questionId, rows);
  const { data: refl } = await supabase
    .from("reflections")
    .select("note, result")
    .eq("user_question_id", userQuestionId)
    .maybeSingle();

  return {
    kind: "question",
    userQuestionId,
    question: byId.get(decision.questionId)!,
    note: refl?.note ?? "",
    result: refl?.result ?? "",
  };
}

async function markShown(
  supabase: SupabaseClient,
  userId: string,
  kind: "current" | "new" | "return",
  questionId: number,
  rows: (HistoryItem & { id: string })[],
): Promise<string> {
  const existing = rows.find((r) => r.question_id === questionId);
  if (kind === "current" && existing) return existing.id;

  if (kind === "return" && existing) {
    const { error } = await supabase
      .from("user_questions")
      .update({ status: "open", shown_at: new Date().toISOString(), return_after: null })
      .eq("id", existing.id);
    if (error) throw new Error("Could not reopen question");
    return existing.id;
  }

  const { data, error } = await supabase
    .from("user_questions")
    .insert({ user_id: userId, question_id: questionId })
    .select("id")
    .single();
  if (data) return data.id;

  // Parallel request already inserted it (unique user_id + question_id).
  if (error?.code === "23505") {
    const { data: again } = await supabase
      .from("user_questions")
      .select("id")
      .eq("user_id", userId)
      .eq("question_id", questionId)
      .single();
    if (again) return again.id;
  }
  throw new Error("Could not record shown question");
}

/** "morgen", "am Freitag, 11. Dezember" (Europe/Berlin). */
export function formatNextDue(date: Date, now = new Date()): string {
  const key = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
  if (key(date) <= key(now)) return "bald";
  const tomorrow = new Date(now.getTime() + 86_400_000);
  if (key(date) === key(tomorrow)) return "morgen";
  return (
    "am " +
    date.toLocaleDateString("de-DE", {
      timeZone: "Europe/Berlin",
      weekday: "long",
      day: "numeric",
      month: "long",
    })
  );
}
