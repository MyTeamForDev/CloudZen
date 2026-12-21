import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildRouteShell, addRoutes, applyStaticContent, renderMarkdown, withMarkdownLink } from "./route-shells.mjs";

const indexHtml = readFileSync("wwwroot/index.html", "utf8");
const routes = JSON.parse(readFileSync("scripts/seo/routes.json", "utf8"));
const count = (html, re) => (html.match(re) ?? []).length;

test("every shell has unique title, one canonical, one h1, one description", () => {
  const titles = new Set();
  for (const route of routes) {
    const html = buildRouteShell(route, indexHtml);
    titles.add(html.match(/<title>([^<]*)<\/title>/)[1]);
    assert.equal(count(html, /<link rel="canonical"/g), 1, route.path);
    assert.equal(count(html, /<h1>/g), 1, route.path);
    assert.equal(count(html, /<meta name="description"/g), 1, route.path);
    assert.equal(count(html, /<meta property="og:url"/g), 1, route.path);
    assert.ok(html.includes('<div id="app"><!-- seo-static:start -->'), route.path);
  }
  assert.equal(titles.size, routes.length);
});

test("canonical matches path; home keeps trailing slash", () => {
  const home = buildRouteShell(routes[0], indexHtml);
  assert.ok(home.includes('<link rel="canonical" href="https://www.cloud-zen.net/" />'));
  const services = buildRouteShell(routes.find((r) => r.path === "/services"), indexHtml);
  assert.ok(services.includes('<link rel="canonical" href="https://www.cloud-zen.net/services" />'));
});

test("build is idempotent and CRLF-safe", () => {
  const crlf = indexHtml.replace(/\r?\n/g, "\r\n");
  const out = buildRouteShell(routes[1], crlf);
  assert.ok(!/[^\r]\n/.test(out), "mixed line endings");
  assert.equal(buildRouteShell(routes[1], indexHtml), buildRouteShell(routes[1], indexHtml));
});

test("escapes quotes and angle brackets in attributes", () => {
  const html = buildRouteShell({ ...routes[0], description: 'a "b" <c>' }, indexHtml);
  assert.ok(html.includes('content="a &quot;b&quot; &lt;c&gt;"'));
});

test("addRoutes inserts missing, skips existing, keeps valid JSON", () => {
  const config = readFileSync("wwwroot/staticwebapp.config.json", "utf8");
  const once = addRoutes(config, routes);
  assert.equal(addRoutes(once, routes), once);
  const rewrites = JSON.parse(once).routes.filter((r) => r.rewrite.startsWith("/shells/"));
  assert.equal(rewrites.length, routes.length);
});

test("static content: real text, FAQ pairs, date and JSON-LD live in raw HTML outside <noscript>", () => {
  const faq = routes.find((r) => r.path === "/faq");
  const html = buildRouteShell(faq, indexHtml);
  const main = html.match(/<main class="seo-static"[\s\S]*?<\/main>/)[0];
  for (const item of faq.faq) assert.ok(main.includes(`<h2>${item.q.replace(/&/g, "&amp;")}</h2>`), item.q);
  assert.ok(main.includes('<time datetime="2026-12-21">December 21, 2026</time>'));
  assert.ok(!/<noscript>\s*<h1>/.test(html));
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const types = ld["@graph"].map((n) => n["@type"]);
  assert.ok(types.includes("FAQPage") && types.includes("WebPage"));
  assert.equal(ld["@graph"].find((n) => n["@type"] === "FAQPage").mainEntity.length, faq.faq.length);
});

test("applyStaticContent is idempotent", () => {
  const once = applyStaticContent(indexHtml, routes[0]);
  assert.equal(applyStaticContent(once, routes[0]), once);
});

test("markdown alternate: one link per shell, matching .md twin with the same text", () => {
  for (const route of routes) {
    const html = buildRouteShell(route, indexHtml);
    assert.equal(count(html, /<link rel="alternate" type="text\/markdown"/g), 1, route.path);
    assert.ok(html.includes(`href="/md/${route.file}.md"`), route.path);
  }
  const faq = routes.find((r) => r.path === "/faq");
  const md = renderMarkdown(faq);
  assert.ok(md.startsWith(`# ${faq.h1}`));
  for (const item of faq.faq) assert.ok(md.includes(`## ${item.q}\n\n${item.a}`), item.q);
});

test("withMarkdownLink is idempotent", () => {
  const once = withMarkdownLink(buildRouteShell(routes[0], indexHtml), "/md/home.md");
  assert.equal(withMarkdownLink(once, "/md/home.md"), once);
});

test("inline [label](https://url) becomes a link in HTML and stays markdown in .md", () => {
  const home = routes[0];
  const html = buildRouteShell(home, indexHtml);
  assert.ok(html.includes('<a href="https://dotnet.microsoft.com/">.NET</a>'));
  assert.ok(renderMarkdown(home).includes("[.NET](https://dotnet.microsoft.com/)"));
  assert.ok(!/\]\(https/.test(html.match(/<main class="seo-static"[\s\S]*?<\/main>/)[0]));
});

test("FAQ answers: links in HTML and markdown, plain text in FAQPage JSON-LD", () => {
  const faq = routes.find((r) => r.path === "/faq");
  const html = buildRouteShell(faq, indexHtml);
  assert.ok(html.includes('<a href="https://owasp.org/www-project-top-ten/">OWASP Top 10</a>'));
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const answers = ld["@graph"].find((n) => n["@type"] === "FAQPage").mainEntity.map((q) => q.acceptedAnswer.text).join(" ");
  assert.ok(answers.includes("OWASP Top 10") && !/\]\(https/.test(answers));
  assert.ok(renderMarkdown(faq).includes("[OWASP Top 10](https://owasp.org/www-project-top-ten/)"));
});

// The visible Blazor FAQ (LandingFaqContent.cs) must match the FAQPage JSON-LD source in routes.json.
test("visible Blazor FAQ matches routes.json for / and /services", () => {
  const cs = readFileSync("Features/Landing/Models/LandingFaqContent.cs", "utf8");
  const pairsOf = (property) => {
    const block = cs.match(new RegExp(`${property} \\{ get; \\} =\\s*\\[([\\s\\S]*?)\\n    \\];`));
    assert.ok(block, `${property} block not found`);
    const literal = '"((?:[^"\\\\]|\\\\.)*)"';
    const entry = new RegExp(`new\\(${literal},\\s*${literal}\\)`, "g");
    return [...block[1].matchAll(entry)].map((m) => ({ q: JSON.parse(`"${m[1]}"`), a: JSON.parse(`"${m[2]}"`) }));
  };
  for (const [path, property] of [["/", "Home"], ["/services", "Services"]]) {
    const expected = routes.find((r) => r.path === path).faq;
    assert.ok(expected?.length, `${path} has no faq in routes.json`);
    assert.deepEqual(pairsOf(property), expected.map(({ q, a }) => ({ q, a })), `${path} FAQ out of sync`);
  }
});
