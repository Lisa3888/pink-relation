// Server-side validation of feedback answers. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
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

test("F1: reasons only after 'Noch nicht' or 'Nein', unknown values dropped", async () => {
  const { cleanAnswers: clean } = await import("../src/lib/feedback.ts");
  assert.deepEqual(clean("conversation", { discussed: "no", reasons: ["too_hard", "x", "too_hard"] }), {
    discussed: "no",
    reasons: ["too_hard"],
  });
  assert.deepEqual(clean("conversation", { discussed: "not_yet", reasons: [] }), { discussed: "not_yet" });
  const yes = clean("conversation", { discussed: "yes", reasons: ["no_chance"] });
  assert.equal(yes && "reasons" in yes, false);
});

test("F1: labels and reasons match docs/feedback.md", async () => {
  const { DISCUSSED, NOT_DISCUSSED_REASONS } = await import("../src/lib/feedback.ts");
  const doc = fs.readFileSync(new URL("../docs/feedback.md", import.meta.url), "utf8");
  for (const d of DISCUSSED) assert.ok(doc.includes(`"${d.label}"`), d.label);
  for (const r of NOT_DISCUSSED_REASONS) assert.ok(doc.includes(r.label), r.label);
});

test("F1: reminder at most on two days, never after yes or no", async () => {
  const { needsConversationReminder: need } = await import("../src/lib/feedback.ts");
  const today = "2026-12-14";
  assert.equal(need(undefined, today), true, "nothing recorded yet");
  assert.equal(need({ discussed: "yes" }, today), false);
  assert.equal(need({ discussed: "no", reasons: ["too_hard"] }, today), false);
  assert.equal(need({ discussed: "not_yet", on: "2026-12-12" }, today), true);
  assert.equal(need({ discussed: "not_yet", on: today }, today), false, "answered today");
  assert.equal(need({ reminded: ["2026-12-12"] }, today), true, "second day");
  assert.equal(need({ reminded: ["2026-12-12", today] }, today), true, "same day again (reload)");
  assert.equal(need({ reminded: ["2026-12-12", "2026-12-13"] }, today), false, "third day");
});
