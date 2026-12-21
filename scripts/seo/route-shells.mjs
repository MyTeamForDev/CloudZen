// Static SEO shells for the core SPA routes (crawlers do not run WASM).
// Spec: docs/specs/static-route-shells.md. Dependency-free, idempotent.
// CLI: node scripts/seo/route-shells.mjs [--check]   (--check exits 1 if shells or routes are stale)
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SITE = "https://www.cloud-zen.net";
const IMAGE = { path: "/images/whoiam-og.jpg", alt: "Dariem C. Macias, Senior Software Engineer" };
const NAV = [["/whoiam", "Profile"], ["/projects", "All work"], ["/services", "Services"], ["/mission", "Mission"], ["/faq", "FAQ"], ["/contact", "Contact"]];

const escapeHtml = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Escape, then turn [label](https://url) into a link. Plain text stays plain in JSON-LD and meta. */
const inline = (value) => escapeHtml(value).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
/** Drop [label](url) markup: JSON-LD text must be plain. */
const plain = (value) => value.replace(/\[([^\]]+)\]\(https:\/\/[^)\s]+\)/g, "$1");
const escapeAttr = (value) => escapeHtml(value).replace(/"/g, "&quot;");

/** Replace exactly one tag; throw if index.html drifted. */
function swap(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`route-shells: not found in index.html: ${label}`);
  return html.replace(pattern, typeof replacement === "function" ? replacement : () => replacement);
}

const meta = (attr, name) => new RegExp(`<meta ${attr}="${name}" content="[^"]*" />`);

const AUTHOR = { name: "Dariem C. Macias", title: "Senior Software Engineer", linkedin: "https://www.linkedin.com/in/dariemcarlos/", github: "https://github.com/dariemcarlosdev" };
const STATIC_START = "<!-- seo-static:start -->";
const STATIC_END = "<!-- seo-static:end -->";
const CSS_START = "<!-- seo-static-css:start -->";
const CSS_END = "<!-- seo-static-css:end -->";
const UNHIDE_CSS = ".seo-static{position:static;width:auto;height:auto;margin:0;overflow:visible;clip:auto;padding:1rem}";

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

/** Real page text as raw HTML inside #app: crawlers that skip JS and <noscript> still read it; Blazor replaces it on mount. */
export function renderStaticContent(route) {
  const list = (items) => ["        <ul>", ...items.map((i) => `            <li>${escapeHtml(i)}</li>`), "        </ul>"];
  const nav = NAV.filter(([href]) => href !== route.path)
    .map(([href, label]) => `            <li><a href="${href}">${label}</a></li>`);
  const lines = [
    '    <main class="seo-static" aria-hidden="true">',
    `        <h1>${escapeHtml(route.h1)}</h1>`,
    ...route.body.map((p) => `        <p>${inline(p)}</p>`),
  ];
  if (route.services) {
    lines.push("        <h2>What CloudZen offers</h2>");
    for (const s of route.services) lines.push(`        <h3>${escapeHtml(s.name)}</h3>`, `        <p>${escapeHtml(s.text)}</p>`);
  }
  for (const section of route.sections ?? []) {
    lines.push(`        <h2>${escapeHtml(section.h2)}</h2>`);
    for (const p of section.p ?? []) lines.push(`        <p>${inline(p)}</p>`);
    if (section.ul) lines.push(...list(section.ul));
  }
  for (const item of route.faq ?? []) lines.push(`        <h2>${escapeHtml(item.q)}</h2>`, `        <p>${inline(item.a)}</p>`);
  lines.push(
    `        <p>Written by <a href="${AUTHOR.linkedin}">${AUTHOR.name}</a>, ${AUTHOR.title}. Last updated <time datetime="${route.modified}">${formatDate(route.modified)}</time>.</p>`,
    '        <p>Plain-text versions: <a href="/llms.txt">llms.txt</a>, <a href="/llms-full.txt">llms-full.txt</a>.</p>',
    "        <ul>", ...nav, "        </ul>",
    "    </main>",
  );
  return lines.join("\n");
}

