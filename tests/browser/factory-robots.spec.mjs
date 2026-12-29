import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";

const PAGE = "/factory-robots-test";
const STATE = "https://interest.havesomecode.io/factory/state";
const NOW = Date.parse("2026-12-23T13:32:00Z");
const T = NOW / 1000 - 60;
const SHOTS = process.env.FACTORY_SHOTS;

const id = (n) => (n * 2654435761).toString(16).padStart(16, "0").slice(-16);
// { work: [1, 2], … } → the contract's cards.
const cards = (rooms) =>
  Object.entries(rooms).flatMap(([room, ids]) =>
    ids.map((n) => ({
      id: id(n),
      room,
      model: "opus",
      project: (n * 17).toString(16).padStart(8, "0"),
      aura: 2,
    })),
  );
const snap = (t, rooms, done = []) => ({
  t,
  cards: cards(rooms),
  done: done.map(id),
});
const range = (from, count) =>
  Array.from({ length: count }, (_, i) => from + i);

const BEFORE = snap(T - 240, { ready: [1, 2, 3], work: [4], mine: [5] });
const LATEST = snap(T, {
  ready: [1, 2],
  work: [3, 4],
  mine: [5],
  blocked: [6],
  scheduled: [7],
});
const NEXT = snap(
  T + 120,
  { ready: [2], work: [1, 3], mine: [5], blocked: [6], scheduled: [7] },
  [4],
);

test.use({ timezoneId: "Europe/Paris" });

// The page around the scene is generated elsewhere: only its mount point matters here.
async function open(page, state, query = "") {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.install({ time: NOW });
  await page.route(`**${PAGE}*`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>robots</title><style>body{margin:0;padding:18px;background:#06090f;color:#edf1f8;font:15px/1.5 system-ui}</style><div id="factory-robots"></div><script src="/assets/factory-robots.js"></script></html>`,
    }),
  );
  await page.route(STATE, (route) =>
    state.fail
      ? route.fulfill({ status: 500, body: "" })
      : route.fulfill({
          headers: { "Access-Control-Allow-Origin": "*" },
          json: { v: 1, snapshots: state.snapshots },
        }),
  );
  await page.goto(`${PAGE}${query}`);
  return errors;
}

const counts = (page) =>
  page.evaluate(() => {
    const root = document.getElementById("factory-robots").shadowRoot;
    const n = {};
    for (const room of ["work", "ready", "scheduled", "mine", "blocked"])
      n[room] = root.querySelectorAll(
        `.house-bot.is-${room}:not(.house-leaver)`,
      ).length;
    return n;
  });
const LATEST_COUNTS = { work: 2, ready: 2, scheduled: 1, mine: 1, blocked: 1 };
const place = (page, n) =>
  page.evaluate((key) => {
    const root = document.getElementById("factory-robots").shadowRoot;
    const bot = [...root.querySelectorAll(".house-bot")].find((el) =>
      el.dataset.key?.endsWith(key),
    );
    const { x, y } = bot.getBoundingClientRect();
    return `${Math.round(x)},${Math.round(y)}`;
  }, id(n));

for (const width of [1280, 390])
  for (const reducedMotion of ["no-preference", "reduce"])
    test.describe(`${width} px, motion ${reducedMotion}`, () => {
      test.use({
        viewport: { width, height: 800 },
        contextOptions: { reducedMotion },
      });

      test("opens on the latest snapshot, then follows the next one", async ({
        page,
      }) => {
        const state = { snapshots: [LATEST, BEFORE] };
        const errors = await open(page, state);
        await expect(page.locator(".house-bot").first()).toBeVisible();
        await expect.poll(() => counts(page)).toEqual(LATEST_COUNTS);
        await expect(page.locator(".status")).toHaveText("En direct · 14:31");
        await expect(page.locator(".house-bot.moving")).toHaveCount(0);

        state.snapshots = [BEFORE, LATEST, NEXT];
        await page.clock.fastForward(30_000);
        await expect(page.locator(".house-leaver.delivered")).toHaveCount(1);
        const seen = new Set();
        for (let i = 0; i < 8; i++) {
          seen.add(await place(page, 1));
          await page.waitForTimeout(150);
        }
        expect(seen.size).toBeGreaterThan(4);
        await expect
          .poll(() => counts(page))
          .toEqual({ ...LATEST_COUNTS, ready: 1 });
        await page.waitForTimeout(2500);
        await page.clock.fastForward(5000);
        await expect(page.locator(".house-leaver")).toHaveCount(0);
        expect(errors).toEqual([]);
      });
    });

