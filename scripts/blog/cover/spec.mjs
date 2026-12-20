// Cover spec: formats, rotation and lint. Pure functions, dependency-free.
export const FORMATS = ["stat", "before-after", "quote", "diagram", "checklist", "code"];
export const THEMES = ["dark", "light"];
const NODE_KINDS = ["key", "old", "normal"];
const RECENT_WINDOW = 2; // a format cannot repeat within this many previous posts
const INTERRUPT_EVERY = 5; // every Nth post uses the light theme

const words = (text) => String(text ?? "").trim().split(/\s+/).filter(Boolean).length;
const isText = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const isList = (value, min, max, itemMax) =>
  Array.isArray(value) && value.length >= min && value.length <= max && value.every((item) => isText(item, itemMax));

/** Formats the next post may use: all minus those used by the last RECENT_WINDOW posts (newest last). */
export function allowedFormats(recentFormats) {
  const blocked = new Set(recentFormats.slice(-RECENT_WINDOW));
  return FORMATS.filter((format) => !blocked.has(format));
}

/** Light "pattern interrupt" theme on every INTERRUPT_EVERY-th post, dark otherwise. */
export function themeFor(postCount) {
  return (postCount + 1) % INTERRUPT_EVERY === 0 ? "light" : "dark";
}

const numbersIn = (text) => String(text).match(/\d+(?:[.,]\d+)?/g) ?? [];

/** Per-format required content. Each returns a list of failure strings. */
const FORMAT_CHECKS = {
  stat: (spec) => {
    const failures = [];
    if (!isText(spec.stat?.value, 8)) failures.push("stat.value missing or longer than 8 chars");
    if (!isText(spec.stat?.label, 80)) failures.push("stat.label missing or longer than 80 chars");
    return failures;
  },
  "before-after": (spec) => {
    const failures = [];
    for (const side of ["before", "after"]) {
      if (!isText(spec[side]?.label, 24)) failures.push(`${side}.label missing or longer than 24 chars`);
      if (!isList(spec[side]?.items, 2, 4, 40)) failures.push(`${side}.items needs 2-4 entries of at most 40 chars`);
    }
    return failures;
  },
  quote: (spec) => (isText(spec.quote, 120) && words(spec.quote) >= 4 ? [] : ["quote needs 4+ words and at most 120 chars"]),
  diagram: (spec) => {
    const nodes = spec.nodes;
    if (!Array.isArray(nodes) || nodes.length < 3 || nodes.length > 4) return ["diagram needs 3-4 nodes"];
    const failures = [];
    if (!nodes.every((node) => isText(node?.label, 28) && NODE_KINDS.includes(node.kind))) failures.push("each node needs label <= 28 chars and kind key|old|normal");
    if (nodes.filter((node) => node?.kind === "key").length !== 1) failures.push("diagram needs exactly one key node");
    return failures;
  },
  checklist: (spec) => (isList(spec.items, 3, 5, 52) ? [] : ["items needs 3-5 entries of at most 52 chars"]),
  code: (spec) => {
    const failures = [];
    if (!isText(spec.code?.filename, 40)) failures.push("code.filename missing or longer than 40 chars");
    if (!isList(spec.code?.lines, 3, 8, 64)) failures.push("code.lines needs 3-8 lines of at most 64 chars");
    return failures;
  },
};

/**
 * @param {object} spec parsed cover JSON
 * @param {{postBody?: string, recentFormats?: string[]}} [options]
 * @returns {string[]} failures, empty when the spec is valid
 */
export function lintSpec(spec, { postBody = "", recentFormats = [] } = {}) {
  if (!spec || typeof spec !== "object") return ["spec is not an object"];
  const failures = [];
  if (!FORMATS.includes(spec.format)) return [`format must be one of ${FORMATS.join(", ")}`];
  if (!allowedFormats(recentFormats).includes(spec.format)) failures.push(`format "${spec.format}" repeats one of the last ${RECENT_WINDOW} posts`);
  if (!THEMES.includes(spec.theme)) failures.push("theme must be dark or light");
  if (!isText(spec.eyebrow, 24)) failures.push("eyebrow missing or longer than 24 chars");
  if (!isText(spec.hook, 60) || words(spec.hook) > 8) failures.push("hook must be at most 8 words and 60 chars");
  failures.push(...FORMAT_CHECKS[spec.format](spec));

  const slides = spec.slides;
  if (!Array.isArray(slides) || slides.length < 3 || slides.length > 5) failures.push("slides needs 3-5 entries");
  else if (!slides.every((slide) => isText(slide?.heading, 48) && isText(slide?.body, 160))) failures.push("each slide needs heading <= 48 chars and body <= 160 chars");

  // Numbers shown on the cover must exist in the post: no invented metrics.
  if (postBody) {
    const shown = [spec.stat?.value, spec.stat?.label, spec.hook, ...(slides ?? []).map((slide) => `${slide?.heading} ${slide?.body}`)];
    const known = new Set(numbersIn(postBody));
    for (const number of shown.flatMap(numbersIn)) {
      if (!known.has(number)) failures.push(`number "${number}" does not appear in the post`);
    }
  }
  return [...new Set(failures)];
}
