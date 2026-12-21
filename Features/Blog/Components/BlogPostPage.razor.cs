using CloudZen.Features.Blog.Models;
using CloudZen.Features.Blog.Services;
using System.Text.Json;
using Microsoft.AspNetCore.Components;

namespace CloudZen.Features.Blog.Components;

/// <summary>Single article: reading column, share bar, author box, CTA, related posts.</summary>
public sealed partial class BlogPostPage
{
    private const string SiteOrigin = "https://www.cloud-zen.net";

    [Inject] private IBlogService Blog { get; set; } = default!;

    [Parameter] public string Slug { get; set; } = string.Empty;

    private BlogPost? _post;
    private IReadOnlyList<BlogPost> _related = [];
    private bool _loading = true;
    private bool _failed;
    private bool _focusPending;
    private ElementReference _headingRef;

    // Resolved slug, not the requested one: slug lookup is case-insensitive.
    private string CanonicalUrl => $"{SiteOrigin}/blog/{Uri.EscapeDataString(_post?.Slug ?? Slug)}";

    private string? CoverAbsoluteUrl => string.IsNullOrEmpty(_post?.CoverUrl)
        ? null
        : new Uri(new Uri(SiteOrigin), _post.CoverUrl).AbsoluteUri;

    // BlogPosting + BreadcrumbList. Serialized with the default encoder, which escapes "<", so
    // post text cannot close the script element. Rendered as plain text, never as markup.
    private string JsonLd
    {
        get
        {
            BlogPost post = _post!;
            var author = new Dictionary<string, object>
            {
                ["@type"] = "Person",
                ["@id"] = $"{SiteOrigin}/#dariem",
                ["name"] = "Dariem C. Macias",
                ["url"] = $"{SiteOrigin}/whoiam",
                ["sameAs"] = new[] { "https://www.linkedin.com/in/dariemcarlos/", "https://github.com/dariemcarlosdev" },
            };
            var publisher = new Dictionary<string, object>
            {
                ["@type"] = "ProfessionalService",
                ["@id"] = $"{SiteOrigin}/#org",
                ["name"] = "CloudZen",
                ["url"] = $"{SiteOrigin}/",
            };
            var posting = new Dictionary<string, object>
            {
                ["@type"] = "BlogPosting",
                ["@id"] = $"{CanonicalUrl}#post",
                ["mainEntityOfPage"] = CanonicalUrl,
                ["headline"] = post.Title,
                ["description"] = post.Excerpt,
                ["datePublished"] = post.PublishedUtc.ToString("yyyy-MM-dd"),
                ["author"] = author,
                ["publisher"] = publisher,
                ["isPartOf"] = new Dictionary<string, object> { ["@id"] = $"{SiteOrigin}/#website" },
                ["inLanguage"] = "en",
            };
            if (post.Tags.Count > 0) posting["keywords"] = string.Join(", ", post.Tags);
            if (CoverAbsoluteUrl is not null) posting["image"] = CoverAbsoluteUrl;

            var breadcrumbs = new Dictionary<string, object>
            {
                ["@type"] = "BreadcrumbList",
                ["itemListElement"] = new[]
                {
                    Crumb(1, "Home", SiteOrigin + "/"),
                    Crumb(2, "Blog", SiteOrigin + "/blog"),
                    Crumb(3, post.Title, CanonicalUrl),
                },
            };
            return JsonSerializer.Serialize(new Dictionary<string, object>
            {
                ["@context"] = "https://schema.org",
                ["@graph"] = new object[] { posting, breadcrumbs },
            });
        }
    }

    private static Dictionary<string, object> Crumb(int position, string name, string url) => new()
    {
        ["@type"] = "ListItem",
        ["position"] = position,
        ["name"] = name,
        ["item"] = url,
    };

    // Re-runs when navigating between posts (same component instance, new Slug).
    protected override async Task OnParametersSetAsync()
    {
        _loading = true;
        _failed = false;
        _post = null;
        _related = [];
        try
        {
            _post = await Blog.GetPostAsync(Slug);
            if (_post is not null)
            {
                _focusPending = true;
                IReadOnlyList<BlogPost> all = await Blog.GetPostsAsync();
                _related = all
                    .Where(p => p.Slug != _post.Slug)
                    .OrderByDescending(p => p.Tags.Intersect(_post.Tags, StringComparer.OrdinalIgnoreCase).Count())
                    .ThenByDescending(p => p.PublishedUtc)
                    .Take(2)
                    .ToList();
            }
        }
        catch (Exception ex) when (ex is HttpRequestException or System.Text.Json.JsonException or OperationCanceledException)
        {
            _failed = true;
        }
        finally
        {
            _loading = false;
        }
    }

    // FocusOnNavigate may run before a late-loading post renders its h1; focus it once per post.
    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (_focusPending && _post is not null)
        {
            _focusPending = false;
            await _headingRef.FocusAsync();
        }
    }
}
