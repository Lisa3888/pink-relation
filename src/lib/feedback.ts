// Feedback and skip options (from docs/feedback.md). Shared by client and server.

export const FEELINGS = [
  "Sie hat mich herausgefordert.",
  "Ich musste lange darüber nachdenken.",
  "Ich hatte viele unterschiedliche Gedanken.",
  "Sie ist mir leichtgefallen.",
  "Meine Antwort war für mich glasklar.",
  "Sie hat mich berührt.",
  "Sie hat mich kaum beschäftigt.",
] as const;

export const DEEPEN = [
  { value: "soon", label: "Ja, bald." },
  { value: "later", label: "Ja, aber später." },
  { value: "no", label: "Nein, für mich ist es geklärt." },
] as const;

export const DISCUSSED = [
  { value: "yes", label: "Ja" },
  { value: "no", label: "Nein" },
  { value: "not_yet", label: "Noch nicht" },
] as const;

export const EXPERIENCES = [
  "Ich habe mich wertgeschätzt gefühlt.",
  "Wir konnten uns gut austauschen.",
  "Es sind Vorwürfe gefallen.",
  "Ich habe mich nicht verstanden gefühlt.",
  "Wir konnten mit der Frage beide wenig anfangen.",
] as const;

export const PARTNER_EASE = [
  { value: "easier", label: "Aus meiner Empfindung fiel es meiner*m Partner*in leichter als mir." },
  { value: "similar", label: "Aus meiner Empfindung fiel es meiner*m Partner*in ähnlich schwer wie mir." },
  { value: "harder", label: "Aus meiner Empfindung fiel es meiner*m Partner*in schwerer als mir." },
  { value: "unknown", label: "Das kann ich nicht einschätzen." },
] as const;

export type FeedbackType = "question" | "conversation" | "self";

// ---------------------------------------------------------------------------
// Skipping
// ---------------------------------------------------------------------------

export const SKIP_REASONS = [
  { value: "too_hard", label: "Das Thema ist mir gerade zu schwer.", returnDays: 7 },
  { value: "more_time", label: "Ich brauche mehr Zeit.", returnDays: 3 },
  { value: "not_fitting", label: "Es passt gerade nicht zu meiner Situation.", returnDays: 21 },
  { value: "other", label: "Eigener Grund", returnDays: 5 },
] as const;

export type SkipReason = (typeof SKIP_REASONS)[number]["value"];

export function returnDaysFor(reason: SkipReason): number {
  return SKIP_REASONS.find((r) => r.value === reason)!.returnDays;
}

// ---------------------------------------------------------------------------
// Validation of feedback answers (server side)
// ---------------------------------------------------------------------------

const has = <T extends string>(list: readonly T[], v: unknown): v is T => list.includes(v as T);
const values = <T extends { value: string }>(list: readonly T[]) => list.map((x) => x.value);
const text = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Returns cleaned answers, or null if the input is not valid for this type. */
export function cleanAnswers(type: FeedbackType, raw: Record<string, unknown>): Record<string, unknown> | null {
  if (raw.dismissed === true) return { dismissed: true };

  if (type === "question") {
    const feelings = Array.isArray(raw.feelings) ? raw.feelings.filter((f) => has(FEELINGS, f)) : [];
    const tip = raw.tipHelpful;
    const tipOk = tip === "unused" || (typeof tip === "number" && tip >= 1 && tip <= 5);
    const deepen = has(values(DEEPEN), raw.deepen) ? raw.deepen : null;
    return { feelings, tipHelpful: tipOk ? tip : null, deepen };
  }

  if (type === "conversation") {
    if (!has(values(DISCUSSED), raw.discussed)) return null;
    if (raw.discussed !== "yes") return { discussed: raw.discussed };
    const experiences = Array.isArray(raw.experiences)
      ? raw.experiences.filter((e) => has(EXPERIENCES, e))
      : [];
    const partnerEase = has(values(PARTNER_EASE), raw.partnerEase) ? raw.partnerEase : null;
    return { discussed: "yes", experiences, partnerEase, takeaway: text(raw.takeaway) };
  }

  // self
  const helpful = typeof raw.resultHelpful === "number" && raw.resultHelpful >= 1 && raw.resultHelpful <= 5
    ? raw.resultHelpful
    : null;
  const intention = raw.intention === "yes" || raw.intention === "no" ? raw.intention : null;
  return { resultHelpful: helpful, intention, intentionText: intention === "yes" ? text(raw.intentionText) : "" };
}
