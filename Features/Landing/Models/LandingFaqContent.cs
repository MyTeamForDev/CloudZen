namespace CloudZen.Features.Landing.Models;

/// <summary>
/// Visible FAQ for the home and services pages.
/// Must stay word-for-word in sync with the "faq" arrays for "/" and "/services" in
/// scripts/seo/routes.json: those feed the FAQPage JSON-LD in the static shells, and
/// the structured data has to match what visitors can read.
/// </summary>
public static class LandingFaqContent
{
    public static IReadOnlyList<FaqEntry> Home { get; } =
    [
        new("What does CloudZen do?", "CloudZen is a Miami-based consultancy that offers AI automation, system modernization and custom software development for small businesses, under flat-fee project pricing."),
        new("Who is CloudZen for?", "Small businesses such as clinics, agencies, hospitality venues and retail stores that need better technology without a full IT department. You work directly with founder Dariem C. Macias, not a sales layer."),
        new("Does CloudZen build custom software and AI automation?", "Yes. CloudZen builds custom tools around your daily routine and AI-powered solutions such as chatbots, booking flows and dashboards that remove manual steps. The usual stack is .NET, Blazor and Azure, chosen per project."),
        new("How much does CloudZen cost?", "CloudZen charges one flat project fee with no required retainers. Optional month-to-month maintenance is available after the 30 days of included support. After a free 30-minute consultation you receive a written proposal with a fixed price based on the project scope, so the total is known before work starts. Later changes are priced separately: a fixed price when small, by the hour when they need senior expertise, always with an estimate before work starts."),
    ];

    public static IReadOnlyList<FaqEntry> Services { get; } =
    [
        new("How much does custom software or automation cost?", "CloudZen uses a flat-fee project model with no required retainers. Optional month-to-month maintenance is available after the 30 days of included support. After a free consultation you receive a proposal with a fixed price based on your project scope. Later changes are priced separately: a fixed price when small, by the hour when they need senior expertise, always with an estimate before work starts."),
        new("How long does a project take?", "A small automation or dashboard takes 2 to 4 weeks, a system modernization 1 to 3 months, and a full custom platform 3 to 6 months. Every project is split into short stages with weekly progress."),
        new("Can CloudZen modernize an old system without stopping the business?", "Yes. CloudZen moves outdated systems to modern platforms in stages, so the business keeps running while it improves."),
        new("What technologies does CloudZen use?", "CloudZen works with .NET, Blazor, Azure cloud services, PostgreSQL and AI-powered tools, and picks the tools that fit your needs."),
        new("Who owns the code, and how are changes and support handled?", "You keep the source code and the cloud accounts, in your name, when the project is handed over. Small changes, such as text, colors or simple settings, are a fixed price agreed first. Larger changes, such as new features or integrations, are billed by the hour with an estimate before work starts. Every project includes 30 days of post-launch support, and later support is billed by the hour."),
        new("Where is CloudZen based?", "CloudZen is based in Miami, Florida, and was founded by Senior Software Engineer Dariem C. Macias."),
    ];
}
