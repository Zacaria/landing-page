import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { pinSnapshot, validateSnapshot } from "./schema.mjs";
import { ORIGIN, renderArticle } from "./render.mjs";
import { build } from "./build.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function prepare(input) {
  const snapshot = validateSnapshot(
    JSON.parse(await readFile(path.join(root, "content/published.json"))),
  );
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    ["schemaVersion", "version", "publishedAt"].some((key) => key in input)
  )
    throw new Error("Invalid article input");
  const index = snapshot.articles.findIndex((a) => a.slug === input.slug);
  const previous = snapshot.articles[index];
  const article = {
    ...input,
    schemaVersion: 1,
    version: "0".repeat(64),
    publishedAt: previous?.publishedAt ?? new Date().toISOString(),
  };
  if (previous) snapshot.articles[index] = article;
  else snapshot.articles.unshift(article);
  const pinned = pinSnapshot(snapshot);
  validateSnapshot(pinned);
  const result = pinned.articles[previous ? index : 0];
  return {
    snapshot: pinned,
    article: result,
    previous,
    unchanged: previous?.version === result.version,
    url: `${ORIGIN}/blog/${result.slug}`,
  };
}

async function dataUri(url) {
  const file = url.startsWith("/content/assets/")
    ? path.join(root, url)
    : path.join(root, "client", url);
  const mime = {
    ".woff2": "font/woff2",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
  }[path.extname(file)];
  if (!mime) throw new Error(`Unsupported asset: ${url}`);
  return `data:${mime};base64,${(await readFile(file)).toString("base64")}`;
}

export async function preview(input) {
  const { snapshot, article, previous, unchanged, url } = await prepare(input);
  let css = (
    await Promise.all(
      ["client/assets/styles.css", "client/appearance-fallback.css"].map((p) =>
        readFile(path.join(root, p), "utf8"),
      ),
    )
  ).join("\n");
  if (process.env.HSC_ORIGIN_FETCH !== "off") {
    try {
      const response = await fetch(`${ORIGIN}/api/appearance?target=site`, {
        signal: AbortSignal.timeout(3000),
      });
      if (response.ok) css += `\n${await response.text()}`;
    } catch {
      /* The fallback stylesheet is sufficient. */
    }
  }
  for (const match of [
    ...css.matchAll(
      /url\(\s*["']?(\/assets\/fonts\/[^"')\s]+\.woff2)["']?\s*\)/g,
    ),
  ]) {
    const uri = await dataUri(match[1]);
    css = css.replaceAll(match[0], () => `url(${uri})`);
  }
  let html = renderArticle(article, snapshot);
  for (const match of [
    ...html.matchAll(
      /<img\b[^>]*\bsrc="(\/(?:assets|content\/assets)\/[^"]+)"[^>]*>/g,
    ),
  ]) {
    const uri = await dataUri(match[1]);
    html = html.replaceAll(match[1], () => uri);
  }
  css = css.replace(/<\/style/gi, () => "<\\/style");
  html = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<link\b[^>]*>/gi, "");
  html = html.replace(
    "<head>",
    () =>
      `<head><base href="${ORIGIN}/" target="_blank"><style>${css}\n.theme-control { display: none !important; }</style>`,
  );
  return {
    html,
    url,
    replaces: previous?.title ?? null,
    unchanged: Boolean(unchanged),
  };
}

export async function publish(input) {
  const contentPath = path.join(root, "content/published.json");
  const manifestPath = path.join(root, "scripts/renderer-manifest.json");
  const oldContent = await readFile(contentPath),
    oldManifest = await readFile(manifestPath);
  try {
    const { snapshot, article, previous, unchanged, url } =
      await prepare(input);
    if (!unchanged) {
      const content = `${JSON.stringify(snapshot, null, 2)}\n`;
      const manifest = oldManifest
        .toString()
        .replace(
          /("content\/published\.json"\s*:\s*")[a-f0-9]{64}("\s*[,}])/,
          (_, before, after) => `${before}${hash(content)}${after}`,
        );
      if (manifest === oldManifest.toString())
        throw new Error("Missing snapshot manifest pin");
      await writeFile(contentPath, content);
      await writeFile(manifestPath, manifest);
    }
    await build();
    const html = await readFile(
      path.join(root, "dist/blog", `${article.slug}.html`),
      "utf8",
    );
    const main = html.match(/<main\b[\s\S]*?<\/main>/);
    if (!main) throw new Error("Built article has no main element");
    return {
      action: unchanged ? "unchanged" : previous ? "update" : "publish",
      url,
      main: hash(main[0]),
    };
  } catch (error) {
    await writeFile(contentPath, oldContent);
    await writeFile(manifestPath, oldManifest);
    throw error;
  }
}

export async function unpublish(input) {
  const contentPath = path.join(root, "content/published.json");
  const manifestPath = path.join(root, "scripts/renderer-manifest.json");
  const oldContent = await readFile(contentPath);
  const oldManifest = await readFile(manifestPath);
  try {
    if (!input || Object.keys(input).sort().join(",") !== "slug,version" ||
        typeof input.slug !== "string" || !/^[a-f0-9]{64}$/.test(input.version))
      throw new Error("Invalid unpublish input");
    const snapshot = validateSnapshot(JSON.parse(oldContent));
    const article = snapshot.articles.find((a) => a.slug === input.slug);
    if (!article || article.version !== input.version)
      throw new Error("Article missing or changed");
    snapshot.articles = snapshot.articles.filter((a) => a.slug !== input.slug);
    snapshot.site.selectedSlugs = snapshot.site.selectedSlugs.filter((s) => s !== input.slug);
    const content = `${JSON.stringify(validateSnapshot(pinSnapshot(snapshot)), null, 2)}\n`;
    const manifest = oldManifest.toString().replace(
      /("content\/published\.json"\s*:\s*")[a-f0-9]{64}("\s*[,}])/,
      (_, before, after) => `${before}${hash(content)}${after}`,
    );
    if (manifest === oldManifest.toString()) throw new Error("Missing snapshot manifest pin");
    await writeFile(contentPath, content);
    await writeFile(manifestPath, manifest);
    await build();
    return { action: "unpublish", url: `${ORIGIN}/blog/${input.slug}` };
  } catch (error) {
    await writeFile(contentPath, oldContent);
    await writeFile(manifestPath, oldManifest);
    throw error;
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const operation = { preview, publish, unpublish }[process.argv[2]];
    if (!operation || process.argv.length !== 3)
      throw new Error("Usage: article.mjs preview|publish|unpublish");
    let input = "";
    for await (const chunk of process.stdin) input += chunk;
    console.log(JSON.stringify(await operation(JSON.parse(input))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
