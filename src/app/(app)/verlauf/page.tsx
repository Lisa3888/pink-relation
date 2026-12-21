import type { Metadata } from "next";
import { AnswerBlock, AnswerBlocks, ConversationAnswers } from "@/components/answer-block";
import { AssessmentSummary, RatingsByTheme } from "@/components/assessment-summary";
import { getAssessments } from "@/lib/assessment-server";
import { requireUser } from "@/lib/auth";
import { deepeningText, intentionOf } from "@/lib/deepening";
import { questionPrompts, ratingsByTheme } from "@/lib/rating";
import { SET_ASIDE } from "@/lib/selection";

export const metadata: Metadata = { title: "Verlauf · Pink Relation" };

type Row = {
  id: string;
  status: "open" | "answered" | "skipped";
  shown_at: string;
  answered_at: string | null;
  skip_reason: string | null;
  rating: number | null;
  questions: { text: string; category: string; mode: "self" | "partner"; depth: string | null; position: number; pool_position: number | null } | null;
  reflections: Reflection | Reflection[] | null;
  feedback: { type: string; answers: Record<string, unknown> }[] | null;
};

type Reflection = { note: string | null; result: string | null; insight: string | null; intention: string | null };

// PostgREST returns a one-to-one embed as an object, older setups as an array.
const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

const STATUS_LABEL = { open: "Offen", answered: "Beantwortet", skipped: "Übersprungen" } as const;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("de-DE", {
    timeZone: "Europe/Berlin",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default async function HistoryPage() {
  const { supabase, userId } = await requireUser();
  const [{ data, error }, assessments, { data: rounds }] = await Promise.all([
    supabase
      .from("user_questions")
      .select("id, status, shown_at, answered_at, skip_reason, rating, questions(text, category, mode, depth, position, pool_position), reflections(note, result, insight, intention), feedback(type, answers)")
      .eq("user_id", userId)
      .order("shown_at", { ascending: false }),
    getAssessments(supabase, userId),
    supabase
      .from("deepening_rounds")
      .select("id, number, completed_at, reflection")
      .eq("user_id", userId)
      .not("completed_at", "is", null)
      .not("reflection", "is", null)
      .order("completed_at", { ascending: false }),
  ]);

  const rows = (data ?? []) as unknown as Row[];

  // Stage ratings per theme (self mode), in the order the themes came.
  const self = [...rows].reverse().filter((r) => r.questions?.mode === "self");
  const ratings = ratingsByTheme(
    self.map((r) => ({ theme: r.questions!.category, depth: r.questions!.depth, rating: r.rating })),
  );
  const review = self.find((r) => r.questions!.depth === "Rückblick")?.rating ?? null;

  // Own plans per theme, for the first question of each deepening pool (docs/vertiefen.md).
  const planned = self.map((r) => ({
    theme: r.questions!.category,
    depth: r.questions!.depth,
    intention: one(r.reflections)?.intention ?? null,
    result: one(r.reflections)?.result ?? null,
  }));

  return (
    <main className="page">
      <h1 className="font-display font-bold text-3xl leading-snug text-tanne">Dein Verlauf</h1>
      <p className="mt-3 text-sm text-gray-700">Alle bisherigen Fragen mit deinen Gedanken. Andere Nutzer*innen sehen das nicht.</p>

      {error && (
        <p className="mt-8 text-sm text-tanne" role="alert">
          Dein Verlauf konnte gerade nicht geladen werden.
        </p>
      )}
      {!error && rows.length === 0 && (
        <p className="mt-8 leading-relaxed text-gray-700">Hier erscheinen deine Fragen, sobald du die erste beantwortet hast.</p>
      )}

      <AssessmentSummary assessments={assessments} />
      <RatingsByTheme themes={ratings} review={review} />

      {!!rounds?.length && (
        <section className="mt-10">
          <h2 className="font-display font-bold text-2xl leading-snug text-tanne">Deine Staffeln</h2>
          <ul className="mt-5 flex flex-col gap-3">
            {rounds.map((r) => (
              <li key={r.id} className="rounded-2xl border border-gray-100 bg-white px-5 py-5">
                <p className="text-xs text-gray-500">
                  Staffel {r.number} · {formatDate(r.completed_at)}
                </p>
                <AnswerBlocks>
                  <AnswerBlock label="Was hat sich verändert?">{r.reflection}</AnswerBlock>
                </AnswerBlocks>
              </li>
            ))}
          </ul>
        </section>
      )}

      {rows.length > 0 && <h2 className="mt-10 font-display font-bold text-2xl leading-snug text-tanne">Deine Fragen</h2>}
      <ul className="mt-5 flex flex-col gap-3">
        {rows.map((r) => {
          const refl = one(r.reflections);
          const q = r.questions;
          const conversation = (r.feedback ?? []).find((f) => f.type === "conversation")?.answers;
          const resultLabel = q?.mode === "self" ? questionPrompts("self", q).result.question : "Dein Ergebnis";
          return (
            <li key={r.id}>
              {/* Same look as the "Deine letzte Frage" card (docs/design.md, answer block variant C). */}
              <details className="group rounded-2xl border border-gray-100 bg-white px-5 py-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block text-xs text-gray-500">
                      {formatDate(r.answered_at ?? r.shown_at)} · {r.status === "skipped" && r.skip_reason === SET_ASIDE ? "Zurückgestellt" : STATUS_LABEL[r.status]}
                    </span>
                    <span className="mt-1.5 block font-display text-lg font-bold leading-snug text-tanne">
                      {q && deepeningText(q.text, intentionOf(q.category, planned))}
                    </span>
                  </span>
                  <span aria-hidden className="mt-1 text-tanne transition-transform group-open:rotate-180">
                    ▾
                  </span>
                </summary>
                <AnswerBlocks>
                  <AnswerBlock label="Deine Gedanken">{refl?.note}</AnswerBlock>
                  <AnswerBlock label={resultLabel} empty="Noch nichts festgehalten.">
                    {refl?.result}
                  </AnswerBlock>
                  {refl?.insight && <AnswerBlock label="Was ist mir klar geworden?">{refl.insight}</AnswerBlock>}
                  {refl?.intention && <AnswerBlock label="Was nehme ich mir vor?">{refl.intention}</AnswerBlock>}
                  {q?.mode === "partner" && <ConversationAnswers answers={conversation} />}
                </AnswerBlocks>
              </details>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
