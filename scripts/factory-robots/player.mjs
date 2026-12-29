// Live Queue player, bundled by ../factory-robots.mjs.
import * as React from "preact/compat";
import { HavesomeFactories } from "havesome-factories";
const {
  createElement: h,
  render,
  useEffect,
  useMemo,
  useRef,
  useState,
} = React;
const Factory = HavesomeFactories.withReact(React);
// The page's font draws « · » without any width: a second space keeps it apart from what follows.
const DOT = " ·\u00a0 ";
const labels = {
  ready: `Prêtes${DOT}{count}`,
  scheduled: `Planifiées${DOT}{count}`,
  work: `Au travail${DOT}{count}`,
  workOf: `Au travail${DOT}{count}/{slots}`,
  mine: `En attente${DOT}{count}`,
  blocked: `Bloquées${DOT}{count}`,
  exit: "Sortie",
  statusReady: "prête",
  statusScheduled: "planifiée",
  statusWork: "au travail",
  statusMine: "en attente",
  statusBlocked: "bloquée",
  more: "{count} de plus",
  later: "{count} de plus, planifiées plus tard",
  closes: "ce poste ferme ensuite",
  private: "Projet privé",
};

const STATE = "https://interest.havesomecode.io/factory/state";
const POLL_MS = 30_000;
const STALE_S = 600;
const MIN_DESKS = 4;
const ROOMS = ["work", "ready", "scheduled", "mine", "blocked"];
const LOCK = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 1 20 22"><path d="M6 10V7a6 6 0 0 1 12 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zm3 0h6V7a3 3 0 0 0-6 0z" fill="#edf1f8"/></svg>')}`;

const STYLE = `
:host{--factory-ink:#edf1f8;--factory-muted:#a3aec2;--factory-bg:#0b1019;--factory-line:#222c3e;--factory-line-strong:#4a5873;--factory-accent:#ff9d5c;--factory-ok:#3ddc97;--factory-green:#3ddc97;--factory-blue:#5b9dff;--factory-purple:#b38cff;--factory-yellow:#f2c84b;--factory-mono:"Overpass Mono",ui-monospace,monospace;--factory-font:"Overpass",ui-sans-serif,system-ui,sans-serif;--factory-radius-chip:4px;--factory-radius-control:14px;color-scheme:dark;display:block;color:var(--factory-ink)}
*{box-sizing:border-box;min-width:0}
.house{margin:0;border:1px solid var(--factory-line);border-radius:14px}
.bar{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:54px;margin:0 0 12px}
.status{display:flex;align-items:center;gap:10px;margin:0;font-weight:700;font-variant-numeric:tabular-nums}
.status i{flex:none;width:9px;height:9px;border-radius:50%;background:var(--factory-muted)}
.status.live i{background:var(--factory-ok)}.status.stale i{background:var(--factory-accent)}
.kpi{flex:none;margin:0;white-space:nowrap;font-size:14px;color:var(--factory-muted);font-variant-numeric:tabular-nums}
.kpi b{margin-right:6px;color:var(--factory-ink)}
@media(max-width:700px){.kpi span{display:none}}
`;

const sameDay = (a, b) => a.toDateString() === b.toDateString();
const clock = (t) =>
  new Date(t * 1000).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });

// The snapshots of a reply, oldest first, or null when it is not one.
function snapshotsOf(reply) {
  if (reply?.v !== 1 || !Array.isArray(reply.snapshots)) return null;
  const valid = reply.snapshots.every(
    (s) =>
      Number.isFinite(s?.t) &&
      Array.isArray(s.done) &&
      Array.isArray(s.cards) &&
      s.cards.every((c) => typeof c?.id === "string" && ROOMS.includes(c.room)),
  );
  return valid ? reply.snapshots.toSorted((a, b) => a.t - b.t) : null;
}

