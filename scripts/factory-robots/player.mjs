// The live player around the scene: reads the public state, draws the latest snapshot, follows the next ones,
// and plays the last hour on request. Bundled by ../factory-robots.mjs.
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
const factories = HavesomeFactories.factories;
const defaultView =
  factories.find((f) => f.id === "queue")?.id ?? factories[0].id;
const viewFromURL = () => {
  const id = new URL(location.href).searchParams.get("vue");
  return factories.some((f) => f.id === id) ? id : defaultView;
};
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
  private: "Privé",
  projects: "Projets",
  allProjects: "Montrer tous les projets",
  failed: "Cette vue n’a pas pu charger ses images. La file la remplace.",
  retry: "Réessayer",
};

const STATE = "https://interest.havesomecode.io/factory/state";
const POLL_MS = 30_000;
const STALE_S = 600;
const MIN_DESKS = 4;
const ROOMS = ["work", "ready", "scheduled", "mine", "blocked"];

const STYLE = `
:host{--factory-ink:#edf1f8;--factory-muted:#a3aec2;--factory-bg:#0b1019;--factory-line:#222c3e;--factory-line-strong:#4a5873;--factory-accent:#ff9d5c;--factory-ok:#3ddc97;--factory-green:#3ddc97;--factory-blue:#5b9dff;--factory-purple:#b38cff;--factory-yellow:#f2c84b;--factory-mono:"Overpass Mono",ui-monospace,monospace;--factory-font:"Overpass",ui-sans-serif,system-ui,sans-serif;--factory-radius-chip:4px;--factory-radius-control:14px;color-scheme:dark;display:block;color:var(--factory-ink)}
*{box-sizing:border-box;min-width:0}
${HavesomeFactories.css}
.house{margin:0;border:1px solid var(--factory-line);border-radius:14px}
.bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;min-height:54px;margin:0 0 12px}
.tabs{display:inline-flex;padding:4px;border:1px solid #2e3a50;border-radius:14px;background:#0b1019}
.tabs button{min-height:44px;padding:0 18px;border:0;border-radius:10px;background:transparent;color:var(--factory-muted);font:inherit;font-weight:700;cursor:pointer}
.tabs button[aria-selected=true]{background:#141c2b;color:#edf1f8;box-shadow:inset 0 0 0 1.5px #edf1f8}
.tabs button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.status{display:flex;align-items:center;gap:10px;margin:0;font-weight:700;font-variant-numeric:tabular-nums}
.status i{flex:none;width:9px;height:9px;border-radius:50%;background:var(--factory-muted)}
.status.live i{background:var(--factory-ok)}.status.stale i{background:var(--factory-accent)}
.again{margin-left:auto;min-height:44px;min-width:224px;padding:0 18px;border:1px solid var(--factory-line-strong);border-radius:999px;background:var(--factory-bg);color:var(--factory-ink);font:inherit;font-weight:700;cursor:pointer}
.again:hover{border-color:var(--factory-ink)}.again:focus-visible{outline:3px solid #fff;outline-offset:3px}
.progress{height:4px;margin:10px 0 0;border-radius:2px;background:var(--factory-line);overflow:hidden;visibility:hidden}
.progress.on{visibility:visible}.progress i{display:block;height:100%;background:var(--factory-ok);transform-origin:left;transition:transform .3s linear}
@media(max-width:639px){.bar{align-items:flex-start;flex-direction:column}.again{margin-left:0}}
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
  const [feed, setFeed] = useState({ status: "loading", snapshots: [] });
  useEffect(() => {
    let timer = 0;
    let busy = false;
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
        // Another edge may still hold an older copy: never step back in time.
        setFeed((old) =>
          next.length && old.snapshots.at(-1)?.t > next.at(-1).t
            ? old
            : { status: "ok", snapshots: next },
        );
      } catch {
        // What is on screen stays, and ages into « dernières nouvelles à … ».
        setFeed((old) =>
          old.snapshots.length ? old : { status: "down", snapshots: [] },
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

const moved = (a, b) => {
  const before = new Map(a.cards.map((c) => [c.id, c.room]));
  return (
    a.cards.length !== b.cards.length ||
    b.cards.some((c) => before.get(c.id) !== c.room)
  );
};

// One colour per project, the same in every view: two projects share one only once all are taken.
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

function sceneData(snapshot, desks) {
  if (!snapshot) return { slots: MIN_DESKS, cards: [] };
  return {
    projects: Object.fromEntries(
      snapshot.cards
        .filter((card) => card.project)
        .map(({ project }) => [project, { colour: colourOf(project) }]),
    ),
    slots: snapshot.slots ?? desks,
    cards: snapshot.cards.map((card) => ({
      id: card.id,
      room: card.room,
      ...(card.model !== undefined && { model: card.model }),
      ...(card.project !== undefined && { project: card.project }),
      ...(card.aura !== undefined && { aura: card.aura }),
      ...(card.room === "work" && { activity: "write" }),
    })),
    done: snapshot.done,
  };
}

function summary({ cards }) {
  const n = Object.fromEntries(ROOMS.map((room) => [room, 0]));
  for (const card of cards) n[card.room]++;
  const s = (count) => (count > 1 ? "s" : "");
  return `${n.work} au travail, ${n.ready} prête${s(n.ready)}, ${n.scheduled} planifiée${s(n.scheduled)}, ${n.mine} en attente, ${n.blocked} bloquée${s(n.blocked)}`;
}

function statusOf(feed, frame, replay, now) {
  if (feed.status === "loading") return ["", "Chargement…"];
  if (feed.status === "down")
    return ["", "L’atelier ne répond pas. Nouvel essai dans 30 s."];
  if (!frame) return ["", "Pas encore de nouvelles de l’atelier."];
  const { t, cards } = frame.snapshot;
  const age = now / 1000 - t;
  if (replay) {
    const minutes = Math.round(age / 60);
    return [
      "",
      `${minutes < 1 ? "À l’instant" : `Il y a ${minutes} min`}${DOT}${clock(t)}`,
    ];
  }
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

function Player() {
  const feed = useFeed();
  const latest = feed.snapshots.at(-1);
  // `frame`: the snapshot on screen. A new `run` puts everybody in place instead of animating.
  const [frame, setFrame] = useState(null);
  const [replay, setReplay] = useState(null);
  const [now, setNow] = useState(Date.now);
  const desks = useRef(MIN_DESKS);
  const [view, setView] = useState(viewFromURL);
  useEffect(() => {
    const pop = () => setView(viewFromURL());
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  const select = (id, focus = false) => {
    if (id !== view) {
      const url = new URL(location.href);
      if (id === defaultView) url.searchParams.delete("vue");
      else url.searchParams.set("vue", id);
      history.pushState(null, "", url);
      setView(id);
    }
    if (focus)
      document
        .getElementById("factory-robots")
        .shadowRoot.getElementById(`tab-${id}`)
        .focus();
  };
  const keydown = (event) => {
    let index = factories.findIndex((f) => f.id === view);
    if (event.key === "ArrowRight") index = (index + 1) % factories.length;
    else if (event.key === "ArrowLeft")
      index = (index + factories.length - 1) % factories.length;
    else if (event.key === "Home") index = 0;
    else if (event.key === "End") index = factories.length - 1;
    else return;
    event.preventDefault();
    select(factories[index].id, true);
  };

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);

  // Live: straight to the latest snapshot, with everything delivered since the one on screen.
  useEffect(() => {
    if (replay) return;
    setNow(Date.now());
    setFrame((old) => {
      if (!latest) return null;
      if (!old) return { run: 0, snapshot: latest };
      if (old.snapshot.t >= latest.t) return old;
      const done = feed.snapshots
        .filter((s) => s.t > old.snapshot.t)
        .flatMap((s) => s.done);
      return { run: old.run, snapshot: { ...latest, done } };
    });
  }, [feed, replay]);

  // Replay: one snapshot after the other, quickly past those where nobody moves.
  useEffect(() => {
    if (!replay) return;
    const { list, at } = replay;
    const last = at === list.length - 1;
    const busy = at === 0 || moved(list[at - 1], list[at]);
    const timer = setTimeout(
      () => {
        if (last) return setReplay(null);
        setFrame((old) => ({ run: old.run, snapshot: list[at + 1] }));
        setReplay({ list, at: at + 1 });
      },
      last ? 3000 : busy ? 1400 : 200,
    );
    return () => clearTimeout(timer);
  }, [replay]);

  const jump = (snapshot) =>
    setFrame((old) => ({ run: old.run + 1, snapshot }));
  const toggle = () => {
    if (replay) {
      setReplay(null);
      jump(latest);
    } else {
      const list = feed.snapshots;
      jump(list[0]);
      setReplay({ list, at: 0 });
    }
  };

  // The number of desks only grows, so that the house keeps its shape while robots move.
  for (const s of [...feed.snapshots, ...(frame ? [frame.snapshot] : [])])
    desks.current = Math.max(
      desks.current,
      s.cards.filter((c) => c.room === "work").length,
    );
  const scene = useMemo(
    () =>
      h(Factory, {
        key: `${view}-${frame ? frame.run : "empty"}`,
        factory: view,
        state: sceneData(frame?.snapshot, desks.current),
        labels,
      }),
    [view, frame, desks.current],
  );
  const [tone, label] = statusOf(feed, frame, replay, now);

  return h(
    "div",
    { className: "view" },
    h(
      "div",
      { className: "bar" },
      h(
        "div",
        {
          className: "tabs",
          role: "tablist",
          "aria-label": "Choisir la vue",
          onKeyDown: keydown,
        },
        factories.map((f) =>
          h(
            "button",
            {
              type: "button",
              role: "tab",
              id: `tab-${f.id}`,
              "aria-selected": view === f.id,
              "aria-controls": "factory-panel",
              tabIndex: view === f.id ? 0 : -1,
              onClick: () => select(f.id),
            },
            f.name,
          ),
        ),
      ),
      h("p", { className: `status ${tone}` }, h("i"), label),
      (replay || feed.snapshots.length > 1) &&
        h(
          "button",
          { type: "button", className: "again", onClick: toggle },
          replay ? "Revenir au direct" : "Revoir la dernière heure",
        ),
    ),
    h(
      "div",
      {
        role: "tabpanel",
        id: "factory-panel",
        "aria-labelledby": `tab-${view}`,
      },
      h(
        "div",
        {
          role: "group",
          "aria-label": frame ? summary(frame.snapshot) : "Atelier",
        },
        scene,
      ),
    ),
    h(
      "div",
      { className: `progress${replay ? " on" : ""}`, "aria-hidden": true },
      h("i", {
        style: {
          transform: `scaleX(${replay ? replay.at / (replay.list.length - 1) : 0})`,
        },
      }),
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
