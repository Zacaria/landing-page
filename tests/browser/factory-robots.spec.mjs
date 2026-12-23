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
    ids.map((n) => ({ id: id(n), room })),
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
async function open(page, state) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.install({ time: NOW });
  await page.route(`**${PAGE}`, (route) =>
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
  await page.goto(PAGE);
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
        const state = { snapshots: [BEFORE, LATEST] };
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

test("plays the last hour on request only, then comes back", async ({
  page,
}) => {
  await open(page, { snapshots: [BEFORE, LATEST] });
  const button = page.getByRole("button");
  await expect(button).toHaveText("Revoir la dernière heure");
  await button.click();
  await expect(button).toHaveText("Revenir au direct");
  await expect(page.locator(".status")).toHaveText("Il y a 5 min · 14:27");
  await expect.poll(async () => (await counts(page)).ready).toBe(3);
  await page.clock.runFor(1500);
  await expect(page.locator(".status")).toHaveText("Il y a 1 min · 14:31");
  await expect.poll(() => counts(page)).toEqual(LATEST_COUNTS);
  await page.clock.runFor(3100);
  await expect(button).toHaveText("Revoir la dernière heure");
  await expect(page.locator(".status")).toHaveText("En direct · 14:31");

  await button.click();
  await button.click();
  await expect(page.locator(".status")).toHaveText("En direct · 14:31");
  await expect.poll(() => counts(page)).toEqual(LATEST_COUNTS);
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

for (const width of [1280, 390])
  test(`a full house shows nothing private and fits ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, {
      snapshots: [
        BEFORE,
        snap(T, {
          work: range(10, 6),
          ready: range(20, 9),
          scheduled: range(40, 3),
          mine: range(50, 4),
          blocked: range(60, 17),
        }),
      ],
    });
    await expect(page.locator(".house-bot").first()).toBeVisible();
    const found = await page.evaluate(() => {
      const root = document.getElementById("factory-robots").shadowRoot;
      const scene = root.querySelector("[role=img]");
      return {
        named: scene.querySelectorAll(
          "[title],[aria-label],a,button,img,image,[tabindex]",
        ).length,
        words: [...scene.querySelectorAll(".house-label")].map((el) =>
          el.textContent.replace(/\s+/g, " "),
        ),
        cut: [...scene.querySelectorAll(".house-label")].filter(
          (el) => el.scrollWidth > el.clientWidth,
        ).length,
        letters: [...scene.querySelectorAll("svg text")]
          .map((el) => el.textContent)
          .join(""),
        overflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      };
    });
    expect(found).toEqual({
      named: 0,
      words: [
        "Prêtes · 9",
        "Planifiées · 3",
        "Au travail · 6",
        "En attente · 4",
        "Bloquées · 17",
        "Sortie",
      ],
      cut: 0,
      letters: "",
      overflow: 0,
    });
    await expect(page.locator("[role=img]")).toHaveAttribute(
      "aria-label",
      "6 au travail, 9 prêtes, 3 planifiées, 4 en attente, 17 bloquées",
    );
    if (SHOTS) {
      mkdirSync(SHOTS, { recursive: true });
      await page.screenshot({ path: `${SHOTS}/full-${width}.png` });
    }
  });
