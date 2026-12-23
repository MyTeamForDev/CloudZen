using Microsoft.AspNetCore.Components;

namespace CloudZen.Common.Localization;

/// <summary>Base for components with translated copy: exposes <c>L["key"]</c> and re-renders when the language changes.</summary>
public abstract class LocalizedComponentBase : ComponentBase, IDisposable
{
    [Inject] protected ILanguageState L { get; set; } = default!;

    protected override void OnInitialized()
    {
        L.Changed += OnLanguageChanged;
    }

    private void OnLanguageChanged() => _ = InvokeAsync(StateHasChanged);

    public virtual void Dispose()
    {
        L.Changed -= OnLanguageChanged;
        GC.SuppressFinalize(this);
    }
}
