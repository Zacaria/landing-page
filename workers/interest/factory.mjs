import { bearerMatches } from "./clicks.mjs";

const MAX_BODY = 2 * 1024 * 1024;
const ID = /^[0-9a-f]{16}$/;
const ROOMS = new Set(["ready", "scheduled", "work", "mine", "blocked"]);
const exactKeys = (value, keys) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).length === keys.length &&
  keys.every((key) => Object.hasOwn(value, key));
const validId = (id) => typeof id === "string" && ID.test(id);
const invalid = () =>
  Response.json({ ok: false, error: "invalid_state" }, { status: 400 });

function rebuild(input, now) {
  if (
    !exactKeys(input, ["v", "snapshots"]) ||
    input.v !== 1 ||
    !Array.isArray(input.snapshots) ||
    input.snapshots.length > 120
  )
    throw new Error("invalid");
  const snapshots = [];
  let previous = -Infinity;
  for (const snapshot of input.snapshots) {
    if (
      !exactKeys(snapshot, ["t", "cards", "done"]) ||
      !Number.isSafeInteger(snapshot.t) ||
      snapshot.t <= previous ||
      snapshot.t > now + 120 ||
      !Array.isArray(snapshot.cards) ||
      snapshot.cards.length > 2000 ||
      !Array.isArray(snapshot.done) ||
      snapshot.done.length > 2000
    )
      throw new Error("invalid");
    previous = snapshot.t;
    const ids = new Set();
    const cards = snapshot.cards.map((card) => {
      if (
        !exactKeys(card, ["id", "room"]) ||
        !validId(card.id) ||
        !ROOMS.has(card.room) ||
        ids.has(card.id)
      )
        throw new Error("invalid");
      ids.add(card.id);
      return { id: card.id, room: card.room };
    });
    const done = snapshot.done.map((id) => {
      if (!validId(id)) throw new Error("invalid");
      return id;
    });
    if (snapshot.t >= now - 3600)
      snapshots.push({ t: snapshot.t, cards, done });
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