function useFeed() {
  const [feed, setFeed] = useState(() => ({
    status: "loading",
    snapshot: null,
    projects: new Map(),
  }));
  useEffect(() => {
    let timer = 0;
    let busy = false;
    let current = null;
    let known = new Map();
    const poll = async () => {
      if (busy || document.hidden) return;
      busy = true;
      clearTimeout(timer);
      try {
        const response = await fetch(STATE, {
          cache: "no-store",
          signal: AbortSignal.timeout(10_000),
        });
        const next = response.ok ? snapshotsOf(await response.json()) : null;
        if (!next) throw new Error("unreadable state");
        const snapshot = next.at(-1) ?? null;
        const candidate =
          !snapshot || !current || snapshot.t > current.t ? snapshot : current;
        if (
          candidate?.cards.some(
            (card) => card.public && !known.has(card.public),
          )
        ) {
          try {
            const response = await fetch("/factory-projets.json", {
              cache: "no-store",
              signal: AbortSignal.timeout(10_000),
            });
            if (!response.ok) throw new Error("unreadable list");
            const list = await response.json();
            if (
              !Array.isArray(list) ||
              !list.every(
                (item) =>
                  item &&
                  typeof item.id === "string" &&
                  typeof item.name === "string" &&
                  ["site", "github"].every(
                    (field) =>
                      item[field] === undefined ||
                      (typeof item[field] === "string" &&
                        new URL(item[field]).protocol === "https:"),
                  ) &&
                  (item.logo === undefined ||
                    (typeof item.logo === "string" &&
                      /^\/assets\/factory-logos\/[a-z0-9-]+\.webp$/.test(
                        item.logo,
                      ))),
              )
            )
              throw new Error("invalid list");
            known = new Map(list.map(({ id, ...project }) => [id, project]));
          } catch {
            /* Retry on the next poll. */
          }
        }
        current = candidate;
        setFeed({ status: "ok", snapshot: current, projects: known });
      } catch {
        // What is on screen stays, and ages into « dernières nouvelles à … ».
        setFeed((old) =>
          old.snapshot ? old : { ...old, status: "down", snapshot: null },
        );
      }
      busy = false;
      timer = setTimeout(poll, POLL_MS);
    };
    document.addEventListener("visibilitychange", poll);
    poll();
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, []);
  return feed;
}

// One colour per project: two projects share one only once all are taken.
const COLOURS = [
  "#e8565c",
  "#3fb4ec",
  "#8fd92a",
  "#ec7fc0",
  "#f0902c",
  "#b48cff",
  "#3fe0c0",
  "#c2905a",
  "#f2f2f8",
  "#7c8cff",
  "#f2c84b",
  "#2fa36b",
];
const colours = new Map();
function colourOf(project) {
  if (!colours.has(project)) {
    const start = parseInt(project, 16) % COLOURS.length;
    const order = [...COLOURS.slice(start), ...COLOURS.slice(0, start)];
    const taken = new Set(colours.values());
    colours.set(project, order.find((c) => !taken.has(c)) ?? order[0]);
  }
  return colours.get(project);
}

function sceneData(snapshot, desks, projects) {
  if (!snapshot) return { slots: MIN_DESKS, cards: [] };
  const sceneProjects = {};
  const cards = snapshot.cards.map((card) => {
    const project = projects.get(card.public);
    const key = project
      ? (card.project ?? card.public)
      : `private-${card.project ?? card.id}`;
    const colour =
      card.project !== undefined ? { colour: colourOf(card.project) } : {};
    sceneProjects[key] = project
      ? {
          name: project.name,
          ...(project.logo && { logo: project.logo }),
          ...colour,
        }
      : { logo: LOCK, ...colour };
    return {
      id: card.id,
      room: card.room,
      project: key,
      about: project
        ? {
            name: project.name,
            links: [
              ...(project.site
                ? [{ kind: "site", url: project.site, label: "Voir le site" }]
                : []),
              ...(project.github
                ? [
                    {
                      kind: "github",
                      url: project.github,
                      label: "Voir sur GitHub",
                    },
                  ]
                : []),
            ],
          }
        : { private: true },
      ...(card.model !== undefined && { model: card.model }),
      ...(card.room === "work" && { activity: "write" }),
    };
  });
  return {
    projects: sceneProjects,
    slots: snapshot.slots ?? desks,
    cards,
    done: snapshot.done,
  };
}

function summary({ cards }) {
  const n = Object.fromEntries(ROOMS.map((room) => [room, 0]));
  for (const card of cards) n[card.room]++;
  const s = (count) => (count > 1 ? "s" : "");
  return `${n.work} au travail, ${n.ready} prête${s(n.ready)}, ${n.scheduled} planifiée${s(n.scheduled)}, ${n.mine} en attente, ${n.blocked} bloquée${s(n.blocked)}`;
}

function statusOf(feed, snapshot, now) {
  if (feed.status === "loading") return ["", "Chargement…"];
  if (feed.status === "down")
    return ["", "L’atelier ne répond pas. Nouvel essai dans 30 s."];
  if (!snapshot) return ["", "Pas encore de nouvelles de l’atelier."];
  const { t, cards } = snapshot;
  const age = now / 1000 - t;
  if (age > STALE_S)
    return [
      "stale",
      `Dernières nouvelles ${sameDay(new Date(t * 1000), new Date(now)) ? "" : "hier "}à ${clock(t)}`,
    ];
  return [
    "live",
    `${cards.length ? "En direct" : "Aucune tâche en ce moment"}${DOT}${clock(t)}`,
  ];
}

const figure = (value, digits = 0) =>
  value.toLocaleString("fr-FR", { maximumFractionDigits: digits });
const kpiLine = (kpi) =>
  h(
    "p",
    { className: "kpi" },
    h("b", null, "30 j"),
    ` ${figure(kpi.deliveries)} livrées`,
    h(
      "span",
      null,
      `${DOT}${figure(kpi.without_owner_pct)} % sans moi${DOT}${figure(kpi.parallelism, 1)} en parallèle`,
    ),
  );

function Player() {
  const feed = useFeed();
  const { snapshot } = feed;
  const [now, setNow] = useState(Date.now);
  const desks = useRef(MIN_DESKS);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);
  if (snapshot)
    desks.current = Math.max(
      desks.current,
      snapshot.cards.filter((c) => c.room === "work").length,
    );
  const scene = useMemo(
    () =>
      h(Factory, {
        key: snapshot ? "queue" : "empty",
        factory: "queue",
        state: sceneData(snapshot, desks.current, feed.projects),
        labels,
      }),
    [snapshot, desks.current, feed.projects],
  );
  const [tone, label] = statusOf(feed, snapshot, now);
  return h(
    "div",
    { className: "view" },
    h(
      "div",
      { className: "bar" },
      h("p", { className: `status ${tone}` }, h("i"), label),
      snapshot?.kpi30 && kpiLine(snapshot.kpi30),
    ),
    h(
      "div",
      { role: "group", "aria-label": snapshot ? summary(snapshot) : "Atelier" },
      scene,
    ),
  );
}

const mount = document.getElementById("factory-robots");
if (mount) {
  const root = mount.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = STYLE;
  const view = document.createElement("div");
  root.append(style, view);
  render(h(Player), view);
}
