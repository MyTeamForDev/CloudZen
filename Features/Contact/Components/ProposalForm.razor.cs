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
    private static readonly (string Value, string Label)[] NeedOptions =
    [
        ("start", "A website that brings customers (Start)"),
        ("grow", "An assistant or automation for my business (Grow)"),
        ("found", "To be found on Google and AI search (Be found)"),
        ("build", "A custom app or system (Build)"),
        ("unsure", "Not sure yet"),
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
                "en");

            if (result.Success)
                submitted = true;
            else
                errorMessage = result.Error ?? "Failed to send your request. Please try again.";
        }
        catch (Exception)
        {
            errorMessage = "An unexpected error occurred. Please try again later.";
        }
        finally
        {
            isSubmitting = false;
        }
    }
}
