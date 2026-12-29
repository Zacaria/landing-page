import test from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { build } from "../scripts/build.mjs";
import { sitesVitrines } from "../scripts/sites-vitrines.mjs";

test("/sites-vitrines is published, in the sitemap, and not linked from the homepage or navigation", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "sites-vitrines-"));
  try {
    await build({ output: path.join(dir, "dist") });
    const read = (file) => readFile(path.join(dir, "dist", file), "utf8");
    const page = await read("sites-vitrines.html");
    assert.match(
      page,
      /<title>Trouvable et citable par ChatGPT et Claude \| HaveSomeCode<\/title>/,
    );
    assert.match(
      page,
      /<h1>Pour que ChatGPT et Claude puissent te <em>trouver\.<\/em><\/h1>/,
    );
    for (const text of [
      "290&nbsp;€, une fois",
      "Les 10 premiers : <b>190&nbsp;€</b>",
      "9&nbsp;€ par mois",
      "coûte 49&nbsp;€",
      "Je te montre 3 prototypes.",
      "On choisit, on mixe, et c’est en ligne le lendemain.",
      "Ensuite, c’est toi qui",
      "On en parle ?",
    ])
      assert.ok(page.includes(text), text);
    assert.equal(page.match(/class="sv-projets" href="\/projets"/g).length, 2);
    assert.equal(
      page.match(/href="mailto:z@havesomecode\.io\?subject=Un%20site/g).length,
      2,
    );
    assert.ok(page.includes('<script defer src="/assets/sites-vitrines.js">'));
    assert.ok(page.includes("data-sv-process"));
    assert.doesNotMatch(page, /sans engagement/i);
    assert.ok(
      (await read("sitemap.xml")).includes(
        "<loc>https://www.havesomecode.io/sites-vitrines</loc>",
      ),
    );
    const llms = await read("llms.txt");
    const { path: url, price, launch, monthly } = sitesVitrines;
    for (const needle of [
      `https://www.havesomecode.io${url}`,
      `${price} € une fois (${launch} € pour les 10 premiers), puis ${monthly} € par mois`,
    ])
      assert.ok(llms.includes(needle), needle);
    for (const file of ["index.html", "offres.html", "projets.html"])
      assert.ok(!(await read(file)).includes("/sites-vitrines"), file);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
