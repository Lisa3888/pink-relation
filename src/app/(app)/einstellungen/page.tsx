import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAssessmentConsent } from "@/lib/assessment-server";
import { requireUser } from "@/lib/auth";
import { MODES } from "@/lib/constants";
import { getSetup } from "@/lib/setup";
import { AssessmentConsent } from "./assessment-consent";
import { DeleteAccount, RhythmForm } from "./settings-forms";

export const metadata: Metadata = { title: "Einstellungen · Pink Relation" };

export default async function SettingsPage() {
  const { supabase, userId, email } = await requireUser();
  const setup = await getSetup(supabase, userId);
  if (!setup) redirect("/onboarding");
  const assessmentConsent = setup.mode === "self" ? await getAssessmentConsent(supabase, userId) : null;

  return (
    <main className="page">
      <h1 className="font-display font-bold text-3xl leading-snug text-tanne">Einstellungen</h1>

      <section className="mt-10">
        <h2 className="font-bold">Wie oft möchtest du eine neue Frage bekommen?</h2>
        <div className="mt-4">
          <RhythmForm current={setup.rhythm} />
        </div>
      </section>

      {setup.mode === "self" && (
        <section className="mt-10">
          <h2 className="font-bold">Selbsteinschätzung</h2>
          <div className="mt-2">
            <AssessmentConsent consent={assessmentConsent} />
          </div>
        </section>
      )}

      <section className="mt-10 text-sm leading-relaxed text-gray-700">
        <h2 className="font-bold text-gray-700">Dein Konto</h2>
        <p className="mt-2">Angemeldet als {email}</p>
        <p>Modus: {MODES.find((m) => m.value === setup.mode)?.label}</p>
      </section>

      <section className="mt-10">
        <h2 className="font-bold">Konto löschen</h2>
        <p className="mt-2 mb-4 text-sm leading-relaxed text-gray-700">
          Du kannst dein Konto jederzeit löschen. Dabei werden alle deine Daten entfernt.
        </p>
        <DeleteAccount />
      </section>
    </main>
  );
}
