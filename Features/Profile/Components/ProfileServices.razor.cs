namespace CloudZen.Features.Profile.Components;

public sealed partial class ProfileServices
{
    private sealed record ServiceMetric(string Display, string Caption, int CountTo = 0, string Prefix = "", string Suffix = "");

    private sealed record ProjectChip(string Name, string Status, bool IsSolid);

    private sealed record ServiceItem(string Name, string Description, ServiceMetric Metric, ProjectChip[] Projects);

    private sealed record ServiceTrack(string Title, ServiceItem[] Items);

    private sealed record EntryOfferInfo(string Title, string Deliverable, string YouSend, string Terms);

    private sealed record StartStep(string Title, string Detail);

    private const string StackLine = ".NET, Azure, Entra ID, SQL Server, Blazor and the Claude API";

    private static readonly StartStep[] StartSteps =
    [
        new("Write or book a call", "Tell me the system you run and the goal you have."),
        new("Agree scope and price", "Both are settled by email before any work starts."),
        new("Start at 4 hours a day", "Hours can change with the size of the project.")
    ];

    private static readonly ServiceTrack[] Tracks =
    [
        new("Modernize what you have",
        [
            new("Legacy .NET systems that slow the business down",
                "Staged migration from Web Forms and older .NET to modern .NET and Azure, without taking operations offline.",
                new("~80%", "Fewer production incidents after the .NET Core migration.", 80, "~", "%"),
                [new("WPBT Modernization, MDCPS", "Delivered", true)]),
            new("Slow data jobs and ETL",
                "Finding the bottleneck, then fixing it with change detection instead of full reloads.",
                new("12 h → 10 s", "A SAP master data job. 300K+ student records synced by change detection."),
                [new("SAP ETL optimization, MDCPS", "Delivered", true)]),
            new("Secure APIs and sign-in",
                "Entra ID and OIDC sign-in, authorization enforced on the server, and an audit trail.",
                new("Entra ID", "OIDC with PKCE, server-side role and ownership checks, append-only audit log."),
                [new("PL Connect, MDCPS", "Delivered", true), new("IdentityBridge", "Reference build", false)])
        ]),
        new("Build what you need",
        [
            new("Custom applications, from spec to release",
                "Whole products in one pair of hands: written specs, data model, sign-in, payments and deployment.",
                new("5", "Products designed and built solo. Two are live.", 5),
                [
                    new("GeoFixly", "Live", true),
                    new("RentLens", "Live", true),
                    new("BarberFlow", "In build", false),
                    new("NexTruzt", "In build", false),
                    new("Gallery Manager", "Proof of concept", false)
                ]),
            new("Scalable and resilient systems",
                "Event-driven designs that keep working when a dependency does not: queues between services, retries on connection loss, idempotent handlers and health checks.",
                new("Pub/Sub", "A RabbitMQ order service with background workers, Docker and CI/CD."),
                [new("Order Processing with RabbitMQ", "Reference build", false)]),
            new("AI-driven solutions that ship",
                "Features built on the Claude API with tests and written decisions behind them, plus the tooling to build them against specs.",
                new("1,038", "API tests and 10 written ADRs behind GeoFixly, which is live.", 1038),
                [
                    new("GeoFixly", "Live", true),
                    new("BarberFlow", "In build", false),
                    new("NexSynapse", "In build", false),
                    new("SDD Framework", "In build", false)
                ])
        ])
    ];

    private static readonly EntryOfferInfo EntryOffer = new(
        "One-week .NET modernization review",
        "About 20 hours over one week. You get a ranked list of risks, a staged migration plan, and a check of your slowest data job. We close with a call to walk through it.",
        "Read-only access to the code, or a walkthrough of the architecture, and your goals.",
        "Scope and price are agreed by email before we start.");
}
