// Unit tests for question order and rhythm. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  answeredAtFor,
  decideToday,
  isNewQuestionDue,
  needsCheckIn,
  orderQuestions,
  REVIEW_CATEGORY,
  SET_ASIDE,
  type HistoryItem,
  type QuestionRef,
} from "../src/lib/selection.ts";

// Real questions from the seed migration.
const seed = fs.readFileSync(
  new URL("../supabase/migrations/20261209000002_seed_questions.sql", import.meta.url),
  "utf8",
);
const all = [...seed.matchAll(/\('(self|partner)', '([^']+)', '(?:[^']|'')+', '(?:[^']|'')+', (\d+)\)/g)].map(
  (m, i) => ({ id: i + 1, mode: m[1], category: m[2], position: Number(m[3]) }),
);
const selfQs: QuestionRef[] = all.filter((q) => q.mode === "self");
const partnerQs: QuestionRef[] = all.filter((q) => q.mode === "partner");

const d = (s: string) => new Date(s);
const answered = (id: number, at: string): HistoryItem => ({
  question_id: id, status: "answered", shown_at: at, answered_at: at, skip_count: 0, return_after: null,
});

test("seed parsed: 30 questions per mode", () => {
  assert.equal(selfQs.length, 30);
  assert.equal(partnerQs.length, 30);
});

test("order: all questions once, review last, no category twice in a row, stable per user", () => {
  for (const qs of [selfQs, partnerQs]) {
    for (const seedId of Array.from({ length: 300 }, (_, i) => `user-${i}`)) {
      const o = orderQuestions(qs, seedId);
      assert.equal(o.length, 30);
      assert.equal(new Set(o.map((q) => q.id)).size, 30);
      assert.equal(o[29].category, REVIEW_CATEGORY);
      for (let i = 1; i < o.length; i++) assert.notEqual(o[i].category, o[i - 1].category);
      assert.deepEqual(orderQuestions(qs, seedId), o);
    }
  }
  assert.notDeepEqual(
    orderQuestions(selfQs, "user-a").map((q) => q.id),
    orderQuestions(selfQs, "user-b").map((q) => q.id),
  );
});

test("rhythm: daily, every 2 days, weekly, 3 per week", () => {
  const mon = d("2026-12-07T08:00:00Z");
  assert.equal(isNewQuestionDue("daily", mon, 1, d("2026-12-07T21:00:00Z")), false);
  assert.equal(isNewQuestionDue("daily", mon, 1, d("2026-12-08T06:00:00Z")), true);
  assert.equal(isNewQuestionDue("every_2_days", mon, 1, d("2026-12-08T12:00:00Z")), false);
  assert.equal(isNewQuestionDue("every_2_days", mon, 1, d("2026-12-09T12:00:00Z")), true);
  assert.equal(isNewQuestionDue("weekly", mon, 1, d("2026-12-13T12:00:00Z")), false);
  assert.equal(isNewQuestionDue("weekly", mon, 1, d("2026-12-14T12:00:00Z")), true);
  assert.equal(isNewQuestionDue("three_per_week", mon, 2, d("2026-12-09T12:00:00Z")), true);
  assert.equal(isNewQuestionDue("three_per_week", mon, 3, d("2026-12-09T12:00:00Z")), false);
});

test("day boundary follows Berlin time, not UTC", () => {
  // 23:30 UTC on Dec 7 is already Dec 8 in Berlin.
  assert.equal(isNewQuestionDue("daily", d("2026-12-07T10:00:00Z"), 1, d("2026-12-07T23:30:00Z")), true);
});

test("first visit gets the first question of the personal order", () => {
  const order = orderQuestions(selfQs, "u1");
  const r = decideToday({ ordered: order, history: [], rhythm: "daily", now: d("2026-12-09T10:00:00Z") });
  assert.deepEqual(r, { kind: "new", questionId: order[0].id });
});

