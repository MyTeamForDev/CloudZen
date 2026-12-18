using CloudZen.Features.Blog.Models;

namespace CloudZen.Features.Blog.Services;

/// <summary>Reads published blog posts (newest first).</summary>
public interface IBlogService
{
    Task<IReadOnlyList<BlogPost>> GetPostsAsync(CancellationToken cancellationToken = default);
    Task<BlogPost?> GetPostAsync(string slug, CancellationToken cancellationToken = default);
}
