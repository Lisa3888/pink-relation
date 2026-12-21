import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getAssessmentConsent, getAssessments, type StoredAssessment } from "./assessment-server";
import { kindOrder } from "./assessment";
import type { Mode } from "./constants";
import {
  deepeningText,
  intentionOf,
  INTENTION_PLACEHOLDER,
  isShownOnce,
  remainingPools,
  suggestThemes,
  themeNeeds,
  type NeedReason,
  type RoundPath,
  type ThemeSignal,
} from "./deepening";
import { evaluate, EVALUATION_EVERY, type Evaluation } from "./evaluation";
import { EXPERIENCES } from "./feedback";
import { SET_ASIDE, type HistoryItem } from "./selection";

// Loads what the deepening flow needs (milestone V1b). The rules are pure functions in deepening.ts.

export type Question = {
  id: number;
  category: string;
  text: string;
  tip: string;
  position: number;
  round: number | null;
  depth: string | null;
  impulses: string[];
  phase: "basis" | "vertiefung";
  pool_position: number | null;
};

export type HistoryRow = HistoryItem & { id: string; rating: number | null };

export type Round = {
  id: string;
  number: number;
  path: RoundPath;
  themes: string[];
  question_ids: number[];
  completed_at: string | null;
  assessment_declined: boolean;
};

export type ModeData = { questions: Question[]; history: HistoryRow[]; rounds: Round[] };

/** All questions of the mode, the user's history for them and the rounds (oldest first). */
export async function loadModeData(supabase: SupabaseClient, userId: string, mode: Mode): Promise<ModeData> {
  const [questions, history, rounds] = await Promise.all([
    supabase
      .from("questions")
      .select("id, category, text, tip, position, round, depth, impulses, phase, pool_position")
      .eq("mode", mode),
    supabase
      .from("user_questions")
      .select("id, question_id, status, shown_at, answered_at, skipped_at, skip_reason, skip_count, return_after, rating")
      .eq("user_id", userId),
    supabase
      .from("deepening_rounds")
      .select("id, number, path, themes, question_ids, completed_at, assessment_declined")
      .eq("user_id", userId)
      .eq("mode", mode)
      .order("number"),
  ]);
  if (questions.error || history.error || rounds.error) throw new Error("Could not load questions or history");
  const all = questions.data as Question[];
  const ids = new Set(all.map((q) => q.id));
  return {
    questions: all,
    // Only history for this mode's questions counts.
    history: (history.data as HistoryRow[]).filter((h) => ids.has(h.question_id)),
    rounds: rounds.data as Round[],
  };
}

/** The 30 base questions are through: each one was answered or skipped at least once. */
export function isBaseDone({ questions, history }: ModeData): boolean {
  const passed = new Set(history.filter(isShownOnce).map((h) => h.question_id));
  return questions.every((q) => q.phase !== "basis" || passed.has(q.id));
}

/** Unused deepening questions per theme. */
export function poolsOf({ questions, history }: ModeData) {
  const pool = questions.flatMap((q) => (q.pool_position === null ? [] : [{ ...q, pool_position: q.pool_position }]));
  return remainingPools(pool, new Set(history.map((h) => h.question_id)));
}

type Planned = { theme: string; depth: string | null; intention: string | null; result: string | null };

/** What the user planned at stage Handeln, per theme (self mode), in the order of the questions. */
async function loadPlanned(supabase: SupabaseClient, { questions, history }: ModeData): Promise<Planned[]> {
  const acting = questions.filter((q) => q.depth === "Handeln").sort((a, b) => a.position - b.position);
  const rowOf = new Map(history.map((h) => [h.question_id, h.id]));
  const ids = acting.flatMap((q) => rowOf.get(q.id) ?? []);
  if (!ids.length) return [];
  const { data } = await supabase
    .from("reflections")
    .select("user_question_id, intention, result")
    .in("user_question_id", ids);
  const byRow = new Map((data ?? []).map((r) => [r.user_question_id as string, r]));
  return acting.flatMap((q) => {
    const r = byRow.get(rowOf.get(q.id) ?? "");
    return r ? [{ theme: q.category, depth: q.depth, intention: r.intention, result: r.result }] : [];
  });
}

/** The question as shown: "[dein Vorsatz]" is replaced by the user's own words. */
export async function withIntention(supabase: SupabaseClient, data: ModeData, question: Question): Promise<Question> {
  if (!question.text.includes(INTENTION_PLACEHOLDER)) return question;
  const planned = await loadPlanned(supabase, data);
  return { ...question, text: deepeningText(question.text, intentionOf(question.category, planned)) };
}