test("open question stays; after answering, wait until the next rhythm slot", () => {
  const order = orderQuestions(selfQs, "u1");
  const now = d("2026-12-09T10:00:00Z");
  const open: HistoryItem = { ...answered(order[0].id, now.toISOString()), status: "open", answered_at: null };
  assert.deepEqual(decideToday({ ordered: order, history: [open], rhythm: "daily", now }), {
    kind: "current", questionId: order[0].id,
  });
  const done = [answered(order[0].id, now.toISOString())];
  assert.equal(decideToday({ ordered: order, history: done, rhythm: "daily", now }).kind, "wait");
  const tomorrow = d("2026-12-10T07:00:00Z");
  assert.deepEqual(decideToday({ ordered: order, history: done, rhythm: "daily", now: tomorrow }), {
    kind: "new", questionId: order[1].id,
  });
});

test("rhythm counts from the answer day, not the day shown", () => {
  const order = orderQuestions(selfQs, "u1");
  const h: HistoryItem = { ...answered(order[0].id, "2026-12-09T09:00:00Z"), shown_at: "2026-12-07T09:00:00Z" };
  const r = decideToday({ ordered: order, history: [h], rhythm: "daily", now: d("2026-12-09T18:00:00Z") });
  assert.equal(r.kind, "wait");
});

test("review question only after all others; then done", () => {
  const order = orderQuestions(partnerQs, "u2");
  const history = order.slice(0, 29).map((q, i) =>
    answered(q.id, new Date(Date.UTC(2026, 0, 1 + i, 9)).toISOString()),
  );
  const r = decideToday({ ordered: order, history, rhythm: "daily", now: d("2026-03-01T09:00:00Z") });
  assert.deepEqual(r, { kind: "new", questionId: order[29].id });
  const all30 = [...history, answered(order[29].id, "2026-03-01T09:00:00Z")];
  assert.deepEqual(decideToday({ ordered: order, history: all30, rhythm: "daily", now: d("2026-03-05T09:00:00Z") }), { kind: "done" });
});

test("skipped question does not block, returns after its pause, at most twice", () => {
  const order = orderQuestions(selfQs, "u3");
  const skipped = (count: number, returnAfter: string): HistoryItem => ({
    question_id: order[0].id, status: "skipped", shown_at: "2026-12-01T09:00:00Z",
    answered_at: null, skip_count: count, return_after: returnAfter,
  });
  // Right after skipping: the next new question comes the same day.
  const sameDay = decideToday({ ordered: order, history: [skipped(1, "2026-12-08T09:00:00Z")], rhythm: "daily", now: d("2026-12-01T10:00:00Z") });
  assert.deepEqual(sameDay, { kind: "new", questionId: order[1].id });
  // After the pause it comes back (before new questions).
  const history = [skipped(1, "2026-12-08T09:00:00Z"), answered(order[1].id, "2026-12-01T10:00:00Z")];
  assert.deepEqual(decideToday({ ordered: order, history, rhythm: "daily", now: d("2026-12-08T10:00:00Z") }), {
    kind: "return", questionId: order[0].id,
  });
  // Not before the pause is over.
  assert.deepEqual(decideToday({ ordered: order, history, rhythm: "daily", now: d("2026-12-05T10:00:00Z") }), {
    kind: "new", questionId: order[2].id,
  });
  // Skipped a second time: still returns. Third time: it rests.
  const twice = [skipped(2, "2026-12-08T09:00:00Z"), answered(order[1].id, "2026-12-01T10:00:00Z")];
  assert.equal(decideToday({ ordered: order, history: twice, rhythm: "daily", now: d("2026-12-08T10:00:00Z") }).kind, "return");
  const thrice = [skipped(3, "2026-12-08T09:00:00Z"), answered(order[1].id, "2026-12-01T10:00:00Z")];
  assert.deepEqual(decideToday({ ordered: order, history: thrice, rhythm: "daily", now: d("2026-12-08T10:00:00Z") }), {
    kind: "new", questionId: order[2].id,
  });
});

test("only paused skipped questions left: wait until the earliest returns", () => {
  const order = orderQuestions(selfQs, "u4");
  const history: HistoryItem[] = order.map((q, i) =>
    i === 5
      ? { question_id: q.id, status: "skipped", shown_at: "2026-12-01T09:00:00Z", answered_at: null, skip_count: 1, return_after: "2026-12-20T09:00:00Z" }
      : answered(q.id, "2026-11-01T09:00:00Z"),
  );
  const r = decideToday({ ordered: order, history, rhythm: "daily", now: d("2026-12-10T09:00:00Z") });
  assert.equal(r.kind, "wait");
  const later = decideToday({ ordered: order, history, rhythm: "daily", now: d("2026-12-20T10:00:00Z") });
  assert.deepEqual(later, { kind: "return", questionId: order[5].id });
});

