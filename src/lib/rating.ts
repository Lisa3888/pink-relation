// Rating after each question (milestone S2, revised): wording depends on the question's depth.
// Texts from docs/feedback.md. Values of different depths are never merged into one curve.

export const STAGES = [
  { depth: "Wahrnehmen", label: "Deutlichkeit" },
  { depth: "Verstehen", label: "Verständnis" },
  { depth: "Entscheiden", label: "Sicherheit" },
  { depth: "Handeln", label: "Zuversicht" },
] as const;

const PROMPTS: Record<string, string> = {
  Einstieg: "Wie deutlich spüre ich das gerade?",
  Wahrnehmen: "Wie deutlich spüre ich das gerade?",
  Verstehen: "Wie gut verstehe ich, was dahintersteckt?",
  Entscheiden: "Wie sicher bin ich, was ich möchte?",
  Handeln: "Wie zuversichtlich bin ich, es umzusetzen?",
  "Rückblick": "Wie sehr spüre ich, dass sich etwas verändert hat?",
};

/** Partner questions have no depth: they prepare a conversation (docs/feedback.md). */
export const FALLBACK_PROMPT = "Wie bereit fühle ich mich, darüber zu sprechen?";

export function ratingPrompt(depth: string | null): string {
  return (depth && PROMPTS[depth]) || FALLBACK_PROMPT;
}

export type RatedQuestion = { theme: string; depth: string | null; rating: number | null };

/**
 * One row per theme with the rating for each of the four stages (null = not rated yet).
 * Themes keep the order in which they first appear. Other depths (Einstieg, Rückblick) are left out.
 */
export function ratingsByTheme(rows: RatedQuestion[]): { theme: string; values: (number | null)[] }[] {
  const table = new Map<string, (number | null)[]>();
  for (const r of rows) {
    const i = STAGES.findIndex((s) => s.depth === r.depth);
    if (i < 0) continue;
    const values = table.get(r.theme) ?? STAGES.map(() => null);
    if (r.rating !== null) values[i] = r.rating;
    table.set(r.theme, values);
  }
  return [...table].map(([theme, values]) => ({ theme, values }));
}

// ---------------------------------------------------------------------------
// Result prompt (self mode): one concrete question per depth plus a sentence starter
// shown as placeholder (never saved). Replaces "Was nimmst du für dich mit?" and the
// separate insight/intention fields after the rating (docs/feedback.md).
// ---------------------------------------------------------------------------

export type ResultPrompt = { question: string; starter: string };

const RESULT_PROMPTS: Record<string, ResultPrompt> = {
  Einstieg: { question: "Was wünsche ich mir für die nächsten Wochen?", starter: "Ich wünsche mir, dass …" },
  Wahrnehmen: { question: "Was ist mir aufgefallen?", starter: "Mir ist aufgefallen, dass …" },
  Verstehen: { question: "Was steckt für mich dahinter?", starter: "Ich glaube, dahinter steckt …" },
  Entscheiden: { question: "Was möchte ich?", starter: "Ich möchte …" },
  Handeln: { question: "Was ist mein nächster kleiner Schritt?", starter: "Als Nächstes werde ich …" },
  "Rückblick": { question: "Was hat sich für mich verändert?", starter: "Ich merke, dass …" },
};

/** Partner mode (no depth) keeps its own wording. */
export const PARTNER_RESULT_PROMPT: ResultPrompt = {
  question: "Was ist dir klar geworden, und was möchtest du ansprechen?",
  starter: "",
};

export function resultPrompt(depth: string | null): ResultPrompt {
  return (depth && RESULT_PROMPTS[depth]) || PARTNER_RESULT_PROMPT;
}

// ---------------------------------------------------------------------------
// Deepening questions in self mode (docs/feedback.md): they have no depth, the texts follow the
// position 1-5 in the pool. Partner mode keeps PARTNER_RESULT_PROMPT and FALLBACK_PROMPT.
// ---------------------------------------------------------------------------

export type DeepeningPrompts = { result: ResultPrompt; rating: string };

const SELF_DEEPENING_PROMPTS: Record<number, DeepeningPrompts> = {
  1: {
    result: { question: "Was nehme ich daraus mit?", starter: "Ich nehme mit, dass …" },
    rating: PROMPTS["Rückblick"],
  },
  2: { result: RESULT_PROMPTS.Verstehen, rating: PROMPTS.Verstehen },
  3: { result: RESULT_PROMPTS.Wahrnehmen, rating: "Wie deutlich sehe ich das in meinem Alltag?" },
  4: {
    result: { question: "Was möchte ich ausprobieren?", starter: "Ich möchte ausprobieren, …" },
    rating: "Wie leicht fällt mir das gerade?",
  },
  5: {
    result: { question: "Was nehme ich mir fest vor?", starter: "Ich nehme mir vor, …" },
    rating: "Wie zuversichtlich bin ich, dass mir das im Alltag gelingt?",
  },
};

/** Result question and rating text of a self mode deepening question, null for other positions. */
export function selfDeepeningPrompts(poolPosition: number): DeepeningPrompts | null {
  return SELF_DEEPENING_PROMPTS[poolPosition] ?? null;
}

/** Result question and rating text for any question, base or deepening. */
export function questionPrompts(
  mode: "self" | "partner",
  question: { depth: string | null; pool_position?: number | null },
): DeepeningPrompts {
  const deepening = mode === "self" && question.pool_position ? selfDeepeningPrompts(question.pool_position) : null;
  if (deepening) return deepening;
  return { result: resultPrompt(mode === "self" ? question.depth : null), rating: ratingPrompt(question.depth) };
}
