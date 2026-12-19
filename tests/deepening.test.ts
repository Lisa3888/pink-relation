// Deepening after the 30 days (milestone V1a). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  deepeningText,
  intentionOf,
  isRoundComplete,
  NO_INTENTION_TEXT,
  planRound,
  remainingPools,
  ROUND_SIZE,
  suggestThemes,
  themeNeeds,
  type PoolQuestion,
  type ThemeSignal,
} from "../src/lib/deepening.ts";
import { decideToday, type HistoryItem } from "../src/lib/selection.ts";

// The approved collection (the migration is compared with it in npm run test:db).
type Q = PoolQuestion & { text: string };
const seed = fs.readFileSync(new URL("../supabase/seed/vertiefung.md", import.meta.url), "utf8");
const load = (prefix: string): Q[] =>
  [...seed.matchAll(new RegExp(`^\\| ${prefix}(\\d+) \\| ([^|]+) \\| (\\d) \\| ([^|]+) \\|`, "gm"))].map((m) => ({
    id: 100 + Number(m[1]),
    position: 30 + Number(m[1]),
    category: m[2].trim(),
    pool_position: Number(m[3]),
    text: m[4].trim(),
  }));
const self = load("V");
const partner = load("VP");
const SELF = [...new Set(self.map((q) => q.category))];
const PARTNER = [...new Set(partner.map((q) => q.category))];
const ids = (qs: Q[]) => new Set(qs.map((q) => q.id));
const label = (qs: Q[]) => qs.map((q) => `${q.category} ${q.pool_position}`);

const sig = (theme: string, depth: string | null, rating: number | null, extra: Partial<ThemeSignal> = {}): ThemeSignal => ({
  theme, depth, rating, status: "answered", answered_at: "2026-12-01T10:00:00Z", ...extra,
});
const stages = (theme: string, w: number, v: number, e: number, h: number) =>
  [sig(theme, "Wahrnehmen", w), sig(theme, "Verstehen", v), sig(theme, "Entscheiden", e), sig(theme, "Handeln", h)];
const reasonsOf = (needs: ReturnType<typeof themeNeeds>, theme: string) => needs.find((n) => n.theme === theme)!.reasons;

test("pools: 7 x 5 in self mode, 10 x 5 in partner mode", () => {
  assert.equal(self.length, 35);
  assert.equal(partner.length, 50);
  assert.equal(SELF.length, 7);
  assert.equal(PARTNER.length, 10);
});

test("need, self mode: each rule at its threshold", () => {
  const needs = themeNeeds(
    "self",
    SELF,
    [
      ...stages("Wahrnehmen", 3, 4, 3, 3), // understood (4), unsure (3)
      ...stages("Bedürfnisse", 3, 3, 4, 3), // clear (4), not doing (3)
      ...stages("Grenzen", 2, 3, 3, 3), // blurry (2)
      ...stages("Selbstmitgefühl", 3, 3, 3, 2), // low confidence (2)
      ...stages("Wertschätzung", 5, 5, 5, 5), // steady: no need
      ...stages("Energie", 3, 3, 3, 3), // nothing matches
      sig("Werte", "Verstehen", null, { status: "skipped" }),
      sig("Werte", "Handeln", null, { status: "skipped" }),
    ],
    ["Energie"],
  );
  assert.deepEqual(reasonsOf(needs, "Wahrnehmen"), ["understood_unsure"]);
  assert.deepEqual(reasonsOf(needs, "Bedürfnisse"), ["clear_not_doing"]);
  assert.deepEqual(reasonsOf(needs, "Grenzen"), ["blurry"]);
  assert.deepEqual(reasonsOf(needs, "Selbstmitgefühl"), ["low_confidence"]);
  assert.deepEqual(reasonsOf(needs, "Wertschätzung"), []);
  assert.deepEqual(reasonsOf(needs, "Energie"), ["wish"]);
  assert.deepEqual(reasonsOf(needs, "Werte"), ["skipped"]);
  assert.equal(needs.at(-1)!.theme, "Wertschätzung");
});

