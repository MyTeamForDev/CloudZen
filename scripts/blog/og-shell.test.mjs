import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { addRoute, addSitemapUrl, buildShell, parseFrontMatter, pickImage } from "./og-shell.mjs";

const indexHtml = readFileSync("wwwroot/index.html", "utf8");
const post = { slug: "demo-post", title: "Demo", excerpt: "An excerpt.", publishedUtc: "2026-12-20" };

test("buildShell swaps head tags and keeps the body byte-identical", () => {
  const shell = buildShell(post, indexHtml);
  assert.match(shell, /<title>Demo — Dariem C\. Macias<\/title>/);
  assert.match(shell, /rel="canonical" href="https:\/\/www\.cloud-zen\.net\/blog\/demo-post"/);
  assert.match(shell, /property="og:type" content="article"/);
  assert.match(shell, /property="article:published_time" content="2026-12-20"/);
  assert.match(shell, /name="twitter:image" content="https:\/\/www\.cloud-zen\.net\/images\/whoiam-og\.jpg"/);
  const body = (html) => html.slice(html.indexOf("</head>"));
  assert.equal(body(shell), body(indexHtml));
});

test("buildShell reproduces the committed shell for an existing post", () => {
  const slug = "what-to-automate-first-small-business";
  const front = parseFrontMatter(readFileSync(`wwwroot/blog-content/${slug}.md`, "utf8"));
  const committed = readFileSync(`wwwroot/blog-og/${slug}.html`, "utf8");
  const image = { ...pickImage(slug), alt: front.title };
  assert.equal(buildShell({ slug, ...front, image }, indexHtml).replace(/\r\n/g, "\n"), committed.replace(/\r\n/g, "\n"));
});

test("buildShell escapes quotes, ampersands and angle brackets", () => {
  const shell = buildShell({ ...post, title: 'A "B" & <C>', excerpt: 'x "y" & <z>' }, indexHtml);
  assert.match(shell, /og:title" content="A &quot;B&quot; &amp; &lt;C&gt; — Dariem C\. Macias"/);
  assert.match(shell, /description" content="x &quot;y&quot; &amp; &lt;z&gt;"/);
  assert.ok(!shell.includes("<C>"));
});

test("buildShell throws when index.html drifted", () => {
  assert.throws(() => buildShell(post, indexHtml.replace('property="og:image"', 'property="og:imagex"')), /og:image/);
});

test("buildShell uses the per-post cover when given", () => {
  const shell = buildShell({ ...post, image: { path: "/images/blog/demo-post.png", alt: "Demo" } }, indexHtml);
  assert.match(shell, /og:image" content="https:\/\/www\.cloud-zen\.net\/images\/blog\/demo-post\.png"/);
  assert.match(shell, /og:image:alt" content="Demo"/);
});

test("pickImage prefers the cover, falls back to the shared card", () => {
  assert.equal(pickImage("a", () => true).path, "/images/blog/a.png");
  assert.equal(pickImage("a", () => false).path, "/images/whoiam-og.jpg");
});

const config = `{
  "routes": [
    { "route": "/blog", "rewrite": "/blog-og/blog.html" },
    { "route": "/blog/one", "rewrite": "/blog-og/one.html" }
  ],
  "x": 1
}
`;

test("addRoute inserts one line after the last blog route and stays valid JSON", () => {
  const out = addRoute(config, "two");
  assert.equal(JSON.parse(out).routes[2].route, "/blog/two");
  assert.equal(out.split("\n").length, config.split("\n").length + 1);
});

test("addRoute never lands after a /blog/* wildcard", () => {
  const withWildcard = `{
  "routes": [
    { "route": "/blog", "rewrite": "/blog-og/blog.html" },
    { "route": "/blog/one", "rewrite": "/blog-og/one.html" },
    { "route": "/blog/*", "rewrite": "/index.html" },
    { "route": "/tickets", "rewrite": "/index.html" }
  ]
}
`;
  const routes = JSON.parse(addRoute(withWildcard, "two")).routes.map((r) => r.route);
  assert.ok(routes.indexOf("/blog/two") < routes.indexOf("/blog/*"));
});

test("addRoute is idempotent", () => {
  const once = addRoute(config, "two");
  assert.equal(addRoute(once, "two"), once);
});

test("addRoute works on the real config", () => {
  const real = readFileSync("wwwroot/staticwebapp.config.json", "utf8");
  assert.ok(JSON.parse(addRoute(real, "zzz")).routes.some((r) => r.route === "/blog/zzz"));
});

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://www.cloud-zen.net/blog</loc></url>
  <url><loc>https://www.cloud-zen.net/blog/one</loc><lastmod>2026-12-18</lastmod></url>
  <url><loc>https://www.cloud-zen.net/contact</loc></url>
</urlset>
`;

test("addSitemapUrl inserts one dated line after the last blog entry", () => {
  const out = addSitemapUrl(sitemap, "two", "2026-12-21T08:00:00Z");
  const lines = out.split("\n");
  assert.equal(lines.length, sitemap.split("\n").length + 1);
  assert.equal(lines[4], "  <url><loc>https://www.cloud-zen.net/blog/two</loc><lastmod>2026-12-21</lastmod></url>");
  assert.equal(lines[5], "  <url><loc>https://www.cloud-zen.net/contact</loc></url>");
});

test("addSitemapUrl is idempotent", () => {
  const once = addSitemapUrl(sitemap, "two", "2026-12-21");
  assert.equal(addSitemapUrl(once, "two", "2026-12-21"), once);
});

test("addSitemapUrl keeps CRLF line endings", () => {
  const out = addSitemapUrl(sitemap.replace(/\n/g, "\r\n"), "two", "2026-12-21");
  assert.ok(!/[^\r]\n/.test(out));
});

test("addSitemapUrl works on the real sitemap", () => {
  const real = readFileSync("wwwroot/sitemap.xml", "utf8");
  assert.ok(addSitemapUrl(real, "zzz", "2026-12-21").includes("/blog/zzz</loc>"));
});
