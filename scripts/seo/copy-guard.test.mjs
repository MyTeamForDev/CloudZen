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
