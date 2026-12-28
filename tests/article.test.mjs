import test from "node:test";
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { spawnSync } from "node:child_process";

const source = path.resolve(".");
const input = {
  slug: "fictional-note",
  title: "A <safe> note",
  excerpt: "An excerpt",
  topics: ["IA", "Pratique"],
  seo: { title: "Title", description: "Description" },
  blocks: [
    { kind: "paragraph", spans: [{ text: "<script>alert(1)</script>" }] },
  ],
};

test("article CLI previews, publishes, updates, detects unchanged and rolls back", async () => {
  await mkdir(path.join(source, ".local"), { recursive: true });
  const dir = await mkdtemp(path.join(source, ".local/article-"));
  try {
    for (const name of ["scripts", "content", "client", "licenses"])
      await cp(path.join(source, name), path.join(dir, name), {
        recursive: true,
      });
    const run = (action, article) =>
      spawnSync(
        process.execPath,
        [path.join(dir, "scripts/article.mjs"), action],
        {
          input: JSON.stringify(article),
          encoding: "utf8",
          env: { ...process.env, HSC_ORIGIN_FETCH: "off" },
        },
      );
    const preview = run("preview", input);
    assert.equal(preview.status, 0, preview.stderr);
    const view = JSON.parse(preview.stdout);
    assert.equal(view.replaces, null);
    assert.equal(view.unchanged, false);
    assert.match(view.html, /&lt;script&gt;alert/);
    assert.match(
      view.html,
      /<base href="https:\/\/www.havesomecode.io\/" target="_blank">/,
    );
    assert.match(view.html, /data:font\/woff2;base64,/);
    assert.doesNotMatch(view.html, /<script\b|<link\b|url\(["']?\/assets/);
    let result = run("publish", input);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).action, "publish");
    const snapshot = () =>
      readFile(path.join(dir, "content/published.json"), "utf8").then(
        JSON.parse,
      );
    const first = (await snapshot()).articles[0];
    const originalOthers = (await snapshot()).articles.slice(1);
    const selected = await snapshot();
    selected.site.selectedSlugs.push(input.slug);
    const { pinSnapshot } = await import(pathToFileURL(path.join(dir, "scripts/schema.mjs")));
    const content = `${JSON.stringify(pinSnapshot(selected), null, 2)}\n`;
    await writeFile(path.join(dir, "content/published.json"), content);
    const manifestPath = path.join(dir, "scripts/renderer-manifest.json");
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    manifest.files["content/published.json"] = createHash("sha256").update(content).digest("hex");
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    const rejected = run("unpublish", { slug: input.slug, version: "0".repeat(64) });
    assert.equal(rejected.status, 1);
    assert.equal((await snapshot()).articles[0].version, first.version);
    const removed = run("unpublish", { slug: input.slug, version: first.version });
    assert.equal(removed.status, 0, removed.stderr);
    assert.equal(JSON.parse(removed.stdout).action, "unpublish");
    assert.deepEqual((await snapshot()).articles, originalOthers);
    assert.equal((await snapshot()).site.selectedSlugs.includes(input.slug), false);
    await assert.rejects(access(path.join(dir, "dist/blog", `${input.slug}.html`)));
    result = run("publish", input);
    assert.equal(result.status, 0, result.stderr);
    const republished = (await snapshot()).articles[0];
    const changed = { ...input, title: "Updated note" };
    result = run("publish", changed);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).action, "update");
    assert.equal((await snapshot()).articles[0].publishedAt, republished.publishedAt);
    const files = ["content/published.json", "scripts/renderer-manifest.json"];
    const before = await Promise.all(
      files.map((file) => readFile(path.join(dir, file))),
    );
    result = run("publish", changed);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).action, "unchanged");
    result = run("publish", { ...changed, slug: "../invalid" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Invalid/);
    assert.deepEqual(
      await Promise.all(files.map((file) => readFile(path.join(dir, file)))),
      before,
    );
    result = run("publish", {
      ...changed,
      blocks: [
        {
          kind: "image",
          spans: [],
          asset: `/content/assets/${"a".repeat(64)}.png`,
        },
      ],
    });
    assert.equal(result.status, 1);
    assert.deepEqual(
      await Promise.all(files.map((file) => readFile(path.join(dir, file)))),
      before,
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
