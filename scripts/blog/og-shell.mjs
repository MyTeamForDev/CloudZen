// Static SEO shell + SWA route + sitemap entry for one blog post (crawlers do not run WASM).
// Spec: docs/specs/blog-og-shell.md. Dependency-free, idempotent.
// CLI: node scripts/blog/og-shell.mjs <slug> | --all (rebuild existing shells from index.html)
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SITE = "https://www.cloud-zen.net";
const AUTHOR = "Dariem C. Macias";
const FALLBACK_IMAGE = { path: "/images/whoiam-og.jpg", alt: `${AUTHOR}, Senior Software Engineer` };

const escapeAttr = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Replace exactly one tag matching `pattern`; throw if index.html drifted. */
function swapTag(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`og-shell: tag not found in index.html: ${label}`);
  return html.replace(pattern, typeof replacement === "function" ? replacement : () => replacement);
}

/**
 * Build the shell from index.html: only head tags differ, body is untouched.
 * `image` = { path, alt }; defaults to the shared profile card.
 */
export function buildShell({ slug, title, excerpt, publishedUtc, image = FALLBACK_IMAGE }, indexHtml) {
  const fullTitle = `${title} — ${AUTHOR}`;
  const url = `${SITE}/blog/${slug}`;
  const imageUrl = `${SITE}${image.path}`;
  const t = escapeAttr(fullTitle);
  const d = escapeAttr(excerpt);
  const m = (attr, name) => new RegExp(`<meta ${attr}="${name}" content="[^"]*" />`);

  let html = indexHtml;
  html = swapTag(html, /<title>[^<]*<\/title>/, `<title>${t.replace(/&quot;/g, '"')}</title>`, "title");
  // index.html carries no static canonical (the app's per-page canonical wins), so a shell
  // adds its own for crawlers that skip JS. Replace one if it is ever present, else insert.
  const canonicalTag = `<link rel="canonical" href="${url}" />`;
  const canonicalPattern = /<link rel="canonical" href="[^"]*" \/>/;
  html = swapTag(html, m("name", "description"), `<meta name="description" content="${d}" />`, "description");
  html = canonicalPattern.test(html)
    ? html.replace(canonicalPattern, () => canonicalTag)
    : swapTag(html, m("name", "description"), (tag) => `${tag}\n    ${canonicalTag}`, "description (canonical anchor)");
  html = swapTag(
    html,
    m("property", "og:type"),
    `<meta property="og:type" content="article" />\n    <meta property="article:published_time" content="${escapeAttr(publishedUtc)}" />\n    <meta property="article:author" content="${AUTHOR}" />`,
    "og:type",
  );
  html = swapTag(html, m("property", "og:title"), `<meta property="og:title" content="${t}" />`, "og:title");
  html = swapTag(html, m("property", "og:description"), `<meta property="og:description" content="${d}" />`, "og:description");
  html = swapTag(
    html,
    m("property", "og:image"),
    `<meta property="og:image" content="${imageUrl}" />\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n    <meta property="og:image:alt" content="${escapeAttr(image.alt)}" />`,
    "og:image",
  );
  html = swapTag(html, m("property", "og:url"), `<meta property="og:url" content="${url}" />`, "og:url");
  html = swapTag(html, m("name", "twitter:title"), `<meta name="twitter:title" content="${t}" />`, "twitter:title");
  html = swapTag(html, m("name", "twitter:description"), `<meta name="twitter:description" content="${d}" />`, "twitter:description");
  html = swapTag(html, m("name", "twitter:image"), `<meta name="twitter:image" content="${imageUrl}" />`, "twitter:image");

  const comment = `<!-- Static SEO shell for /blog/${slug} (crawlers do not run WASM). Generated from index.html: only title/meta in <head> differ. Served via route rewrite in staticwebapp.config.json. Re-generate when index.html changes. -->`;
  const withComment = html.replace(/(<!DOCTYPE html>\r?\n)/i, (_, doctype) => `${doctype}${comment}\n`);
  // Inserted lines use \n; match index.html's line endings so the file is not mixed.
  return indexHtml.includes("\r\n") ? withComment.replace(/\r?\n/g, "\r\n") : withComment;
}

/**
 * Insert the /blog/{slug} rewrite after the last specific /blog/ route (never after a wildcard such
 * as /blog/*: Azure Static Web Apps rejects a route that a wildcard above it would cover), as one
 * line in the file's existing style (no re-serialization, so the diff stays one line). No-op if present.
 */
