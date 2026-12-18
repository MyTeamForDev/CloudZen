using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace CloudZen.Features.Blog.Components;

/// <summary>Share links (LinkedIn first) plus copy-to-clipboard for one article.</summary>
public sealed partial class ShareBar
{
    private const string ButtonClass =
        "inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:border-teal-cyan-aqua-400 hover:text-teal-cyan-aqua-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-cyan-aqua-500";

    [Inject] private IJSRuntime JS { get; set; } = default!;

    [Parameter, EditorRequired] public string Url { get; set; } = string.Empty;
    [Parameter, EditorRequired] public string Title { get; set; } = string.Empty;

    private enum CopyState { Idle, Copied, Failed }

    private CopyState _copyState = CopyState.Idle;
    private string _lastUrl = string.Empty;

    private bool _copied => _copyState == CopyState.Copied;
    private string CopyLabel => _copyState switch
    {
        CopyState.Copied => "Copied",
        CopyState.Failed => "Copy failed, select the address bar",
        _ => "Copy link"
    };

    // Same component instance is reused between posts: drop the old confirmation.
    protected override void OnParametersSet()
    {
        if (Url == _lastUrl) return;
        _lastUrl = Url;
        _copyState = CopyState.Idle;
    }

    private string LinkedInUrl => $"https://www.linkedin.com/sharing/share-offsite/?url={Uri.EscapeDataString(Url)}";
    private string XUrl => $"https://twitter.com/intent/tweet?url={Uri.EscapeDataString(Url)}&text={Uri.EscapeDataString(Title)}";
    private string EmailUrl => $"mailto:?subject={Uri.EscapeDataString(Title)}&body={Uri.EscapeDataString(Url)}";

    private async Task CopyAsync()
    {
        try
        {
            await JS.InvokeVoidAsync("navigator.clipboard.writeText", Url);
            _copyState = CopyState.Copied;
        }
        catch (JSException)
        {
            // Clipboard blocked (permissions/insecure context): say so, the share links still work.
            _copyState = CopyState.Failed;
        }

        StateHasChanged();
        string shownFor = _lastUrl;
        await Task.Delay(2500);
        if (shownFor == _lastUrl) _copyState = CopyState.Idle;
    }
}
