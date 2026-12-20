// Renders a cover spec with headless Chrome: OG PNG, feed PNG and carousel PDF.
// Usage: node scripts/blog/cover/render.mjs <slug> [--out-dir <dir>] [--spec <path>]
// Without --out-dir it writes to wwwroot/images/blog and wires `cover:` into the post.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { lintSpec } from "./spec.mjs";
import { carouselPage, coverPage, SIZES } from "./templates.mjs";
import { COVERS_DIR } from "./history.mjs";

const IMAGES_DIR = "wwwroot/images/blog";
const SITE_URL = "cloud-zen.net";
const CHROME_CANDIDATES = [
  process.env.CHROME_BIN,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);

export const findChrome = () => CHROME_CANDIDATES.find((path) => existsSync(path)) ?? null;

const dataUri = (path) => `data:image/png;base64,${readFileSync(path).toString("base64")}`;
const loadAssets = () => ({ avatar: dataUri("wwwroot/images/dariem-avatar.png"), logo: dataUri("wwwroot/images/cloudzen-logo-2.png"), url: SITE_URL });

/** Inserts `cover: <path>` after `lang:` (or `title:`) in front matter; unchanged if already present. */
export function withCover(markdown, coverPath) {
  const end = markdown.indexOf("\n---", 4);
  const front = markdown.slice(0, end);
  if (/^cover:/m.test(front)) return markdown;
  const lines = front.split(/\r?\n/);
  const at = Math.max(lines.findIndex((line) => line.startsWith("lang:")), lines.findIndex((line) => line.startsWith("title:")));
  lines.splice(at + 1, 0, `cover: ${coverPath}`);
  return lines.join(markdown.includes("\r\n") ? "\r\n" : "\n") + markdown.slice(end);
}

function runChrome(chrome, args) {
  const sandbox = process.platform === "linux" ? ["--no-sandbox"] : [];
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", ...sandbox, ...args], { stdio: "ignore", timeout: 60_000 });
}

function screenshot(chrome, html, size, outPath, workDir) {
  const file = join(workDir, "card.html");
  writeFileSync(file, html);
  runChrome(chrome, [`--window-size=${size.width},${size.height}`, `--screenshot=${resolve(outPath)}`, pathToFileURL(file).href]);
}

function printPdf(chrome, html, outPath, workDir) {
  const file = join(workDir, "carousel.html");
  writeFileSync(file, html);
  runChrome(chrome, ["--no-pdf-header-footer", `--print-to-pdf=${resolve(outPath)}`, pathToFileURL(file).href]);
}

export function renderAll(spec, slug, outDir) {
  const chrome = findChrome();
  if (!chrome) throw new Error("No Chrome/Edge found. Set CHROME_BIN.");
  const failures = lintSpec(spec);
  if (failures.length) throw new Error(`Invalid cover spec:\n- ${failures.join("\n- ")}`);
  mkdirSync(outDir, { recursive: true });
  const assets = loadAssets();
  const workDir = mkdtempSync(join(tmpdir(), "cover-"));
  try {
    screenshot(chrome, coverPage(spec, "og", assets), SIZES.og, join(outDir, `${slug}.png`), workDir);
    screenshot(chrome, coverPage(spec, "feed", assets), SIZES.feed, join(outDir, `${slug}-feed.png`), workDir);
    printPdf(chrome, carouselPage(spec, assets, `${SITE_URL}/blog/${slug}`), join(outDir, `${slug}-carousel.pdf`), workDir);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [slug, ...rest] = process.argv.slice(2);
  const option = (name) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : null);
  if (!slug) {
    console.error("Usage: node scripts/blog/cover/render.mjs <slug> [--out-dir <dir>] [--spec <path>]");
    process.exit(1);
  }
  const outDir = option("--out-dir");
  const spec = JSON.parse(readFileSync(option("--spec") ?? `${COVERS_DIR}/${slug}.json`, "utf8"));
  renderAll(spec, slug, outDir ?? IMAGES_DIR);
  if (!outDir) {
    const postPath = `wwwroot/blog-content/${slug}.md`;
    const post = readFileSync(postPath, "utf8");
    const wired = withCover(post, `/images/blog/${slug}.png`);
    if (wired !== post) writeFileSync(postPath, wired);
  }
  console.log(`Cover rendered for ${slug} (${spec.format}, ${spec.theme}).`);
}
