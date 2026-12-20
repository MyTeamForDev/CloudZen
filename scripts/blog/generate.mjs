// Blog draft generator: draft -> humanize -> lint -> write post + index.json.
// Dependency-free (Node 20+). Config via env, never logs prompts, content or secrets.
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { lintPost, splitFrontmatter } from "./lint.mjs";
import { allowedFormats, lintSpec, themeFor } from "./cover/spec.mjs";
import { COVERS_DIR, coverCount, recentFormats } from "./cover/history.mjs";
import { coverPrompt, coverRepairPrompt } from "./cover/prompt.mjs";
import { lintLinkedIn, linkedinPrompt, linkedinRepairPrompt } from "./linkedin.mjs";

const API_URL = process.env.ANTHROPIC_API_URL || "https://api.anthropic.com/v1/messages"; // override only for local tests
const TIMEOUT_MS = 120_000;
const MAX_ATTEMPTS = 3;
const CONTENT_DIR = "wwwroot/blog-content";
const GUIDE_PATH = "content/blog/EDITORIAL_GUIDE.md";
const VOICE_DIR = "scripts/blog/voice";

const env = (name, fallback = "") => (process.env[name] || fallback).trim();
const model = env("BLOG_MODEL", "claude-haiku-5-5");
const humanizeModel = env("BLOG_HUMANIZE_MODEL", model); // voice pass only; may use a stronger model than draft/repair
const input = {
  topic: env("TOPIC"),
  angle: env("ANGLE"),
  pillar: env("PILLAR"),
  sourceUrl: env("SOURCE_URL"),
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const isRetryable = (status) => status === 429 || status === 529 || status >= 500;

/** API error type + message only (never the request, so no prompt or key can leak). */
async function describeApiError(response) {
  try {
    const { error } = await response.json();
    return `${error?.type ?? "unknown"}: ${String(error?.message ?? "").slice(0, 200)}`;
  } catch {
    return "unreadable error body";
  }
}

// Sonnet 5 rejects {"type":"disabled"} (API 400); it wants "between_tools" to stay non-thinking.
const thinkingOff = (modelId) => (/^claude-sonnet-5/.test(modelId) ? { type: "between_tools" } : { type: "disabled" });

async function callClaude(system, user, callModel = model) {
  const apiKey = env("ANTHROPIC_API_KEY");
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set.");

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model: callModel, max_tokens: 8000, thinking: thinkingOff(callModel), system, messages: [{ role: "user", content: user }] }),
      });
      if (response.ok) {
        const data = await response.json();
        console.log(`Call ok: stop_reason=${data.stop_reason}, output_tokens=${data.usage?.output_tokens}, blocks=${data.content.map((b) => b.type).join(",")}.`);
        if (data.stop_reason === "max_tokens") throw new Error("Output hit max_tokens: draft would be truncated.");
        return data.content.filter((block) => block.type === "text").map((block) => block.text).join("");
      }
      if (!isRetryable(response.status) || attempt === MAX_ATTEMPTS) {
        throw new Error(`Anthropic API status ${response.status}: ${await describeApiError(response)}`);
      }
      console.log(`Attempt ${attempt} failed with status ${response.status}; retrying.`);
    } catch (error) {
      const transient = error.name === "TimeoutError" || error.name === "TypeError";
      if (!transient || attempt === MAX_ATTEMPTS) throw error;
      console.log(`Attempt ${attempt} failed (${error.name}); retrying.`);
    }
    await sleep(2000 * 2 ** (attempt - 1));
  }
  throw new Error("Unreachable.");
}

