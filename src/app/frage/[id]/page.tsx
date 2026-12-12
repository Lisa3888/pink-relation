import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public";

// Public share page: shows only the question text, no tip, no notes, no account needed.

export const metadata: Metadata = {
  title: "Eine Frage für euch · Pink Relation",
  robots: { index: false, follow: false },
};

async function loadQuestion(id: string) {
  if (!/^\d{1,9}$/.test(id)) return null;
  const { data } = await createPublicClient()
    .from("questions")
    .select("text")
    .eq("id", Number(id))
    .eq("mode", "partner")
    .maybeSingle();
  return data;
}

export default async function SharedQuestionPage({ params }: PageProps<"/frage/[id]">) {
  const { id } = await params;
  const question = await loadQuestion(id);
  if (!question) notFound();

  return (
    <main className="page justify-center">
      <p className="text-sm text-gray-700">Eine Frage für euch</p>
      <h1 className="mt-4 font-display font-bold text-3xl leading-snug text-tanne">{question.text}</h1>
      <p className="mt-8 leading-relaxed text-gray-700">
        Jemand, der dir nahesteht, möchte mit dir über diese Frage sprechen. Nimm dir einen
        Moment, bevor ihr redet. Es gibt keine richtige oder falsche Antwort.
      </p>
      <Link href="/" className="btn-quiet mt-12 self-start px-0">
        Was ist Pink Relation?
      </Link>
    </main>
  );
}
