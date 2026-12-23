using System.Linq.Expressions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.AspNetCore.Components.Rendering;

namespace CloudZen.Common.Localization;

/// <summary>
/// Like ValidationMessage, but the model's error text is a copy key resolved in the current language.
/// </summary>
public sealed class LocalizedValidationMessage<TValue> : LocalizedComponentBase
{
    [CascadingParameter] private EditContext? EditContext { get; set; }

    [Parameter, EditorRequired] public Expression<Func<TValue>> For { get; set; } = default!;

    private FieldIdentifier _field;
    private EditContext? _subscribed;

    protected override void OnParametersSet()
    {
        if (EditContext is null)
            throw new InvalidOperationException($"{nameof(LocalizedValidationMessage<TValue>)} must be inside an EditForm.");

        _field = FieldIdentifier.Create(For);
        if (!ReferenceEquals(_subscribed, EditContext))
        {
            if (_subscribed is not null)
                _subscribed.OnValidationStateChanged -= OnValidationStateChanged;
            _subscribed = EditContext;
            _subscribed.OnValidationStateChanged += OnValidationStateChanged;
        }
    }

    private void OnValidationStateChanged(object? sender, ValidationStateChangedEventArgs e) => _ = InvokeAsync(StateHasChanged);

    protected override void BuildRenderTree(RenderTreeBuilder builder)
    {
        foreach (string key in EditContext!.GetValidationMessages(_field))
        {
            builder.OpenElement(0, "div");
            builder.AddAttribute(1, "class", "text-red-600 text-xs");
            builder.AddContent(2, L[key]);
            builder.CloseElement();
        }
    }

    public override void Dispose()
    {
        if (_subscribed is not null)
            _subscribed.OnValidationStateChanged -= OnValidationStateChanged;
        base.Dispose();
    }
}
