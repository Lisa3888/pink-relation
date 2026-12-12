// Feedback and skip options (from docs/feedback.md). Shared by client and server.

/** Round check (self mode): how was this round? Several answers possible. */
export const ROUND_EXPERIENCES = [
  "Sie hat mich herausgefordert.",
  "Sie ist mir leichtgefallen.",
  "Sie hat mich berührt.",
  "Sie hat mich kaum beschäftigt.",
] as const;

/** Partner mode: all three answers are visible at once (docs/feedback.md, milestone F1). */
export const DISCUSSED = [
  { value: "yes", label: "Ja, wir haben gesprochen" },
  { value: "not_yet", label: "Noch nicht" },
  { value: "no", label: "Nein, wir sprechen nicht darüber" },
] as const;

/** Optional reasons after "Noch nicht" or "Nein" (several possible, own perspective only). */
export const NOT_DISCUSSED_REASONS = [
  { value: "no_chance", label: "Es gab noch keine Gelegenheit." },
  { value: "how_to_start", label: "Ich weiß nicht, wie ich anfangen soll." },
  { value: "partner_not_ready", label: "Mein*e Partner*in ist noch nicht bereit." },
  { value: "too_hard", label: "Das Thema ist mir gerade zu schwer." },
  { value: "other", label: "Etwas anderes." },
] as const;

/** The reminder about the last partner question appears on at most this many days. */
export const MAX_CONVERSATION_REMINDERS = 2;

/**
 * Should today's new question carry a reminder about the last partner question?
 * Stored conversation answers: `discussed` (if any), `on` (day of the answer) and
 * `reminded` (days on which the reminder was shown). Days are YYYY-MM-DD (Europe/Berlin).
 */
export function needsConversationReminder(answers: Record<string, unknown> | undefined, today: string): boolean {
  const a = answers ?? {};
  if (a.discussed === "yes" || a.discussed === "no") return false;
  // "Noch nicht" given today (e.g. in the reminder itself): do not ask again the same day.
  if (a.discussed === "not_yet" && a.on === today) return false;
  const days = Array.isArray(a.reminded) ? (a.reminded as string[]) : [];
  return days.includes(today) || days.length < MAX_CONVERSATION_REMINDERS;
}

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

/** Types the app still records. "question" and "self" exist in old rows only. */
export type FeedbackType = "conversation" | "round";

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
export function cleanAnswers(
  type: FeedbackType,
  raw: Record<string, unknown>,
  context: { themes?: string[] } = {},
): Record<string, unknown> | null {
  if (type === "round") {
    const round = raw.round;
    if (typeof round !== "number" || !Number.isInteger(round) || round < 1 || round > 4) return null;
    if (raw.dismissed === true) return { round, dismissed: true };
    const experiences = Array.isArray(raw.experiences)
      ? raw.experiences.filter((e) => has(ROUND_EXPERIENCES, e))
      : [];
    const help = raw.helpful;
    const helpful = help === "unused" || (typeof help === "number" && help >= 1 && help <= 5) ? help : null;
    const themes = context.themes ?? [];
    const deepen = raw.deepen === "none" || (typeof raw.deepen === "string" && themes.includes(raw.deepen)) ? raw.deepen : null;
    return { round, experiences, helpful, deepen };
  }

  // conversation
  if (raw.dismissed === true) return { dismissed: true };
  if (!has(values(DISCUSSED), raw.discussed)) return null;
  if (raw.discussed !== "yes") {
    const reasons = Array.isArray(raw.reasons)
      ? [...new Set(raw.reasons.filter((r) => has(values(NOT_DISCUSSED_REASONS), r)))]
      : [];
    return reasons.length ? { discussed: raw.discussed, reasons } : { discussed: raw.discussed };
  }
  const experiences = Array.isArray(raw.experiences)
    ? raw.experiences.filter((e) => has(EXPERIENCES, e))
    : [];
  const partnerEase = has(values(PARTNER_EASE), raw.partnerEase) ? raw.partnerEase : null;
  return { discussed: "yes", experiences, partnerEase, takeaway: text(raw.takeaway) };
}
