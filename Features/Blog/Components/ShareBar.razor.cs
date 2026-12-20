using CloudZen.Features.Blog.Services;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace CloudZen.Features.Blog.Components;

/// <summary>Share links (LinkedIn first) plus copy-to-clipboard for one article.</summary>
public sealed partial class ShareBar
{
    private const string ButtonClass =
        "inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:border-teal-cyan-aqua-400 hover:text-teal-cyan-aqua-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-cyan-aqua-500";

    [Inject] private IJSRuntime JS { get; set; } = default!;
    [Inject] private IBlogService Blog { get; set; } = default!;

    [Parameter, EditorRequired] public string Url { get; set; } = string.Empty;
    [Parameter, EditorRequired] public string Title { get; set; } = string.Empty;
    [Parameter] public string Slug { get; set; } = string.Empty;
    [Parameter] public string Excerpt { get; set; } = string.Empty;

    private enum CopyState { Idle, Copied, Failed }

    private CopyState _copyState = CopyState.Idle;
    private CopyState _textCopyState = CopyState.Idle;
    private string _lastUrl = string.Empty;
    private string? _linkedInText;

    private bool _copied => _copyState == CopyState.Copied;
    private string CopyLabel => _copyState switch
    {
        CopyState.Copied => "Copied",
        CopyState.Failed => "Copy failed, select the address bar",
        _ => "Copy link"
    };

    private bool _textCopied => _textCopyState == CopyState.Copied;
    private string TextCopyLabel => _textCopyState switch
    {
        CopyState.Copied => "Copied, paste it into LinkedIn",
        CopyState.Failed => "Copy failed, select the text manually",
        _ => "Copy post text"
    };

    // LinkedIn ignores any text in the share URL and attaches the link card itself,
    // so the suggested text omits the URL to avoid a duplicated link.
    internal string FallbackPostText => string.IsNullOrWhiteSpace(Excerpt) ? Title : $"{Title}\n\n{Excerpt}";

    // Hand-reviewed text when the post has one; title + excerpt otherwise.
    internal string PostText => _linkedInText ?? FallbackPostText;

    // Same component instance is reused between posts: drop the old confirmation.
    protected override async Task OnParametersSetAsync()
    {
        if (Url == _lastUrl) return;
        _lastUrl = Url;
        _copyState = CopyState.Idle;
        _textCopyState = CopyState.Idle;
        _linkedInText = null;

        // Preloaded so the click copies synchronously (browsers drop the clipboard gesture after a slow await).
        string loadedFor = _lastUrl;
        string? text = await Blog.GetLinkedInTextAsync(Slug);
        if (loadedFor == _lastUrl) _linkedInText = text;
    }

    private string LinkedInUrl => $"https://www.linkedin.com/sharing/share-offsite/?url={Uri.EscapeDataString(Url)}";
    private string XUrl => $"https://twitter.com/intent/tweet?url={Uri.EscapeDataString(Url)}&text={Uri.EscapeDataString(Title)}";
    private string EmailUrl => $"mailto:?subject={Uri.EscapeDataString(Title)}&body={Uri.EscapeDataString(Url)}";

    private async Task CopyAsync()
    {
        _copyState = await WriteClipboardAsync(Url);
        StateHasChanged();
        string shownFor = _lastUrl;
        await Task.Delay(2500);
        if (shownFor == _lastUrl) _copyState = CopyState.Idle;
    }

    private async Task CopyPostTextAsync()
    {
        _textCopyState = await WriteClipboardAsync(PostText, rich: true);
        StateHasChanged();
        string shownFor = _lastUrl;
        await Task.Delay(4000);
        if (shownFor == _lastUrl) _textCopyState = CopyState.Idle;
    }

    private async Task<CopyState> WriteClipboardAsync(string text, bool rich = false)
    {
        try
        {
            if (rich) await JS.InvokeVoidAsync("czClipboard.writeRichText", text);
            else await JS.InvokeVoidAsync("navigator.clipboard.writeText", text);
            return CopyState.Copied;
        }
        catch (JSException)
        {
            // Clipboard blocked (permissions/insecure context): say so, the share links still work.
            return CopyState.Failed;
        }
    }
}
