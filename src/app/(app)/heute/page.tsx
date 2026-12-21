import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AnswerBlocks, ConversationAnswers } from "@/components/answer-block";
import { EvaluationCards } from "@/components/evaluation";
import { RestIllustration } from "@/components/rest-illustration";
import { ShareQuestion } from "@/components/share-question";
import { requireUser } from "@/lib/auth";
import type { Mode } from "@/lib/constants";
import { getPendingAssessment } from "@/lib/assessment-server";
import { getConversationReminder } from "@/lib/conversation-reminder";
import { getPendingRoundCheck } from "@/lib/round-check";
import { resetMissedReminders } from "@/lib/reminder-server";
import { getSetup } from "@/lib/setup";
import { getRoundAssessment } from "@/lib/deepening-server";
import { questionPrompts } from "@/lib/rating";
import { formatDay, formatNextDue, getToday, type LastQuestion } from "@/lib/today";
import { CheckIn } from "./check-in";
import { ContinueEarly } from "./continue-early";
import { NewHereCard } from "./new-here";
import { ConversationFeedback, RoundCheckForm } from "./feedback-forms";
import { QuestionFlow } from "./question-flow";
import { LastAnswer } from "./last-answer";
import { ChoosePath } from "./choose-path";
import { LookBack } from "./look-back";
import { RoundAssessmentOffer, RoundEnd } from "./round-end";

export const metadata: Metadata = { title: "Heute · Pink Relation" };

export default async function TodayPage() {
  const { supabase, userId } = await requireUser();
  const setup = await getSetup(supabase, userId);
  if (!setup) redirect("/onboarding");
  // Opening "Heute" counts as reacting to a reminder (milestone N1).
  await resetMissedReminders(supabase, userId);

  // Round check (self mode) comes before the next question; checked first so that
  // no new question is recorded as shown while the check is open.
  if (setup.mode === "self") {
    const check = await getPendingRoundCheck(supabase, userId);
    if (check) {
      return (
        <main className="page">
          <RoundCheckForm userQuestionId={check.userQuestionId} round={check.round} themes={check.themes} />
        </main>
      );
    }
    // Self-assessment at start, after 15 and after 30 questions (if consented or not asked yet).
    if (await getPendingAssessment(supabase, userId)) redirect("/selbsteinschaetzung");
  }

  const today = await getToday(supabase, userId, setup.mode, setup.rhythm);

  if (today.kind === "question") {
    // "Neu hier" card until the first question is answered or skipped (any mode).
    const { count } = await supabase
      .from("user_questions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .neq("status", "open");
    const isNew = count === 0;
    // Partner mode: gentle reminder about the last question; never blocks the new one.
    const reminder =
      setup.mode === "partner" && !today.checkIn ? await getConversationReminder(supabase, userId, today.question.id) : null;
    const flow = (
      <QuestionFlow
        key={today.userQuestionId}
        userQuestionId={today.userQuestionId}
        mode={setup.mode}
        question={today.question}
        initialNote={today.note}
        initialResult={today.result}
        openSince={today.openSince && formatDay(today.openSince)}
      />
    );
    return (
      <main className="page">
        {isNew && <NewHereCard />}
        {reminder && (
          <ConversationFeedback
            userQuestionId={reminder.userQuestionId}
            reminder={{ questionText: reminder.questionText }}
          />
        )}
        {today.checkIn ? <CheckIn>{flow}</CheckIn> : flow}
      </main>
    );
  }

  if (today.kind === "round_end") {
    return (
      <main className="page">
        <RoundEnd roundId={today.roundId} />
      </main>
    );
  }

  const last = today.last;
  if (today.kind === "choose") {
    const { choice } = today;
    const offer = !choice.first && setup.mode === "self" ? await getRoundAssessment(supabase, userId) : null;
    if (offer) {
      return (
        <main className="page">
          <RoundAssessmentOffer roundId={offer.roundId} />
        </main>
      );
    }
    const evaluation = choice.evaluation && (
      <EvaluationCards mode={setup.mode} answered={choice.answered} evaluation={choice.evaluation} />
    );
    return (
      <main className="page">
        {choice.first ? (
          <LookBack intentions={choice.intentions} assessments={choice.assessments}>
            {evaluation}
          </LookBack>
        ) : (
          evaluation
        )}
        <ChoosePath below={!!evaluation} left={choice.left} suggestion={choice.suggestion} />
        {last && <LastQuestionCard last={last} mode={setup.mode} />}
      </main>
    );
  }

  return (
    <main className="page">
      <section className="flex flex-col items-center text-center">
        <RestIllustration className="w-48" />
        <h1 className="mt-6 font-display font-bold text-3xl leading-snug text-tanne">Für heute bist du fertig.</h1>
        <p className="mt-3 leading-relaxed text-gray-700">Deine nächste Frage kommt {formatNextDue(today.nextDue)}.</p>
        {today.canContinue && <ContinueEarly />}
      </section>
      {last && <LastQuestionCard last={last} mode={setup.mode} />}
    </main>
  );
}

// Quiet card (docs/design.md): white, no shadow; own answers as answer blocks (variant C).
function LastQuestionCard({ last, mode }: { last: LastQuestion; mode: Mode }) {
  const conversation = last.feedback.conversation;
  const discussed = conversation?.discussed as string | undefined;
  const prompt = mode === "self" ? questionPrompts(mode, last.question).result : null;
  return (
    <section className="mt-12 rounded-2xl border border-gray-100 bg-white px-5 py-5">
      <p className="text-xs text-gray-500">Deine letzte Frage</p>
      <p className="mt-1.5 font-display text-lg font-bold leading-snug text-tanne">{last.question.text}</p>
      <LastAnswer
        userQuestionId={last.userQuestionId}
        note={last.note}
        result={last.result}
        resultLabel={prompt ? prompt.question : "Dein Ergebnis"}
        resultPlaceholder={prompt?.starter}
      />
      {mode === "partner" && discussed && (
        <AnswerBlocks>
          <ConversationAnswers answers={conversation} />
        </AnswerBlocks>
      )}
      {mode === "partner" && (!discussed || discussed === "not_yet") && (
        <ConversationFeedback userQuestionId={last.userQuestionId} previous={discussed} />
      )}
      {mode === "partner" && <ShareQuestion questionId={last.question.id} text={last.question.text} />}
    </section>
  );
}
