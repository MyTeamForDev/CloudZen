import { pathToFileURL } from "node:url";

// Deterministic lint gate for blog drafts (EDITORIAL_GUIDE.md section 6).
// Pure functions, no I/O: importable by generate.mjs and runnable via `node lint.mjs <file.md>`.

const BANNED_PHRASES = [
  "in today's fast-paced", "in the ever-evolving", "let's dive in", "let's delve",
  "it's worth noting", "in conclusion", "game-changer", "unlock", "leverage",
  "seamless", "robust", "cutting-edge", "navigate the landscape", "tapestry", "testament to",
  "let me know in the comments", "what do you think?",
];

export function splitFrontmatter(markdown) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(markdown);
  if (!match) return { meta: {}, body: markdown };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z]+):\s*(.*)$/.exec(line);
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  return { meta, body: match[2] };
}

const wordsOf = (text) => text.split(/\s+/).filter(Boolean);

function sentenceLengthStdev(body) {
  const prose = body.replace(/```[\s\S]*?```/g, " ").replace(/^[#>|\-*].*$/gm, " ");
  const lengths = prose
    .split(/(?<=[.!?])\s+/)
    .map((s) => wordsOf(s).length)
    .filter((n) => n >= 2);
  if (lengths.length < 5) return 0;
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  return Math.sqrt(lengths.reduce((a, b) => a + (b - mean) ** 2, 0) / lengths.length);
}

/** @returns {string[]} failure messages; empty array = pass */
export function lintPost(markdown, { existingSlugs = [], slug = "" } = {}) {
  const { meta, body } = splitFrontmatter(markdown);
  const failures = [];
  const lower = markdown.toLowerCase();

  if (markdown.includes("[[ADD:")) failures.push("Unfilled [[ADD: ...]] slot: owner experience missing.");
  for (const phrase of BANNED_PHRASES) {
    if (lower.includes(phrase)) failures.push(`Banned phrase: "${phrase}".`);
  }

  const emDashes = (body.match(/\u2014/g) ?? []).length;
  if (emDashes > 2) failures.push(`${emDashes} em dashes (max 2).`);
  if (/\p{Extended_Pictographic}/u.test(body)) failures.push("Emoji in body.");

  const title = meta.title ?? "";
  if (!title) failures.push("Missing title.");
  else if (title.length > 60) failures.push(`Title ${title.length} chars (max 60).`);

  const excerptLength = (meta.excerpt ?? "").length;
  if (excerptLength < 140 || excerptLength > 160) failures.push(`Excerpt ${excerptLength} chars (need 140-160).`);

  for (const key of ["lang", "pillar", "tags", "publishedUtc", "status"]) {
    if (!meta[key]) failures.push(`Frontmatter missing: ${key}.`);
  }

  if (!/^>\s*\*\*In short\*\*/m.test(body)) failures.push('Missing "In short" box.');
  if (!/^##\s+FAQ\b/m.test(body)) failures.push("Missing FAQ section.");

  const wordCount = wordsOf(body).length;
  if (wordCount < 900 || wordCount > 1800) failures.push(`${wordCount} words (need 900-1800).`);

  const links = [...body.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
  if (links.filter((l) => /^https?:\/\//.test(l)).length < 2) failures.push("Fewer than 2 outbound links.");
  if (!links.some((l) => /^\/(services|contact)\b/.test(l))) failures.push("No internal link to /services or /contact.");

  const stdev = sentenceLengthStdev(body);
  if (stdev < 6) failures.push(`Sentence length stdev ${stdev.toFixed(1)} (min 6): rhythm too uniform.`);

  if (slug && existingSlugs.includes(slug)) failures.push(`Duplicate slug: ${slug}.`);

  return failures;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { readFileSync } = await import("node:fs");
  const failures = lintPost(readFileSync(process.argv[2], "utf8"));
  console.log(failures.length ? failures.join("\n") : "Lint passed");
  process.exit(failures.length ? 1 : 0);
}
