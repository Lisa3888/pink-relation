// Server-side validation of feedback answers. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanAnswers, FEELINGS, returnDaysFor } from "../src/lib/feedback.ts";

test("question feedback keeps only known options", () => {
  const r = cleanAnswers("question", { feelings: [FEELINGS[0], "<script>"], tipHelpful: 9, deepen: "soon" });
  assert.deepEqual(r, { feelings: [FEELINGS[0]], tipHelpful: null, deepen: "soon" });
  assert.deepEqual(cleanAnswers("question", { tipHelpful: "unused" })?.tipHelpful, "unused");
});

test("conversation feedback needs 'discussed'; details only when yes", () => {
  assert.equal(cleanAnswers("conversation", {}), null);
  assert.deepEqual(cleanAnswers("conversation", { discussed: "not_yet", takeaway: "x" }), { discussed: "not_yet" });
  const yes = cleanAnswers("conversation", { discussed: "yes", partnerEase: "harder", takeaway: "  gut  " });
  assert.equal(yes?.partnerEase, "harder");
  assert.equal(yes?.takeaway, "gut");
});

test("dismissed feedback and skip pauses", () => {
  assert.deepEqual(cleanAnswers("self", { dismissed: true, resultHelpful: 3 }), { dismissed: true });
  assert.equal(returnDaysFor("not_fitting") > returnDaysFor("too_hard"), true);
  assert.equal(returnDaysFor("more_time"), 3);
});
