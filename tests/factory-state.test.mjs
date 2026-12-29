import test from "node:test";
import assert from "node:assert/strict";
import { handle } from "../workers/interest/index.mjs";

const URL = "https://interest.havesomecode.io/factory/state";
const NOW = 1800000000000;
const T = NOW / 1000;
const TOKEN = "a".repeat(40);
const ID = "0123456789abcdef";
const state = () => ({
  v: 1,
  snapshots: [{ t: T, cards: [{ id: ID, room: "work" }], done: [ID] }],
});
function makeEnv() {
  const kv = {
    value: null,
    puts: [],
    gets: [],
    async get(key, options) {
      this.gets.push({ key, options });
      return this.value;
    },
    async put(key, value, options) {
      this.puts.push({ key, value, options });
      this.value = value;
    },
  };
  return { FACTORY: kv, FACTORY_TOKEN: TOKEN };
}
function post(body, token = TOKEN, headers = {}) {
  return new Request(URL, {
    method: "POST",
    headers: {
      ...(token === null ? {} : { authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
const get = (env, now = NOW) => handle(new Request(URL), env, now);

test("authentication rejects missing, wrong, unset and short tokens before reading body", async () => {
  for (const [secret, supplied] of [
    [TOKEN, null],
    [TOKEN, "b".repeat(40)],
    [undefined, TOKEN],
    ["short", "short"],
  ]) {
    const env = makeEnv();
    env.FACTORY_TOKEN = secret;
    const request = post("not JSON", supplied);
    request.text = () => {
      throw new Error("body was read");
    };
    assert.equal((await handle(request, env, NOW)).status, 401);
    assert.equal(env.FACTORY.puts.length, 0);
  }
  const env = makeEnv();
  const noBearer = new Request(URL, {
    method: "POST",
    headers: { authorization: TOKEN },
    body: "{}",
  });
  assert.equal((await handle(noBearer, env, NOW)).status, 401);
});

test("POST stores rebuilt state with TTL and public GET returns it unchanged", async () => {
  const env = makeEnv();
  const input = state();
  const response = await handle(post(input), env, NOW);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, snapshots: 1 });
  assert.equal(response.headers.get("access-control-allow-origin"), null);
  assert.deepEqual(env.FACTORY.puts, [
    {
      key: "state",
      value: JSON.stringify(input),
      options: { expirationTtl: 86400 },
    },
  ]);
  const result = await get(env, NOW + 7200000);
  assert.deepEqual(await result.json(), input);
  assert.equal(result.headers.get("access-control-allow-origin"), "*");
  assert.equal(result.headers.get("content-type"), "application/json");
  assert.equal(result.headers.get("cache-control"), "no-store");
  assert.equal(result.headers.get("x-content-type-options"), "nosniff");
  assert.deepEqual(env.FACTORY.gets, [
    { key: "state", options: { type: "text", cacheTtl: 30 } },
  ]);
});

test("optional fields round-trip with mixed cards and slot boundaries", async () => {
  const env = makeEnv();
  const input = {
    v: 1,
    snapshots: [
      {
        t: T,
        cards: [
          {
            id: ID,
            room: "ready",
            model: "haiku",
            aura: 0,
            public: "public-project",
          },
          { id: "fedcba9876543210", room: "work", model: "sonnet", aura: 1 },
          { id: "1111111111111111", room: "work", model: "gpt", aura: 2 },
          { id: "2222222222222222", room: "blocked", model: "other" },
        ],
        done: [],
        slots: 64,
      },
    ],
  };
  for (const slots of [0, 64]) {
    input.snapshots[0].slots = slots;
    assert.equal((await handle(post(input), env, NOW)).status, 200);
    assert.deepEqual(JSON.parse(env.FACTORY.value), input);
    assert.deepEqual(await (await get(env)).json(), input);
  }
});

test("30-day figures round-trip at their bounds", async () => {
  const env = makeEnv();
  for (const kpi30 of [
    { deliveries: 1112, without_owner_pct: 92.1, parallelism: 3.87 },
    { deliveries: 0, without_owner_pct: 0, parallelism: 0 },
    { deliveries: 100000, without_owner_pct: 100, parallelism: 64 },
  ]) {
    const input = { v: 1, snapshots: [{ ...state().snapshots[0], kpi30 }] };
    assert.equal((await handle(post(input), env, NOW)).status, 200);
    assert.deepEqual(await (await get(env)).json(), input);
  }
});

test("invalid states never overwrite the prior value", async (t) => {
  const env = makeEnv();
  await handle(post(state()), env, NOW);
  const previous = env.FACTORY.value;
  const cases = {
    "invalid JSON": "{",
    "top-level extra": { ...state(), title: "private" },
    "top-level missing": { v: 1 },
    "top-level type": [],
    "wrong version": { ...state(), v: 2 },
    "snapshots type": { v: 1, snapshots: {} },
    "snapshot extra": {
      v: 1,
      snapshots: [{ ...state().snapshots[0], title: "private" }],
    },
    "snapshot missing": { v: 1, snapshots: [{ t: T, cards: [] }] },
    "snapshot type": { v: 1, snapshots: [null] },
    "card extra": {
      v: 1,
      snapshots: [
        { t: T, cards: [{ id: ID, room: "work", title: "private" }], done: [] },
      ],
    },
    ...Object.fromEntries(
      [
        ...["Upper", "has space", "a/b", "", "a".repeat(65), null, 2].map(
          (value) => ["public", value],
        ),
        ["model", "claude-opus-5-6"],
        ["model", null],
        ["model", 1],
        ["project", "012345678"],
        ["project", "ABCDEF12"],
        ["project", "project-name"],
        ["project", null],
        ["aura", 4],
        ["aura", 1.5],
        ["aura", "1"],
        ["aura", null],
      ].map(([key, value]) => [
        `invalid ${key}: ${JSON.stringify(value)}`,
        {
          v: 1,
          snapshots: [
            { t: T, cards: [{ id: ID, room: "work", [key]: value }], done: [] },
          ],
        },
      ]),
    ),
    ...Object.fromEntries(
      [-1, 65, 1.5, "12", null].map((slots) => [
        `invalid slots: ${JSON.stringify(slots)}`,
        { v: 1, snapshots: [{ t: T, cards: [], done: [], slots }] },
      ]),
    ),
    ...Object.fromEntries(
      [
        null,
        [],
        {},
        { deliveries: 1, without_owner_pct: 1 },
        ...[
          { cost: 1 },
          { deliveries: -1 },
          { deliveries: 1.5 },
          { deliveries: 100001 },
          { without_owner_pct: 100.1 },
          { without_owner_pct: null },
          { parallelism: "3" },
          { parallelism: -0.1 },
          { parallelism: 64.1 },
        ].map((change) => ({
          deliveries: 1,
          without_owner_pct: 1,
          parallelism: 1,
          ...change,
        })),
      ].map((kpi30) => [
        `invalid kpi30: ${JSON.stringify(kpi30)}`,
        { v: 1, snapshots: [{ t: T, cards: [], done: [], kpi30 }] },
      ]),
    ),
    "card __proto__ extra": `{"v":1,"snapshots":[{"t":${T},"cards":[{"id":"${ID}","room":"work","__proto__":{}}],"done":[]}]}`,
    "card missing": {
      v: 1,
      snapshots: [{ t: T, cards: [{ id: ID }], done: [] }],
    },
    "card type": { v: 1, snapshots: [{ t: T, cards: [null], done: [] }] },
    "card id": {
      v: 1,
      snapshots: [
        { t: T, cards: [{ id: ID.toUpperCase(), room: "work" }], done: [] },
      ],
    },
    room: {
      v: 1,
      snapshots: [{ t: T, cards: [{ id: ID, room: "other" }], done: [] }],
    },
    "duplicate card": {
      v: 1,
      snapshots: [
        {
          t: T,
          cards: [
            { id: ID, room: "work" },
            { id: ID, room: "mine" },
          ],
          done: [],
        },
      ],
    },
    "done id": { v: 1, snapshots: [{ t: T, cards: [], done: ["bad"] }] },
    "done type": { v: 1, snapshots: [{ t: T, cards: [], done: {} }] },
    "cards type": { v: 1, snapshots: [{ t: T, cards: {}, done: [] }] },
    "timestamp type": {
      v: 1,
      snapshots: [{ t: String(T), cards: [], done: [] }],
    },
    "fractional timestamp": {
      v: 1,
      snapshots: [{ t: T + 0.5, cards: [], done: [] }],
    },
    "future timestamp": {
      v: 1,
      snapshots: [{ t: T + 121, cards: [], done: [] }],
    },
    "two snapshots": {
      v: 1,
      snapshots: [{ ...state().snapshots[0], t: T - 1 }, state().snapshots[0]],
    },
    "too many cards": {
      v: 1,
      snapshots: [
        {
          t: T,
          cards: Array.from({ length: 2001 }, (_, i) => ({
            id: i.toString(16).padStart(16, "0"),
            room: "work",
          })),
          done: [],
        },
      ],
    },
    "too many done": {
      v: 1,
      snapshots: [{ t: T, cards: [], done: Array(2001).fill(ID) }],
    },
    "oversized text": " ".repeat(2 * 1024 * 1024 + 1),
  };
  for (const [name, value] of Object.entries(cases))
    await t.test(name, async () => {
      const res = await handle(post(value), env, NOW);
      assert.equal(res.status, 400);
      assert.deepEqual(await res.json(), { ok: false, error: "invalid_state" });
      assert.equal(env.FACTORY.puts.length, 1);
      assert.equal(env.FACTORY.value, previous);
    });
  await t.test("oversized content-length", async () => {
    const res = await handle(
      post(state(), TOKEN, { "content-length": String(2 * 1024 * 1024 + 1) }),
      env,
      NOW,
    );
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { ok: false, error: "invalid_state" });
    assert.equal(env.FACTORY.puts.length, 1);
    assert.equal(env.FACTORY.value, previous);
  });
});

test("old snapshots are retained and empty clears", async () => {
  const env = makeEnv();
  const input = { v: 1, snapshots: [{ t: T - 3601, cards: [], done: [] }] };
  const response = await handle(post(input), env, NOW);
  assert.deepEqual(await response.json(), { ok: true, snapshots: 1 });
  assert.deepEqual(await (await get(env)).json(), input);
  const cleared = await handle(post({ v: 1, snapshots: [] }), env, NOW);
  assert.deepEqual(await cleared.json(), { ok: true, snapshots: 0 });
  assert.deepEqual(await (await get(env)).json(), { v: 1, snapshots: [] });
});

test("missing state is empty, unsupported methods 404 and existing route still works", async () => {
  const env = makeEnv();
  assert.deepEqual(await (await get(env)).json(), { v: 1, snapshots: [] });
  assert.equal(
    (await handle(new Request(URL, { method: "OPTIONS" }), env, NOW)).status,
    404,
  );
  assert.equal(
    (
      await handle(
        new Request("https://interest.havesomecode.io/report"),
        env,
        NOW,
      )
    ).status,
    401,
  );
});
