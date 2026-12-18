using System.Globalization;
using System.Net.Http.Json;
using CloudZen.Features.Blog.Models;
using Markdig;
using Microsoft.Extensions.Logging;

namespace CloudZen.Features.Blog.Services;

/// <summary>
/// Loads posts from /blog-content/index.json (list of file names) and each Markdown file,
/// parses frontmatter, renders HTML with Markdig. Result is cached for the app lifetime.
/// </summary>
public sealed class BlogService(HttpClient http, ILogger<BlogService> logger) : IBlogService
{
    private const int WordsPerMinute = 220;
    private const string ContentRoot = "blog-content/";

    // Raw HTML in Markdown is disabled: content is ours, but keep the render path safe by default.
    private static readonly MarkdownPipeline Pipeline = new MarkdownPipelineBuilder()
        .UseAdvancedExtensions()
        .UseAutoIdentifiers()
        .DisableHtml()
        .Build();

    // Static: typed HttpClient services are transient, so an instance cache would be lost per injection.
    private static Task<IReadOnlyList<BlogPost>>? _cache;

    public Task<IReadOnlyList<BlogPost>> GetPostsAsync(CancellationToken cancellationToken = default)
        => _cache ??= LoadAsync(cancellationToken);

    public async Task<BlogPost?> GetPostAsync(string slug, CancellationToken cancellationToken = default)
    {
        IReadOnlyList<BlogPost> posts = await GetPostsAsync(cancellationToken);
        return posts.FirstOrDefault(p => string.Equals(p.Slug, slug, StringComparison.OrdinalIgnoreCase));
    }

    private async Task<IReadOnlyList<BlogPost>> LoadAsync(CancellationToken cancellationToken)
    {
        try
        {
            string[] files = await http.GetFromJsonAsync<string[]>($"{ContentRoot}index.json", cancellationToken) ?? [];
            BlogPost?[] parsed = await Task.WhenAll(files.Select(f => LoadPostAsync(f, cancellationToken)));
            return parsed
                .OfType<BlogPost>()
                .OrderByDescending(p => p.PublishedUtc)
                .ToList();
        }
        catch (Exception ex) when (ex is HttpRequestException or System.Text.Json.JsonException)
        {
            // Don't cache a failure: let the next visit retry.
            _cache = null;
            logger.LogError(ex, "Blog index could not be loaded");
            throw;
        }
    }

    private async Task<BlogPost?> LoadPostAsync(string fileName, CancellationToken cancellationToken)
    {
        try
        {
            string raw = await http.GetStringAsync($"{ContentRoot}{fileName}", cancellationToken);
            return Parse(Path.GetFileNameWithoutExtension(fileName), raw);
        }
        catch (HttpRequestException ex)
        {
            logger.LogWarning(ex, "Blog post {File} skipped", fileName);
            return null;
        }
    }

    /// <summary>Parses "---\nkey: value\n---\nbody". Returns null for drafts or malformed files.</summary>
    internal static BlogPost? Parse(string slug, string raw)
    {
        string text = raw.Replace("\r\n", "\n").TrimStart('\uFEFF');
        if (!text.StartsWith("---\n", StringComparison.Ordinal)) return null;

        int end = text.IndexOf("\n---", 4, StringComparison.Ordinal);
        if (end < 0) return null;

        Dictionary<string, string> meta = text[4..end]
            .Split('\n', StringSplitOptions.RemoveEmptyEntries)
            .Select(line => line.Split(':', 2))
            .Where(parts => parts.Length == 2)
            .ToDictionary(parts => parts[0].Trim(), parts => parts[1].Trim().Trim('"', '\''), StringComparer.OrdinalIgnoreCase);

        if (meta.GetValueOrDefault("status", "published") != "published") return null;
        if (!meta.TryGetValue("title", out string? title) || !meta.TryGetValue("excerpt", out string? excerpt)) return null;
        if (!DateTimeOffset.TryParse(meta.GetValueOrDefault("publishedUtc"), CultureInfo.InvariantCulture,
                DateTimeStyles.AssumeUniversal, out DateTimeOffset published)) return null;

        string body = text[(end + 4)..].Trim();
        int words = body.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries).Length;

        return new BlogPost
        {
            Slug = slug,
            Title = title,
            Excerpt = excerpt,
            Pillar = meta.GetValueOrDefault("pillar", string.Empty),
            Tags = ParseList(meta.GetValueOrDefault("tags")),
            PublishedUtc = published,
            ReadingMinutes = Math.Max(1, (int)Math.Ceiling(words / (double)WordsPerMinute)),
            BodyHtml = Markdown.ToHtml(body, Pipeline)
        };
    }

    private static string[] ParseList(string? value) =>
        string.IsNullOrWhiteSpace(value)
            ? []
            : value.Trim('[', ']').Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries)
                   .Select(t => t.Trim('"', '\'')).ToArray();
}
