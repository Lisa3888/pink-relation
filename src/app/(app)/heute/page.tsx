import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShareQuestion } from "@/components/share-question";
import { requireUser } from "@/lib/auth";
import type { Mode } from "@/lib/constants";
import { getSetup } from "@/lib/setup";
import { formatNextDue, getToday, type LastQuestion } from "@/lib/today";
import { CheckIn } from "./check-in";
import { ConversationFeedback, QuestionFeedbackForm, SelfFeedbackForm } from "./feedback-forms";
import { QuestionFlow } from "./question-flow";
import { ResultEditor } from "./result-editor";

export const metadata: Metadata = { title: "Heute · Pink Relation" };

export default async function TodayPage() {
  const { supabase, userId } = await requireUser();
  const setup = await getSetup(supabase, userId);
  if (!setup) redirect("/onboarding");

  const today = await getToday(supabase, userId, setup.mode, setup.rhythm);

  if (today.kind === "question") {
    const flow = (
      <QuestionFlow
        key={today.userQuestionId}
        userQuestionId={today.userQuestionId}
        mode={setup.mode}
        question={today.question}
        initialNote={today.note}
        initialResult={today.result}
      />
    );
    return <main className="page">{today.checkIn ? <CheckIn>{flow}</CheckIn> : flow}</main>;
  }

  // Feedback right after a question, one screen at a time.
  const last = today.last;
  if (last && !last.feedback.question) {
    return (
      <main className="page">
        <QuestionFeedbackForm userQuestionId={last.userQuestionId} />
      </main>
    );
  }
  if (last && setup.mode === "self" && !last.feedback.self) {
    return (
      <main className="page">
        <SelfFeedbackForm userQuestionId={last.userQuestionId} />
      </main>
    );
  }

  return (
    <main className="page">
      {today.kind === "done" ? (
        <>
          <h1 className="font-display text-3xl leading-snug text-tanne">Du hast alle Fragen beantwortet.</h1>
          <p className="mt-4 leading-relaxed text-gray-700">
            Danke, dass du dir die Zeit genommen hast. Deine Antworten findest du jederzeit in
            deinem Verlauf.
          </p>
        </>
      ) : (
        <>
          <h1 className="font-display text-3xl leading-snug text-tanne">Für heute bist du fertig.</h1>
          <p className="mt-4 leading-relaxed text-gray-700">
            Deine nächste Frage kommt {formatNextDue(today.nextDue)}.
          </p>
        </>
      )}
      {last && <LastQuestionCard last={last} mode={setup.mode} />}
    </main>
  );
}

function LastQuestionCard({ last, mode }: { last: LastQuestion; mode: Mode }) {
  const discussed = last.feedback.conversation?.discussed as string | undefined;
  return (
    <section className="mt-10 rounded-2xl bg-salbei-leise px-5 py-5">
      <p className="text-sm text-gray-700">Deine letzte Frage</p>
      <p className="mt-2 font-display text-lg leading-snug text-tanne">{last.question.text}</p>
      {mode === "partner" && <ShareQuestion questionId={last.question.id} text={last.question.text} />}
      {mode === "partner" && (!discussed || discussed === "not_yet") && (
        <ConversationFeedback userQuestionId={last.userQuestionId} previous={discussed} />
      )}
      <ResultEditor userQuestionId={last.userQuestionId} initial={last.result} />
    </section>
  );
}
