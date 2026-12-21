// Deepening after the 30 days (milestone V1a, docs/vertiefen.md). Pure functions, no I/O.
// "Theme" means the theme in self mode and the category in partner mode.
//
// The rhythm is unchanged: a running round goes through decideToday() in selection.ts,
// with the round's questions as `ordered`.

import type { StatusValue } from "./selection";

/** Questions per round ("Staffel"), both modes. */
export const ROUND_SIZE = 7;
/** "Wo es hakt" suggests two to three themes. */
export const MIN_SUGGESTED_THEMES = 2;
export const MAX_SUGGESTED_THEMES = 3;

/** All thresholds of the rules in docs/vertiefen.md. Change them only here. */
export const THRESHOLDS = {
  /** "hoch": rating of 4 or 5 */
  high: 4,
  /** "3 oder niedriger": still unsure although the stage before is high */
  unsure: 3,
  /** "niedrig": rating of 2 or less */
  low: 2,
  /** "Übersprungen": at least this many skipped questions in the theme */
  skipped: 2,
} as const;

// ---------------------------------------------------------------------------
// Need per theme ("wo es hakt")
// ---------------------------------------------------------------------------

export type NeedReason =
  // self mode
  | "understood_unsure" // "Verstanden, noch unsicher"
  | "clear_not_doing" // "Klar, noch nicht im Tun"
  | "blurry" // "Noch unscharf"
  | "low_confidence" // low confidence at stage Handeln
  | "wish" // chosen in a round check
  // partner mode
  | "low_readiness" // "Bereitschaft noch gering"
  | "not_talked" // conversation feedback "Noch nicht" or "Nein"
  // both
  | "skipped"; // "Übersprungen"

/** One shown question (base or deepening) with what the user left there. */
export type ThemeSignal = {
  theme: string;
  depth: string | null;
  /** 1-5 for deepening questions. */
  pool_position?: number | null;
  status: StatusValue;
  rating: number | null;
  answered_at: string | null;
  /** Partner mode: answer to "Habt ihr schon darüber gesprochen?" */
  discussed?: "yes" | "not_yet" | "no" | null;
  /** Partner mode: how the conversation felt. Any difficult answer counts as "hard". */
  talk?: "good" | "hard" | null;
};

export type ThemeNeed = {
  theme: string;
  /** Empty = no need according to the rules. */
  reasons: NeedReason[];
  /** Self: lowest of the four stage ratings. Partner: latest rating. null = not rated. */
  lowest: number | null;
  /** Self: all four stages rated high ("Gefestigt"). */
  steady: boolean;
  /** Partner: latest rating at least 1 above the first one ("Bereitschaft gewachsen"). */
  readier: boolean;
};

/**
 * Need of every theme, strongest first: more reasons, then the lower rating, then the given order.
 * Only the user's own perception counts; this is never a judgement about the partner.
 * `wishes`: themes chosen in the round checks (self mode).
 */
export function themeNeeds(
  mode: "self" | "partner",
  themes: string[],
  signals: ThemeSignal[],
  wishes: string[] = [],
): ThemeNeed[] {
  return themes
    .map((theme) => {
      const own = signals.filter((s) => s.theme === theme);
      const need = mode === "self" ? selfNeed(own, wishes.includes(theme)) : partnerNeed(own);
      if (own.filter((s) => s.status === "skipped").length >= THRESHOLDS.skipped) need.reasons.push("skipped");
      return { theme, ...need };
    })
    .sort(
      (a, b) => b.reasons.length - a.reasons.length || (a.lowest ?? Infinity) - (b.lowest ?? Infinity),
    );
}

type Need = Omit<ThemeNeed, "theme">;

/**
 * Deepening questions that ask almost the same as a stage: their newer rating replaces the older one
 * (decision 2026-12-19). Nothing replaces Entscheiden ("Sicherheit").
 */
const STAGE_OF_POSITION: Record<number, string> = { 2: "Verstehen", 3: "Wahrnehmen", 5: "Handeln" };

const byAnswered = (a: ThemeSignal, b: ThemeSignal) => (a.answered_at ?? "").localeCompare(b.answered_at ?? "");

