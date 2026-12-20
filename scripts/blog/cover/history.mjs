// Rotation history: formats of existing covers, oldest to newest by post publish date.
import { existsSync, readdirSync, readFileSync } from "node:fs";

export const COVERS_DIR = "content/blog/covers";
const POSTS_DIR = "wwwroot/blog-content";

const publishedOf = (slug) => {
  const path = `${POSTS_DIR}/${slug}.md`;
  const match = existsSync(path) ? readFileSync(path, "utf8").match(/^publishedUtc:\s*(\S+)/m) : null;
  return match ? match[1] : "";
};

/** @param {string} [excludeSlug] skip this slug (the post being generated or re-rendered) */
export function recentFormats(excludeSlug = "") {
  if (!existsSync(COVERS_DIR)) return [];
  return readdirSync(COVERS_DIR)
    .filter((file) => file.endsWith(".json") && file !== `${excludeSlug}.json`)
    .map((file) => file.replace(/\.json$/, ""))
    .map((slug) => ({ slug, published: publishedOf(slug), format: JSON.parse(readFileSync(`${COVERS_DIR}/${slug}.json`, "utf8")).format }))
    .sort((a, b) => a.published.localeCompare(b.published) || a.slug.localeCompare(b.slug))
    .map((entry) => entry.format);
}

export const coverCount = () => (existsSync(COVERS_DIR) ? readdirSync(COVERS_DIR).filter((file) => file.endsWith(".json")).length : 0);
