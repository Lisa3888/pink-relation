import { AnswerBlock, AnswerBlocks } from "@/components/answer-block";
import { AssessmentSummary } from "@/components/assessment-summary";
import type { StoredAssessment } from "@/lib/assessment-server";

/** Closing page after the 30 questions (V1b): own plans and self-assessments (self mode only). */
export function LookBack({
  intentions,
  assessments,
}: {
  intentions: { theme: string; text: string }[];
  assessments: StoredAssessment[];
}) {
  const hasContent = intentions.length > 0 || assessments.length > 0;
  return (
    <section>
      <h1 className="font-display font-bold text-3xl leading-snug text-tanne">Du bist durch alle 30 Fragen gegangen.</h1>
      <p className="mt-3 leading-relaxed text-gray-700">
        Danke, dass du dir die Zeit genommen hast.{" "}
        {hasContent ? "Hier ist dein Blick zurück." : "Deine Antworten findest du jederzeit in deinem Verlauf."}
      </p>
      <AssessmentSummary assessments={assessments} />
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
    </section>
  );
}
