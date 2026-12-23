// Link clicks on www.havesomecode.io: counted per Paris day, page and target.
// Nothing about the visitor is stored. See ../../docs/clicks.md.

const DAY_MS = 24 * 3600 * 1000;
const DEFAULT_DAY_CAP = 2000;
const GRAPHQL = "https://api.cloudflare.com/client/v4/graphql";
const OWN_HOSTS = /(^|\.)havesomecode\.io$|\.vercel\.app$/;

const parisParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export const parisDay = (ms) => parisParts.format(new Date(ms));

const shiftDay = (day, days) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS)
    .toISOString()
    .slice(0, 10);

// The seven Paris days before today.
export function reportWindow(now) {
  const to = shiftDay(parisDay(now), -1);
  return { from: shiftDay(to, -6), to };
}

const valid = (s, max) =>
  typeof s === "string" &&
  s.length > 0 &&
  s.length <= max &&
  !/[\x00-\x1f\x7f]/.test(s);

export async function recordClick(request, env, now, headers) {
  const done = (status) => new Response(null, { status, headers });
  if (Number(request.headers.get("content-length") ?? 0) > 2048)
    return done(400);
  let fields;
  try {
    fields = Object.fromEntries(new URLSearchParams(await request.text()));
  } catch {
    return done(400);
  }
  const { path, target } = fields;
  if (!valid(path, 200) || !path.startsWith("/") || !valid(target, 300))
    return done(400);
  const day = parisDay(now);
  const cap = Number(env.CLICK_DAY_CAP ?? DEFAULT_DAY_CAP);
  // Known targets always count; a new one is added only below the daily cap.
  await env.DB.prepare(
    `INSERT INTO clicks (day, path, target, count)
     SELECT ?1, ?2, ?3, 1
     WHERE (SELECT COUNT(*) FROM clicks WHERE day = ?1) < ?4
        OR EXISTS (SELECT 1 FROM clicks WHERE day = ?1 AND path = ?2 AND target = ?3)
     ON CONFLICT (day, path, target) DO UPDATE SET count = count + 1`,
  )
    .bind(day, path, target, cap)
    .run();
  return done(204);
}

const visitsQuery = `query($a: String!, $s: String!, $from: Date!, $to: Date!) {
  viewer { accounts(filter: { accountTag: $a }) {
    total: rumPageloadEventsAdaptiveGroups(limit: 1, filter: { siteTag: $s, date_geq: $from, date_leq: $to, bot: 0 }) { count sum { visits } }
    pages: rumPageloadEventsAdaptiveGroups(limit: 8, filter: { siteTag: $s, date_geq: $from, date_leq: $to, bot: 0 }, orderBy: [sum_visits_DESC]) { count sum { visits } dimensions { requestPath } }
    refs: rumPageloadEventsAdaptiveGroups(limit: 10, filter: { siteTag: $s, date_geq: $from, date_leq: $to, bot: 0 }, orderBy: [sum_visits_DESC]) { sum { visits } dimensions { refererHost } }
  } }
}`;

async function visits(env, window) {
  if (!env.CF_ANALYTICS_TOKEN) return null;
  try {
    const res = await (env.fetch ?? fetch)(GRAPHQL, {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        query: visitsQuery,
        variables: {
          a: env.CF_ACCOUNT_ID,
          s: env.CF_SITE_TAG,
          from: window.from,
          to: window.to,
        },
      }),
    });
    if (!res.ok) return null;
    const body = await res.json();
    return body.errors?.length ? null : body.data.viewer.accounts[0];
  } catch {
    return null;
  }
}

const shortDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const frDay = (day) => shortDate.format(new Date(`${day}T00:00:00Z`));
const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;
const pretty = (target) =>
  target
    .replace(/^mailto:/, "")
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "");

export async function weeklyReport(env, now) {
  const window = reportWindow(now);
  const lines = [
    `**havesomecode.io · semaine du ${frDay(window.from)} au ${frDay(window.to)}**`,
  ];
  const v = await visits(env, window);
  if (!v)
    lines.push(
      "Visites indisponibles (Cloudflare Web Analytics n’a pas répondu).",
    );
  else {
    const total = v.total[0] ?? { count: 0, sum: { visits: 0 } };
    lines.push(
      `${plural(total.sum.visits, "visite")}, ${plural(total.count, "page")} ${total.count > 1 ? "vues" : "vue"}`,
    );
    const pages = v.pages
      .filter((p) => p.sum.visits > 0)
      .map((p) => `${p.dimensions.requestPath} (${p.sum.visits})`);
    if (pages.length) lines.push(`Pages : ${pages.join(" · ")}`);
    const refs = v.refs
      .filter(
        (r) => r.sum.visits > 0 && !OWN_HOSTS.test(r.dimensions.refererHost),
      )
      .slice(0, 5)
      .map(
        (r) =>
          `${r.dimensions.refererHost ? pretty(r.dimensions.refererHost) : "accès direct"} (${r.sum.visits})`,
      );
    if (refs.length) lines.push(`Arrivées : ${refs.join(" · ")}`);
  }

  const { results } = await env.DB.prepare(
    "SELECT path, target, SUM(count) AS n FROM clicks WHERE day BETWEEN ? AND ? GROUP BY path, target ORDER BY n DESC, target",
  )
    .bind(window.from, window.to)
    .all();
  const pages = new Map();
  for (const row of results) {
    const page = pages.get(row.path) ?? { path: row.path, n: 0, targets: [] };
    page.n += row.n;
    page.targets.push(`${pretty(row.target)} (${row.n})`);
    pages.set(row.path, page);
  }
  const total = results.reduce((sum, row) => sum + row.n, 0);
  lines.push("");
  if (!total) lines.push("Aucun clic enregistré cette semaine.");
  else {
    lines.push(`**${plural(total, "clic")}**`);
    for (const page of [...pages.values()]
      .sort((a, b) => b.n - a.n)
      .slice(0, 6))
      lines.push(
        `${page.path} · ${plural(page.n, "clic")}`,
        `→ ${page.targets.slice(0, 6).join(" · ")}`,
      );
  }
  let text = lines.join("\n");
  if (text.length > 1800) text = `${text.slice(0, 1790)}\n…`;
  return text;
}

export function bearerMatches(request, expected) {
  const header = request.headers.get("authorization") ?? "";
  if (typeof expected !== "string" || !header.startsWith("Bearer "))
    return false;
  const given = header.slice(7);
  if (expected.length < 32 || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++)
    diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

export function authorized(request, env) {
  return bearerMatches(request, env.REPORT_KEY);
}
