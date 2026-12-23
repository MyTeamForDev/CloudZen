using CloudZen.Features.Contact.Models;
using CloudZen.Features.Contact.Services;
using Microsoft.AspNetCore.Components;

namespace CloudZen.Features.Contact.Components;

/// <summary>
/// Short "free proposal" form. Sends name, one contact channel and the chosen need,
/// then shows an instant confirmation and offers the calendar.
/// </summary>
public sealed partial class ProposalForm
{
    private static readonly (string Value, string LabelKey)[] NeedOptions =
    [
        ("start", "form.need.start"),
        ("grow", "form.need.grow"),
        ("found", "form.need.found"),
        ("build", "form.need.build"),
        ("unsure", "form.need.unsure"),
    ];

    [Inject] private IEmailService EmailService { get; set; } = default!;

    /// <summary>Id of the calendar section the confirmation links to; empty on pages without one.</summary>
    [Parameter] public string? CalendarAnchor { get; set; }

    private ProposalFormModel formModel = new();
    private bool submitted;
    private bool isSubmitting;
    private string? errorMessage;

    private async Task HandleValidSubmit()
    {
        if (isSubmitting)
            return; // guard against double submit

        isSubmitting = true;
        errorMessage = null;

        try
        {
            EmailResult result = await EmailService.SendProposalRequestAsync(
                formModel.Name!.Trim(),
                formModel.Contact!.Trim(),
                formModel.Need!,
                L.Code);

            if (result.Success)
                submitted = true;
            else
                errorMessage = result.Error ?? L["form.err.failed"];
        }
        catch (Exception)
        {
            errorMessage = L["form.err.unexpected"];
        }
        finally
        {
            isSubmitting = false;
        }
    }
}
