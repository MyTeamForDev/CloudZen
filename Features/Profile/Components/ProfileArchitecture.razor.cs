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

    private const string Source = "As built in PL Connect, an internal Miami-Dade County Public Schools system.";

    private const string Note = "If no employee record matches the sign-in, access is denied.";

    private static readonly Node[] Nodes =
    [
        new("React SPA", "Signs in with MSAL and PKCE."),
        new("Microsoft Entra ID", "Issues the OIDC tokens."),
        new(".NET 10 Minimal API",
            "Role policies and record-ownership checks, enforced on the server.",
            Enforces: true,
            Evidence: "The policies and ownership checks are internal, with no public source. Closest public code:",
            EvidenceLabel: "IdentityBridge",
            EvidenceAfter: "(Entra, Auth0 and Cognito adapters, simulated sign-in)",
            EvidenceHref: "https://github.com/dariemcarlosdev/IdentityBridge"),
        new("SQL Server", "EF Core, plus an append-only audit log written in the same transaction.")
    ];
}
