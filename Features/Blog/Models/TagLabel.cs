namespace CloudZen.Features.Blog.Models;

/// <summary>Display names for post tags. Tags stay lowercase slugs in frontmatter.</summary>
public static class TagLabel
{
    private static readonly Dictionary<string, string> Known = new(StringComparer.OrdinalIgnoreCase)
    {
        ["ai"] = "AI",
        ["dotnet"] = ".NET",
        ["azure"] = "Azure",
        ["blazor"] = "Blazor",
        ["automation"] = "Automation",
        ["legacy"] = "Legacy",
        ["migration"] = "Migration",
    };

    public static string For(string tag) =>
        string.IsNullOrEmpty(tag)
            ? tag
            : Known.TryGetValue(tag, out string? label)
            ? label
            : char.ToUpperInvariant(tag[0]) + tag[1..];
}
