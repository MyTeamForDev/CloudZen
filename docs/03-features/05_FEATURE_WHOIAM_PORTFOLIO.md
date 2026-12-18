# Spec — /whoiam recruiter portfolio

Last synced: 2026-12-18 · Status: implemented, pending visual QA

## Problem
`/whoiam` read as an SMB consultant page ("seven years", wrong LinkedIn slug). Recruiters and CTOs found no About, Skills or Services, and no sign of the AI-driven / spec-driven way of working.

## Goals
- [x] Hero says "Senior Software Engineer", claim unified to "10+ years"
- [x] About, Skills (incl. AI-Driven Development + SDD), Services sections on the page
- [x] LinkedIn URL fixed to `/in/dariemcarlos/` (whoiam.html, index.html, WhoIAm.razor)
- [x] Static og/twitter/title in `wwwroot/whoiam.html` match the page

## Non-goals
- `/services` page untouched (SMB offering)
- No new routes, services, or API changes

## Audience
Recruiters and CTOs. Primary CTA: `/contact` and resume. CloudZen and GeoFixly are proof of shipping.

## Page order
Hero → ProfileAbout (+ ProfileHighlights) → ProfileSkills → Selected work → ProfileServices → SDLCProcess → close CTA.

## Components (`Features/Profile/Components/`)
| Component | Role |
|---|---|
| ProfileAbout | 3 paragraphs + "at a glance" list; hosts ProfileHighlights |
| ProfileHighlights | Measurable results from employment history (LinkedIn); no personal-project or prototype metrics |
| ProfileHeader | Hero; 3 `HeroSignal` lines (Title + Proof) replace the old focus-area tag line |
| ProfileSkills | Capability matrix (depth + evidence), ProfileArchitecture, SDD method (4 steps), collapsed "Technologies" group rows (keyword index for ATS) |
| ProfileArchitecture | "From sign-in to authorized request": single request path as built in PL Connect, on a deep-teal panel (teal-900) with the API node emphasised. Evidence line on the API node: policies are internal (no public source), closest public code is IdentityBridge (simulated sign-in). Staged motion: nodes rise and arrows draw in sequence once, reduced-motion safe (scoped `.razor.css`). Stacks vertically on mobile. Delivery path removed (covered by the CI/CD matrix row) |
| ProfileServices | 6 outcome rows in two tracks ("Modernize what you have", "Build what you need"). Each row has one headline metric and project chips with status (Live / Delivered / In build / Reference build / Proof of concept). Metrics "~80%", "5" and "1,038" count up once when the row enters view (`scroll-reveal.js` `runCounters`; final values are in the markup, so reduced-motion users see static numbers). Sticky left column on desktop (needs `body { overflow-x: clip }` in `app.css`) with stack line, "Book a call" button, email link and a jump to the entry offer. "How we start" row of 3 steps below the tracks. The header shows a "Hire me" link only on `/whoiam` (`Header.IsWhoIAmPage`, desktop and mobile menu) that jumps to the section. The hero availability line carries a "See where I can help" link: any `[data-scroll-to="<id>"]` link smooth-scrolls to that element (`scroll-reveal.js`, capture-phase click handler, reduced-motion aware, moves focus to the target). One fixed-scope entry offer (`#entry-offer`) (one-week .NET modernization review), email + `/contact` calls to action; remote contracts only, no published rates |
| ProfileApproach | removed (orphaned) |

## SDD steps (source: author's own method)
Spec → Decide (ADRs, open questions) → Build (AI agents, small verifiable steps) → Verify (acceptance criteria, docs). Do not add steps without the author.

## Capability depth (verified against repos/docs, 2026-12-18)
| Label | Meaning | Evidence |
|---|---|---|
| In production | Real users depend on it | PL Connect (Entra ID/MSAL+PKCE, 3 roles, default-deny, audit log, Dev/Staging/Prod on IIS; internal customer work, no public source), GeoFixly (own auth, 1,038 API tests, 10 ADRs, Render + Vercel), CloudZen (GitHub Actions to Azure SWA/Functions, optional Key Vault) |
| Designed | Reference build, not deployed | IdentityBridge: Entra/Auth0/Cognito adapters; sign-in simulated, no live OIDC handshake |

Do not claim: IaC (Terraform/Bicep), deployment slots, feature flags, rollback tooling. No repo evidence. GeoFixly does not use Entra.

## Acceptance criteria
- No horizontal scroll at 390px and 1280px
- Body text contrast ≥ 4.5:1; `.reveal` content becomes visible on scroll
- No `.reveal` combined with Blazor dynamic class binding

## Open questions
- Add `AI-Driven Developer` and `Spec-Driven Development` to the LinkedIn skills list (author action)
- Metrics are from LinkedIn; re-verify if profile changes
- ProfileExperience says GeoFixly is "pre-launch"; /projects says live at geofixly.com. Author to confirm
- Resolved 2026-12-18: Azure DevOps, Service Bus and Event Hubs pills removed (no repo evidence; CloudZen ships via GitHub Actions). Messaging claim is RabbitMQ, backed by OrderProcessing-RabbitMQ-Microservices on /projects. Re-add Azure DevOps only if the author confirms real use
