"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { HelpTip } from "@/components/help-tip";
import { ShareQuestion } from "@/components/share-question";
import type { Mode } from "@/lib/constants";
import { completeQuestion, saveReflection } from "./actions";

type Props = {
  userQuestionId: string;
  mode: Mode;
  question: { id: number; text: string; tip: string };
  initialNote: string;
  initialResult: string;
};

const RESULT_PROMPT: Record<Mode, string> = {
  self: "Was nimmst du für dich mit?",
  partner: "Was ist dir klar geworden, und was möchtest du ansprechen?",
};

export function QuestionFlow({ userQuestionId, mode, question, initialNote, initialResult }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<"question" | "result">("question");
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
      if (r.ok) router.refresh();
      else fail();
    });
  }

  if (step === "question") {
    return (
      <section className="flex flex-1 flex-col">
        <p className="text-sm text-muted">Deine Frage für heute</p>
        <h1 className="mt-3 font-serif text-2xl leading-snug text-berry sm:text-3xl">
          {question.text}
        </h1>
        <HelpTip tip={question.tip} />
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
          className="mt-2 rounded-2xl border border-rose/50 bg-white px-4 py-3 text-base leading-relaxed outline-none focus:border-berry"
        />
        <p className="mt-2 text-xs text-muted">Nur für dich sichtbar.</p>
        {error && <p className="mt-4 text-sm text-berry" role="alert">{error}</p>}
        <button type="button" className="btn-primary mt-8" onClick={next} disabled={pending}>
          {pending ? "Wird gespeichert …" : "Weiter"}
        </button>
      </section>
    );
  }

  return (
    <section className="flex flex-1 flex-col">
      <p className="text-sm text-muted">Dein Ergebnis (freiwillig)</p>
      <h1 className="mt-3 font-serif text-2xl leading-snug text-berry">{RESULT_PROMPT[mode]}</h1>
      <p className="mt-3 text-sm text-muted">Ein Satz genügt. Du kannst das auch später ergänzen.</p>
      <textarea
        aria-label="Dein Ergebnis"
        value={result}
        onChange={(e) => setResult(e.target.value)}
        rows={4}
        maxLength={5000}
        className="mt-6 rounded-2xl border border-rose/50 bg-white px-4 py-3 text-base leading-relaxed outline-none focus:border-berry"
      />
      <p className="mt-2 text-xs text-muted">Bleibt privat.</p>
      {error && <p className="mt-4 text-sm text-berry" role="alert">{error}</p>}
      <button type="button" className="btn-primary mt-8" onClick={finish} disabled={pending}>
        {pending ? "Wird gespeichert …" : "Abschließen"}
      </button>
      <button type="button" className="btn-quiet mt-2" onClick={() => setStep("question")} disabled={pending}>
        Zurück zur Frage
      </button>
    </section>
  );
}
