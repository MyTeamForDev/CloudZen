namespace CloudZen.Features.Profile.Components;

/// <summary>
/// How a request is authenticated and authorized in PL Connect, an internal Miami-Dade County
/// Public Schools system. Every node is taken from the shipped project. The server-side node
/// states what has public source and what does not.
/// </summary>
public sealed partial class ProfileArchitecture
{
    private sealed record Node(
        string Title,
        string Detail,
        bool Enforces = false,
        string? Evidence = null,
        string? EvidenceLabel = null,
        string? EvidenceAfter = null,
        string? EvidenceHref = null);

    private const string Source = "pg.arch.source";

    private const string Note = "pg.arch.note";

    private static readonly Node[] Nodes =
    [
        new("React SPA", "pg.arch.n1"),
        new("Microsoft Entra ID", "pg.arch.n2"),
        new(".NET 10 Minimal API",
            "pg.arch.n3",
            Enforces: true,
            Evidence: "pg.arch.ev",
            EvidenceLabel: "IdentityBridge",
            EvidenceAfter: "pg.arch.after",
            EvidenceHref: "https://github.com/dariemcarlosdev/IdentityBridge"),
        new("SQL Server", "pg.arch.n4")
    ];
}
