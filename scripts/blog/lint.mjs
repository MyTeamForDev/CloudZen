import { pathToFileURL } from "node:url";

// Deterministic lint gate for blog drafts (EDITORIAL_GUIDE.md section 6).
// Pure functions, no I/O: importable by generate.mjs and runnable via `node lint.mjs <file.md>`.

export const BANNED_PHRASES = [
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

// Experience-claim gate. The post is written as the owner, so a first-person claim about past work that the
// owner never supplied is fabricated experience. Regex cannot verify truth, so two tiers:
//  - no angle supplied: ANY claim of past work, clients, habits or tenure fails;
//  - angle supplied: only aggregate / unverifiable claims fail (the owner's own angle rarely backs
//    "most of my clients" or "across my projects"; the model must phrase those as advice).
const PAST_WORK_VERBS =
  "worked|built|shipped|migrated|deployed|delivered|audited|helped|watched|learned|found|fixed|replaced|ran|led|saw|seen|spent|rewrote|reviewed|inherited|launched|debugged|measured|tested|checked|kept|wrote|set|chose|picked|configured|tuned|tried|added|wired";
const EXPERIENCE_CLAIMS = [
  new RegExp(`\\b(?:I|we)(?:'ve| have)\\s+(?:been|${PAST_WORK_VERBS})\\b`, "i"),
  new RegExp(`\\b(?:I|we)\\s+(?:${PAST_WORK_VERBS})\\b`, "i"),
  /\b(?:I|we)\s+(?:usually|always|typically|normally|often|still|tend to|prefer to)\b/i,
  /\b(?:the|my|our)\s+(?:approach|method|process|setup|stack|checklist)\s+(?:I|we)\s+(?:use|follow|run|take)\b/i,
  /\bin my (?:experience|projects?|work|career|years|practice)\b/i,
  /\b(?:my|our)\s+(?:clients?|customers?|projects?|engagements?|team|past|previous|last|own)\b/i,
  /\b(?:\d+|several|many|few|decades? of)\s+years?\b[^.]{0,40}\b(?:experience|working|building|doing)\b/i,
];
const AGGREGATE_CLAIMS = [
  /\bacross (?:my|our)\b/i,
  /\b(?:most|many|every|all|some) (?:of )?(?:my|our) (?:clients?|customers?|projects?|engagements?)\b/i,
  /\b(?:I|we)(?:'ve| have)?\s+(?:see|saw|seen)\b[^.]{0,60}\b(?:most often|often|again and again|every time|repeatedly|usually|many times)\b/i,
  /\b(?:most often|again and again|every time)\s+(?:I|we)\s+(?:see|saw|look|review|audit)\b/i,
  /\bin (?:most|many|every|all) (?:of )?(?:the )?(?:projects|engagements|jobs|cases) (?:I|we)\b/i,
  /\bin my (?:experience|years|career)\b/i,
];
// Questions (FAQ headings) are not claims. A sentence that admits a gap ("I have not measured", "I don't have a number") is honest, not a claim.
const ADMITS_GAP = /\b(?:I|we)\s+(?:have not|haven't|have no|don't have|do not have|can't|cannot|didn't|did not|never)\b/i;

function proseSentences(body) {
  return body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/[\u2018\u2019]/g, "'")
    .split(/\n+|(?<=[.!?])\s+/)
    .map((sentence) => sentence.replace(/^[#>\-*\s]+/, "").trim())
    .filter(Boolean);
}

const CLAUSE_BREAK = /[,;:]|\s[\u2014\u2013-]\s|\sbut\s/i;

/** The gap exemption covers only the clause that admits the gap, so "In 10 years at X, I never worried" still fails on its tenure clause. */
const hasClaim = (sentence, patterns) => {
  const segments = ADMITS_GAP.test(sentence) ? sentence.split(CLAUSE_BREAK) : [sentence];
  return segments.some((segment) => !ADMITS_GAP.test(segment) && patterns.some((pattern) => pattern.test(segment)));
};

/** @returns {string[]} one failure per offending sentence (max 5) */
export function experienceClaimFailures(body, { hasAngle = false } = {}) {
  const patterns = hasAngle ? AGGREGATE_CLAIMS : [...EXPERIENCE_CLAIMS, ...AGGREGATE_CLAIMS];
  const hits = proseSentences(body).filter((sentence) => !sentence.includes("?") && hasClaim(sentence, patterns));
  const shown = hits.slice(0, 5).map((sentence) => {
    const text = sentence.length > 110 ? `${sentence.slice(0, 107)}...` : sentence;
    return `Unsupported experience claim: "${text}" (rewrite as advice or say it was not measured).`;
  });
  if (hits.length > 5) shown.push(`...and ${hits.length - 5} more unsupported experience claims.`);
  return shown;
}

// Names that exist only in scripts/blog/voice samples. Style samples must never leak facts: a post
// may use one only if the topic or the owner's angle supplied it.
const SAMPLE_ONLY_TERMS = ["geofixly", "miami-dade", "mdcps"];

/** @returns {string[]} one failure per sample-only term the post uses without the topic or angle backing it */
export function sampleLeakFailures(markdown, allowedText = "") {
  const lower = markdown.toLowerCase();
  const allowed = allowedText.toLowerCase();
  return SAMPLE_ONLY_TERMS.filter((term) => lower.includes(term) && !allowed.includes(term)).map(
    (term) => `Sample-only fact "${term}" is not in the topic or owner angle (remove it).`,
  );
}

const SHINGLE_WORDS = 8;

const normalizedWords = (text) =>
  text.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/'/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Every run of SHINGLE_WORDS consecutive words inside one sentence, as strings. */
function shingles(text) {
  const result = new Set();
  for (const sentence of proseSentences(text)) {
    const words = normalizedWords(sentence);
    for (let i = 0; i + SHINGLE_WORDS <= words.length; i++) result.add(words.slice(i, i + SHINGLE_WORDS).join(" "));
  }
  return result;
}

/**
 * Voice samples are style references: a post must not reuse their sentences or closers, even reworded.
 * Wording that the topic or owner angle itself supplies is allowed (the samples were written from it).
 * @returns {string[]} one failure per post sentence that shares an 8-word run with a sample (max 3)
 */
export function sampleCopyFailures(markdown, voiceSamples = [], allowedText = "") {
  if (voiceSamples.length === 0) return [];
  const sampleRuns = new Set(voiceSamples.flatMap((sample) => [...shingles(sample)]));
  const allowedRuns = shingles(allowedText);
  const { body } = splitFrontmatter(markdown);
  const copied = proseSentences(body).filter((sentence) => {
    const words = normalizedWords(sentence);
    for (let i = 0; i + SHINGLE_WORDS <= words.length; i++) {
      const run = words.slice(i, i + SHINGLE_WORDS).join(" ");
      if (sampleRuns.has(run) && !allowedRuns.has(run)) return true;
    }
    return false;
  });
  return copied.slice(0, 3).map((sentence) => {
    const text = sentence.length > 110 ? `${sentence.slice(0, 107)}...` : sentence;
    return `Copied from a voice sample: "${text}" (write it in new words).`;
  });
}

/** @returns {string[]} failure messages; empty array = pass */
export function lintPost(markdown, { existingSlugs = [], slug = "", hasAngle = false, allowedText = "", voiceSamples = [] } = {}) {
  const { meta, body } = splitFrontmatter(markdown);
  const failures = [];
  const lower = markdown.toLowerCase();

  if (markdown.includes("[[ADD:")) failures.push("Unfilled [[ADD: ...]] slot: owner experience missing.");
  failures.push(...experienceClaimFailures(body, { hasAngle }));
  failures.push(...sampleLeakFailures(markdown, allowedText));
  failures.push(...sampleCopyFailures(markdown, voiceSamples, allowedText));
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
  const hasAngle = process.argv.includes("--angle");
  const failures = lintPost(readFileSync(process.argv[2], "utf8"), { hasAngle });
  console.log(failures.length ? failures.join("\n") : "Lint passed");
  process.exit(failures.length ? 1 : 0);
}