function draftPrompt(guide) {
  const system = `You write blog posts as Dariem Macias Mora. Follow this editorial guide exactly.\n\n${guide}`;
  const user = [
    `Topic: ${input.topic}`,
    input.pillar && `Pillar: ${input.pillar}`,
    input.sourceUrl && `Source to learn from (original wording only, never copy): ${input.sourceUrl}`,
    input.angle
      ? `Owner's real experience (the ONLY first-person facts you may use):\n${input.angle}`
      : "No owner experience supplied. Do not invent any. Use [[ADD: ...]] slots where a real detail belongs.",
    "Every first-person claim about the owner's setup, files, tools, outcomes or timing must come from the supplied experience; if it says something was not measured or is unknown, state that plainly in the text instead of leaving an [[ADD:]] slot; do not add any (no local files, no tools or steps the owner did not state). General technical advice must be phrased as advice (\"check X\"), not as something the owner did. Never write \"I see most often\", \"in my experience\", \"my clients/projects\", \"I have built/seen/worked\" or any claim about past work, clients, habits or years unless the supplied experience says it; the lint rejects those sentences.",
    "Hard limits the lint will enforce: title at most 58 characters; excerpt between 145 and 155 characters; body 1200 to 1400 words (aim for about 1300; models run 10-15% short, and the lint rejects anything under 900; write full sections, not summaries); an 'In short' box written exactly as a blockquote whose first line is `> **In short**` followed by lines like `> - point` (the bold label sits inside the blockquote, on its own `>` line); a final section headed exactly '## FAQ'; at least 2 outbound https links to two DIFFERENT official docs or primary sources (for example a spec and a vendor doc); at least one internal link to /services or /contact; no emoji; at most 2 em dashes.",
    "Output only the markdown file: frontmatter first (slug, title, excerpt, lang, pillar, tags as [a, b]), then the body. The slug is short, lowercase-hyphen, keyword-first.",
  ].filter(Boolean).join("\n\n");
  return { system, user };
}

function loadVoiceSamples() {
  if (!existsSync(VOICE_DIR)) return [];
  return readdirSync(VOICE_DIR)
    .filter((file) => /^positive-.*\.md$/.test(file))
    .sort()
    .map((file) => readFileSync(`${VOICE_DIR}/${file}`, "utf8").trim());
}

/** Few-shot voice samples, humanize pass only (where voice is applied): one copy per run, not per call. */
function voiceSamples() {
  const samples = loadVoiceSamples().map((text, i) => `<sample n="${i + 1}">\n${text}\n</sample>`);
  if (samples.length === 0) return "";
  return `\n\nVoice samples written by the author. Imitate ONLY rhythm, openings, analogy style and closers. Never introduce a fact, name, number, product, client or year that appears only in the samples, and never reuse a sentence or a closing line from them, not even reworded. Facts already in the draft or the owner's experience stay untouched, even if a sample names the same tool.\n\n${samples.join("\n\n")}`;
}

const humanizePrompt = (guide, draft) => ({
  system: `You edit blog posts for voice. Apply section 2 of this guide. Keep every fact, link, heading, [[ADD:]] slot and the frontmatter keys unchanged. Never add invented experience: remove any first-person claim about the owner's setup, files, tools, outcomes or timing that is not in the draft's supplied facts. Always finish the whole post including the FAQ and CTA. Output only the full markdown file.\n\n${guide}${voiceSamples()}`,
  user: draft,
});

const EXCERPT_MAX = 160;

/** Models cannot count characters: trim an over-long excerpt at a sentence or word boundary. */
function fitExcerpt(markdown) {
  const match = /^excerpt: (.*)$/m.exec(markdown);
  if (!match || match[1].length <= EXCERPT_MAX) return markdown;
  const window = match[1].slice(0, EXCERPT_MAX);
  const sentenceEnd = Math.max(window.lastIndexOf(". "), window.lastIndexOf("? "), window.endsWith(".") ? window.length - 1 : -1);
  const trimmed = sentenceEnd >= 140
    ? window.slice(0, sentenceEnd + 1)
    : `${window.slice(0, window.lastIndexOf(" ", EXCERPT_MAX - 1)).replace(/[,;:\s]+$/, "")}\u2026`;
  return markdown.replace(/^excerpt: .*$/m, () => `excerpt: ${trimmed}`);
}

const repairPrompt = (guide, post, failures) => ({
  system: `You fix specific lint failures in a blog post. Change only what is needed to fix them. Keep every fact, link and heading. Keep every [[ADD:]] slot unless it is listed below; to fix a listed slot, delete the sentence, or say plainly that the detail was not measured; never invent a value. Never add invented experience or first-person claims. To fix an 'Unsupported experience claim', rewrite that sentence as plain advice or a general observation (\"teams often...\", \"check X\"), or say plainly that it was not measured; do not just reword the claim. Keep the frontmatter keys. Output only the full markdown file.\n\n${guide}`,
  user: `Lint failures to fix:\n${failures.map((f) => `- ${f}`).join("\n")}\n\nPost:\n${post}`,
});

