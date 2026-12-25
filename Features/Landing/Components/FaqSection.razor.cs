using CloudZen.Features.Landing.Models;
using Microsoft.AspNetCore.Components;

namespace CloudZen.Features.Landing.Components;

public sealed partial class FaqSection
{
    [Parameter, EditorRequired] public IReadOnlyList<FaqEntry> Items { get; set; } = [];

    [Parameter] public string Heading { get; set; } = "home.faq.heading";

    /// <summary>Service-page layout: heading left, list right, same type scale as ServiceDetail.</summary>
    [Parameter] public bool Split { get; set; }
}
