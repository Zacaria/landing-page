import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { handle } from "../workers/interest/index.mjs";
import { parisDay, reportWindow } from "../workers/interest/clicks.mjs";

const ORIGIN = "https://www.havesomecode.io";
const T0 = Date.parse("2026-12-03T10:00:00Z"); // Thursday in Paris
const MIGRATIONS = new URL("../workers/interest/migrations/", import.meta.url);

function makeEnv(extra = {}) {
  const sqlite = new DatabaseSync(":memory:");
  for (const file of readdirSync(MIGRATIONS).sort())
    sqlite.exec(readFileSync(new URL(file, MIGRATIONS), "utf8"));
  return {
    sqlite,
    REPORT_KEY: "k".repeat(40),
    CF_ACCOUNT_ID: "acc",
    CF_SITE_TAG: "site",
    DB: {
      prepare: (sql) => ({
        bind: (...args) => ({
          first: async () => sqlite.prepare(sql).get(...args) ?? null,
          run: async () => sqlite.prepare(sql).run(...args),
          all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
        }),
      }),
    },
    ...extra,
  };
}

const click = (fields, origin = ORIGIN) =>
  new Request("https://interest.havesomecode.io/click", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
      origin,
      "cf-connecting-ip": "203.0.113.7",
      "user-agent": "Mozilla/5.0 test",
    },
    body: new URLSearchParams(fields),
  });
const clicks = (env) =>
  env.sqlite.prepare("SELECT * FROM clicks ORDER BY target").all();

test("a click from the site is counted per Paris day, page and target, with nothing else stored", async () => {
  const env = makeEnv();
  for (let i = 0; i < 2; i++) {
    const res = await handle(click({ path: "/", target: "bagaj.io" }), env, T0);
    assert.equal(res.status, 204);
    assert.equal(res.headers.get("access-control-allow-origin"), ORIGIN);
  }
  await handle(click({ path: "/offres", target: "/#contact" }), env, T0);
  assert.deepEqual(
    clicks(env).map((r) => ({ ...r })),
    [
      { day: "2026-12-03", path: "/offres", target: "/#contact", count: 1 },
      { day: "2026-12-03", path: "/", target: "bagaj.io", count: 2 },
    ],
  );
  const columns = env.sqlite
    .prepare("PRAGMA table_info(clicks)")
    .all()
    .map((c) => c.name);
  assert.deepEqual(columns, ["day", "path", "target", "count"]);
});

test("clicks from another origin or with bad fields are refused", async () => {
  const env = makeEnv();
  assert.equal(
    (
      await handle(
        click({ path: "/", target: "x" }, "https://evil.example"),
        env,
        T0,
      )
    ).status,
    403,
  );
  for (const fields of [
    { path: "/", target: "" },
    { path: "relative", target: "x" },
    { path: "/", target: "x".repeat(301) },
    { path: "/" + "p".repeat(200), target: "x" },
    { path: "/", target: "a\nb" },
  ])
    assert.equal((await handle(click(fields), env, T0)).status, 400);
  assert.equal(clicks(env).length, 0);
});

test("a day stops accepting new targets past the cap but keeps counting known ones", async () => {
  const env = makeEnv({ CLICK_DAY_CAP: "3" });
  for (const target of ["a", "b", "c", "d"])
    await handle(click({ path: "/", target }), env, T0);
  await handle(click({ path: "/", target: "a" }), env, T0);
  assert.deepEqual(
    clicks(env).map((r) => [r.target, r.count]),
    [
      ["a", 2],
      ["b", 1],
      ["c", 1],
    ],
  );
});

test("Paris days and the report window cover the seven days before today", () => {
  assert.equal(parisDay(Date.parse("2026-12-02T23:30:00Z")), "2026-12-03");
  assert.deepEqual(reportWindow(Date.parse("2026-12-07T08:00:00Z")), {
    from: "2026-11-30",
    to: "2026-12-06",
  });
});

const report = (key) =>
  new Request("https://interest.havesomecode.io/report", {
    headers: key ? { authorization: `Bearer ${key}` } : {},
  });

test("the weekly report needs the key", async () => {
  const env = makeEnv();
  assert.equal((await handle(report(), env, T0)).status, 401);
  assert.equal((await handle(report("wrong"), env, T0)).status, 401);
  assert.equal(
    (await handle(report(), makeEnv({ REPORT_KEY: "" }), T0)).status,
    401,
  );
});

test("the weekly report lists visits, origins and the top clicks per page", async () => {
  const MONDAY = Date.parse("2026-12-07T08:00:00Z");
  const calls = [];
  const env = makeEnv({
    CF_ANALYTICS_TOKEN: "token",
    fetch: async (url, init) => {
      calls.push({ url, init });
      return Response.json({
        data: {
          viewer: {
            accounts: [
              {
                total: [{ count: 37, sum: { visits: 20 } }],
                pages: [
                  {
                    count: 24,
                    sum: { visits: 17 },
                    dimensions: { requestPath: "/" },
                  },
                  {
                    count: 10,
                    sum: { visits: 3 },
                    dimensions: { requestPath: "/offres" },
                  },
                ],
                refs: [
                  { sum: { visits: 15 }, dimensions: { refererHost: "" } },
                  {
                    sum: { visits: 3 },
                    dimensions: { refererHost: "www.linkedin.com" },
                  },
                  {
                    sum: { visits: 6 },
                    dimensions: { refererHost: "www.havesomecode.io" },
                  },
                ],
              },
            ],
          },
        },
        errors: null,
      });
    },
  });
  const ins = env.sqlite.prepare(
    "INSERT INTO clicks (day, path, target, count) VALUES (?, ?, ?, ?)",
  );
  ins.run("2026-11-30", "/", "bagaj.io", 4);
  ins.run("2026-12-06", "/", "bagaj.io", 1);
  ins.run("2026-12-01", "/", "mailto:z@havesomecode.io", 2);
  ins.run("2026-12-01", "/offres", "/#contact", 1);
  ins.run("2026-11-29", "/", "old-week.example", 9); // before the window
  ins.run("2026-12-07", "/", "today.example", 9); // today, not finished

  const res = await handle(report(env.REPORT_KEY), env, MONDAY);
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.match(text, /30 nov\. au 6 déc\./);
  assert.match(text, /20 visites/);
  assert.match(text, /37 pages vues/);
  assert.match(text, /\/ \(17\)/);
  assert.match(text, /linkedin\.com \(3\)/);
  assert.match(text, /accès direct \(15\)/);
  assert.doesNotMatch(text, /havesomecode\.io \(6\)/);
  assert.match(text, /8 clics/);
  assert.match(text, /bagaj\.io \(5\)/);
  assert.match(text, /z@havesomecode\.io \(2\)/);
  assert.match(text, /\/offres.*\n.*\/#contact \(1\)/);
  assert.doesNotMatch(text, /old-week|today\.example/);
  assert.ok(text.length < 1900);
  const body = JSON.parse(calls[0].init.body);
  assert.deepEqual(
    { ...body.variables },
    { a: "acc", s: "site", from: "2026-11-30", to: "2026-12-06" },
  );
  assert.equal(calls[0].init.headers.authorization, "Bearer token");
});

test("the report still lists clicks when the visit numbers are unavailable", async () => {
  const env = makeEnv({
    fetch: async () => new Response("nope", { status: 500 }),
    CF_ANALYTICS_TOKEN: "token",
  });
  const res = await handle(report(env.REPORT_KEY), env, T0);
  const text = await res.text();
  assert.match(text, /Visites indisponibles/);
  assert.match(text, /Aucun clic/);
});
