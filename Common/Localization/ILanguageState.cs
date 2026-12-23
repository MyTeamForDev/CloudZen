namespace CloudZen.Common.Localization;

/// <summary>
/// Current UI language ("en" or "es") and the copy lookup. Scoped: one instance per browser tab.
/// </summary>
public interface ILanguageState
{
    string Code { get; }

    bool IsSpanish { get; }

    /// <summary>True when the browser prefers Spanish and the visitor has not chosen a language yet.</summary>
    bool SuggestSpanish { get; }

    event Action? Changed;

    /// <summary>Copy for <paramref name="key"/> in the current language; English if Spanish is missing, the key itself if unknown.</summary>
    string this[string key] { get; }

    void Set(string code);

    /// <summary>Remembers English as the choice so the suggestion does not return.</summary>
    void DismissSuggestion();
}
