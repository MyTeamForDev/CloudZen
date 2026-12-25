import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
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

// ── Blazor data (T2) ──
const LOC_DIR = "Common/Localization";
const locFiles = readdirSync(LOC_DIR).filter((f) => /^Strings\..+\.cs$/.test(f));
const tuples = locFiles.flatMap((f) => {
  const src = read(`${LOC_DIR}/${f}`);
  const lit = '"((?:[^"\\\\]|\\\\.)*)"';
  return [...src.matchAll(new RegExp(`\\(${lit},\\s*${lit},\\s*${lit}\\)`, "g"))].map((m) => ({
    file: f, key: JSON.parse(`"${m[1]}"`), en: JSON.parse(`"${m[2]}"`), es: JSON.parse(`"${m[3]}"`),
  }));
});
const faqOf = (property) => {
  const cs = read("Features/Landing/Models/ServiceDetailContent.cs");
  const block = cs.match(new RegExp(`${property} \\{ get; \\} =\\s*\\[([\\s\\S]*?)\\n    \\];`));
  assert.ok(block, `${property} block not found`);
  const lit = '"((?:[^"\\\\]|\\\\.)*)"';
  return [...block[1].matchAll(new RegExp(`new\\(${lit},\\s*${lit}\\)`, "g"))].map((m) => ({ q: JSON.parse(`"${m[1]}"`), a: JSON.parse(`"${m[2]}"`) }));
};

test("Blazor intro and FAQ match routes.json", () => {
  const en = (key) => tuples.find((t) => t.key === key)?.en;
  assert.equal(en("svc.d.s7.intro"), automation.body[0]);
  assert.equal(en("svc.d.s9.intro"), software.body[0]);
  assert.deepEqual(faqOf("AutomationFaq"), automation.faq.map(({ q, a }) => ({ q, a })));
  assert.deepEqual(faqOf("SoftwareFaq"), software.faq.map(({ q, a }) => ({ q, a })));
});

test("every ServiceDetailService key exists with En and Es", () => {
  const src = read("Features/Landing/Services/ServiceDetailService.cs");
  const keys = [...new Set([...src.matchAll(/"(svc\.d\.[a-z0-9.]+)"/g)].map((m) => m[1]))];
  assert.ok(keys.length >= 20, `only ${keys.length} keys found`);
  for (const key of keys) {
    const t = tuples.find((x) => x.key === key);
    assert.ok(t, `missing key ${key}`);
    assert.ok(t.en.trim() && t.es.trim() && (t.en !== t.es || /\.p\d\.title$/.test(key)), `empty or untranslated ${key}`);
  }
  for (const { q, a } of [...faqOf("AutomationFaq"), ...faqOf("SoftwareFaq")]) {
    for (const literal of [q, a]) {
      const t = tuples.find((x) => x.key === literal);
      assert.ok(t && t.es.trim() && t.es !== literal, `FAQ literal lacks Es: ${literal.slice(0, 50)}`);
    }
  }
});

test("no duplicate localization keys", () => {
  const seen = new Set();
  for (const t of tuples) {
    assert.ok(!seen.has(t.key), `duplicate key ${t.key} (${t.file})`);
    seen.add(t.key);
  }
});

test("S7 and S9 cards link to their pages", () => {
  const offers = read("Features/Landing/Services/ServiceOfferingsService.cs");
  for (const { path } of PAGES) assert.ok(offers.includes(`"${path}"`), `no card href for ${path}`);
  const more = tuples.find((t) => t.key === "svc.card.more");
  assert.ok(more && more.en === "Learn more" && more.es === "Ver más");
  assert.match(read("Features/Landing/Models/ServiceInfo.cs"), /string\? Href = null/);
});
