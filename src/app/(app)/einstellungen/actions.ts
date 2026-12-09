"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isRhythm } from "@/lib/constants";

export async function updateRhythm(rhythm: string): Promise<{ ok: boolean }> {
  if (!isRhythm(rhythm)) return { ok: false };
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update({ rhythm }).eq("user_id", userId);
  revalidatePath("/heute");
  return { ok: !error };
}

/** Deletes the account and, via cascade, every row that belongs to it. */
export async function deleteAccount(): Promise<{ ok: boolean }> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { ok: false };
  // The user no longer exists on the server: only clear the local session cookies.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/?geloescht=1");
}
