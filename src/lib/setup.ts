import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Mode, Rhythm } from "./constants";

export type Setup = { mode: Mode; rhythm: Rhythm } | null;

// Returns the user's chosen mode and rhythm, or null if onboarding (incl. consent) is not finished.
export async function getSetup(supabase: SupabaseClient, userId: string): Promise<Setup> {
  const [{ data: rel }, { data: profile }] = await Promise.all([
    supabase.from("relationships").select("mode").eq("user_id", userId).maybeSingle(),
    supabase.from("profiles").select("rhythm, consented_at").eq("user_id", userId).maybeSingle(),
  ]);
  if (!rel || !profile || !profile.consented_at) return null;
  return { mode: rel.mode as Mode, rhythm: profile.rhythm as Rhythm };
}
