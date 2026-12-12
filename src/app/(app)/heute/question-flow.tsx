"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { HelpPills } from "@/components/help-pills";
import { ShareQuestion } from "@/components/share-question";
import type { Mode } from "@/lib/constants";
import { OptionButton } from "@/components/options";
import { SKIP_REASONS, type SkipReason } from "@/lib/feedback";
import { ratingPrompt } from "@/lib/rating";
import { completeQuestion, markOpened, saveRating, saveReflection, skipQuestion } from "./actions";

type Props = {
  userQuestionId: string;
  mode: Mode;
  question: { id: number; text: string; tip: string; depth: string | null; impulses: string[] };
  initialNote: string;
  initialResult: string;
};

const RESULT_PROMPT: Record<Mode, string> = {
  self: "Was nimmst du für dich mit?",
  partner: "Was ist dir klar geworden, und was möchtest du ansprechen?",
};

export function QuestionFlow({ userQuestionId, mode, question, initialNote, initialResult }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<"question" | "result" | "skip" | "rating">("question");
  const [rating, setRating] = useState<number | null>(null);
  const [insight, setInsight] = useState("");
  const [intention, setIntention] = useState("");
  const [reason, setReason] = useState<SkipReason | null>(null);
  const [ownReason, setOwnReason] = useState("");
  const [note, setNote] = useState(initialNote);
  const [result, setResult] = useState(initialResult);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const fail = () => setError("Das hat leider nicht geklappt. Bitte versuch es noch einmal.");

  function next() {
    setError(null);
    startTransition(async () => {
      const r = await saveReflection({ userQuestionId, note });
      if (r.ok) setStep("result");
      else fail();
    });
  }

  function finish() {
    setError(null);
    startTransition(async () => {
      const r = await completeQuestion({ userQuestionId, note, result });
      if (r.ok) setStep("rating");
      else fail();
    });
  }

  function saveFeedbackAndContinue() {
    setError(null);
    startTransition(async () => {
      // Optional: tapping "Weiter" without choosing is fine.
      if (rating !== null || insight || intention) {
        const r = await saveRating({ userQuestionId, rating, insight, intention });
        if (!r.ok) return fail();
      }
      router.refresh();
    });
  }

  if (step === "rating") {
    const prompt = ratingPrompt(question.depth);
    return (
      <section className="flex flex-1 flex-col">
        <p className="text-sm font-medium text-tanne">Danke für deine Zeit.</p>
        <p className="mt-6 text-xs text-gray-500">Eine Zahl reicht. Es gibt keine richtige Antwort.</p>
        <p className="mt-1 text-base font-medium">{prompt}</p>
        <div role="radiogroup" aria-label={`${prompt} 1 bis 5`} className="mt-3 flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              onClick={() => setRating(n)}
              className={`h-12 min-w-11 flex-1 rounded-xl border text-base ${
                rating === n ? "border-salbei bg-salbei-leise font-semibold text-tanne" : "border-gray-200 bg-white"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-gray-500">
          <span>wenig</span>
          <span>sehr</span>
        </div>
        {rating !== null && (
          <>
            <label htmlFor="insight" className="mt-6 text-sm font-medium">
              Was ist mir klar geworden? <span className="font-normal text-gray-500">(freiwillig)</span>
            </label>
            <input
              id="insight"
              value={insight}
              onChange={(e) => setInsight(e.target.value)}
              maxLength={300}
              placeholder="Ein Satz reicht."
              className="mt-2 min-h-11 rounded-full border border-gray-200 bg-white px-4 text-base outline-none focus:border-salbei"
            />
          </>
        )}
        {question.depth === "Handeln" && (
          <>
            <label htmlFor="intention" className="mt-6 text-sm font-medium">
              Was nehme ich mir vor? <span className="font-normal text-gray-500">(freiwillig)</span>
            </label>
            <textarea
              id="intention"
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              rows={2}
              maxLength={1000}
              className="mt-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-base outline-none focus:border-salbei"
            />
          </>
        )}
        {error && <p className="mt-4 text-sm text-red-600" role="alert">! {error}</p>}
        <button type="button" className="btn-primary mt-8" onClick={saveFeedbackAndContinue} disabled={pending}>
          {pending ? "Einen Moment …" : "Weiter"}
        </button>
      </section>
    );
  }

  function skip() {
    if (!reason) return;
    setError(null);
    startTransition(async () => {
      if (note) await saveReflection({ userQuestionId, note });
      const r = await skipQuestion({ userQuestionId, reason, ownReason });
      if (r.ok) router.refresh();
      else fail();
    });
  }

  if (step === "skip") {
    return (
      <section className="flex flex-1 flex-col">
        <p className="text-sm text-gray-700">Frage überspringen</p>
        <h1 className="mt-3 font-display text-2xl leading-snug text-tanne">
          Das ist völlig in Ordnung. Magst du sagen, warum?
        </h1>
        <p className="mt-3 text-sm text-gray-700">
          Die Frage geht nicht verloren. Sie kommt später wieder, wenn es besser passt.
        </p>
        <div className="mt-6 flex flex-col gap-2" role="radiogroup">
          {SKIP_REASONS.map((r) => (
            <OptionButton key={r.value} selected={reason === r.value} onClick={() => setReason(r.value)}>
              {r.label}
            </OptionButton>
          ))}
        </div>
        {reason === "too_hard" && (
          <p className="mt-3 rounded-2xl bg-salbei-leise px-4 py-3 text-sm leading-relaxed">
            Danke, dass du auf dich achtest. Wenn dich das Thema gerade sehr belastet, findest du
            auf der{" "}
            <Link href="/hilfe" className="text-tanne underline underline-offset-4">
              Hilfeseite
            </Link>{" "}
            Menschen, die dir zuhören.
          </p>
        )}
        {reason === "other" && (
          <textarea
            aria-label="Dein Grund"
            value={ownReason}
            onChange={(e) => setOwnReason(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Dein Grund (freiwillig)"
            className="mt-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-base outline-none focus:border-salbei"
          />
        )}
        {error && <p className="mt-4 text-sm text-tanne" role="alert">{error}</p>}
        <button type="button" className="btn-primary mt-8" onClick={skip} disabled={pending || !reason}>
          {pending ? "Einen Moment …" : "Überspringen"}
        </button>
        <button type="button" className="btn-quiet mt-2" onClick={() => setStep("question")} disabled={pending}>
          Zurück zur Frage
        </button>
      </section>
    );
  }

  if (step === "question") {
    return (
      <section className="flex flex-1 flex-col">
        <p className="text-sm text-gray-700">Deine Frage für heute</p>
        <h1 className="mt-3 font-display text-2xl leading-snug text-tanne sm:text-3xl">
          {question.text}
        </h1>
        <HelpPills
          tip={question.tip}
          impulses={mode === "self" ? question.impulses : []}
          onOpen={(kind) => void markOpened({ userQuestionId, kind })}
        />
        {mode === "partner" && <ShareQuestion questionId={question.id} text={question.text} />}
        <label htmlFor="note" className="mt-8 text-sm font-medium">
          Deine Gedanken dazu
        </label>
        <textarea
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={6}
          maxLength={5000}
          placeholder="Schreib auf, was dir einfällt. Stichworte reichen."
          className="mt-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-base leading-relaxed outline-none focus:border-salbei"
        />
        <p className="mt-2 text-xs text-gray-500">Andere Nutzer*innen sehen das nicht.</p>
        {error && <p className="mt-4 text-sm text-tanne" role="alert">{error}</p>}
        <button type="button" className="btn-primary mt-8" onClick={next} disabled={pending}>
          {pending ? "Wird gespeichert …" : "Weiter"}
        </button>
        <button type="button" className="btn-quiet mt-2" onClick={() => setStep("skip")} disabled={pending}>
          Frage überspringen
        </button>
      </section>
    );
  }

  return (
    <section className="flex flex-1 flex-col">
      <p className="text-sm text-gray-700">Dein Ergebnis (freiwillig)</p>
      <h1 className="mt-3 font-display text-2xl leading-snug text-tanne">{RESULT_PROMPT[mode]}</h1>
      <p className="mt-3 text-sm text-gray-700">Ein Satz genügt. Du kannst das auch später ergänzen.</p>
      <textarea
        aria-label="Dein Ergebnis"
        value={result}
        onChange={(e) => setResult(e.target.value)}
        rows={4}
        maxLength={5000}
        className="mt-6 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-base leading-relaxed outline-none focus:border-salbei"
      />
      <p className="mt-2 text-xs text-gray-500">Bleibt privat.</p>
      {error && <p className="mt-4 text-sm text-tanne" role="alert">{error}</p>}
      <button type="button" className="btn-primary mt-8" onClick={finish} disabled={pending}>
        {pending ? "Wird gespeichert …" : "Abschließen"}
      </button>
      <button type="button" className="btn-quiet mt-2" onClick={() => setStep("question")} disabled={pending}>
        Zurück zur Frage
      </button>
    </section>
  );
}