/** JSON-LD nodes for one route, linked to the site-wide @graph ids. */
export function routeJsonLd(route, url) {
  const nodes = [{
    "@type": "WebPage", "@id": `${url}#webpage`, url, name: route.title, description: route.description,
    inLanguage: "en", isPartOf: { "@id": `${SITE}/#website` }, about: { "@id": `${SITE}/#org` },
    author: { "@id": `${SITE}/#dariem` }, dateModified: route.modified,
  }];
  for (const s of route.services ?? []) {
    nodes.push({ "@type": "Service", name: s.name, description: s.text, provider: { "@id": `${SITE}/#org` }, areaServed: "US" });
  }
  if (route.faq) {
    nodes.push({
      "@type": "FAQPage", "@id": `${url}#faq`, url, inLanguage: "en",
      mainEntity: route.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a) } })),
    });
  }
  return nodes;
}

/** Idempotent: swap the empty #app + <noscript> for the static block, add the no-JS unhide CSS. */
export function applyStaticContent(html, route) {
  const eol = html.includes("\r\n") ? "\r\n" : "\n";
  let out = html.replace(/\r\n/g, "\n");
  const block = `<div id="app">${STATIC_START}\n${renderStaticContent(route)}\n    ${STATIC_END}</div>`;
  const appPattern = new RegExp(`<div id="app">(?:${STATIC_START}[\\s\\S]*?${STATIC_END})?</div>`);
  out = swap(out, appPattern, block, 'div id="app"');
  out = out.replace(/\n?[ \t]*<noscript>\s*<h1>[\s\S]*?<\/noscript>/, "");
  const css = `${CSS_START}<noscript><style>${UNHIDE_CSS}</style></noscript>${CSS_END}`;
  const cssPattern = new RegExp(`${CSS_START}[\\s\\S]*?${CSS_END}`);
  out = cssPattern.test(out) ? out.replace(cssPattern, () => css) : swap(out, /<\/head>/, `    ${css}\n</head>`, "</head>");
  return eol === "\r\n" ? out.replace(/\n/g, "\r\n") : out;
}

/** Markdown twin of the page text, linked from <head> as rel="alternate" type="text/markdown". */
export function renderMarkdown(route) {
  const url = route.path === "/" ? `${SITE}/` : `${SITE}${route.path}`;
  const out = [`# ${route.h1}`, "", ...route.body.flatMap((p) => [p, ""])];
  if (route.services) {
    out.push("## What CloudZen offers", "");
    for (const s of route.services) out.push(`### ${s.name}`, "", s.text, "");
  }
  for (const section of route.sections ?? []) {
    out.push(`## ${section.h2}`, "");
    for (const p of section.p ?? []) out.push(p, "");
    if (section.ul) out.push(...section.ul.map((i) => `- ${i}`), "");
  }
  for (const item of route.faq ?? []) out.push(`## ${item.q}`, "", item.a, "");
  out.push(
    "---", "",
    `Written by [${AUTHOR.name}](${AUTHOR.linkedin}), ${AUTHOR.title}. Last updated ${route.modified}.`, "",
    `Canonical page: ${url}`, "",
  );
  return out.join("\n");
}

