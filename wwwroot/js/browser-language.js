// InvariantGlobalization is on, so CurrentUICulture never reflects the browser. Read it directly.
// Imported on demand as an ES module (same-origin, allowed by CSP); no index.html or shell change.
export function getLanguage() {
    return (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
}