test("says when there is nothing to show or nothing new", async ({ page }) => {
  const state = { snapshots: [], fail: true };
  await open(page, state);
  const status = page.locator(".status");
  await expect(status).toHaveText(
    "L’atelier ne répond pas. Nouvel essai dans 30 s.",
  );
  state.fail = false;
  await page.clock.fastForward(30_000);
  await expect(status).toHaveText("Pas encore de nouvelles de l’atelier.");
  state.snapshots = [snap(T, {})];
  await page.clock.fastForward(30_000);
  await expect(status).toHaveText("Aucune tâche en ce moment · 14:31");
  state.snapshots = [LATEST];
  await page.clock.fastForward(30_000);
  state.fail = true;
  await page.clock.fastForward(30_000);
  await page.clock.fastForward(600_000);
  await expect(status).toHaveText("Dernières nouvelles à 14:31");
});

for (const [width, text] of [
  [1280, "30 j 1 112 livrées · 92 % sans moi · 3,9 en parallèle"],
  [390, "30 j 1 112 livrées"],
])
  test(`30-day figures sit on the status line at ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    const state = { snapshots: [LATEST] };
    await open(page, state);
    const bar = page.locator(".bar");
    const kpi = page.locator(".kpi");
    await expect(page.locator(".status")).toHaveText("En direct · 14:31");
    await expect(kpi).toHaveCount(0);
    const { height } = await bar.boundingBox();
    state.snapshots = [
      {
        ...NEXT,
        kpi30: { deliveries: 1112, without_owner_pct: 92.1, parallelism: 3.87 },
      },
    ];
    await page.clock.fastForward(30_000);
    await expect(kpi).toHaveText(text, { useInnerText: true });
    const line = await bar.boundingBox();
    const box = await kpi.boundingBox();
    expect(line.height).toBe(height);
    expect(box.height).toBeLessThan(30);
    expect(box.x + box.width).toBeCloseTo(line.x + line.width, 0);
    // The longest status still fits beside the figures.
    state.fail = true;
    await page.clock.fastForward(86_400_000);
    await expect(page.locator(".status")).toHaveText(/^Dernières nouvelles/);
    expect((await bar.boundingBox()).height).toBe(height);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    ).toBe(0);
  });

for (const width of [1280, 390])
  test(`Queue shows public counts and protects privacy at ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const full = {
      ...snap(T, {
        work: range(10, 6),
        ready: range(20, 9),
        scheduled: range(40, 3),
        mine: range(50, 4),
        blocked: range(60, 17),
      }),
      slots: 8,
    };
    const requests = [];
    page.on("request", (request) => requests.push(request.url()));
    const errors = await open(page, { snapshots: [BEFORE, full] });
    const panel = page.getByRole("group");
    await expect(
      page.getByRole("group", {
        name: "6 au travail, 9 prêtes, 3 planifiées, 4 en attente, 17 bloquées",
      }),
    ).toBeVisible();
    for (const text of [
      "Prêtes · 9",
      "Planifiées · 3",
      "Au travail · 6",
      "En attente · 4",
      "Bloquées · 17",
    ])
      await expect(panel).toContainText(text);
    const contents = await panel.evaluate((el) => ({
      text:
        el.innerText +
        [...el.querySelectorAll("[title],[aria-label]")]
          .map(
            (e) => `${e.getAttribute("title")} ${e.getAttribute("aria-label")}`,
          )
          .join(" "),
      links: el.querySelectorAll("a").length,
      overflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    }));
    expect(contents.links).toBe(0);
    expect(contents.overflow).toBe(0);
    expect(contents.text).not.toMatch(
      /\b(Ready|Scheduled|At work|Waiting|Exit|Enlarge|Retry)\b/i,
    );
    for (const card of full.cards) {
      expect(contents.text).not.toContain(card.id);
      expect(contents.text).not.toContain(card.project);
    }
    if (SHOTS) {
      mkdirSync(SHOTS, { recursive: true });
      await page.screenshot({
        path: `${SHOTS}/Queue-${width}.png`,
      });
    }
    expect(errors).toEqual([]);
    expect(
      requests.filter(
        (url) =>
          !url.startsWith(new URL(page.url()).origin) && !url.startsWith(STATE),
      ),
    ).toEqual([]);
  });

