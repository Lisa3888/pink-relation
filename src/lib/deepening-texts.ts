import type { NeedReason, RoundPath } from "./deepening";

// Approved texts of the deepening flow (docs/vertiefen.md, 2026-12-19).

export const PATHS: { value: RoundPath; label: string; description: string }[] = [
  { value: "hakt", label: "Wo es noch hakt", description: "Wir schlagen dir zwei bis drei Themen vor und sagen dir, warum." },
  { value: "alle", label: "Alle Themen gleichmäßig", description: "Du gehst quer durch die Themen, ohne Schwerpunkt." },
  { value: "wahl", label: "Selbst wählen", description: "Du suchst dir aus, was dich gerade beschäftigt." },
];

/** Why a theme is suggested: [before the theme name, after it]. The name is shown in bold. */
const OBSERVATIONS: Record<NeedReason | "none", [string, string]> = {
  understood_unsure: ["Bei ", " fühlst du dich dir schon recht nah. Was du möchtest, fühlt sich noch nicht ganz klar an."],
  clear_not_doing: ["Bei ", " spürst du, was du möchtest. Der Schritt ins Tun fühlt sich noch unsicher an."],
  blurry: ["Bei ", " fühlt sich vieles noch unscharf an."],
  low_confidence: ["Bei ", " fühlt sich der nächste Schritt noch unsicher an."],
  wish: ["Du wolltest ", " gern vertiefen."],
  low_readiness: ["Bei ", " fühlst du dich noch nicht bereit zu sprechen."],
  not_talked: ["Zu ", " hat sich ein Gespräch bisher noch nicht richtig angefühlt."],
  skipped: ["Bei ", " hat es sich gerade nicht richtig angefühlt, manche Fragen zu beantworten."],
  none: ["Bei ", " ist gerade nichts Besonderes aufgefallen. Es kann trotzdem guttun, genauer hinzuschauen."],
};

export const observation = (reason: NeedReason | null): [string, string] => OBSERVATIONS[reason ?? "none"];