test("need: more reasons first, then the lower rating; one skipped question is no need", () => {
  const needs = themeNeeds("self", ["Werte", "Energie", "Grenzen"], [
    ...stages("Werte", 2, 3, 3, 3),
    ...stages("Energie", 1, 3, 3, 3),
    ...stages("Grenzen", 2, 4, 3, 3),
    sig("Werte", null, null, { status: "skipped" }),
  ]);
  assert.deepEqual(needs.map((n) => n.theme), ["Grenzen", "Energie", "Werte"]);
  assert.deepEqual(reasonsOf(needs, "Werte"), ["blurry"]);
});

test("need, partner mode: latest rating and conversation feedback", () => {
  const needs = themeNeeds("partner", PARTNER, [
    sig("Nähe", null, 1, { answered_at: "2026-12-01T10:00:00Z" }),
    sig("Nähe", null, 4, { answered_at: "2026-12-09T10:00:00Z" }),
    sig("Konflikt", null, 4, { answered_at: "2026-12-01T10:00:00Z" }),
    sig("Konflikt", null, 2, { answered_at: "2026-12-09T10:00:00Z", discussed: "no" }),
    sig("Alltag", null, 5, { discussed: "not_yet" }),
    sig("Gefühle", null, 5, { discussed: "yes" }),
  ]);
  assert.deepEqual(needs[0], { theme: "Konflikt", reasons: ["low_readiness", "not_talked"], lowest: 2, steady: false, readier: false });
  assert.deepEqual(reasonsOf(needs, "Alltag"), ["not_talked"]);
  assert.deepEqual(reasonsOf(needs, "Nähe"), []);
  assert.deepEqual(reasonsOf(needs, "Gefühle"), []);
});

test("hakt: two to three themes that fill a round, used-up themes left out", () => {
  const full = remainingPools(self, new Set());
  assert.equal(suggestThemes(themeNeeds("self", SELF, []), full).length, 2); // nothing stands out
  const needs = themeNeeds("self", SELF, SELF.flatMap((t) => stages(t, 2, 3, 3, 3)));
  assert.equal(suggestThemes(needs, full).length, 3);
  const used = remainingPools(self, ids(self.filter((q) => q.category === needs[0].theme)));
  assert.ok(!suggestThemes(needs, used).some((n) => n.theme === needs[0].theme));
  // Two themes with three questions each do not fill a round: a third one joins.
  const short = remainingPools(self, ids(self.filter((q) => q.pool_position <= 2)));
  assert.equal(suggestThemes(themeNeeds("self", SELF, []), short).length, 3);
});

test("hakt / wahl: 7 questions, themes take turns, each in order 1 to 5", () => {
  const pools = remainingPools(self, new Set());
  const three = planRound("hakt", pools, ["Grenzen", "Werte", "Energie"]);
  assert.ok(three.kind === "ready");
  assert.deepEqual(label(three.questions), [
    "Grenzen 1", "Werte 1", "Energie 1", "Grenzen 2", "Werte 2", "Energie 2", "Grenzen 3",
  ]);
  const two = planRound("wahl", pools, ["Grenzen", "Werte"]);
  assert.ok(two.kind === "ready");
  assert.equal(two.questions.length, ROUND_SIZE);
});

test("one theme alone does not fill a round: other themes are suggested", () => {
  const plan = planRound("wahl", remainingPools(self, new Set()), ["Grenzen"]);
  assert.ok(plan.kind === "needs_themes");
  assert.equal(plan.available, 5);
  assert.deepEqual(plan.usedUp, []);
  assert.deepEqual(plan.suggestions, SELF.filter((t) => t !== "Grenzen"));
  const used = planRound("wahl", remainingPools(self, ids(self.filter((q) => q.category === "Grenzen"))), ["Grenzen"]);
  assert.ok(used.kind === "needs_themes");
  assert.deepEqual(used.usedUp, ["Grenzen"]);
});

test("alle: self mode has each theme once per round; all pools done after 5 rounds", () => {
  const shown = new Set<number>();
  for (let round = 1; round <= 5; round++) {
    const plan = planRound("alle", remainingPools(self, shown));
    assert.ok(plan.kind === "ready");
    assert.deepEqual(label(plan.questions), SELF.map((t) => `${t} ${round}`));
    plan.questions.forEach((q) => shown.add(q.id));
  }
  assert.deepEqual(planRound("alle", remainingPools(self, shown)), { kind: "all_done" });
  assert.deepEqual(planRound("wahl", remainingPools(self, shown), ["Grenzen"]), { kind: "all_done" });
});