for (const query of ["?vue=forge", "?vue=unknown"]) {
  test(`${query} displays only Queue without rewriting the URL`, async ({
    page,
  }) => {
    const errors = await open(page, { snapshots: [LATEST] }, query);
    await expect(page.locator(".house")).toHaveCount(1);
    await expect(page.locator(".house-bot").first()).toBeVisible();
    expect(new URL(page.url()).search).toBe(query);
    expect(errors).toEqual([]);
  });
}

test("public and private bubbles recover after list failure", async ({
  page,
}) => {
  const snapshot = snap(T, { ready: [1, 2, 3] });
  snapshot.cards[0].public = "github-project";
  snapshot.cards[1].public = "site-project";
  let fail = true;
  await page.route("**/factory-projets.json", (route) =>
    fail
      ? route.fulfill({ status: 500 })
      : route.fulfill({
          json: [
            {
              id: "github-project",
              name: "Public Git",
              github: "https://github.com/example/repo",
            },
            {
              id: "site-project",
              name: "Public Site",
              site: "https://example.com/",
            },
          ],
        }),
  );
  await open(page, { snapshots: [snapshot] });
  const first = page.locator(`.house-bot[data-key$="${id(1)}"]`);
  await first.hover();
  await expect(page.locator(".about")).toContainText("Projet privé");
  fail = false;
  await page.clock.fastForward(30_000);
  await expect(page.locator(".about")).toContainText("Public Git");
  await expect(page.locator(".about a")).toHaveText("Voir sur GitHub");
});

test("waits for the project list before displaying a new public snapshot", async ({
  page,
}) => {
  const snapshot = snap(T, { ready: [1] });
  snapshot.cards[0].public = "known-project";
  let release;
  const pending = new Promise((resolve) => {
    release = resolve;
  });
  let requested;
  const started = new Promise((resolve) => {
    requested = resolve;
  });
  await page.route("**/factory-projets.json", async (route) => {
    requested();
    await pending;
    await route.fulfill({
      json: [
        {
          id: "known-project",
          name: "Known Project",
          site: "https://example.com",
        },
      ],
    });
  });
  await open(page, { snapshots: [snapshot] });
  await started;
  await expect(page.locator(".house-bot")).toHaveCount(0);
  release();
  await expect(page.locator(".house-bot")).toHaveAttribute(
    "aria-label",
    /Known Project/,
  );
  await expect(page.locator(".house-bot image")).toHaveCount(0);
});

test("invalid project list is private and is retried", async ({ page }) => {
  const snapshot = snap(T, { ready: [1] });
  snapshot.cards[0].public = "known-project";
  let invalid = true;
  await page.route("**/factory-projets.json", (route) =>
    route.fulfill({
      json: [
        {
          id: "known-project",
          name: "Known Project",
          site: "https://example.com",
          logo: invalid
            ? "https://example.com/logo.webp"
            : "/assets/factory-logos/bagaj.webp",
        },
      ],
    }),
  );
  await open(page, { snapshots: [snapshot] });
  const bot = page.locator(".house-bot");
  await expect(bot).toHaveAttribute("aria-label", /Projet privé/);
  await expect(bot.locator("image")).toHaveAttribute("href", /^data:/);
  invalid = false;
  await page.clock.fastForward(30_000);
  await expect(bot).toHaveAttribute("aria-label", /Known Project/);
  await expect(bot.locator("image")).toHaveAttribute(
    "href",
    "/assets/factory-logos/bagaj.webp",
  );
});

