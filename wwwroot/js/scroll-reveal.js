// ══════════════════════════════════════════════════════════════
// CloudZen scroll-reveal — adds .is-visible to .reveal* elements
// when they enter the viewport. Idempotent: safe to call per page.
// Exposed as window.initScrollReveal() for Blazor JS interop.
// ══════════════════════════════════════════════════════════════
(function () {
    let observer = null;

    // Counts [data-count-to] numbers up from 0 once their reveal target is visible.
    // Markup already holds the final value, so reduced-motion/no-JS shows it as is.
    function runCounters(root) {
        root.querySelectorAll('[data-count-to]').forEach(function (el) {
            const target = Number(el.dataset.countTo);
            const prefix = el.dataset.prefix || '';
            const suffix = el.dataset.suffix || '';
            const duration = 900;
            const start = performance.now();
            el.textContent = prefix + '0' + suffix;

            function tick(now) {
                const t = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - t, 3);
                el.textContent = prefix + Math.round(target * eased).toLocaleString('en-US') + suffix;
                if (t < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
        });
    }

    function ensureObserver() {
        if (observer) return observer;

        // No IntersectionObserver (or reduced motion) → show everything immediately.
        const reduceMotion = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (!('IntersectionObserver' in window) || reduceMotion) {
            observer = {
                observe: function (el) { el.classList.add('is-visible'); }
            };
            return observer;
        }

        observer = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    runCounters(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

        return observer;
    }

    // Smooth jump for links marked data-scroll-to="<element id>". preventDefault in the
    // capture phase stops Blazor's link interception from turning the hash into a
    // navigation; propagation continues so the link's own @onclick (e.g. closing the
    // mobile menu) still runs.
    document.addEventListener('click', function (event) {
        const link = event.target.closest && event.target.closest('[data-scroll-to]');
        if (!link) return;
        const target = document.getElementById(link.dataset.scrollTo);
        if (!target) return;

        event.preventDefault();
        const reduceMotion = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    }, true);

    window.initScrollReveal = function () {
        const obs = ensureObserver();
        const targets = document.querySelectorAll(
            '.reveal:not(.is-visible), .reveal-left:not(.is-visible), ' +
            '.reveal-right:not(.is-visible), .reveal-scale:not(.is-visible)'
        );
        targets.forEach(function (el) { obs.observe(el); });
    };
})();
