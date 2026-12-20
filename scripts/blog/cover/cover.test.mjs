import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { FORMATS, allowedFormats, themeFor, lintSpec } from "./spec.mjs";
import { esc, coverPage, carouselPage } from "./templates.mjs";
import { withCover } from "./render.mjs";

const slides = [
  { heading: "One", body: "First point." },
  { heading: "Two", body: "Second point." },
  { heading: "Three", body: "Third point." },
];
const base = { theme: "dark", eyebrow: "Topic", hook: "A short hook here", slides };
const specs = {
  stat: { ...base, format: "stat", stat: { value: "40%", label: "Fewer manual steps" } },
  "before-after": {
    ...base,
    format: "before-after",
    before: { label: "Old", items: ["Slow", "Manual"] },
    after: { label: "New", items: ["Fast", "Automatic"] },
  },
  quote: { ...base, format: "quote", quote: "Small steps beat one big rewrite." },
  diagram: {
    ...base,
    format: "diagram",
    nodes: [
      { label: "Browser", kind: "normal" },
      { label: "API", kind: "key" },
      { label: "Database", kind: "normal" },
    ],
  },
  checklist: { ...base, format: "checklist", items: ["Repeats often", "Same steps", "Hurts when missed"] },
  code: { ...base, format: "code", code: { filename: "Program.cs", lines: ["var app = builder.Build();", "app.Run();", "// done"] } },
};

test("lintSpec accepts a valid spec for every format (with stat number in body)", () => {
  for (const format of FORMATS) {
    const failures = lintSpec(specs[format], { postBody: "We cut 40% of steps." });
    assert.deepEqual(failures, [], `${format}: ${failures.join("; ")}`);
  }
});

test("lintSpec rejects numbers not present in the post", () => {
  const failures = lintSpec(specs.stat, { postBody: "No metrics here." });
  assert.ok(failures.some((f) => f.includes('"40"')));
});

test("lintSpec rejects unknown format, bad theme, long hook, few slides", () => {
  assert.equal(lintSpec({ ...specs.quote, format: "nope" }).length, 1);
  assert.ok(lintSpec({ ...specs.quote, theme: "pink" }).some((f) => f.includes("theme")));
  assert.ok(lintSpec({ ...specs.quote, hook: "one two three four five six seven eight nine" }).some((f) => f.includes("hook")));
  assert.ok(lintSpec({ ...specs.quote, slides: slides.slice(0, 2) }).some((f) => f.includes("slides")));
});

test("lintSpec rejects diagram without exactly one key node", () => {
  const nodes = specs.diagram.nodes.map((n) => ({ ...n, kind: "normal" }));
  assert.ok(lintSpec({ ...specs.diagram, nodes }).length > 0);
});

test("lintSpec rejects a format repeated within the last 2 posts", () => {
  assert.ok(lintSpec(specs.quote, { recentFormats: ["code", "quote"] }).some((f) => f.includes("repeats")));
  assert.deepEqual(lintSpec(specs.quote, { recentFormats: ["quote", "code", "stat"] }), []);
});

test("allowedFormats excludes the last two", () => {
  const allowed = allowedFormats(["stat", "quote", "code"]);
  assert.ok(!allowed.includes("quote") && !allowed.includes("code"));
  assert.equal(allowed.length, FORMATS.length - 2);
});

test("themeFor: every 5th post is light", () => {
  const themes = [0, 1, 2, 3, 4, 5, 9].map(themeFor);
  assert.deepEqual(themes, ["dark", "dark", "dark", "dark", "light", "dark", "light"]);
});

test("esc neutralises HTML", () => {
  assert.equal(esc(`<b a="1">&'`), "&lt;b a=&quot;1&quot;&gt;&amp;&#39;");
});

test("templates escape spec text and render every format at both sizes", () => {
  const assets = { avatar: "data:,", logo: "data:,", url: "https://cloud-zen.net" };
  for (const format of FORMATS) {
    for (const size of ["og", "feed"]) assert.match(coverPage(specs[format], size, assets), /<html/i);
  }
  const html = coverPage({ ...specs.quote, hook: "<script>x</script>" }, "og", assets);
  assert.ok(!html.includes("<script>x"));
  assert.match(carouselPage(specs.quote, assets, "https://cloud-zen.net/blog/x"), /cloud-zen\.net/);
});

test("carousel CTA keeps the domain on one unbreakable line", () => {
  const assets = { avatar: "data:,", logo: "data:,", url: "cloud-zen.net" };
  const html = carouselPage(specs.quote, assets, "cloud-zen.net/blog/some-post");
  assert.match(html, /<span class="host">cloud-zen\.net<\/span><span class="path">\/blog\/some-post<\/span>/);
  assert.match(html, /\.host\{display:block;white-space:nowrap\}/);
});

test("withCover inserts after lang, is idempotent and keeps CRLF", () => {
  const md = "---\r\ntitle: T\r\nlang: en\r\ntags: [a]\r\n---\r\nBody";
  const out = withCover(md, "/images/blog/x.png");
  assert.match(out, /lang: en\r\ncover: \/images\/blog\/x\.png\r\ntags/);
  assert.equal(withCover(out, "/images/blog/y.png"), out);
});

test("committed cover specs all pass lint", () => {
  for (const file of readdirSync("content/blog/covers").filter((f) => f.endsWith(".json"))) {
    const spec = JSON.parse(readFileSync(`content/blog/covers/${file}`, "utf8"));
    assert.deepEqual(lintSpec(spec), [], file);
  }
});
