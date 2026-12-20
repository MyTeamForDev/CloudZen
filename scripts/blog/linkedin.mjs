// LinkedIn copy text for a finished post: prompt + deterministic lint (spec: blog-linkedin-copy-text.md).
// Pure functions, no I/O: importable by generate.mjs and unit-tested.
import { BANNED_PHRASES, experienceClaimFailures, sampleCopyFailures, sampleLeakFailures, splitFrontmatter } from "./lint.mjs";

const MIN_CHARS = 900;
const MAX_CHARS = 1600;
const MAX_HOOK_CHARS = 210; // what LinkedIn shows before "see more" on desktop
const MAX_HASHTAGS = 3;

// Generic engagement bait and corporate openers: they read as AI boilerplate.
const BANNED_LINKEDIN = [
  "excited to share", "thrilled to", "happy to announce", "i'm humbled", "agree?", "thoughts?",
  "drop a comment", "like and share", "follow for more", "hot take", "here's the thing",
];

const EMOJI = /\p{Extended_Pictographic}/u;
const URL_PATTERN = /https?:\/\/|www\./i;
const HASHTAG = /(^|\s)#[\p{L}\p{N}_]+/gu;

const paragraphsOf = (text) => text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
const isHashtagLine = (paragraph) => paragraph.split(/\s+/).every((word) => word.startsWith("#"));

/**
 * @param {string} text LinkedIn post text (plain, blank line between paragraphs)
 * @param {{postBody?: string, voiceSamples?: string[], hasAngle?: boolean}} options postBody backs the facts; voiceSamples guard copying;
 *   hasAngle = the owner supplied real experience (without it, any first-person claim of past work fails)
 * @returns {string[]} failure messages; empty array = pass
 */
export function lintLinkedIn(text, { postBody = "", voiceSamples = [], hasAngle = false } = {}) {
  const failures = [];
  const trimmed = text.replace(/\r\n/g, "\n").trim(); // files may be CRLF on Windows checkouts
  const paragraphs = paragraphsOf(trimmed);
  const lower = trimmed.toLowerCase();

  if (trimmed.length < MIN_CHARS || trimmed.length > MAX_CHARS) {
    failures.push(`LinkedIn text is ${trimmed.length} characters; keep it between ${MIN_CHARS} and ${MAX_CHARS}.`);
  }
  if (paragraphs.length < 5) failures.push("LinkedIn text needs at least 5 short paragraphs separated by blank lines.");

  const hook = paragraphs[0] ?? "";
  if (hook.split("\n")[0].length > MAX_HOOK_CHARS) {
    failures.push(`The hook (first line) is longer than ${MAX_HOOK_CHARS} characters; it is cut at "see more".`);
  }
  if (URL_PATTERN.test(trimmed)) failures.push("LinkedIn text must not contain a URL (the share link card attaches it).");
  if (EMOJI.test(trimmed)) failures.push("LinkedIn text must not contain emoji.");
  if (trimmed.includes("\u2014")) failures.push("LinkedIn text must not contain em dashes.");

  const hashtags = trimmed.match(HASHTAG) ?? [];
  if (hashtags.length < 1 || hashtags.length > MAX_HASHTAGS) {
    failures.push(`Use 1 to ${MAX_HASHTAGS} hashtags (found ${hashtags.length}).`);
  }
  const last = paragraphs.at(-1) ?? "";
  if (hashtags.length > 0 && !isHashtagLine(last)) failures.push("Hashtags go on the last line only.");

  const closing = [...paragraphs].reverse().find((p) => !isHashtagLine(p)) ?? "";
  if (!closing.endsWith("?") || (closing.match(/\?/g) ?? []).length !== 1) {
    failures.push("The text must end (before the hashtags) with exactly one specific question.");
  }

  for (const phrase of [...BANNED_PHRASES, ...BANNED_LINKEDIN]) {
    if (lower.includes(phrase)) failures.push(`Banned phrase "${phrase}".`);
  }

  // Without an owner angle the post's code and examples are not the author's work: no "I wrote/set/built".
  failures.push(...experienceClaimFailures(trimmed, { hasAngle }));
  failures.push(...sampleLeakFailures(trimmed, postBody));
  failures.push(...sampleCopyFailures(trimmed, voiceSamples, postBody));
  return failures;
}

/** Few-shot voice samples: rhythm only, never facts or sentences. */
function voiceBlock(samples) {
  if (samples.length === 0) return "";
  const rendered = samples.map((text, i) => `<sample n="${i + 1}">\n${text}\n</sample>`).join("\n\n");
  return `\n\nVoice samples written by the author. Imitate ONLY rhythm, openings and short-line style. Never introduce a fact, name, number, product or client that appears only in the samples, and never reuse a sentence or closing line from them, not even reworded.\n\n${rendered}`;
}

export function linkedinPrompt(markdown, voiceSamples = []) {
  const { meta, body } = splitFrontmatter(markdown);
  const system = [
    "You write one LinkedIn post that promotes a blog article, as its author (first person, plain, direct).",
    "Use ONLY facts that appear in the article. Never invent experience, numbers, clients, tools or timing. Code samples and examples in the article are not proof the author did something: write \"the sample sets X\", never \"I wrote / I set / I chose\" unless the article itself says the author did it. If the article admits something was not measured or never done, keep that honesty in one short line.",
    `Format rules (a lint enforces them): ${MIN_CHARS}-${MAX_CHARS} characters; hook in the first line, at most ${MAX_HOOK_CHARS} characters, a concrete result, problem or surprising fact (not a greeting, not "excited to share"); one or two lines per paragraph with a blank line between paragraphs; one concrete detail or number from the article; a short list with "- " lines is fine; the last paragraph before the hashtags is exactly ONE specific question (one question mark in the whole paragraph) a reader can answer from their own experience (not "thoughts?"); then one final line with 1 to ${MAX_HASHTAGS} hashtags; no URL, no emoji, no em dashes, no headings, no bold or markdown.`,
    "Output only the post text.",
  ].join("\n") + voiceBlock(voiceSamples);
  const user = `Title: ${meta.title ?? ""}\nExcerpt: ${meta.excerpt ?? ""}\n\nArticle:\n${body.trim()}`;
  return { system, user };
}

export function linkedinRepairPrompt(text, failures) {
  return {
    system: "You fix specific lint failures in a LinkedIn post. Change only what is needed. Keep every fact; never add invented experience, numbers or claims. Keep blank lines between paragraphs, no URL, no emoji, no em dashes, hashtags on the last line. Output only the full post text.",
    user: `Lint failures to fix:\n${failures.map((f) => `- ${f}`).join("\n")}\n\nPost:\n${text}`,
  };
}
