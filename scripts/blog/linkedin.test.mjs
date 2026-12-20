import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { lintLinkedIn, linkedinPrompt } from "./linkedin.mjs";

const CONTENT_DIR = "wwwroot/blog-content";
const VOICE_DIR = "scripts/blog/voice";
const voiceSamples = readdirSync(VOICE_DIR).filter((f) => /^positive-.*\.md$/.test(f)).map((f) => readFileSync(`${VOICE_DIR}/${f}`, "utf8"));

const good = [
  "I moved a WebForms app to Entra ID with zero page edits.",
  "No rewrite. A thin facade.",
  "The pages kept their contract while the internals changed behind it. That is the whole trick, and it took phases.",
  "Then the token got too big for the session cookie and sign-in looped.",
  "Nothing about the pages changed, and that was the point of the design from the start, because the business could keep working while the internals moved one piece at a time.",
  "The fix was three small changes: strip the groups claims, stop saving raw tokens, read membership from Graph once per login.",
  "A rewrite only makes sense when nobody can explain what the system does. Short of that, move it in pieces. I would measure token size first next time, before writing any code, because that check is cheap and the failure is expensive when it shows up late.",
  "What is the surprise that hit your last migration late?",
  "#dotnet #EntraID",
].join("\n\n");

test("committed hand-written texts pass the lint", () => {
  const files = readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".linkedin.txt"));
  assert.ok(files.length >= 3);
  for (const file of files) {
    const slug = file.replace(".linkedin.txt", "");
    const postBody = readFileSync(`${CONTENT_DIR}/${slug}.md`, "utf8");
    assert.deepEqual(lintLinkedIn(readFileSync(`${CONTENT_DIR}/${file}`, "utf8"), { postBody, voiceSamples, hasAngle: true }), [], file);
  }
});

test("accepts a well-formed text", () => {
  assert.deepEqual(lintLinkedIn(good), []);
});

test("rejects structural problems", () => {
  const has = (text, part) => lintLinkedIn(text).some((f) => f.includes(part));
  assert.ok(has("too short\n\n#a", "characters"));
  assert.ok(has(`${good}\n\nhttps://cloud-zen.net/blog/x`, "URL"));
  assert.ok(has(good.replace("#dotnet #EntraID", "#a #b #c #d"), "hashtags"));
  assert.ok(has(good.replace("What is the surprise that hit your last migration late?", "Which would you choose"), "question"));
  assert.ok(has(good.replace("What is the surprise that hit your last migration late?", "Thoughts?"), "Banned phrase"));
  assert.ok(has(good.replace("No rewrite.", "No rewrite \u2014 none."), "em dash"));
  assert.ok(has(good.replace("I moved", "Excited to share: I moved"), "Banned phrase"));
  assert.ok(has(`${"A".repeat(230)}\n\n${good}`, "hook"));
  assert.ok(has(good.replace(/\n\n/g, "\n"), "paragraphs"));
});

test("without an owner angle, first-person claims of past work fail", () => {
  const text = good.replace("No rewrite.", "The code I wrote uses a fixed window and I set QueueLimit to 0.");
  assert.ok(lintLinkedIn(text).some((f) => f.includes("experience claim")));
  assert.deepEqual(lintLinkedIn(text, { hasAngle: true }).filter((f) => f.includes("experience claim")), []);
});

test("rejects a two-question closing", () => {
  const text = good.replace("What is the surprise that hit your last migration late?", "Which layer do you use today? Have you tested it?");
  assert.ok(lintLinkedIn(text).some((f) => f.includes("exactly one")));
});

test("rejects unverifiable aggregate claims and sample-only facts", () => {
  const has = (text, part) => lintLinkedIn(text).some((f) => f.includes(part));
  assert.ok(has(good.replace("No rewrite.", "Across my projects this holds."), "experience claim"));
  assert.ok(has(good.replace("No rewrite.", "At GeoFixly I saw it."), "Sample-only"));
});

test("prompt carries the article, the rules and the samples", () => {
  const { system, user } = linkedinPrompt("---\ntitle: T\nexcerpt: E\n---\nBody text here.", ["sample one"]);
  assert.match(user, /Title: T/);
  assert.match(user, /Body text here\./);
  assert.match(system, /ONLY facts that appear in the article/);
  assert.match(system, /sample one/);
});
