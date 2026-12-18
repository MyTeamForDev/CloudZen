namespace CloudZen.Features.Profile.Components;

public sealed partial class ProfileExperience
{
    private sealed record ExperienceItem(string Period, string Role, string Organization, string Scope);

    private static readonly ExperienceItem[] Jobs =
    [
        new("Jan 2026 – Present", "Founder", "CloudZen and GeoFixly",
            "CloudZen: AI automation for small businesses on a flat fee. GeoFixly (pre-launch): scores web pages on how likely AI assistants are to cite them."),
        new("Apr 2021 – Present", "Senior Software Developer", "Miami-Dade County Public Schools",
            "Lead .NET and Azure modernization of systems used across 300+ schools; mentor two junior developers."),
        new("Apr 2016 – Aug 2019", "IT Support Consultant and Web Developer", "NG Art Gallery",
            "Software design and development planning, web development and IT support for international clients."),
        new("Sep 2007 – Sep 2011", "Software Engineer", "Desoft",
            "Built and maintained C# and ASP.NET web applications, from requirements through testing and support.")
    ];
}
