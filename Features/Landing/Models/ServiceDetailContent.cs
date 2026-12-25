namespace CloudZen.Features.Landing.Models;

/// <summary>
/// Visible FAQ for the S7 and S9 service pages.
/// Must stay word-for-word in sync with the "faq" arrays of /services/ai-business-automation and
/// /services/custom-software-development in scripts/seo/routes.json (they feed the FAQPage JSON-LD).
/// </summary>
public static class ServiceDetailContent
{
    public static IReadOnlyList<FaqEntry> AutomationFaq { get; } =
    [
        new("What kind of work can be automated?", "Repetitive admin steps that follow clear rules: reading intake emails, handling documents, chasing approvals, copying data between tools and sending scheduled reports. If a person repeats the same steps every week, it is a good candidate."),
        new("When does CloudZen use an AI agent?", "Only where the input is unstructured text, such as free-form emails or requests. Stable, rule-based steps are automated without AI, which keeps them predictable."),
        new("What happens if an automation makes a mistake or stops?", "Every run is logged and an automation is safe to re-run without duplicating work. A human fallback is built in, so a person can step in when a case is unclear."),
        new("How long does an automation take?", "A small automation takes 2 to 4 weeks, delivered in short stages with weekly progress."),
        new("How is the project priced?", "After a free consultation you receive a proposal with a fixed price based on your project scope."),
    ];

    public static IReadOnlyList<FaqEntry> SoftwareFaq { get; } =
    [
        new("When does a business need custom software?", "When no off-the-shelf tool fits the way the business works, or when several tools have to be stitched together by hand. A purpose-built app does exactly the job and nothing else."),
        new("What does a custom app include?", "The data model, sign-in, payments when needed, deployment and automated tests, built from a spec you approve before coding starts."),
        new("Who owns the code?", "You keep the source code and the cloud accounts, in your name, when the project is handed over."),
        new("How long does a custom app take?", "A full custom platform takes 3 to 6 months, split into short stages with weekly progress."),
        new("How is the project priced?", "After a free consultation you receive a proposal with a fixed price based on your project scope."),
    ];
}
