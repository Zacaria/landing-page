import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(
  new URL("../client/factory.html", import.meta.url),
  "utf8",
);

// Scan the complete public HTML, including embedded data, comments and scripts.
// This targets common infrastructure identifiers; it is not a general privacy audit.
function sensitiveKinds(text) {
  // Retain comments even inside style/SVG; exclude embedded fonts and graphic data.
  const comments = [...text.matchAll(/<!--([\s\S]*?)-->|\/\*([\s\S]*?)\*\//g)]
    .map((m) => m[0])
    .join("\n");
  // Ignore vector geometry, but keep SVG labels, links, other attributes and comments.
  text =
    text
      .replace(/data:font\/[^,]+,[A-Za-z0-9+/=]+/g, "")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/\s(?:d|viewBox|transform|gradientTransform)="[^"]*"/gi, "") +
    "\n" +
    comments;
  const checks = [
    ["numbered infrastructure identifiers", /\b(?:ct|vm)[\s_-]*\d+\b/i],
    [
      "local filesystem paths",
      /\/(?:home|srv|root|Users|var|etc|opt|mnt|media|tmp|private|run)\/[^\s"'<>]+/i,
    ],
    ["IP addresses", /(?<![\w.])(?:\d{1,3}\.){3}\d{1,3}(?![\w.])/],
    [
      "private domains",
      /\b[a-z0-9_-]+(?:\.[a-z0-9_-]+)*\.(?:local|lan|internal|home|ts\.net)\b/i,
    ],
    [
      "service ports",
      /\bports?\s*(?:[:=]|n[°o]s?\s*)?\s*\d{2,5}\b|(?:https?:\/\/[^\s/"']+|localhost|[\w.-]+\.(?:local|lan|internal|home|ts\.net)):\d{2,5}\b/i,
    ],
    ["email addresses", /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i],
    [
      "private network addresses",
      /(?<![\d.])(?:10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})(?![\d.])/,
    ],
    [
      "credential markers",
      /(?:-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\b(?:sk_live_|ghp_|github_pat_)[a-zA-Z0-9_]{12,})/,
    ],
  ];
  return checks
    .filter(([, pattern]) => pattern.test(text))
    .map(([name]) => name);
}

test("factory HTML does not expose targeted private identifiers", () => {
  assert.deepEqual(sensitiveKinds(html), []);
  for (const sample of [
    "CT-123",
    "vm456",
    "/home/example/secret",
    "person@example.com",
    "192.168.1.12",
    "8.8.8.8",
    "service.internal",
    "node.ts.net",
    "port 8080",
    "https://example.com:8443/path",
    "<!-- host.local -->",
    "sk_live_" + "abcdefghijklmnop",
  ]) {
    assert.notEqual(sensitiveKinds(sample).length, 0);
  }
});

test("factory graph links still resolve after anonymization", () => {
  const data = html.match(/<script id="page-data">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(data);
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(
    data +
      ";window.graphs = [[HERMES_NODES,HERMES_EDGES],[HOMELAB_NODES,HOMELAB_EDGES]]",
    context,
    { timeout: 1000 },
  );
  for (const [nodes, edges] of context.window.graphs) {
    const ids = new Set(nodes.map((node) => node.id));
    assert.equal(ids.size, nodes.length);
    assert.ok(nodes.length > 10 && edges.length > 10);
    for (const edge of edges)
      assert.ok(
        ids.has(edge.from) && ids.has(edge.to),
        "edge endpoints must resolve",
      );
  }
});

test("factory advertises its canonical URL and offers a no-script explanation", () => {
  assert.match(
    html,
    /<link rel="canonical" href="https:\/\/www\.havesomecode\.io\/factory"\s*\/?>/,
  );
  assert.match(html, /property="og:title"/);
  assert.match(
    html,
    /property="og:image" content="https:\/\/www\.havesomecode\.io\/assets\/factory-social\.png\?v=1"/,
  );
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(
    html,
    /name="twitter:image" content="https:\/\/www\.havesomecode\.io\/assets\/factory-social\.png\?v=1"/,
  );
  assert.match(html, /<noscript>[\s\S]*?JavaScript[\s\S]*?<\/noscript>/);
  assert.doesNotMatch(html, /name="robots" content="noindex"/);
});

test("factory mounts the live robots before the map", () => {
  assert.equal(html.match(/id="factory-robots"/g)?.length, 1);
  assert.equal(
    html.match(/<script defer src="\/assets\/factory-robots\.js">/g)?.length,
    1,
  );
  assert.ok(html.indexOf('id="factory-robots"') < html.indexOf('class="ctl"'));
});
