// LinkedIn's composer drops blank lines from plain-text pastes (each line becomes a tight <p>).
// Writing text/html with empty paragraphs keeps the spacing; text/plain stays as the fallback.
window.czClipboard = {
    writeRichText: async function (text) {
        if (!window.ClipboardItem || !navigator.clipboard.write) {
            await navigator.clipboard.writeText(text);
            return;
        }

        const escape = (line) => line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const html = text.split('\n').map((line) => (line === '' ? '<p><br></p>' : `<p>${escape(line)}</p>`)).join('');

        await navigator.clipboard.write([new ClipboardItem({
            'text/html': new Blob([html], { type: 'text/html' }),
            'text/plain': new Blob([text], { type: 'text/plain' })
        })]);
    }
};
