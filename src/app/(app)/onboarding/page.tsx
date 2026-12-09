import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getSetup } from "@/lib/setup";
import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = { title: "Los geht’s · Pink Relation" };

export default async function OnboardingPage() {
  const { supabase, userId } = await requireUser();
  if (await getSetup(supabase, userId)) redirect("/heute");
  return (
    <main className="page">
      <OnboardingForm />
    </main>
  );
}
