#  CloudZen

A modern Blazor WebAssembly portfolio and consulting showcase built with .NET 8, demonstrating expertise in building scalable, secure cloud applications with Azure integration.

## 🚀 Features

### Portfolio & Presentation
- [x] **Dynamic Project Showcase** - Interactive case studies with filtering by technology, status, and project type
- [x] **Professional Portfolio Page** - Comprehensive "Who I Am" section with profile header, approach, and highlighted achievements
- [x] **Animated UI Components** - Counter circles with gradient fills and smooth animations for metrics display
- [x] **Responsive Design** - Mobile-first approach with Tailwind CSS, optimized for all screen sizes
- [x] **Automation Progress Card** - Visual representation of the automation workflow on the landing page
- [x] **Mission, FAQ, Privacy and Terms pages** - Legal and trust content under `Features/Legal` and `Features/Landing`

### Business Features
- [x] **Contact Form** - Validated contact form; the API relays email through Brevo SMTP (MailKit)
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
- [x] **Anthropic Claude API** - Chatbot backend on `claude-sonnet-5-5` (server-side knowledge base and system prompt). The blog generator uses `claude-haiku-5-5` by default (repo variable `BLOG_MODEL`) with a separate key and spend-capped workspace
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
- [x] **GitHub Actions** - Four workflows: `azure-static-web-apps.yml` (`Azure/static-web-apps-deploy@v1`), `azure-functions.yml` (`Azure/functions-action@v1`, .NET `8.0.x`), `blog-daily.yml` (weekday cron, manual dispatch) and `blog-published.yml`; uses `actions/checkout@v4`, `setup-dotnet@v4`, `setup-node@v4`, `upload/download-artifact@v4`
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

```
Browser ── Blazor WASM (.NET 8, Azure Static Web Apps, CDN)
              │   static assets: blog-content/*.md, blog-og/*.html (OG shells), llms.txt, sitemap.xml
              │
              └─ /api/*  ──→  Azure Functions API (Isolated Worker, .NET 8)
                               ├─ SendEmail       ──→ Brevo SMTP relay (MailKit)
                               ├─ Chat            ──→ Anthropic Claude API
                               ├─ BookAppointment ──→ n8n webhook (book / cancel / reschedule / verify)
                               ├─ Azure Key Vault (secrets), Application Insights (telemetry)
                               └─ Polly rate limiting + InputValidator on every endpoint

GitHub Actions
   ├─ Azure Static Web Apps CI/CD  (push to master → WASM deploy)
   ├─ Deploy Azure Function        (push to master, Api/ changes)
   └─ Blog daily draft → PR → merge → deploy → Blog published alert (Telegram)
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
├── Common/                          # Shared components (Pagination, ScrollToTopButton, ...) and options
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
| `blog-daily.yml` | Opens a draft blog PR (no deploy) | Cron Mon-Fri 11:00 UTC or manual |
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

One draft per weekday, generated by the Anthropic API inside GitHub Actions. **A human merge is the only publish gate**: nothing goes live unreviewed. No new `Api/` endpoint and no extra hosting: the pipeline is GitHub Actions + dependency-free Node scripts in `scripts/blog/`.

### Workflow

```
cron Mon-Fri 11:00 UTC  (or manual dispatch: topic, angle, pillar, dry_run)
  │
  ├─ pick-topic.mjs    pillar by weekday from content/blog/topics.yml; skips ideas already covered
  ├─ generate.mjs      draft → humanize (voice) → lint → 1 repair pass (fixable failures only)
  ├─ lint.mjs          hard gate: length, "In short" box, FAQ, links, no emoji, no invented experience
  ├─ linkedin.mjs      LinkedIn text for the post (Haiku, voice samples) → {slug}.linkedin.txt, own lint (hook, 1-3 hashtags, closing question, no URL); never blocks the post
  ├─ cover/            cover spec JSON (Haiku, 6 formats: stat, before-after, quote, diagram, checklist, code; no repeat within 2 posts; light theme every 5th) → content/blog/covers/{slug}.json, own lint (no invented numbers); never blocks the post
  ├─ cover/render.mjs  headless Chrome → OG PNG 1200x630, feed PNG 1080x1350, carousel PDF (wwwroot/images/blog/) + `cover:` in the post; render failure keeps the default card
  ├─ og-shell.mjs      static share-card shell wwwroot/blog-og/{slug}.html + SWA route for crawlers
  ├─ branch blog/draft-YYYY-MM-DD → {slug}.md + {slug}.linkedin.txt + cover spec/images + index.json + shell + staticwebapp.config.json → PR to master (label blog-draft)
  │     lint fail → draft PR + needs-work label (LinkedIn lint misses are listed in the PR body)
  ├─ notify.mjs        Telegram: "draft ready" (PR link) or "generation FAILED" (run link)
  │
  ▼  Owner (~5 min): read, replace [[ADD: ...]] slots with real experience, merge
  │
  ├─ Azure Static Web Apps CI/CD deploys on merge to master
  └─ blog-published.yml → Telegram: live URL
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

Current design is deliberately the cheapest thing that works: one post per weekday, one author, ~3 model calls per post, Actions minutes and Telegram are free at this volume. Each rung below adds cost and maintenance, so climb only when its trigger is real.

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