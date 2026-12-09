import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { pendingRoundCheck } from "./selection";

export type RoundCheck = { round: number; themes: string[]; userQuestionId: string };

/** Themes of a round in self mode (for the round check choice and its validation). */
export async function themesOfSelfRound(supabase: SupabaseClient, round: number): Promise<string[]> {
  const { data } = await supabase.from("questions").select("category").eq("mode", "self").eq("round", round);
  return [...new Set((data ?? []).map((q) => q.category as string))].sort();
}

/** The round check that is due for this user (self mode), or null. */
export async function getPendingRoundCheck(
  supabase: SupabaseClient,
  userId: string,
): Promise<RoundCheck | null> {
  const [{ data: questions }, { data: history }, { data: checks }] = await Promise.all([
    supabase.from("questions").select("id, round, category").eq("mode", "self"),
    supabase.from("user_questions").select("id, question_id, shown_at").eq("user_id", userId),
    supabase.from("feedback").select("answers").eq("type", "round"),
  ]);
  if (!questions || !history) return null;

  const shown = new Set(history.map((h) => h.question_id as number));
  const checked = new Set((checks ?? []).map((c) => Number((c.answers as { round?: number }).round)));
  const round = pendingRoundCheck(questions, shown, checked);
  if (round === null) return null;

  const roundIds = new Set(questions.filter((q) => q.round === round).map((q) => q.id));
  const last = history
    .filter((h) => roundIds.has(h.question_id))
    .sort((a, b) => String(b.shown_at).localeCompare(String(a.shown_at)))[0];
  if (!last) return null;
  const themes = [...new Set(questions.filter((q) => q.round === round).map((q) => q.category as string))].sort();
  return { round, themes, userQuestionId: last.id };
}
