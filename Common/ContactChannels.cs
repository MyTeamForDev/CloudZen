namespace CloudZen.Common;

/// <summary>
/// Single source for public contact channels. The brand name inside the prefilled
/// message lives here so a rename is one change.
/// </summary>
public static class ContactChannels
{
    private const string WhatsAppDigits = "17867178625";

    private const string MessageEn = "Hi, I found CloudZen and I'd like to talk about my business.";
    private const string MessageEs = "Hola, encontré CloudZen y me gustaría hablar sobre mi negocio.";

    /// <summary>Human-readable number for visible text.</summary>
    public const string WhatsAppDisplay = "(786) 717-8625";

    /// <summary>Click-to-chat link with the prefilled message in the given language ("es" or anything else = English).</summary>
    public static string WhatsAppUrl(string? languageCode)
    {
        string message = IsSpanish(languageCode) ? MessageEs : MessageEn;
        return $"https://wa.me/{WhatsAppDigits}?text={Uri.EscapeDataString(message)}";
    }

    public static bool IsSpanish(string? languageCode) =>
        string.Equals(languageCode, "es", StringComparison.OrdinalIgnoreCase);
}
