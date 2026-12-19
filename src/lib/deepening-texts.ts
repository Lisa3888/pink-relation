import type { NeedReason, RoundPath } from "./deepening";
import type { Pattern } from "./evaluation";

// Approved texts of the deepening flow (docs/vertiefen.md, 2026-12-19).

export const PATHS: { value: RoundPath; label: string; description: string }[] = [
  { value: "hakt", label: "Wo es noch hakt", description: "Wir schlagen dir zwei bis drei Themen vor und sagen dir, warum." },
  { value: "alle", label: "Alle Themen gleichmäßig", description: "Du gehst quer durch die Themen, ohne Schwerpunkt." },
  { value: "wahl", label: "Selbst wählen", description: "Du suchst dir aus, was dich gerade beschäftigt." },
];

/** What stands out in a theme (suggestion and evaluation): [before the theme name, after it]. The name is shown in bold. */
const OBSERVATIONS: Record<NeedReason | Pattern | "none", [string, string]> = {
  understood_unsure: ["Bei ", " fühlst du dich dir schon recht nah. Was du möchtest, fühlt sich noch nicht ganz klar an."],
  clear_not_doing: ["Bei ", " spürst du, was du möchtest. Der Schritt ins Tun fühlt sich noch unsicher an."],
  blurry: ["Bei ", " fühlt sich vieles noch unscharf an."],
  low_confidence: ["Bei ", " fühlt sich der nächste Schritt noch unsicher an."],
  wish: ["Du wolltest ", " gern vertiefen."],
  low_readiness: ["Bei ", " fühlst du dich noch nicht bereit zu sprechen."],
  not_talked: ["Zu ", " hat sich ein Gespräch bisher noch nicht richtig angefühlt."],
  skipped: ["Bei ", " hat es sich gerade nicht richtig angefühlt, manche Fragen zu beantworten."],
  talk_hard: ["Das Gespräch zu ", " hat sich für dich schwierig angefühlt."],
  steady: ["Bei ", " fühlst du dich auf jeder Stufe sicher."],
  grown: ["Bei ", " erlebst du dich heute anders als am Start. Es fühlt sich stimmiger an."],
  talk_good: ["Das Gespräch zu ", " hat sich für dich gut angefühlt."],
  readier: ["Bei ", " fühlst du dich bereiter als zuvor."],
  none: ["Bei ", " ist gerade nichts Besonderes aufgefallen. Es kann trotzdem guttun, genauer hinzuschauen."],
};

export const observation = (reason: NeedReason | Pattern | null): [string, string] => OBSERVATIONS[reason ?? "none"];

/** "Zum Mitnehmen" per pattern. */
export const TAKEAWAYS: Record<Pattern, string> = {
  understood_unsure:
    "Verstehen kommt oft vor Entscheiden. Eine kleine Entscheidung, die du jederzeit ändern darfst, macht es greifbar.",
  clear_not_doing: "Mach den Schritt so klein, dass du ihn kaum verfehlen kannst.",
  blurry: "Beobachten reicht. Du musst nichts verändern, um es besser zu sehen.",
  skipped: "Das kann ein guter Schutz sein. Du entscheidest, ob und wann du dich dem Thema wieder näherst.",
  grown: "Veränderung entsteht oft in kleinen Schritten. Du hast sie gemacht.",
  steady: "Was dir hier gelingt, darfst du bewusst als Kraftquelle nutzen.",
  not_talked:
    "Du musst nicht sofort sprechen. Überlege, welcher Satz aus deinen Antworten ein guter Anfang wäre, und wann es für dich passt.",
  talk_good: "Merk dir, was geholfen hat, und nutze es für andere Themen.",
  talk_hard:
    "Ein schweres Gespräch ist nicht gescheitert. Was würdest du beim nächsten Mal brauchen? Wenn Gespräche dich regelmäßig verletzen, findest du Anlaufstellen auf der Hilfeseite.",
  low_readiness: "Das ist in Ordnung. Du entscheidest, wann es so weit ist.",
  readier: "Kleine Schritte zählen. Du kannst dir jetzt aussuchen, wie du anfangen möchtest.",
};
