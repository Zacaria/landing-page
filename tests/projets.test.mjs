import test from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile, mkdtemp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import { build } from "../scripts/build.mjs";
import {
  parseProjets,
  pageProjets,
  factoryProjets,
} from "../scripts/projets.mjs";

const source = await readFile("content/projets.md", "utf8");
test("Yes-or-No is listed with its test status and factory link", async () => {
  const sections = parseProjets(source);
  const matches = pageProjets(sections).flatMap((section) => section.projects)
    .filter((project) => project.kanban === "yes-or-no");
  assert.equal(matches.length, 1);
  const project = matches[0];
  assert.equal(project.title, "Yes-or-No");
  assert.equal(project.url, "https://yes-or-no-carjs.sprites.app/");
  assert.equal(project.status, "en test");
  assert.equal(project.image, "yes-or-no.webp");
  assert.match(project.quoi, /pare-feu/);
  assert.match(project.quoi, /local/);
  assert.match(project.pourquoi, /essayer deux futurs avant de décider/i);
  assert.deepEqual(factoryProjets(sections).find((p) => p.id === "yes-or-no"), {
    id: "yes-or-no", name: "Yes-or-No", site: project.url,
  });
  assert.ok((await readFile("client/assets/projets/yes-or-no.webp")).length > 0);
});

test("Vercel redirects only the exact legacy projects route", async () => {
  const config = JSON.parse(await readFile("vercel.json", "utf8"));
  assert.deepEqual(config.redirects.filter((r) => r.source.startsWith("/projects")), [
    { source: "/projects", destination: "/projets", permanent: true },
  ]);
});

test("Les grands voyages follows Les histoires and appears in both outputs", async () => {
  const sections = parseProjets(source);
  const projects = pageProjets(sections).flatMap((section) => section.projects);
  const index = projects.findIndex(
    (project) => project.title === "Les histoires",
  );
  const voyage = projects[index + 1];
  assert.equal(voyage.title, "Les grands voyages");
  assert.equal(
    voyage.url,
    "https://grands-voyages.chtatar-zacaria.workers.dev/",
  );
  assert.ok(voyage.pourquoi);
  assert.deepEqual(
    factoryProjets(sections).find((project) => project.id === "grands-voyages"),
    {
      id: "grands-voyages",
      name: "Les grands voyages",
      site: voyage.url,
      logo: "/assets/factory-logos/grands-voyages.webp",
    },
  );
  for (const asset of [
    "client/assets/projets/grands-voyages.webp",
    "client/assets/factory-logos/grands-voyages.webp",
  ]) {
    assert.ok((await readFile(asset)).length > 0);
  }
});

test("factory metadata includes both links, a local logo and off-page projects", () => {
  const sections = parseProjets(
    `## A\n### Visible\n- URL : https://example.com\n- Statut : en ligne\n- Image : test.webp\n- Quoi : Un site.\n- Kanban : visible\n- Logo : visible.webp\n- GitHub : Owner/repo\n### Hors page\n- URL : https://github.com/Owner/other\n- Kanban : off-page\n- Page : non\n`,
  );
  assert.deepEqual(factoryProjets(sections), [
    {
      id: "visible",
      name: "Visible",
      site: "https://example.com",
      github: "https://github.com/Owner/repo",
      logo: "/assets/factory-logos/visible.webp",
    },
    {
      id: "off-page",
      name: "Hors page",
      github: "https://github.com/Owner/other",
    },
  ]);
  assert.equal(sections[0].projects[1].page, false);
  assert.deepEqual(
    pageProjets(sections)[0].projects.map((p) => p.title),
    ["Visible"],
  );
  for (const bad of ["../bad.webp", "a.png", "A.webp", "https://bad.webp"]) {
    assert.throws(
      () =>
        parseProjets(
          `## A\n### Bad\n- URL : https://example.com\n- Kanban : bad\n- Page : non\n- Logo : ${bad}`,
        ),
      /Invalid logo: Bad/,
    );
  }
  assert.throws(
    () =>
      parseProjets(
        `## A\n### Bad\n- URL : https://example.com\n- Kanban : bad\n- Page : oui`,
      ),
    /Invalid Page/,
  );
});
test("factory metadata is validated and exposes only published projects", () => {
  const md = `## Section\n### Site\n- URL : https://example.com\n- Statut : en ligne\n- Image : test.webp\n- Quoi : Un site.\n- Kanban : site\n### Repo\n- URL : https://example.org\n- Statut : en test\n- Image : test.webp\n- Quoi : Un repo.\n- Kanban : repo\n- GitHub : Owner/repo\n### Masqué\n- Masqué : oui\n- Kanban : secret\n`;
  const sections = parseProjets(md);
  assert.equal(sections[0].projects[1].github, "Owner/repo");
  assert.deepEqual(factoryProjets(sections), [
    { id: "site", name: "Site", site: "https://example.com" },
    {
      id: "repo",
      name: "Repo",
      site: "https://example.org",
      github: "https://github.com/Owner/repo",
    },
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
test("off-page and masked entries and logo failures preserve output", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "projets-"));
  try {
    const output = path.join(dir, "dist"),
      projetsPath = path.join(dir, "projets.md");
    const logoRoot = path.join(dir, "logos");
    await mkdir(logoRoot);
    const md = `## Hors page\n### Secret public\n- URL : https://example.com\n- Kanban : secret-public\n- Page : non\n- Logo : logo.webp\n### Caché\n- Masqué : oui\n- Logo : hidden.webp\n`;
    await writeFile(projetsPath, md);
    await mkdir(output);
    await writeFile(path.join(output, "sentinel"), "preserved");
    await assert.rejects(build({ output, projetsPath, logoRoot }));
    assert.equal(
      await readFile(path.join(output, "sentinel"), "utf8"),
      "preserved",
    );
    await writeFile(
      path.join(logoRoot, "logo.webp"),
      Buffer.alloc(24 * 1024 + 1),
    );
    await assert.rejects(build({ output, projetsPath, logoRoot }));
    assert.equal(
      await readFile(path.join(output, "sentinel"), "utf8"),
      "preserved",
    );
    await writeFile(path.join(logoRoot, "logo.webp"), Buffer.alloc(1));
    await build({ output, projetsPath, logoRoot });
    const factory = await readFile(
      path.join(output, "factory-projets.json"),
      "utf8",
    );
    assert.match(factory, /Secret public/);
    assert.doesNotMatch(factory, /Caché|hidden\.webp/);
    for (const file of ["projets.html", "llms.txt"]) {
      const text = await readFile(path.join(output, file), "utf8");
      assert.doesNotMatch(text, /Secret public|Caché|Hors page|hidden\.webp/);
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("build writes the public factory list", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "factory-projets-"));
  try {
    await build({ output: path.join(dir, "dist") });
    const html = await readFile(path.join(dir, "dist/projets.html"), "utf8");
    assert.match(
      html,
      /href="https:\/\/grands-voyages\.chtatar-zacaria\.workers\.dev\/"[^>]*><img src="\/assets\/projets\/grands-voyages\.webp"/,
    );
    assert.ok(
      html.indexOf("<h3>Les histoires</h3>") <
        html.indexOf("<h3>Les grands voyages</h3>"),
    );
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
  const dir = await mkdtemp(path.join(tmpdir(), "projets-"));
  try {
    const sourcePath = path.join(dir, "projets.md");
    const output = path.join(dir, "dist");
    await build({ output });
    const before = await readFile(path.join(output, "index.html"), "utf8");
    await writeFile(
      sourcePath,
      source.replace("- Image : bagaj.webp", "- Image : missing-projet.webp"),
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
