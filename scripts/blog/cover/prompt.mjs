// Prompts that ask the model for a cover spec JSON. Pure functions; the caller owns the API call.
const SHAPES = `Shapes by format (include only the keys of the chosen format):
- stat: "stat": {"value": "<=8 chars, e.g. 40%", "label": "<=80 chars"}
- before-after: "before": {"label": "<=24 chars", "items": [2-4 strings <=40 chars]}, "after": {same}
- quote: "quote": "4+ words, <=120 chars, a sentence taken from or true to the post"
- diagram: "nodes": [3-4 of {"label": "short", "kind": "key"|"old"|"normal"}], exactly one "key"
- checklist: "items": [3-5 strings <=52 chars]
- code: "code": {"filename": "<=40 chars", "lines": [3-8 strings <=64 chars]}`;

const SYSTEM = `You design social cover cards for a software blog. Reply with ONE JSON object and nothing else.
Common keys: "format", "theme", "eyebrow" (<=24 chars, topic label), "hook" (<=8 words, <=60 chars, the card headline), "slides" (3-5 of {"heading": <=48 chars, "body": <=160 chars}) summarising the post for a carousel.
${SHAPES}
Length limits are HARD: count characters and shorten any string that is near its limit. Prefer terse fragments, not sentences, for items and labels.\nRules: use only facts and numbers that appear in the post. Never invent metrics. No markdown fences.`;

const summarize = (failures) => failures.map((failure) => `- ${failure}`).join("\n");

/** @param {string} postMarkdown @param {string[]} allowed formats the model may choose @param {string} theme */
export function coverPrompt(postMarkdown, allowed, theme) {
  return {
    system: SYSTEM,
    user: `Pick the best format for this post from: ${allowed.join(", ")}.\nUse theme "${theme}".\n\nPOST:\n${postMarkdown}`,
  };
}

export function coverRepairPrompt(specJson, failures) {
  return {
    system: SYSTEM,
    user: `Fix these problems and return the corrected JSON only. Shorten every flagged string well below its limit (aim for 70% of it), keep the same format:\n${summarize(failures)}\n\nJSON:\n${specJson}`,
  };
}
