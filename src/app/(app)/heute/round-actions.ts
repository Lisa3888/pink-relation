"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { isRoundComplete, planRound, type RoundPath } from "@/lib/deepening";
import { isBaseDone, loadModeData, poolsOf } from "@/lib/deepening-server";
import { getSetup } from "@/lib/setup";

type Result = { ok: boolean };

const PATHS: RoundPath[] = ["hakt", "alle", "wahl"];

/** Starts the next round. The server plans the questions itself; the client only names path and themes. */
export async function startRound(input: { path: RoundPath; themes: string[] }): Promise<Result> {
  if (!PATHS.includes(input.path) || !Array.isArray(input.themes)) return { ok: false };
  const { supabase, userId } = await requireUser();
  const setup = await getSetup(supabase, userId);
  if (!setup) return { ok: false };
  const data = await loadModeData(supabase, userId, setup.mode);
  if (!isBaseDone(data)) return { ok: false };

  if (data.rounds.every((r) => r.completed_at)) {
    const plan = planRound(input.path, poolsOf(data), input.themes.map(String));
    if (plan.kind !== "ready") return { ok: false };
    const { error } = await supabase.from("deepening_rounds").insert({
      user_id: userId,
      mode: setup.mode,
      number: (data.rounds.at(-1)?.number ?? 0) + 1,
      path: input.path,
      themes: plan.themes,
      question_ids: plan.questions.map((q) => q.id),
    });
    // 23505: a double tap already started it.
    if (error && error.code !== "23505") return { ok: false };
  }
  revalidatePath("/heute");
  return { ok: true };
}

/** Ends a round whose questions are through, with an optional look back. */
export async function finishRound(input: { roundId: string; reflection: string }): Promise<Result> {
  const { supabase, userId } = await requireUser();
  const setup = await getSetup(supabase, userId);
  if (!setup) return { ok: false };
  const { rounds, history } = await loadModeData(supabase, userId, setup.mode);
  const round = rounds.find((r) => r.id === input.roundId);
  if (!round || !isRoundComplete(round.question_ids, history)) return { ok: false };
  const reflection = typeof input.reflection === "string" ? input.reflection.trim().slice(0, 5000) : "";
  const { error } = await supabase
    .from("deepening_rounds")
    .update({ completed_at: new Date().toISOString(), reflection: reflection || null })
    .eq("id", round.id)
    .is("completed_at", null);
  if (error) return { ok: false };
  revalidatePath("/heute");
  revalidatePath("/verlauf");
  return { ok: true };
}

/** "Jetzt nicht": no self-assessment after this round. */
export async function declineRoundAssessment(roundId: string): Promise<Result> {
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("deepening_rounds")
    .update({ assessment_declined: true })
    .eq("id", roundId)
    .eq("user_id", userId);
  if (error) return { ok: false };
  revalidatePath("/heute");
  return { ok: true };
}