// Duplicate slug needs a new topic. An [[ADD:]] slot needs the owner, unless the owner already supplied
// an angle: then the model must drop the slot or say plainly the detail was not measured.
const isModelFixable = (failure, hasAngle) =>
  !failure.startsWith("Duplicate slug") && (hasAngle || !failure.startsWith("Unfilled [[ADD:"));

const stripFences = (text) => text.replace(/^```(?:markdown|md)?\r?\n/, "").replace(/\r?\n```\s*$/, "").trim();

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+){1,9}$/;
const slugFromTitle = (title) =>
  title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").split(/[\s-]+/).filter(Boolean).slice(0, 8).join("-");

/** Deterministic frontmatter: model proposes, script owns dates/status/lang. */
function finalize(markdown, today, knownSlug = "") {
  const { meta, body } = splitFrontmatter(markdown);
  const proposed = (meta.slug ?? "").replace(/^["']|["']$/g, "");
  const slug = knownSlug || (SLUG_PATTERN.test(proposed) ? proposed : slugFromTitle(meta.title ?? ""));
  if (!SLUG_PATTERN.test(slug)) throw new Error("Could not build a valid slug from the model output.");
  const front = [
    "---",
    `title: ${meta.title ?? ""}`,
    `excerpt: ${meta.excerpt ?? ""}`,
    "lang: en",
    `pillar: ${input.pillar || meta.pillar || ""}`,
    `tags: ${meta.tags ?? "[]"}`,
    `publishedUtc: ${today}`,
    `updatedUtc: ${today}`,
    "status: published",
    "aiAssisted: true",
    "---",
    "",
  ].join("\n");
  return { slug, text: `${front}\n${body.trim()}\n` };
}

/**
 * LinkedIn copy text for the finished post (same Haiku model as the draft). Never blocks the post:
 * an API error or a lint miss is reported in the PR for the author to fix.
 * @returns {{text: string, failures: string[]} | {error: string}}
 */
async function generateLinkedIn(postMarkdown) {
  try {
    const samples = loadVoiceSamples();
    const postBody = splitFrontmatter(postMarkdown).body;
    const lintOptions = { postBody: `${postBody}\n${input.topic}\n${input.angle}`, voiceSamples: samples, hasAngle: Boolean(input.angle) };
    const request = linkedinPrompt(postMarkdown, samples);
    let text = stripFences(await callClaude(request.system, request.user));
    let failures = lintLinkedIn(text, lintOptions);
    if (failures.length > 0) {
      const repair = linkedinRepairPrompt(text, failures);
      const candidate = stripFences(await callClaude(repair.system, repair.user));
      const remaining = lintLinkedIn(candidate, lintOptions);
      if (remaining.length <= failures.length) {
        text = candidate;
        failures = remaining;
      }
    }
    return { text, failures };
  } catch (error) {
    return { error: error.message };
  }
}

/**
 * Cover spec JSON for the finished post. Never blocks the post: on any error or a spec that
 * fails lint after one repair, no spec is written and the PR report says so (default cover stays).
 * @returns {{spec: object} | {error: string}}
 */
const COVER_REPAIR_ATTEMPTS = 2;

async function generateCoverSpec(postMarkdown) {
  try {
    const postBody = splitFrontmatter(postMarkdown).body;
    const recent = recentFormats();
    const lintOptions = { postBody, recentFormats: recent };
    const parse = (raw) => JSON.parse(stripFences(raw));
    const request = coverPrompt(postMarkdown, allowedFormats(recent), themeFor(coverCount()));
    let spec = parse(await callClaude(request.system, request.user));
    let failures = lintSpec(spec, lintOptions);
    for (let attempt = 0; attempt < COVER_REPAIR_ATTEMPTS && failures.length > 0; attempt++) {
      const repair = coverRepairPrompt(JSON.stringify(spec), failures);
      spec = parse(await callClaude(repair.system, repair.user));
      failures = lintSpec(spec, lintOptions);
    }
    // The rejected spec goes in the error so the PR report shows what the model produced.
    return failures.length === 0
      ? { spec }
      : { error: `lint failed: ${failures.join("; ")}. Last spec: ${JSON.stringify(spec)}` };
  } catch (error) {
    return { error: error.message };
  }
}

function setOutput(name, value) {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}

async function main() {
  if (!input.topic) throw new Error("TOPIC is required.");
  const today = new Date().toISOString().slice(0, 10);
  const guide = readFileSync(GUIDE_PATH, "utf8");
  const indexPath = `${CONTENT_DIR}/index.json`;
  const index = JSON.parse(readFileSync(indexPath, "utf8"));
  const existingSlugs = index.map((file) => file.replace(/\.md$/, ""));

  const draftRequest = draftPrompt(guide);
  const draft = stripFences(await callClaude(draftRequest.system, draftRequest.user));
  const humanizeRequest = humanizePrompt(guide, draft);
  const humanized = stripFences(await callClaude(humanizeRequest.system, humanizeRequest.user, humanizeModel));

  const { slug, text } = finalize(humanized, today);
  if (existingSlugs.includes(slug)) throw new Error(`Slug already exists: ${slug}.`);

  let finalText = fitExcerpt(text);
  const lintOptions = { existingSlugs, slug, hasAngle: Boolean(input.angle), allowedText: `${input.topic}\n${input.angle}`, voiceSamples: loadVoiceSamples() };
  let failures = lintPost(finalText, lintOptions);
  const fixable = failures.filter((failure) => isModelFixable(failure, Boolean(input.angle)));
  if (fixable.length > 0) {
    const repairRequest = repairPrompt(guide, finalText, fixable);
    const repaired = stripFences(await callClaude(repairRequest.system, repairRequest.user));
    const candidate = fitExcerpt(finalize(repaired, today, slug).text);
    const remaining = lintPost(candidate, lintOptions);
    // Keep the repair only if it did not make things worse.
    if (remaining.length <= failures.length) {
      finalText = candidate;
      failures = remaining;
    }
    console.log(`Repair pass: ${fixable.length} fixable failures before, ${failures.length} total after.`);
  }

  const postPath = `${CONTENT_DIR}/${slug}.md`;
  if (existsSync(postPath)) throw new Error(`File already exists: ${postPath}.`);
  writeFileSync(postPath, finalText);
  writeFileSync(indexPath, `${JSON.stringify([...index, `${slug}.md`].sort(), null, 2)}\n`);

  const linkedin = await generateLinkedIn(finalText);
  if (linkedin.text) writeFileSync(`${CONTENT_DIR}/${slug}.linkedin.txt`, `${linkedin.text}\n`);
  const linkedinOk = Boolean(linkedin.text) && linkedin.failures.length === 0;
  const linkedinReport = linkedin.error
    ? `LinkedIn text NOT generated (${linkedin.error}). Write wwwroot/blog-content/${slug}.linkedin.txt by hand.`
    : linkedinOk ? "LinkedIn text: lint passed." : `LinkedIn text lint failures:\n${linkedin.failures.map((f) => `- ${f}`).join("\n")}`;

  const cover = await generateCoverSpec(finalText);
  if (cover.spec) {
    mkdirSync(COVERS_DIR, { recursive: true });
    writeFileSync(`${COVERS_DIR}/${slug}.json`, `${JSON.stringify(cover.spec, null, 2)}\n`);
  }
  const coverReport = cover.spec
    ? `Cover spec: ${cover.spec.format}, ${cover.spec.theme}.`
    : `Cover spec NOT generated (${cover.error}). Default cover is used; add content/blog/covers/${slug}.json by hand.`;

  const report = failures.length ? failures.map((f) => `- ${f}`).join("\n") : "Lint passed.";
  writeFileSync("blog-lint-report.md", `${report}\n\n${linkedinReport}\n\n${coverReport}\n`);
  setOutput("cover_spec", String(Boolean(cover.spec)));
  setOutput("slug", slug);
  setOutput("lint_ok", String(failures.length === 0));
  setOutput("linkedin_file", String(Boolean(linkedin.text)));
  setOutput("linkedin_ok", String(linkedinOk));
  console.log(`Draft written: ${postPath} (${failures.length} lint failures, model ${model}, humanize ${humanizeModel}).`);
}

main().catch((error) => {
  console.error(`Blog generation failed: ${error.message}`);
  process.exit(1);
});
