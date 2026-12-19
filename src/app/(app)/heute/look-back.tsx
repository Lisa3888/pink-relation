import { AnswerBlock, AnswerBlocks } from "@/components/answer-block";
import { AssessmentSummary } from "@/components/assessment-summary";
import type { StoredAssessment } from "@/lib/assessment-server";

/** Closing page after the 30 questions (V1b, V1c): thanks, evaluation, own plans, numbers folded away. */
export function LookBack({
  intentions,
  assessments,
  children,
}: {
  intentions: { theme: string; text: string }[];
  assessments: StoredAssessment[];
  /** The evaluation ("Dein Blick zurück"). */
  children: React.ReactNode;
}) {
  return (
    <section>
      <h1 className="font-display font-bold text-3xl leading-snug text-tanne">Du bist durch alle 30 Fragen gegangen.</h1>
      <p className="mt-3 leading-relaxed text-gray-700">Danke, dass du dir die Zeit genommen hast.</p>
      {children}
      {intentions.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display font-bold text-2xl leading-snug text-tanne">Das hattest du dir vorgenommen</h2>
          <div className="mt-5 rounded-2xl border border-gray-100 bg-white px-5 pb-5">
            <AnswerBlocks>
              {intentions.map((i) => (
                <AnswerBlock key={i.theme} label={i.theme} clamp>
                  {i.text}
                </AnswerBlock>
              ))}
            </AnswerBlocks>
          </div>
        </section>
      )}
      {assessments.length > 0 && (
        <details className="group mt-8">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-3 [&::-webkit-details-marker]:hidden">
            <span className="text-base font-bold text-tanne">Deine Zahlen ansehen</span>
            <span aria-hidden className="text-tanne transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>
          <AssessmentSummary assessments={assessments} />
        </details>
      )}
    </section>
  );
}
