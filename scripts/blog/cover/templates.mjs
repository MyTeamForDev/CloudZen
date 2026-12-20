// Cover HTML templates: one pure function per format, two sizes (og 1200x630, feed 1080x1350),
// plus carousel slides. No dependencies; every spec value goes through esc().
export const SIZES = { og: { width: 1200, height: 630 }, feed: { width: 1080, height: 1350 } };

export const esc = (value) =>
  String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:100%;height:100%}
body{font-family:"Segoe UI",Inter,"Helvetica Neue",Arial,"Liberation Sans",sans-serif}
.card{position:relative;overflow:hidden;background:var(--bg);color:var(--fg);display:flex;flex-direction:column}
.dark{--bg:#0F1B1E;--fg:#fff;--muted:#8FA3A8;--panel:#14262A;--line:#20C997;--accent:#20C997;--key:#F0642A;--rule:#1d3237}
.light{--bg:#F6F1E7;--fg:#10211F;--muted:#5C6B69;--panel:#fff;--line:#0F8F6C;--accent:#0F8F6C;--key:#D9501A;--rule:#d8d0bf}
.og{width:1200px;height:630px;--pad:72px;--h:62px;--sub:26px;--eyebrow:24px;--body:30px;--foot:78px}
.feed{width:1080px;height:1350px;--pad:80px;--h:92px;--sub:34px;--eyebrow:30px;--body:40px;--foot:112px}
.bar{position:absolute;left:0;top:0;bottom:0;width:12px;background:var(--key)}
.main{flex:1;padding:var(--pad) var(--pad) 0 calc(var(--pad) + 6px);display:flex;flex-direction:column;min-height:0}
.eyebrow{color:var(--accent);font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:var(--eyebrow);margin-bottom:.5em}
.hook{font-weight:900;font-size:var(--h);line-height:1.08;letter-spacing:-.01em}
.grow{flex:1;display:flex;min-height:0;padding:calc(var(--pad)*.4) 0 calc(var(--pad)*.45)}
.foot{height:var(--foot);border-top:1px solid var(--rule);padding:0 var(--pad) 0 calc(var(--pad) + 6px);display:flex;align-items:center;justify-content:space-between;font-size:calc(var(--foot)*.26)}
.who,.brand{display:flex;align-items:center;gap:14px}
.who img{width:calc(var(--foot)*.62);height:calc(var(--foot)*.62);border-radius:50%;border:3px solid var(--accent);object-fit:cover}
.brand{text-align:right}.brand img{width:calc(var(--foot)*.62);height:calc(var(--foot)*.62);border-radius:10px}
.foot b{display:block;font-weight:800}.foot small{display:block;color:var(--muted);font-size:.86em}
.node{border:3px solid var(--line);background:var(--panel);border-radius:16px;padding:.7em 1em;text-align:center;font-weight:800;font-size:var(--sub);display:flex;align-items:center;justify-content:center}
.node.key{border-color:var(--key)}.node.old{border-style:dashed;border-color:var(--muted);color:var(--muted)}
.flow{flex:1;display:flex;align-items:center;gap:18px;width:100%}
.flow .node{flex:1}.arrow{color:var(--accent);font-size:var(--sub);font-weight:900}
.feed .flow{flex-direction:column;align-items:stretch}.feed .flow .node{flex:0 0 auto;padding:1em}.feed .arrow{text-align:center;transform:rotate(90deg)}
.stat{flex:1;display:flex;flex-direction:column;justify-content:center}
.stat .value{font-weight:900;color:var(--key);line-height:.95;letter-spacing:-.03em;font-size:calc(var(--h)*3.1)}
.stat .label{color:var(--muted);font-size:var(--sub);margin-top:.4em}
.ba{flex:1;display:flex;gap:24px;width:100%;align-items:stretch}.feed .ba{flex-direction:column}
.panel{flex:1;border:3px solid var(--line);border-radius:18px;background:var(--panel);padding:1em 1.2em}
.panel.before{border-style:dashed;border-color:var(--muted)}.panel.before li{color:var(--muted)}
.panel h3{font-size:var(--eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--accent);margin-bottom:.6em}
.panel.before h3{color:var(--muted)}.panel ul{list-style:none;font-size:var(--sub);font-weight:700;line-height:1.5}
.quote{flex:1;display:flex;flex-direction:column;justify-content:center}
.quote p{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-weight:700;font-size:calc(var(--h)*.95);line-height:1.18}
.quote p:before{content:"\\201C";display:block;color:var(--key);font-size:2.4em;line-height:.6;font-style:normal}
.quote .by{margin-top:.9em;color:var(--muted);font-size:var(--sub)}
.list{flex:1;display:flex;flex-direction:column;justify-content:center;gap:.5em;width:100%;list-style:none}
.list li{display:flex;gap:.7em;align-items:center;font-size:var(--sub);font-weight:700;border-bottom:1px solid var(--rule);padding-bottom:.45em}
.list .n{color:var(--key);font-weight:900;font-size:1.3em;min-width:1.2em}
.term{flex:1;width:100%;background:#0A1214;border:1px solid #27424a;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;align-self:center;color:#D8E6E8}
.term .tab{background:#14262A;padding:.5em 1em;color:#8FA3A8;font:600 calc(var(--sub)*.7) Consolas,"DejaVu Sans Mono",monospace}
.term pre{flex:1;padding:1em 1.2em;font:600 calc(var(--sub)*.82)/1.5 Consolas,"DejaVu Sans Mono",monospace;white-space:pre-wrap;overflow:hidden}
.term pre i{font-style:normal;color:#20C997}
.slide-n{color:var(--muted);font-weight:800;font-size:var(--sub)}
.slide-h{font-weight:900;font-size:calc(var(--h)*.95);line-height:1.1;margin:.4em 0 .5em}
.slide-b{font-size:calc(var(--body)*1.05);line-height:1.45;color:var(--fg)}
.cta{flex:1;display:flex;flex-direction:column;justify-content:center;gap:.5em}
.cta .url{color:var(--key);font-weight:900;font-size:calc(var(--h)*.7)}
.cta .url .host{display:block;white-space:nowrap}
.cta .url .path{overflow-wrap:anywhere}
@page{size:1080px 1350px;margin:0}
.page{page-break-after:always;break-after:page;width:1080px;height:1350px}
`;

const footer = ({ avatar, logo, url }) => `<div class="foot"><div class="who"><img src="${esc(avatar)}" alt=""><div><b>Dariem C. Macias</b><small>Sr. Software Engineer</small></div></div><div class="brand"><div><b>CloudZen</b><small>${esc(url)}</small></div><img src="${esc(logo)}" alt=""></div></div>`;

const flowHtml = (nodes) => nodes.map((n) => `<div class="node ${esc(n.kind === "normal" ? "" : n.kind)}">${esc(n.label)}</div>`).join('<div class="arrow">&rarr;</div>');
const listHtml = (items) => items.map((item, i) => `<li><span class="n">${i + 1}</span>${esc(item)}</li>`).join("");
const panel = (side, data) => `<div class="panel ${side}"><h3>${esc(data.label)}</h3><ul>${data.items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></div>`;
const codeHtml = (lines) => lines.map((line) => esc(line).replace(/^(\/\/.*|#.*)$/, "<i>$1</i>")).join("\n");

/** Body of each format: [headline above the visual?, visual]. */
const BODIES = {
  stat: (s) => `<div class="stat"><div class="value">${esc(s.stat.value)}</div><div class="hook" style="margin-top:.3em">${esc(s.hook)}</div><div class="label">${esc(s.stat.label)}</div></div>`,
  "before-after": (s) => `<div class="hook">${esc(s.hook)}</div><div class="grow"><div class="ba">${panel("before", s.before)}${panel("after", s.after)}</div></div>`,
  quote: (s) => `<div class="quote"><p>${esc(s.quote)}</p><div class="by">${esc(s.hook)}</div></div>`,
  diagram: (s) => `<div class="hook">${esc(s.hook)}</div><div class="grow"><div class="flow">${flowHtml(s.nodes)}</div></div>`,
  checklist: (s) => `<div class="hook">${esc(s.hook)}</div><div class="grow"><ol class="list">${listHtml(s.items)}</ol></div>`,
  code: (s) => `<div class="hook">${esc(s.hook)}</div><div class="grow"><div class="term"><div class="tab">${esc(s.code.filename)}</div><pre>${codeHtml(s.code.lines)}</pre></div></div>`,
};

const card = (size, theme, inner, assets) =>
  `<section class="card ${size} ${theme}"><div class="bar"></div><div class="main">${inner}</div>${footer(assets)}</section>`;

const eyebrow = (s) => `<div class="eyebrow">${esc(s.eyebrow)}</div>`;

/** Cover card for one format and size. */
export const coverCard = (spec, size, assets) => card(size, spec.theme, eyebrow(spec) + BODIES[spec.format](spec), assets);

const slideCard = (spec, slide, index, total, assets) =>
  card("feed", spec.theme, `<div class="slide-n">${index} / ${total}</div><div class="slide-h">${esc(slide.heading)}</div><div class="slide-b">${esc(slide.body)}</div>`, assets);

// Keep the domain on one line: a bare URL breaks at the hyphen in "cloud-zen.net".
const urlParts = (url) => {
  const [, host, path] = url.match(/^((?:https?:\/\/)?[^/]+)(.*)$/);
  return `<span class="host">${esc(host)}</span><span class="path">${esc(path)}</span>`;
};

const ctaCard = (spec, assets, postUrl) =>
  card("feed", spec.theme, `${eyebrow(spec)}<div class="cta"><div class="hook">Read the full post</div><div class="slide-b">The details, the trade-offs and the FAQ.</div><div class="url">${urlParts(postUrl)}</div></div>`, assets);

const htmlPage = (body, size) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body style="width:${size.width}px;height:${size.height}px">${body}</body></html>`;

/** Single-card HTML page for a PNG screenshot. */
export const coverPage = (spec, size, assets) => htmlPage(coverCard(spec, size, assets), SIZES[size]);

/** Carousel HTML (print to PDF): cover, content slides, CTA, one 1080x1350 page each. */
export function carouselPage(spec, assets, postUrl) {
  const total = spec.slides.length;
  const pages = [coverCard(spec, "feed", assets), ...spec.slides.map((slide, i) => slideCard(spec, slide, i + 1, total, assets)), ctaCard(spec, assets, postUrl)];
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${pages.map((page) => `<div class="page">${page}</div>`).join("")}</body></html>`;
}
