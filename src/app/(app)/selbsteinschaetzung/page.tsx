import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getPendingAssessment } from "@/lib/assessment-server";
import { getRoundAssessment } from "@/lib/deepening-server";
import { getSetup } from "@/lib/setup";
import { AssessmentFlow } from "./assessment-flow";

export const metadata: Metadata = { title: "Selbsteinschätzung · Pink Relation" };

export default async function AssessmentPage() {
  const { supabase, userId } = await requireUser();
  const setup = await getSetup(supabase, userId);
  if (!setup) redirect("/onboarding");
  if (setup.mode !== "self") redirect("/heute");
  const pending = await getPendingAssessment(supabase, userId);
  // Optional one after every second round: only reached by tapping "Ja, gern" on /heute.
  const afterRound = pending ? null : await getRoundAssessment(supabase, userId);
  const kind = pending?.kind ?? afterRound?.kind;
  if (!kind) redirect("/heute");
  return (
    <main className="page">
      <AssessmentFlow kind={kind} needsConsent={pending?.needsConsent ?? false} />
    </main>
  );
}
