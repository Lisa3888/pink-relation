// Evaluation by fixed rules, no AI (milestone V1c, docs/vertiefen.md). Pure functions, no I/O.

import type { NeedReason, ThemeNeed, ThemeSignal } from "./deepening";

/** After every 4th round (28 questions) the evaluation appears again. */
export const EVALUATION_EVERY = 4;
export const MAX_PATTERNS = 3;

export type Pattern =
  | Extract<NeedReason, "understood_unsure" | "clear_not_doing" | "blurry" | "low_readiness" | "not_talked" | "skipped">
  | "talk_hard" // "Gespräch schwierig"
  | "steady" // "Gefestigt"
  | "grown" // "Gewachsen"
  | "talk_good" // "Gespräch gut erlebt"
  | "readier"; // "Bereitschaft gewachsen"

const GOING_WELL: Pattern[] = ["steady", "grown", "talk_good", "readier"];
/** Order in which the others are shown. A hard conversation first: its text points to help. */
const OTHERS: Pattern[] = [
  "talk_hard",
  "low_readiness",
  "not_talked",
  "understood_unsure",
  "clear_not_doing",
  "blurry",
  "skipped",
];

export type Evaluation = {
  patterns: { theme: string; pattern: Pattern }[];
  /** Themes without a single rating and without a pattern. */
  tooFew: string[];
  themeCount: number;
};

/**
 * At most three patterns, each theme once, different patterns preferred. At least one that goes well,
 * if there is one. `statements`: self-assessment per theme at the start and now (self mode).
 */
export function evaluate(
  needs: ThemeNeed[],
  signals: ThemeSignal[],
  statements: { start: Record<string, number>; now: Record<string, number> } | null = null,
): Evaluation {
  const found = needs.map((need) => {
    const own = signals.filter((s) => s.theme === need.theme);
    const patterns = need.reasons.filter((r): r is Extract<NeedReason, Pattern> => (OTHERS as string[]).includes(r)) as Pattern[];
    if (need.steady) patterns.push("steady");
    if (statements && statements.now[need.theme] - statements.start[need.theme] >= 1) patterns.push("grown");
    if (own.some((s) => s.talk === "hard")) patterns.push("talk_hard");
    // Never call a category good if a conversation about it was hard.
    else {
      if (own.some((s) => s.talk === "good")) patterns.push("talk_good");
      if (need.readier) patterns.push("readier");
    }
    return { theme: need.theme, patterns, rated: need.lowest !== null };
  });

  const list = (kinds: Pattern[], themes = found) =>
    kinds.flatMap((pattern) => themes.filter((t) => t.patterns.includes(pattern)).map((t) => ({ theme: t.theme, pattern })));
  const onlyGood = found.filter((t) => !t.patterns.some((p) => OTHERS.includes(p)));
  const good = [...list(GOING_WELL, onlyGood), ...list(GOING_WELL)];

  const picked = good.slice(0, 1);
  const candidates = [...list(OTHERS), ...good];
  for (const allowSamePattern of [false, true]) {
    for (const c of candidates) {
      if (picked.length >= MAX_PATTERNS) break;
      if (picked.some((p) => p.theme === c.theme || (!allowSamePattern && p.pattern === c.pattern))) continue;
      picked.push(c);
    }
  }
  return { patterns: picked, tooFew: found.filter((t) => !t.rated && !t.patterns.length).map((t) => t.theme), themeCount: found.length };
}
