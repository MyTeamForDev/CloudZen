using System.ComponentModel.DataAnnotations;

namespace CloudZen.Features.Booking.Models;

/// <summary>
/// Represents the data model for the booking/scheduling form submission.
/// Used in the BookingContact component (Step 2: Enter Details).
/// </summary>
public class BookingFormModel
{
    [Required(ErrorMessage = "book.v.name")]
    [StringLength(100, ErrorMessage = "book.v.namelen")]
    public string? FullName { get; set; }

    [Required(ErrorMessage = "book.v.phone")]
    [Phone(ErrorMessage = "book.v.phoneinvalid")]
    public string? Phone { get; set; }

    [Required(ErrorMessage = "book.v.email")]
    [EmailAddress(ErrorMessage = "book.v.emailinvalid")]
    public string? Email { get; set; }

    [Required(ErrorMessage = "book.v.biz")]
    [StringLength(200, ErrorMessage = "book.v.bizlen")]
    public string? BusinessName { get; set; }

    [StringLength(500, ErrorMessage = "book.v.reasonlen")]
    public string? Reason { get; set; }

    [Range(typeof(bool), "true", "true", ErrorMessage = "book.v.consent")]
    public bool OptInConsent { get; set; }
}
