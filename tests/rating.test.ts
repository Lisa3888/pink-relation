// Stage-specific rating (milestone S2, revised). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { FALLBACK_PROMPT, ratingPrompt, ratingsByTheme } from "../src/lib/rating.ts";

test("wording per depth matches docs/feedback.md", () => {
  const doc = fs.readFileSync(new URL("../docs/feedback.md", import.meta.url), "utf8");
  for (const d of ["Einstieg", "Wahrnehmen", "Verstehen", "Entscheiden", "Handeln", "Rückblick"]) {
    assert.ok(doc.includes(`"${ratingPrompt(d)}"`), d);
  }
  assert.equal(ratingPrompt(null), FALLBACK_PROMPT);
  assert.ok(doc.includes(`"${FALLBACK_PROMPT}"`), "partner mode");
});

test("ratings stay in their stage column, one row per theme", () => {
  const rows = ratingsByTheme([
    { theme: "Ankommen", depth: "Einstieg", rating: 3 },
    { theme: "Grenzen", depth: "Wahrnehmen", rating: 2 },
    { theme: "Energie", depth: "Wahrnehmen", rating: null },
    { theme: "Grenzen", depth: "Verstehen", rating: 1 },
    { theme: "Grenzen", depth: "Handeln", rating: 4 },
  ]);
  assert.deepEqual(rows, [
    { theme: "Grenzen", values: [2, 1, null, 4] },
    { theme: "Energie", values: [null, null, null, null] },
  ]);
});

test("result prompt per depth matches docs/feedback.md; partner keeps its wording", async () => {
  const { resultPrompt, PARTNER_RESULT_PROMPT } = await import("../src/lib/rating.ts");
  const doc = fs.readFileSync(new URL("../docs/feedback.md", import.meta.url), "utf8");
  for (const d of ["Einstieg", "Wahrnehmen", "Verstehen", "Entscheiden", "Handeln", "Rückblick"]) {
    const p = resultPrompt(d);
    assert.ok(doc.includes(`"${p.question}"`), `${d} question`);
    assert.ok(doc.includes(`"${p.starter}"`), `${d} starter`);
  }
  assert.equal(resultPrompt(null), PARTNER_RESULT_PROMPT);
});
