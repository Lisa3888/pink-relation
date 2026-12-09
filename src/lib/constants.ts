// Shared labels and value lists (UI in German, values match the database enums).

export type Mode = "self" | "partner";
export type Rhythm = "daily" | "every_2_days" | "three_per_week" | "weekly";

export const MODES: { value: Mode; label: string; description: string }[] = [
  {
    value: "self",
    label: "Die Beziehung zu mir selbst",
    description: "Fragen, mit denen du dir selbst näherkommst.",
  },
  {
    value: "partner",
    label: "Die Beziehung zu meiner*m Partner*in",
    description: "Du klärst eine Frage für dich und entscheidest, ob ihr sie gemeinsam besprecht.",
  },
];

export const RHYTHMS: { value: Rhythm; label: string }[] = [
  { value: "daily", label: "Täglich" },
  { value: "every_2_days", label: "Alle 2 Tage" },
  { value: "three_per_week", label: "3-mal pro Woche" },
  { value: "weekly", label: "Wöchentlich" },
];

export const isMode = (v: unknown): v is Mode => v === "self" || v === "partner";
export const isRhythm = (v: unknown): v is Rhythm => RHYTHMS.some((r) => r.value === v);
