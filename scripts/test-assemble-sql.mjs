// Runs supabase/assemble.sql in a throwaway in-memory Postgres and attacks it.
// Usage: npm i --no-save @electric-sql/pglite && node scripts/test-assemble-sql.mjs
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const from = createRequire(process.env.PGLITE_FROM ?? import.meta.url);
const { PGlite } = await import(pathToFileURL(from.resolve("@electric-sql/pglite")).href);
const db = new PGlite();
// The parts of Supabase the file relies on, with its generous default grants.
await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
  create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt() ->> 'sub', '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;`);
await db.exec(readFileSync(new URL("../supabase/assemble.sql", import.meta.url), "utf8"));

const [ann, bo, cy, di, eve] = [1, 2, 3, 4, 5].map((n) => `00000000-0000-0000-0000-00000000000${n}`);
await db.exec([ann, bo, cy, di, eve].map((u) => `insert into auth.users values ('${u}');`).join(""));
let bad = 0;
const as = async (who, sql, extra = {}) => {
  await db.exec(`begin; set local role ${who ? "authenticated" : "anon"}; select set_config('request.jwt.claims', '${JSON.stringify(who ? { sub: who, ...extra } : {})}', true);`);
  try { const r = await db.query(sql); await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); throw e; }
};
const check = (name, ok, note = "") => { if (!ok) bad++; console.log(ok ? "PASS" : "FAIL", name, note); };
const works = async (name, who, sql, test = () => true) => { try { const r = await as(who, sql); check(name, test(r), test(r) ? "" : JSON.stringify(r.rows)); } catch (e) { check(name, false, e.message); } };
const refused = async (name, who, sql, why, extra) => { try { const r = await as(who, sql, extra); check(name, false, `allowed, ${r.affectedRows} rows`); } catch (e) { check(name, e.message.includes(why), e.message); } };
const untouched = async (name, who, sql) => { const r = await as(who, sql); check(name, r.affectedRows === 0, `${r.affectedRows} rows`); };
const root = async (sql) => (await db.query(sql)).rows;

await refused("a visitor can't take a seat", null, "insert into seats (name, hero) values ('Ghost','thor')", "permission denied");
await refused("an anonymous session can't take a seat", eve, "insert into seats (name, hero) values ('Ghost','thor')", "row-level security", { is_anonymous: true });
for (const [u, n] of [[ann, "Ann"], [bo, "Bo"], [cy, "Cy"], [di, "Di"], [eve, "Eve"]]) await as(u, `insert into seats (name, hero) values ('${n}','thor')`);
await refused("no seat under someone else's id", ann, `insert into seats (id, name, hero) values ('${bo}','Fake','thor')`, "permission denied");
await untouched("can't rename someone else", ann, `update seats set name = 'Hacked' where id = '${bo}'`);
await works("can rename yourself", ann, `update seats set name = 'Annie' where id = '${ann}'`, (r) => r.affectedRows === 1);

await works("post a theory", ann, "insert into posts (room, kind, body) values ('endgame','theory','It was always going to be Tony') returning id, tally", (r) => r.rows[0].tally.join() === "0,0");
await works("post a vote", ann, "insert into posts (room, kind, body, options) values ('big-table','vote','Best trilogy?','{Cap,Thor,Guardians}') returning tally", (r) => r.rows[0].tally.length === 3);
await works("post a rewatch", ann, "insert into posts (room, kind, body, starts_at) values ('endgame','rewatch','Friday?', now() + interval '2 days')");
await refused("can't post as someone else", ann, `insert into posts (author, room, kind, body) values ('${bo}','endgame','talk','hello')`, "permission denied");
await refused("can't set your own score", ann, "insert into posts (room, kind, body, tally) values ('endgame','talk','hello','{999}')", "permission denied");
await refused("a visitor can't post", null, "insert into posts (room, kind, body) values ('endgame','talk','hello')", "permission denied");
await refused("a vote needs options", bo, "insert into posts (room, kind, body, options) values ('endgame','vote','hm','{One}')", "bad_options");
await refused("options can't be blank", bo, "insert into posts (room, kind, body, options) values ('endgame','vote','hm','{One,\"  \"}')", "bad_options");
await refused("a rewatch can't be in the past", bo, "insert into posts (room, kind, body, starts_at) values ('endgame','rewatch','hm', now() - interval '1 day')", "bad_time");
await refused("no blank posts", bo, "insert into posts (room, kind, body) values ('endgame','talk','   ')", "check constraint");
await refused("no walls of text", bo, "insert into posts (room, kind, body) values ('endgame','talk', repeat('a', 1201))", "check constraint");
await refused("nobody can edit posts", ann, "update posts set body = 'changed'", "permission denied");

