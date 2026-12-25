import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const SKIP = new Set(["node_modules", "bin", "obj", ".git", "blog"]);

function walk(dir, exts, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, exts, out);
    else if (exts.some((e) => name.endsWith(e))) out.push(path);
  }
  return out;
}

const files = [
  "scripts/seo/routes.json",
  "wwwroot/llms.txt",
  "wwwroot/llms-full.txt",
  ...walk("wwwroot/shells", [".html"]),
  ...walk("wwwroot/md", [".md"]),
  ...walk("Features", [".razor", ".cs"]),
  ...walk("Common", [".cs"]),
];

function offenders(regex) {
  const hits = [];
  for (const file of files) {
    readFileSync(file, "utf8").split(/\r?\n/).forEach((line, i) => {
      if (regex.test(line)) hits.push(`${file}:${i + 1}`);
    });
  }
  return hits;
}

test("no cloud migration copy", () => {
  const hits = offenders(/cloud migration|migrate to the cloud|migraci[oó]n a la nube|migrar a la nube|migramos a la nube/i);
  assert.deepEqual(hits, [], `forbidden phrase at:\n${hits.join("\n")}`);
});

test("no absolute retainer claim", () => {
  const hits = offenders(/no retainers|sin retainers|sin iguala/i);
  assert.deepEqual(hits, [], `forbidden phrase at:\n${hits.join("\n")}`);
});

const SERVICE_TITLES = [
  "A Website That Turns Visitors Into Customers",
  "An Assistant That Answers Quote Requests",
  "AI Automation for Repetitive Business Processes",
  "Lead Follow-Up That Does Not Go Cold",
  "Get Found by AI Assistants Like ChatGPT and Gemini",
  "Dashboards and Reports You Can Trust",
  "Custom Software for Small and Mid-Size Businesses",
];

test("services page lists exactly the 7 catalog services", () => {
  const routes = JSON.parse(readFileSync("scripts/seo/routes.json", "utf8"));
  const page = (routes.routes ?? routes).find((r) => r.path === "/services");
  const names = page.services.map((s) => s.name);
  assert.deepEqual(names, SERVICE_TITLES);
  const text = JSON.stringify(page.services);
  assert.doesNotMatch(text, /CRM|quote range|\$\d/i);
});

function servicesPage() {
  const routes = JSON.parse(readFileSync("scripts/seo/routes.json", "utf8"));
  return (routes.routes ?? routes).find((r) => r.path === "/services");
}

test("how we work carries the delivery method, no absolutes, same text in Blazor", () => {
  const steps = servicesPage().sections.find((s) => s.h2 === "How we work").ul;
  const text = steps.join(" ");
  assert.match(text, /tested/i);
  assert.match(text, /weekly|every week/i);
  assert.match(text, /specialist/i);
  assert.doesNotMatch(text, /\b(always|guaranteed|zero|never|rigorous)\b/i);
  const cs = readFileSync("Common/Localization/Strings.Services.cs", "utf8");
  steps.forEach((step, i) => {
    const body = step.slice(step.indexOf(": ") + 2);
    assert.ok(cs.includes(`("svc.services.step${i + 1}.text", "${body}"`), `step ${i + 1} differs from Blazor`);
  });
});

test("services title, meta, h1 and llms service lists drop system modernization", () => {
  const page = servicesPage();
  for (const field of [page.title, page.description, page.h1]) assert.doesNotMatch(field, /modernization/i);
  for (const file of ["wwwroot/llms.txt", "wwwroot/llms-full.txt"]) {
    const line = readFileSync(file, "utf8").split(/\r?\n/).find((l) => /^(- \[Services\]|CloudZen empowers)/.test(l));
    assert.ok(line, `${file}: service line missing`);
    assert.doesNotMatch(line, /modernization/i);
  }
  const razor = readFileSync("Features/Landing/Components/Services.razor", "utf8");
  assert.ok(razor.includes(`content="${page.description}"`), "Services.razor meta differs from routes.json");
});
