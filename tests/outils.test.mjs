import test from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { build } from "../scripts/build.mjs";
import { offers } from "../scripts/offers.mjs";
import { models, prompts, promptFor } from "../scripts/outils.mjs";

test("build publishes both tools, their links and downloadable spreadsheets", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "outils-"));
  try {
    await build({ output: path.join(dir, "dist") });
    const read = (file) => readFile(path.join(dir, "dist", file), "utf8");
    const calc = await read("calculateur.html");
    for (const [id, label] of [
      ["calc-hours", "Heures par semaine sur cette tâche"],
      ["calc-rate", "Votre taux horaire (€)"],
      ["calc-weeks", "Semaines travaillées par an"],
    ]) {
      assert.match(
        calc,
        new RegExp(
          `<label for="${id}">${label.replace(/[()]/g, "\\$&")}</label>`,
        ),
      );
      assert.match(calc, new RegExp(`id="${id}"`));
    }
    for (const offer of offers) {
      assert.ok(calc.includes(`data-price="${offer.price}"`));
      assert.ok(calc.includes(offer.name));
    }
    const modeles = await read("modeles.html");
    const files = [
      ...modeles.matchAll(/href="\/assets\/modeles\/([^"]+\.xlsx)" download/g),
    ];
    assert.equal(files.length, 3);
    for (const [, file] of files)
      assert.equal(
        (await readFile(`client/assets/modeles/${file}`))
          .subarray(0, 2)
          .toString(),
        "PK",
      );
    const unescape = (text) =>
      text
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");
    const blocks = [
      ...modeles.matchAll(
        /<button type="button" class="copy-prompt" data-copy="([^"]+)">([^<]+)<\/button><details><summary>Voir le prompt<\/summary><pre id="\1">([^<]+)<\/pre>/g,
      ),
    ].map(([, id, label, text]) => ({ id, label, text: unescape(text) }));
    assert.deepEqual(
      blocks.map((block) => block.label),
      [
        ...models.map(() => "Copier le prompt pour ce modèle"),
        "Copier le prompt pour les trois modèles",
      ],
    );
    for (const [i, model] of models.entries()) {
      assert.equal(blocks[i].text, promptFor(model));
      assert.ok(blocks[i].text.includes(`Le modèle : ${model.title}`));
      assert.ok(
        blocks[i].text.includes(
          `https://www.havesomecode.io/assets/modeles/${model.file}`,
        ),
      );
      assert.doesNotMatch(blocks[i].text, /\[[A-ZÈ ]+\]/);
    }
    assert.equal(blocks[3].text, prompts.all.text);
    for (const model of models)
      assert.ok(blocks[3].text.includes(`/assets/modeles/${model.file}`));
    assert.ok(modeles.includes('src="/assets/modeles.js"'));
    for (const file of ["sitemap.xml", "llms.txt"]) {
      const text = await read(file);
      for (const page of ["calculateur", "modeles"])
        assert.ok(text.includes(`https://www.havesomecode.io/${page}`));
    }
    const home = await read("index.html");
    assert.ok(home.includes('href="/calculateur"'));
    assert.ok((await read("offres.html")).includes('href="/calculateur"'));
    assert.doesNotMatch(home.match(/<title>(.*?)<\/title>/)[1], /\bIA\b/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("prompts come from content/modeles-prompt.md", async () => {
  const doc = await readFile("content/modeles-prompt.md", "utf8");
  assert.ok(doc.includes(prompts.one.text));
  assert.ok(doc.includes(prompts.all.text));
  assert.match(prompts.one.text, /^Tu m'aides à installer un modèle/);
  assert.match(prompts.all.text, /^Tu m'aides à installer trois modèles/);
});

test("calculator arithmetic", async () => {
  await import("../client/assets/calculateur.js");
  const result = globalThis.calculateurCompute(2, 40, 47);
  assert.equal(result.annual, 3760);
  assert.equal(result.weeksFor(1500), 18.75);
});
