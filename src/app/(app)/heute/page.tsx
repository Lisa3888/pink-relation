import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Heute · Pink Relation" };

export default async function TodayPage() {
  const { email } = await requireUser();
  return (
    <main className="page">
      <h1 className="font-serif text-3xl leading-snug text-berry">Du bist angemeldet.</h1>
      <p className="mt-4 leading-relaxed text-muted">
        Angemeldet als {email}. Hier erscheint bald deine Frage des Tages.
      </p>
    </main>
  );
}
