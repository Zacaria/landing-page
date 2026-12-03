import test from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile, mkdtemp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { build } from "../scripts/build.mjs";
import { parseProjets } from "../scripts/projets.mjs";

const source = await readFile("content/projets.md", "utf8");
test("the real project source parses and masked entries stay off the page", () => {
  const titles = (markdown) =>
    parseProjets(markdown).flatMap((section) =>
      section.projects.map((project) => project.title),
    );
  assert.ok(titles(source).includes("Bagaj"));
  assert.ok(titles(source).includes("Kasumi Lac"));
  const masked = `${source}\n### Brouillon\n- Statut : en test\n- Masqué : oui\n- Quoi : Pas encore.\n`;
  assert.ok(!titles(masked).includes("Brouillon"));
});
test("missing project images fail without replacing existing output", async () => {
  await mkdir(".local", { recursive: true });
  const dir = await mkdtemp(path.resolve(".local/projets-"));
  try {
    const sourcePath = path.join(dir, "projets.md");
    const output = path.join(dir, "dist");
    await build({ output });
    const before = await readFile(path.join(output, "index.html"), "utf8");
    await writeFile(
      sourcePath,
      source.replace("bagaj.webp", "missing-projet.webp"),
    );
    await assert.rejects(build({ output, projetsPath: sourcePath }));
    assert.equal(
      await readFile(path.join(output, "index.html"), "utf8"),
      before,
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("malformed projects fail closed", () => {
  for (const bad of [
    source.replace(/- Quoi : Bagaj[^\n]*\n/, ""),
    source.replace("Statut : en ligne", "Statut : bientôt"),
    source.replace("https://bagaj.io", "http://bagaj.io"),
    source.replace("- Quoi : Bagaj", "- Inconnu : Bagaj"),
    source.replace("bagaj.webp", "../bagaj.webp"),
  ])
    assert.throws(() => parseProjets(bad));
});
