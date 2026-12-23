---
title: "Azure Architecture for a Small Business Website"
excerpt: "What a small business site actually needs on Azure: hosting, a database, DNS, HTTPS, backups and monitoring, and what you can safely leave out."
lang: en
cover: /images/blog/azure-architecture-small-business-site.png
pillar: Architecture
tags: [Azure, Architecture, Small Business, Hosting]
publishedUtc: 2026-12-23
updatedUtc: 2026-12-23
status: published
aiAssisted: true
---

# Azure Architecture for a Small Business Website

Most small business sites do not need Kubernetes, a service mesh or a message bus. They need a web app that serves pages, a place to store data, a domain that resolves, HTTPS that works, backups you can restore, and enough monitoring to know when something broke. Azure can do all of that with a handful of services. The trick is not adding more. It is choosing the smallest set that still survives a bad day.

[[ADD: a short story or analogy from your own work about a site that was overbuilt or went down quietly]]

> **In short**
> - A static marketing site can run on Azure Static Web Apps or Blob Storage with a CDN for almost nothing.
> - A site with forms, logins or a database needs an App Service plus a managed database, not VMs.
> - Put DNS, HTTPS and backups in place from day one; they are cheap and painful to retrofit.
> - Add Application Insights and one alert on availability. Skip everything else until you have a reason.

## Is your site static or dynamic?

This is the first decision, and it shapes everything after it. A brochure site with five pages and a contact link does not need a server running all day. Pre-built HTML served from Azure Static Web Apps or a storage account behind a CDN is fast, cheap and hard to break.

Add a form that stores submissions, a booking calendar, a customer login or a product catalogue that changes, and you have a dynamic app. The design changes with it.

Be honest about which group you are in. Most overbuilt small business sites come from treating a brochure as an application. Write the features on one page. If the list is content pages and a form that emails you, you are close to static. If it includes accounts, payments, inventory or anything stored per user, you need a backend and a database.

Everything below assumes the second group. Where it matters, I note the static alternative.

## What are the core pieces for a dynamic site?

The baseline is four services. An Azure App Service (Linux, one plan, one or two instances) runs your web application. Azure SQL Database or Azure Database for PostgreSQL holds the data, in a small tier you scale later if needed. Azure Key Vault keeps connection strings and API keys out of source code. A storage account holds uploaded files such as images or PDFs.

The App Service should be the only thing a visitor reaches directly. Keep the database reachable from the app, not from the public internet. For a small site, firewall rules scoped to the App Service outbound addresses are usually enough. A private endpoint is the next step if your compliance needs ask for it. The networking options change over time, so check the [Azure SQL Database documentation](https://learn.microsoft.com/azure/azure-sql/database/) before you choose.

Use managed identities where you can, so the app reads secrets from Key Vault without a stored password. That removes one of the most common leaks in small projects: a connection string pasted into a config file and committed to a repository.

## How do I handle the domain, DNS and HTTPS?

Owners forget the domain and its DNS records until something breaks. Point your domain at the App Service with a custom domain binding and a managed certificate, which Azure issues and renews for you. Check that the bare domain and the www version resolve to one canonical address and that the other redirects. Otherwise search engines index duplicates.

If you put Azure Front Door or Azure CDN in front of the app, the DNS record points there instead. Front Door earns its place when visitors come from several countries, when you need a web application firewall, or when you want cached content close to users. For a local business with customers in one city, the extra layer is usually not justified yet. You can add it later without changing the app.

Enforce HTTPS only. Turn on the HTTPS-only setting on the App Service and confirm that plain HTTP redirects. A site that still serves some pages over HTTP looks unmaintained to a customer.

## How should I back up and recover the site?

Backups are where small sites fail most quietly. Azure SQL Database keeps automated backups with point-in-time restore. Retention depends on your tier, so read the setting rather than assuming it.

App Service has a backup feature for app content and settings. It needs a storage account and a schedule, and it does not replace a database backup. Put uploaded files in a storage account with soft delete on, so an accidental deletion can be undone.

Test a restore once. Restore the database to a new name, confirm the data is there, then delete the test copy. Until you do, you don't know whether the backup works or how long it takes. I have not measured restore time on a database of your size, so measure it on yours before you trust a number. Write the steps down while you do it, so the next person can follow them under pressure.

## What monitoring is worth setting up?

Turn on Application Insights for the App Service. It collects request logs, failures and slow calls with almost no setup. Then create one availability test that pings your home page and a key form page every few minutes from more than one location, with an alert email when it fails.

That single alert catches most outages that matter to a small business. The site is down, the certificate expired, or the database connection broke.

Skip the dashboard of thirty charts. Nobody reads it, and the alerts that matter get lost in the noise. Set a budget alert on the subscription too, so a runaway process or a bad scale rule tells you about cost before the invoice does.

## What can I leave out?

Most of the cost and complexity you can skip is the stuff that looks professional in a diagram. Azure Kubernetes Service, API Management, a service bus and a separate caching tier each add a moving part you have to patch, pay for and understand. A small site with a few hundred visitors a day gets nothing from them.

Add a cache only after you measure a slow query. Add a queue only when a task must run after the request returns and can tolerate retries. Add a second region only when a regional outage would cost you real money, and know that cost before you commit.

This does not fit if you run a booking platform with thousands of concurrent users, take payments at volume or hold regulated health or financial data. Those cases need a more deliberate design, and you should bring in an architect early rather than find the gaps under load.

For a typical local service business, four core services cover it. Add a CDN or Front Door only when there is a reason, keep backups with a tested restore, and set one availability alert.

Every service you add is one more thing that can break at night.

If you want a second opinion on your current setup, or help building the first version, the [services page](/services) describes how I scope that work. The [contact page](/contact) is the fastest way to start the conversation.

## FAQ

**Do I need Azure for a simple business website?**
No. A static site can run on almost any host. Azure makes sense when you need a backend, a database, or you already run other workloads on it and want one place for billing and access.

**Is App Service expensive for a small site?**
A small plan costs a fixed monthly amount that is often modest, but it runs all the time. Check the current pricing page for your region before committing, and compare it with a static host if your site does not need a server.

**Should I put a CDN in front of my site?**
Only if your visitors are spread across regions or your pages are slow for a reason you have measured. For a single local audience, start without one and add it when the data says so.

**How often should I test restoring backups?**
At least once after you set them up, and again after any significant change to the database. A backup you have never restored is a hope, not a plan.
