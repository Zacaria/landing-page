import test from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile, mkdtemp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { build } from "../scripts/build.mjs";
import { parseProjets, factoryProjets } from "../scripts/projets.mjs";

const source = await readFile("content/projets.md", "utf8");
test("factory metadata is validated and exposes only published projects", () => {
  const md = `## Section\n### Site\n- URL : https://example.com\n- Statut : en ligne\n- Image : test.webp\n- Quoi : Un site.\n- Kanban : site\n### Repo\n- URL : https://example.org\n- Statut : en test\n- Image : test.webp\n- Quoi : Un repo.\n- Kanban : repo\n- GitHub : Owner/repo\n### Masqué\n- Masqué : oui\n- Kanban : secret\n`;
  const sections = parseProjets(md);
  assert.equal(sections[0].projects[1].github, "Owner/repo");
  assert.deepEqual(factoryProjets(sections), [
    { id: "site", name: "Site", url: "https://example.com" },
    { id: "repo", name: "Repo", url: "https://github.com/Owner/repo" },
  ]);
  for (const bad of ["Upper", "a b", "a/b", "a".repeat(65), "-bad", ""])
    assert.throws(() =>
      parseProjets(md.replace("Kanban : site", `Kanban : ${bad}`)),
    );
  for (const bad of [
    "owner",
    "owner/repo/extra",
    "owner/repo?x",
    "owner /repo",
    "",
  ])
    assert.throws(() =>
      parseProjets(md.replace("GitHub : Owner/repo", `GitHub : ${bad}`)),
    );
  assert.throws(() =>
    parseProjets(md.replace("Kanban : secret", "Kanban : site")),
  );
});
test("build writes the public factory list", async () => {
  await mkdir(".local", { recursive: true });
  const dir = await mkdtemp(path.resolve(".local/factory-projets-"));
  try {
    await build({ output: path.join(dir, "dist") });
    assert.deepEqual(
      JSON.parse(
        await readFile(path.join(dir, "dist/factory-projets.json"), "utf8"),
      ),
      factoryProjets(parseProjets(source)),
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("the real project source parses and masked entries stay off the page", () => {
  const titles = (markdown) =>
    parseProjets(markdown).flatMap((section) =>
      section.projects.map((project) => project.title),
    );
  assert.ok(titles(source).includes("Bagaj"));
  assert.ok(titles(source).includes("Towako"));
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
