---
title: How do you modernize a legacy .NET app without a rewrite?
excerpt: A WebForms app moved from Active Directory logins to Entra ID in phases. The pages kept their API, and a token-size bug was the surprise that mattered most.
lang: en
cover: /images/blog/modernize-legacy-dotnet-without-rewrite.png
pillar: Modernization
tags: [dotnet, legacy, migration]
publishedUtc: 2026-12-18
updatedUtc: 2026-12-18
status: published
aiAssisted: true
---

The old login was never one thing. It was a chain from IIS to ASP.NET to SQL Server, and a filter in the middle broke it. You don't modernize a legacy .NET app with one big rewrite. You put a thin facade between the pages and the old internals, keep the public surface stable, and move one piece at a time behind it. That's how I moved a WebForms app from Active Directory logins to Entra ID.

> **In short**
> - A facade keeps the pages' public contract stable while the internals change behind it.
> - Migrate in phases, and finish each phase before you start the next.
> - Watch token size. A large groups claim can push the session cookie past its limit and start a login loop.

## Why do big rewrites fail so often?

A rewrite has to rebuild everything, even the parts nobody wrote down. The old app keeps changing while you build, so the target keeps moving, and months go by while the business sees little back.

Surprises come at the end. A rule buried in a stored procedure, or a nightly file a partner depends on, shows up on go-live day, when the numbers don't match and nothing warned you. An incremental move finds those same surprises while each one is still small.

## What did the facade look like?

The pages were the contract. About 15 pages and master pages did `new User()` and read `UserLogin`, `UserFullName`, and `UserAccessLevel`. Those names never changed. So the pages never had to know anything had moved.

Behind them, `User.cs` became a thin facade that hands work to a new `UserEntraId` class. I marked the old `ActiveDirectory` class `[Obsolete]`, and the compiler then pointed at every caller still left. I removed the last one. Then nothing touched it.

The [strangler fig pattern](https://martinfowler.com/bliki/StranglerFigApplication.html) is the name for this: new code grows around the old until the old can finally be removed.

The migration ran as nine phases on a checklist. They covered role mapping, dependency injection registration, a Microsoft Graph fallback for group lookups, replacing AD calls behind the facade, marking the old class obsolete, bug fixes, and diagnosing token claims. Roles came from group-name prefixes, and each prefix mapped to an access tier.

The wider modernization took about a year, and the move to Entra ID was one phase of it, which I handled on my own with help from one junior developer.

The old login and the new one ran side by side for three months, and no page needed an edit. That was the main thing the facade bought me.

## What broke that nobody warned me about?

The worst problem was a token that got too big. Entra ID can put a groups claim in the token. For a user in many groups, that claim is large. The session cookie carried it. Once the cookie passed the roughly 4 KB limit, sign-in stopped completing. It started again from the top. That's an authentication loop.

The fix had three parts:

1. Strip the `groups` claims in `OnSecurityTokenValidated`, so they never reach the cookie.
2. Set `SaveTokens = false`, so the raw tokens are not kept with the session.
3. Read group membership from [Microsoft Graph](https://learn.microsoft.com/en-us/graph/api/user-list-transitivememberof) once per login instead.

The [token claims reference](https://learn.microsoft.com/en-us/entra/identity-platform/id-token-claims-reference) lists what each token carries. It's the first page I'd open when a token looks too big.

Two smaller problems followed. Calling Graph from a WebForms page deadlocked on an async call. Adding `ConfigureAwait(false)` in that path fixed it. The OIDC callback path didn't match under a virtual directory, and ViewState MAC validation failed on the web farm.

## What would I do differently?

I'd measure the token and the cookie with a real user in many groups before writing the facade. I didn't. I did it after the loop appeared. The check is cheap. It catches the failure a unit test on the facade never will.

## When is a rewrite the right answer?

A rewrite is justified when nobody can explain what the system does, or when the platform can no longer run at all. Short of that, keep the app. Move it in pieces.

A third case is a system small enough that its surprises are few. Treat these as checks, not a verdict on any one app, and run them with the people who own the business rules.

## FAQ

### Can the old and new systems share a login?

Usually, yes. Each app gets its own tokens and keeps its own session. A shared identity provider such as Microsoft Entra ID sits underneath. Don't share a raw authentication cookie between .NET Framework and modern .NET. It's fragile. The two protect cookies differently.

### Why did my login loop after switching to Entra ID?

A common cause is a session cookie that grew too large, often from a groups claim on a user in many groups. Check the token size first. One way out: strip that claim and read groups from Microsoft Graph.

### Do I need to migrate the database first?

No. Keep the schema as it is at the start. Move data only after routing and deployment work. Schema changes are easier once no code depends on the old shape.

For shipped work, see [my projects](/projects).

What part of your legacy app does every change seem to touch? I do this kind of work through my [modernization services](/services), so if you have a system like this, [send me what you have](/contact) and I'll outline a first slice.
