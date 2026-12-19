import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Mode, Rhythm } from "./constants";
import {
  decideToday,
  needsCheckIn,
  orderQuestions,
  randomThemeOrders,
  spiralOrder,
  type HistoryItem,
  type ThemeOrders,
} from "./selection";

export type Question = {
  id: number;
  category: string;
  text: string;
  tip: string;
  position: number;
  round: number | null;
  depth: string | null;
  impulses: string[];
};

export type TodayView =
  | {
      kind: "question";
      userQuestionId: string;
      question: Question;
      note: string;
      result: string;
      /** Ask gently before showing the question (after repeated or hard skips). */
      checkIn: boolean;
    }
  | { kind: "wait"; nextDue: Date; last: LastQuestion | null }
  | { kind: "done"; last: LastQuestion | null };

export type LastQuestion = {
  userQuestionId: string;
  question: Question;
  note: string;
  result: string;
  /** Feedback already given (or dismissed), by type. */
  feedback: Partial<Record<"question" | "conversation" | "self" | "round", Record<string, unknown>>>;
};

const HISTORY_COLUMNS =
  "id, question_id, status, shown_at, answered_at, skipped_at, skip_reason, skip_count, return_after";

/** Works out today's question for the user and records it as shown. */
export async function getToday(
  supabase: SupabaseClient,
  userId: string,
  mode: Mode,
  rhythm: Rhythm,
): Promise<TodayView> {
  const [{ data: questions, error: qErr }, { data: history, error: hErr }] = await Promise.all([
    supabase
      .from("questions")
      .select("id, category, text, tip, position, round, depth, impulses")
      .eq("mode", mode)
      .eq("phase", "basis"),
    supabase.from("user_questions").select(HISTORY_COLUMNS).eq("user_id", userId),
  ]);
  if (qErr || hErr || !questions) throw new Error("Could not load questions or history");

  const byId = new Map((questions as Question[]).map((q) => [q.id, q]));
  // Only history for this mode's questions counts.
  const rows = (history ?? []).filter((h) => byId.has(h.question_id)) as (HistoryItem & { id: string })[];
  const decision = decideToday({
    ordered:
      mode === "self"
        ? spiralOrder(questions as Question[], await getThemeOrders(supabase, userId, questions as Question[]))
        : orderQuestions(questions as Question[], userId),
    history: rows,
    rhythm,
    now: new Date(),
  });

  if (decision.kind === "done" || decision.kind === "wait") {
    const lastId =
      decision.kind === "wait"
        ? decision.lastQuestionId
        : [...rows]
            .filter((r) => r.status === "answered")
            .sort((a, b) => (b.answered_at ?? "").localeCompare(a.answered_at ?? ""))[0]?.question_id;
    const lastRow = rows.find((r) => r.question_id === lastId);
    const last = lastRow ? await loadLast(supabase, lastRow.id, byId.get(lastRow.question_id)!) : null;
    return decision.kind === "wait"
      ? { kind: "wait", nextDue: decision.nextDue, last }
      : { kind: "done", last };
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
    checkIn: needsCheckIn(rows),
  };
}

/** Loads the user's stored theme order per round, creating it once if missing. */
async function getThemeOrders(
  supabase: SupabaseClient,
  userId: string,
  questions: Question[],
): Promise<ThemeOrders> {
  const read = async () => {
    const { data } = await supabase.from("theme_orders").select("round, themes").eq("user_id", userId);
    return Object.fromEntries((data ?? []).map((r) => [r.round, r.themes as string[]])) as ThemeOrders;
  };
  const stored = await read();
  const fresh = randomThemeOrders(questions);
  const missing = Object.keys(fresh)
    .map(Number)
    .filter((round) => !stored[round]);
  if (!missing.length) return stored;

  // ignoreDuplicates: a parallel request may have stored the order already; the first one wins.
  await supabase.from("theme_orders").upsert(
    missing.map((round) => ({ user_id: userId, round, themes: fresh[round] })),
    { onConflict: "user_id,round", ignoreDuplicates: true },
  );
  const after = await read();
  for (const round of missing) after[round] ??= fresh[round];
  return after;
}

async function loadLast(
  supabase: SupabaseClient,
  userQuestionId: string,
  question: Question,
): Promise<LastQuestion> {
  const [{ data: refl }, { data: fb }] = await Promise.all([
    supabase.from("reflections").select("note, result").eq("user_question_id", userQuestionId).maybeSingle(),
    supabase.from("feedback").select("type, answers").eq("user_question_id", userQuestionId),
  ]);
  const feedback: LastQuestion["feedback"] = {};
  for (const f of fb ?? []) feedback[f.type as keyof LastQuestion["feedback"]] = f.answers;
  return { userQuestionId, question, note: refl?.note ?? "", result: refl?.result ?? "", feedback };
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
