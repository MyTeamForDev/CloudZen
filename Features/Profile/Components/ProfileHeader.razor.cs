using Microsoft.AspNetCore.Components;

namespace CloudZen.Features.Profile.Components;

/// <summary>
/// Portfolio hero: identity, positioning, one primary call to action,
/// resume download and social links.
/// </summary>
/// <summary>One headline number shown in the hero, with what it measures.</summary>
public sealed record KeyResult(string Value, string Label);

/// <summary>One positioning claim in the hero: what it is, and the evidence behind it.</summary>
public sealed record HeroSignal(string Title, string Proof);

public sealed partial class ProfileHeader
{
    [Parameter] public string AvatarUrl { get; set; } = "/images/dariem-portrait.jpg";
    [Parameter] public string AltText { get; set; } = "Profile photo";
    [Parameter] public string Name { get; set; } = string.Empty;
    [Parameter] public string Role { get; set; } = string.Empty;
    [Parameter] public string Pitch { get; set; } = string.Empty;
    [Parameter] public string Summary { get; set; } = string.Empty;
    [Parameter] public string CtaHref { get; set; } = "/contact";
    [Parameter] public string CtaLabel { get; set; } = "Book a discovery call";
    [Parameter] public IReadOnlyList<HeroSignal> Signals { get; set; } = Array.Empty<HeroSignal>();
    [Parameter] public string Availability { get; set; } = string.Empty;
    [Parameter] public string JumpLabel { get; set; } = string.Empty;
    [Parameter] public string? JumpTarget { get; set; }
    [Parameter] public IReadOnlyList<KeyResult> KeyResults { get; set; } = Array.Empty<KeyResult>();
    [Parameter] public string? LinkedInUrl { get; set; }
    [Parameter] public string? GitHubUrl { get; set; }

    /// <summary>Parent owns the actual download logic.</summary>
    [Parameter] public EventCallback OnResumeDownload { get; set; }

    private Task HandleResumeDownload() => OnResumeDownload.InvokeAsync();
}
