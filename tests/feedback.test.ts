// Server-side validation of feedback answers. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanAnswers, returnDaysFor, ROUND_EXPERIENCES } from "../src/lib/feedback.ts";

const themes = ["Werte", "Energie"];

test("round check keeps only known options and needs a valid round", () => {
  assert.equal(cleanAnswers("round", {}, { themes }), null);
  assert.equal(cleanAnswers("round", { round: 7 }, { themes }), null);
  const r = cleanAnswers("round", { round: 2, experiences: [ROUND_EXPERIENCES[0], "x"], helpful: 9, deepen: "Werte" }, { themes });
  assert.deepEqual(r, { round: 2, experiences: [ROUND_EXPERIENCES[0]], helpful: null, deepen: "Werte" });
  assert.equal(cleanAnswers("round", { round: 1, deepen: "Unbekannt" }, { themes })?.deepen, null);
  assert.equal(cleanAnswers("round", { round: 1, helpful: "unused", deepen: "none" }, { themes })?.helpful, "unused");
  assert.deepEqual(cleanAnswers("round", { round: 3, dismissed: true }, { themes }), { round: 3, dismissed: true });
});

test("conversation feedback needs 'discussed'; details only when yes", () => {
  assert.equal(cleanAnswers("conversation", {}), null);
  assert.deepEqual(cleanAnswers("conversation", { discussed: "not_yet", takeaway: "x" }), { discussed: "not_yet" });
  const yes = cleanAnswers("conversation", { discussed: "yes", partnerEase: "harder", takeaway: "  gut  " });
  assert.equal(yes?.partnerEase, "harder");
  assert.equal(yes?.takeaway, "gut");
});

test("skip pauses", () => {
  assert.equal(returnDaysFor("not_fitting") > returnDaysFor("too_hard"), true);
  assert.equal(returnDaysFor("more_time"), 3);
});
