using CloudZen.Features.Landing.Models;
using Microsoft.AspNetCore.Components;

namespace CloudZen.Features.Landing.Components;

public sealed partial class FaqSection
{
    [Parameter, EditorRequired] public IReadOnlyList<FaqEntry> Items { get; set; } = [];

    [Parameter] public string Heading { get; set; } = "Frequently asked questions";
}
