import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getSetup } from "@/lib/setup";
import { formatNextDue, getToday } from "@/lib/today";
import { QuestionFlow } from "./question-flow";
import { ResultEditor } from "./result-editor";
import { ShareQuestion } from "@/components/share-question";

export const metadata: Metadata = { title: "Heute · Pink Relation" };

export default async function TodayPage() {
  const { supabase, userId } = await requireUser();
  const setup = await getSetup(supabase, userId);
  if (!setup) redirect("/onboarding");

  const today = await getToday(supabase, userId, setup.mode, setup.rhythm);

  if (today.kind === "question") {
    return (
      <main className="page">
        <QuestionFlow
          key={today.userQuestionId}
          userQuestionId={today.userQuestionId}
          mode={setup.mode}
          question={today.question}
          initialNote={today.note}
          initialResult={today.result}
        />
      </main>
    );
  }

  if (today.kind === "done") {
    return (
      <main className="page">
        <h1 className="font-serif text-3xl leading-snug text-berry">Du hast alle Fragen beantwortet.</h1>
        <p className="mt-4 leading-relaxed text-muted">
          Danke, dass du dir die Zeit genommen hast. Deine Antworten findest du jederzeit in deinem
          Verlauf.
        </p>
      </main>
    );
  }

  return (
    <main className="page">
      <h1 className="font-serif text-3xl leading-snug text-berry">Für heute bist du fertig.</h1>
      <p className="mt-4 leading-relaxed text-muted">
        Deine nächste Frage kommt {formatNextDue(today.nextDue)}.
      </p>
      {today.last && (
        <section className="mt-10 rounded-2xl bg-blush px-5 py-5">
          <p className="text-sm text-muted">Deine letzte Frage</p>
          <p className="mt-2 font-serif text-lg leading-snug text-berry">{today.last.question.text}</p>
          {setup.mode === "partner" && (
            <ShareQuestion questionId={today.last.question.id} text={today.last.question.text} />
          )}
          <ResultEditor userQuestionId={today.last.userQuestionId} initial={today.last.result} />
        </section>
      )}
    </main>
  );
}
