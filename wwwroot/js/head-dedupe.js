// Blazor's HeadOutlet appends page tags after the static ones in index.html, so
// every SPA route would carry two descriptions, two og:title, and so on. The
// static tags stay in the file for crawlers that do not run JS (LinkedIn,
// Facebook, and shells that carry their own canonical); once the app renders, this script makes the page's tags win.
(function () {
    'use strict';

    var SELECTOR = 'meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"]';
    var head = document.head;
    var statics = [];

    function keyOf(el) {
        return el.tagName === 'LINK' ? 'canonical' : (el.getAttribute('property') || el.getAttribute('name'));
    }

    Array.prototype.forEach.call(head.querySelectorAll(SELECTOR), function (el) {
        statics.push({ el: el, key: keyOf(el), original: el.getAttribute('content') });
    });

    var DERIVED = {
        'og:title': function () { return document.title; },
        'twitter:title': function () { return document.title; },
        'og:description': function (ctx) { return ctx.description; },
        'twitter:description': function (ctx) { return ctx.description; },
        'og:url': function (ctx) { return ctx.canonical; }
    };

    function pageTagFor(key) {
        var tags = head.querySelectorAll(SELECTOR);
        for (var i = 0; i < tags.length; i++) {
            var isStatic = statics.some(function (s) { return s.el === tags[i]; });
            if (!isStatic && keyOf(tags[i]) === key) return tags[i];
        }
        return null;
    }

    function reconcile() {
        var staticDescription = statics.filter(function (s) { return s.key === 'description'; })[0];
        var pageDescription = pageTagFor('description');
        var canonical = pageTagFor('canonical') || (statics.filter(function (s) { return s.key === 'canonical'; })[0] || {}).el;
        var ctx = {
            description: pageDescription ? pageDescription.getAttribute('content') : (staticDescription && staticDescription.original),
            canonical: canonical ? canonical.getAttribute('href') : null
        };

        statics.forEach(function (s) {
            if (pageTagFor(s.key)) {
                if (s.el.parentNode) s.el.parentNode.removeChild(s.el);
                return;
            }
            if (!s.el.parentNode) head.insertBefore(s.el, head.firstChild);
            if (s.key === 'canonical') return; // href, not content: keep the static one as is
            var derive = DERIVED[s.key];
            var value = derive ? derive(ctx) : null;
            s.el.setAttribute('content', value || s.original);
        });
    }

    new MutationObserver(reconcile).observe(head, { childList: true, subtree: true });
    reconcile();
})();
