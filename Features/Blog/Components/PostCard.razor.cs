using CloudZen.Features.Blog.Models;
using Microsoft.AspNetCore.Components;

namespace CloudZen.Features.Blog.Components;

/// <summary>Summary card linking to one article.</summary>
public sealed partial class PostCard
{
    [Parameter, EditorRequired] public BlogPost Post { get; set; } = default!;
}
