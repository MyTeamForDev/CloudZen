import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildRouteShell } from "./route-shells.mjs";

const read = (path) => readFileSync(path, "utf8");
const routes = JSON.parse(read("scripts/seo/routes.json"));
const indexHtml = read("wwwroot/index.html");
const SITE = "https://www.cloud-zen.net";

const PAGES = [
  { path: "/services/ai-business-automation", file: "svc-ai-automation" },
  { path: "/services/custom-software-development", file: "svc-custom-software" },
];
const [automation, software] = PAGES.map((p) => routes.find((r) => r.path === p.path));
const pageText = (route) =>
  [route.title, route.description, route.h1, ...route.body, ...(route.services ?? []).flatMap((s) => [s.name, s.text]),
    ...(route.sections ?? []).flatMap((s) => [s.h2, ...(s.p ?? []), ...(s.ul ?? [])]),
    ...(route.faq ?? []).flatMap((f) => [f.q, f.a])].join("\n");

test("two service routes exist with unique head data", () => {
  for (const [i, page] of PAGES.entries()) {
    const route = [automation, software][i];
    assert.ok(route, `missing route ${page.path}`);
    assert.equal(route.file, page.file);
    assert.ok(route.description.length >= 50 && route.description.length <= 160, `description ${route.description.length} chars`);
    assert.ok(route.faq.length >= 3 && route.faq.length <= 5, `faq ${route.faq.length}`);
    assert.equal(routes.filter((r) => r.title === route.title).length, 1, "title unique");
    assert.equal(routes.filter((r) => r.h1 === route.h1).length, 1, "h1 unique");
  }
});

test("audience lines", () => {
  assert.match(pageText(automation), /small business/i);
  assert.doesNotMatch(pageText(automation), /mid-size/i);
  assert.match(pageText(software), /small and mid-size businesses/i);
});

test("proof facts only from the catalog", () => {
  assert.match(pageText(automation), /12 hours to 10 seconds/);
  const soft = pageText(software);
  for (const name of ["GeoFixly", "RentLens", "PL Connect"]) assert.ok(soft.includes(name), name);
  const barber = soft.split(/(?<=\.)\s/).find((s) => s.includes("BarberFlow"));
  assert.match(barber ?? "", /in build/);
  for (const route of [automation, software]) {
    assert.doesNotMatch(pageText(route), /\$\d|CRM|quote range|WhatsApp|cloud migration|guarantee|\brank|no retainers/i);
  }
});

test("sitemap and llms list both URLs", () => {
  const sitemap = read("wwwroot/sitemap.xml");
  for (const { path } of PAGES) {
    assert.match(sitemap, new RegExp(`<loc>${SITE}${path}</loc><lastmod>\\d{4}-\\d{2}-\\d{2}</lastmod>`), path);
    for (const file of ["wwwroot/llms.txt", "wwwroot/llms-full.txt"]) assert.ok(read(file).includes(`${SITE}${path}`), `${file} ${path}`);
  }
});

test("SWA routes sit above the blog wildcard", () => {
  const swaRoutes = JSON.parse(read("wwwroot/staticwebapp.config.json")).routes.map((r) => r.route);
  const wildcard = swaRoutes.indexOf("/blog/*");
  assert.ok(wildcard >= 0);
  for (const { path } of PAGES) {
    const at = swaRoutes.indexOf(path);
    assert.ok(at >= 0 && at < wildcard, path);
  }
});

test("Service JSON-LD node and one FAQPage per page", () => {
  for (const route of [automation, software]) {
    const html = buildRouteShell(route, indexHtml);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    const services = graph.filter((n) => n["@type"] === "Service");
    assert.ok(services.some((n) => n.provider?.["@id"] === `${SITE}/#org`), "Service provider");
    assert.equal(graph.filter((n) => n["@type"] === "FAQPage").length, 1);
  }
});
