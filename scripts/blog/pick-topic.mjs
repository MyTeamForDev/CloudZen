// Picks today's topic from content/blog/topics.yml: pillar by weekday, first idea not yet covered.
// Dependency-free (Node 20+). Writes step outputs: skip, topic, pillar. Never logs secrets.
import { appendFileSync, readFileSync, readdirSync } from "node:fs";

const TOPICS_PATH = "content/blog/topics.yml";
const CONTENT_DIR = "wwwroot/blog-content";
const SIMILARITY_LIMIT = 0.6;

/** Parses the restricted shape of topics.yml (see file header). */
export function parseTopics(yaml) {
  const pillars = [];
  let current = null;
  let inTopics = false;
  for (const raw of yaml.split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, "").trimEnd();
    if (!line.trim() || line.trim().startsWith("#") || line.trim() === "pillars:") continue;
    const id = /^\s*- id:\s*(.+)$/.exec(line);
    if (id) { current = { id: id[1].trim(), weekday: 0, keywords: [], topics: [] }; pillars.push(current); inTopics = false; continue; }
    if (!current) continue;
    const weekday = /^\s+weekday:\s*(\d)$/.exec(line);
    if (weekday) { current.weekday = Number(weekday[1]); continue; }
    const keywords = /^\s+keywords:\s*\[(.*)\]$/.exec(line);
    if (keywords) { current.keywords = keywords[1].split(",").map((k) => k.trim()).filter(Boolean); continue; }
    if (/^\s+topics:\s*$/.test(line)) { inTopics = true; continue; }
    const topic = /^\s+- (.+)$/.exec(line);
    if (inTopics && topic) current.topics.push(topic[1].trim());
  }
  return pillars;
}

const words = (text) => new Set(text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2));

/** Share of the topic's words that already appear in an existing title. */
export function similarity(topic, title) {
  const a = words(topic);
  const b = words(title);
  if (a.size === 0) return 0;
  return [...a].filter((w) => b.has(w)).length / a.size;
}

export function pickTopic(pillars, existingTitles, isoWeekday) {
  const pillar = pillars.find((p) => p.weekday === isoWeekday);
  if (!pillar) return { status: "no-pillar" };
  const topic = pillar.topics.find((t) => !existingTitles.some((title) => similarity(t, title) >= SIMILARITY_LIMIT));
  return topic ? { status: "ok", pillar: pillar.id, topic } : { status: "exhausted", pillar: pillar.id };
}

// Publishes Mon/Wed/Fri (3 per week); the 5 pillars rotate across those slots so none is starved.
export function pillarKeyFor(date) {
  const slot = { 1: 0, 3: 1, 5: 2 }[date.getUTCDay()];
  if (slot === undefined) return 0;
  const mondayAlignedWeek = Math.floor((date.getTime() / 86_400_000 + 3) / 7);
  return ((mondayAlignedWeek * 3 + slot) % 5) + 1;
}

function existingTitles() {
  return readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => /^title:\s*(.+)$/m.exec(readFileSync(`${CONTENT_DIR}/${file}`, "utf8"))?.[1] ?? "");
}

function setOutput(name, value) {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}

if (process.argv[1]?.endsWith("pick-topic.mjs")) {
  const result = pickTopic(parseTopics(readFileSync(TOPICS_PATH, "utf8")), existingTitles(), pillarKeyFor(new Date()));
  if (result.status === "no-pillar") {
    console.log("::notice::No pillar for today (not a Mon/Wed/Fri slot); nothing to draft.");
    setOutput("skip", "true");
  } else if (result.status === "exhausted") {
    console.error(`Topic pool for pillar ${result.pillar} is exhausted: add ideas to ${TOPICS_PATH}.`);
    process.exit(1);
  } else {
    console.log(`Picked pillar ${result.pillar}: ${result.topic}`);
    setOutput("skip", "false");
    setOutput("topic", result.topic);
    setOutput("pillar", result.pillar);
  }
}
