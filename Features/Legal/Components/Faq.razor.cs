using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace CloudZen.Features.Legal.Components;

public sealed partial class Faq
{
    [Inject] private IJSRuntime JS { get; set; } = default!;

    private int? _openIndex;

    private void Toggle(int index) =>
        _openIndex = _openIndex == index ? null : index;

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender)
        {
            await JS.InvokeVoidAsync("initScrollReveal");
        }
    }

    private sealed record FaqItem(string Question, string Answer);

    private readonly List<FaqItem> _faqItems =
    [
        new("svc.faq.q1", "svc.faq.a1"),
        new("svc.faq.q2", "svc.faq.a2"),
        new("svc.faq.q3", "svc.faq.a3"),
        new("svc.faq.q4", "svc.faq.a4"),
        new("svc.faq.q5", "svc.faq.a5"),
        new("svc.faq.q6", "svc.faq.a6"),
        new("svc.faq.q7", "svc.faq.a7"),
        new("svc.faq.q8", "svc.faq.a8"),
        new("svc.faq.q9", "svc.faq.a9"),
        new("svc.faq.q10", "svc.faq.a10"),
        new("svc.faq.q11", "svc.faq.a11"),
        new("svc.faq.q12", "svc.faq.a12"),
    ];
}
