namespace CloudZen.Features.Profile.Components;

public sealed partial class ProfileSkills
{
    private const string ProductionDepth = "pg.sk.depth.prod";
    private const string DesignedDepth = "pg.sk.depth.des";

    private sealed record Capability(string Name, string Depth, string Detail, string ProofLabel, string ProofHref, bool IsExternal = false);

    private sealed record SddStep(string Name, string Detail);

    private sealed record SkillGroup(string Name, string[] Items);

    private static readonly Capability[] Capabilities =
    [
        new("pg.sk.c1.n", ProductionDepth,
            "pg.sk.c1.d",
            "PL Connect", "/projects"),
        new("pg.sk.c2.n", ProductionDepth,
            "pg.sk.c2.d",
            "PL Connect, GeoFixly", "/projects"),
        new("pg.sk.c3.n", DesignedDepth,
            "pg.sk.c3.d",
            "IdentityBridge", "https://github.com/dariemcarlosdev/IdentityBridge", true),
        new("pg.sk.c4.n", ProductionDepth,
            "pg.sk.c4.d",
            "PL Connect, GeoFixly, CloudZen", "/projects"),
        new("pg.sk.c5.n", ProductionDepth,
            "pg.sk.c5.d",
            "CloudZen, GeoFixly", "/projects"),
        new("pg.sk.c6.n", ProductionDepth,
            "pg.sk.c6.d",
            "CloudZen", "/projects"),
        new("pg.sk.c7.n", ProductionDepth,
            "pg.sk.c7.d",
            "PL Connect, GeoFixly", "/projects"),
        new("pg.sk.c8.n", ProductionDepth,
            "pg.sk.c8.d",
            "GeoFixly", "/projects")
    ];

    private static readonly SddStep[] SddSteps =
    [
        new("pg.sk.s1.n", "pg.sk.s1.d"),
        new("pg.sk.s2.n", "pg.sk.s2.d"),
        new("pg.sk.s3.n", "pg.sk.s3.d"),
        new("pg.sk.s4.n", "pg.sk.s4.d")
    ];

    private static readonly SkillGroup[] Groups =
    [
        new("pg.sk.g1",
            ["Claude Code", "pg.sk.g1.i2", "MCP servers", "pg.sk.g1.i4", "pg.sk.g1.i5", "pg.sk.g1.i6"]),
        new("pg.sk.g2",
            ["C#", ".NET 10", "ASP.NET Core", "Minimal APIs", "EF Core", "REST", "CQRS", "Clean Architecture", "pg.sk.g2.i1", "RabbitMQ", "pg.sk.g2.i2"]),
        new("pg.sk.g3",
            ["Functions", "App Service", "Storage", "Static Web Apps", "Key Vault"]),
        new("pg.sk.g4",
            ["pg.sk.g4.i1", "SSIS", "ETL", "SAP integration", "Power BI"]),
        new("pg.sk.g5",
            ["Blazor", "pg.sk.g5.i1", "Next.js"]),
        new("pg.sk.g6",
            ["xUnit", "Moq", "GitHub Actions", "Docker", "pg.sk.g6.i1", "pg.sk.g6.i2"])
    ];
}