/** Idempotent: one markdown alternate link, placed right after the canonical link. */
export function withMarkdownLink(html, href) {
  const eol = html.includes("\r\n") ? "\r\n" : "\n";
  const link = `<link rel="alternate" type="text/markdown" href="${href}" title="Markdown version of this page" />`;
  const out = html.replace(/\r\n/g, "\n").replace(/\n[ \t]*<link rel="alternate" type="text\/markdown"[^>]*>/, "");
  const withLink = swap(out, /(<link rel="canonical" href="[^"]*" \/>)/, (m) => `${m}\n    ${link}`, "canonical link");
  return eol === "\r\n" ? withLink.replace(/\n/g, "\r\n") : withLink;
}

/** Build one shell: head tags + noscript body differ from index.html, nothing else. */
export function buildRouteShell(route, indexHtml) {
  const url = route.path === "/" ? `${SITE}/` : `${SITE}${route.path}`;
  const image = `${SITE}${IMAGE.path}`;
  const t = escapeAttr(route.title);
  const d = escapeAttr(route.description);
  let html = indexHtml.replace(/\r\n/g, "\n");
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(route.title)}</title>`, "title");
  html = swap(html, meta("name", "description"), `<meta name="description" content="${d}" />\n    <link rel="canonical" href="${url}" />`, "description");
  html = swap(html, meta("property", "og:title"), `<meta property="og:title" content="${t}" />`, "og:title");
  html = swap(html, meta("property", "og:description"), `<meta property="og:description" content="${d}" />`, "og:description");
  html = swap(
    html, meta("property", "og:image"),
    `<meta property="og:image" content="${image}" />\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n    <meta property="og:image:alt" content="${escapeAttr(IMAGE.alt)}" />`,
    "og:image",
  );
  html = swap(html, meta("property", "og:url"), `<meta property="og:url" content="${url}" />`, "og:url");
  html = swap(html, meta("name", "twitter:title"), `<meta name="twitter:title" content="${t}" />`, "twitter:title");
  html = swap(html, meta("name", "twitter:description"), `<meta name="twitter:description" content="${d}" />`, "twitter:description");
  html = swap(html, meta("name", "twitter:image"), `<meta name="twitter:image" content="${image}" />`, "twitter:image");
  html = swap(html, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => {
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    graph["@graph"].push(...routeJsonLd(route, url));
    return `<script type="application/ld+json">\n    ${JSON.stringify(graph, null, 4).replace(/\n/g, "\n    ")}\n    </script>`;
  }, "json-ld");
  html = applyStaticContent(html, route);
  html = withMarkdownLink(html, `/md/${route.file}.md`);
  html = html.replace(/(<!DOCTYPE html>\n)/i, (_, doctype) =>
    `${doctype}<!-- Static SEO shell for ${route.path} (crawlers do not run WASM). Generated by scripts/seo/route-shells.mjs from index.html + routes.json; do not edit by hand. -->\n`);
  return indexHtml.includes("\r\n") ? html.replace(/\n/g, "\r\n") : html;
}

/** Add one-line `{ route, rewrite }` entries after the last existing route; no-op for paths already routed. */
export function addRoutes(configText, routes) {
  const existing = new Set(JSON.parse(configText).routes.map((r) => r.route));
  const missing = routes.filter((r) => !existing.has(r.path));
  if (missing.length === 0) return configText;
  const lines = configText.split("\n");
  let first = lines.findIndex((l) => /"route":/.test(l));
  if (first === -1) throw new Error("route-shells: no routes found in staticwebapp.config.json");
  const eol = lines[first].endsWith("\r") ? "\r" : "";
  const indent = lines[first].match(/^\s*/)[0];
  const added = missing.map((r) => `${indent}{ "route": "${r.path}", "rewrite": "/shells/${r.file}.html" },${eol}`);
  lines.splice(first, 0, ...added);
  const result = lines.join("\n");
  JSON.parse(result); // fail loud if the edit broke the config
  return result;
}

function main(check) {
  const routes = JSON.parse(readFileSync("scripts/seo/routes.json", "utf8"));
  const indexHtml = readFileSync("wwwroot/index.html", "utf8");
  const stale = [];
  mkdirSync("wwwroot/md", { recursive: true });
  const writeIfStale = (path, text) => {
    if (!existsSync(path) || readFileSync(path, "utf8") !== text) {
      stale.push(path);
      if (!check) writeFileSync(path, text);
    }
  };
  for (const route of routes) {
    const path = `wwwroot/shells/${route.file}.html`;
    const html = buildRouteShell(route, indexHtml);
    if (!existsSync(path) || readFileSync(path, "utf8") !== html) {
      stale.push(path);
      if (!check) writeFileSync(path, html);
    }
    writeIfStale(`wwwroot/md/${route.file}.md`, renderMarkdown(route));
  }
  // whoiam.html keeps its own head; only the static body block is generated.
  const whoiam = JSON.parse(readFileSync("scripts/seo/whoiam.json", "utf8"));
  const whoiamPath = "wwwroot/whoiam.html";
  const whoiamHtml = readFileSync(whoiamPath, "utf8");
  const whoiamUpdated = withMarkdownLink(applyStaticContent(whoiamHtml, whoiam), `/md/${whoiam.file}.md`);
  writeIfStale(`wwwroot/md/${whoiam.file}.md`, renderMarkdown(whoiam));
  if (whoiamUpdated !== whoiamHtml) {
    stale.push(whoiamPath);
    if (!check) writeFileSync(whoiamPath, whoiamUpdated);
  }
  const configPath = "wwwroot/staticwebapp.config.json";
  const config = readFileSync(configPath, "utf8");
  const updated = addRoutes(config, routes);
  if (updated !== config) {
    stale.push(configPath);
    if (!check) writeFileSync(configPath, updated);
  }
  if (check && stale.length) {
    console.error(`route-shells: stale, run node scripts/seo/route-shells.mjs:\n  ${stale.join("\n  ")}`);
    process.exit(1);
  }
  console.log(check ? "route-shells: up to date" : `route-shells: updated ${stale.length} file(s)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv[2] === "--check");
