// Self-assessments (milestone S3). Pure functions and fixed texts, shared by client and server.
// Texts: seven own statements from docs/feedback.md, SCS short form (German) from docs/scs-sf-de.md.

/** round_2, round_4, …: optional, after every second deepening round (V1b). */
export type AssessmentKind = "start" | "midpoint" | "end" | `round_${number}`;

const KIND_LABEL: Record<string, string> = { start: "Start", midpoint: "Halbzeit", end: "Ende" };

export const kindLabel = (kind: AssessmentKind): string =>
  KIND_LABEL[kind] ?? kind.replace("round_", "Staffel ");

/** Same rule as the check in the database. */
export const isAssessmentKind = (v: unknown): v is AssessmentKind =>
  typeof v === "string" && (v in KIND_LABEL || /^round_\d*[02468]$/.test(v));

/** Position in time: start, midpoint, end, then the rounds by number. */
export const kindOrder = (kind: AssessmentKind): number =>
  ({ start: -3, midpoint: -2, end: -1 })[kind as string] ?? Number(kind.replace("round_", ""));

/** Seven own statements, one per theme. Scale 1 "stimmt gar nicht" to 5 "stimmt völlig". */
export const STATEMENTS = [
  { theme: "Wahrnehmen", text: "Ich merke früh, wie es mir gerade geht." },
  { theme: "Bedürfnisse", text: "Ich weiß, was ich im Moment brauche." },
  { theme: "Grenzen", text: "Ich sage Nein, wenn ich Nein meine." },
  { theme: "Selbstmitgefühl", text: "Ich gehe freundlich mit mir um, wenn etwas schiefgeht." },
  { theme: "Wertschätzung", text: "Ich sehe, was ich gut mache." },
  { theme: "Energie", text: "Ich tue regelmäßig etwas, das mir Kraft gibt." },
  { theme: "Werte", text: "Mein Alltag passt zu dem, was mir wichtig ist." },
] as const;

type Subscale = "SK" | "SJ" | "CH" | "IS" | "MI" | "OI";

/**
 * SCS short form, German items taken verbatim from the SCS-D (Hupfeld & Ruffieux, 2011)
 * via the short-form mapping (Raes et al., 2011). Scale 1 "Fast niemals" to 5 "Fast immer".
 */
export const SCS_ITEMS: { text: string; subscale: Subscale; reverse: boolean }[] = [
  { subscale: "OI", reverse: true, text: "Wenn ich bei etwas versage, was mir wichtig ist, werde ich von Gefühlen der Unzulänglichkeit aufgezehrt." },
  { subscale: "SK", reverse: false, text: "Ich versuche verständnisvoll und geduldig gegenüber jenen Zügen meiner Persönlichkeit zu sein, die ich nicht mag." },
  { subscale: "MI", reverse: false, text: "Wenn etwas Unangenehmes passiert, versuche ich einen ausgewogenen Überblick über die Situation zu erlangen." },
  { subscale: "IS", reverse: true, text: "Wenn es mir schlecht geht, neige ich dazu zu glauben, dass die meisten anderen Menschen wahrscheinlich glücklicher sind als ich." },
  { subscale: "CH", reverse: false, text: "Ich versuche, meine Fehler als Teil der menschlichen Natur zu sehen." },
  { subscale: "SK", reverse: false, text: "Wenn ich eine sehr schwere Zeit durchmache, schenke ich mir selbst die Zuwendung und Einfühlsamkeit, die ich brauche." },
  { subscale: "MI", reverse: false, text: "Wenn mich etwas aufregt, versuche ich meine Gefühle im Gleichgewicht zu halten." },
  { subscale: "IS", reverse: true, text: "Wenn mir etwas für mich Wichtiges misslingt, glaube ich oft, dass nur ich allein versage." },
  { subscale: "OI", reverse: true, text: "Wenn ich mich niedergeschlagen fühle, neige ich dazu nur noch auf das zu achten, was nicht in Ordnung ist." },
  { subscale: "CH", reverse: false, text: "Wenn ich mich auf irgendeine Art unzulänglich fühle, versuche ich mich daran zu erinnern, dass die meisten Leute solche Gefühle der Unzulänglichkeit haben." },
  { subscale: "SJ", reverse: true, text: "Ich missbillige und verurteile meine eigenen Fehler und Schwächen." },
  { subscale: "SJ", reverse: true, text: "Ich bin intolerant und unduldsam gegenüber denjenigen Seiten meiner Persönlichkeit, die ich nicht mag." },
];

export const SCS_SOURCE =
  "Self-Compassion Scale, Kurzform: Neff, K. D. (2003); Raes, F. et al. (2011). Deutsche Aussagen aus der SCS-D: Hupfeld, J. & Ruffieux, N. (2011).";

export type AssessmentAnswers = { statements: Record<string, number>; scs: number[] };

const isScore = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 5;

/** Validates answers: every statement and every SCS item needs a value from 1 to 5. */
export function cleanAssessment(raw: unknown): AssessmentAnswers | null {
  if (!raw || typeof raw !== "object") return null;
  const { statements, scs } = raw as { statements?: Record<string, unknown>; scs?: unknown[] };
  if (!statements || !Array.isArray(scs) || scs.length !== SCS_ITEMS.length) return null;
  const clean: Record<string, number> = {};
  for (const s of STATEMENTS) {
    const v = statements[s.theme];
    if (!isScore(v)) return null;
    clean[s.theme] = v;
  }
  if (!scs.every(isScore)) return null;
  return { statements: clean, scs: scs as number[] };
}

/** SCS-SF total: reverse negative items, mean per subscale, mean of the six subscale means. */
export function scsTotal(scs: number[]): number {
  const bySub = new Map<Subscale, number[]>();
  SCS_ITEMS.forEach((item, i) => {
    const v = item.reverse ? 6 - scs[i] : scs[i];
    bySub.set(item.subscale, [...(bySub.get(item.subscale) ?? []), v]);
  });
  const means = [...bySub.values()].map((vs) => vs.reduce((a, b) => a + b, 0) / vs.length);
  return means.reduce((a, b) => a + b, 0) / means.length;
}

/**
 * Which assessment is due. `done` = number of self questions answered or skipped.
 * Start before the first 15, midpoint after 15, end after 30. Consent first (null = ask).
 */
export function pendingAssessment(params: {
  consent: boolean | null;
  existing: Set<AssessmentKind>;
  done: number;
}): { kind: AssessmentKind; needsConsent: boolean } | null {
  const { consent, existing, done } = params;
  if (consent === false) return null;
  let kind: AssessmentKind | null = null;
  if (done >= 30 && !existing.has("end")) kind = "end";
  else if (done >= 15 && done < 30 && !existing.has("midpoint")) kind = "midpoint";
  else if (done < 15 && !existing.has("start")) kind = "start";
  return kind ? { kind, needsConsent: consent === null } : null;
}

/** Signed change, rounded to one decimal, for display without any evaluation. */
export function formatChange(from: number, to: number): string {
  const d = Math.round((to - from) * 10) / 10;
  if (d === 0) return "gleich";
  return (d > 0 ? "+" : "−") + Math.abs(d).toLocaleString("de-DE");
}

export const NOT_A_DIAGNOSIS = "Selbsteinschätzung, keine Diagnose.";
