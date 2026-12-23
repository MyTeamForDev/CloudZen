using System.ComponentModel.DataAnnotations;

namespace CloudZen.Features.Contact.Models;

/// <summary>
/// Short proposal form: name, ONE contact channel (email, phone or WhatsApp) and the chosen need.
/// </summary>
public sealed class ProposalFormModel
{
    [Required(ErrorMessage = "form.v.name")]
    [StringLength(100, ErrorMessage = "form.v.namelen")]
    public string? Name { get; set; }

    [Required(ErrorMessage = "form.v.contact")]
    [StringLength(254, ErrorMessage = "form.v.long")]
    [ProposalContact]
    public string? Contact { get; set; }

    [Required(ErrorMessage = "form.v.need")]
    public string? Need { get; set; }
}

/// <summary>
/// Accepts a valid email address or a phone number with 7 to 15 digits.
/// </summary>
[AttributeUsage(AttributeTargets.Property)]
public sealed class ProposalContactAttribute : ValidationAttribute
{
    public ProposalContactAttribute() : base("form.v.contactinvalid") { }

    public override bool IsValid(object? value)
    {
        if (value is not string text || string.IsNullOrWhiteSpace(text))
            return true; // [Required] reports the empty case

        text = text.Trim();
        if (text.Contains('@'))
            return new EmailAddressAttribute().IsValid(text);

        var digits = 0;
        for (var i = 0; i < text.Length; i++)
        {
            var c = text[i];
            if (char.IsAsciiDigit(c)) digits++;
            else if (c == '+' && i == 0) continue;
            else if (c is ' ' or '-' or '.' or '(' or ')') continue;
            else return false;
        }

        return digits is >= 7 and <= 15;
    }
}