export type Choice = {
  /** Right after the 30 questions, before the first round. */
  first: boolean;
  /** Unused questions per theme, in the order of the collection. */
  left: { theme: string; count: number }[];
  suggestion: { theme: string; reason: NeedReason | null }[];
  /** Look back, only before the first round and in self mode. */
  intentions: { theme: string; text: string }[];
  assessments: StoredAssessment[];
  /** After the 30 questions and after every 4th round, until the next round starts. */
  evaluation: Evaluation | null;
  /** Number of answered questions in this mode. */
  answered: number;
};

/** The first two answers describe a good conversation, the next two a difficult one. */
function talkOf(answers: Record<string, unknown> | undefined): ThemeSignal["talk"] {
  const felt = Array.isArray(answers?.experiences) ? (answers.experiences as string[]) : [];
  if (felt.includes(EXPERIENCES[2]) || felt.includes(EXPERIENCES[3])) return "hard";
  return felt.includes(EXPERIENCES[0]) || felt.includes(EXPERIENCES[1]) ? "good" : null;
}

/** Everything for "Wie möchtest du weitergehen?". */
export async function loadChoice(
  supabase: SupabaseClient,
  userId: string,
  mode: Mode,
  data: ModeData,
): Promise<Choice> {
  const first = data.rounds.length === 0;
  const lookBack = first && mode === "self";
  const evaluationDue = first || data.rounds.at(-1)!.number % EVALUATION_EVERY === 0;
  const [{ data: feedback }, planned, assessments] = await Promise.all([
    supabase.from("feedback").select("user_question_id, type, answers").in("type", ["conversation", "round"]),
    lookBack ? loadPlanned(supabase, data) : [],
    evaluationDue && mode === "self" ? getAssessments(supabase, userId) : [],
  ]);

  const answersOf = (type: string) => (feedback ?? []).filter((f) => f.type === type);
  const conversations = new Map(
    answersOf("conversation").map((f) => [f.user_question_id as string, f.answers as Record<string, unknown>]),
  );
  const wishes = answersOf("round").map((f) => String((f.answers as Record<string, unknown>).deepen ?? ""));
  const byId = new Map(data.questions.map((q) => [q.id, q]));
  const signals: ThemeSignal[] = data.history.map((h) => ({
    theme: byId.get(h.question_id)!.category,
    depth: byId.get(h.question_id)!.depth,
    pool_position: byId.get(h.question_id)!.pool_position,
    // Put aside is not skipped: it says nothing about the theme.
    status: h.skip_reason === SET_ASIDE && h.status === "skipped" ? "open" : h.status,
    rating: h.rating,
    answered_at: h.answered_at,
    discussed: (conversations.get(h.id)?.discussed as ThemeSignal["discussed"]) ?? null,
    talk: talkOf(conversations.get(h.id)),
  }));

  const pools = poolsOf(data);
  const themes = [...pools.keys()];
  const needs = themeNeeds(mode, themes, signals, wishes);
  const start = assessments.find((a) => a.kind === "start");
  const latest = [...assessments].sort((a, b) => kindOrder(a.kind) - kindOrder(b.kind)).at(-1);
  return {
    first,
    left: themes.map((theme) => ({ theme, count: pools.get(theme)!.length })),
    suggestion: suggestThemes(needs, pools).map((n) => ({
      theme: n.theme,
      reason: n.reasons[0] ?? null,
    })),
    intentions: planned.flatMap((p) => {
      const text = intentionOf(p.theme, planned);
      return text ? [{ theme: p.theme, text }] : [];
    }),
    assessments: first ? assessments : [],
    evaluation: evaluationDue
      ? evaluate(
          needs,
          signals,
          start && latest ? { start: start.answers.statements, now: latest.answers.statements } : null,
        )
      : null,
    answered: data.history.filter((h) => h.status === "answered").length,
  };
}

/**
 * The finished round whose optional self-assessment is still open: every second round, self mode,
 * only with consent, only right after the round and until "Jetzt nicht".
 */
export async function getRoundAssessment(
  supabase: SupabaseClient,
  userId: string,
): Promise<{ roundId: string; kind: `round_${number}` } | null> {
  const { data } = await supabase
    .from("deepening_rounds")
    .select("id, number, completed_at, assessment_declined")
    .eq("user_id", userId)
    .eq("mode", "self")
    .order("number", { ascending: false })
    .limit(1);
  const last = data?.[0];
  if (!last?.completed_at || last.assessment_declined || last.number % 2 !== 0) return null;
  const [consent, assessments] = await Promise.all([
    getAssessmentConsent(supabase, userId),
    getAssessments(supabase, userId),
  ]);
  const kind = `round_${last.number as number}` as const;
  if (consent !== true || assessments.some((a) => a.kind === kind)) return null;
  return { roundId: last.id as string, kind };
}