await works("reply", bo, "insert into posts (room, parent, kind, body) values ('endgame',1,'talk','Agreed')");
check("reply is counted", (await root("select replies from posts where id = 1"))[0].replies === 1);
await refused("no replies to replies", cy, "insert into posts (room, parent, kind, body) values ('endgame',(select max(id) from posts),'talk','Nope')", "no_such_ticket");
await refused("a reply stays in its room", cy, "insert into posts (room, parent, kind, body) values ('avengers',1,'talk','Nope')", "no_such_ticket");

await works("vote", bo, "insert into ballots (post, choice) values (1, 0)");
await works("another vote", cy, "insert into ballots (post, choice) values (1, 1)");
await refused("one vote each", bo, "insert into ballots (post, choice) values (1, 1)", "duplicate key");
await refused("no choice out of range", di, "insert into ballots (post, choice) values (1, 7)", "no_such_ticket");
await refused("no negative choice", di, "insert into ballots (post, choice) values (1, -1)", "no_such_ticket");
check("votes are counted", (await root("select tally from posts where id = 1"))[0].tally.join() === "1,1");
await works("votes are private", ann, "select * from ballots", (r) => r.rows.length === 0);
await untouched("can't remove someone else's vote", ann, "delete from ballots");
await works("take a vote back", bo, "delete from ballots where post = 1", (r) => r.affectedRows === 1);
check("the count goes down", (await root("select tally from posts where id = 1"))[0].tally.join() === "0,1");

await untouched("can't delete someone else's post", bo, "delete from posts where id = 1");
await refused("report counts are private", bo, "select reports from posts", "permission denied");
await refused("reports can't be read", bo, "select * from reports", "permission denied");
for (const u of [bo, cy]) await as(u, "insert into reports (post, reason) values (2,'spam')");
await refused("one report each", bo, "insert into reports (post, reason) values (2,'spam')", "duplicate key");
await works("two reports don't hide it", null, "select id from posts where id = 2", (r) => r.rows.length === 1);
await as(di, "insert into reports (post, reason) values (2,'spam')");
await works("three do", null, "select id from posts where id = 2", (r) => r.rows.length === 0);
await works("the author still sees it", ann, "select hidden from posts where id = 2", (r) => r.rows[0]?.hidden === true);
await works("the room count agrees", null, "select * from room_counts order by room", (r) => r.rows.length === 1 && r.rows[0].tickets === 2);

for (let i = 0; i < 5; i++) await as(eve, `insert into posts (room, kind, body) values ('avengers','talk','spam ${i}')`);
await refused("speed limit", eve, "insert into posts (room, kind, body) values ('avengers','talk','spam 6')", "too_fast");
await db.exec(`insert into private.banned (id) values ('${cy}')`);
await refused("a banned person can't post", cy, "insert into posts (room, kind, body) values ('avengers','talk','hi')", "banned");
await as(cy, "delete from seats");
await refused("or come back", cy, "insert into seats (name, hero) values ('Cy2','thor')", "banned");
await refused("the ban list is out of reach", ann, "select * from private.banned", "permission denied");
await refused("and so are the triggers", ann, "select private.check_post()", "permission denied");
await works("leaving removes everything", ann, "delete from seats", (r) => r.affectedRows === 1);
check("their posts and replies to them are gone", (await root("select count(*)::int n from posts where author <> '" + eve + "'"))[0].n === 0);
console.log(bad ? `${bad} FAILED` : "All passed");
process.exit(bad ? 1 : 0);
