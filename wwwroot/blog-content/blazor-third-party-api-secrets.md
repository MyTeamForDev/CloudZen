---
title: Calling a Third-Party API from Blazor Safely
excerpt: Keep third-party API keys out of Blazor WebAssembly. Call them from a server-side proxy, store secrets safely, and avoid the common leak paths.
lang: en
cover: /images/blog/blazor-third-party-api-secrets.png
pillar: Implementation
tags: [blazor, security, dotnet, api-keys, aspnet-core]
publishedUtc: 2026-12-25
updatedUtc: 2026-12-25
status: published
aiAssisted: true
---

Short answer: you do not call a third-party API with its secret key directly from a Blazor client. Anything that ships to the browser can be read, and that includes Blazor WebAssembly, where your DLLs are downloaded and inspected by anyone who opens developer tools. The safe pattern is a server-side proxy: the browser calls your own endpoint, and your server attaches the secret and forwards the request.

> **In short**
> - Never put a third-party secret in a Blazor WebAssembly app, `appsettings.json` included.
> - Call the external API from your ASP.NET Core server, with the key read from configuration or a secret store.
> - Expose a narrow endpoint to the client, validate input, and log without echoing the key.

## Why can't Blazor WebAssembly hold a secret?

Blazor WebAssembly runs your C# inside the user's browser. The assemblies download as files. The configuration files come over HTTP like any other static resource. Whatever a client can read, the user can read. Obfuscation slows people down. It does not make a secret secret.

This hurts most with keys that bill you per call or grant write access. A leaked mapping key or payment key works for anyone, and you pay for their traffic. Treat anything in `wwwroot`, a client `appsettings.json`, or a client-side constant as public.

Blazor Server avoids shipping code to the browser. Components run on the server, and the browser gets only rendered markup and events. That keeps secrets out of the client, but only if you also avoid passing them into component parameters or JavaScript interop. Hosting choice does not replace careful handling.

A secret in a client app is like a house key taped to the front door. It still works. Everyone can see it.

## What does the server-side proxy pattern look like?

The proxy has three parts:

1. A minimal API or controller endpoint in your ASP.NET Core host that accepts the request your Blazor component needs.
2. A typed `HttpClient` registered with `AddHttpClient`, which attaches the third-party credential in a delegating handler or per request.
3. A Blazor component that calls your endpoint through an `HttpClient` with the base address of your own site, never the vendor's domain.

```csharp
// Program.cs (ASP.NET Core 8)
builder.Services.AddHttpClient<WeatherProxy>(client =>
{
    client.BaseAddress = new Uri("https://api.example-vendor.com/");
    client.DefaultRequestHeaders.Accept.Add(
        new MediaTypeWithQualityHeaderValue("application/json"));
});

app.MapGet("/api/weather/{city}", async (string city, WeatherProxy proxy, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(city) || city.Length > 80)
        return Results.BadRequest("Invalid city.");

    var result = await proxy.GetWeatherAsync(city, ct);
    return result is null ? Results.NotFound() : Results.Ok(result);
});
```

```csharp
public sealed class WeatherProxy(HttpClient http, IConfiguration config)
{
    private readonly string _apiKey = config["Vendor:ApiKey"]
        ?? throw new InvalidOperationException("Vendor:ApiKey is not configured.");

    public async Task<WeatherDto?> GetWeatherAsync(string city, CancellationToken ct)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get,
            $"v2/weather?q={Uri.EscapeDataString(city)}");
        request.Headers.Add("X-Api-Key", _apiKey);

        using var response = await http.SendAsync(request, ct);
        if (!response.IsSuccessStatusCode) return null;
        return await response.Content.ReadFromJsonAsync<WeatherDto>(cancellationToken: ct);
    }
}
```

The Blazor component then calls `/api/weather/...` on your own origin. The vendor key never leaves the server process.

Two details matter. `Uri.EscapeDataString` stops user input from changing the path or adding query parameters to the vendor request. And the proxy returns a DTO you chose, not the raw vendor payload. That limits what the client sees and lets you drop fields the vendor might add later.

