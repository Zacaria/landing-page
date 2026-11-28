import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { build } from "../scripts/build.mjs";

async function inTemp(fn) {
  const dir = await mkdtemp(path.join(tmpdir(), "hsc-maquettes-"));
  try {
    await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("production build has no mockups", () =>
  inTemp(async (dir) => {
    const output = path.join(dir, "dist");
    await build({ output, maquettes: false });
    assert.equal((await readdir(output)).includes("maquettes"), false);
    assert.doesNotMatch(
      await readFile(path.join(output, "sitemap.xml"), "utf8"),
      /maquettes/,
    );
  }));

test("mockup build shows the offers with prices, privately", () =>
  inTemp(async (dir) => {
    const output = path.join(dir, "dist");
    await build({ output, maquettes: true });
    for (const id of ["a", "b", "c"]) {
      const html = await readFile(
        path.join(output, "maquettes", `${id}.html`),
        "utf8",
      );
      assert.match(html, /noindex, nofollow/);
      assert.match(html, /APERÇU PRIVÉ/);
      for (const name of [
        "Tri des demandes",
        "Le point du matin",
        "Rappel d’échéances",
        "Veille d’appels d’offres",
      ])
        assert.ok(html.includes(name), `${id}: ${name}`);
      assert.match(html, /1\u00a0500\u00a0€/);
      assert.match(html, /750\u00a0€/);
      assert.match(html, /3 premières PME|3 places/);
      assert.doesNotMatch(html, /id="projects"|id="speaking"/);
      assert.match(html, /href="\/maquettes\/a-propos"/);
    }
    const about = await readFile(
      path.join(output, "maquettes", "a-propos.html"),
      "utf8",
    );
    assert.match(about, /id="projects"/);
    assert.match(about, /id="speaking"/);
  }));