function selfNeed(signals: ThemeSignal[], wished: boolean): Need {
  const rated = signals.filter((s) => s.rating !== null).sort(byAnswered);
  const at = (depth: string) =>
    rated.filter((s) => (s.depth ?? STAGE_OF_POSITION[s.pool_position ?? 0]) === depth).at(-1)?.rating ?? null;
  const perceive = at("Wahrnehmen");
  const understand = at("Verstehen");
  const decide = at("Entscheiden");
  const act = at("Handeln");
  const isHigh = (r: number | null) => r !== null && r >= THRESHOLDS.high;
  const atMost = (r: number | null, limit: number) => r !== null && r <= limit;

  const reasons: NeedReason[] = [];
  if (wished) reasons.push("wish");
  if (isHigh(understand) && atMost(decide, THRESHOLDS.unsure)) reasons.push("understood_unsure");
  if (isHigh(decide) && atMost(act, THRESHOLDS.unsure)) reasons.push("clear_not_doing");
  // The same low rating at Handeln is not counted twice.
  else if (atMost(act, THRESHOLDS.low)) reasons.push("low_confidence");
  if (atMost(perceive, THRESHOLDS.low)) reasons.push("blurry");

  const stages = [perceive, understand, decide, act];
  const known = stages.filter((r) => r !== null);
  return {
    reasons,
    lowest: known.length ? Math.min(...known) : null,
    steady: stages.every(isHigh),
    readier: false,
  };
}

function partnerNeed(signals: ThemeSignal[]): Need {
  // The latest rating counts, so a need can fade once the user feels readier.
  const rated = signals.filter((s) => s.rating !== null).sort(byAnswered);
  const latest = rated.at(-1)?.rating ?? null;
  const earliest = rated[0]?.rating ?? null;
  const reasons: NeedReason[] = [];
  if (latest !== null && latest <= THRESHOLDS.low) reasons.push("low_readiness");
  if (signals.some((s) => s.discussed === "not_yet" || s.discussed === "no")) reasons.push("not_talked");
  return { reasons, lowest: latest, steady: false, readier: latest !== null && earliest !== null && latest - earliest >= 1 };
}

// ---------------------------------------------------------------------------
// Question pools
// ---------------------------------------------------------------------------

export type PoolQuestion = { id: number; category: string; position: number; pool_position: number };

/**
 * Unused questions per theme in the order of pool_position. Themes keep the order of the collection;
 * used-up themes stay in the map with an empty list.
 * `shownIds`: every question the user has been shown. Answered ones never come again; skipped ones
 * come back by themselves (decideToday, at most twice), so a new round must not plan them again.
 */
export function remainingPools<T extends PoolQuestion>(questions: T[], shownIds: Set<number>): Map<string, T[]> {
  const pools = new Map<string, T[]>();
  for (const q of [...questions].sort((a, b) => a.position - b.position)) {
    const pool = pools.get(q.category) ?? [];
    if (!shownIds.has(q.id)) pool.push(q);
    pools.set(q.category, pool);
  }
  for (const pool of pools.values()) pool.sort((a, b) => a.pool_position - b.pool_position);
  return pools;
}

/**
 * Path "hakt": the two to three themes to suggest, each with its reasons. Used-up themes are left out.
 * If the rules find fewer than two, or two do not fill a round, the next themes follow
 * (lowest rating first, possibly with empty `reasons`).
 */
export function suggestThemes<T extends PoolQuestion>(needs: ThemeNeed[], pools: Map<string, T[]>): ThemeNeed[] {
  const left = (n: ThemeNeed) => pools.get(n.theme)?.length ?? 0;
  const candidates = needs.filter((n) => left(n) > 0);
  const needy = candidates.filter((n) => n.reasons.length > 0).length;
  const picked = candidates.slice(0, Math.min(Math.max(needy, MIN_SUGGESTED_THEMES), MAX_SUGGESTED_THEMES));
  while (picked.length < Math.min(MAX_SUGGESTED_THEMES, candidates.length)) {
    if (picked.reduce((sum, n) => sum + left(n), 0) >= ROUND_SIZE) break;
    picked.push(candidates[picked.length]);
  }
  return picked;
}

// ---------------------------------------------------------------------------
// Putting a round together
// ---------------------------------------------------------------------------

export type RoundPath = "hakt" | "alle" | "wahl";

/** Do the chosen themes fill a round? Fewer than 7 questions only if no other theme has any left. */
export function fillsRound(left: { theme: string; count: number }[], chosen: string[]): boolean {
  const available = left.filter((l) => chosen.includes(l.theme)).reduce((sum, l) => sum + l.count, 0);
  return available >= ROUND_SIZE || (available > 0 && left.every((l) => l.count === 0 || chosen.includes(l.theme)));
}

