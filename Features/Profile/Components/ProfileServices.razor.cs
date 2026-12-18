namespace CloudZen.Features.Profile.Components;

public sealed partial class ProfileServices
{
    private sealed record ServiceItem(string Name, string Description);

    private static readonly ServiceItem[] Items =
    [
        new("Legacy modernization", "Moving Web Forms and older .NET systems to .NET Core and Azure in stages, without taking the business offline."),
        new("Custom software and APIs", "Web applications and REST APIs designed with Clean Architecture, tested, and documented so the next developer can pick them up."),
        new("AI automation", "Azure OpenAI and Cognitive Services features that remove manual steps, plus chatbots and booking flows.")
    ];
}
