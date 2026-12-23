using Microsoft.JSInterop;

namespace CloudZen.Common.Localization;

/// <summary>
/// Reads the saved choice synchronously (Blazor WebAssembly runs in-process) so the first render
/// is already in the right language and nothing flashes. Persistence lives in wwwroot/js/anim.js.
/// </summary>
public sealed class LanguageState : ILanguageState
{
    private const string English = "en";
    private const string Spanish = "es";

    private readonly IJSInProcessRuntime? _js;
    private string _code = English;
    private bool _suggest;

    public LanguageState(IJSRuntime js)
    {
        _js = js as IJSInProcessRuntime;
        if (_js is null)
            return;

        string? saved = _js.Invoke<string?>("czGetSavedLang");
        if (saved is Spanish or English)
        {
            _code = saved;
        }
        else
        {
            _suggest = _js.Invoke<string>("czBrowserLang").StartsWith(Spanish, StringComparison.OrdinalIgnoreCase);
        }

        _js.InvokeVoid("czApplyLang", _code);
    }

    public event Action? Changed;

    public string Code => _code;

    public bool IsSpanish => _code == Spanish;

    public bool SuggestSpanish => _suggest;

    public string this[string key] => Strings.Get(key, IsSpanish);

    public void Set(string code)
    {
        string next = code == Spanish ? Spanish : English;
        _suggest = false;
        if (next != _code)
            _code = next;

        _js?.InvokeVoid("czSaveLang", _code);
        Changed?.Invoke();
    }

    public void DismissSuggestion() => Set(English);
}
