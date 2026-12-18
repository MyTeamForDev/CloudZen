using CloudZen.Features.Blog.Models;
using CloudZen.Features.Blog.Services;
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

    private string CanonicalUrl => $"{SiteOrigin}/blog/{Slug}";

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
                IReadOnlyList<BlogPost> all = await Blog.GetPostsAsync();
                _related = all
                    .Where(p => p.Slug != _post.Slug)
                    .OrderByDescending(p => p.Tags.Intersect(_post.Tags, StringComparer.OrdinalIgnoreCase).Count())
                    .ThenByDescending(p => p.PublishedUtc)
                    .Take(2)
                    .ToList();
            }
        }
        catch (Exception ex) when (ex is HttpRequestException or System.Text.Json.JsonException)
        {
            _failed = true;
        }
        finally
        {
            _loading = false;
        }
    }
}