test("gentle check-in after two skips in a row or a 'too hard' skip", () => {
  const skip = (id: number, at: string, reason = "more_time"): HistoryItem => ({
    question_id: id, status: "skipped", shown_at: at, answered_at: null, skip_count: 1,
    return_after: null, skipped_at: at, skip_reason: reason,
  });
  assert.equal(needsCheckIn([]), false);
  assert.equal(needsCheckIn([skip(1, "2026-12-01T09:00:00Z")]), false);
  assert.equal(needsCheckIn([skip(1, "2026-12-01T09:00:00Z", "too_hard")]), true);
  assert.equal(needsCheckIn([skip(1, "2026-12-01T09:00:00Z"), skip(2, "2026-12-01T09:05:00Z")]), true);
  // An answer in between resets the streak.
  assert.equal(
    needsCheckIn([skip(1, "2026-12-01T09:00:00Z"), answered(3, "2026-12-02T09:00:00Z"), skip(2, "2026-12-03T09:00:00Z")]),
    false,
  );
});

test("a late answer counts for the day the question was shown (calendar days in Berlin)", () => {
  const at = (s: string) => new Date(s);
  const shown = at("2026-12-20T08:00:00Z");
  assert.deepEqual(answeredAtFor(shown, at("2026-12-20T20:00:00Z")), at("2026-12-20T20:00:00Z"));
  assert.deepEqual(answeredAtFor(shown, at("2026-12-20T23:30:00Z")), shown); // already the 21st in Berlin
  assert.deepEqual(answeredAtFor(shown, at("2026-12-24T08:00:00Z")), shown);
});

test("putting questions aside never triggers the gentle check-in", () => {
  const aside = (id: number, at: string): HistoryItem => ({
    question_id: id, status: "skipped", shown_at: at, answered_at: null, skip_count: 0,
    return_after: null, skipped_at: at, skip_reason: SET_ASIDE,
  });
  assert.equal(needsCheckIn([aside(1, "2026-12-01T09:00:00Z"), aside(2, "2026-12-02T09:00:00Z")]), false);
});

test("decideToday: late answer frees the next question, continuing early skips only the rhythm", () => {
  const ordered: QuestionRef[] = [1, 2, 3].map((id) => ({ id, category: `C${id}`, position: id }));
  const now = new Date("2026-12-21T10:00:00Z");
  const row = (id: number, extra: Partial<HistoryItem>): HistoryItem => ({
    question_id: id, status: "answered", shown_at: "2026-12-20T10:00:00Z", answered_at: null, skip_count: 0,
    return_after: null, ...extra,
  });
  const decide = (history: HistoryItem[], early = false, rhythm: "daily" | "weekly" = "daily") =>
    decideToday({ ordered, history, rhythm, now, early });

  // Open since yesterday: stays, also when continuing early.
  const open = [row(1, { status: "open" })];
  assert.deepEqual(decide(open), { kind: "current", questionId: 1 });
  assert.deepEqual(decide(open, true), { kind: "current", questionId: 1 });
  // Finished today, counted for yesterday: the next one is due (daily), not yet with a weekly rhythm.
  const late = [row(1, { answered_at: answeredAtFor(new Date("2026-12-20T10:00:00Z"), now).toISOString() })];
  assert.deepEqual(decide(late), { kind: "new", questionId: 2 });
  assert.equal(decide(late, false, "weekly").kind, "wait");
  // Answered today: wait, or go on early. A returning question comes first, as usual.
  const today = row(1, { answered_at: "2026-12-21T09:00:00Z" });
  assert.equal(decide([today]).kind, "wait");
  assert.deepEqual(decide([today], true), { kind: "new", questionId: 2 });
  const back = row(3, { status: "skipped", skip_reason: SET_ASIDE, return_after: "2026-12-21T08:00:00Z" });
  assert.deepEqual(decide([today, back], true), { kind: "return", questionId: 3 });
  // Nothing left: continuing early finds nothing.
  assert.equal(decideToday({ ordered: ordered.slice(0, 1), history: [today], rhythm: "daily", now, early: true }).kind, "done");
});
