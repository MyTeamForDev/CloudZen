// Telegram alert for the blog workflows. Never fails the run: a missing secret or a send error only warns.
// Usage: node scripts/blog/notify.mjs "message text"   (env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID)

const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;
const text = process.argv.slice(2).join(' ').trim();

if (!token || !chatId) {
  console.log('::notice::Telegram secrets not set; skipping alert.');
  process.exit(0);
}
if (!text) {
  console.log('::warning::notify.mjs called without a message.');
  process.exit(0);
}

const url = `https://api.telegram.org/bot${token}/sendMessage`;
const body = JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true });

for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) {
      console.log('Telegram alert sent.');
      process.exit(0);
    }
    // 4xx other than 429 will not improve on retry; log status only (never the URL, it holds the token).
    console.log(`::warning::Telegram HTTP ${res.status} (attempt ${attempt}).`);
    if (res.status !== 429 && res.status < 500) break;
  } catch (err) {
    console.log(`::warning::Telegram request failed (attempt ${attempt}): ${err.name}.`);
  }
  await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
}
process.exit(0);
