---
title: Blazor WebAssembly or Blazor Server for a small business?
excerpt: Blazor WebAssembly fits most small business sites: static hosting, low cost, no live connection. Here is when Blazor Server is the better call.
lang: en
cover: /images/blog/blazor-wasm-vs-server-small-business.png
pillar: .NET
tags: [blazor, dotnet, azure]
publishedUtc: 2026-12-18
updatedUtc: 2026-12-18
status: published
aiAssisted: true
---

I build my own site, CloudZen, with Blazor WebAssembly. It runs on Azure Static Web Apps, and a small Azure Functions API sits behind it for the work that needs a secret: email, chat and bookings. I picked WebAssembly because it is static and cheap. For most small business sites and tools, I would make the same call. Pick Blazor Server only when the app must stay tiny on first load or keep its logic off the user's device.

Two gaps to be clear about. I haven't measured hosting cost or load time for CloudZen yet, so nothing below is a benchmark. I have also never shipped a Blazor Server app. The Server side of this comparison comes from Microsoft's documentation, not from running one.

> **In short**
> - WebAssembly runs in the browser and hosts as static files.
> - Server keeps a live connection per visitor and runs code on your server.
> - Sensitive work belongs behind an API in both models.

## What is the actual difference between the two?

Blazor WebAssembly downloads the .NET runtime and your app to the browser, then runs there. After the first load, navigation is quick because nothing waits on a server. Every click that changes the screen is handled by code already on the visitor's device.

Blazor Server runs your components on the server and sends UI updates over a persistent SignalR connection. The browser stays thin. Microsoft documents both models in its [Blazor hosting models overview](https://learn.microsoft.com/en-us/aspnet/core/blazor/hosting-models).

The practical question is where the state lives. In WebAssembly, state sits in the visitor's browser tab. In Server, it sits in memory on your server for as long as that visitor's connection stays open. That one fact drives most of the trade-offs below.

## Which one is cheaper to run?

WebAssembly, usually. The output is static files, so a static hosting tier can serve them. There is no process to keep warm and no connection count to plan for. The real cost is the small API behind the site for email, bookings and anything that needs a secret. That API bills per request, like any other back end.

Blazor Server works differently. Picture a phone line you keep open for every visitor. The line lets the other side answer instantly, but you pay for each line that stays open, whether or not anyone is talking. Every open visitor holds a connection and some memory on your server, so the load follows concurrent visitors, not page views.

That is fine for an internal tool used by a known group of staff, where the number of open lines stays small and predictable. For a public site with a traffic spike, you get more open lines to hold and more requests to answer, both at the same moment, and the bill follows the lines.

Price a spike, not an average day. Check how many concurrent connections and how much memory your hosting plan allows before you commit.

## Which one loads faster?

Server wins the first load. The browser downloads very little. It receives HTML, a small script and a connection. WebAssembly pays a one-time download of the runtime and your app, then caches it, so a return visit is usually quick.

You can shrink that download. Turn on compression for static files so the host sends Brotli or gzip. Trim the libraries you reference, since every assembly you ship goes to the browser. Publish-time trimming also removes unused framework code.

Server has a different weak spot. Every click is a round trip, so on a slow or unstable connection each interaction waits on the network. A WebAssembly app keeps responding after its first load.

For a marketing site, I would still choose WebAssembly and keep the first screen light. Test the case that matters. Throttle the browser to a slow mobile profile, then try the site on a mid-range phone, not on a laptop on office Wi-Fi.

## Which one is safer for sensitive logic?

Neither model lets you put secrets in the browser. With WebAssembly, the compiled code you ship can be downloaded and inspected. Microsoft's [Blazor WebAssembly security guidance](https://learn.microsoft.com/en-us/aspnet/core/blazor/security/webassembly/) makes the same point: the app's code can't be protected from inspection. So API keys, email credentials and payment logic belong behind your own API. With Server, the code stays on your server, but the browser still sends whatever input it likes.

Authorization follows the same rule. Hiding a menu item or a page in WebAssembly is not a permission check. Anyone can change the code running in their own browser. The check belongs in the API.

CloudZen works this way. The front end calls a small Functions API, and the API holds the secrets for email, chat and booking. Rate limiting matters most on public forms, because a bot can submit a contact form far faster than a person can.

## When is Blazor Server the better call?

Use this checklist. If most answers are yes, Server is a fair choice:

- The app is an internal tool behind a login, with a known and small user count.
- The smallest possible first download matters more than the delay on each click.
- The data must never reach the browser, and a separate API would only add work.
- Your hosting allows long-lived SignalR connections over WebSockets.

It does not fit a site that must work offline, or one visited by a large anonymous audience. When the connection drops, the page stops responding until it reconnects. Input can be lost if the session expires. Plan a reconnection message and keep forms short.

## What mistakes do teams make with either model?

- Treating WebAssembly as private. Anything in the app can be read, so move keys and business rules behind an API.
- Forgetting the fallback on static hosting. A visitor who opens a deep link such as /services directly needs the host to serve index.html. In Azure Static Web Apps, that is the `navigationFallback` rule in staticwebapp.config.json, covered in the [configuration reference](https://learn.microsoft.com/en-us/azure/static-web-apps/configuration).
- Scaling Server across several instances without sticky sessions. A visitor's live circuit exists on one instance only, so their requests must return to that instance.
- Choosing by the first-load number alone. Measure the whole visit: the first download, the cost of each click, and the cost of an idle connection.

## What about SEO and link previews?

Both models render in the browser or over a socket, so crawlers and social link previews may not see page content. Google can run JavaScript, but it does so in a later pass than it reads raw HTML. Most social preview bots read only the first HTML response and never run your app.

I hit this on CloudZen with LinkedIn. Its preview bot reads only the first HTML response, so it never sees what the app would render. The fix was a small static HTML shell for each page that needs a preview. Each shell carries the right title, description and Open Graph tags, and the Blazor app loads after it.

If a page must be indexed with real content, a Blazor Web App can prerender on the server. That moves you toward the hybrid model in the FAQ.

## FAQ

### Can I switch later?

Yes, for most apps. Many components move between the models with few changes, so the bigger work is the data access and hosting, not the UI. Components that call JavaScript or server-only services need rework.

### Does WebAssembly work on phones?

Yes, in current mobile browsers. Test on a mid-range device and keep the first load small.

### Is there a third option?

.NET 8 added render modes to Blazor Web Apps, which let you pick Server or WebAssembly per component. The [render modes guide](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/render-modes) explains the options. It is more to reason about than a small site needs, and it does not apply to a standalone WebAssembly project.

### What would you choose for a booking site?

The same shape as CloudZen: a WebAssembly front end plus a small Functions API for the booking logic and email. Keep availability checks and confirmations on the server, because two visitors can try to book the same slot at the same time.

If you are also deciding what to do with an older system, read [how to modernize a legacy .NET app without a rewrite](/blog/modernize-legacy-dotnet-without-rewrite). For shipped work, see [my projects](/projects).

Planning a site or internal tool and unsure which model fits? [See how I work](/services) or [send me the details](/contact) and I will tell you what I would pick.

Are you leaning toward WebAssembly or Server for your project?
