// Evaluation by fixed rules (milestone V1c). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { themeNeeds, type ThemeSignal } from "../src/lib/deepening.ts";
import { evaluate } from "../src/lib/evaluation.ts";

const DEPTHS = ["Wahrnehmen", "Verstehen", "Entscheiden", "Handeln"];
const sig = (theme: string, extra: Partial<ThemeSignal>): ThemeSignal => ({
  theme, depth: null, status: "answered", rating: null, answered_at: "2026-12-01", ...extra,
});
const stages = (theme: string, ...ratings: number[]) => ratings.map((rating, i) => sig(theme, { depth: DEPTHS[i], rating }));
const run = (mode: "self" | "partner", themes: string[], signals: ThemeSignal[], statements?: Parameters<typeof evaluate>[2]) =>
  evaluate(themeNeeds(mode, themes, signals), signals, statements);
const one = (mode: "self" | "partner", signals: ThemeSignal[], statements?: Parameters<typeof evaluate>[2]) =>
  run(mode, ["A"], signals, statements).patterns[0]?.pattern ?? null;

test("self mode: each pattern at its threshold", () => {
  assert.equal(one("self", stages("A", 3, 4, 3, 3)), "understood_unsure");
  assert.equal(one("self", stages("A", 3, 3, 4, 3)), "clear_not_doing");
  assert.equal(one("self", stages("A", 2, 3, 3, 3)), "blurry");
  assert.equal(one("self", stages("A", 4, 4, 4, 4)), "steady");
  assert.equal(one("self", stages("A", 4, 4, 4)), null); // one stage missing
  assert.equal(one("self", stages("A", 3, 3, 3, 3)), null);
  assert.equal(one("self", [sig("A", { status: "skipped" }), sig("A", { status: "skipped" })]), "skipped");
  assert.equal(one("self", stages("A", 3, 3, 3, 3), { start: { A: 2 }, now: { A: 3 } }), "grown");
  assert.equal(one("self", stages("A", 3, 3, 3, 3), { start: { A: 3 }, now: { A: 3 } }), null);
});

test("partner mode: each pattern at its threshold", () => {
  const rated = (a: number, b: number) => [sig("A", { rating: a }), sig("A", { rating: b, answered_at: "2026-12-05" })];
  assert.equal(one("partner", rated(3, 2)), "low_readiness");
  assert.equal(one("partner", rated(3, 4)), "readier");
  assert.equal(one("partner", rated(4, 4)), null);
  assert.equal(one("partner", [sig("A", { discussed: "not_yet" })]), "not_talked");
  assert.equal(one("partner", [sig("A", { discussed: "yes", talk: "good" })]), "talk_good");
  // A difficult conversation is never covered by a good one or by a higher rating.
  assert.equal(one("partner", [...rated(3, 5), sig("A", { talk: "good" }), sig("A", { talk: "hard" })]), "talk_hard");
});

test("at most three patterns, each theme once, one that goes well, different patterns first", () => {
  const { patterns } = run("self", ["A", "B", "C", "D", "E"], [
    ...stages("A", 2, 3, 3, 3),
    ...stages("B", 2, 3, 3, 3),
    ...stages("C", 2, 4, 3, 3),
    ...stages("D", 5, 5, 5, 5),
    ...stages("E", 5, 5, 5, 5),
  ]);
  assert.equal(patterns.length, 3);
  assert.equal(new Set(patterns.map((p) => p.theme)).size, 3);
  assert.deepEqual(patterns.map((p) => p.pattern), ["steady", "understood_unsure", "blurry"]);
});

test("newer ratings from deepening questions replace clarity, understanding and confidence", () => {
  const base = stages("A", 2, 3, 4, 2);
  const later = (pool_position: number, rating: number) => sig("A", { pool_position, rating, answered_at: "2027-01-10" });
  assert.equal(one("self", [...base, later(3, 4), later(2, 4), later(5, 4)]), "steady");
  assert.equal(one("self", [later(3, 4), later(2, 4), later(5, 4), ...base]), "steady"); // order does not matter
  assert.equal(one("self", [...base, later(1, 5), later(4, 5)]), "clear_not_doing"); // positions 1 and 4 replace nothing
});

test("themes without ratings are named, unless a pattern already covers them", () => {
  const e = run("self", ["A", "B", "C"], [
    ...stages("A", 3, 3, 3, 3),
    sig("B", { status: "skipped" }),
    sig("B", { status: "skipped" }),
  ]);
  assert.deepEqual(e.tooFew, ["C"]);
  assert.deepEqual(e.patterns, [{ theme: "B", pattern: "skipped" }]);
});
