namespace CloudZen.Features.Profile.Components;

public sealed partial class ProfileSkills
{
    private sealed record SddStep(string Name, string Detail);

    private sealed record SkillGroup(string Name, string[] Items);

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
            ["Claude Code", "Agent and subagent workflows", "MCP servers", "Prompt and context engineering", "Azure OpenAI", "Cognitive Services"]),
        new("Backend and APIs",
            ["C#", ".NET 10", "ASP.NET Core", "Minimal APIs", "EF Core", "REST", "CQRS", "Clean Architecture", "JWT and SSO"]),
        new("Azure and cloud",
            ["Functions", "App Service", "Service Bus", "Storage", "Event Hubs", "Azure DevOps", "Static Web Apps"]),
        new("Data",
            ["SQL Server and T-SQL", "SSIS", "ETL", "SAP integration", "Power BI"]),
        new("Frontend",
            ["Blazor", "React and Vite", "Next.js"]),
        new("Quality and delivery",
            ["xUnit", "Moq", "GitHub Actions", "Docker", "CI/CD", "Code review", "Mentoring"])
    ];
}