export type RoundPlan<T extends PoolQuestion> =
  /** The round can start. Fewer than 7 questions only if these are the very last ones. */
  | { kind: "ready"; themes: string[]; questions: T[] }
  /** The chosen themes do not fill a round: offer `suggestions` in addition. */
  | { kind: "needs_themes"; available: number; usedUp: string[]; suggestions: string[] }
  /** Every pool is used up ("alle Pools durch"). */
  | { kind: "all_done" };

/**
 * Plans the next round. "hakt" and "wahl" use the given themes (suggested or chosen), "alle" uses every
 * theme, least used first: in self mode each of the 7 themes once, in partner mode 7 of the 10
 * categories, the others in the next round. Themes take turns, each in the order 1 to 5.
 */
export function planRound<T extends PoolQuestion>(
  path: RoundPath,
  pools: Map<string, T[]>,
  chosen: string[] = [],
): RoundPlan<T> {
  const withQuestions = [...pools.keys()].filter((t) => pools.get(t)!.length > 0);
  if (!withQuestions.length) return { kind: "all_done" };

  const selected =
    path === "alle"
      ? // All pools have the same size, so most questions left = least used.
        withQuestions.sort((a, b) => pools.get(b)!.length - pools.get(a)!.length)
      : [...new Set(chosen)].filter((t) => pools.has(t));
  const usable = selected.filter((t) => pools.get(t)!.length > 0);
  const available = usable.reduce((sum, t) => sum + pools.get(t)!.length, 0);
  const others = withQuestions.filter((t) => !usable.includes(t));
  const left = [...pools].map(([theme, pool]) => ({ theme, count: pool.length }));
  if (!fillsRound(left, usable)) {
    return {
      kind: "needs_themes",
      available,
      usedUp: selected.filter((t) => !usable.includes(t)),
      suggestions: others,
    };
  }

  const questions: T[] = [];
  for (let turn = 0; questions.length < Math.min(ROUND_SIZE, available); turn++) {
    for (const theme of usable) {
      const next = pools.get(theme)![turn];
      if (next && questions.length < ROUND_SIZE) questions.push(next);
    }
  }
  return { kind: "ready", themes: usable.filter((t) => questions.some((q) => q.category === t)), questions };
}

type Shown = { question_id: number; status: StatusValue; skip_count?: number; skip_reason?: string | null };

/** Answered, skipped or put aside at least once. One that came back (open again) still counts. */
export const isShownOnce = (h: Shown): boolean => h.status !== "open" || (h.skip_count ?? 0) > 0 || !!h.skip_reason;

/** A round is complete once each planned question was answered or skipped. */
export function isRoundComplete(questionIds: number[], history: Shown[]): boolean {
  const done = new Set(history.filter(isShownOnce).map((h) => h.question_id));
  return questionIds.every((id) => done.has(id));
}

// ---------------------------------------------------------------------------
// First question of a self mode pool: the user's own intention
// ---------------------------------------------------------------------------

export const INTENTION_PLACEHOLDER = "[dein Vorsatz]";
export const NO_INTENTION_TEXT = "Was hat sich bei diesem Thema seit den 30 Tagen im Alltag verändert?";

/**
 * What the user planned at the theme's question of stage Handeln: the stored intention (older entries),
 * otherwise the result, i.e. the answer to "Was ist mein nächster kleiner Schritt?" (docs/plan.md).
 */
export function intentionOf(
  theme: string,
  reflections: { theme: string; depth: string | null; intention: string | null; result: string | null }[],
): string | null {
  const own = reflections.find((r) => r.theme === theme && r.depth === "Handeln");
  return own?.intention?.trim() || own?.result?.trim() || null;
}

/** A longer intention is cut at a word end, so the question stays readable on a phone. */
export const MAX_INTENTION_LENGTH = 150;

function shorten(text: string): string {
  if (text.length <= MAX_INTENTION_LENGTH) return text;
  const cut = text.slice(0, MAX_INTENTION_LENGTH + 1);
  const end = cut.lastIndexOf(" ");
  return cut.slice(0, end > 0 ? end : MAX_INTENTION_LENGTH).replace(/[\s.,;:!?…-]+$/, "") + " …";
}

/** Text to show: puts the intention in, or asks the general question if there is none. */
export function deepeningText(text: string, intention: string | null): string {
  if (!text.includes(INTENTION_PLACEHOLDER)) return text;
  const own = intention?.trim().replace(/\s+/g, " ");
  return own ? text.split(INTENTION_PLACEHOLDER).join(shorten(own)) : NO_INTENTION_TEXT;
}
