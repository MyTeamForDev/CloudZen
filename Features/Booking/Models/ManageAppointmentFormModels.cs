using System.ComponentModel.DataAnnotations;

namespace CloudZen.Features.Booking.Models;

/// <summary>
/// Form model for cancelling an appointment.
/// </summary>
public class CancelFormModel
{
    [Required(ErrorMessage = "book.v.id")]
    [RegularExpression(@"^APT-[A-Z0-9]{8}-[A-Z0-9]{4}$",
        ErrorMessage = "book.v.idinvalid")]
    public string? BookingId { get; set; }

    [Required(ErrorMessage = "book.v.email")]
    [EmailAddress(ErrorMessage = "book.v.emailinvalid")]
    public string? Email { get; set; }
}

/// <summary>
/// Form model for rescheduling an appointment.
/// </summary>
public class RescheduleFormModel
{
    [Required(ErrorMessage = "book.v.id")]
    [RegularExpression(@"^APT-[A-Z0-9]{8}-[A-Z0-9]{4}$",
        ErrorMessage = "book.v.idinvalid")]
    public string? BookingId { get; set; }

    [Required(ErrorMessage = "book.v.email")]
    [EmailAddress(ErrorMessage = "book.v.emailinvalid")]
    public string? Email { get; set; }
}
