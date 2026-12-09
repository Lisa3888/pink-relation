// Self-assessment logic (milestone S3). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { cleanAssessment, formatChange, pendingAssessment, SCS_ITEMS, scsTotal, STATEMENTS } from "../src/lib/assessment.ts";

test("SCS items match docs/scs-sf-de.md word for word", () => {
  const doc = fs.readFileSync(new URL("../docs/scs-sf-de.md", import.meta.url), "utf8");
  const rows = [...doc.matchAll(/^\| (\d+) \| \d+ \| [^|]+ \| (ja|nein) \| (.+) \|$/gm)];
  assert.equal(rows.length, 12);
  rows.forEach((m, i) => {
    assert.equal(SCS_ITEMS[i].text, m[3].trim(), `item ${i + 1}`);
    assert.equal(SCS_ITEMS[i].reverse, m[2] === "ja", `reverse ${i + 1}`);
  });
});

test("seven statements match docs/feedback.md", () => {
  const doc = fs.readFileSync(new URL("../docs/feedback.md", import.meta.url), "utf8");
  for (const s of STATEMENTS) assert.ok(doc.includes(`${s.theme}: ${s.text}`), s.theme);
});

test("SCS total: reverse scoring and mean of subscale means", () => {
  assert.equal(scsTotal(Array(12).fill(3)), 3);
  // Kind answers (5 on positive, 1 on negative items) give the maximum.
  assert.equal(scsTotal(SCS_ITEMS.map((i) => (i.reverse ? 1 : 5))), 5);
  assert.equal(scsTotal(SCS_ITEMS.map((i) => (i.reverse ? 5 : 1))), 1);
});

test("answers need all 7 statements and 12 items from 1 to 5", () => {
  const statements = Object.fromEntries(STATEMENTS.map((s) => [s.theme, 3]));
  assert.ok(cleanAssessment({ statements, scs: Array(12).fill(2) }));
  assert.equal(cleanAssessment({ statements, scs: Array(11).fill(2) }), null);
  assert.equal(cleanAssessment({ statements: { ...statements, Werte: 6 }, scs: Array(12).fill(2) }), null);
});

test("start before the first questions, midpoint after 15, end after 30, consent first", () => {
  const none = new Set<"start" | "midpoint" | "end">();
  assert.deepEqual(pendingAssessment({ consent: null, existing: none, done: 0 }), { kind: "start", needsConsent: true });
  assert.equal(pendingAssessment({ consent: false, existing: none, done: 0 }), null);
  assert.equal(pendingAssessment({ consent: true, existing: new Set(["start"]), done: 14 }), null);
  assert.deepEqual(pendingAssessment({ consent: true, existing: new Set(["start"]), done: 15 }), { kind: "midpoint", needsConsent: false });
  assert.deepEqual(pendingAssessment({ consent: true, existing: new Set(["start", "midpoint"]), done: 30 }), { kind: "end", needsConsent: false });
  assert.equal(pendingAssessment({ consent: true, existing: new Set(["start", "midpoint", "end"]), done: 30 }), null);
});

test("change is shown as a plain difference", () => {
  assert.equal(formatChange(3, 3), "gleich");
  assert.equal(formatChange(2.5, 3.25), "+0,8");
  assert.equal(formatChange(4, 3), "−1");
});