for (const width of [1280, 390]) {
  test(`chests show logo, initials and private locks at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const snapshot = snap(T, { ready: [1, 2, 3, 4] });
    snapshot.cards[0].public = "with-logo";
    snapshot.cards[1].public = "with-initials";
    snapshot.cards[2].public = "unknown-secret-slug";
    snapshot.cards[2].project = snapshot.cards[0].project;
    delete snapshot.cards[3].project;
    await page.route("**/factory-projets.json", (route) =>
      route.fulfill({
        json: [
          {
            id: "with-logo",
            name: "Logo Project",
            site: "https://example.com",
            github: "https://github.com/test/repo",
            logo: "/assets/factory-logos/bagaj.webp",
          },
          {
            id: "with-initials",
            name: "Initial Project",
            site: "https://example.org",
          },
        ],
      }),
    );
    await open(page, { snapshots: [snapshot] });
    const bot = (n) => page.locator(`.house-bot[data-key$="${id(n)}"]`);
    await expect(bot(1).locator("image")).toHaveAttribute(
      "href",
      "/assets/factory-logos/bagaj.webp",
    );
    await expect(bot(2).locator(".bot-letters")).toHaveText("IP");
    for (const n of [3, 4]) {
      await expect(bot(n).locator(".bot-letters")).toHaveCount(0);
      await expect(bot(n).locator("image")).toHaveCount(1);
      await expect(bot(n).locator("image")).toHaveAttribute(
        "href",
        /^data:image\/svg\+xml/,
      );
    }
    expect(
      await page
        .locator("#factory-robots")
        .evaluate((el) => el.shadowRoot.innerHTML),
    ).not.toContain("unknown-secret-slug");
    await bot(1).hover();
    await expect(page.locator(".about a")).toHaveText([
      "Voir le site",
      "Voir sur GitHub",
    ]);
    await expect(page.locator(".about a").nth(0)).toHaveAttribute(
      "href",
      "https://example.com",
    );
    await expect(page.locator(".about a").nth(1)).toHaveAttribute(
      "href",
      "https://github.com/test/repo",
    );
  });
}

for (const width of [1280, 390]) {
  test.describe(`project bubbles at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 }, hasTouch: width === 390 });
    test("public links, private padlock and input access", async ({ page }) => {
      const snapshot = snap(T, { ready: [1, 2, 3] });
      snapshot.cards[0].public = "github-project";
      snapshot.cards[1].public = "site-project";
      await page.route("**/factory-projets.json", (route) =>
        route.fulfill({
          json: [
            {
              id: "github-project",
              name: "Public Git",
              github: "https://github.com/example/repo",
            },
            {
              id: "site-project",
              name: "Public Site",
              site: "https://example.com/",
            },
          ],
        }),
      );
      await open(page, { snapshots: [snapshot] });
      const bot = (n) => page.locator(`.house-bot[data-key$="${id(n)}"]`);
      await expect(bot(1)).toHaveAttribute("aria-label", /Public Git/);
      for (const [n, name, url, link] of [
        [1, "Public Git", "https://github.com/example/repo", "Voir sur GitHub"],
        [2, "Public Site", "https://example.com/", "Voir le site"],
        [3, "Projet privé", null, null],
      ]) {
        if (width === 390) await bot(n).tap();
        else await bot(n).hover();
        const bubble = page.locator(".about");
        await expect(bubble).toBeVisible();
        await expect(bubble).toContainText(name);
        if (url) {
          const a = bubble.locator("a");
          await expect(a).toHaveAttribute("href", url);
          await expect(a).toHaveAttribute("target", "_blank");
          await expect(a).toHaveText(link);
          if (width === 1280) {
            await a.hover();
            await expect(bubble).toBeVisible();
          }
        } else {
          await expect(bubble.locator("a")).toHaveCount(0);
          await expect(bubble.locator("svg")).toBeVisible();
        }
        const box = await bubble.boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          ),
        ).toBe(0);
      }
      if (width === 1280) {
        await page.mouse.move(0, 0);
        await page.keyboard.press("Tab");
        await expect(page.locator(".house-bot:focus")).toHaveCount(1);
        await expect(page.locator(".about")).toBeVisible();
      }
      const text = await page
        .locator(".view")
        .evaluate(
          (el) =>
            el.innerText +
            [...el.querySelectorAll("[aria-label]")]
              .map((e) => e.getAttribute("aria-label"))
              .join(" "),
        );
      for (const card of snapshot.cards)
        for (const value of [card.id, card.project, card.public].filter(
          Boolean,
        ))
          expect(text).not.toContain(value);
    });
  });
}

