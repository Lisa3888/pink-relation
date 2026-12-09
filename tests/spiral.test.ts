// Spiral order for self mode (milestone S1). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  decideToday,
  randomThemeOrders,
  spiralOrder,
  themesOfRound,
  type HistoryItem,
  type SpiralQuestion,
} from "../src/lib/selection.ts";

// The 30 self questions as written by the spiral migration (ids = positions here).
const sql = fs.readFileSync(
  new URL("../supabase/migrations/20261210000007_self_spiral.sql", import.meta.url),
  "utf8",
);
const qs: (SpiralQuestion & { depth: string })[] = [
  ...sql.matchAll(/\((\d+), (\d), '([^']+)', '([^']+)', '/g),
].map((m) => ({ id: Number(m[1]), position: Number(m[1]), round: Number(m[2]), category: m[3], depth: m[4] }));

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

test("migration contains 30 self questions in rounds 0-5", () => {
  assert.equal(qs.length, 30);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((r) => qs.filter((q) => q.round === r).length), [1, 7, 7, 7, 7, 1]);
  assert.equal(themesOfRound(qs, 1).length, 7);
});

test("theme orders: each round is a permutation of its seven themes", () => {
  const orders = randomThemeOrders(qs, rand);
  for (const r of [1, 2, 3, 4]) {
    assert.deepEqual([...orders[r]].sort(), themesOfRound(qs, r));
  }
});

test("spiral: question 1 first, rounds 1-4 in stored theme order with rising depth, question 30 last", () => {
  for (let run = 0; run < 50; run++) {
    const orders = randomThemeOrders(qs, rand);
    const o = spiralOrder(qs, orders);
    assert.equal(o.length, 30);
    assert.equal(o[0].position, 1);
    assert.equal(o[29].position, 30);
    for (const r of [1, 2, 3, 4]) {
      const slice = o.slice(1 + (r - 1) * 7, 1 + r * 7);
      assert.ok(slice.every((q) => q.round === r), `round ${r} contiguous`);
      assert.deepEqual(slice.map((q) => q.category), orders[r]);
    }
    // A theme's next depth always comes after the previous one.
    const depthRank = { Wahrnehmen: 1, Verstehen: 2, Entscheiden: 3, Handeln: 4 } as Record<string, number>;
    for (const theme of themesOfRound(qs, 1)) {
      const ranks = o.filter((q) => q.category === theme).map((q) => depthRank[(q as typeof qs[number]).depth]);
      assert.deepEqual(ranks, [1, 2, 3, 4]);
    }
  }
});

test("new user walks the spiral: Q1, then round 1, then round 2", () => {
  const orders = randomThemeOrders(qs, rand);
  const o = spiralOrder(qs, orders);
  const history: HistoryItem[] = [];
  const seen: number[] = [];
  for (let day = 0; day < 9; day++) {
    const now = new Date(Date.UTC(2026, 11, 1 + day, 9));
    const r = decideToday({ ordered: o, history, rhythm: "daily", now });
    assert.equal(r.kind, "new");
    if (r.kind !== "new") return;
    seen.push(r.questionId);
    history.push({
      question_id: r.questionId, status: "answered", shown_at: now.toISOString(),
      answered_at: now.toISOString(), skip_count: 0, return_after: null,
    });
  }
  const byId = new Map(qs.map((q) => [q.id, q]));
  assert.equal(seen[0], 1);
  assert.deepEqual(seen.slice(1, 8).map((id) => byId.get(id)!.round), [1, 1, 1, 1, 1, 1, 1]);
  assert.ok(seen.slice(1, 8).every((id) => byId.get(id)!.depth === "Wahrnehmen"));
  assert.equal(byId.get(seen[8])!.round, 2);
  assert.equal(byId.get(seen[8])!.category, orders[2][0]);
});

test("round check is due once, after every question of the round was shown", async () => {
  const { pendingRoundCheck } = await import("../src/lib/selection.ts");
  const round1 = qs.filter((q) => q.round === 1).map((q) => q.id);
  const shown = new Set<number>([1, ...round1.slice(0, 6)]);
  assert.equal(pendingRoundCheck(qs, shown, new Set()), null, "not before the 8th question");
  shown.add(round1[6]);
  assert.equal(pendingRoundCheck(qs, shown, new Set()), 1, "after question 8");
  assert.equal(pendingRoundCheck(qs, shown, new Set([1])), null, "only once");
  qs.filter((q) => q.round === 2).forEach((q) => shown.add(q.id));
  assert.equal(pendingRoundCheck(qs, shown, new Set([1])), 2, "after question 15");
});
