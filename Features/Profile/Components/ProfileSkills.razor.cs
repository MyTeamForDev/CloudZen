namespace CloudZen.Features.Profile.Components;

public sealed partial class ProfileSkills
{
    private const string ProductionDepth = "In production";
    private const string DesignedDepth = "Designed";

    private sealed record Capability(string Name, string Depth, string Detail, string ProofLabel, string ProofHref, bool IsExternal = false);

    private sealed record SddStep(string Name, string Detail);

    private sealed record SkillGroup(string Name, string[] Items);

    private static readonly Capability[] Capabilities =
    [
        new("Authentication with Entra ID and OIDC", ProductionDepth,
            "Microsoft Entra ID sign-in with MSAL and PKCE. Identities are mapped to employee records on the server, and access is denied when nothing matches.",
            "PL Connect", "/projects"),
        new("Authorization", ProductionDepth,
            "Default-deny policies with three cumulative roles and record-ownership checks, enforced on the server. GeoFixly adds plan-based abilities and hashed admin keys, covered by route-table regression tests.",
            "PL Connect, GeoFixly", "/projects"),
        new("Multi-provider identity", DesignedDepth,
            "One identity contract over Entra ID, Auth0 and Amazon Cognito, with an adapter per provider and runtime scheme dispatch. Sign-in is simulated, so there is no live OIDC handshake.",
            "IdentityBridge", "https://github.com/dariemcarlosdev/IdentityBridge", true),
        new("Deployment and environments", ProductionDepth,
            "Development, Staging and Production builds with no secrets in code, on IIS for PL Connect. GeoFixly runs a .NET API on Render and a Next.js client on Vercel. CloudZen ships to Azure Static Web Apps and Azure Functions.",
            "PL Connect, GeoFixly, CloudZen", "/projects"),
        new("CI/CD pipelines", ProductionDepth,
            "GitHub Actions workflows that build, check formatting and test each change, build a Docker image for the API, and deploy to Azure on merge. On CloudZen, pull requests build but never deploy. The GeoFixly frontend adds a CI review and docs-sync agent.",
            "CloudZen, GeoFixly", "/projects"),
        new("Secrets and API security", ProductionDepth,
            "Secrets stay out of code: Azure Key Vault with managed identity, or environment settings. Endpoints validate input and rate-limit.",
            "CloudZen", "/projects"),
        new("Reliability", ProductionDepth,
            "Idempotency keys, rate limiting, database retry, timeouts and health probes in PL Connect. GeoFixly's analysis pipeline degrades instead of failing when the LLM times out.",
            "PL Connect, GeoFixly", "/projects"),
        new("AI-assisted engineering", ProductionDepth,
            "Claude Code agents build against written specs and ADRs in small, verifiable steps. GeoFixly was built this way, with 10 ADRs and 1,038 API tests.",
            "GeoFixly", "/projects")
    ];

    private static readonly SddStep[] SddSteps =
    [
        new("Spec", "Problem, goals, non-goals and acceptance criteria written before any code."),
        new("Decide", "Open questions surfaced and architecture choices recorded as ADRs."),
        new("Build", "AI agents implement against the spec in small, verifiable steps."),
        new("Verify", "Acceptance criteria checked and docs updated with the change.")
    ];

    private static readonly SkillGroup[] Groups =
    [
        new("AI-Driven Development",
            ["Claude Code", "Agent and subagent workflows", "MCP servers", "Prompt and context engineering", "Azure OpenAI (prototype)", "Cognitive Services (prototype)"]),
        new("Backend and APIs",
            ["C#", ".NET 10", "ASP.NET Core", "Minimal APIs", "EF Core", "REST", "CQRS", "Clean Architecture", "JWT and SSO", "RabbitMQ", "Event-driven pub/sub"]),
        new("Azure and cloud",
            ["Functions", "App Service", "Storage", "Static Web Apps", "Key Vault"]),
        new("Data",
            ["SQL Server and T-SQL", "SSIS", "ETL", "SAP integration", "Power BI"]),
        new("Frontend",
            ["Blazor", "React and Vite", "Next.js"]),
        new("Quality and delivery",
            ["xUnit", "Moq", "GitHub Actions", "Docker", "Code review", "Mentoring"])
    ];
}
