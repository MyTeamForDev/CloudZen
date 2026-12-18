using CloudZen.Features.Blog.Models;
using CloudZen.Features.Blog.Services;
using Microsoft.AspNetCore.Components;

namespace CloudZen.Features.Blog.Components;

/// <summary>Blog landing: featured latest post, tag filter, paged card grid.</summary>
public sealed partial class BlogIndex
{
    private const int PageSize = 6;

    [Inject] private IBlogService Blog { get; set; } = default!;

    private IReadOnlyList<BlogPost> _posts = [];
    private IReadOnlyList<string> _allTags = [];
    private BlogPost? _featured;
    private string? _selectedTag;
    private int _currentPage = 1;
    private bool _loading = true;
    private bool _failed;

    // Unfiltered view shows the latest post as the featured card, so the grid skips it (no duplicate).
    private IReadOnlyList<BlogPost> FilteredPosts => _selectedTag is null
        ? _posts.Where(p => p != _featured).ToList()
        : _posts.Where(p => p.Tags.Contains(_selectedTag, StringComparer.OrdinalIgnoreCase)).ToList();

    private IEnumerable<BlogPost> PagedPosts => FilteredPosts
        .Skip((_currentPage - 1) * PageSize)
        .Take(PageSize);

    protected override Task OnInitializedAsync() => LoadAsync();

    private async Task LoadAsync()
    {
        _loading = true;
        _failed = false;
        try
        {
            _posts = await Blog.GetPostsAsync();
            _featured = _posts.FirstOrDefault();
            _allTags = _posts.SelectMany(p => p.Tags).Distinct(StringComparer.OrdinalIgnoreCase).Order().ToList();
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

    private void SelectTag(string? tag)
    {
        _selectedTag = tag;
        _currentPage = 1;
    }

    private string ChipClass(string? tag) =>
        "min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors " +
        (_selectedTag == tag
            ? "border-teal-cyan-aqua-700 bg-teal-cyan-aqua-700 text-white"
            : "border-gray-300 bg-white text-gray-700 hover:border-teal-cyan-aqua-400");
}
