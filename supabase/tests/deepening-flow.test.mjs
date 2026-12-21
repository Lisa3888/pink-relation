// Walk through the deepening flow (milestone V1b): the app's own server code (getToday, server
// actions) against all migrations in PGlite, signed in as a user with Row Level Security active.
// Days pass by moving the stored timestamps back.
import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";

const src = new URL("../../src/", import.meta.url);
const stub = (code) => ({ url: "data:text/javascript," + encodeURIComponent(code), shortCircuit: true });
registerHooks({
  resolve(spec, ctx, next) {
    if (spec === "server-only") return stub("");
    if (spec === "next/cache") return stub("export const revalidatePath = () => {}");
    if (spec === "@/lib/auth") return stub("export const requireUser = async () => globalThis.session");
    if (spec.startsWith("@/")) return next(new URL(spec.slice(2) + ".ts", src).href, ctx);
    if (/^\.{1,2}\//.test(spec) && !/\.\w+$/.test(spec) && ctx.parentURL?.startsWith(src.href)) return next(spec + ".ts", ctx);
    return next(spec, ctx);
  },
});
const { getToday } = await import(new URL("lib/today.ts", src));
const { startRound, finishRound, declineRoundAssessment } = await import(new URL("app/(app)/heute/round-actions.ts", src));
const { completeQuestion, continueToday, setAside } = await import(new URL("app/(app)/heute/actions.ts", src));
const { getRoundAssessment } = await import(new URL("lib/deepening-server.ts", src));

// Dates as "2026-12-21", like the Supabase API returns them.
const db = new PGlite({ parsers: { 1082: (v) => v } });
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth; create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  create schema vault; create table vault.decrypted_secrets (name text primary key, decrypted_secret text);`);
const dir = new URL("../migrations/", import.meta.url);
for (const f of fs.readdirSync(dir).sort()) await db.exec(fs.readFileSync(new URL(f, dir), "utf8"));

// The small part of the Supabase query builder the code uses, as SQL.
class Query {
  constructor(table) { Object.assign(this, { table, op: "select", cols: "*", where: [], params: [], tail: "" }); }
  p(v) { this.params.push(v !== null && typeof v === "object" && !Array.isArray(v) && !(v instanceof Date) ? JSON.stringify(v) : v); return "$" + this.params.length; }
  select(cols = "*") { this.cols = cols; return this; }
  insert(rows) { return Object.assign(this, { op: "insert", rows: [rows].flat() }); }
  upsert(rows, o) { return Object.assign(this, { op: "insert", rows: [rows].flat(), conflict: o }); }
  update(row) { return Object.assign(this, { op: "update", rows: [row] }); }
  eq(c, v) { this.where.push(`${c} = ${this.p(v)}`); return this; }
  in(c, v) { this.where.push(`${c}::text = any(${this.p(v.map(String))}::text[])`); return this; }
  is(c) { this.where.push(`${c} is null`); return this; }
  order(c, o) { this.tail += ` order by ${c} ${o?.ascending === false ? "desc" : "asc"}`; return this; }
  limit(n) { this.tail += ` limit ${n}`; return this; }
  single() { this.one = true; return this; }
  maybeSingle() { this.one = true; return this; }
  async then(resolve) {
    const cond = this.where.length ? " where " + this.where.join(" and ") : "";
    let sql;
    if (this.op === "select") sql = `select ${this.cols} from ${this.table}${cond}${this.tail}`;
    else if (this.op === "update")
      sql = `update ${this.table} set ${Object.entries(this.rows[0]).map(([c, v]) => `${c} = ${this.p(v)}`).join(", ")}${cond}`;
    else {
      const cols = Object.keys(this.rows[0]);
      sql = `insert into ${this.table} (${cols}) values ${this.rows.map((r) => `(${cols.map((c) => this.p(r[c]))})`)}`;
      if (this.conflict) sql += ` on conflict (${this.conflict.onConflict}) do ` +
        (this.conflict.ignoreDuplicates ? "nothing" : `update set ${cols.map((c) => `${c} = excluded.${c}`)}`);
      sql += " returning *";
    }
    try {
      const rows = JSON.parse(JSON.stringify((await db.query(sql, this.params)).rows));
      resolve({ data: this.one ? (rows[0] ?? null) : rows, error: null });
    } catch (e) { resolve({ data: null, error: { code: e.code, message: e.message } }); }
  }
}
const supabase = { from: (t) => new Query(t) };

const admin = async (sql) => {
  await db.exec("reset role");
  try { return (await db.query(sql)).rows; } finally { await db.exec("set role authenticated"); }
};
const nextDay = () => admin(`update user_questions set shown_at = shown_at - interval '1 day', answered_at = answered_at - interval '1 day',
  skipped_at = skipped_at - interval '1 day', return_after = return_after - interval '1 day'`);

async function signUp(n, mode) {
  const userId = `${n}`.repeat(8) + "-0000-4000-8000-000000000000";
  await db.exec("reset role");
  await db.exec(`insert into auth.users values ('${userId}');
    insert into relationships (user_id, mode) values ('${userId}', '${mode}');
    insert into profiles (user_id, rhythm, consented_at, assessment_consent) values ('${userId}', 'daily', now(), true);
    select set_config('request.jwt.claim.sub', '${userId}', false); set role authenticated;`);
  globalThis.session = { supabase, userId };
  return { userId, today: () => getToday(supabase, userId, mode, "daily") };
}
async function answer(view, { result = "", rating = 3 } = {}) {
  assert.equal(view.kind, "question");
  await supabase.from("reflections").upsert({ user_question_id: view.userQuestionId, result }, { onConflict: "user_question_id" });
  const { error } = await supabase.from("user_questions")
    .update({ status: "answered", answered_at: new Date().toISOString(), rating }).eq("id", view.userQuestionId);
  assert.equal(error, null);
}
const skip = (view, days) => supabase.from("user_questions").update({
  status: "skipped", skip_count: 1, skipped_at: new Date().toISOString(),
  return_after: new Date(Date.now() + days * 86_400_000).toISOString(),
}).eq("id", view.userQuestionId);

// ------------------------------------------------------------------ self mode
{
  const { userId, today } = await signUp(1, "self");
  let skipped;
  for (let i = 0; i < 30; i++) {
    const v = await today();
    assert.equal(v.question.phase, "basis", "only base questions in the 30 days");
    if (i === 3) { skipped = v.question.id; await skip(v, 40); continue; }
    await answer(v, {
      result: v.question.depth === "Handeln" ? `Schritt ${v.question.category}` : "",
      rating: v.question.category === "Energie" && v.question.depth === "Handeln" ? 1 : 3,
    });
    assert.notEqual((await today()).kind, "question", "rhythm: one question per day");
    await nextDay();
  }
  let v = await today();
  assert.equal(v.kind, "choose");
  assert.equal(v.choice.first, true);
  assert.equal(v.choice.intentions.length, 7);
  assert.equal(v.choice.answered, 29);
  assert.deepEqual(v.choice.evaluation.patterns, [], "ratings of 3 show no pattern");
  assert.equal(v.choice.left.length, 7);
  assert.deepEqual(v.choice.suggestion[0], { theme: "Energie", reason: "low_confidence" });
  assert.equal(v.choice.suggestion.length, 2);
  assert.ok(v.last, "last question stays visible below the choice");

  assert.equal((await startRound({ path: "wahl", themes: ["Energie"] })).ok, false, "one theme does not fill a round");
  assert.equal((await startRound({ path: "x", themes: [] })).ok, false);
  assert.equal((await startRound({ path: "hakt", themes: v.choice.suggestion.map((s) => s.theme) })).ok, true);
  assert.equal((await startRound({ path: "alle", themes: [] })).ok, true, "second tap is harmless");
  assert.equal((await admin("select count(*)::int c from deepening_rounds"))[0].c, 1);

  v = await today();
  assert.equal(v.question.text, "Du hattest dir vorgenommen: „Schritt Energie“. Was ist daraus geworden?");
  const roundId = (await supabase.from("deepening_rounds").select("id").single()).data.id;
  assert.equal((await finishRound({ roundId, reflection: "" })).ok, false, "a running round cannot be ended");
  for (let i = 0; i < 7; i++) {
    v = await today();
    assert.equal(v.question.phase, "vertiefung");
    if (i === 2) { await skip(v, 60); continue; }
    await answer(v);
    if (i < 6) assert.equal((await today()).kind, "wait");
    await nextDay();
  }
  assert.equal((await admin("select count(*)::int c from user_questions where deepening_round_id is not null"))[0].c, 7);
  v = await today();
  assert.equal(v.kind, "round_end");
  assert.equal((await finishRound({ roundId: v.roundId, reflection: " Etwas ist leichter. " })).ok, true);
  assert.equal((await supabase.from("deepening_rounds").select("reflection").single()).data.reflection, "Etwas ist leichter.");
  assert.equal(await getRoundAssessment(supabase, userId), null, "no self-assessment after round 1");
  v = await today();
  assert.equal(v.kind, "choose");
  assert.equal(v.choice.first, false);
  assert.equal(v.choice.left.reduce((s, l) => s + l.count, 0), 28);

  // The base question skipped on day 4 returns by itself, also without a running round.
  await admin(`update user_questions set return_after = now() - interval '1 hour' where question_id = ${skipped}`);
  v = await today();
  assert.equal(v.question.id, skipped);
  assert.equal((await today()).kind, "question", "returned question stays open, the 30 days stay finished");
  await answer(v);
  await nextDay();
  assert.equal((await today()).kind, "choose");

  // Rounds until everything is used up.
  for (let n = 2; n <= 5; n++) {
    assert.equal((await startRound({ path: "alle", themes: [] })).ok, true);
    while ((v = await today()).kind === "question") { await answer(v); await nextDay(); }
    assert.equal(v.kind, "round_end");
    await finishRound({ roundId: v.roundId, reflection: "" });
    assert.equal((await today()).choice.evaluation !== null, n === 4, "evaluation after every 4th round");
    const offer = await getRoundAssessment(supabase, userId);
    assert.equal(offer?.kind ?? null, n % 2 === 0 ? `round_${n}` : null);
    if (n === 2) { await declineRoundAssessment(offer.roundId); assert.equal(await getRoundAssessment(supabase, userId), null); }
    if (n === 4) {
      const { error } = await supabase.from("assessments").insert({ user_id: userId, kind: offer.kind, answers: {} });
      assert.equal(error, null);
      assert.equal(await getRoundAssessment(supabase, userId), null);
    }
  }
  v = await today();
  assert.equal(v.kind, "choose");
  assert.ok(v.choice.left.every((l) => l.count === 0), "all pools used up");
  assert.equal((await startRound({ path: "alle", themes: [] })).ok, false);
  const twice = await admin("select question_id from user_questions group by user_id, question_id having count(*) > 1");
  assert.equal(twice.length, 0);
  console.log("PASS self mode: 30 days, 5 rounds, all pools used up");
}

// --------------------------------------------------------------- partner mode
{
  const { today } = await signUp(2, "partner");
  for (let i = 0; i < 30; i++) {
    const v = await today();
    assert.equal(v.question.phase, "basis");
    if (i === 29) assert.equal(v.question.category, "Rückblick");
    await answer(v, { rating: v.question.category === "Konflikt" ? 2 : 4 });
    if (v.question.category === "Konflikt")
      await supabase.from("feedback").insert({ user_question_id: v.userQuestionId, type: "conversation", answers: { discussed: "no" } });
    if (v.question.category === "Nähe")
      await supabase.from("feedback").insert({ user_question_id: v.userQuestionId, type: "conversation", answers: { discussed: "yes", experiences: ["Ich habe mich wertgeschätzt gefühlt."] } });
    if (v.question.category === "Alltag")
      await supabase.from("feedback").insert({ user_question_id: v.userQuestionId, type: "conversation", answers: { discussed: "yes", experiences: ["Wir konnten uns gut austauschen.", "Es sind Vorwürfe gefallen."] } });
    await nextDay();
  }
  let v = await today();
  assert.equal(v.kind, "choose");
  assert.equal(v.choice.left.length, 10, "ten categories, without the review");
  assert.deepEqual(v.choice.suggestion[0], { theme: "Konflikt", reason: "low_readiness" });
  assert.deepEqual(v.choice.evaluation.patterns, [
    { theme: "Nähe", pattern: "talk_good" },
    { theme: "Alltag", pattern: "talk_hard" },
    { theme: "Konflikt", pattern: "low_readiness" },
  ]);
  assert.deepEqual([v.choice.intentions, v.choice.assessments], [[], []]);
  for (let n = 1; n <= 8; n++) {
    assert.equal((await startRound({ path: "alle", themes: [] })).ok, true);
    let count = 0;
    while ((v = await today()).kind === "question") { await answer(v); await nextDay(); count++; }
    assert.equal(count, n < 8 ? 7 : 1);
    await finishRound({ roundId: v.roundId, reflection: "" });
  }
  v = await today();
  assert.ok(v.kind === "choose" && v.choice.left.every((l) => l.count === 0));
  console.log("PASS partner mode: 30 days, 8 rounds, all pools used up");
}
// ------------------------------------------------- K1: catch up, continue early
{
  const { today } = await signUp(3, "partner");
  const row = async (id) => (await supabase.from("user_questions").select("*").eq("id", id).single()).data;
  const texts = (note = "", result = "") => ({ note, result });

  // Same day: nothing to catch up on.
  let v = await today();
  const first = v.userQuestionId;
  assert.equal(v.openSince, null);
  assert.equal((await setAside({ userQuestionId: first, ...texts("x") })).ok, false, "only for earlier days");

  // Next day, with text: answered for yesterday, next question at once.
  await nextDay();
  v = await today();
  assert.equal(v.userQuestionId, first);
  assert.ok(v.openSince);
  assert.equal((await setAside({ userQuestionId: first, ...texts("Ein Gedanke") })).ok, true);
  let r = await row(first);
  assert.deepEqual([r.status, r.answered_at], ["answered", r.shown_at]);
  v = await today();
  const second = v.userQuestionId;
  assert.notEqual(second, first);
  assert.equal(v.openSince, null);

  // Next day, without text: put aside, returns after 3 days, not counted as a skip.
  await nextDay();
  assert.equal((await setAside({ userQuestionId: second, ...texts("  ") })).ok, true);
  r = await row(second);
  assert.deepEqual([r.status, r.skip_reason, r.skip_count], ["skipped", "set_aside", 0]);
  v = await today();
  const third = v.userQuestionId;
  assert.ok(third !== second && !v.checkIn);

  // Finished late the normal way: counts for the day it was shown.
  await nextDay();
  assert.equal((await completeQuestion({ userQuestionId: third, ...texts("spät") })).ok, true);
  r = await row(third);
  assert.equal(r.answered_at, r.shown_at);
  v = await today();
  assert.equal(v.kind, "question");
  assert.equal((await completeQuestion({ userQuestionId: v.userQuestionId, ...texts() })).ok, true);

  // Continue early: once per day.
  v = await today();
  assert.deepEqual([v.kind, v.canContinue], ["wait", true]);
  assert.equal((await continueToday()).ok, true);
  v = await today();
  assert.equal(v.kind, "question");
  await completeQuestion({ userQuestionId: v.userQuestionId, ...texts() });
  v = await today();
  assert.deepEqual([v.kind, v.canContinue], ["wait", false]);
  await continueToday();
  assert.equal((await today()).kind, "wait", "not twice on one day");

  // The next day the rhythm goes on, and the question put aside returns by itself.
  await nextDay();
  await admin("update profiles set early_next_on = early_next_on - 1");
  await nextDay();
  v = await today();
  assert.equal(v.userQuestionId, second);
  await completeQuestion({ userQuestionId: second, ...texts() });
  assert.equal((await today()).canContinue, true, "possible again on another day");
  console.log("PASS K1: catch up, put aside, continue early");
}
process.exit(0);
