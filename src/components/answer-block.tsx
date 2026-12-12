import { DISCUSSED, EXPERIENCES, NOT_DISCUSSED_REASONS, PARTNER_EASE } from "@/lib/feedback";

// Answer block, variant C (docs/design.md): small tanne label, answer with a decorative nebel line.
// Used wherever the user's own answers are shown (last-question card, history, conversation).
export function AnswerBlock({
  label,
  children,
  empty = "Nichts notiert.",
  clamp = false,
}: {
  label: string;
  children?: React.ReactNode;
  empty?: string;
  clamp?: boolean;
}) {
  const hasContent = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <div>
      <p className="text-xs font-medium text-tanne">{label}</p>
      <div
        className={`mt-1.5 whitespace-pre-wrap border-l-[3px] border-nebel pl-3 text-base leading-relaxed text-gray-900 ${
          clamp ? "line-clamp-4" : ""
        }`}
      >
        {hasContent ? children : <span className="text-gray-500">{empty}</span>}
      </div>
    </div>
  );
}

/** Stack of answer blocks: mt-5 below the question, mt-4 between blocks. */
export function AnswerBlocks({ children }: { children: React.ReactNode }) {
  return <div className="mt-5 flex flex-col gap-4">{children}</div>;
}

const label = <T extends { value: string; label: string }>(list: readonly T[], v: unknown) =>
  list.find((x) => x.value === v)?.label;

/** Saved conversation feedback (partner mode) as answer blocks. Only filled answers are shown. */
export function ConversationAnswers({ answers }: { answers: Record<string, unknown> | undefined }) {
  const a = answers ?? {};
  const discussed = label(DISCUSSED, a.discussed);
  if (!discussed) return null;
  const list = (v: unknown, known: readonly string[]) =>
    Array.isArray(v) ? v.filter((x): x is string => known.includes(x as string)) : [];
  const experiences = list(a.experiences, EXPERIENCES);
  const reasons = list(
    a.reasons,
    NOT_DISCUSSED_REASONS.map((r) => r.value),
  ).map((r) => label(NOT_DISCUSSED_REASONS, r));
  const ease = label(PARTNER_EASE, a.partnerEase);
  const takeaway = typeof a.takeaway === "string" ? a.takeaway : "";
  return (
    <>
      <AnswerBlock label="Habt ihr darüber gesprochen?">{discussed}</AnswerBlock>
      {reasons.length > 0 && <AnswerBlock label="Warum (noch) nicht?">{reasons.join("\n")}</AnswerBlock>}
      {experiences.length > 0 && <AnswerBlock label="Wie hast du das Gespräch erlebt?">{experiences.join("\n")}</AnswerBlock>}
      {ease && <AnswerBlock label="Wie hast du deine*n Partner*in erlebt?">{ease}</AnswerBlock>}
      {takeaway && <AnswerBlock label="Was nimmst du aus dem Gespräch mit?">{takeaway}</AnswerBlock>}
    </>
  );
}