test("alle: partner mode stays even, repeats nothing, ends with the last single question", () => {
  const shown = new Set<number>();
  const sizes: number[] = [];
  for (;;) {
    const pools = remainingPools(partner, shown);
    const plan = planRound("alle", pools);
    if (plan.kind !== "ready") break;
    sizes.push(plan.questions.length);
    for (const q of plan.questions) {
      assert.ok(!shown.has(q.id));
      shown.add(q.id);
    }
    const left = [...remainingPools(partner, shown).values()].map((p) => p.length);
    assert.ok(Math.max(...left) - Math.min(...left) <= 1, "pools are used evenly");
  }
  assert.deepEqual(sizes, [7, 7, 7, 7, 7, 7, 7, 1]);
});

test("rhythm stays: a round runs through decideToday like the base questions", () => {
  const plan = planRound("alle", remainingPools(self, new Set()));
  assert.ok(plan.kind === "ready");
  const answered = (id: number, at: string): HistoryItem => ({
    question_id: id, status: "answered", shown_at: at, answered_at: at, skip_count: 0, return_after: null,
  });
  // Base question 30 answered today: the round starts tomorrow (daily) or in a week (weekly).
  const history = [answered(30, "2026-12-19T10:00:00Z")];
  const on = (day: string, rhythm: "daily" | "weekly") =>
    decideToday({ ordered: plan.questions, history, rhythm, now: new Date(`${day}T12:00:00Z`) }).kind;
  assert.equal(on("2026-12-19", "daily"), "wait");
  assert.equal(on("2026-12-20", "daily"), "new");
  assert.equal(on("2026-12-20", "weekly"), "wait");
  assert.equal(on("2026-12-26", "weekly"), "new");
});

test("round is complete when every question was answered or skipped", () => {
  assert.equal(isRoundComplete([1, 2], [{ question_id: 1, status: "answered" }]), false);
  assert.equal(isRoundComplete([1, 2], [{ question_id: 1, status: "answered" }, { question_id: 2, status: "open" }]), false);
  assert.equal(isRoundComplete([1, 2], [{ question_id: 1, status: "answered" }, { question_id: 2, status: "skipped" }]), true);
});

test("question 1 shows the intention of the same theme, or the general question", () => {
  const first = self.find((q) => q.category === "Grenzen" && q.pool_position === 1)!;
  const reflections = [
    { theme: "Werte", depth: "Handeln", intention: "anderes Thema", result: null },
    { theme: "Grenzen", depth: "Entscheiden", intention: "andere Stufe", result: null },
    { theme: "Grenzen", depth: "Handeln", intention: " Ich sage einmal Nein ", result: "nicht dieser" },
    { theme: "Bedürfnisse", depth: "Handeln", intention: " ", result: "Als Nächstes werde ich ruhen" },
  ];
  assert.equal(
    deepeningText(first.text, intentionOf("Grenzen", reflections)),
    "Du hattest dir vorgenommen: „Ich sage einmal Nein“. Was ist daraus geworden?",
  );
  assert.equal(intentionOf("Bedürfnisse", reflections), "Als Nächstes werde ich ruhen");
  assert.equal(intentionOf("Energie", reflections), null);
  assert.equal(deepeningText(first.text, null), NO_INTENTION_TEXT);
  assert.equal(deepeningText(first.text, "  "), NO_INTENTION_TEXT);
  assert.ok(seed.includes(`„${NO_INTENTION_TEXT}“`));
  const second = self.find((q) => q.pool_position === 2)!;
  assert.equal(deepeningText(second.text, "x"), second.text);
});

test("a long intention is cut at a word end", () => {
  const first = self.find((q) => q.pool_position === 1)!;
  const shown = (own: string) => deepeningText(first.text, own).match(/„(.*)“/)![1];
  assert.equal(shown("a".repeat(150)), "a".repeat(150));
  const long = shown("Ich gehe spazieren, ".repeat(20));
  assert.ok(long.length <= 152 && /(Ich|gehe|spazieren) …$/.test(long));
  assert.equal(shown("a".repeat(400)), "a".repeat(150) + " …");
});
