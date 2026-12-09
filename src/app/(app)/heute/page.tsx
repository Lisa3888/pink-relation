import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { MODES, RHYTHMS } from "@/lib/constants";
import { getSetup } from "@/lib/setup";

export const metadata: Metadata = { title: "Heute · Pink Relation" };

export default async function TodayPage() {
  const { supabase, userId } = await requireUser();
  const setup = await getSetup(supabase, userId);
  if (!setup) redirect("/onboarding");

  return (
    <main className="page">
      <h1 className="font-serif text-3xl leading-snug text-berry">Schön, dass du da bist.</h1>
      <p className="mt-4 leading-relaxed text-muted">
        {MODES.find((m) => m.value === setup.mode)?.label} ·{" "}
        {RHYTHMS.find((r) => r.value === setup.rhythm)?.label}
      </p>
      <p className="mt-4 leading-relaxed text-muted">Hier erscheint bald deine Frage des Tages.</p>
    </main>
  );
}
