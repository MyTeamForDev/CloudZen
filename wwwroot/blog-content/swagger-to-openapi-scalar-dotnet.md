---
title: Swagger to OpenAPI and Scalar in .NET
excerpt: Swashbuckle is no longer needed in modern .NET. Here is why I moved to built-in OpenAPI with Scalar, what changed in my setup, and what to check first.
lang: en
cover: /images/blog/swagger-to-openapi-scalar-dotnet.png
pillar: Modernization
tags: [dotnet, openapi, scalar, swagger, aspnetcore]
publishedUtc: 2026-12-20
updatedUtc: 2026-12-20
status: published
aiAssisted: true
---

# Swagger to OpenAPI and Scalar in .NET

You don't need Swashbuckle anymore. Starting with .NET 9, ASP.NET Core can generate the OpenAPI document with `Microsoft.AspNetCore.OpenApi`, and `Scalar.AspNetCore` gives you a modern UI on top of it. I moved to that combination, and this post covers why, what the setup looks like, and what to check before you do the same.

> **In short**
> - Starting with .NET 9, ASP.NET Core generates the OpenAPI document with `Microsoft.AspNetCore.OpenApi`, so Swashbuckle is no longer required.
> - `Scalar.AspNetCore` gives you a modern interactive reference UI with request and response preview.
> - Fewer dependencies, less configuration, and the spec is the same artifact your client generators read.
> - Check your existing filters and custom schema code before you remove Swashbuckle.

For years, adding API documentation to an ASP.NET Core project meant reaching for Swashbuckle.

It worked. But it was one more package to pin, configure and upgrade.

Modern .NET ships most of what you need in the box. So I switched to built-in OpenAPI with Scalar as the reference UI. Swashbuckle was never broken. It was just doing a job the framework now does itself.

## Why did Swashbuckle stop being the default?

Swashbuckle did two jobs. It generated an OpenAPI document from your controllers and minimal APIs, and it served a Swagger UI on top of that document. Both jobs now have first-party answers. The ASP.NET Core team added OpenAPI document generation to the framework itself, so the spec comes from the same pipeline that already knows your routing, model binding and response types. A second library no longer has to reverse-engineer that information through reflection and custom filters.

The practical effect is fewer moving parts. A Swashbuckle setup usually pulled in a generator, a UI package and a stack of configuration in `Program.cs` or a separate helper. The built-in path replaces most of that with one call to add OpenAPI support and one call to map the document endpoint. Fewer packages also means fewer version conflicts at upgrade time.

I should be clear about what I did not measure. I did not benchmark startup time or build time before and after the switch, so I have no number to give you. The gain I can describe is structural: fewer packages, and fewer places where documentation configuration can drift from the real endpoints.

## What does the new setup look like?

The core is two packages and a few lines of wiring. The framework package generates the document, and `Scalar.AspNetCore` renders it. A minimal setup for a .NET 9 minimal API looks like this:

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();          // serves /openapi/v1.json
    app.MapScalarApiReference(); // serves the interactive UI
}

app.MapGet("/orders/{id:int}", (int id) => Results.Ok(new { id, status = "open" }))
   .WithName("GetOrder")
   .Produces<object>(StatusCodes.Status200OK);

app.Run();
```

Check the exact package versions against the Microsoft documentation for your target framework before copying this, since the built-in OpenAPI APIs have changed across releases. The official reference for the framework feature is in the [ASP.NET Core OpenAPI documentation](https://learn.microsoft.com/aspnet/core/fundamentals/openapi/overview), and the Scalar integration is described in the [Scalar ASP.NET Core documentation](https://guide.scalar.com/integrations/aspnetcore/integration).

Two details matter. The document is served as a JSON file at a predictable path, so any tool that reads OpenAPI can consume it directly. And the reference UI is a separate concern from document generation, so you can swap the UI without touching how the spec is built.

## What do you get in the interactive explorer?

Scalar gives you an endpoint explorer. You see parameters, request bodies and response schemas, send a real request, and inspect the response. For internal APIs this removes a lot of back-and-forth where someone asks for a sample payload. The request preview also helps with onboarding, because the people reading the reference are often not the people who wrote the endpoint.

Client generation is the other benefit. The spec is a standard OpenAPI document, so tools like NSwag, Kiota or OpenAPI Generator can build a typed client from it. You don't need a Swagger-specific pipeline. Confirm that your generator supports the OpenAPI version the framework emits, which for current .NET releases is 3.0 or 3.1 depending on configuration. Check the version in the generated JSON before you wire a generator into CI.

## What should you check before removing Swashbuckle?

Migration is mostly about finding the places where Swashbuckle was doing something custom. The usual suspects are operation filters, schema filters and security scheme definitions. Each has an equivalent in the built-in API, but the signatures differ, so plan to rewrite them rather than copy them. If you used Swashbuckle to add a bearer token input, look at the built-in security scheme transformer for the replacement.

Next, check any tooling that depends on the old Swagger URL or the Swagger UI assets. Gateways, README links and smoke tests sometimes hard-code `/swagger/v1/swagger.json`. Update those references, and keep a redirect or a note during the transition if other teams rely on them.

Last, decide what to do with the docs endpoints in production. Mapping the reference UI only in development avoids exposing the explorer on a public endpoint, which is what the sample above does. Make that choice on purpose for your own API instead of inheriting a default.

## When does this not fit?

If your project is on a .NET version without the built-in OpenAPI support, you have to stay on Swashbuckle or upgrade the target framework first. Upgrading is usually the better path, but it is its own decision with its own testing cost. And if you depend on a Swashbuckle-specific extension that has no built-in equivalent, weigh the rewrite against keeping the package for that one service.

For new projects, I would start with built-in OpenAPI and Scalar and skip Swashbuckle entirely. For existing ones, migrate when a framework upgrade is already planned, and treat the filter rewrite and URL changes as the real work.

The best dependency is the one the framework already ships.

## FAQ

**Do I still need Swashbuckle in .NET 9 or later?**
No, not for basic document generation. The framework provides `Microsoft.AspNetCore.OpenApi`, and you can add Scalar for the interactive UI. You may still need a custom replacement for specific filters you relied on.

**Is Scalar a replacement for Swagger UI?**
It fills the same role: an interactive explorer over an OpenAPI document. The main differences are the newer interface and the request and response preview. The document underneath is the same standard format.

**Will generated clients still work after the switch?**
They should, as long as the generator supports the OpenAPI version emitted by the framework. Check the generated JSON version and your generator's documentation, then regenerate the client and run your integration tests.

**Should I expose the API reference in production?**
That depends on your API. Many teams map it only in development or behind authentication. Make that choice explicitly and review it against your security requirements.

If you are planning a move like this for a .NET API and want a second pair of eyes on the migration, see my [services](/services) or [get in touch](/contact).
