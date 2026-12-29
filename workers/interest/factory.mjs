import { bearerMatches } from "./clicks.mjs";

const MAX_BODY = 2 * 1024 * 1024;
const ID = /^[0-9a-f]{16}$/;
const ROOMS = new Set(["ready", "scheduled", "work", "mine", "blocked"]);
const MODELS = new Set(["haiku", "sonnet", "opus", "gpt", "other"]);
const PROJECT = /^[0-9a-f]{8}$/;
const exactKeys = (value, keys, optional = []) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).every(
    (key) => keys.includes(key) || optional.includes(key),
  ) &&
  keys.every((key) => Object.hasOwn(value, key));
const integerInRange = (value, max) =>
  Number.isInteger(value) && value >= 0 && value <= max;
const numberInRange = (value, max) =>
  Number.isFinite(value) && value >= 0 && value <= max;
const validId = (id) => typeof id === "string" && ID.test(id);
const invalid = () =>
  Response.json({ ok: false, error: "invalid_state" }, { status: 400 });

function rebuildKpi30(kpi) {
  if (
    !exactKeys(kpi, ["deliveries", "without_owner_pct", "parallelism"]) ||
    !integerInRange(kpi.deliveries, 100_000) ||
    !numberInRange(kpi.without_owner_pct, 100) ||
    !numberInRange(kpi.parallelism, 64)
  )
    throw new Error("invalid");
  const { deliveries, without_owner_pct, parallelism } = kpi;
  return { deliveries, without_owner_pct, parallelism };
}

function rebuild(input, now) {
  if (
    !exactKeys(input, ["v", "snapshots"]) ||
    input.v !== 1 ||
    !Array.isArray(input.snapshots) ||
    input.snapshots.length > 1
  )
    throw new Error("invalid");
  const snapshots = [];
  for (const snapshot of input.snapshots) {
    if (
      !exactKeys(snapshot, ["t", "cards", "done"], ["slots", "kpi30"]) ||
      (Object.hasOwn(snapshot, "slots") &&
        !integerInRange(snapshot.slots, 64)) ||
      !Number.isSafeInteger(snapshot.t) ||
      snapshot.t > now + 120 ||
      !Array.isArray(snapshot.cards) ||
      snapshot.cards.length > 2000 ||
      !Array.isArray(snapshot.done) ||
      snapshot.done.length > 2000
    )
      throw new Error("invalid");
    const ids = new Set();
    const cards = snapshot.cards.map((card) => {
      if (
        !exactKeys(
          card,
          ["id", "room"],
          ["model", "project", "aura", "public"],
        ) ||
        (Object.hasOwn(card, "public") &&
          (typeof card.public !== "string" ||
            card.public.length > 64 ||
            !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(card.public))) ||
        !validId(card.id) ||
        !ROOMS.has(card.room) ||
        (Object.hasOwn(card, "model") && !MODELS.has(card.model)) ||
        (Object.hasOwn(card, "project") &&
          (typeof card.project !== "string" || !PROJECT.test(card.project))) ||
        (Object.hasOwn(card, "aura") && !integerInRange(card.aura, 3)) ||
        ids.has(card.id)
      )
        throw new Error("invalid");
      ids.add(card.id);
      const rebuilt = { id: card.id, room: card.room };
      if (Object.hasOwn(card, "model")) rebuilt.model = card.model;
      if (Object.hasOwn(card, "project")) rebuilt.project = card.project;
      if (Object.hasOwn(card, "aura")) rebuilt.aura = card.aura;
      if (Object.hasOwn(card, "public")) rebuilt.public = card.public;
      return rebuilt;
    });
    const done = snapshot.done.map((id) => {
      if (!validId(id)) throw new Error("invalid");
      return id;
    });
    const rebuilt = { t: snapshot.t, cards, done };
    if (Object.hasOwn(snapshot, "slots")) rebuilt.slots = snapshot.slots;
    if (Object.hasOwn(snapshot, "kpi30"))
      rebuilt.kpi30 = rebuildKpi30(snapshot.kpi30);
    snapshots.push(rebuilt);
  }
  return { v: 1, snapshots };
}

export async function postFactoryState(request, env, now) {
  if (!bearerMatches(request, env.FACTORY_TOKEN))
    return new Response("Unauthorized", { status: 401 });
  let result;
  try {
    if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY)
      return invalid();
    const text = await request.text();
    if (
      text.length > MAX_BODY ||
      new TextEncoder().encode(text).length > MAX_BODY
    )
      return invalid();
    result = rebuild(JSON.parse(text), now / 1000);
  } catch {
    return invalid();
  }
  await env.FACTORY.put("state", JSON.stringify(result), {
    expirationTtl: 86400,
  });
  return Response.json({ ok: true, snapshots: result.snapshots.length });
}

export async function getFactoryState(env) {
  const text = await env.FACTORY.get("state", { type: "text", cacheTtl: 30 });
  return new Response(text ?? '{"v":1,"snapshots":[]}', {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
