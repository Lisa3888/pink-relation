import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Mode, Rhythm } from "./constants";
import { isRoundComplete } from "./deepening";
import {
  isBaseDone,
  loadChoice,
  loadModeData,
  withIntention,
  type Choice,
  type HistoryRow,
  type Question,
} from "./deepening-server";
import { dayKey, daysBetween, decideToday, needsCheckIn, orderQuestions, randomThemeOrders, spiralOrder, type ThemeOrders } from "./selection";

export type TodayView =
  | {
      kind: "question";
      userQuestionId: string;
      question: Question;
      note: string;
      result: string;
      /** Ask gently before showing the question (after repeated or hard skips). */
      checkIn: boolean;
      /** Set if the question is still open from an earlier day (docs/nachholen.md). */
      openSince: Date | null;
    }
  /** canContinue: "Heute schon weitermachen" is possible (a question waits, not used today). */
  | { kind: "wait"; nextDue: Date; last: LastQuestion | null; canContinue: boolean }
  /** All questions of the running round are through: look back, then choose again. */
  | { kind: "round_end"; roundId: string }
  /** The 30 questions are through and no round is running. */
  | { kind: "choose"; choice: Choice; last: LastQuestion | null };

export type LastQuestion = {
  userQuestionId: string;
  question: Question;
  note: string;
  result: string;
  /** Feedback already given (or dismissed), by type. */
  feedback: Partial<Record<"question" | "conversation" | "self" | "round", Record<string, unknown>>>;
};

/** Works out today's question for the user and records it as shown. */
export async function getToday(
  supabase: SupabaseClient,
  userId: string,
  mode: Mode,
  rhythm: Rhythm,
  { early = false }: { early?: boolean } = {},
): Promise<TodayView> {
  const now = new Date();
  const data = await loadModeData(supabase, userId, mode);
  const rows = data.history;
  const byId = new Map(data.questions.map((q) => [q.id, q]));
  const running = data.rounds.find((r) => !r.completed_at);
  const baseDone = isBaseDone(data);

  // Which questions are next: the 30 base questions, then those of the running round. Without a
  // round nothing new comes; skipped questions still return by themselves.
  let ordered: Question[] = [];
  if (!baseDone) {
    const base = data.questions.filter((q) => q.phase === "basis");
    ordered =
      mode === "self" ? spiralOrder(base, await getThemeOrders(supabase, userId, base)) : orderQuestions(base, userId);
  } else if (running) {
    if (isRoundComplete(running.question_ids, rows)) return { kind: "round_end", roundId: running.id };
    ordered = running.question_ids.flatMap((id) => byId.get(id) ?? []);
  }
  const decision = decideToday({ ordered, history: rows, rhythm, now, early });

  if (decision.kind === "done" || decision.kind === "wait") {
    const lastRow = rows
      .filter((r) => r.status === "answered")
      .sort((a, b) => (b.answered_at ?? b.shown_at).localeCompare(a.answered_at ?? a.shown_at))[0];
    const last = lastRow
      ? await loadLast(supabase, lastRow.id, await withIntention(supabase, data, byId.get(lastRow.question_id)!))
      : null;
    if (decision.kind === "wait" && ordered.length) {
      const ahead = decideToday({ ordered, history: rows, rhythm, now, early: true }).kind;
      const canContinue = (ahead === "new" || ahead === "return") && !(await usedEarlyToday(supabase, userId));
      return { kind: "wait", nextDue: decision.nextDue, last, canContinue };
    }
    return { kind: "choose", choice: await loadChoice(supabase, userId, mode, data), last };
  }

  const openRow = decision.kind === "current" ? rows.find((r) => r.question_id === decision.questionId) : null;
  const shownAt = openRow ? new Date(openRow.shown_at) : now;
  const roundId = running?.question_ids.includes(decision.questionId) ? running.id : null;
  const userQuestionId = await markShown(supabase, userId, decision.kind, decision.questionId, rows, roundId);
  const { data: refl } = await supabase
    .from("reflections")
    .select("note, result")
    .eq("user_question_id", userQuestionId)
    .maybeSingle();

  return {
    kind: "question",
    userQuestionId,
    question: await withIntention(supabase, data, byId.get(decision.questionId)!),
    note: refl?.note ?? "",
    result: refl?.result ?? "",
    checkIn: needsCheckIn(rows),
    openSince: daysBetween(shownAt, now) >= 1 ? shownAt : null,
  };
}

/** "Heute schon weitermachen" was already used on this calendar day. */
export async function usedEarlyToday(supabase: SupabaseClient, userId: string): Promise<boolean> {
  const { data } = await supabase.from("profiles").select("early_next_on").eq("user_id", userId).maybeSingle();
  return data?.early_next_on === dayKey(new Date());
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
  rows: HistoryRow[],
  roundId: string | null,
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
    .insert({ user_id: userId, question_id: questionId, ...(roundId && { deepening_round_id: roundId }) })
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

/** "Montag, 21. Dezember" (Europe/Berlin). */
export const formatDay = (date: Date): string =>
  date.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", weekday: "long", day: "numeric", month: "long" });
