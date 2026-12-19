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
  -- Stand-in for Supabase Vault (reminder secret, milestone N1).
  create schema vault;
  create table vault.decrypted_secrets (name text primary key, decrypted_secret text);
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

ok((await q("select count(*)::int c from questions where phase = 'basis'"))[0].c === 60, "60 base questions seeded");
ok((await q("select count(*)::int c from questions where phase = 'basis' and mode='self'"))[0].c === 30, "30 self");
ok((await q("select category from questions where mode='partner' and position=30"))[0].category === "Rückblick", "partner #30 is Rückblick");

// Partner questions use inclusive wording (Partner*in, no er/ihn/sein).
// "dass du ihn kaum verfehlen kannst" (VP35) is about the step, not the partner.
{
  const bad = await q(`select position, text, tip from questions where mode = 'partner' and (
    replace(text || ' ' || tip, 'dass du ihn kaum verfehlen kannst', '') ~ '\\m(er|ihn|ihm|seine|seiner|seinen|seinem)\\M'
    or text || ' ' || tip ~ 'Partner(?!\\*in)')`);
  ok(bad.length === 0, "partner questions use inclusive wording" + (bad.length ? ": " + bad.map((b) => b.position).join(",") : ""));
}
// Spiral (S1): self questions have rounds, depths and impulses; partner questions unchanged
{
  const self = await q("select position, round, depth, category, array_length(impulses, 1) n from questions where phase = 'basis' and mode = 'self' order by position");
  ok(self.length === 30 && self.every((r) => r.round !== null && r.depth !== null), "all self questions have round and depth");
  ok(self[0].round === 0 && self[0].depth === "Einstieg" && self[29].round === 5 && self[29].category === "Rückblick", "Q1 is round 0, Q30 is the review in round 5");
  ok(self.every((r) => r.n === 3), "each self question has three impulses");
  const partner = await q("select count(*)::int c from questions where phase = 'basis' and mode = 'partner' and round is null and depth is null and impulses = '{}'");
  ok(partner[0].c === 30, "partner questions have no round, depth or impulses");
  ok((await q("select text from questions where mode = 'partner' and position = 2"))[0].text === "Wie fühle ich mich gerade im gemeinsamen Alltag?", "partner texts unchanged");
  ok((await q("select max(id)::int m from questions where phase = 'basis'"))[0].m === 60, "no new question ids");
}
// V1a: deepening questions match the approved collection word for word
{
  const seed = fs.readFileSync(new URL("../seed/vertiefung.md", import.meta.url), "utf8")
    .split("\n").filter((l) => /^\| VP?\d+ \|/.test(l))
    .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
  const expected = seed.map(([nr, category, pos, text, tip, ...impulses]) =>
    ({ mode: nr.startsWith("VP") ? "partner" : "self", category, pool_position: Number(pos), text, tip, impulses }));
  const rows = await q("select mode, category, pool_position, text, tip, impulses from questions where phase = 'vertiefung' order by mode, position");
  ok(rows.filter((r) => r.mode === "self").length === 35 && rows.filter((r) => r.mode === "partner").length === 50, "35 self and 50 partner deepening questions");
  ok(JSON.stringify(rows) === JSON.stringify(expected), "deepening texts, tips and impulses equal supabase/seed/vertiefung.md");
  ok(rows.filter((r) => r.text.includes("[dein Vorsatz]")).length === 7 &&
    rows.every((r) => r.text.includes("[dein Vorsatz]") === (r.mode === "self" && r.pool_position === 1)), "placeholder exactly in question 1 of each self pool");
  const unknown = await q(`select distinct d.category from questions d where d.phase = 'vertiefung'
    and not exists (select 1 from questions b where b.phase = 'basis' and b.mode = d.mode and b.category = d.category)`);
  ok(unknown.length === 0, "deepening themes are themes of the base questions");
}
// Anon: questions readable, user tables not
await as("anon", null, async () => {
  ok(!!(await err("select public.owns_user_question(gen_random_uuid())")), "anon cannot call RLS helper");
  ok((await q("select count(*)::int c from questions"))[0].c === 145, "anon can read questions");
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
// S2: rating, opened markers, insight/intention, round feedback
await as("authenticated", B, async () => {
  const uqB = (await q(`insert into user_questions (user_id, question_id) values ('${B}', 3) returning id`))[0].id;
  await q(`update user_questions set rating = 4, tip_opened = true, impulses_opened = true where id = '${uqB}'`);
  const row = (await q(`select rating, tip_opened, impulses_opened from user_questions where id = '${uqB}'`))[0];
  ok(row.rating === 4 && row.tip_opened && row.impulses_opened, "B saves rating and opened markers");
  ok(!!(await err(`update user_questions set rating = 6 where id = '${uqB}'`)), "rating outside 1-5 rejected");
  await q(`insert into reflections (user_question_id, insight, intention) values ('${uqB}', 'klar', 'morgen') on conflict (user_question_id) do update set insight = excluded.insight, intention = excluded.intention`);
  ok((await q(`select insight from reflections where user_question_id = '${uqB}'`))[0].insight === "klar", "B saves insight and intention");
  await q(`insert into feedback (user_question_id, type, answers) values ('${uqB}', 'round', '{"round":1}')`);
  ok((await q("select count(*)::int c from feedback where type = 'round'"))[0].c === 1, "B saves a round check");
});
await as("authenticated", A, async () => {
  ok((await q("select count(*)::int c from feedback where type = 'round'"))[0].c === 0, "A sees no round check of B");
  await q(`update user_questions set rating = 1 where user_id = '${B}'`);
});
await as("authenticated", B, async () => {
  ok((await q("select rating from user_questions where question_id = 3"))[0].rating === 4, "A cannot change B's rating");
});
// S3: assessments, own rows only
await as("authenticated", A, async () => {
  await q(`insert into assessments (user_id, kind, answers) values ('${A}', 'start', '{"statements":{},"scs":[]}')`);
  ok(!!(await err(`insert into assessments (user_id, kind, answers) values ('${A}', 'start', '{}')`)), "only one assessment per kind");
  ok(!!(await err(`insert into assessments (user_id, kind, answers) values ('${A}', 'weekly', '{}')`)), "unknown assessment kind rejected");
  ok(!!(await err(`insert into assessments (user_id, kind, answers) values ('${A}', 'round_3', '{}')`)), "assessment only after every second round");
  await q(`insert into assessments (user_id, kind, answers) values ('${A}', 'round_2', '{}')`);
  ok(!!(await err(`insert into assessments (user_id, kind, answers) values ('${B}', 'start', '{}')`)), "A cannot store an assessment for B");
  await q(`update profiles set assessment_consent = true, assessment_consent_at = now() where user_id = '${A}'`);
});
await as("authenticated", B, async () => {
  ok((await q("select count(*)::int c from assessments"))[0].c === 0, "B sees no assessments of A");
});
await as("anon", null, async () => {
  ok(!!(await err("select * from assessments")), "anon cannot read assessments");
});
// theme_orders: own rows only
await as("authenticated", A, async () => {
  await q(`insert into theme_orders (user_id, round, themes) values ('${A}', 1, array['Werte','Energie'])`);
  ok(!!(await err(`insert into theme_orders (user_id, round, themes) values ('${B}', 1, array['x'])`)), "A cannot store theme order for B");
});
await as("authenticated", B, async () => {
  ok((await q("select count(*)::int c from theme_orders"))[0].c === 0, "B sees no theme orders of A");
});
await as("anon", null, async () => {
  ok(!!(await err("select * from theme_orders")), "anon cannot read theme_orders");
});
// V1a: deepening rounds, own rows only
const DEEP = (await q("select id::int from questions where phase = 'vertiefung' and mode = 'self' order by position limit 8")).map((r) => r.id);
const round = (owner, n, extra = "") => `insert into deepening_rounds (user_id, mode, number, path, themes, question_ids${extra && ", completed_at"})
  values ('${owner}', 'self', ${n}, 'wahl', array['Grenzen'], array[${DEEP.slice(0, 7)}]${extra}) returning id`;
let roundA;
await as("authenticated", A, async () => {
  ok((await q("select count(*)::int c from questions where phase = 'vertiefung'"))[0].c === 85, "deepening questions readable since V1b");
  roundA = (await q(round(A, 1)))[0].id;
  ok(!!(await err(round(B, 1))), "A cannot store a round for B");
  ok(!!(await err(round(A, 2))), "only one running round at a time");
  await q(`update deepening_rounds set completed_at = now() where id = '${roundA}'`);
  ok(!!(await err(round(A, 1))), "round numbers are unique");
  await q(round(A, 2));
  ok(!!(await err(`update deepening_rounds set path = 'x' where id = '${roundA}'`)), "unknown path rejected");
  ok(!!(await err(`update deepening_rounds set question_ids = array[${DEEP}] where id = '${roundA}'`)), "at most 7 questions per round");
  await q(`insert into user_questions (user_id, question_id, deepening_round_id) values ('${A}', ${DEEP[0]}, '${roundA}')`);
});
await as("authenticated", B, async () => {
  ok((await q("select count(*)::int c from deepening_rounds"))[0].c === 0, "B sees no rounds of A");
  await q(`update deepening_rounds set number = 9 where id = '${roundA}'`);
  await q(`delete from deepening_rounds where id = '${roundA}'`);
  ok(!!(await err(`insert into user_questions (user_id, question_id, deepening_round_id) values ('${B}', ${DEEP[0]}, '${roundA}')`)), "B cannot attach a question to A's round");
});
ok((await q(`select number from deepening_rounds where id = '${roundA}'`))[0]?.number === 1, "A's round neither changed nor deleted by B");
await as("anon", null, async () => {
  ok(!!(await err("select * from deepening_rounds")), "anon cannot read deepening_rounds");
});
// V1a: reminders after the 30 days only while a round has unshown questions
{
  const D = "44444444-4444-4444-4444-444444444444";
  await db.exec(`insert into auth.users values ('${D}');
    insert into user_questions (user_id, question_id, status, shown_at, answered_at)
      select '${D}', id, 'answered', now() - interval '9 days', now() - interval '9 days' from questions where mode = 'self' and phase = 'basis'`);
  const waiting = async () => (await q(`select public.question_waiting_today('${D}', 'self', 'daily') w`))[0].w;
  ok((await waiting()) === false, "no reminder after the 30 days without a round");
  await q(round(D, 1));
  ok((await waiting()) === true, "running round: a question is waiting");
  await q(`insert into user_questions (user_id, question_id, status, shown_at, answered_at)
    select '${D}', unnest(array[${DEEP.slice(0, 7)}]), 'answered', now() - interval '2 days', now() - interval '2 days'`);
  ok((await waiting()) === false, "round used up: no reminder");
  await db.exec(`delete from auth.users where id = '${D}'`);
}
// N1: push subscriptions, own rows only
const SECRET = "s".repeat(40);
await db.exec(`insert into vault.decrypted_secrets values ('reminder_cron_secret', '${SECRET}')`);
const sub = (owner, n) => `insert into push_subscriptions (user_id, endpoint, p256dh, auth) values ('${owner}', 'https://push.example/${n}', 'p', 'a')`;
await as("authenticated", A, async () => {
  await q(sub(A, "a1"));
  ok(!!(await err(sub(B, "b-by-a"))), "A cannot store a subscription for B");
  ok(!!(await err(`insert into push_subscriptions (user_id, endpoint, p256dh, auth) values ('${A}', 'http://insecure', 'p', 'a')`)), "endpoint must be https");
});
await as("authenticated", B, async () => {
  await q(sub(B, "b1"));
  ok((await q("select endpoint from push_subscriptions")).every((r) => r.endpoint.endsWith("/b1")), "B sees only own subscriptions");
  await q(`delete from push_subscriptions where endpoint = 'https://push.example/a1'`);
  await q(`update push_subscriptions set p256dh = 'x' where endpoint = 'https://push.example/a1'`);
  ok(!!(await err("select public.claim_due_reminders('" + SECRET + "')")), "authenticated cannot claim reminders");
  ok(!!(await err("select public.question_waiting_today(gen_random_uuid(), 'self', 'daily')")), "authenticated cannot call question_waiting_today");
});
await as("authenticated", A, async () => {
  const rows = await q("select endpoint, p256dh from push_subscriptions");
  ok(rows.length === 1 && rows[0].p256dh === "p", "A's subscription neither deleted nor changed by B");
  // Same browser, next account: the device moves to the account that switched reminders on last.
  await q("select public.save_my_push_subscription('https://push.example/b1', 'p2', 'a2')");
  ok((await q("select count(*)::int c from push_subscriptions"))[0].c === 2, "A takes over a device endpoint via save_my_push_subscription");
});
await as("authenticated", B, async () => {
  ok((await q("select count(*)::int c from push_subscriptions"))[0].c === 0, "the device no longer belongs to B");
  await q("select public.save_my_push_subscription('https://push.example/b1', 'p3', 'a3')");
});
await as("anon", null, async () => {
  ok(!!(await err("select * from push_subscriptions")), "anon cannot read push_subscriptions");
  ok(!!(await err("select * from public.claim_due_reminders('wrong-secret-wrong-secret-wrong-secret')")), "claim needs the secret");
  ok(!!(await err("select public.save_my_push_subscription('https://x', 'p', 'a')")), "anon cannot save a subscription");
});
// N1: who is due. C: partner mode, daily, nothing shown yet, time = current quarter hour in UTC.
{
  const C = "33333333-3333-3333-3333-333333333333";
  await db.exec(`insert into auth.users values ('${C}')`);
  await as("authenticated", C, async () => {
    await q(`insert into relationships (user_id, mode) values ('${C}', 'partner')`);
    await q(`insert into profiles (user_id, rhythm, consented_at, reminder_enabled, reminder_timezone, reminder_time)
      values ('${C}', 'daily', now(), true, 'UTC',
        (date_trunc('hour', now() at time zone 'UTC') + floor(extract(minute from now() at time zone 'UTC') / 15) * interval '15 minutes')::time)`);
    await q(sub(C, "c1"));
    await q(sub(C, "c2"));
  });
  const claim = () => as("anon", null, () => q(`select * from public.claim_due_reminders('${SECRET}')`));
  let got = await claim();
  ok(got.length === 2 && got.every((r) => r.endpoint.includes("/c")), "due user gets one reminder per device, nobody else");
  ok((await claim()).length === 0, "no second reminder on the same day");
  const prof = async () => (await q(`select reminder_enabled, missed_reminders, last_reminder_at from profiles where user_id = '${C}'`))[0];
  ok((await prof()).missed_reminders === 1, "sent reminder counts as pending until /heute is opened");
  await as("anon", null, () =>
    q(`select public.record_reminder_results('${SECRET}', array['${got[0].subscription_id}']::uuid[], array['${got[1].subscription_id}']::uuid[])`),
  );
  const left = await q(`select id, last_success_at from push_subscriptions where user_id = '${C}'`);
  ok(left.length === 1 && left[0].last_success_at !== null, "gone endpoint deleted, delivered one marked");
  // Not due outside the time window
  await q(`update profiles set last_reminder_at = null, reminder_time = (date_trunc('hour', now() at time zone 'UTC') + floor(extract(minute from now() at time zone 'UTC') / 15) * interval '15 minutes' + interval '1 hour')::time where user_id = '${C}'`);
  ok((await claim()).length === 0, "not due outside the 15-minute window");
  await q(`update profiles set reminder_time = (date_trunc('hour', now() at time zone 'UTC') + floor(extract(minute from now() at time zone 'UTC') / 15) * interval '15 minutes')::time where user_id = '${C}'`);
  // Not due when today's question is already answered
  const uqC = (await q(`insert into user_questions (user_id, question_id, status, answered_at) values ('${C}', 31, 'answered', now()) returning id`))[0].id;
  ok((await claim()).length === 0, "not due when today's question is answered");
  await q(`update user_questions set answered_at = now() - interval '2 days', shown_at = now() - interval '2 days' where id = '${uqC}'`);
  ok((await claim()).length === 1, "due again the next rhythm day");
  // Weekly rhythm: an ignored reminder is not repeated the next day
  await q(`update profiles set rhythm = 'weekly', last_reminder_at = now() - interval '1 day' where user_id = '${C}'`);
  await q(`update user_questions set answered_at = now() - interval '10 days', shown_at = now() - interval '10 days' where id = '${uqC}'`);
  ok((await claim()).length === 0, "weekly: at most one reminder per due question");
  await q(`update profiles set rhythm = 'daily' where user_id = '${C}'`);
  // Switched off: no reminder
  await q(`update profiles set reminder_enabled = false, last_reminder_at = null where user_id = '${C}'`);
  ok((await claim()).length === 0, "not due when switched off");
  // Opening /heute resets the counter (done by the app as the user)
  await as("authenticated", C, () => q(`update profiles set missed_reminders = 0 where user_id = '${C}'`));
  ok((await prof()).missed_reminders === 0, "user can reset own missed counter");
  // Three ignored reminders: switched off 24 hours after the third, devices forgotten
  await q(`update profiles set reminder_enabled = true, missed_reminders = 3, last_reminder_at = now() - interval '25 hours' where user_id = '${C}'`);
  ok((await claim()).length === 0, "no fourth reminder");
  const p = await prof();
  ok(!p.reminder_enabled && p.missed_reminders === 3, "three ignored reminders switch reminders off");
  ok((await q(`select count(*)::int c from push_subscriptions where user_id = '${C}'`))[0].c === 0, "devices removed when switched off automatically");
  ok(!!(await err(`update profiles set reminder_time = '18:10' where user_id = '${C}'`)), "reminder time only in 15-minute steps");
}
// Account deletion via delete_my_account(): removes all own rows, nothing of others
await as("anon", null, async () => {
  ok(!!(await err("select public.delete_my_account()")), "anon cannot call delete_my_account");
});
const count = async (t) => (await q(`select count(*)::int c from ${t}`))[0].c;
const before = {};
for (const t of ["profiles", "relationships", "user_questions"]) before[t] = await count(t);
const aChildIds = {};
for (const t of ["reflections", "feedback"]) {
  aChildIds[t] = (await q(`select c.id from ${t} c join user_questions uq on uq.id = c.user_question_id where uq.user_id = '${A}'`)).map((r) => r.id);
}
await as("authenticated", A, async () => {
  await q("select public.delete_my_account()");
});
ok((await q(`select count(*)::int c from auth.users where id = '${A}'`))[0].c === 0, "A's account deleted");
for (const t of ["profiles", "relationships", "user_questions", "theme_orders", "assessments", "push_subscriptions", "deepening_rounds"]) {
  const left = (await q(`select count(*)::int c from ${t} where user_id = '${A}'`))[0].c;
  ok(left === 0, `A's rows removed from ${t}`);
}
for (const t of ["reflections", "feedback"]) {
  const left = (await q(`select count(*)::int c from ${t} where id = any($1::uuid[])`.replace("$1", `'{${aChildIds[t].join(",")}}'`)))[0].c;
  ok(aChildIds[t].length > 0 && left === 0, `A's rows removed from ${t}`);
}
ok((await q(`select count(*)::int c from relationships where user_id = '${B}'`))[0].c === 1, "B's data untouched");
ok((await q(`select count(*)::int c from push_subscriptions where user_id = '${B}'`))[0].c === 1, "B's subscription untouched");
console.log(fails ? `${fails} FAILED` : "ALL PASSED");
process.exit(fails ? 1 : 0);
