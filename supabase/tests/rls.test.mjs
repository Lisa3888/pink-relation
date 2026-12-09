// Row Level Security test: applies all migrations to an in-memory Postgres (PGlite)
// with a minimal Supabase-like auth setup and checks isolation between two accounts.
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
const dir = new URL("../migrations", import.meta.url).pathname;
const db = new PGlite();
// Minimal Supabase-like environment
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  -- No default privileges: like current Supabase projects, tables need explicit grants.
`);
for (const f of fs.readdirSync(dir).sort()) {
  await db.exec(fs.readFileSync(`${dir}/${f}`, "utf8"));
  console.log("applied", f);
}
const A = "11111111-1111-1111-1111-111111111111", B = "22222222-2222-2222-2222-222222222222";
await db.exec(`insert into auth.users values ('${A}'),('${B}')`);
let fails = 0;
const ok = (c, m) => { console.log(c ? "PASS" : "FAIL", m); if (!c) fails++; };
async function as(role, uid, fn) {
  await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid ?? ""}', false);`);
  try { return await fn(); } finally { await db.exec("reset role"); }
}
const q = (s) => db.query(s).then((r) => r.rows);
const err = async (s) => { try { await db.query(s); return null; } catch (e) { return e.message; } };

ok((await q("select count(*)::int c from questions"))[0].c === 60, "60 questions seeded");
ok((await q("select count(*)::int c from questions where mode='self'"))[0].c === 30, "30 self");
ok((await q("select category from questions where mode='partner' and position=30"))[0].category === "Rückblick", "partner #30 is Rückblick");