test("real bundle renders exactly one Queue and no other scene or controls", async ({
  page,
}) => {
  const errors = await open(page, { snapshots: [BEFORE, LATEST] });
  await expect(page.locator(".house")).toHaveCount(1);
  await expect(page.locator(".house-bot").first()).toBeVisible();
  for (const selector of [
    "canvas",
    "[class*=forge]",
    "[role=tab]",
    "[role=tablist]",
    "select",
    "button:not(.house-bot)",
  ])
    await expect(page.locator(selector)).toHaveCount(0);
  await expect(page.locator(".view")).not.toContainText(
    /Forge|Revoir|Revenir au direct/,
  );
  expect(errors).toEqual([]);
});

test("player chooses queue even when a module lists it last", async ({
  page,
}) => {
  const { bundle } = await import("../../scripts/factory-robots.mjs");
  const source = `export const HavesomeFactories = {
    factories: [{id:"forge"}, {id:"something-new"}, {id:"queue"}], css: "obsolete-css-sentinel",
    withReact: React => ({factory, state}) => React.createElement("div", {className:"fake-scene", "data-state":JSON.stringify(state)}, factory)
  };`;
  const script = await bundle(source);
  await page.route("**/assets/factory-robots.js", (route) =>
    route.fulfill({ contentType: "application/javascript", body: script }),
  );
  const errors = await open(page, { snapshots: [LATEST] });
  await expect(page.locator(".fake-scene")).toHaveCount(1);
  await expect(page.locator(".fake-scene")).toHaveText("queue");
  await expect
    .poll(
      async () =>
        JSON.parse(await page.locator(".fake-scene").getAttribute("data-state"))
          .cards.length,
    )
    .toBe(LATEST.cards.length);
  const scene = JSON.parse(
    await page.locator(".fake-scene").getAttribute("data-state"),
  );
  expect(scene.cards[0]).toMatchObject({
    model: "opus",
    project: `private-${LATEST.cards[0].project}`,
  });
  expect(scene.projects[scene.cards[0].project].logo).toMatch(
    /^data:image\/svg\+xml/,
  );
  expect(scene.cards[0]).not.toHaveProperty("aura");
  expect(
    await page
      .locator("#factory-robots")
      .evaluate((el) => el.shadowRoot.querySelector("style").textContent),
  ).not.toContain("obsolete-css-sentinel");
  await page.goto(`${PAGE}?vue=forge`);
  await expect(page.locator(".fake-scene")).toHaveCount(1);
  await expect(page.locator(".fake-scene")).toHaveText("queue");
  expect(errors).toEqual([]);
});

test("an older edge response and failed read do not replace the current scene", async ({
  page,
}) => {
  const state = { snapshots: [LATEST] };
  await open(page, state);
  await expect.poll(() => counts(page)).toEqual(LATEST_COUNTS);
  state.snapshots = [BEFORE];
  await page.clock.fastForward(30_000);
  await expect.poll(() => counts(page)).toEqual(LATEST_COUNTS);
  state.fail = true;
  await page.clock.fastForward(30_000);
  await expect.poll(() => counts(page)).toEqual(LATEST_COUNTS);
});