## Where should the secret live?

Keep the key out of source control. Read it from configuration, and in production from a secret store such as Azure Key Vault. Use managed identity where the platform supports it, so the app holds no long-lived credential of its own. Locally, use the .NET user secrets tool (`dotnet user-secrets set "Vendor:ApiKey" "..."`) so the value stays in your profile directory, not in the repo.

Rotate keys on a schedule and after any suspected exposure. Design the proxy so a rotation is a configuration change and a restart, not a code change. If the vendor supports two active keys at once, use that to rotate without downtime.

Restrict the key where the vendor allows it: by IP allowlist, by referrer for browser keys, or by scope. Some vendors issue a separate publishable key meant for the browser. Use that only when the vendor documents it as safe to expose and its scope is limited. Read the vendor's documentation before you decide a key is public.

## Which leak paths should you check?

Most leaks are not the main design. They come from small habits.

Logging the outgoing request is the classic one. Logging `HttpRequestMessage.Headers`, or a full URL with a key in the query string, writes the secret to your logs. Strip credentials before logging, or log only the status code and path.

Exception messages are next. A failed call can put the request in the exception text. Catch it, map it to a generic error, and log a sanitized summary.

Then there are error pages. Turn on the production exception handler so stack traces and configuration values stay off the response.

Some APIs reflect headers or query parameters back in error bodies, so filter what you forward. And "just for testing" keys in a client config file tend to survive into the release build. Search your published output for the key string before each release. Do the same for source maps and debug builds: confirm release output does not include files that expose configuration.

A simple check: after a release build, search the published `wwwroot` and the server response bodies for the first few characters of the key. If you find it, the design is leaking, whatever the code says.

## How do you protect the proxy endpoint itself?

A proxy that anyone can call becomes a free relay for your quota. Require authentication on the endpoint if the data is per user, and add rate limiting with the built-in `AddRateLimiter` middleware. Validate every input against a length and format you expect.

Consider a response cache keyed by the normalized input, so repeated requests do not each cost a vendor call. The savings depend heavily on your traffic pattern, so measure hit rates against real usage before you count on them.

## What are the trade-offs?

The proxy adds a hop. Latency grows by the round trip from browser to your server, plus your server to the vendor. Cache where the data allows it. The proxy also makes your server a dependency for the feature. A vendor outage still breaks the feature, but now you can return a clear error and a cached result instead of a raw failure.

It also moves responsibility to you. You own the rate limits, the logging hygiene, and the key rotation. If your traffic does not justify that work, a managed gateway such as Azure API Management can sit in front of the vendor and handle keys, quotas, and throttling without custom code. That is a real option. It costs money and configuration effort, so compare both against your volume.

The browser should never learn what your server already knows.

If you need a clean design for a Blazor app that calls several paid APIs, this is the kind of decision I help teams make and implement. See the [services page](/services) or [get in touch](/contact) if you want a second pair of eyes on yours.

## Sources

- [ASP.NET Core Blazor security and server-side considerations](https://learn.microsoft.com/aspnet/core/blazor/security/)
- [Safe storage of app secrets in development in ASP.NET Core](https://learn.microsoft.com/aspnet/core/security/app-secrets)

## FAQ

**Can I hide an API key in Blazor WebAssembly by obfuscating the code?**
No. Obfuscation makes reading the code harder but never stops it. Anything the browser must use to make the call is available to a determined user, so the key must stay on the server.

**Is Blazor Server safe for third-party keys?**
Better than WebAssembly, because component code runs on the server. You still must avoid passing the key into parameters, markup, or JavaScript interop, and must keep it out of logs.

**Should I use a publishable key in the browser?**
Only when the vendor documents that key type as safe to expose and scopes it tightly. For everything else, route the call through your server.

**Where should I store the key in production?**
In a secret store such as Azure Key Vault, accessed with managed identity where possible, and rotated on a schedule without a code change.
