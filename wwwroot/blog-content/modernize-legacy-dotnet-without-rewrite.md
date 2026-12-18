---
title: How do you modernize a legacy .NET app without a rewrite?
excerpt: Replace a legacy .NET app piece by piece instead of all at once. The strangler fig approach keeps the business running while each part moves to modern .NET.
lang: en
pillar: Modernization
tags: [dotnet, legacy, migration]
publishedUtc: 2026-12-11
updatedUtc: 2026-12-18
status: published
aiAssisted: true
---

Do not rewrite it in one go. Put a thin layer in front of the old system, move one capability at a time behind that layer, and retire the old code as each piece proves itself. This is the strangler fig pattern, and it is the least risky way to leave an aging .NET Framework app.

> **TL;DR**
> - Big-bang rewrites stall because the business cannot pause.
> - Route traffic through a facade, then move one slice at a time.
> - Start with the part that hurts most and is easiest to isolate.

## Why do big rewrites fail so often?

A rewrite has to rebuild every behavior the old system has, including the ones nobody remembers writing down. Meanwhile the old app keeps changing, so the target moves. The business sees cost for months and no result.

Big rewrites also hide their surprises until the end. A discount rule buried in a stored procedure, or a nightly file that a partner depends on, only shows up when the new system goes live and the numbers do not match. An incremental move finds those surprises while each one is still small.

An incremental move reverses that. Every step ships something, and you can stop after any step with a system that works.

## What is the strangler fig pattern?

It is a migration approach where new functionality grows around the old system until the old system can be switched off. The name comes from a fig that grows around a host tree and eventually replaces it. Martin Fowler popularized the term in 2004, and Microsoft describes the pattern in the [Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig).

In practice you place a routing layer, such as a reverse proxy or an API gateway, in front of the old app. Requests for migrated features go to the new service. Everything else still reaches the old one.

For ASP.NET Core, YARP (Yet Another Reverse Proxy) is Microsoft's reverse proxy library, and its routes live in configuration. That keeps the facade easy to change without touching business code. Keep it that way. A facade that starts making business decisions becomes a third system you have to maintain.

## Where do I start?

Pick a slice with three traits: it hurts today, it has clear edges, and a failure is recoverable.

1. Reports and read-only screens are often a good first slice. They have no write risk.
2. Integrations, such as emails or file exports, are next. They are easy to isolate behind an API.
3. Core transactions come last, once the routing and deployment path is proven.

If two candidates look equal, choose the one with fewer write paths. A simple score helps. Give each candidate one point per trait, and start with the highest total.

## What does the technical path look like?

Microsoft's [porting guidance](https://learn.microsoft.com/en-us/dotnet/core/porting/) covers moving from .NET Framework to modern .NET. Before moving code, I would check four things:

| Check | Why it matters |
| --- | --- |
| Dependencies | A library with no modern .NET version blocks the move |
| Windows-only APIs | They need replacing or isolating. System.Drawing.Common, for example, only works on Windows in modern .NET |
| Web Forms and WCF hosting | Web Forms does not run on modern .NET, and WCF service hosting is not included, so those screens and services are rewritten or wrapped |
| Configuration | web.config settings and machine-level secrets need a new home, such as appsettings.json and environment variables |

Microsoft's .NET Upgrade Assistant and the .NET Portability Analyzer can flag the first two rows before you move any code. Run them on a branch, then review the report with the slice owner, since the tools cannot see your business rules.

If tests do not exist, write a few around the slice you are about to move. Characterization tests that record what the old code does are enough. The term comes from Michael Feathers' book *Working Effectively with Legacy Code*. The goal is not to prove the old code is correct. The goal is to prove the new code behaves the same way, strange parts included, until someone decides otherwise.

## How do I keep both systems consistent?

Keep one source of truth for data at any time. The simplest setup is both systems reading the same database during the transition, with only one of them allowed to write to a given table. Write down the owner of each table. A shared spreadsheet is enough, but it has to exist. Moving the data is its own step, and a late one.

Keep session state out of process. In-process session state lives inside one worker and disappears when that process recycles. Once two apps sit behind one proxy, that loss shows up quickly as users getting logged out or losing their place.

## What mistakes should I avoid?

These are the errors I would watch for first:

- Moving code and data in the same slice. Two unknowns at once make failures hard to trace.
- Letting both systems write one table. Pick one owner per table and enforce it in code, not in memory.
- Putting business rules in the facade. It turns a router into a third system nobody owns.
- Calling a slice done at deploy time. Done means the old path is switched off or has a dated retirement plan. Otherwise you run both systems forever.
- Skipping the rollback path. Keep the routing rule reversible, so traffic can return to the old route quickly.

## When is a rewrite the right answer?

A rewrite makes sense when the old system is small, well understood, and nobody depends on its odd behavior. It also makes sense when the platform itself is gone and nothing can be run. That is rarer than people expect.

Use this short checklist before you commit:

- One team can explain the whole system from memory or from current documentation.
- Tests or recorded behavior cover the main paths.
- No partner or report depends on undocumented edge cases.
- The old platform cannot be kept running at all.

If any of the first three is false, go incremental.

## FAQ

### How long does an incremental migration take?

It depends on size and test coverage. Plan in slices, and judge the schedule by the first slice, not by an estimate for the whole. The first slice shows how long routing, deployment, and testing really take in your environment.

### Do I need to move to the cloud at the same time?

No. Moving hosting and moving code are separate risks. Doing them in separate steps makes problems easier to trace.

### Can the old and new systems share a login?

Usually yes, through a shared identity provider such as Microsoft Entra ID, where each app receives its own tokens. Sharing a raw authentication cookie between .NET Framework and modern .NET is fragile, because the two protect cookies differently. Plan this early, since it touches every slice.

### Do I need to migrate the database first?

No. Keep the schema as it is at the start, and move data only after the routing and deployment path work. Schema changes are easier once no code depends on the old shape.

If the first step is a hosting choice for the new pieces, see [Blazor WebAssembly or Blazor Server](/blog/blazor-wasm-vs-server-small-business). For shipped work, see [my projects](/projects).

Running an app that is getting harder to change? [Look at my modernization work](/services) or [tell me what you have](/contact), and I will outline a first slice.
