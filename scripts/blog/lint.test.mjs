import { test } from "node:test";
import assert from "node:assert/strict";
import { experienceClaimFailures, sampleCopyFailures, sampleLeakFailures } from "./lint.mjs";

const flagged = (text, hasAngle = false) => experienceClaimFailures(text, { hasAngle }).length;

test("flags invented experience when no angle was supplied", () => {
  // Sentences taken from real dry-run drafts that passed the old lint.
  assert.equal(flagged("The mistake I see most often is treating the first quote as the final number."), 1);
  assert.equal(flagged("It is the approach I use because a wrong estimate costs far more."), 1);
  assert.equal(flagged("Honestly, in my experience the cheapest option is rarely cheapest."), 1);
  assert.equal(flagged("I've migrated dozens of legacy apps to .NET 8."), 1);
  assert.equal(flagged("We built this for a client last year."), 1);
  assert.equal(flagged("Ask my clients and they will tell you the same."), 1);
  assert.equal(flagged("After 12 years of building software, the pattern is clear."), 1);
});

test("passes advice, honest gaps and neutral prose", () => {
  assert.equal(flagged("Check who will own the code after launch."), 0);
  assert.equal(flagged("Teams often underestimate integration work."), 0);
  assert.equal(flagged("I have not measured how much a discovery phase reduces overruns."), 0);
  assert.equal(flagged("I don't have a universal number for where the lines cross."), 0);
  assert.equal(flagged("A user can build a workflow in an afternoon."), 0);
  assert.equal(flagged("Contact me or look at my services."), 0);
  assert.equal(flagged("**Can I still win work if I price with a visible contingency?**"), 0);
});

test("ignores code, inline code and link text targets", () => {
  assert.equal(flagged("```\nI have built this\n```"), 0);
  assert.equal(flagged("Run `I ran it` only in tests."), 0);
  assert.equal(flagged("See [the spec](https://example.com/my-clients)."), 0);
});

test("with an angle, only aggregate claims fail", () => {
  assert.equal(flagged("I rebuilt the booking flow after the webhook broke.", true), 0);
  assert.equal(flagged("Across my projects the same bug shows up.", true), 1);
  assert.equal(flagged("Most of my clients ask for this first.", true), 1);
  assert.equal(flagged("The mistake I see most often is skipping scope.", true), 1);
});

test("a gap admission exempts only its own clause", () => {
  assert.equal(flagged("In 10 years building enterprise systems for government clients, I never once worried about search."), 1);
  assert.equal(flagged("I have not measured it, but I built this for my clients."), 1);
  assert.equal(flagged("I have not measured it, so treat the number as a guess."), 0);
  assert.equal(flagged("I never measured it."), 0);
});

test("flags past-work verbs used by the voice samples when no angle was supplied", () => {
  assert.equal(flagged("I checked the Azure Function first."), 1);
  assert.equal(flagged("I kept looking at the service that was working."), 1);
  assert.equal(flagged("Check the Azure Function first."), 0);
});

test("flags sample-only facts unless the topic or angle supplied them", () => {
  assert.equal(sampleLeakFailures("Built for Miami-Dade schools.").length, 1);
  assert.equal(sampleLeakFailures("My tool GeoFixly scores AI citability.", "Topic: GeoFixly launch").length, 0);
  assert.equal(sampleLeakFailures("Nothing from the samples here.").length, 0);
});

test("flags sentences copied from a voice sample, except wording the angle supplied", () => {
  const sample = "My site and my API live in two different places. Picking a component is not about what it does. It's about which jobs you are willing to do yourself.";
  const post = (body) => `---\ntitle: T\n---\n${body}`;
  assert.equal(sampleCopyFailures(post("My site and my API live in two different places."), [sample]).length, 1);
  assert.equal(sampleCopyFailures(post("A component is defined by which jobs you are willing to do yourself."), [sample]).length, 1);
  assert.equal(sampleCopyFailures(post("My site and my API live in two different places."), [sample], "my site and my api live in two different places").length, 0);
  assert.equal(sampleCopyFailures(post("The Function owns CORS and rate limiting."), [sample]).length, 0);
  assert.equal(sampleCopyFailures(post("My site and my API live in two different places."), []).length, 0);
});

test("caps the list at five failures plus a summary line", () => {
  const text = Array.from({ length: 8 }, () => "I have built this.").join(" ");
  const failures = experienceClaimFailures(text);
  assert.equal(failures.length, 6);
  assert.match(failures[5], /3 more/);
});
