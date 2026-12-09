"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";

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
