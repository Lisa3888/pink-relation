// Question selection and rhythm logic. Pure functions, no I/O, so they can be unit tested.

export type RhythmValue = "daily" | "every_2_days" | "three_per_week" | "weekly";
export type StatusValue = "open" | "answered" | "skipped";

export type QuestionRef = { id: number; category: string; position: number };

export type HistoryItem = {
  question_id: number;
  status: StatusValue;
  shown_at: string;
  answered_at: string | null;
  skip_count: number;
  return_after: string | null;
  skipped_at?: string | null;
  skip_reason?: string | null;
};

export const REVIEW_CATEGORY = "Rückblick";
/** A skipped question comes back at most this many times, then it rests. */
export const MAX_RETURNS = 2;
/**
 * skip_reason of a question put aside with "Zur nächsten Frage". It returns like a skipped one, but
 * the user did not skip it: no skip_count, no gentle check-in, no "Übersprungen" pattern.
 */
export const SET_ASIDE = "set_aside";
export const TIME_ZONE = "Europe/Berlin";

// ---------------------------------------------------------------------------
// Dates (calendar days in the user's time zone)
// ---------------------------------------------------------------------------

/** Calendar day as YYYY-MM-DD in Europe/Berlin. */
export function dayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function dayNumber(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** Whole calendar days between two instants (Europe/Berlin). */
export function daysBetween(from: Date, to: Date): number {
  return dayNumber(dayKey(to)) - dayNumber(dayKey(from));
}

/**
 * An answer counts for the day the question was shown, so finishing it later costs no day
 * (docs/nachholen.md). On the same day it is simply now.
 */
export function answeredAtFor(shownAt: Date, now: Date): Date {
  return daysBetween(shownAt, now) >= 1 ? shownAt : now;
}

/** Monday-based week number, used for "3 times per week". */
function weekOf(date: Date): number {
  const n = dayNumber(dayKey(date));
  // 1970-01-01 was a Thursday; shift so weeks start on Monday.
  return Math.floor((n + 3) / 7);
}

// ---------------------------------------------------------------------------
// Ordering: seeded shuffle, no category twice in a row, review question last
// ---------------------------------------------------------------------------

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Stable random order of a mode's questions for one user.
 * Categories are mixed (no category twice in a row where possible),
 * the review question (Rückblick) is always last.
 */
export function orderQuestions<T extends QuestionRef>(questions: T[], seed: string): T[] {
  const rand = mulberry32(hashSeed(seed));
  const review = questions.filter((q) => q.category === REVIEW_CATEGORY);
  const pool = questions
    .filter((q) => q.category !== REVIEW_CATEGORY)
    .sort((a, b) => a.position - b.position);

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  // Greedy pass: take the next question whose category differs from the previous one.
  const ordered: T[] = [];
  while (pool.length) {
    const prev = ordered[ordered.length - 1]?.category;
    const idx = pool.findIndex((q) => q.category !== prev);
    if (idx !== -1) {
      ordered.push(pool.splice(idx, 1)[0]);
      continue;
    }
    // Only the same category is left: slot it in earlier between two other categories.
    const q = pool.shift()!;
    const slot = ordered.findIndex(
      (_, i) => i > 0 && ordered[i - 1].category !== q.category && ordered[i].category !== q.category,
    );
    if (slot === -1) ordered.push(q);
    else ordered.splice(slot, 0, q);
  }
  return [...ordered, ...review];
}

// ---------------------------------------------------------------------------
// Rhythm: is a new question due?
// ---------------------------------------------------------------------------

/**
 * Given when the last question (not counting skipped ones) was shown and how many
 * were shown this week, decide whether a new question is due today.
 */
export function isNewQuestionDue(
  rhythm: RhythmValue,
  lastShown: Date | null,
  shownThisWeek: number,
  now: Date,
): boolean {
  if (!lastShown) return true;
  const gap = daysBetween(lastShown, now);
  switch (rhythm) {
    case "daily":
      return gap >= 1;
    case "every_2_days":
      return gap >= 2;
    case "three_per_week":
      return gap >= 2 && shownThisWeek < 3;
    case "weekly":
      return gap >= 7;
  }
}

/** First day on which the next question is due (for the "see you" message). */
export function nextDueDate(
  rhythm: RhythmValue,
  lastShown: Date,
  shownThisWeek: number,
  now: Date,
): Date {
  for (let i = 0; i <= 14; i++) {
    const day = new Date(now.getTime() + i * 86_400_000);
    const sameWeek = weekOf(day) === weekOf(now);
    if (isNewQuestionDue(rhythm, lastShown, sameWeek ? shownThisWeek : 0, day)) return day;
  }
  return new Date(now.getTime() + 7 * 86_400_000);
}

// ---------------------------------------------------------------------------
// Today's question
// ---------------------------------------------------------------------------

export type TodayDecision =
  | { kind: "current"; questionId: number } // an open question is waiting
  | { kind: "new"; questionId: number } // show a question for the first time
  | { kind: "return"; questionId: number } // a skipped question comes back
  | { kind: "wait"; nextDue: Date; lastQuestionId: number | null } // rhythm says: not yet
  | { kind: "done" }; // all questions answered or resting

export function decideToday(params: {
  ordered: QuestionRef[];
  history: HistoryItem[];
  rhythm: RhythmValue;
  now: Date;
  /** "Heute schon weitermachen": ignore the rhythm this once. */
  early?: boolean;
}): TodayDecision {
  const { ordered, history, rhythm, now, early = false } = params;
  const byQuestion = new Map(history.map((h) => [h.question_id, h]));

  // 1. An open question stays until it is answered or skipped.
  const open = history
    .filter((h) => h.status === "open")
    .sort((a, b) => b.shown_at.localeCompare(a.shown_at))[0];
  if (open) return { kind: "current", questionId: open.question_id };

  // 2. Rhythm: only answered questions use up a slot; skipping never blocks the next one.
  // The slot counts from the day a question was answered.
  const answeredAt = (h: HistoryItem) => h.answered_at ?? h.shown_at;
  const answered = history
    .filter((h) => h.status === "answered")
    .sort((a, b) => answeredAt(b).localeCompare(answeredAt(a)));
  const last = answered[0] ? new Date(answeredAt(answered[0])) : null;
  const shownThisWeek = answered.filter(
    (h) => weekOf(new Date(answeredAt(h))) === weekOf(now),
  ).length;

  // Candidates: a skipped question whose pause is over, or the next new question.
  const resting = (h: HistoryItem) => h.status === "skipped" && h.skip_count <= MAX_RETURNS;
  const returning = history
    .filter((h) => resting(h) && h.return_after !== null && new Date(h.return_after) <= now)
    .sort((a, b) => (a.return_after ?? "").localeCompare(b.return_after ?? ""))[0];

  const fresh = ordered.filter((q) => !byQuestion.has(q.id));
  const nonReviewLeft = fresh.some((q) => q.category !== REVIEW_CATEGORY);
  // The review question comes only after all other questions have been shown.
  const nextFresh = fresh.find((q) => q.category !== REVIEW_CATEGORY || !nonReviewLeft);

  const lastQuestionId = answered[0]?.question_id ?? null;

  if (!returning && !nextFresh) {
    // Only paused skipped questions may be left: wait for the earliest one.
    const soonest = history
      .filter((h) => resting(h) && h.return_after)
      .map((h) => new Date(h.return_after!))
      .sort((a, b) => a.getTime() - b.getTime())[0];
    return soonest ? { kind: "wait", nextDue: soonest, lastQuestionId } : { kind: "done" };
  }

  if (!early && !isNewQuestionDue(rhythm, last, shownThisWeek, now)) {
    return {
      kind: "wait",
      nextDue: nextDueDate(rhythm, last!, shownThisWeek, now),
      lastQuestionId,
    };
  }

  if (returning) return { kind: "return", questionId: returning.question_id };
  return { kind: "new", questionId: nextFresh!.id };
}

// ---------------------------------------------------------------------------
// Gentle check-in after skipping
// ---------------------------------------------------------------------------

/**
 * True if the user skipped the last two questions in a row, or the last action was a skip
 * because the topic felt too hard. Then the app asks gently and points to help offers.
 */
export function needsCheckIn(history: HistoryItem[]): boolean {
  const events = history
    .filter((h) => (h.status === "skipped" && h.skip_reason !== SET_ASIDE) || h.status === "answered")
    .map((h) => ({
      h,
      at: (h.status === "skipped" ? h.skipped_at : h.answered_at) ?? h.shown_at,
    }))
    .sort((a, b) => b.at.localeCompare(a.at));
  if (!events.length || events[0].h.status !== "skipped") return false;
  if (events[0].h.skip_reason === "too_hard") return true;
  return events.length >= 2 && events[1].h.status === "skipped";
}

// ---------------------------------------------------------------------------
// Self mode spiral (milestone S1)
// ---------------------------------------------------------------------------

export type SpiralQuestion = QuestionRef & { round: number | null };

/** Theme order per round (1-4), chosen once per user and stored. */
export type ThemeOrders = Record<number, string[]>;

export const SPIRAL_ROUNDS = [1, 2, 3, 4] as const;

/** The seven themes of a round, as found in the questions (sorted for stability). */
export function themesOfRound(questions: SpiralQuestion[], round: number): string[] {
  return [...new Set(questions.filter((q) => q.round === round).map((q) => q.category))].sort();
}

/** Random order of the themes for each round. `rand` returns values in [0, 1). */
export function randomThemeOrders(questions: SpiralQuestion[], rand: () => number = Math.random): ThemeOrders {
  const orders: ThemeOrders = {};
  for (const round of SPIRAL_ROUNDS) {
    const themes = themesOfRound(questions, round);
    for (let i = themes.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [themes[i], themes[j]] = [themes[j], themes[i]];
    }
    orders[round] = themes;
  }
  return orders;
}

/**
 * Spiral order for self mode: opening question (round 0) first, then rounds 1-4 in order,
 * each round in the user's stored theme order, the review (round 5) last.
 * Because rounds run in order, a theme's next depth always comes after the previous one.
 */
export function spiralOrder<T extends SpiralQuestion>(questions: T[], orders: ThemeOrders): T[] {
  const byRound = (r: number) => questions.filter((q) => q.round === r);
  const result: T[] = [...byRound(0).sort((a, b) => a.position - b.position)];
  for (const round of SPIRAL_ROUNDS) {
    const inRound = byRound(round);
    const order = orders[round] ?? themesOfRound(questions, round);
    const rank = (q: T) => {
      const i = order.indexOf(q.category);
      return i === -1 ? order.length + q.position : i;
    };
    result.push(...inRound.sort((a, b) => rank(a) - rank(b)));
  }
  result.push(...byRound(5).sort((a, b) => a.position - b.position));
  // Questions without a round (should not happen in self mode) go before the review.
  const rest = questions.filter((q) => q.round === null || q.round === undefined);
  if (rest.length) result.splice(result.length - byRound(5).length, 0, ...rest);
  return result;
}

// ---------------------------------------------------------------------------
// Round check (milestone S2)
// ---------------------------------------------------------------------------

/**
 * The round (1-4) whose check is due: every question of the round has been shown
 * (answered or skipped) and no check for it exists yet. Only the earliest such round.
 */
export function pendingRoundCheck(
  questions: { id: number; round: number | null }[],
  shownQuestionIds: Set<number>,
  checkedRounds: Set<number>,
): number | null {
  for (const round of SPIRAL_ROUNDS) {
    const inRound = questions.filter((q) => q.round === round);
    if (!inRound.length || checkedRounds.has(round)) continue;
    if (inRound.every((q) => shownQuestionIds.has(q.id))) return round;
  }
  return null;
}
