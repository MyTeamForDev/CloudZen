# Blog Editorial Guide (read by the daily workflow on every run)

Author: Dariem Macias Mora, senior .NET / Azure / AI engineer. Every post is written as him, first person, from real project experience. Audience: small business owners, CTOs, hiring engineers.

## 1. Pipeline (3 passes)
1. **Draft** — write from the seed/trend, following sections 3-5.
2. **Humanize** — second call: rewrite for voice using section 2, keep every fact and link unchanged.
3. **Lint gate** — deterministic checks (section 6). Failing lint = PR marked `needs-work`, Telegram says why.

## 2. Voice (humanize rules)
- First person, direct, opinionated. Take a side; say what you would do and what you would avoid.
- One concrete detail from real work per section: a number, a failure, a trade-off, a tool choice. Never invent one: if the seed has none, insert `[[ADD: your experience with X]]` and move on.
- Vary rhythm: mix 5-word sentences with 25-word ones. Short paragraphs (1-3 sentences). Contractions OK.
- Plain words over jargon. Explain a term once, then use it.
- Open with the problem or a blunt claim, never with a definition or scene-setting.
- Allowed: "I", "we", "honestly", "in my experience", mild humor. Not allowed: hype.
- Admit limits: "this does not fit if...", "I got this wrong the first time".

### Voice calibration (distilled from the author's own LinkedIn posts, 2026-12-19)
Reference samples: `scripts/blog/voice/positive-*.md`. Copy the FORM only. Facts, clients, numbers, products and years in a sample are never experience claims in a draft.
- **Story or analogy first.** Open on something that happened ("My booking form told customers...") or a contrast ("In 10 years... I never once worried about..."). No story or analogy from the seed or owner angle means no post: insert `[[ADD: ...]]`, never fabricate one.
- **Signature move:** explain a business problem with an architecture pattern the reader can picture (a health check that returns 200 while the load balancer never routes to it: "working and reachable aren't the same thing"). Vary the analogy per post; do not recycle that one.
- **Rhythm:** one-line paragraphs for the punch ("AI changed that."), escalation by negation ("You don't rank on page 2. You don't show up at all."), plain-spoken second person for small business owners.
- **Close** on a short aphorism that states the lesson in one sentence, not a summary.
- **Name real things** (ChatGPT, Azure Functions, Application Insights) instead of "AI tools" or "the cloud".
- **Own the trade-off:** say what the choice cost ("I skipped both. At my size, one more moving part costs more than it saves.").
- **Long form keeps the voice.** The answer-first intro and "In short" box stay (section 3). Right after the answer paragraph, tell the owner's real story from the angle in 2-4 short lines. Close the last H2 before the FAQ with a one-line aphorism, not a recap.
- **Rhythm check:** at least 4 sentences of 6 words or fewer, each on its own line or ending a paragraph, so the lint's length variance passes without padding.
- **Prose over labels:** no bold-label bullets ("**CORS.** ...") and no numbered checklists unless a table or code block fits better; explain in short paragraphs.
- **Decisions are facts:** a decision, trigger, threshold or reason for the owner's choice must come from the angle. If it is missing, give it as advice ("a good trigger is...") or leave it out. Never write "mine is...", "my rule is...", "I revisit when..." unless supplied.
- **Never** (the author rejected these as "no longer me"): hashtags, emojis, arrow or check-mark bullet lists, rigid "Goal:/Pros:/Cons:/Use when:" blocks, hype ("non-negotiable", "the secret to", "strategic framework", "competitive advantage"), textbook recaps of five principles, thanking another author, "Share your experience!" closers, product pitches or early-access CTAs (the only CTA is the `/services` or `/contact` offer in section 3).

### Banned patterns (lint fails on these)
- Openers/fillers: "In today's fast-paced", "In the ever-evolving", "Let's dive in", "Let's delve", "It's worth noting", "In conclusion", "game-changer", "unlock", "leverage", "seamless", "robust", "cutting-edge", "navigate the landscape", "tapestry", "testament to".
- Structure tells: "It's not just X, it's Y" more than once; rule-of-three lists in every paragraph; every section ending with a moral; bold on every other phrase.
- Em dashes: max 2 per post. Emoji: none in body.
- Generic closers ("What do you think? Let me know in the comments").

## 3. Structure (SEO + reading)
- **H1** = title, ≤60 chars, primary keyword near the start, a concrete promise. One H1 only.
- **Answer-first**: first 40-60 words answer the post's core question directly (this is what search and AI engines quote).
- **In short** box (blockquote, 3 bullets) after the intro.
- H2s phrased as the questions people ask ("How does X handle Y?"), H3s only when needed. Logical order, no skipped levels.
- Each H2 section is self-contained: it makes sense when quoted alone (~100-200 words).
- Prefer a table, checklist, or code block where it beats prose. Code must compile/run; name versions (.NET 8, etc.).
- Length 900-1,500 words. No padding to hit a number.
- Final **FAQ** (3-4 real questions, 2-3 sentence answers) then one CTA line to `/services` or `/contact`, written as an offer, not a plea.

## 4. SEO checklist
- Slug short, keyword-first, lowercase-hyphen. Meta description 140-160 chars, includes keyword and a benefit.
- Frontmatter complete: title, excerpt, tags, pillar, lang, publishedUtc, updatedUtc, sources, cover alt text.
- 2-4 internal links (related posts, `/services`, `/projects`). 2+ outbound links to primary sources (docs, specs, repos), not content farms.
- Image alt text descriptive. One cover image, no text baked in that duplicates the H1.
- Site-level (built once, not per post): `sitemap.xml`, RSS, canonical URLs, JSON-LD `BlogPosting` + `Person`, fast LCP, mobile-first.

## 5. GEO checklist (being cited by ChatGPT, Claude, Perplexity, Google AI Overviews)
- Entity clarity: author name + role + `sameAs` (LinkedIn, GitHub) in `Person` schema on every post; consistent name/brand spelling.
- Quotable facts: definitions, numbers, comparisons stated in one clear sentence with the source named.
- Evidence beats claims: link primary sources; state measured results with context ("on a 40-endpoint API, p95 dropped from X to Y").
- Original contribution: a benchmark, decision framework, or lesson from real work that generic summaries lack.
- Freshness: visible date, `updatedUtc` bumped when content changes; name versions and years.
- Crawlability: `robots.txt` allows GPTBot, ClaudeBot, PerplexityBot, Google-Extended; ship `llms.txt` listing key posts; static HTML for every post.
- Also publish the key takeaway as a LinkedIn post (separate from the blog) linking back.

## 6. Lint gate (workflow, deterministic)
Fail if: any `[[ADD:` remains; banned phrase present; >2 em dashes; title >60 or meta outside 140-160; no "In short" box or FAQ; <900 or >1,800 words; <2 outbound links; no internal link to `/services` or `/contact`; sentence-length variance too low (stdev < 6 words); duplicate slug or topic vs existing posts; unsupported experience claim (first-person claim about past work, clients, habits or years: with no owner angle any such sentence fails, with an angle only aggregate claims such as "across my projects" or "I see most often" fail; questions and honest gaps like "I have not measured" pass). Fix: rewrite as advice, never reword the claim.
