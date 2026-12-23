namespace CloudZen.Features.Contact.Services;

/// <summary>
/// Interface for email service that sends emails via API backend.
/// This is the recommended approach for Blazor WebAssembly applications.
/// </summary>
public interface IEmailService
{
    /// <summary>
    /// Sends an email through the backend API.
    /// </summary>
    /// <param name="subject">Email subject</param>
    /// <param name="message">Email body message</param>
    /// <param name="fromName">Sender's name</param>
    /// <param name="fromEmail">Sender's email address</param>
    /// <returns>True if email was sent successfully, false otherwise</returns>
    Task<EmailResult> SendEmailAsync(string subject, string message, string fromName, string fromEmail);

    /// <summary>
    /// Sends a short proposal request: name, one contact channel (email or phone) and the chosen need.
    /// </summary>
    /// <param name="name">Visitor name</param>
    /// <param name="contact">Email, phone or WhatsApp number</param>
    /// <param name="need">Offer key: start, grow, found, build or unsure</param>
    /// <param name="language">Visitor language code: en or es</param>
    Task<EmailResult> SendProposalRequestAsync(string name, string contact, string need, string language);
}

/// <summary>
/// Result of an email send operation.
/// </summary>
public class EmailResult
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public string? Error { get; set; }

    public static EmailResult Ok(string? message = null) => new() { Success = true, Message = message };
    public static EmailResult Fail(string error) => new() { Success = false, Error = error };
}
