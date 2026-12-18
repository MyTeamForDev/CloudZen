---
title: Blazor WebAssembly or Blazor Server for a small business?
excerpt: Blazor WebAssembly fits most small business sites: static hosting, low cost, no live connection. Here is when Blazor Server is the better call.
lang: en
pillar: .NET
tags: [blazor, dotnet, azure]
publishedUtc: 2026-12-18
updatedUtc: 2026-12-18
status: published
aiAssisted: true
---

For most small business sites and tools, pick Blazor WebAssembly. It ships as static files, costs almost nothing to host, and keeps working when your server has a bad day. Pick Blazor Server only when the app must stay tiny on first load or must keep its logic off the user's device.

> **TL;DR**
> - WebAssembly runs in the browser and hosts as static files.
> - Server keeps a live connection per visitor and runs code on your server.
> - Sensitive work belongs behind an API in both models.

## What is the actual difference between the two?

Blazor WebAssembly downloads the .NET runtime and your app to the browser, then runs there. After the first load, navigation is instant because nothing waits on a server. Every click that changes the screen is handled by code already on the visitor's device.

Blazor Server runs your components on the server and sends UI updates over a persistent SignalR connection. The browser stays thin. Microsoft documents both in its [Blazor hosting models overview](https://learn.microsoft.com/en-us/aspnet/core/blazor/hosting-models).

The practical question is where the state lives. In WebAssembly, state sits in the visitor's browser tab. In Server, it sits in memory on your server for as long as that visitor's connection stays open. That one fact drives most of the trade-offs below.

## Which one is cheaper to run?

WebAssembly, usually. The output is static files, so a static hosting tier serves it. There is no process to keep warm and no connection count to size for. Your real cost is the small API you add for email, bookings or anything that needs a secret, and that API bills per request like any other back end.

Blazor Server needs a server holding a connection and some memory for every open visitor. Server state lives in memory per circuit, so the load follows concurrent visitors, not page views. That is fine for an internal tool with fifty users. It is a different bill for a public site with a traffic spike, because a spike means more open connections to hold, not just more requests to answer.

Price a spike rather than an average day. Check how many concurrent connections and how much memory your hosting plan allows before you commit.

## Which one loads faster?

Server wins the first load, because the browser downloads very little. It receives HTML, a small script and a connection. WebAssembly pays a one-time download of the runtime and your app, then caches it, so a return visit is usually quick.

You can shrink that download. Turn on compression for static files so the host sends Brotli or gzip, and trim the libraries you reference, since every assembly you ship goes to the browser. Publish-time trimming also removes unused framework code.

Server has a different weak spot: every click is a round trip. On a slow or unstable connection, each interaction waits on the network. A WebAssembly app keeps responding after its first load.

For a marketing site, I would still choose WebAssembly and keep the first screen light. A visitor on a weak phone connection is the case to test, not your own laptop. Throttle the browser to a slow mobile profile and test on a mid-range phone before you decide.

## Which one is safer for sensitive logic?

Neither lets you put secrets in the browser. With WebAssembly, the compiled code you ship can be downloaded and inspected. Microsoft's [Blazor WebAssembly security guidance](https://learn.microsoft.com/en-us/aspnet/core/blazor/security/webassembly/) states that the app's code can't be protected from inspection, so API keys, email credentials and payment logic belong behind your own API. With Server, the code stays on your server, but the browser still sends whatever input it likes.

Authorization follows the same rule. Hiding a menu item or a page in WebAssembly is not a permission check, because anyone can change the code running in their own browser. The check belongs in the API.

My default for small business work is the same in both models: the front end calls a small API, and the API holds the secrets, validates input, checks permissions and applies rate limits. Rate limiting matters most on public forms, because a bot can submit a contact form far faster than a person can.

## When is Blazor Server the better call?

Use this checklist. If most answers are yes, Server is a fair choice:

- The app is an internal tool behind a login, with a known and small user count.
- The smallest possible first download matters more than the delay on each click.
- The data must never reach the browser, and a separate API would only add work.
- Your hosting allows long-lived SignalR connections over WebSockets.

It does not fit a site that must work offline, or one visited by a large anonymous audience. When the connection drops, the page stops responding until it reconnects, and input can be lost if the session expires. Plan a reconnection message and keep forms short.

## What mistakes do teams make with either model?

- Treating WebAssembly as private. Anything in the app can be read, so move keys and business rules behind an API.
- Forgetting the fallback on static hosting. A visitor who opens a deep link such as /services directly needs the host to serve index.html. In Azure Static Web Apps, that is the `navigationFallback` rule in staticwebapp.config.json, covered in the [configuration reference](https://learn.microsoft.com/en-us/azure/static-web-apps/configuration).
- Scaling Server across several instances without sticky sessions. A visitor's live circuit exists on one instance only, so their requests must return to that instance.
- Choosing by the first-load number alone. Measure the whole visit: the first download, the cost of each click, and the cost of an idle connection.

## What about SEO and link previews?

Both models render in the browser or over a socket, so crawlers and social link previews may not see page content. Google can run JavaScript, but it does so in a later pass than it reads raw HTML. Most social preview bots read only the first HTML response and never run your app.

For pages where previews matter, serve a small static HTML shell with the right title, description and Open Graph image tags, and let the app load after it. That shell is a plain file, so it costs nothing extra on a static host.

If a page must be indexed with real content, a Blazor Web App can prerender on the server. That moves you toward the hybrid model in the FAQ.

## FAQ

### Can I switch later?

Yes, for most apps. Many components move between the models with few changes, so the bigger work is the data access and hosting, not the UI. Components that call JavaScript or server-only services need rework.

### Does WebAssembly work on phones?

Yes, in current mobile browsers. Test on a mid-range device and keep the first load small.

### Is there a third option?

.NET 8 added render modes to Blazor Web Apps, which let you pick Server or WebAssembly per component. The [render modes guide](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/render-modes) explains the options. It is worth a look for larger apps, but it is more to reason about than a small site needs, and it does not apply to a standalone WebAssembly project.

### What would you choose for a booking site?

WebAssembly front end plus a small API for the booking logic and email. Keep availability checks and confirmations on the server, because two visitors can try to book the same slot at the same time.

If you are also deciding what to do with an older system, read [how to modernize a legacy .NET app without a rewrite](/blog/modernize-legacy-dotnet-without-rewrite). For shipped work, see [my projects](/projects).

Planning a site or internal tool and unsure which model fits? [See how I work](/services) or [send me the details](/contact) and I will tell you what I would pick.
