namespace CloudZen.Features.Blog.Models;

/// <summary>A published blog article parsed from Markdown + frontmatter.</summary>
public sealed record BlogPost
{
    public required string Slug { get; init; }
    public required string Title { get; init; }
    public required string Excerpt { get; init; }
    public string Pillar { get; init; } = string.Empty;
    public IReadOnlyList<string> Tags { get; init; } = [];
    public DateTimeOffset PublishedUtc { get; init; }
    public int ReadingMinutes { get; init; } = 1;
    public string BodyHtml { get; init; } = string.Empty;
}