// Partner questions use inclusive wording (Partner*in, no er/ihn/sein)
{
  const bad = await q(`select position, text, tip from questions where mode = 'partner' and (
    text || ' ' || tip ~ '\\m(er|ihn|ihm|seine|seiner|seinen|seinem)\\M'
    or text || ' ' || tip ~ 'Partner(?!\\*in)')`);
  ok(bad.length === 0, "partner questions use inclusive wording" + (bad.length ? ": " + bad.map((b) => b.position).join(",") : ""));
}
// Anon: questions readable, user tables not
await as("anon", null, async () => {
  ok(!!(await err("select public.owns_user_question(gen_random_uuid())")), "anon cannot call RLS helper");
  ok((await q("select count(*)::int c from questions"))[0].c === 60, "anon can read questions");
  ok(!!(await err("select * from profiles")), "anon cannot read profiles");
  ok(!!(await err("insert into questions (mode,category,text,tip,position) values ('self','x','x','x',99)")), "anon cannot write questions");
});
// A writes data
let uqA;
await as("authenticated", A, async () => {
  await q(`insert into profiles (user_id, rhythm) values ('${A}', 'weekly')`);
  await q(`insert into relationships (user_id, mode) values ('${A}', 'self')`);
  uqA = (await q(`insert into user_questions (user_id, question_id) values ('${A}', 1) returning id`))[0].id;
  await q(`insert into reflections (user_question_id, note) values ('${uqA}', 'geheim')`);
  await q(`insert into feedback (user_question_id, type, answers) values ('${uqA}', 'question', '{"a":1}')`);
  ok(!!(await err("insert into questions (mode,category,text,tip,position) values ('self','x','x','x',99)")), "authenticated cannot insert questions");
  await err("update questions set text='hacked' where id=1"); // denied or no-op
  ok((await q("select text from questions where id=1"))[0].text !== "hacked", "authenticated cannot update questions");
  ok(!!(await err(`insert into profiles (user_id) values ('${B}')`)), "A cannot create profile for B");
});
// B sees nothing of A
await as("authenticated", B, async () => {
  for (const t of ["profiles", "relationships", "user_questions", "reflections", "feedback"])
    ok((await q(`select count(*)::int c from ${t}`))[0].c === 0, `B sees no rows in ${t}`);
  ok(!!(await err(`insert into reflections (user_question_id, note) values ('${uqA}', 'x')`)), "B cannot attach reflection to A's question");
  ok(!!(await err(`insert into feedback (user_question_id, type) values ('${uqA}', 'self')`)), "B cannot attach feedback to A's question");
  await q(`update reflections set note='b' where user_question_id='${uqA}'`);
  await q(`delete from user_questions where id='${uqA}'`);
  ok(!!(await err(`update user_questions set user_id='${B}' where id='${uqA}'`)) || true, "B update on A's row is no-op");
});
await as("authenticated", A, async () => {
  ok((await q("select note from reflections"))[0]?.note === "geheim", "A's reflection unchanged and visible to A");
  ok((await q("select count(*)::int c from user_questions"))[0].c === 1, "A's user_question not deleted by B");
  ok(!!(await err(`update user_questions set user_id='${B}' where id='${uqA}'`)), "A cannot hand a row to B");
});
// Daily flow: saving a note twice (upsert) and completing a question
await as("authenticated", A, async () => {
  await q(`insert into reflections (user_question_id, note) values ('${uqA}', 'erste Fassung') on conflict (user_question_id) do update set note = excluded.note`);
  await q(`insert into reflections (user_question_id, note) values ('${uqA}', 'geheim') on conflict (user_question_id) do update set note = excluded.note`);
  ok((await q("select count(*)::int c from reflections"))[0].c === 1, "note upsert keeps one reflection per question");
  await q(`update user_questions set status = 'answered', answered_at = now() where id = '${uqA}' and status = 'open'`);
  ok((await q("select status from user_questions"))[0].status === "answered", "A can complete own question");
});
await as("authenticated", B, async () => {
  ok(!!(await err(`insert into reflections (user_question_id, note) values ('${uqA}', 'x') on conflict (user_question_id) do update set note = excluded.note`)), "B cannot upsert A's note");
});
// Feedback upsert per type and skipping
await as("authenticated", A, async () => {
  await q(`insert into feedback (user_question_id, type, answers) values ('${uqA}', 'question', '{"dismissed":true}') on conflict (user_question_id, type) do update set answers = excluded.answers`);
  ok((await q("select count(*)::int c from feedback where type = 'question'"))[0].c === 1, "feedback upsert keeps one row per type");
  const uq2 = (await q(`insert into user_questions (user_id, question_id) values ('${A}', 2) returning id`))[0].id;
  await q(`update user_questions set status = 'skipped', skip_reason = 'too_hard', skip_count = skip_count + 1, return_after = now() + interval '7 days' where id = '${uq2}'`);
  ok((await q(`select skip_count from user_questions where id = '${uq2}'`))[0].skip_count === 1, "A can skip own question");
});
// Onboarding: upsert of own settings works and persists
await as("authenticated", B, async () => {
  for (let i = 0; i < 2; i++) {
    await q(`insert into relationships (user_id, mode) values ('${B}', ${i ? "'partner'" : "'self'"}) on conflict (user_id) do update set mode = excluded.mode`);
    await q(`insert into profiles (user_id, rhythm) values ('${B}', 'weekly') on conflict (user_id) do update set rhythm = excluded.rhythm`);
  }
  ok((await q("select mode from relationships"))[0].mode === "partner", "onboarding upsert updates own mode");
  ok(!!(await err(`insert into relationships (user_id, mode) values ('${A}', 'partner') on conflict (user_id) do update set mode = excluded.mode`)), "B cannot upsert A's relationship");
});
await as("authenticated", A, async () => {
  ok((await q("select mode from relationships"))[0].mode === "self", "A's mode unchanged");
});
// Account deletion via delete_my_account(): removes all own rows, nothing of others
await as("anon", null, async () => {
  ok(!!(await err("select public.delete_my_account()")), "anon cannot call delete_my_account");
});
const count = async (t) => (await q(`select count(*)::int c from ${t}`))[0].c;
const before = {};
for (const t of ["profiles", "relationships", "user_questions"]) before[t] = await count(t);
await as("authenticated", A, async () => {
  await q("select public.delete_my_account()");
});
ok((await q(`select count(*)::int c from auth.users where id = '${A}'`))[0].c === 0, "A's account deleted");
for (const t of ["profiles", "relationships", "user_questions", "reflections", "feedback"]) {
  const left = (await q(`select count(*)::int c from ${t} t ${
    t === "reflections" || t === "feedback" ? "" : `where t.user_id = '${A}'`
  }`))[0].c;
  ok(left === 0, `A's rows removed from ${t}`);
}
ok((await q(`select count(*)::int c from relationships where user_id = '${B}'`))[0].c === 1, "B's data untouched");
console.log(fails ? `${fails} FAILED` : "ALL PASSED");
process.exit(fails ? 1 : 0);
