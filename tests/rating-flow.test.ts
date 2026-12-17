// Flow answer → rating → "Weiter" on /heute (fix 17.12.2026). Run with: npm test
// In this Next version every revalidatePath in a server action re-renders the current page at once.
// If that happens between "Abschließen" and "Weiter", /heute switches to "Für heute bist du fertig"
// and the rating step disappears. These checks guard the code paths; the behaviour itself was
// reproduced in a headless browser (docs/test.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const actions = fs.readFileSync(new URL("../src/app/(app)/heute/actions.ts", import.meta.url), "utf8");
const flow = fs.readFileSync(new URL("../src/app/(app)/heute/question-flow.tsx", import.meta.url), "utf8");
const forms = fs.readFileSync(new URL("../src/app/(app)/heute/feedback-forms.tsx", import.meta.url), "utf8");

/** Source of one function (top-level or nested), up to its closing brace at the same indentation. */
function body(source: string, name: string): string {
  const match = new RegExp(`^( *)(export )?(async )?function ${name}\\b`, "m").exec(source);
  assert.ok(match, `${name} not found`);
  const end = source.indexOf(`\n${match[1]}}\n`, match.index);
  return source.slice(match.index, end === -1 ? undefined : end);
}

const reloads = /revalidatePath\(|router\.refresh\(|\brefresh\(\)/;

test("completing a question does not reload /heute (rating step stays)", () => {
  assert.doesNotMatch(body(actions, "completeQuestion"), reloads);
  assert.doesNotMatch(body(flow, "finish"), reloads);
});

test("'Weiter' on the rating step reloads /heute and /verlauf, with or without a number", () => {
  const finishRating = body(actions, "finishRating");
  assert.match(finishRating, /revalidatePath\("\/heute"\)/);
  assert.match(finishRating, /revalidatePath\("\/verlauf"\)/);
  const weiter = body(flow, "saveFeedbackAndContinue");
  assert.match(weiter, /finishRating\(/);
  assert.doesNotMatch(weiter, /if \(rating !== null/, "finishRating must run even without a number");
});

test("conversation reminder above a question does not reload the page", () => {
  assert.doesNotMatch(body(actions, "saveFeedback"), reloads);
  assert.match(forms, /useSubmit\(userQuestionId, "conversation", !reminder\)/);
});
