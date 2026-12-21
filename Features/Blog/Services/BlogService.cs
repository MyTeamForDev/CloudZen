using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using CloudZen.Features.Blog.Models;
using Markdig;
using Microsoft.AspNetCore.Components.WebAssembly.Services;
using Microsoft.Extensions.Logging;

namespace CloudZen.Features.Blog.Services;

/// <summary>
/// Loads posts from /blog-content/index.json (list of file names) and each Markdown file,
/// parses frontmatter, renders HTML with Markdig. Result is cached for the app lifetime.
/// </summary>
public sealed class BlogService(HttpClient http, LazyAssemblyLoader assemblyLoader, ILogger<BlogService> logger) : IBlogService
{
    private const int WordsPerMinute = 220;
    private const string ContentRoot = "blog-content/";

    // Markdig is a lazy-loaded assembly (see CloudZen.csproj): only the blog needs it, so the landing
    // page does not download it. Names are webcil (.wasm) files.
    private static readonly string[] MarkdigAssemblies = ["Markdig.wasm"];

    // Static: typed HttpClient services are transient, so an instance cache would be lost per injection.
    private static Task<IReadOnlyList<BlogPost>>? _cache;

    public Task<IReadOnlyList<BlogPost>> GetPostsAsync(CancellationToken cancellationToken = default)
    {
        Task<IReadOnlyList<BlogPost>>? load = _cache;
        if (load is null)
        {
            // The shared load is not tied to one caller's token; each caller waits with its own.
            load = LoadAsync();
            _cache = load;
            // Never keep a failed or canceled load (transient network error, HttpClient timeout):
            // evict it, comparing identity so a newer load is not removed.
            _ = load.ContinueWith(
                t => Interlocked.CompareExchange(ref _cache, null, t),
                CancellationToken.None,
                TaskContinuationOptions.NotOnRanToCompletion,
                TaskScheduler.Default);
        }

        return load.WaitAsync(cancellationToken);
    }

    public async Task<BlogPost?> GetPostAsync(string slug, CancellationToken cancellationToken = default)
    {
        IReadOnlyList<BlogPost> posts = await GetPostsAsync(cancellationToken);
        return posts.FirstOrDefault(p => string.Equals(p.Slug, slug, StringComparison.OrdinalIgnoreCase));
    }

    public async Task<string?> GetLinkedInTextAsync(string slug, CancellationToken cancellationToken = default)
    {
        // Slug comes from the route: allow only slug characters so it cannot alter the fetched path.
        if (string.IsNullOrWhiteSpace(slug) || !slug.All(c => char.IsAsciiLetterOrDigit(c) || c == '-')) return null;

        try
        {
            using HttpResponseMessage response = await http.GetAsync($"{ContentRoot}{slug}.linkedin.txt", cancellationToken);
            if (!response.IsSuccessStatusCode) return null;

            // The SPA fallback can answer a missing file with index.html and a 200: never copy that.
            if (response.Content.Headers.ContentType?.MediaType != "text/plain") return null;

            string text = (await response.Content.ReadAsStringAsync(cancellationToken)).Replace("\r\n", "\n").Trim();
            return text.Length == 0 ? null : text;
        }
        catch (HttpRequestException ex)
        {
            logger.LogWarning(ex, "LinkedIn text for {Slug} could not be loaded, using fallback", slug);
            return null;
        }
    }

    private async Task<IReadOnlyList<BlogPost>> LoadAsync()
    {
        try
        {
            await assemblyLoader.LoadAssembliesAsync(MarkdigAssemblies);
            string[] files = await http.GetFromJsonAsync<string[]>($"{ContentRoot}index.json") ?? [];
            BlogPost?[] parsed = await Task.WhenAll(files.Select(LoadPostAsync));
            return parsed
                .OfType<BlogPost>()
                .OrderByDescending(p => p.PublishedUtc)
                .ToList();
        }
        catch (Exception ex) when (ex is HttpRequestException or System.Text.Json.JsonException)
        {
            // Eviction from the cache happens in GetPostsAsync; the next visit retries.
            logger.LogError(ex, "Blog index could not be loaded");
            throw;
        }
    }

    private async Task<BlogPost?> LoadPostAsync(string fileName)
    {
        try
        {
            string raw = await http.GetStringAsync($"{ContentRoot}{fileName}");
            return Parse(Path.GetFileNameWithoutExtension(fileName), raw);
        }
        catch (HttpRequestException ex) when (ex.StatusCode == HttpStatusCode.NotFound)
        {
            // Permanent: listed in index.json but missing. Skip it. Transient failures propagate
            // so the incomplete list is not cached.
            logger.LogWarning(ex, "Blog post {File} not found, skipped", fileName);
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

        // Indexer assignment, not ToDictionary: a duplicated key must not throw and take down the whole blog.
        Dictionary<string, string> meta = new(StringComparer.OrdinalIgnoreCase);
        foreach (string line in text[4..end].Split('\n', StringSplitOptions.RemoveEmptyEntries))
        {
            string[] parts = line.Split(':', 2);
            if (parts.Length == 2) meta[parts[0].Trim()] = parts[1].Trim().Trim('"', '\'');
        }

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
            CoverUrl = ParseCover(meta.GetValueOrDefault("cover")),
            BodyHtml = MarkdownRenderer.ToHtml(body)
        };
    }

    // Only same-site absolute paths: the value comes from frontmatter and ends up in an <img src>.
    private static string? ParseCover(string? value) =>
        value is { Length: > 1 } && value[0] == '/' && value[1] != '/' && !value.Contains(':') ? value : null;

    private static string[] ParseList(string? value) =>
        string.IsNullOrWhiteSpace(value)
            ? []
            : value.Trim('[', ']').Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries)
                   .Select(t => t.Trim('"', '\''))
                   .Where(t => t.Length > 0)
                   .ToArray();

    /// <summary>Isolates Markdig types so BlogService itself loads without the lazy assembly.</summary>
    private static class MarkdownRenderer
    {
        // Raw HTML in Markdown is disabled: content is ours, but keep the render path safe by default.
        private static readonly MarkdownPipeline Pipeline = new MarkdownPipelineBuilder()
            .UseAdvancedExtensions()
            .UseAutoIdentifiers()
            .DisableHtml()
            .Build();

        public static string ToHtml(string markdown) => Markdown.ToHtml(markdown, Pipeline);
    }
}
