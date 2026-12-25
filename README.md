<div align="center">

# CloudZen

**AI automation, system modernization and custom software for small businesses, delivered on a flat fee.**

![Blazor WASM](https://img.shields.io/badge/Blazor_WASM-.NET_8-512BD4?style=for-the-badge&logo=blazor&logoColor=white)
![C#](https://img.shields.io/badge/C%23-12-239120?style=for-the-badge&logo=csharp&logoColor=white)
![Azure Functions](https://img.shields.io/badge/Azure_Functions-v4_Isolated-0062AD?style=for-the-badge&logo=azurefunctions&logoColor=white)
![Azure Static Web Apps](https://img.shields.io/badge/Azure_Static_Web_Apps-CDN-0078D4?style=for-the-badge&logo=microsoftazure&logoColor=white)
![Key Vault](https://img.shields.io/badge/Key_Vault-Secrets-0078D4?style=for-the-badge&logo=microsoftazure&logoColor=white)
![App Insights](https://img.shields.io/badge/App_Insights-Telemetry-0078D4?style=for-the-badge&logo=microsoftazure&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-CDN_JIT-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-20-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Anthropic](https://img.shields.io/badge/Anthropic-Claude-D97757?style=for-the-badge&logo=anthropic&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-Workflows-EA4B71?style=for-the-badge&logo=n8n&logoColor=white)
![Brevo](https://img.shields.io/badge/Brevo-SMTP-0B996E?style=for-the-badge&logo=brevo&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-CI/CD-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![Telegram](https://img.shields.io/badge/Telegram-Bot_API-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)
![Headless Chrome](https://img.shields.io/badge/Headless_Chrome-Cover_Render-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Offline-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)
![Google Calendar](https://img.shields.io/badge/Google_Calendar-Links-4285F4?style=for-the-badge&logo=googlecalendar&logoColor=white)
![Markdown](https://img.shields.io/badge/Markdown-Markdig-000000?style=for-the-badge&logo=markdown&logoColor=white)
![Polly](https://img.shields.io/badge/Polly-Resilience-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge&logo=opensourceinitiative&logoColor=white)

[Live site](https://www.cloud-zen.net) · [Blog](https://www.cloud-zen.net/blog) · [Docs](#-documentation) · [Platform map](#-platform-map-apps-sub-applications-and-automations)

</div>

---

## 📌 What is CloudZen?

CloudZen is the digital front door of a one-person technology consultancy, and a production reference for how it builds software. It is a **Blazor WebAssembly** single-page app on **Azure Static Web Apps**, backed by a secrets-free **Azure Functions** API, and wired to AI and workflow automation.

It does five jobs at once:

| Job | How the platform does it |
|---|---|
| **Sell** | Services, mission, FAQ, case studies and a project portfolio that convert visitors into leads |
| **Qualify** | An AI chatbot (Anthropic Claude) scoped to CloudZen's business that steers visitors to a free consultation |
| **Schedule** | A booking engine with cancel and reschedule, backed by an n8n workflow and Google Calendar |
| **Publish** | A three-posts-a-week AI-assisted blog pipeline where a human merge is the only publish gate |
| **Prove** | A recruiter-ready profile page and a live codebase that shows vertical slices, Polly resilience and a security-first API |

Design principles: no secrets in the browser, every `/api/*` call validated and rate limited, one vertical slice per feature, and automation that never publishes without a human.

## 🧩 Platform Map: Apps, Sub-Applications and Automations

CloudZen is one site, but several parts run as self-contained sub-applications or unattended automations.

### Sub-applications (own route, UI, services and flow)

| Sub-app | Route | What it does | Slice / key files | Backend |
|---|---|---|---|---|
| **Landing site** | `/`, `/services`, `/services/{slug}`, `/mission`, `/faq`, `/privacy`, `/terms` | Hero, services, per-service pages, tools, case studies, feature highlights, CTA, legal and trust pages | `Features/Landing`, `Features/Legal` | Static |
| **AI Chatbot** | Floating widget on every page | Claude assistant limited to CloudZen's services; 1-2 sentence replies, always proposes a next step, converts to booking | `Features/Chat` | `/api/chat` (Anthropic) |
| **Appointment Booking** | `/contact` | Multi-step flow: calendar, time slots, time-zone picker, details, confirmation, add-to-Google-Calendar link | `Features/Booking` (`BookingContact` orchestrator) | `/api/book-appointment` (n8n) |
| **Manage Appointment** | `/manage-appointment` | Cancel or reschedule an existing booking after booking-ID and email verification | `ManageAppointmentCancel`, `ManageAppointmentReschedule` | `/api/book-appointment` (`verify`, `cancel`, `reschedule`) |
| **Contact form** | `/` and `/contact` | Short proposal form (name, one contact, need); email relayed through Brevo SMTP | `Features/Contact` | `/api/send-email` |
| **Blog** | `/blog`, `/blog/{slug}` | Markdown posts (Markdig), share bar (LinkedIn, X, email, copy link), copy-ready LinkedIn text, static OG share cards | `Features/Blog` | Static content |
| **Profile (Who I Am)** | `/whoiam` | Recruiter-ready profile: header, about, services, architecture, experience, skills, highlights, resume download | `Features/Profile` | Static + `ResumeService` |
| **Projects portfolio** | `/projects` | Case studies with filters (technology, status, type), pagination and a featured flag | `Features/Projects` | Static |
| **Tickets dashboard** | `/tickets` | Support-incident dashboard (demo data, in-memory) | `Features/Tickets` | None |

### Automation workflows

| Workflow | Trigger | What it automates | Tooling | State |
|---|---|---|---|---|
| **Blog daily draft** | Cron Mon/Wed/Fri 11:00 UTC, or manual dispatch | Picks a topic, drafts, humanizes, lints, writes LinkedIn text, builds cover art, opens a PR | GitHub Actions, Node 20 scripts, Claude Haiku | Live |
| **Cover system** | Inside the blog pipeline | 6 cover formats (stat, before-after, quote, diagram, checklist, code) rendered to OG PNG 1200x630, feed PNG 1080x1350 and a carousel PDF | Headless Chrome, `scripts/blog/cover/` | Live |
| **OG share shells** | Inside the blog pipeline | Static HTML per post plus a Static Web Apps route so LinkedIn and other crawlers get a real preview card | `og-shell.mjs` | Live |
| **Blog published alert** | After a successful SWA deploy | Telegram message with the live URL | `blog-published.yml`, Telegram Bot API | Live |
| **Draft notifications** | End of the daily run | Telegram "draft ready" (PR link) or "generation failed" (run link) | `notify.mjs` | Live |
| **Static Web Apps CI/CD** | Push to `master`, PR check | Build and deploy the Blazor WASM client | GitHub Actions, `Azure/static-web-apps-deploy` | Live |
| **Functions CI/CD** | Push to `master` touching `Api/` | Build, publish and deploy the Function App | GitHub Actions, `Azure/functions-action` | Live |
| **Booking orchestration** | `book`, `cancel`, `reschedule`, `verify` requests | Calendar events and confirmation email behind the booking proxy | n8n webhook, Google Calendar | `verify` branch documented, implementation pending |
| **Appointment reminders** | Hourly schedule | 24 h and 1 h reminders by email, WhatsApp and SMS, with duplicate-send protection | n8n, PostgreSQL | Designed, workflow inactive |

> Status reflects the repo and `docs/08-N8N/`. Booking `verify` and reminders are not live yet; do not rely on them in production.

### Cross-cutting capabilities

| Capability | Where |
|---|---|
| Rate limiting and optional circuit breaker | `Api/Shared/Services` (Polly) |
| Input validation and XSS pattern detection | `Api/Shared/Security/InputValidator` |
| Secrets from Key Vault, never in WASM | `Api/Program.cs`, `DefaultAzureCredential` |
| Telemetry with adaptive sampling | Application Insights |
| PWA and offline caching | `service-worker*.js`, `manifest.webmanifest` |
| SEO and AI discoverability | `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, OG shells |
| Motion system | `wwwroot/css/motion.css`, `wwwroot/js/scroll-reveal.js` |
| English / Spanish UI | `Common/Localization` (`ILanguageState`, `Strings.*.cs` copy), `LanguageToggle`; choice kept in `localStorage` (`cz-lang`) |
| Component convention | `.razor` markup + `.razor.cs` logic + `.razor.css` scoped styles per component |

## 🚀 Features

### Portfolio & Presentation
- [x] **Dynamic Project Showcase** - Interactive case studies with filtering by technology, status, and project type
- [x] **Professional Portfolio Page** - Comprehensive "Who I Am" section with profile header, approach, and highlighted achievements
- [x] **Animated UI Components** - Counter circles with gradient fills and smooth animations for metrics display
- [x] **Responsive Design** - Mobile-first approach with Tailwind CSS, optimized for all screen sizes
- [x] **Automation Progress Card** - Visual representation of the automation workflow on the landing page
- [x] **Mission, FAQ, Privacy and Terms pages** - Legal and trust content under `Features/Legal` and `Features/Landing`
- [x] **English / Spanish UI** - EN | ES toggle in the header, one-time Spanish suggestion for Spanish browsers, copy in per-area dictionaries (`Common/Localization/Strings.*.cs`). Blog, Privacy/Terms and `/projects` stay English

### Business Features
- [x] **Contact Form** - Short validated proposal form (name, one contact field, need); the API relays email through Brevo SMTP (MailKit)
- [x] **AI Chatbot** - Embedded assistant powered by Anthropic Claude via the `/api/chat` proxy, with server-side knowledge base, lead conversion, and abuse protection
- [x] **Resume Download** - Resume delivery from Azure Blob Storage (`ResumeService`)
- [x] **Service Offerings Display** - Dynamic service cards showcasing consulting capabilities
- [x] **Appointment Booking** - Calendar, time slots, time-zone picker and confirmation (`Features/Booking`); the `/api/book-appointment` function forwards `book`, `cancel`, `reschedule` and `verify` actions to an n8n webhook
- [x] **Manage Appointment** - `/manage-appointment` cancel and reschedule flow with booking-ID verification
- [x] **Blog** - `/blog` and `/blog/{slug}`: Markdown posts in `wwwroot/blog-content/` rendered with Markdig, LinkedIn/X/email/copy-link sharing, static OG shells for link previews (see the Blog Publishing Automation section below)
- [x] **Projects page** - `/projects` portfolio with filtering and a featured flag
- [ ] **Testimonials Section** - Client feedback display (currently disabled, ready for activation)
- [x] **Call-to-Action Components** - Strategic CTAs throughout the site for lead generation

### Technical Features
- [x] **Progressive Web App (PWA)** - Service worker enabled for offline capability and fast loading
- [x] **Component-Based Architecture** - Reusable Blazor components with clear separation of concerns
- [x] **Secure API Backend** - Email and AI chatbot operations routed through Azure Functions API with rate limiting, input validation, and token controls
- [x] **Vertical-slice architecture** - Each feature owns its `Components/`, `Models/` and `Services/` under `Features/{Feature}`; only Booking, Contact and Chat have API endpoints
- [x] **Type-Safe Event Handling** - EventCallback pattern for parent-child component communication
- [x] **Google Calendar Integration** - `GoogleCalendarUrlService` builds add-to-calendar links for confirmed bookings
- [x] **Ticket Management System** - Dashboard for tracking support incidents (demo implementation)

### Cloud & DevOps
- [x] **Azure Static Web Apps** - Automated deployment with GitHub Actions; `wwwroot/staticwebapp.config.json` holds routes, security headers and the OG shell routes for `/whoiam` and `/blog`
- [x] **Azure Blob Storage** - Cloud file storage with CORS configuration for cross-origin access
- [x] **Azure Key Vault Integration** - Secrets management via Azure Functions backend with `DefaultAzureCredential`
- [x] **CI/CD Pipeline** - Four workflows: SWA deploy, Functions deploy, blog daily draft, blog published alert
- [x] **Service Worker** - Automatic caching and offline support for enhanced performance

## 🛠️ Tech Stack

### Frontend Technologies
- [x] **Blazor WebAssembly (.NET 8, `Microsoft.AspNetCore.Components.WebAssembly` 8.0.17)** - Modern SPA framework with C# instead of JavaScript
- [x] **C# 12** - Latest language features with nullable reference types enabled
- [x] **Tailwind CSS** - Utility-first CSS framework for rapid UI development
- [x] **Markdig** (v0.41.3) - Markdown to HTML for blog posts in the WASM client
- [x] **Bootstrap Icons** (1.11.3, jsDelivr CDN with SRI) - Icon font only; Bootstrap CSS itself is not used
- [x] **IBM Plex Sans** - Web font via Google Fonts
- [x] **Vanilla JS interop modules** - `wwwroot/js/` (`anim.js`, `clipboard.js`, `scroll-reveal.js`, `timeline-observer.js`) for animation, clipboard and scroll-reveal
- [x] **PWA** - `manifest.webmanifest` + service worker (`service-worker.js` / `service-worker.published.js`) for offline caching
- [x] **Service pages** - `/services/ai-business-automation` and `/services/custom-software-development` render from one `ServiceDetail` template (`Features/Landing/Components/ServiceDetail*`, data in `ServiceDetailService`, EN/ES copy in `Strings.Services.cs`) with static SEO shells, Markdown twins and `Service` JSON-LD generated by `scripts/seo/route-shells.mjs`; `/services` cards link to them
- [x] **SEO & AI discoverability** - `sitemap.xml`, `robots.txt`, `llms.txt` / `llms-full.txt`, static Open Graph share shells (`wwwroot/blog-og/`, `whoiam.html`)
- [x] **HTML5 & CSS3** - Semantic markup and modern styling capabilities

### Cloud Infrastructure (Azure)
- [x] **Azure Static Web Apps** - Serverless hosting with global CDN distribution
- [x] **Azure Blob Storage** - Scalable object storage for resumes and file assets
- [x] **Azure Key Vault** - Centralized secrets management accessed via Functions with `DefaultAzureCredential`
- [x] **Azure Functions v4 (Isolated Worker, .NET 8)** - Serverless backend: email relay, AI chatbot proxy, and booking proxy to n8n. `Microsoft.Azure.Functions.Worker` 2.51.0, `.Sdk` 2.0.7, `.Extensions.Http.AspNetCore` 2.1.0 (ASP.NET Core integration model)
- [ ] **Azure Table Storage** - NoSQL storage for ticket/incident data
- [x] **Azure Application Insights** (`Microsoft.ApplicationInsights.WorkerService` 2.23.0) - Real-time monitoring and telemetry with adaptive sampling

### External APIs
- [x] **Anthropic Claude API** - Chatbot backend on `claude-haiku-5-5` (low effort, cached system prompt; model overridable via the `ANTHROPIC_MODEL` app setting; server-side knowledge base and system prompt). The blog generator uses `claude-haiku-5-5` by default (repo variable `BLOG_MODEL`) with a separate key and spend-capped workspace
- [x] **n8n** - Booking workflow (webhook target of `BookAppointment`). Configured via `N8N_WEBHOOK_URL` on the Function App
- [x] **Telegram Bot API** - Blog alerts (draft ready, failed, published) sent from GitHub Actions

### Backend Services & APIs
- [x] **Brevo SMTP Relay** - Transactional email delivery via MailKit/MimeKit through Azure Functions API (`sib_api_v3_sdk` 4.0.2 referenced in the API project)
- [x] **MailKit / MimeKit** (v4.18.2) - Cross-platform .NET SMTP client for secure email delivery
- [x] **Polly + Polly.RateLimiting** (v8.6.5) - Resilience and transient fault handling (rate limiting, circuit breaker)
- [x] **Azure.Extensions.AspNetCore.Configuration.Secrets** (v1.4.0) - Key Vault as a configuration provider
- [ ] **SendGrid** (v9.29.3) - Version pinned in `Directory.Packages.props` but not referenced; email goes through Brevo
- [ ] **Azure Storage SDK** - Package versions are pinned in `Directory.Packages.props` but no project references them yet; the resume is downloaded from a plain URL (`BlobStorageOptions.ResumeUrl`)
  - [ ] `Azure.Storage.Blobs` (v12.24.0)
  - [ ] `Azure.Storage.Queues` (v12.22.0)
  - [ ] `Azure.Storage.Files.Shares` (v12.22.0)
  - [ ] `Azure.Data.Tables` (v12.10.0)

### Authentication & Security
- [x] **Azure Identity** - Managed Identity and credential management (v1.18.0, Functions API only)
- [x] **Azure Key Vault Configuration** - Secure runtime configuration loading via `AddAzureKeyVault()` in Functions API
- [ ] **SAS Tokens** - Secure, time-limited access to blob storage resources
- [x] **CORS Configuration** - Cross-origin resource sharing with configurable allowed origins in Azure Functions
- [x] **Content Security Policy** - HTTP headers for XSS protection configured in `wwwroot/staticwebapp.config.json`
- [x] **Input Validation & Sanitization** - `InputValidator` with XSS pattern detection in Azure Functions API
- [x] **Rate Limiting** - Per-client fixed window rate limiting with Polly in Azure Functions API (`PollyRateLimiterService`)

### Development & Build Tools
- [x] **.NET 8 SDK** - LTS; `Directory.Packages.props` with central package management (`ManagePackageVersionsCentrally`), solution in `CloudZen.sln` / `.slnx`
- [ ] **Microsoft.Extensions.Azure** (v1.11.0) - Version pinned centrally, not referenced by any project yet
- [x] **User Secrets** - Local development secrets management (not deployed)
- [x] **Service Worker** - PWA capabilities with offline caching

### Tailwind CSS Setup & Architecture

Tailwind runs from the **CDN** (JIT in the browser), loaded in `wwwroot/index.html` with an inline `tailwind.config` block. There is no npm, PostCSS or build step.

- **Theme:** the inline config extends the palette with `teal-cyan-aqua`, the `cloudzen-*` brand colors and an Ember orange override (`orange-400` `#F0642A` is the primary CTA). Edit it in `index.html`.
- **Hybrid styling:** utilities first, then `wwwroot/css/app.css` and `wwwroot/css/motion.css` (Blazor error UI, loading progress, scroll-to-top, scroll-reveal motion), then component-scoped `.razor.css`.
- **Bootstrap** was removed to avoid specificity conflicts with Tailwind.
- **Trade-off:** the CDN script compiles CSS at runtime, ships no purge step and cannot use SRI. Acceptable for a portfolio site; move to a Tailwind CLI build if page weight or CSP hardening becomes a priority (the CSP currently has to allow the CDN script).

### Design Patterns & Principles Implemented

#### **SOLID Principles**
- [x] **Single Responsibility Principle (SRP)** 
  - [x] Each service has one reason to change (`ProjectService`, `ResumeService`, `ApiEmailService`)
  - [x] Components have single, well-defined purposes (`ProfileHeader`, `ProjectCard`)
  - [x] Models represent single entities (`ProjectInfo`, `ServiceInfo`, `TicketDto`)
- [x] **Open/Closed Principle (OCP)**
  - [x] `IEmailService` interface allows alternative email implementations without modifying existing code
  - [x] Azure Functions API extensible via configuration for different SMTP providers
  - [x] Component system supports adding features through composition, not modification
- [x] **Liskov Substitution Principle (LSP)**
  - [x] `IEmailService` implementations are interchangeable (e.g., `ApiEmailService` could be swapped for a direct provider)
  - [x] `ITicketService` implementations are interchangeable
- [x] **Interface Segregation Principle (ISP)**
  - [x] Focused interfaces (`IEmailService`, `ITicketService`, `IRateLimiterService`) with only necessary methods
  - [x] No client forced to depend on methods it doesn't use
- [x] **Dependency Inversion Principle (DIP)**
  - [x] High-level components depend on abstractions (`IEmailService`, `ITicketService`, `IRateLimiterService`), not concrete implementations
  - [x] DI container manages all dependencies via `Program.cs` registration in both client and API projects
  - [x] Services injected into components via `@inject` directive

#### **Design Patterns**
- [x] **API Gateway Pattern** - Blazor WASM delegates sensitive operations to Azure Functions API (`ApiEmailService` → `SendEmailFunction`)
- [x] **Options Pattern** - Strongly-typed configuration with `IOptions<T>` (`EmailServiceOptions`, `BookingServiceOptions`, `ChatbotOptions`, `BlobStorageOptions`, API `EmailSettings`, `RateLimitOptions`)
- [x] **Service Layer Pattern** - Business logic separation per slice (`ProjectService`, `ResumeService`, `TicketService`, `ApiEmailService`, `BookingService`, `AppointmentService`, `ChatbotService`, `BlogService`)
- [x] **Repository Pattern** - Data access abstraction for projects and services with centralized data management
- [x] **Event Callback Pattern** - Type-safe parent-child component communication in Blazor
- [x] **Scoped and typed-client services** - `IHttpClientFactory` typed clients for API-calling services (`ApiEmailService`, `ChatbotService`, `AppointmentService`, `BlogService`); scoped services for local logic; API `PollyRateLimiterService` registered in `Api/Program.cs`
- [x] **Record Pattern** - Immutable data transfer objects (`ServiceInfo` record type)
- [x] **Resilience Pattern** - Polly-based rate limiting in Azure Functions API, with an optional circuit breaker (`RateLimiting:EnableCircuitBreaker`, off by default)

#### **Advanced Techniques**
- [x] **Async/Await Pattern** - Non-blocking operations throughout (`SendEmailAsync`, `DownloadResumeAsync`)
- [x] **Managed Identity Authentication** - Azure Identity with `DefaultAzureCredential` for passwordless Azure service access
- [x] **Configuration Abstraction** - `IConfiguration` and `IOptions<T>` for environment-specific settings across both projects
- [x] **Logging Integration** - `ILogger<T>` for structured logging in services and Azure Functions
- [x] **Error Handling** - InvalidOperationException for missing configuration validation
- [x] **Null Safety** - Nullable reference types enabled project-wide (`string?`, `IEnumerable?`)
- [x] **LINQ Query Composition** - Efficient data filtering and sorting in `ProjectService`
- [x] **JavaScript Interop** - Blazor-JS communication for file downloads and animations
- [x] **Input Sanitization** - `InputValidator` with regex-based XSS pattern detection and HTML encoding
- [x] **Correlation ID Tracking** - Request tracing across Azure Functions for debugging and monitoring

### Blog Content Pipeline & Automation
- [x] **Markdown + front matter** - Posts in `wwwroot/blog-content/{slug}.md`, indexed by `index.json`, rendered client-side with Markdig
- [x] **Node.js 20** - Dependency-free ES modules in `scripts/blog/` (`pick-topic`, `generate`, `lint`, `linkedin`, `og-shell`, `notify`, `cover/`); no `package.json`, no npm install
- [x] **Anthropic Messages API (`claude-haiku-5-5`)** - Draft, voice (humanize) pass, LinkedIn text and cover spec, each gated by its own lint
- [x] **Headless Chrome** - Renders HTML cover templates to OG PNG (1200x630), feed PNG (1080x1350) and carousel PDF on the `ubuntu-latest` runner
- [x] **`node:test`** - Built-in test runner for the blog scripts (`node --test scripts/blog/*.test.mjs scripts/blog/cover/*.test.mjs`)
- [x] **Telegram Bot API** - Alerts for draft ready, failed and published
- [x] **Azure Static Web Apps routes** - Generated `staticwebapp.config.json` routes serve static share-card shells to crawlers

### DevOps & CI/CD
- [x] **GitHub Actions** - Four workflows: `azure-static-web-apps.yml` (`Azure/static-web-apps-deploy@v1`), `azure-functions.yml` (`Azure/functions-action@v1`, .NET `8.0.x`), `blog-daily.yml` (Mon/Wed/Fri cron, manual dispatch) and `blog-published.yml`; uses `actions/checkout@v4`, `setup-dotnet@v4`, `setup-node@v4`, `upload/download-artifact@v4`
- [x] **GitHub CLI (`gh`)** - Opens the daily blog draft PR from the workflow
- [ ] **Azure Static Web Apps CLI** - Local development and testing
- [ ] **Docker** - Container support for reproducible builds (optional)
- [x] **Git** - Version control with branch-based deployment strategies

### Monitoring & Analytics
- [x] **Application Insights** - Performance monitoring with adaptive sampling and QuickPulse metrics in Azure Functions API
- [ ] **Azure Monitor** - Infrastructure and application health monitoring
- [x] **Logging Framework** - `ILogger<T>` integration throughout services with structured logging
- [ ] **Custom telemetry** - Track user interactions, feature usage, and performance bottlenecks

### Resilience & Error Handling
- [ ] **Retry Logic** - No retry policy on outbound calls (Brevo, Anthropic, n8n) yet; failures return 5xx/504 to the client
- [ ] **Connection Resiliency** - Not applicable today: no database or message broker
- [ ] **Circuit Breaker** - Implemented in the rate limiter (`RateLimiting:EnableCircuitBreaker`) but disabled by default
- [ ] **Health Checks** - Continuous monitoring of dependent services (databases, message queues, APIs)
- [ ] **Graceful Degradation** - Application continues functioning when non-critical services fail
- [x] **Exception Handling** - Structured error handling with specific exception types
- [x] **Configuration Validation** - Throws `InvalidOperationException` for missing critical settings
- [x] **Timeout Management** - Configurable timeouts for HTTP clients (30s default) in Azure Functions API
- [ ] **Idempotency** - Ensures operations can be safely retried without side effects
- [x] **Polly Integration** - Rate limiting (`FixedWindowRateLimiter`) and optional circuit breaker via Polly resilience pipelines in API
- [x] **Async-safe Patterns** - All async operations properly handle cancellation and exceptions

## 📚 Documentation

Project guidance that ships with the repository:

- **[AGENTS.md](AGENTS.md)** - Architecture, component rules, security baseline and conventions for contributors and AI agents.
- **[PRODUCT.md](PRODUCT.md)** - Product positioning and audience.
- **[DESIGN.md](DESIGN.md)** - Design system: color, type, motion and component guidelines.
- **[content/blog/EDITORIAL_GUIDE.md](content/blog/EDITORIAL_GUIDE.md)** - Voice, SEO and lint rules for blog posts.
- **[.github/workflows/](.github/workflows/)** - CI/CD definitions (see [Deployment](#-deployment)).

Detailed architecture, feature, security and troubleshooting notes are kept in a local-only `docs/` folder (not published with this repository).

## ⚡ Quick Start

```bash
# Clone the repository
git clone https://github.com/MyTeamForDev/CloudZen.git

# Navigate to project
cd CloudZen

# Restore dependencies
dotnet restore

# Run Blazor WASM client
dotnet run --project CloudZen.csproj

# Run Azure Functions API (separate terminal, requires Azure Functions Core Tools)
cd Api
func start
```

## 🔐 Security First

**Important:** Blazor WebAssembly runs entirely in the browser. Never store secrets in `appsettings.json`. Sensitive operations (email, chat, booking, blog generation) go through Azure Functions or GitHub Actions, with secrets in Azure Key Vault, Function App settings or GitHub Secrets. See the security baseline in [AGENTS.md](AGENTS.md).

## 🏗️ Architecture

```mermaid
flowchart LR
    U([Visitor browser]) --> SWA["Azure Static Web Apps<br/>Blazor WASM .NET 8 + CDN"]
    SWA -. "static assets" .-> ST["blog-content/*.md<br/>blog-og/*.html<br/>llms.txt, sitemap.xml"]
    SWA -->|"/api/*"| FN

    subgraph FN["Azure Functions API (Isolated Worker, .NET 8)"]
        direction TB
        MW["Polly rate limiting +<br/>InputValidator on every endpoint"]
        F1["SendEmail"]
        F2["Chat"]
        F3["BookAppointment"]
        MW --> F1 & F2 & F3
    end

    F1 --> BR["Brevo SMTP relay<br/>(MailKit)"]
    F2 --> AN["Anthropic Claude API"]
    F3 --> N8["n8n webhook<br/>book / cancel / reschedule / verify"]
    N8 --> GC["Google Calendar + email"]
    FN --> KV["Azure Key Vault<br/>(secrets)"]
    FN --> AI["Application Insights<br/>(telemetry)"]

    GH["GitHub Actions"] -->|"push to master"| SWA
    GH -->|"push to master, Api/ changes"| FN
    GH -->|"Mon/Wed/Fri cron"| BL["Blog daily draft to PR"]
    BL -->|"human merge"| SWA
    GH --> TG["Telegram alerts"]
```

**Vertical slices:** every feature owns its components, models and services. Full-stack slices (Booking, Contact, Chat) also own an `Api/Features/{Feature}` endpoint; frontend-only slices (Landing, Profile, Projects, Tickets, Legal, Blog) ship as static content and WASM code. See [AGENTS.md](AGENTS.md) for the rules each slice follows.

## 📦 Project Structure

```
CloudZen/
├── Api/                             # Azure Functions API (CloudZen.Api)
│   ├── Features/
│   │   ├── Booking/                # BookAppointmentFunction -> n8n webhook
│   │   ├── Chat/                   # ChatFunction -> Anthropic Claude
│   │   └── Contact/                # SendEmailFunction -> Brevo SMTP
│   ├── Shared/                     # Models (rate-limit types), Security (InputValidator), Services (PollyRateLimiterService)
│   └── Program.cs                  # Functions host, DI, Key Vault, Application Insights
├── Features/                        # Vertical slices (components + models + services each)
│   ├── Blog/  Booking/  Chat/  Contact/  Landing/
│   └── Legal/  Profile/  Projects/  Tickets/
├── Common/                          # Shared components (Pagination, ScrollToTopButton, LanguageToggle, ...), Localization (EN/ES copy) and options
├── Layout/                          # MainLayout, Header, Footer
├── Pages/                           # Routable shells: Index, Contact, ManageAppointment
├── wwwroot/                         # index.html, staticwebapp.config.json (routes, headers, CSP), blog-content/, blog-og/, css/, js/, llms.txt, sitemap.xml
├── content/blog/                    # EDITORIAL_GUIDE.md, topics.yml, covers/ (cover spec JSONs)
├── scripts/blog/                    # Blog generation pipeline (Node, no dependencies) + tests; cover/ = cover templates + renderer
├── .github/workflows/               # azure-static-web-apps, azure-functions, blog-daily, blog-published
├── AGENTS.md  PRODUCT.md  DESIGN.md # Contributor, product and design guidance
└── Program.cs                       # Blazor WASM entry point and DI registrations
```

## 🚀 Deployment

GitHub Actions deploy on push to `master`:

| Workflow | Deploys | Trigger |
|---|---|---|
| `azure-static-web-apps.yml` | Blazor WASM to Azure Static Web Apps | Push to `master` |
| `azure-functions.yml` | `Api/` to the Azure Function App | Push to `master` when `Api/` changes |
| `blog-daily.yml` | Opens a draft blog PR (no deploy) | Cron Mon/Wed/Fri 11:00 UTC or manual |
| `blog-published.yml` | Telegram alert with the live URL | After a successful SWA deploy |

Required configuration (never in the WASM client):
- **Function App settings / Key Vault:** `BREVO_SMTP_KEY` (email), `ANTHROPIC_API_KEY` (chat), `N8N_WEBHOOK_URL` (booking).
- **GitHub Secrets:** deploy tokens, `ANTHROPIC_BLOG_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`; variable `BLOG_MODEL`.
- **Client `appsettings.Production.json`:** public API base URLs only (for example `BookingService:ApiBaseUrl`).

## 📊 Project Highlights

### Architecture & Design Excellence
- [x] **90% code reduction** in the WhoIAm page through component decomposition into `Profile*` components
- [x] **20+ reusable Blazor components** with single responsibility principle
  - [x] Profile components: `ProfileHeader`, `ProfileAbout`, `ProfileExperience`, `ProfileHighlights`, `ProfileSkills`, `ProfileServices`, `ProfileArchitecture`, `WhoIAm`
  - [x] Project components: `ProjectsPage`, `ProjectCard`, `ProjectFilter`
  - [x] Landing components: `Services`, `CaseStudies`, `FeaturesShowcase`, `ToolsOverview`, `Mission`, `Testimonials`, `CTA`, `HeroWarmTealWash`
  - [x] Layout components: `MainLayout`, `Header`, `Footer`
  - [x] Common components: `AnimatedCounterCircle`, `AutomationProgressCard`, `Pagination`, `ScrollToTopButton`
  - [x] Booking components: `BookingCalendar`, `BookingTimeSlots`, `BookingTimeZonePicker`, `BookingDetailsForm`, `BookingConfirmation`, `ManageAppointmentCancel`, `ManageAppointmentReschedule`
  - [x] Blog and chat components: `BlogIndex`, `BlogPostPage`, `PostCard`, `ShareBar`, `CloudZenChatbot`
- [x] **Component-based architecture** enabling 85% code reusability across pages
- [x] **Centralized business logic** with dedicated service layer
  - [x] `ProjectService` - Portfolio project management and filtering
  - [x] `ServiceOfferingsService` - Service offerings shown on the landing page
  - [x] `ResumeService` - Azure Blob integration for document delivery
  - [x] `ApiEmailService` - Secure email via Azure Functions API backend
  - [x] `TicketService` - Support incident tracking
  - [x] `GoogleCalendarUrlService` - Add-to-calendar links
  - [x] `BookingService` / `AppointmentService` - Booking UI state and calls to `/api/book-appointment`
  - [x] `ChatbotService` / `BlogService` - Chat proxy client; blog index and post loader

### Cloud-Native Implementation
- [x] **Serverless architecture** with Azure Static Web Apps + Azure Functions (Isolated Worker)
- [x] **Automated deployments** via GitHub Actions CI/CD (separate workflows for WASM and Functions)
- [ ] **Global CDN distribution** for sub-100ms page loads worldwide
- [ ] **Auto-scaling infrastructure** handling traffic spikes without manual intervention
- [x] **Secure secrets management** with Azure Key Vault integration in Azure Functions API
- [x] **CORS-enabled** Azure Functions API with configurable allowed origins
- [x] **PWA capabilities** with service worker for offline functionality

### User Experience & Performance
- [x] **Type-safe filtering** with EventCallback pattern for real-time project filtering
- [x] **Animated UI elements** including gradient counters and smooth transitions
- [x] **Mobile-first responsive design** - Optimized for 320px to 4K displays
- [x] **Accessibility compliance** with semantic HTML and ARIA labels
- [x] **Fast repeat visits** - Service worker caches app assets
- [x] **Interactive automation progress card** with state management

### Security & Best Practices
- [x] **API-first security** - Sensitive operations (email, secrets) handled by Azure Functions backend, never in client
- [x] **SOLID principles** applied across all services and components for maintainability
- [x] **Dependency injection** throughout the application for testability and loose coupling
- [x] **Interface-driven design** (`IEmailService`, `ITicketService`, `IRateLimiterService`) for flexibility and testing
- [x] **Nullable reference types** enabled project-wide
- [x] **Environment-based configuration** separating development, staging, and production settings
- [ ] **SAS token authentication** for secure, time-limited public blob access
- [x] **CSP headers** and security-first static web app configuration preventing XSS attacks
- [x] **API key rotation** support with zero-downtime provider switching via configuration
- [x] **Validation at boundaries** - Input validation in contact form and API (`InputValidator` with XSS pattern detection)
- [x] **Encapsulation** - Private fields with public property accessors (e.g., `ResumeService.ResumeBlobUrl`)
- [x] **Immutable data models** using C# records for thread-safe data transfer (`ServiceInfo`)
- [x] **Async-first design** - All I/O operations use async/await for scalability
- [x] **Resilience patterns** - Polly-based rate limiting (optional circuit breaker, off by default) in Azure Functions API
- [x] **Configuration validation** - Exception throwing for missing critical configuration values

### Business Value Delivered
- [x] **Professional portfolio** showcasing 8+ real-world projects with measurable results
- [x] **Lead generation** via strategic CTAs, validated contact form, and AI chatbot with 5-question conversation cap
- [x] **AI-powered chatbot** converting website visitors to consultation leads with knowledge-base-driven responses
- [x] **Automated email delivery** with Brevo SMTP relay via secure Azure Functions API backend
- [x] **Resume distribution** with download tracking and blob analytics
- [x] **Client onboarding** streamlined with Google Calendar integration
- [x] **Support dashboard** for incident tracking and response time monitoring

### Development Quality
- [x] **Clean Architecture** principles with clear layer separation
- [x] **SOLID principles** applied to service implementations
- [x] **Comprehensive documentation** with inline XML comments and README guides
- [x] **Git workflow** with feature branches and protected master
- [x] **Code organization** following ASP.NET Core conventions
- [ ] **Scalable structure** ready for feature expansion (testimonials, blog, admin panel)

### Technical Innovations
- [x] **Dynamic case study selection** - Automatically surfaces top 3 customer projects with LINQ filtering
- [x] **Business-friendly jargon translation** - Converts technical terms for non-technical audiences in real-time
- [x] **Gradient color interpolation** - Mathematical color transitions for animated counters using RGB calculations
- [x] **Event-driven architecture** - Loose coupling between UI and business logic via EventCallback pattern
- [x] **Secure email pipeline** - Client → Azure Functions API → Brevo SMTP relay with rate limiting and input validation
- [x] **AI chatbot pipeline** - Blazor WASM → Azure Functions → Anthropic Claude API with token controls, history trimming, and response truncation
- [x] **Multi-layer abuse prevention** - Client-side conversation cap + API rate limiting + input validation + system prompt hardening
- [x] **SPA with SEO optimization** - Static Web Apps routing and fallback for search engine visibility (`wwwroot/staticwebapp.config.json`)
- [ ] **Retry mechanisms** - Implemented in side projects (RabbitMQ connection resiliency, SSIS retry logic)
- [x] **Circuit breaker patterns** - Polly-based circuit breaker in Azure Functions rate limiter service
- [ ] **Health monitoring** - Integrated health checks for distributed systems (RabbitMQ, Azure Functions)
- [ ] **Idempotent message processing** - Duplicate prevention in event-driven systems
- [x] **Rate limiting** - Per-client fixed window rate limiting with Polly in Azure Functions API
- [ ] **CQRS pattern** - Command-Query Responsibility Segregation with MediatR in microservices
- [ ] **Caching strategies** - In-memory and distributed caching for performance optimization
- [ ] **Delta-based ETL processing** - 70% runtime reduction through intelligent data extraction
- [x] **Managed Identity preference** - `DefaultAzureCredential` for passwordless Azure service access

## ✍️ Blog Publishing Automation

One draft on each of Mon, Wed and Fri, generated by the Anthropic API inside GitHub Actions. **A human merge is the only publish gate**: nothing goes live unreviewed. No new `Api/` endpoint and no extra hosting: the pipeline is GitHub Actions + dependency-free Node scripts in `scripts/blog/`.

### Workflow

```mermaid
flowchart TD
    T(["Cron Mon/Wed/Fri 11:00 UTC<br/>or manual dispatch"]) --> P["pick-topic.mjs<br/>pillar rotates across slots, skips covered ideas"]
    P --> G["generate.mjs<br/>draft, humanize voice, 1 repair pass"]
    G --> LI{"lint.mjs<br/>hard gate"}
    LI -->|pass| NX["Post ready"]
    LI -->|fail| NW["Draft PR with needs-work label"]
    NX --> LK["linkedin.mjs<br/>LinkedIn text + own lint<br/>never blocks the post"]
    NW --> LK
    LK --> CV["cover/<br/>6 formats, spec JSON + lint<br/>never blocks the post"]
    CV --> RN["cover/render.mjs<br/>headless Chrome: OG PNG, feed PNG, carousel PDF"]
    RN --> OG["og-shell.mjs<br/>share-card shell + SWA route"]
    OG --> PR["Branch blog/draft-YYYY-MM-DD<br/>PR to master, label blog-draft"]
    PR --> NT["notify.mjs<br/>Telegram: draft ready or FAILED"]
    NT --> H{{"Owner review, about 5 min<br/>fill ADD slots, then merge"}}
    H -->|merge = publish| D["Azure Static Web Apps<br/>CI/CD deploy"]
    D --> PUB["blog-published.yml<br/>Telegram: live URL"]

    classDef gate fill:#fde8df,stroke:#F0642A,color:#1a1a1a
    classDef ok fill:#e6f6f4,stroke:#0f9d8f,color:#1a1a1a
    class LI,H gate
    class D,PUB ok
```

| Guard | Behavior |
|---|---|
| Human gate | Merge = publish. Bot never merges or posts to LinkedIn |
| No invented experience | No `angle` input = draft carries `[[ADD: ...]]` slots = lint fails = `needs-work` |
| Idempotent | One branch per UTC date; a re-run exits with a notice |
| Bounded failure | 120 s timeout, 3 attempts with backoff on 429/5xx; failure writes nothing |
| Cost cap | Dedicated Anthropic workspace with a monthly hard cap; the key is used by nothing else |
| Secrets | `ANTHROPIC_BLOG_KEY`, `TELEGRAM_*` in GitHub Secrets only; model chosen via repo variable `BLOG_MODEL` |

**Cover image (optional, per post):** put a 1200x630 PNG at `wwwroot/images/blog/{slug}.png`.
- `og-shell.mjs` uses it as `og:image` / `twitter:image` when the file exists, otherwise falls back to `/images/whoiam-og.jpg`.
- The post page shows it only if the post's front matter has `cover: /images/blog/{slug}.png` (site-relative path; anything else is ignored). Today only `what-to-automate-first-small-business` has one.
- Crawlers read the shell, browsers read the WASM page, so after changing a cover refresh LinkedIn Post Inspector and hard-reload (the PWA service worker caches `index.html`).

**LinkedIn text:** the "Copy post text" button on a post copies `wwwroot/blog-content/{slug}.linkedin.txt` as HTML (LinkedIn drops blank lines from plain-text pastes); without that file it copies title + excerpt. Edit the generated file in the draft PR.

**Run locally:** `node --test scripts/blog/*.test.mjs` · lint one file: `node scripts/blog/lint.mjs wwwroot/blog-content/<slug>.md` · build a shell and route for an existing post: `node scripts/blog/og-shell.mjs <slug>`.

### Scalability: when to move beyond GitHub Actions

Current design is deliberately the cheapest thing that works: three posts per week, one author, ~3 model calls per post, Actions minutes and Telegram are free at this volume. Each rung below adds cost and maintenance, so climb only when its trigger is real.

| Stage | Trigger to move | Tooling | Build cost | Run + upkeep cost | Main risk |
|---|---|---|---|---|---|
| **0. Now: Actions + scripts** | n/a | GitHub Actions, Node, Telegram | Done | Model tokens only (capped); ~0 upkeep beyond prompt tuning | Single author, PR-review bound |
| **1. Harden in place** | First quality or reliability misses | Add metrics log per run (tokens, lint result, edit time), repo-variable kill switch, weekly cost check | Hours | Near zero | None; do this first |
| **2. n8n for orchestration** | Need multi-channel fan-out (LinkedIn draft, newsletter, Slack approval buttons), non-code editors, or event triggers (RSS, issue labels) | n8n (self-host on a small VM, or n8n Cloud) calling the same scripts or the Anthropic API, GitHub API for the PR | 1-3 days | VM or subscription, plus patching, backups, credential rotation and one more system to monitor | Logic splits between repo and n8n; secrets in two places |
| **3. AI agent (Claude Agent SDK / managed agent)** | Topic research and sourcing from live signals (HN, dev.to, GitHub trending), or multi-step editing that fixed passes cannot do | Agent with tools: web fetch, repo read/write, lint as a tool; still opens a PR | 1-2 weeks | Higher and variable token spend (loops), eval set to keep quality stable | Non-determinism, runaway cost, subtle fabrication; needs hard budgets and the same human gate |
| **4. Multi-author / multi-site** | More than one author or brand | Headless CMS or queue (Azure Storage Queue / Service Bus) plus a worker | Weeks | Infra plus on-call | Over-engineering at current volume |

**Recommendation:** stay on stage 0-1 until a trigger fires. Prefer n8n only for *fan-out around* the post (notifications, repurposing, approvals); keep generation, lint and the merge gate in the repo, where they are versioned, tested and reviewable. Add an agent only for the research step, behind the same lint and human merge, with a hard token budget. Never auto-publish.

**Review metrics before scaling** (spec rollout step 3): drafts needing rework, minutes of edit time per post, lint failure rate, cost per published post, LinkedIn clicks.

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 👤 Author

**Dariem C. Macias**  
Principal Consultant, CloudZen Inc.  
[LinkedIn](https://www.linkedin.com/in/dariemcmacias) | [GitHub](https://github.com/dariemcarlosdev)