export function addRoute(configText, slug) {
  const route = `/blog/${slug}`;
  const existing = JSON.parse(configText).routes;
  if (existing.some((r) => r.route === route)) return configText;
  const lines = configText.split("\n");
  let at = -1;
  lines.forEach((line, i) => { if (/"route":\s*"\/blog(\/[^"*]*)?"/.test(line)) at = i; });
  if (at === -1) throw new Error("og-shell: no /blog route found in staticwebapp.config.json");
  const eol = lines[at].endsWith("\r") ? "\r" : "";
  const indent = lines[at].match(/^\s*/)[0];
  const body = lines[at].replace(/\r$/, "");
  if (!body.trimEnd().endsWith(",")) lines[at] = `${body},${eol}`;
  lines.splice(at + 1, 0, `${indent}{ "route": "${route}", "rewrite": "/blog-og/${slug}.html" }${body.trimEnd().endsWith(",") ? "," : ""}${eol}`);
  const result = lines.join("\n");
  JSON.parse(result); // fail loud if the edit broke the config
  return result;
}

/**
 * Add `<url>` for /blog/{slug} to sitemap.xml, right after the last /blog/ entry,
 * as one line in the file's existing style. `lastmod` is the date part of publishedUtc.
 * No-op if the URL is already listed.
 */
export function addSitemapUrl(sitemapText, slug, publishedUtc) {
  const loc = `${SITE}/blog/${slug}`;
  if (sitemapText.includes(`<loc>${loc}</loc>`)) return sitemapText;
  const lines = sitemapText.split("\n");
  let at = -1;
  lines.forEach((line, i) => { if (line.includes(`<loc>${SITE}/blog`)) at = i; });
  if (at === -1) throw new Error("og-shell: no /blog entry found in sitemap.xml");
  const eol = lines[at].endsWith("\r") ? "\r" : "";
  const indent = lines[at].match(/^\s*/)[0];
  const lastmod = String(publishedUtc).slice(0, 10);
  lines.splice(at + 1, 0, `${indent}<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>${eol}`);
  return lines.join("\n");
}

/** Minimal frontmatter reader: flat `key: value` lines between the first two `---`. */
export function parseFrontMatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error("og-shell: no frontmatter found");
  const out = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return out;
}

/** Per-post cover if `wwwroot/images/blog/{slug}.png` exists, else shared card. */
export function pickImage(slug, exists = existsSync) {
  const cover = `/images/blog/${slug}.png`;
  return exists(`wwwroot${cover}`) ? { path: cover, alt: "" } : FALLBACK_IMAGE;
}

/** Rebuild every existing post shell from the current index.html (run when index.html changes). */
function regenerateAll() {
  const indexHtml = readFileSync("wwwroot/index.html", "utf8");
  for (const file of readdirSync("wwwroot/blog-og")) {
    const slug = file.replace(/\.html$/, "");
    const markdown = `wwwroot/blog-content/${slug}.md`;
    if (!file.endsWith(".html") || !existsSync(markdown)) continue; // blog.html is the index shell
    const front = parseFrontMatter(readFileSync(markdown, "utf8"));
    const image = pickImage(slug);
    if (image !== FALLBACK_IMAGE) image.alt = front.title;
    writeFileSync(`wwwroot/blog-og/${file}`, buildShell({ slug, ...front, image }, indexHtml));
    console.log(`og-shell: regenerated wwwroot/blog-og/${file}`);
  }
}

function main(slug) {
  if (slug === "--all") return regenerateAll();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? "")) throw new Error("usage: node scripts/blog/og-shell.mjs <slug>");
  const front = parseFrontMatter(readFileSync(`wwwroot/blog-content/${slug}.md`, "utf8"));
  for (const key of ["title", "excerpt", "publishedUtc"]) {
    if (!front[key]) throw new Error(`og-shell: frontmatter missing ${key}`);
  }
  const image = pickImage(slug);
  if (image !== FALLBACK_IMAGE) image.alt = front.title;
  const shellPath = `wwwroot/blog-og/${slug}.html`;
  if (!existsSync(shellPath)) {
    writeFileSync(shellPath, buildShell({ slug, ...front, image }, readFileSync("wwwroot/index.html", "utf8")));
  }
  const configPath = "wwwroot/staticwebapp.config.json";
  const config = readFileSync(configPath, "utf8");
  const updated = addRoute(config, slug);
  if (updated !== config) writeFileSync(configPath, updated);
  const sitemapPath = "wwwroot/sitemap.xml";
  const sitemap = readFileSync(sitemapPath, "utf8");
  const sitemapUpdated = addSitemapUrl(sitemap, slug, front.publishedUtc);
  if (sitemapUpdated !== sitemap) writeFileSync(sitemapPath, sitemapUpdated);
  console.log(`og-shell: ${shellPath} + route /blog/${slug} + sitemap entry ready (image ${image.path})`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv[2]);
