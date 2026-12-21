import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseTopics, pickTopic, pillarKeyFor, similarity } from "./pick-topic.mjs";

const pillars = parseTopics(readFileSync("content/blog/topics.yml", "utf8"));

test("topics.yml parses five weekday pillars with topics", () => {
  assert.equal(pillars.length, 5);
  assert.deepEqual(pillars.map((p) => p.weekday), [1, 2, 3, 4, 5]);
  assert.ok(pillars.every((p) => p.topics.length > 0 && p.keywords.length > 0));
});

test("picks first topic of the weekday pillar", () => {
  const result = pickTopic(pillars, [], 3);
  assert.equal(result.pillar, "AI");
  assert.equal(result.topic, pillars[2].topics[0]);
});

test("skips a topic already covered by an existing title", () => {
  const covered = [pillars[3].topics[0]];
  assert.equal(pickTopic(pillars, covered, 4).topic, pillars[3].topics[1]);
});

test("weekend has no pillar; used-up pool reports exhausted", () => {
  assert.equal(pickTopic(pillars, [], 6).status, "no-pillar");
  assert.equal(pickTopic(pillars, pillars[0].topics, 1).status, "exhausted");
});

test("3 slots a week rotate through all 5 pillars; off-days have none", () => {
  const slots = [];
  for (let day = 0; day < 35; day++) {
    const key = pillarKeyFor(new Date(Date.UTC(2026, 11, 21 + day)));
    if (key) slots.push(key);
  }
  assert.equal(slots.length, 15);
  assert.deepEqual([...new Set(slots)].sort(), [1, 2, 3, 4, 5]);
  assert.equal(pillarKeyFor(new Date(Date.UTC(2026, 11, 22))), 0); // Tuesday
});

test("unrelated title is not similar", () => {
  assert.ok(similarity("Rate limiting Azure Functions", "Blazor or Server for a bakery") < 0.6);
});
