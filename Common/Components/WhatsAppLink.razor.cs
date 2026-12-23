using Microsoft.AspNetCore.Components;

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

    /// <summary>"es" or "en". Defaults to the current UI language.</summary>
    [Parameter] public string? Language { get; set; }

    private string ActiveLanguage => Language ?? L.Code;

    private string Url => ContactChannels.WhatsAppUrl(ActiveLanguage);

    private string AccessibleName => L["wa.chat"];

    private string Label => Variant == WhatsAppLinkVariant.Button ? AccessibleName : "WhatsApp";

    private string RootClass => $"wa-link wa-link--{Variant.ToString().ToLowerInvariant()} {Class}".TrimEnd();
}
