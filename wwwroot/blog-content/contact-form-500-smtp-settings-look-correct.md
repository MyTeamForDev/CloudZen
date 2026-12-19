---
title: Contact Form 500 Error With Correct SMTP Settings
excerpt: Your SMTP settings look right but the contact form still returns a 500? Here is how to find the real failure in ASP.NET Core and fix it fast.
lang: en
pillar: Implementation
tags: [aspnet-core, smtp, troubleshooting, contact-form]
publishedUtc: 2026-12-19
updatedUtc: 2026-12-19
status: published
aiAssisted: true
---

# Contact Form 500 Error With Correct SMTP Settings

Your SMTP settings look right, you have triple-checked the host and password, and the contact form still throws a 500. That mismatch is frustrating, but the settings are probably not the problem. A 500 is a generic server error, and the real exception is hiding somewhere else in the request pipeline. Find that exception first, and the fix is often obvious.

> **In short**
> - A 500 from a contact form means an unhandled exception, not necessarily a bad SMTP value.
> - Read the real exception in logs or the developer exception page before changing any setting.
> - The common causes are a bad connection, a TLS mismatch, an auth rejection, or a blocked port.
> - Wrap the send in try/catch with logging so the next failure tells you exactly what broke.

## Why does a correct-looking SMTP config still return a 500?

A 500 Internal Server Error only says the server crashed while handling the request. It does not say SMTP failed. Your code might fail on a null service, a missing configuration section, a DI registration that never happened, or the SMTP call itself. Any of those produces the same status code to the browser.

"The settings look correct" is an assumption about the values, not about the runtime. The value in your `appsettings.json` may be correct while the process reading it sees something else, such as a different environment file, a missing user secret, or a value that was never bound into the options class. Start by confirming what the running application actually sees, not what the file says.

## How do I see the real exception behind the 500?

In development, ASP.NET Core shows the exception page automatically. In production, it does not, which is why you often see only a blank 500. Check these places in order:

1. Your application logs (console, file, or your hosting provider's log stream).
2. The exception handler you have configured, such as `UseExceptionHandler`.
3. Any log sink your SMTP or form library writes to.

If nothing is logged at all, the exception is being swallowed or the logger is not wired up, and that is a separate fix. Add logging at the controller or endpoint level and log the exception object itself, not only the message, so the stack trace survives. For background on built-in error handling, see the [ASP.NET Core error handling docs](https://learn.microsoft.com/aspnet/core/fundamentals/error-handling).

[[ADD: the exact exception message and where you found it in your logs, if you have reproduced this]]

## What are the usual SMTP causes behind a 500?

Once you see the real exception, it usually falls into one of a few buckets.

| Symptom in the exception | Likely cause | What to check |
|---|---|---|
| `SocketException` or connection refused | Wrong host or port, or the port is blocked | Confirm the port (587 for STARTTLS, 465 for implicit TLS, 25 is often blocked by hosts) and that outbound traffic is allowed |
| `SmtpException` about TLS or SSL | `EnableSsl` does not match the server | Port 587 typically needs STARTTLS; port 465 needs SSL from the first byte |
| `SmtpException` 535 or 5.7.x auth error | Authentication rejected | Username format, app password versus account password, and whether SMTP auth is enabled for the account |
| Timeout | Network path or firewall | Hosting firewall rules and whether the provider blocks outbound SMTP |
| `NullReferenceException` before the send | Options not bound or DI not registered | The options class receives the section and the SMTP client is registered |

The auth case is the most common surprise. Many providers reject the normal account password for SMTP and require a dedicated app password or an OAuth flow. Check your provider's documentation, and for the .NET side, the [SmtpClient reference](https://learn.microsoft.com/dotnet/api/system.net.mail.smtpclient) explains what each property controls.

## How do I make the next failure easy to diagnose?

Add a guarded send so the failure is logged with context and the user gets a clear response instead of a raw 500. A minimal pattern:

```csharp
public async Task<IResult> SendContact(ContactRequest request, IEmailSender sender, ILogger<Program> logger)
{
    try
    {
        await sender.SendAsync(request);
        return Results.Ok(new { message = "Thanks, we received your message." });
    }
    catch (SmtpException ex)
    {
        logger.LogError(ex, "SMTP send failed. StatusCode={StatusCode}", ex.StatusCode);
        return Results.Problem(
            title: "Message could not be sent.",
            detail: "Please try again later or contact us directly.",
            statusCode: 503);
    }
}
```

This logs the real exception with the SMTP status code. It returns a 503 instead of an anonymous 500, which tells callers the dependency is unavailable rather than that the app crashed. It also keeps the stack trace out of the response body, which is what you want in production.

Check that your DI registration matches the options you bind. A typical setup is `builder.Services.Configure<SmtpOptions>(builder.Configuration.GetSection("Smtp"))` and then injecting `IOptions<SmtpOptions>`. If the section name does not match the key in your JSON, every property arrives as its default, and the send fails for a reason that looks like a settings problem. The [options pattern docs](https://learn.microsoft.com/aspnet/core/fundamentals/configuration/options) cover the binding rules.

## What should I verify before changing settings again?

Work through this list before you edit another value:

- The exception type and message from the real log entry, not from the browser.
- The port and the matching SSL or STARTTLS setting.
- The authentication method your provider requires.
- That the options section name matches the configuration key exactly.
- That the SMTP host is reachable from the environment where the app runs, not only from your machine.

Changing values at random tends to hide the real error and lengthen the next debugging round. One confirmed exception beats five guesses.

[[ADD: how long this took to diagnose on your project, or state that you did not measure it]]

If you want a second pair of eyes on a stubborn form or email pipeline, I can review your logging, configuration binding, and SMTP setup. Get in touch through the [contact page](/contact), or see how I approach this kind of work on the [services page](/services).

## FAQ

**Why does my contact form work locally but return a 500 in production?**
Production often blocks outbound SMTP ports, uses different configuration sources, or lacks the secrets your local environment has. Compare the effective configuration and test outbound connectivity from the production host.

**Can a wrong SMTP password cause a 500 instead of an error message?**
Yes, if the exception is not caught. An authentication failure throws an `SmtpException`, and without a handler the framework returns a generic 500. Catch the exception and return a clear response.

**Should I turn on the developer exception page in production?**
No. It can leak stack traces and configuration details. Use logging and a custom error response instead, and check the logs to find the real cause.
