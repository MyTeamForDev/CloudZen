using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace CloudZen.Common.Components;

/// <summary>Where the WhatsApp link is shown; controls size and label.</summary>
public enum WhatsAppLinkVariant
{
    /// <summary>Round icon in the header; label appears from the lg breakpoint.</summary>
    Header,
    /// <summary>Icon plus short label, inherits the surrounding link color (menu, footer).</summary>
    Inline,
    /// <summary>Outlined pill with the full call to action (contact page).</summary>
    Button
}

/// <summary>Click-to-chat link to the owner's WhatsApp. Not the S1 assistant channel.</summary>
public sealed partial class WhatsAppLink
{
    [Parameter] public WhatsAppLinkVariant Variant { get; set; } = WhatsAppLinkVariant.Inline;

    /// <summary>Extra classes for the host layout (for example footer link styling).</summary>
    [Parameter] public string? Class { get; set; }

    /// <summary>"es" or "en". Defaults to the browser language.</summary>
    [Parameter] public string? Language { get; set; }

    [Inject] private IJSRuntime JS { get; set; } = default!;

    // Shared by all instances: the browser language does not change during a session.
    private static string? _browserLanguage;

    private string ActiveLanguage => Language ?? _browserLanguage ?? "en";

    protected override async Task OnInitializedAsync()
    {
        if (Language is not null || _browserLanguage is not null)
            return;

        _browserLanguage = await ReadBrowserLanguageAsync();
    }

    // Normalizes tags such as "es-MX" to "es". Falls back to English if interop fails.
    private async Task<string> ReadBrowserLanguageAsync()
    {
        try
        {
            await using IJSObjectReference module = await JS.InvokeAsync<IJSObjectReference>("import", "./js/browser-language.js");
            string tag = await module.InvokeAsync<string>("getLanguage");
            return tag.Split('-', '_')[0].ToLowerInvariant();
        }
        catch (JSException)
        {
            return "en";
        }
    }

    private string Url => ContactChannels.WhatsAppUrl(ActiveLanguage);

    private bool IsSpanish => ContactChannels.IsSpanish(ActiveLanguage);

    private string AccessibleName => IsSpanish ? "Escríbenos por WhatsApp" : "Chat on WhatsApp";

    private string Label => Variant == WhatsAppLinkVariant.Button ? AccessibleName : "WhatsApp";

    private string RootClass => $"wa-link wa-link--{Variant.ToString().ToLowerInvariant()} {Class}".TrimEnd();
}
